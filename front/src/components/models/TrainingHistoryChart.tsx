import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AiModel,
  HistoryRange,
  ModelHistory,
  TrainingPoint,
} from "@/api/types";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { ChartTooltip } from "@/components/charts/ChartTooltip";
import {
  axisProps,
  gridProps,
  lineCursor,
} from "@/components/charts/chartTheme";
import { MODEL_METRICS } from "@/domain/models";
import { chartColors, colors, statusColors } from "@/theme/tokens";
import dayjs from "@/utils/dayjs";
import { formatScore } from "@/utils/format";

/**
 * Series colors in validated palette order. F1 is also dashed so it doesn't
 * rely on color alone.
 */
const SERIES_STYLE = {
  precision: { color: chartColors.series1, dash: undefined },
  recall: { color: chartColors.series2, dash: undefined },
  f1: { color: chartColors.series3, dash: "6 4" },
} as const;

const SERIES = MODEL_METRICS.map((metric) => ({
  ...metric,
  ...SERIES_STYLE[metric.key],
}));

const legendItem = "inline-flex items-center gap-2";

const THRESHOLD_STYLE = { color: statusColors.serious, dash: "2 4" };
const RELEASE_STYLE = { color: chartColors.reference, dash: "3 3" };

function describeScores(
  modelName: string | undefined,
  last: TrainingPoint | undefined,
) {
  const subject = `Scores de ${modelName ?? "ce modèle"} sur la période`;
  return last
    ? `${subject} : précision, rappel et F1 de ${formatScore(last.precision)}, ${formatScore(last.recall)} et ${formatScore(last.f1)} au dernier point.`
    : `${subject} : aucune donnée.`;
}

/** A legend swatch drawn like the line it stands for. */
function LegendLine({
  color,
  dash,
  width = 2.5,
  vertical = false,
}: {
  color: string;
  dash: string | undefined;
  width?: number;
  vertical?: boolean;
}) {
  const [w, h] = vertical ? [10, 14] : [22, 8];
  return (
    <svg width={w} height={h} aria-hidden="true">
      <line
        x1={vertical ? w / 2 : 0}
        y1={vertical ? 0 : h / 2}
        x2={vertical ? w / 2 : w}
        y2={vertical ? h : h / 2}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
      />
    </svg>
  );
}

interface TrainingHistoryChartProps extends Pick<
  ModelHistory,
  "points" | "releases"
> {
  /** The model the points belong to (name and drift threshold). */
  model: AiModel | undefined;
  range: HistoryRange;
  /** Previous data still shown while another model or range loads. */
  stale: boolean;
}

/** Precision, recall and F1 over time, with releases and the drift threshold. */
export function TrainingHistoryChart({
  points,
  releases,
  model,
  range,
  stale,
}: TrainingHistoryChartProps) {
  // Start the Y axis just below the lowest score or the drift threshold,
  // whichever is lower.
  const yMin = useMemo(() => {
    const lowest = Math.min(
      model?.driftThreshold ?? 1,
      ...points.flatMap((point) => [point.precision, point.recall, point.f1]),
    );
    return Math.max(0, Math.floor((lowest - 0.02) * 20) / 20);
  }, [points, model]);

  const tick = (date: string) =>
    dayjs(date).format(range === "1y" ? "MMM YY" : "D MMM");

  return (
    <>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-12 text-text-muted">
        {SERIES.map((series) => (
          <li key={series.key} className={legendItem}>
            <LegendLine color={series.color} dash={series.dash} />
            {series.label}
          </li>
        ))}
        <li className={legendItem}>
          <LegendLine {...THRESHOLD_STYLE} width={1.5} />
          Seuil de dérive
        </li>
        <li className={legendItem}>
          <LegendLine {...RELEASE_STYLE} width={1.5} vertical />
          Nouvelle version
        </li>
      </ul>

      <figure
        data-stale={stale}
        aria-busy={stale}
        aria-label={describeScores(model?.name, points.at(-1))}
      >
        <ChartContainer height={300}>
          <LineChart
            data={points}
            margin={{ top: 24, right: 16, bottom: 0, left: 0 }}
          >
            <CartesianGrid {...gridProps} />
            <XAxis
              dataKey="date"
              {...axisProps}
              tickFormatter={tick}
              minTickGap={48}
            />
            <YAxis
              {...axisProps}
              width={44}
              domain={[yMin, 1]}
              tickFormatter={formatScore}
              tickCount={5}
            />
            <Tooltip
              cursor={lineCursor}
              content={(props) => (
                <ChartTooltip
                  {...props}
                  labelFormatter={(label) => dayjs(label).format("D MMMM YYYY")}
                  valueFormatter={formatScore}
                />
              )}
            />
            {releases.map((release) => (
              <ReferenceLine
                key={release.version}
                x={release.date}
                stroke={RELEASE_STYLE.color}
                strokeDasharray={RELEASE_STYLE.dash}
                label={{
                  value: release.version,
                  position: "top",
                  fill: colors.textMuted,
                  fontSize: 11,
                }}
              />
            ))}
            {model && (
              <ReferenceLine
                y={model.driftThreshold}
                stroke={THRESHOLD_STYLE.color}
                strokeDasharray={THRESHOLD_STYLE.dash}
              />
            )}
            {SERIES.map((series) => (
              <Line
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.label}
                stroke={series.color}
                strokeWidth={2}
                strokeDasharray={series.dash}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ChartContainer>
      </figure>
    </>
  );
}
