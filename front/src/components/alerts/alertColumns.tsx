import { Tooltip, type TableColumnsType } from "antd";
import type { Alert, AlertSort } from "@/api/types";
import { AlertStatusTag } from "@/components/common/AlertStatusTag";
import { AnalystCell } from "@/components/common/AnalystCell";
import { SeverityTag } from "@/components/common/SeverityTag";
import { formatDateTime, formatEventTime } from "@/utils/format";

type SortOrder = "ascend" | "descend" | null;

/** Sort order of a column for the current API sort ("-x" means descending). */
function sortOrderOf(
  field: "timestamp" | "severity",
  sort: AlertSort,
): SortOrder {
  if (sort === field) return "ascend";
  if (sort === `-${field}`) return "descend";
  return null;
}

/**
 * Columns shared by the alerts table and the "recent alerts" card. With `sort`,
 * the time ("Heure") and severity ("Sévérité") columns can be sorted on the
 * server.
 */
export function getAlertColumns(sort?: AlertSort): TableColumnsType<Alert> {
  const sortable = (field: "timestamp" | "severity") =>
    sort
      ? {
          sorter: true,
          sortOrder: sortOrderOf(field, sort),
          sortDirections: ["descend", "ascend"] as SortOrder[],
        }
      : {};

  return [
    {
      title: "Heure",
      dataIndex: "timestamp",
      key: "timestamp",
      width: 110,
      ...sortable("timestamp"),
      render: (timestamp: string) => (
        <Tooltip title={formatDateTime(timestamp)}>
          <time
            dateTime={timestamp}
            className="font-mono text-12 text-text-muted"
          >
            {formatEventTime(timestamp)}
          </time>
        </Tooltip>
      ),
    },
    {
      title: "Source",
      dataIndex: "sourceId",
      key: "source",
      width: 190,
      render: (sourceId: string, alert) => (
        <span className="grid gap-px">
          <span className="truncate">{alert.sourceName}</span>
          <span className="font-mono text-11 text-text-muted">{sourceId}</span>
        </span>
      ),
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      ellipsis: { showTitle: true },
    },
    {
      title: "Sévérité",
      dataIndex: "severity",
      key: "severity",
      width: 130,
      ...sortable("severity"),
      render: (severity: Alert["severity"]) => (
        <SeverityTag severity={severity} />
      ),
    },
    {
      title: "Statut",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (status: Alert["status"]) => <AlertStatusTag status={status} />,
    },
    {
      title: "Assignée à",
      dataIndex: "assignee",
      key: "assignee",
      width: 170,
      render: (assignee: Alert["assignee"]) => (
        <AnalystCell analyst={assignee} />
      ),
    },
  ];
}
