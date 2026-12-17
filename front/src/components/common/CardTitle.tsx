import type { ReactNode } from "react";

/**
 * Title of a card as a real heading (an h2 under the page's h1), so screen
 * reader users can list a page's cards and jump between them. It keeps the
 * look of AntD's card titles.
 */
export function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className="truncate">{children}</h2>;
}
