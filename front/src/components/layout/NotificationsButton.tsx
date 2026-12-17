import { useNavigate } from "react-router";
import { Badge, Button, Tooltip } from "antd";
import { BellOutlined } from "@ant-design/icons";
import { useSystemStatus } from "@/api/system";
import { alertsUrl } from "@/components/alerts/useAlertFilters";
import { plural } from "@/utils/format";

/**
 * Bell showing how many alerts are still untriaged ("new"); clicking it lists
 * them.
 */
export function NotificationsButton() {
  const navigate = useNavigate();
  const { data } = useSystemStatus();
  const count = data?.newAlerts ?? 0;
  const label = count
    ? plural(count, "nouvelle alerte", "nouvelles alertes")
    : "Aucune nouvelle alerte";

  return (
    <Tooltip title={label}>
      <Badge count={count} size="small" overflowCount={99}>
        <Button
          icon={<BellOutlined />}
          aria-label={label}
          onClick={() => navigate(alertsUrl({ statuses: ["new"] }))}
        />
      </Badge>
    </Tooltip>
  );
}
