export type CsvCell = string | number | null | undefined;

// Semicolon separator and UTF-8 BOM: what spreadsheet software opens directly
// in a French locale.
const SEPARATOR = ";";
const BOM = "\uFEFF";

function escapeCell(cell: CsvCell): string {
  let value = cell === null || cell === undefined ? "" : String(cell);
  // Prevents CSV (formula) injection: no cell may start like a formula.
  if (/^[=+\-@\t\r]/.test(value)) value = `'${value}`;
  return /[";\n\r]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function toCsv(
  headers: readonly string[],
  rows: readonly CsvCell[][],
): string {
  return [headers, ...rows]
    .map((row) => row.map(escapeCell).join(SEPARATOR))
    .join("\r\n");
}

/** Builds the CSV and triggers a browser download. */
export function downloadCsv(
  filename: string,
  headers: readonly string[],
  rows: readonly CsvCell[][],
): void {
  const blob = new Blob([BOM, toCsv(headers, rows)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Revoking synchronously can cancel the download in some browsers (Safari).
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
