import { Link } from "react-router";
import { Card, Switch } from "antd";
import { ClockCircleOutlined, RightOutlined } from "@ant-design/icons";
import type { Source } from "@/api/types";
import { Sparkline } from "@/components/charts/Sparkline";
import { IconBadge } from "@/components/common/IconBadge";
import { logsUrl } from "@/components/logs/useLogFilters";
import { StatusDot } from "@/components/common/StatusDot";
import {
  getSourceKindMeta,
  getSourceStatusMeta,
  getSourceTransportLabel,
} from "@/domain/sources";
import { chartColors, statusColors } from "@/theme/tokens";
import { cx } from "@/utils/cx";
import { formatNumber, formatRelative } from "@/utils/format";

interface SourceCardProps {
  source: Source;
  toggling: boolean;
  onToggle: (enabled: boolean) => void;
}

export function SourceCard({ source, toggling, onToggle }: SourceCardProps) {
  const kind = getSourceKindMeta(source.kind);
  const status = getSourceStatusMeta(source.status);
  const disabled = source.status === "disabled";
  const failing = source.status === "error";
  const Icon = kind.icon;

  return (
    <Card
      className={cx(
        "h-full",
        failing && "border-critical-border",
        disabled && "bg-surface-sunken",
      )}
      aria-labelledby={`source-${source.id}`}
      role="group"
    >
      <div className="flex items-start gap-3">
        <IconBadge icon={<Icon />} size={36} />
        <div className="min-w-0 flex-1">
          <h2
            id={`source-${source.id}`}
            className={cx(
              "truncate text-14 leading-[1.35] font-semibold",
              disabled && "text-text-muted",
            )}
          >
            {source.name}
          </h2>
          <p className="mt-0.5 text-12 text-text-muted">
            {kind.label} · {getSourceTransportLabel(source.transport)}
          </p>
        </div>
        <Switch
          checked={!disabled}
          loading={toggling}
          onChange={onToggle}
          aria-label={`Collecte de la source ${source.name}`}
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-13">
        <span
          className={cx(
            "inline-flex items-center gap-2",
            failing && "font-semibold text-critical-text",
          )}
        >
          <StatusDot color={status.color} />
          {status.label}
        </span>
        <span className="inline-flex items-baseline gap-1 tabular-nums">
          <strong>
            {disabled ? "—" : formatNumber(source.eventsPerSecond)}
          </strong>
          {!disabled && <span className="text-11 text-text-muted">év/s</span>}
        </span>
      </div>

      {source.statusDetail && (
        <p className="mt-1 ml-4 text-12 text-critical-text">
          {source.statusDetail}
        </p>
      )}

      <div className="mt-2.5 h-9">
        {disabled ? (
          <div
            className="h-full border-b-[1.5px] border-dashed border-border-strong"
            aria-hidden="true"
          />
        ) : (
          <Sparkline
            data={source.throughput}
            color={failing ? statusColors.critical : chartColors.series1}
            height={36}
          />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-12 text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <ClockCircleOutlined aria-hidden="true" />
          {source.lastEventAt
            ? `Dernier événement ${formatRelative(source.lastEventAt)}`
            : "Aucun événement reçu"}
        </span>
        {failing && (
          <Link
            to={logsUrl({ q: `source:${source.id}`, period: "24h" })}
            className="inline-flex items-center gap-1 font-semibold whitespace-nowrap"
          >
            Diagnostiquer <RightOutlined aria-hidden="true" />
          </Link>
        )}
      </div>
    </Card>
  );
}
