import { Checkbox, Radio, Skeleton } from "antd";
import { useSources } from "@/api/sources";
import type { LogLevel, LogList, LogPeriod } from "@/api/types";
import { FilterFieldset, FilterPanel } from "@/components/common/Filters";
import { LogLevelTag } from "@/components/common/LogLevelTag";
import { LOG_LEVELS, LOG_PERIODS, logPeriodMeta } from "@/domain/logs";
import { formatNumber } from "@/utils/format";
import type { LogFilters } from "@/domain/logFilters";

interface LogFiltersPanelProps {
  filters: LogFilters;
  sourceCounts: LogList["sourceCounts"] | undefined;
  /** The counts belong to the previous filters while the new ones load. */
  countsStale: boolean;
  /** The logs could not be loaded, so there are no counts to show. */
  countsFailed: boolean;
  onChange: (patch: Partial<LogFilters>) => void;
  onReset: () => void;
}

export function LogFiltersPanel({
  filters,
  sourceCounts,
  countsStale,
  countsFailed,
  onChange,
  onReset,
}: LogFiltersPanelProps) {
  // A selected source stays listed even with no match, or when it no longer
  // exists, so an active filter can always be seen and cleared.
  const { data: sources } = useSources({ live: false });
  const sourceOptions = sourceCounts && [
    ...sourceCounts,
    ...filters.sourceIds
      .filter((id) => !sourceCounts.some((entry) => entry.sourceId === id))
      .map((id) => ({
        sourceId: id,
        name: sources?.find((source) => source.id === id)?.name ?? id,
        count: 0,
      })),
  ];

  return (
    <FilterPanel onReset={onReset}>
      <FilterFieldset legend="Période">
        <Radio.Group
          value={filters.period}
          onChange={(event) =>
            onChange({ period: event.target.value as LogPeriod })
          }
          options={LOG_PERIODS.map((period) => ({
            value: period,
            label: logPeriodMeta[period].label,
          }))}
        />
      </FilterFieldset>

      <FilterFieldset legend="Niveau">
        <Checkbox.Group<LogLevel>
          value={filters.levels}
          onChange={(levels) => onChange({ levels })}
          options={LOG_LEVELS.map((level) => ({
            value: level,
            label: <LogLevelTag level={level} />,
          }))}
        />
      </FilterFieldset>

      <FilterFieldset legend="Source">
        {!sourceOptions ? (
          countsFailed ? (
            <span className="text-13 text-text-muted">
              Sources indisponibles.
            </span>
          ) : (
            <Skeleton active title={false} paragraph={{ rows: 3 }} />
          )
        ) : sourceOptions.length ? (
          // While the next filters load, the list stays in place (it is being
          // clicked) and only the counts are dimmed.
          <Checkbox.Group<string>
            aria-busy={countsStale}
            value={filters.sourceIds}
            onChange={(sourceIds) => onChange({ sourceIds })}
            options={sourceOptions.map((source) => ({
              value: source.sourceId,
              label: (
                <span className="inline-flex w-42.5 justify-between gap-3">
                  <span className="truncate">{source.name}</span>{" "}
                  <span
                    className="font-mono text-11 text-text-muted"
                    data-stale={countsStale}
                  >
                    {formatNumber(source.count)}
                  </span>
                </span>
              ),
            }))}
          />
        ) : (
          <span className="text-13 text-text-muted">
            Aucune source sur la période.
          </span>
        )}
      </FilterFieldset>
    </FilterPanel>
  );
}
