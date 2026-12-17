import { Checkbox, Select } from "antd";
import { useAlertTypes } from "@/api/alerts";
import { useAnalysts } from "@/api/analysts";
import { useSources } from "@/api/sources";
import type { AlertStatus } from "@/api/types";
import {
  FilterField,
  FilterFieldset,
  FilterPanel,
} from "@/components/common/Filters";
import {
  ALERT_STATUSES,
  alertStatusMeta,
  ME,
  UNASSIGNED,
} from "@/domain/alerts";
import type { AlertFilters } from "@/domain/alertFilters";

interface AlertFiltersPanelProps {
  filters: AlertFilters;
  statusCounts: Record<AlertStatus, number> | undefined;
  onChange: (patch: Partial<AlertFilters>) => void;
  onReset: () => void;
}

export function AlertFiltersPanel({
  filters,
  statusCounts,
  onChange,
  onReset,
}: AlertFiltersPanelProps) {
  // Only names are needed for the dropdown, so no live throughput polling.
  const sources = useSources({ live: false });
  const types = useAlertTypes();
  const analysts = useAnalysts();

  return (
    <FilterPanel onReset={onReset}>
      <FilterField label="Source" htmlFor="alert-filter-source">
        <Select
          id="alert-filter-source"
          allowClear
          placeholder="Toutes les sources"
          value={filters.sourceId}
          onChange={(sourceId?: string) => onChange({ sourceId })}
          loading={sources.isPending}
          options={sources.data?.map((source) => ({
            value: source.id,
            label: source.name,
          }))}
          showSearch={{ optionFilterProp: "label" }}
        />
      </FilterField>

      <FilterField label="Type d'alerte" htmlFor="alert-filter-type">
        <Select
          id="alert-filter-type"
          allowClear
          placeholder="Tous les types"
          value={filters.type}
          onChange={(type?: string) => onChange({ type })}
          loading={types.isPending}
          options={types.data?.map((type) => ({ value: type, label: type }))}
          showSearch={{ optionFilterProp: "label" }}
          popupMatchSelectWidth={false}
        />
      </FilterField>

      <FilterField label="Assignée à" htmlFor="alert-filter-assignee">
        <Select
          id="alert-filter-assignee"
          allowClear
          placeholder="Tout le monde"
          value={filters.assignee}
          onChange={(assignee?: string) => onChange({ assignee })}
          loading={analysts.isPending}
          options={[
            { value: ME, label: "Moi" },
            { value: UNASSIGNED, label: "Non assignées" },
            ...(analysts.data ?? []).map((analyst) => ({
              value: analyst.id,
              label: analyst.name,
            })),
          ]}
        />
      </FilterField>

      <FilterFieldset legend="Statut">
        <Checkbox.Group<AlertStatus>
          value={filters.statuses}
          onChange={(statuses) => onChange({ statuses })}
          options={ALERT_STATUSES.map((status) => ({
            value: status,
            label: (
              <span className="inline-flex min-w-37.5 justify-between gap-3">
                {alertStatusMeta[status].label}{" "}
                <span className="text-12 text-text-muted tabular-nums">
                  {statusCounts?.[status] ?? ""}
                </span>
              </span>
            ),
          }))}
        />
        {filters.statuses.length === 0 && (
          <p className="mt-2 text-12 text-text-muted">
            Aucun statut coché : tous les statuts sont affichés.
          </p>
        )}
      </FilterFieldset>
    </FilterPanel>
  );
}
