import { useState } from "react";
import { useNavigate } from "react-router";
import { Badge, Button, Tooltip } from "antd";
import { BellOutlined } from "@ant-design/icons";
import { useSystemStatus } from "@/api/system";
import { alertsUrl } from "@/app/urlFilters";
import { plural } from "@/utils/format";

/**
 * Bell showing how many alerts are still untriaged ("new"); clicking it lists
 * them.
 */
export function NotificationsButton() {
  const navigate = useNavigate();
  const { data } = useSystemStatus();
  const count = data?.newAlerts ?? 0;

  // Screen readers are told when new alerts arrive, as sighted users see the
  // badge change. Not on the first load, nor when the count goes down (alerts
  // being triaged). Computed while rendering: React's pattern for state that
  // follows a value.
  const [seenCount, setSeenCount] = useState<number>();
  const [announcement, setAnnouncement] = useState("");
  if (data && count !== seenCount) {
    if (seenCount !== undefined && count > seenCount) {
      setAnnouncement(
        plural(
          count - seenCount,
          "nouvelle alerte reçue",
          "nouvelles alertes reçues",
        ),
      );
    }
    setSeenCount(count);
  }

  // Until the status arrives, the count is unknown, not zero.
  const label = !data
    ? "Nouvelles alertes"
    : count
      ? plural(count, "nouvelle alerte", "nouvelles alertes")
      : "Aucune nouvelle alerte";

  return (
    <>
      <Tooltip title={label}>
        <Badge count={count} size="small" overflowCount={99}>
          <Button
            icon={<BellOutlined />}
            aria-label={label}
            onClick={() => void navigate(alertsUrl({ statuses: ["new"] }))}
          />
        </Badge>
      </Tooltip>
      {/* Always in the page, so the change of its text is announced. */}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
