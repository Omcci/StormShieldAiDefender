import { Table, type TableColumnsType } from "antd";
import type { LogEntry, LogList } from "@/api/types";
import { LogLevelTag } from "@/components/common/LogLevelTag";
import { LOG_PAGE_SIZES } from "@/domain/logs";
import { formatDateTime, formatLogTimestamp, plural } from "@/utils/format";

const COLUMNS: TableColumnsType<LogEntry> = [
  {
    title: "Horodatage",
    dataIndex: "timestamp",
    width: 170,
    render: (timestamp: string) => (
      <time
        dateTime={timestamp}
        title={formatDateTime(timestamp)}
        className="text-text-muted"
      >
        {formatLogTimestamp(timestamp)}
      </time>
    ),
  },
  {
    title: "Source",
    dataIndex: "sourceId",
    width: 130,
    render: (sourceId: string) => (
      <span className="text-text-muted">{sourceId}</span>
    ),
  },
  {
    title: "Niveau",
    dataIndex: "level",
    width: 110,
    render: (level: LogEntry["level"]) => <LogLevelTag level={level} />,
  },
  {
    title: "Message",
    dataIndex: "message",
    ellipsis: true,
    render: (message: string, log) => (
      <span
        title={message}
        className={log.level === "critical" ? "text-critical-text" : undefined}
      >
        {message}
      </span>
    ),
  },
];

interface LogsTableProps {
  data: LogList | undefined;
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number, pageSize: number) => void;
}

export function LogsTable({
  data,
  loading,
  page,
  pageSize,
  onPageChange,
}: LogsTableProps) {
  return (
    <Table<LogEntry>
      size="small"
      rowKey="id"
      // Monospaced cells, but the header keeps the UI font.
      classNames={{
        header: { cell: "font-sans text-12" },
        body: { cell: "font-mono text-12" },
      }}
      columns={COLUMNS}
      dataSource={data?.items}
      loading={loading}
      tableLayout="fixed"
      scroll={{ x: 900 }}
      // Critical rows are tinted, except on hover where AntD's highlight shows.
      rowClassName={(log) =>
        log.level === "critical"
          ? "[&:not(:hover)>td]:bg-status-critical/10"
          : ""
      }
      expandable={{
        // Raw event, as the backend sends it.
        expandedRowRender: (log) => (
          <pre className="rounded-md bg-bg px-3 py-2 font-mono text-12 whitespace-pre-wrap text-text-muted">
            {JSON.stringify(log, null, 2)}
          </pre>
        ),
      }}
      pagination={{
        current: page,
        pageSize,
        total: data?.total ?? 0,
        showSizeChanger: true,
        pageSizeOptions: [...LOG_PAGE_SIZES],
        showTotal: (total, [from, to]) =>
          `${from}–${to} sur ${plural(total, "ligne")}`,
      }}
      onChange={(pagination) =>
        onPageChange(pagination.current ?? 1, pagination.pageSize ?? pageSize)
      }
    />
  );
}
