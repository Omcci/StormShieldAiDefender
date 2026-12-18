import type { ModelStatus } from "@/api/types";
import { getModelStatusMeta } from "@/domain/models";
import { Pill } from "./Pill";

export function ModelStatusTag({ status }: { status: ModelStatus }) {
  const { label, tagColor, icon: Icon } = getModelStatusMeta(status);
  return (
    <Pill color={tagColor} icon={<Icon />}>
      {label}
    </Pill>
  );
}
