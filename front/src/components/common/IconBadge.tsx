import type { ReactNode } from "react";

interface IconBadgeProps {
  icon: ReactNode;
  size?: number;
}

/** Decorative square icon next to a source or model name. */
export function IconBadge({ icon, size = 32 }: IconBadgeProps) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-md border border-border bg-surface-raised text-text-muted"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
      aria-hidden="true"
    >
      {icon}
    </span>
  );
}
