import { act, screen } from "@testing-library/react";
import { queryKeys } from "@/api/queryKeys";
import { db } from "@/mocks/db";
import { nth, renderRoute } from "@/test/render";

describe("NotificationsButton", () => {
  it("does not claim there are no new alerts before it knows", () => {
    renderRoute("/sources");
    expect(
      screen.getByRole("button", { name: "Nouvelles alertes" }),
    ).toBeInTheDocument();
  });

  it("tells screen readers when new alerts arrive", async () => {
    const { queryClient } = renderRoute("/sources");
    const before = db.alerts.filter((alert) => alert.status === "new").length;
    await screen.findByRole("button", {
      name: `${before} nouvelles alertes`,
    });
    // Nothing is announced on the first load.
    expect(screen.queryByText(/reçues?$/)).not.toBeInTheDocument();

    db.alerts.push({ ...nth(db.alerts), id: "ALT-NEW-1", status: "new" });
    await act(() =>
      queryClient.refetchQueries({ queryKey: queryKeys.system.status }),
    );

    expect(await screen.findByText("1 nouvelle alerte reçue")).toHaveAttribute(
      "role",
      "status",
    );
  });
});
