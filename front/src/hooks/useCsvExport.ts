import { useMutation } from "@tanstack/react-query";
import { App } from "antd";
import { getErrorMessage } from "@/api/client";
import { downloadCsv, type CsvCell } from "@/utils/csv";
import dayjs from "@/utils/dayjs";
import { formatNumber, plural } from "@/utils/format";

interface CsvExportOptions<T> {
  /** File name prefix, e.g. "storm-ai-alertes" (date and time are appended). */
  filename: string;
  headers: readonly string[];
  /** Reads the rows to export, up to the API's export limit. */
  fetchRows: () => Promise<{ items: T[]; total: number }>;
  toRow: (item: T) => CsvCell[];
  /** Singular and plural confirmation, e.g. ["alerte exportée", …]. */
  done: readonly [string, string];
}

/**
 * CSV export with user feedback. When the API limit cuts an export short, the
 * user is told: a silently incomplete file is a trap during an investigation.
 */
export function useCsvExport<T>({
  filename,
  headers,
  fetchRows,
  toRow,
  done,
}: CsvExportOptions<T>) {
  const { message } = App.useApp();
  // A mutation, although it only reads: it runs on demand, and its errors go
  // through the mutation cache, where a 401 signs the user out (AuthProvider).
  const { mutateAsync, isPending: exporting } = useMutation({
    mutationFn: fetchRows,
  });

  const exportCsv = async () => {
    try {
      const { items, total } = await mutateAsync();
      downloadCsv(
        `${filename}-${dayjs().format("YYYYMMDD-HHmmss")}.csv`,
        headers,
        items.map(toRow),
      );
      const exported = plural(items.length, ...done);
      if (items.length < total) {
        message.warning(
          `Export partiel : ${exported} sur ${formatNumber(total)} (limite d'export atteinte). Affinez les filtres pour tout exporter.`,
          8,
        );
      } else {
        message.success(`${exported}.`);
      }
    } catch (exportError) {
      message.error(getErrorMessage(exportError));
    }
  };

  return { exporting, exportCsv };
}
