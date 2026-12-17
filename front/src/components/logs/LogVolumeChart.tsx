import { useMemo, useState } from "react";
import { Table } from "antd";
import { Bar, BarChart, Tooltip, XAxis } from "recharts";
import type { LogPeriod, LogVolumeBucket } from "@/api/types";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { ChartTooltip } from "@/components/charts/ChartTooltip";
import {
  ChartViewToggle,
  type ChartView,
} from "@/components/charts/ChartViewToggle";
import { hoverCursor } from "@/components/charts/chartTheme";
import { StatusDot } from "@/components/common/StatusDot";
import { chartColors, statusColors } from "@/theme/tokens";
import dayjs from "@/utils/dayjs";
import { formatNumber, plural } from "@/utils/format";

const legendClass = "inline-flex items-center gap-1.5 text-text-muted";

interface LogVolumeChartProps {
  histogram: LogVolumeBucket[];
  total: number;
  period: LogPeriod;
}

/** Volume of matching lines over the period; abnormal spikes stand out. */
export function LogVolumeChart({
  histogram,
  total,
  period,
}: LogVolumeChartProps) {
  // Two stacked series (normal and spike), so each bar has a single color and
  // the tooltip says what it shows.
  const data = useMemo(
    () =>
      histogram.map((bucket) => ({
        time: bucket.time,
        normal: bucket.anomalous ? 0 : bucket.count,
        spike: bucket.anomalous ? bucket.count : 0,
      })),
    [histogram],
  );
  const [view, setView] = useState<ChartView>("chart");
  const spikes = histogram.filter((bucket) => bucket.anomalous).length;
  // The 24 h and 7-day ranges cross midnight, so labels include the day.
  const format =
    period === "7d"
      ? "ddd D MMM, HH:mm"
      : period === "24h"
        ? "ddd HH:mm"
        : "HH:mm:ss";

  return (
    // Side by side from 640 px; on a phone the summary sits above the chart,
    // which then gets the full width.
    <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-end sm:gap-6">
      <div className="flex flex-none flex-wrap items-center gap-x-4 gap-y-1 text-12 sm:grid sm:gap-0.5">
        <span className="text-text-muted">Volume</span>
        <span className="text-18 font-semibold tabular-nums">
          {formatNumber(total)}
        </span>
        <span className={legendClass}>
          <StatusDot color={chartColors.series1} /> Lignes
        </span>
        <span className={legendClass}>
          <StatusDot color={statusColors.critical} /> Pic anormal
        </span>
        <ChartViewToggle value={view} onChange={setView} />
      </div>
      {view === "table" ? (
        <Table<LogVolumeBucket>
          className="min-w-0 sm:flex-1"
          size="small"
          rowKey="time"
          dataSource={histogram}
          pagination={false}
          scroll={{ y: 200 }}
          columns={[
            {
              title: "Début de l'intervalle",
              dataIndex: "time",
              render: (time: string) => dayjs(time).format(format),
            },
            {
              title: "Lignes",
              dataIndex: "count",
              align: "right",
              render: formatNumber,
            },
            {
              title: "Pic anormal",
              dataIndex: "anomalous",
              render: (anomalous: boolean) => (anomalous ? "Oui" : "—"),
            },
          ]}
        />
      ) : (
        <figure
          className="min-w-0 sm:flex-1"
          aria-label={`${plural(total, "ligne")} sur la période, ${plural(spikes, "pic anormal", "pics anormaux")}.`}
        >
          <ChartContainer height={64}>
            <BarChart
              data={data}
              margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
              barCategoryGap={2}
            >
              <XAxis dataKey="time" hide />
              <Tooltip
                cursor={hoverCursor}
                content={({ payload, ...props }) => (
                  <ChartTooltip
                    {...props}
                    payload={payload?.filter((entry) => entry.value !== 0)}
                    labelFormatter={(label) => dayjs(label).format(format)}
                  />
                )}
              />
              <Bar
                dataKey="normal"
                name="Lignes"
                stackId="volume"
                fill={chartColors.series1}
                fillOpacity={0.6}
                isAnimationActive={false}
              />
              <Bar
                dataKey="spike"
                name="Pic anormal"
                stackId="volume"
                fill={statusColors.critical}
                radius={[2, 2, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        </figure>
      )}
    </div>
  );
}
