import { useCallback } from "react";
import { App } from "antd";
import { getErrorMessage } from "@/api/client";

/**
 * Awaits an action and reports its outcome in a toast. Pass each call's own
 * promise (from `mutateAsync`, not `mutate` callbacks) so overlapping actions
 * each get their own message. Resolves to true if the action succeeded.
 */
export function useActionFeedback() {
  const { message } = App.useApp();
  return useCallback(
    async (action: Promise<unknown>, successText: string) => {
      try {
        await action;
        message.success(successText);
        return true;
      } catch (actionError) {
        message.error(getErrorMessage(actionError));
        return false;
      }
    },
    [message],
  );
}
