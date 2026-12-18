import { useEffect } from "react";
import type { Paginated } from "@/api/types";

/**
 * Moves a paginated view back to its last page when the requested page is past
 * the end, for example a bookmarked `?page=9`, or a last page whose rows were
 * all resolved or filtered out. Without it, the table would show "no data"
 * while the pager highlights another page.
 */
export function usePageInRange(
  data: Paginated<unknown> | undefined,
  {
    page,
    pageSize,
    isPlaceholderData,
  }: { page: number; pageSize: number; isPlaceholderData: boolean },
  goToPage: (page: number) => void,
) {
  const outOfRange =
    data !== undefined &&
    !isPlaceholderData &&
    page > 1 &&
    data.items.length === 0;
  const lastPage = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  useEffect(() => {
    if (outOfRange) goToPage(lastPage);
  }, [outOfRange, lastPage, goToPage]);
}
