import { Card } from "antd";
import { Link } from "react-router";
import { Pie, PieChart, Tooltip } from "recharts";
import type { SeverityCounts } from "@/api/types";
import { alertsUrl } from "@/app/urlFilters";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { ChartTooltip } from "@/components/charts/ChartTooltip";
import { CardTitle } from "@/components/common/CardTitle";
import { SEVERITIES, severityMeta } from "@/domain/severity";
import { colors } from "@/theme/tokens";
import { formatShare, plural } from "@/utils/format";

interface SeverityBreakdownCardProps {
  counts: SeverityCounts | undefined;
  loading: boolean;
}

/** Donut of open alerts by severity; the legend doubles as the data table. */
export function SeverityBreakdownCard({
  counts,
  loading,
}: SeverityBreakdownCardProps) {
  const data = SEVERITIES.map((severity) => ({
    severity,
    name: severityMeta[severity].label,
    value: counts?.[severity] ?? 0,
    fill: severityMeta[severity].color,
  }));
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <Card
      className="h-full"
      title={<CardTitle>Sévérité</CardTitle>}
      extra={
        <span className="text-12 text-text-muted">
          {plural(total, "alerte ouverte", "alertes ouvertes")}
        </span>
      }
      loading={loading}
    >
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative w-42 flex-none">
          <ChartContainer height={168}>
            {/* Same figures as the list beside it, so no keyboard focus. */}
            <PieChart accessibilityLayer={false}>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="70%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={2}
                stroke={colors.surface}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Tooltip
                content={({ active, payload }) => (
                  <ChartTooltip active={active} payload={payload} />
                )}
              />
            </PieChart>
          </ChartContainer>
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
            aria-hidden="true"
          >
            <span className="text-28 leading-[1.1] font-semibold">{total}</span>
            <span className="text-12 text-text-muted">alertes</span>
          </div>
        </div>

        <ul
          className="grid grow basis-40 gap-3"
          aria-label="Alertes ouvertes par sévérité"
        >
          {data.map((entry) => (
            <li
              key={entry.severity}
              className="grid grid-cols-[10px_1fr_auto_44px] items-center gap-2.5 text-14"
            >
              <span
                className="size-2.5 rounded-[3px]"
                style={{ background: entry.fill }}
                aria-hidden="true"
              />
              <Link
                to={alertsUrl({ severity: entry.severity })}
                className="text-text hover:text-primary-light hover:underline"
              >
                {entry.name}
              </Link>
              <span className="text-right font-semibold tabular-nums">
                {entry.value}
              </span>
              <span className="text-right text-12 text-text-muted tabular-nums">
                {total ? formatShare(entry.value / total) : "—"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
