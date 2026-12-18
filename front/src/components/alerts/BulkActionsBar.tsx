import { Button } from "antd";
import {
  CheckOutlined,
  StopOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import type { AlertAction } from "@/domain/alerts";
import { plural } from "@/utils/format";

interface BulkActionsBarProps {
  count: number;
  loading: boolean;
  onAction: (action: AlertAction) => void;
  onClear: () => void;
}

export function BulkActionsBar({
  count,
  loading,
  onAction,
  onClear,
}: BulkActionsBarProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-t-md border-b border-border bg-primary-tint px-4 py-2.5"
      role="region"
      aria-label="Actions groupées"
    >
      <span className="font-semibold">
        {plural(count, "alerte sélectionnée", "alertes sélectionnées")}
      </span>
      <div className="flex flex-wrap gap-2">
        <Button
          size="small"
          icon={<UserAddOutlined />}
          loading={loading}
          onClick={() => onAction("take")}
        >
          Prendre en charge
        </Button>
        <Button
          size="small"
          icon={<CheckOutlined />}
          loading={loading}
          onClick={() => onAction("resolve")}
        >
          Marquer résolues
        </Button>
        <Button
          size="small"
          icon={<StopOutlined />}
          loading={loading}
          onClick={() => onAction("false_positive")}
        >
          Faux positifs
        </Button>
        <Button size="small" type="text" onClick={onClear}>
          Annuler la sélection
        </Button>
      </div>
    </div>
  );
}
