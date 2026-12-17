import { useMemo } from "react";
import {
  Button,
  Dropdown,
  Table,
  type MenuProps,
  type TableColumnsType,
} from "antd";
import {
  CheckOutlined,
  MoreOutlined,
  StopOutlined,
  UndoOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import type { Alert, AlertList, AlertSort } from "@/api/types";
import { isOpenAlert, type AlertAction } from "@/domain/alerts";
import { plural } from "@/utils/format";
import { getAlertColumns } from "./alertColumns";

interface AlertsTableProps {
  data: AlertList | undefined;
  loading: boolean;
  sort: AlertSort;
  page: number;
  pageSize: number;
  currentUserId: string;
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onSortChange: (sort: AlertSort) => void;
  onPageChange: (page: number) => void;
  onAction: (ids: string[], action: AlertAction) => void;
}

function rowActions(alert: Alert, currentUserId: string): MenuProps["items"] {
  const isOpen = isOpenAlert(alert);
  return [
    {
      key: "take",
      icon: <UserAddOutlined />,
      label: "Prendre en charge",
      disabled:
        alert.status === "in_progress" && alert.assignee?.id === currentUserId,
    },
    {
      key: "resolve",
      icon: <CheckOutlined />,
      label: "Marquer comme résolue",
      disabled: alert.status === "resolved",
    },
    {
      key: "false_positive",
      icon: <StopOutlined />,
      label: "Classer en faux positif",
      disabled: alert.status === "false_positive",
    },
    { type: "divider" },
    {
      key: "reopen",
      icon: <UndoOutlined />,
      label: "Rouvrir",
      disabled: isOpen,
    },
  ];
}

/**
 * Alerts table, paginated and sorted on the server, with selection and row
 * actions.
 */
export function AlertsTable({
  data,
  loading,
  sort,
  page,
  pageSize,
  currentUserId,
  selectedIds,
  onSelectionChange,
  onSortChange,
  onPageChange,
  onAction,
}: AlertsTableProps) {
  const columns = useMemo<TableColumnsType<Alert>>(
    () => [
      ...getAlertColumns(sort),
      {
        key: "actions",
        title: <span className="sr-only">Actions</span>,
        width: 56,
        align: "center",
        render: (_, alert) => (
          <Dropdown
            trigger={["click"]}
            placement="bottomRight"
            menu={{
              items: rowActions(alert, currentUserId),
              onClick: ({ key }) => onAction([alert.id], key as AlertAction),
            }}
          >
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              aria-label={`Actions pour l'alerte ${alert.id}`}
            />
          </Dropdown>
        ),
      },
    ],
    [sort, currentUserId, onAction],
  );

  return (
    <Table<Alert>
      rowKey="id"
      columns={columns}
      dataSource={data?.items}
      loading={loading}
      scroll={{ x: 980 }}
      rowSelection={{
        selectedRowKeys: selectedIds,
        onChange: (keys) => onSelectionChange(keys.map(String)),
        getCheckboxProps: (alert) => ({
          "aria-label": `Sélectionner l'alerte ${alert.id}`,
        }),
      }}
      pagination={{
        current: page,
        pageSize,
        total: data?.total ?? 0,
        showSizeChanger: false,
        showTotal: (total, [from, to]) =>
          `${from}–${to} sur ${plural(total, "alerte")}`,
      }}
      onChange={(pagination, _filters, sorter, { action }) => {
        if (action === "paginate") onPageChange(pagination.current ?? 1);
        if (action === "sort") {
          const { columnKey, order } =
            (Array.isArray(sorter) ? sorter[0] : sorter) ?? {};
          const field = columnKey === "severity" ? "severity" : "timestamp";
          onSortChange(
            !order ? "-timestamp" : order === "ascend" ? field : `-${field}`,
          );
        }
      }}
    />
  );
}
