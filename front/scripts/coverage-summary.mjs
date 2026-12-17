// Turns coverage/coverage-summary.json (written by `npm run test:coverage`)
// into a Markdown summary: the totals, then one row per folder. The CI appends
// it to the run's summary page:
//   node scripts/coverage-summary.mjs >> "$GITHUB_STEP_SUMMARY"
import { readFileSync } from "node:fs";
import { dirname, relative } from "node:path";

const METRICS = [
  ["lines", "Lignes"],
  ["statements", "Instructions"],
  ["functions", "Fonctions"],
  ["branches", "Branches"],
];

const report = JSON.parse(
  readFileSync("coverage/coverage-summary.json", "utf8"),
);

/** "85,2 % (1234/1450)", or a dash when there is nothing to cover. */
function formatMetric({ covered, total }) {
  if (total === 0) return "—";
  const pct = ((covered / total) * 100).toFixed(1).replace(".", ",");
  return `${pct} % (${covered}/${total})`;
}

function row(label, summary) {
  const cells = METRICS.map(([key]) => formatMetric(summary[key]));
  return `| ${label} | ${cells.join(" | ")} |`;
}

// Per-file figures added up per folder (src/api, src/components/alerts…).
const folders = new Map();
for (const [file, summary] of Object.entries(report)) {
  if (file === "total") continue;
  const folder = dirname(relative(process.cwd(), file)).replaceAll("\\", "/");
  const sums =
    folders.get(folder) ??
    Object.fromEntries(METRICS.map(([key]) => [key, { covered: 0, total: 0 }]));
  for (const [key] of METRICS) {
    sums[key].covered += summary[key].covered;
    sums[key].total += summary[key].total;
  }
  folders.set(folder, sums);
}

const header = `| | ${METRICS.map(([, label]) => label).join(" | ")} |`;
const separator = `|---|${METRICS.map(() => "---:").join("|")}|`;

console.log(
  [
    "## Couverture des tests",
    "",
    header,
    separator,
    row("**Total**", report.total),
    "",
    "<details><summary>Par dossier</summary>",
    "",
    header,
    separator,
    ...[...folders.keys()]
      .sort()
      .map((folder) => row(`\`${folder}\``, folders.get(folder))),
    "",
    "</details>",
    "",
    "Rapport détaillé, fichier par fichier : artefact `coverage-report` de ce run (ouvrir `index.html`).",
    "",
  ].join("\n"),
);
