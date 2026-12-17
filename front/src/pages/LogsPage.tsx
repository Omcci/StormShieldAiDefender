import { useCallback, useId, useMemo, useState } from "react";
import { Button, Switch } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { fetchLogsForExport, useLogs } from "@/api/logs";
import type { LogQuery } from "@/api/types";
import { useLogFilters } from "@/app/urlFilters";
import { FilteredLayout } from "@/components/common/Filters";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusDot } from "@/components/common/StatusDot";
import { QueryState } from "@/components/feedback/QueryState";
import { LogFiltersPanel } from "@/components/logs/LogFiltersPanel";
import { LogSearchBar } from "@/components/logs/LogSearchBar";
import { LogsTable } from "@/components/logs/LogsTable";
import { LogVolumeChart } from "@/components/logs/LogVolumeChart";
import { getLogLevelMeta, getLogPeriodMeta } from "@/domain/logs";
import { useCsvExport } from "@/hooks/useCsvExport";
import { usePageInRange } from "@/hooks/usePageInRange";
import { statusColors } from "@/theme/tokens";
import { formatIsoTimestamp, plural } from "@/utils/format";

export default function LogsPage() {
  const liveSwitchId = useId();
  const { filters, update, reset } = useLogFilters();
  const [live, setLive] = useState(false);

  const query = useMemo<LogQuery>(
    () => ({
      q: filters.q,
      sourceIds: filters.sourceIds,
      levels: filters.levels,
      period: filters.period,
      page: filters.page,
      pageSize: filters.pageSize,
    }),
    [filters],
  );
  const logsQuery = useLogs(query, { live });
  const { data, isPending, isPlaceholderData } = logsQuery;

  usePageInRange(
    data,
    { page: filters.page, pageSize: filters.pageSize, isPlaceholderData },
    useCallback(
      (page: number) => update({ page }, { replace: true }),
      [update],
    ),
  );

  const { exporting, exportCsv } = useCsvExport({
    filename: "storm-ai-logs",
    headers: ["Horodatage (ISO 8601)", "Source", "Niveau", "Message"],
    fetchRows: () => fetchLogsForExport(query),
    toRow: (log) => [
      formatIsoTimestamp(log.timestamp),
      log.sourceId,
      getLogLevelMeta(log.level).label,
      log.message,
    ],
    done: ["ligne exportée", "lignes exportées"],
  });

  return (
    <>
      <PageHeader
        title="Logs"
        meta={
          data && (
            // The new count is announced after a search or a filter change,
            // but not every 5 seconds in live mode.
            <span aria-live={live ? "off" : "polite"}>
              {plural(data.total, "ligne")} ·{" "}
              {getLogPeriodMeta(data.period).short}
            </span>
          )
        }
        actions={
          <>
            <span className="mr-2 inline-flex cursor-pointer items-center gap-2 font-medium">
              {live && <StatusDot color={statusColors.good} />}
              <Switch
                id={liveSwitchId}
                checked={live}
                onChange={setLive}
                size="small"
              />
              <label htmlFor={liveSwitchId}>Flux en direct</label>
            </span>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => void exportCsv()}
              loading={exporting}
              disabled={!data?.total}
            >
              Exporter
            </Button>
          </>
        }
      />

      <LogSearchBar
        key={filters.q}
        value={filters.q}
        onSearch={(q) => update({ q })}
      />

      <FilteredLayout
        filters={
          <LogFiltersPanel
            filters={filters}
            sourceCounts={data?.sourceCounts}
            countsStale={isPlaceholderData}
            countsFailed={logsQuery.isError && !data}
            onChange={update}
            onReset={reset}
          />
        }
      >
        <QueryState query={logsQuery} inset>
          <>
            {data && (
              // Labeled with the period of the data shown, which lags behind
              // the filter while the next period loads.
              <div data-stale={isPlaceholderData} aria-busy={isPlaceholderData}>
                <LogVolumeChart
                  histogram={data.histogram}
                  total={data.total}
                  period={data.period}
                />
              </div>
            )}
            <LogsTable
              data={data}
              loading={isPending || isPlaceholderData}
              page={filters.page}
              pageSize={filters.pageSize}
              onPageChange={(page, pageSize) => update({ page, pageSize })}
            />
          </>
        </QueryState>
      </FilteredLayout>
    </>
  );
}
