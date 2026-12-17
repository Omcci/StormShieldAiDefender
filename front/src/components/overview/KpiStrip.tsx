import { useId, type ReactNode } from "react";
import { Skeleton } from "antd";
import { Sparkline } from "@/components/charts/Sparkline";
import { chartColors } from "@/theme/tokens";

/**
 * The overview's key figures in a single panel, split by hairlines: one row
 * on wide screens, two or one column on narrower ones. A description list:
 * each figure is read with its label.
 */
export function KpiStrip({ children }: { children: ReactNode }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="sr-only">
        Indicateurs clés
      </h2>
      {/* The 1px gaps let the border color show through as dividers,
          whatever the number of columns. */}
      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        {children}
      </dl>
    </section>
  );
}

interface KpiProps {
  title: string;
  value: ReactNode;
  footer?: ReactNode;
  trend?: number[];
  loading?: boolean;
}

/** One figure of the strip, with its trend and a comparison underneath. */
export function Kpi({ title, value, footer, trend, loading }: KpiProps) {
  return (
    <div className="min-w-0 bg-surface px-5 py-4">
      <dt className="text-13 text-text-muted">{title}</dt>
      {loading ? (
        <dd>
          <Skeleton active title={false} paragraph={{ rows: 2 }} />
        </dd>
      ) : (
        <dd className="mt-1 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-28 leading-tight font-semibold tabular-nums">
              {value}
            </p>
            {footer && (
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-12 text-text-muted">
                {footer}
              </div>
            )}
          </div>
          {trend && (
            <div className="w-24 flex-none">
              <Sparkline data={trend} color={chartColors.series1} />
            </div>
          )}
        </dd>
      )}
    </div>
  );
}
