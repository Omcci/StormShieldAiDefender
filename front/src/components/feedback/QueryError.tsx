import { Alert, Button } from "antd";
import { getErrorMessage } from "@/api/client";

interface QueryErrorProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  /**
   * Set when a background refresh failed while earlier data is still shown:
   * warn instead of replacing the content.
   */
  stale?: boolean;
}

/** Inline error for a failed request, with a retry button. */
export function QueryError({
  error,
  onRetry,
  title,
  stale = false,
}: QueryErrorProps) {
  return (
    <Alert
      type={stale ? "warning" : "error"}
      showIcon
      title={
        title ??
        (stale
          ? "Actualisation impossible"
          : "Impossible de charger les données")
      }
      description={
        stale
          ? `${getErrorMessage(error)} Les données affichées sont celles de la dernière actualisation réussie.`
          : getErrorMessage(error)
      }
      action={
        onRetry && (
          <Button size="small" onClick={onRetry}>
            Réessayer
          </Button>
        )
      }
    />
  );
}
