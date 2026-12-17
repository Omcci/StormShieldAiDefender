import { useMemo } from "react";
import { Link } from "react-router";
import { Card, Table } from "antd";
import { RightOutlined } from "@ant-design/icons";
import { useAlerts } from "@/api/alerts";
import { paths } from "@/app/paths";
import { getAlertColumns } from "@/components/alerts/alertColumns";
import { CardTitle } from "@/components/common/CardTitle";
import { QueryState } from "@/components/feedback/QueryState";
import { OPEN_STATUSES } from "@/domain/alerts";

/** The five most recent open alerts. */
export function RecentAlertsCard() {
  const alertsQuery = useAlerts({
    statuses: [...OPEN_STATUSES],
    sort: "-timestamp",
    page: 1,
    pageSize: 5,
  });
  const { data, isPending } = alertsQuery;
  const columns = useMemo(() => getAlertColumns(), []);

  return (
    <Card
      title={<CardTitle>Alertes récentes</CardTitle>}
      extra={
        <Link
          to={paths.alerts}
          className="inline-flex items-center gap-1.5 text-13 font-semibold"
        >
          Voir toutes les alertes <RightOutlined aria-hidden="true" />
        </Link>
      }
      classNames={{ body: "p-0" }}
    >
      <QueryState query={alertsQuery} inset>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data?.items}
          loading={isPending}
          pagination={false}
          scroll={{ x: 820 }}
        />
      </QueryState>
    </Card>
  );
}
