import type { ReactNode } from "react";
import { Typography } from "antd";
import { pageTitle } from "@/app/brand";

interface PageHeaderProps {
  title: string;
  /** Short context next to the title (counts, freshness…). */
  meta?: ReactNode;
  actions?: ReactNode;
}

/** Page title (the h1 and the tab title), with optional meta and actions. */
export function PageHeader({ title, meta, actions }: PageHeaderProps) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      {/* React 19 hoists <title> into <head>. */}
      <title>{pageTitle(title)}</title>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
        <Typography.Title level={1} className="m-0 text-20 leading-[1.3]">
          {title}
        </Typography.Title>
        {meta && (
          <div className="inline-flex items-center gap-2 text-13 text-text-muted">
            {meta}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
