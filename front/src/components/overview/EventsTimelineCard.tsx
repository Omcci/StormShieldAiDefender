import { useMemo, useState } from "react";
import { Card, Table } from "antd";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimelinePoint, TimeRange } from "@/api/types";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { ChartTooltip } from "@/components/charts/ChartTooltip";
import {
  ChartViewToggle,
  type ChartView,
} from "@/components/charts/ChartViewToggle";
import {
  axisProps,
  gridProps,
  hoverCursor,
  lineCursor,
} from "@/components/charts/chartTheme";
import { CardTitle } from "@/components/common/CardTitle";
import { StatusDot } from "@/components/common/StatusDot";
import { getTimeRangeMeta } from "@/domain/overview";
import { chartColors } from "@/theme/tokens";
import dayjs from "@/utils/dayjs";
import { formatCompact, formatNumber } from "@/utils/format";

interface EventsTimelineCardProps {
  timeline: TimelinePoint[] | undefined;
  range: TimeRange;
  loading: boolean;
}

const SYNC_ID = "overview-timeline";

/**
 * Events and anomalies differ by three orders of magnitude, so they get two
 * stacked panels sharing the time axis (with synchronized tooltips) rather than
 * a dual-axis chart.
 */
export function EventsTimelineCard({
  timeline,
  range,
  loading,
}: EventsTimelineCardProps) {
  const [view, setView] = useState<ChartView>("chart");
  const data = useMemo(() => timeline ?? [], [timeline]);
  const tick = (iso: string) =>
    dayjs(iso).format(range === "24h" ? "HH:mm" : "ddd D");
  const fullLabel = (label: string | number) =>
    dayjs(label).format(range === "24h" ? "D MMM, HH:mm" : "dddd D MMM, HH:mm");

  const totals = useMemo(
    () =>
      data.reduce(
        (sum, point) => ({
          events: sum.events + point.events,
          anomalies: sum.anomalies + point.anomalies,
        }),
        { events: 0, anomalies: 0 },
      ),
    [data],
  );

  return (
    <Card
      className="h-full"
      title={
        <CardTitle>
          Événements & anomalies ({getTimeRangeMeta(range).short})
        </CardTitle>
      }
      extra={<ChartViewToggle value={view} onChange={setView} />}
      loading={loading}
    >
      {view === "table" ? (
        <Table<TimelinePoint>
          size="small"
          rowKey="time"
          dataSource={data}
          pagination={{ pageSize: 8, size: "small", showSizeChanger: false }}
          columns={[
            {
              title: "Période",
              dataIndex: "time",
              render: (time: string) => fullLabel(time),
            },
            {
              title: "Événements",
              dataIndex: "events",
              align: "right",
              render: formatNumber,
            },
            {
              title: "Anomalies",
              dataIndex: "anomalies",
              align: "right",
              render: formatNumber,
            },
          ]}
        />
      ) : (
        <figure
          aria-label={`Sur la période : ${formatNumber(totals.events)} événements ingérés et ${formatNumber(totals.anomalies)} anomalies détectées.`}
        >
          <div className="mb-1 flex items-center gap-2 text-12 text-text-muted">
            <StatusDot color={chartColors.series1} />
            Événements ingérés
          </div>
          <ChartContainer height={150}>
            <AreaChart
              data={data}
              syncId={SYNC_ID}
              margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="time" hide />
              <YAxis {...axisProps} width={48} tickFormatter={formatCompact} />
              <Tooltip
                cursor={lineCursor}
                content={(props) => (
                  <ChartTooltip {...props} labelFormatter={fullLabel} />
                )}
              />
              <Area
                type="monotone"
                dataKey="events"
                name="Événements"
                stroke={chartColors.series1}
                strokeWidth={2}
                fill={chartColors.series1}
                fillOpacity={0.12}
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>

          <div className="mt-3 mb-1 flex items-center gap-2 text-12 text-text-muted">
            <StatusDot color={chartColors.anomaly} />
            Anomalies détectées
          </div>
          <ChartContainer height={96}>
            <BarChart
              data={data}
              syncId={SYNC_ID}
              margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid {...gridProps} />
              <XAxis
                dataKey="time"
                {...axisProps}
                tickFormatter={tick}
                minTickGap={40}
                interval="preserveStartEnd"
              />
              <YAxis {...axisProps} width={48} allowDecimals={false} />
              <Tooltip
                cursor={hoverCursor}
                content={(props) => (
                  <ChartTooltip {...props} labelFormatter={fullLabel} />
                )}
              />
              <Bar
                dataKey="anomalies"
                name="Anomalies"
                fill={chartColors.anomaly}
                radius={[3, 3, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        </figure>
      )}
    </Card>
  );
}
