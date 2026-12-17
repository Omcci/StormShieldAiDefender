import { useSystemStatus } from "@/api/system";
import { StatusDot } from "@/components/common/StatusDot";
import { getIngestionMeta } from "@/domain/system";
import { statusColors } from "@/theme/tokens";
import { cx } from "@/utils/cx";
import { formatNumber, formatTime } from "@/utils/format";

const group = "flex flex-wrap items-center gap-x-5 gap-y-1";
const item = "inline-flex items-center gap-1.5 whitespace-nowrap";
const valueClass = "font-semibold text-text tabular-nums";

/** Thin strip above the top bar showing platform health. */
export function StatusBar() {
  const { data, isError } = useSystemStatus();
  const ingestion = data ? getIngestionMeta(data.ingestion) : null;
  const value = (content: string | undefined) => (
    <span className={valueClass}>{content ?? "—"}</span>
  );

  return (
    <section
      className="flex justify-between gap-4 border-b border-surface-sunken bg-status-bar px-6 py-1 text-12 text-text-muted max-lg:px-3"
      aria-label="État de la plateforme"
    >
      <ul className={group}>
        <li className={item}>
          {isError ? (
            <>
              <StatusDot color={statusColors.critical} />
              <span className={valueClass}>État indisponible</span>
            </>
          ) : (
            <>
              <StatusDot color={ingestion?.color ?? statusColors.neutral} />
              <span className={valueClass}>
                {ingestion?.label ?? "Connexion…"}
              </span>
            </>
          )}
        </li>
        <li className={item}>
          Débit {value(data && `${formatNumber(data.eventsPerSecond)} év/s`)}
        </li>
        <li className={cx(item, "max-lg:hidden")}>
          Latence {value(data && `${formatNumber(data.latencyMs)} ms`)}
        </li>
        <li className={cx(item, "max-lg:hidden")}>
          Modèles IA {value(data && `${data.activeModels} en service`)}
        </li>
      </ul>
      <ul className={cx(group, "max-lg:hidden")}>
        <li className={item}>
          Dernière synchro {value(data && formatTime(data.lastSyncAt))}
        </li>
        <li className={item}>
          Env.{" "}
          <span className="font-semibold text-success">
            {data?.environment ?? "—"}
          </span>
        </li>
      </ul>
    </section>
  );
}
