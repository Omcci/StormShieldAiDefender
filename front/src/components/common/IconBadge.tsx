import type { ReactNode } from "react";

/** Decorative square icon next to a source or model name. */
export function IconBadge({ icon }: { icon: ReactNode }) {
  return (
    <span
      className="text-16 inline-grid size-9 shrink-0 place-items-center rounded-md border border-border bg-surface-raised text-text-muted"
      aria-hidden="true"
    >
      {icon}
    </span>
  );
}
