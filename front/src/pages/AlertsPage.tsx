import { useCallback, useMemo, useState } from "react";
import { App, Button } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import {
  fetchAlertsForExport,
  useAlerts,
  useIsUpdatingAlerts,
  useUpdateAlerts,
} from "@/api/alerts";
import type { AlertQuery } from "@/api/types";
import { useAlertFilters } from "@/app/urlFilters";
import { useCurrentUser } from "@/auth/useAuth";
import { AlertFiltersPanel } from "@/components/alerts/AlertFiltersPanel";
import { AlertsTable } from "@/components/alerts/AlertsTable";
import { BulkActionsBar } from "@/components/alerts/BulkActionsBar";
import { SeverityFilter } from "@/components/alerts/SeverityFilter";
import { FilteredLayout } from "@/components/common/Filters";
import { PageHeader } from "@/components/common/PageHeader";
import { QueryState } from "@/components/feedback/QueryState";
import {
  alertActionChanges,
  alertActionDone,
  bulkActionConfirmation,
  getAlertStatusMeta,
  type AlertAction,
} from "@/domain/alerts";
import { getSeverityMeta } from "@/domain/severity";
import { useActionFeedback } from "@/hooks/useActionFeedback";
import { useCsvExport } from "@/hooks/useCsvExport";
import { useFocusFallback } from "@/hooks/useFocusFallback";
import { usePageInRange } from "@/hooks/usePageInRange";
import { formatIsoTimestamp, plural } from "@/utils/format";

const PAGE_SIZE = 20;

interface Selection {
  /** The view (filters and page) in which the selection was made. */
  view: string;
  ids: string[];
}

export default function AlertsPage() {
  const user = useCurrentUser();
  const notify = useActionFeedback();
  const { filters, update, reset } = useAlertFilters();

  const query = useMemo<AlertQuery>(
    () => ({
      severity: filters.severity,
      statuses: filters.statuses,
      sourceId: filters.sourceId,
      type: filters.type,
      assigneeId: filters.assignee,
      sort: filters.sort,
      page: filters.page,
      pageSize: PAGE_SIZE,
    }),
    [filters],
  );
  const alertsQuery = useAlerts(query);
  const { data, isPending, isPlaceholderData } = alertsQuery;
  const { mutateAsync: updateAlerts } = useUpdateAlerts();
  const updating = useIsUpdatingAlerts();

  usePageInRange(
    data,
    { page: filters.page, pageSize: PAGE_SIZE, isPlaceholderData },
    useCallback(
      (page: number) => update({ page }, { replace: true }),
      [update],
    ),
  );

  // A selection only applies to the rows on screen. It is cleared whenever the
  // view changes (filters, bell, back button), and rows that leave the view
  // after an action or a background refresh drop out of it.
  const view = JSON.stringify(query);
  const [selection, setSelection] = useState<Selection>({ view, ids: [] });
  const selectedIds = useMemo(() => {
    if (selection.view !== view || !data || isPlaceholderData) return [];
    const onScreen = new Set(data.items.map((alert) => alert.id));
    return selection.ids.filter((id) => onScreen.has(id));
  }, [selection, view, data, isPlaceholderData]);
  const setSelectedIds = useCallback(
    (ids: string[]) => setSelection({ view, ids }),
    [view],
  );

  const { fallbackRef, watchFocus } = useFocusFallback<HTMLDivElement>();
  const runAction = useCallback(
    async (ids: string[], action: AlertAction) => {
      watchFocus();
      const done = await notify(
        updateAlerts({ ids, ...alertActionChanges[action] }),
        `${plural(ids.length, ...alertActionDone[action])}.`,
      );
      if (done) {
        setSelection((current) => ({
          ...current,
          ids: current.ids.filter((id) => !ids.includes(id)),
        }));
      }
    },
    [updateAlerts, notify, watchFocus],
  );

  const { modal } = App.useApp();
  const runBulkAction = (action: AlertAction) => {
    const ids = selectedIds;
    const confirmation = bulkActionConfirmation(action, ids.length);
    if (!confirmation) {
      void runAction(ids, action);
      return;
    }
    modal.confirm({
      ...confirmation,
      cancelText: "Annuler",
      // The dialog stays open, its button spinning, until the action is done.
      onOk: () => runAction(ids, action),
    });
  };

  const { exporting, exportCsv } = useCsvExport({
    filename: "storm-ai-alertes",
    headers: [
      "Identifiant",
      "Horodatage (ISO 8601)",
      "Source",
      "Type",
      "Sévérité",
      "Statut",
      "Assignée à",
    ],
    fetchRows: () => fetchAlertsForExport(query),
    toRow: (alert) => [
      alert.id,
      formatIsoTimestamp(alert.timestamp),
      alert.sourceName,
      alert.type,
      getSeverityMeta(alert.severity).label,
      getAlertStatusMeta(alert.status).label,
      alert.assignee?.name,
    ],
    done: ["alerte exportée", "alertes exportées"],
  });

  return (
    <>
      <PageHeader
        title="Alertes"
        meta={
          data && (
            // Dimmed while the new filters load, since it still counts the
            // previous results. Screen readers announce the new count, as a
            // sighted user sees the list change.
            <span data-stale={isPlaceholderData} aria-live="polite">
              {plural(data.total, "alerte")} pour ces filtres
            </span>
          )
        }
        actions={
          <Button
            icon={<DownloadOutlined />}
            onClick={() => void exportCsv()}
            loading={exporting}
            disabled={!data?.total}
          >
            Exporter CSV
          </Button>
        }
      />

      <div className="mb-4" data-stale={isPlaceholderData}>
        <SeverityFilter
          value={filters.severity}
          counts={data?.severityCounts}
          onChange={(severity) => update({ severity })}
        />
      </div>

      <FilteredLayout
        filters={
          <AlertFiltersPanel
            filters={filters}
            statusCounts={isPlaceholderData ? undefined : data?.statusCounts}
            onChange={update}
            onReset={reset}
          />
        }
      >
        <QueryState query={alertsQuery} inset>
          {/* Receives focus when an action removes the control that had it. */}
          <div
            ref={fallbackRef}
            tabIndex={-1}
            role="region"
            aria-label="Liste des alertes"
            className="outline-none"
          >
            {selectedIds.length > 0 && (
              <BulkActionsBar
                count={selectedIds.length}
                loading={updating}
                onAction={runBulkAction}
                onClear={() => setSelectedIds([])}
              />
            )}
            <AlertsTable
              data={data}
              loading={isPending || isPlaceholderData}
              sort={filters.sort}
              page={filters.page}
              pageSize={PAGE_SIZE}
              currentUserId={user.id}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              onSortChange={(sort) => update({ sort })}
              onPageChange={(page) => update({ page })}
              onAction={runAction}
            />
          </div>
        </QueryState>
      </FilteredLayout>
    </>
  );
}
