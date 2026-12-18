import { useState } from "react";
import { Col, Row, Select } from "antd";
import { useOverview } from "@/api/overview";
import type { TimeRange } from "@/api/types";
import { Delta } from "@/components/common/Delta";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusDot } from "@/components/common/StatusDot";
import { QueryState } from "@/components/feedback/QueryState";
import { EventsTimelineCard } from "@/components/overview/EventsTimelineCard";
import { Kpi, KpiStrip } from "@/components/overview/KpiStrip";
import { RecentAlertsCard } from "@/components/overview/RecentAlertsCard";
import { SeverityBreakdownCard } from "@/components/overview/SeverityBreakdownCard";
import { statusColors } from "@/theme/tokens";
import {
  getTimeRangeMeta,
  TIME_RANGES,
  timeRangeMeta,
} from "@/domain/overview";
import {
  formatCompact,
  formatNumber,
  formatTime,
  plural,
} from "@/utils/format";

const RANGE_OPTIONS = TIME_RANGES.map((value) => ({
  value,
  label: timeRangeMeta[value].label,
}));

export default function OverviewPage() {
  const [range, setRange] = useState<TimeRange>("24h");
  const overviewQuery = useOverview(range);
  const { data, isPending, isPlaceholderData, dataUpdatedAt } = overviewQuery;
  // While another range loads, the previous figures stay on screen, dimmed, and
  // their labels must describe them rather than the newly selected range.
  const shownRange = data?.range ?? range;
  const vsLabel = getTimeRangeMeta(shownRange).comparison;

  return (
    <>
      <PageHeader
        title="Vue d'ensemble"
        meta={
          dataUpdatedAt > 0 && (
            <>
              <StatusDot color={statusColors.good} />
              Temps réel · mis à jour à{" "}
              {formatTime(new Date(dataUpdatedAt).toISOString())}
            </>
          )
        }
        actions={
          <Select<TimeRange>
            value={range}
            onChange={setRange}
            options={RANGE_OPTIONS}
            aria-label="Période"
            className="min-w-42.5"
          />
        }
      />

      <QueryState query={overviewQuery}>
        {/* minmax(0, …): wide charts and tables must not stretch the page. */}
        <div
          className="grid grid-cols-[minmax(0,1fr)] gap-4"
          data-stale={isPlaceholderData}
          aria-busy={isPlaceholderData}
        >
          <KpiStrip>
            <Kpi
              title="Événements ingérés"
              value={data && formatCompact(data.events.value)}
              trend={data?.events.trend}
              footer={
                data && <Delta value={data.events.deltaPct} suffix={vsLabel} />
              }
              loading={isPending}
            />
            <Kpi
              title="Anomalies détectées"
              value={data && formatNumber(data.anomalies.value)}
              trend={data?.anomalies.trend}
              footer={
                data && (
                  <Delta
                    value={data.anomalies.deltaPct}
                    increaseIs="bad"
                    suffix={vsLabel}
                  />
                )
              }
              loading={isPending}
            />
            <Kpi
              title="Alertes ouvertes"
              value={data && formatNumber(data.openAlerts.value)}
              trend={data?.openAlerts.trend}
              footer={
                data && (
                  <>
                    <StatusDot color={statusColors.critical} />
                    <span>
                      {plural(data.openAlerts.bySeverity.critical, "critique")}
                    </span>
                    <span>
                      · {plural(data.openAlerts.bySeverity.high, "élevée")}
                    </span>
                  </>
                )
              }
              loading={isPending}
            />
            <Kpi
              title="Sources connectées"
              value={
                data && `${data.sources.connected} / ${data.sources.total}`
              }
              trend={data?.sources.trend}
              footer={
                data && (
                  <>
                    {data.sources.error > 0 && (
                      <StatusDot color={statusColors.critical} />
                    )}
                    <span>{data.sources.error} en erreur</span>
                    <span>· {plural(data.sources.disabled, "désactivée")}</span>
                  </>
                )
              }
              loading={isPending}
            />
          </KpiStrip>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={16}>
              <EventsTimelineCard
                timeline={data?.timeline}
                range={shownRange}
                loading={isPending}
              />
            </Col>
            <Col xs={24} xl={8}>
              <SeverityBreakdownCard
                counts={data?.openAlerts.bySeverity}
                loading={isPending}
              />
            </Col>
          </Row>
        </div>
      </QueryState>

      {/* Runs its own query, so it stays useful when /overview fails. */}
      <div className="mt-4">
        <RecentAlertsCard />
      </div>
    </>
  );
}
