import { Avatar, Typography } from "antd";
import type { Analyst } from "@/api/types";
import { colorFromString } from "@/utils/color";
import { getInitials } from "@/utils/format";

export function AnalystCell({ analyst }: { analyst: Analyst | null }) {
  if (!analyst) {
    return (
      <Typography.Text type="secondary" italic>
        Non assignée
      </Typography.Text>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <Avatar
        size={22}
        className="shrink-0 text-10 font-semibold text-on-accent"
        style={{ backgroundColor: colorFromString(analyst.id) }}
        aria-hidden="true"
      >
        {getInitials(analyst.name)}
      </Avatar>
      {analyst.name}
    </span>
  );
}
