import { screen, waitFor, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import type { Alert } from "@/api/types";
import { isOpenAlert } from "@/domain/alerts";
import { db } from "@/mocks/db";
import { nth, renderRoute, testUser } from "@/test/render";

const totalText = (count: number) => `${count} alertes pour ces filtres`;

/** Open alerts in the mock data, which is seeded and reset before each test. */
const openCount = (match: (alert: Alert) => boolean = () => true) =>
  db.alerts.filter((alert) => isOpenAlert(alert) && match(alert)).length;
const isCritical = (alert: Alert) => alert.severity === "critical";

/** Opens the actions menu of the first row; returns that alert's id. */
async function openFirstRowMenu(user: UserEvent) {
  const menu = nth(
    screen.getAllByRole("button", { name: /^Actions pour l'alerte/ }),
  );
  await user.click(menu);
  return menu.getAttribute("aria-label")?.replace("Actions pour l'alerte ", "");
}

/** The list, which takes focus when an action removes the focused control. */
const alertList = () =>
  screen.getByRole("region", { name: "Liste des alertes" });

const rowCheckboxes = () =>
  within(screen.getByRole("table")).getAllByRole("checkbox", {
    name: /^Sélectionner l'alerte/,
  });

describe("AlertsPage", () => {
  it("lists open alerts by default", async () => {
    renderRoute("/alertes");

    expect(await screen.findByText(totalText(openCount()))).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Nouvelle/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Résolue/ })).not.toBeChecked();
  });

  it("filters by severity and keeps the filter in the URL", async () => {
    const { user, router } = renderRoute("/alertes");
    await screen.findByText(totalText(openCount()));

    const severities = screen.getByRole("radiogroup", {
      name: "Filtrer par sévérité",
    });
    await user.click(within(severities).getByText("Critique"));

    expect(
      await screen.findByText(totalText(openCount(isCritical))),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe("?severity=critical");
  });

  it("resolves an alert from its row menu", async () => {
    const { user } = renderRoute("/alertes");
    const before = openCount();
    await screen.findByText(totalText(before));

    await openFirstRowMenu(user);
    await user.click(
      await screen.findByRole("menuitem", { name: /Marquer comme résolue/ }),
    );

    expect(
      await screen.findByText("1 alerte marquée comme résolue."),
    ).toBeInTheDocument();
    // Resolved alerts leave the default (open) view, and with the row goes
    // the focused menu button: focus moves to the list.
    expect(await screen.findByText(totalText(before - 1))).toBeInTheDocument();
    await waitFor(() => expect(alertList()).toHaveFocus());
  });

  it("applies bulk actions to the selection", async () => {
    const { user } = renderRoute("/alertes?severity=critical");
    const before = openCount(isCritical);
    await screen.findByText(totalText(before));

    await user.click(nth(rowCheckboxes(), 0));
    await user.click(nth(rowCheckboxes(), 1));
    const bar = screen.getByRole("region", { name: "Actions groupées" });
    expect(
      within(bar).getByText("2 alertes sélectionnées"),
    ).toBeInTheDocument();

    await user.click(
      within(bar).getByRole("button", { name: /Faux positifs/ }),
    );
    // Confirmed first, since the alerts leave the open list.
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Classer 2 alertes en faux positifs ?");
    await user.click(
      within(dialog).getByRole("button", { name: "Classer en faux positifs" }),
    );

    expect(await screen.findByText(totalText(before - 2))).toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Actions groupées" }),
    ).not.toBeInTheDocument();
    await waitFor(() => expect(alertList()).toHaveFocus());
  });

  it("takes an alert for the analyst of the session", async () => {
    const { user } = renderRoute("/alertes?status=new");
    await screen.findByText(/alertes pour ces filtres$/);

    const id = await openFirstRowMenu(user);
    await user.click(
      await screen.findByRole("menuitem", { name: /Prendre en charge/ }),
    );

    expect(
      await screen.findByText("1 alerte prise en charge."),
    ).toBeInTheDocument();
    // The frontend sent "me", and the backend resolved it from the session.
    expect(db.alerts.find((alert) => alert.id === id)?.assignee?.id).toBe(
      testUser.id,
    );
  });

  it("drops the selection when the view changes", async () => {
    const { user, router } = renderRoute("/alertes");
    await screen.findByText(totalText(openCount()));
    await user.click(nth(rowCheckboxes()));
    expect(
      screen.getByRole("region", { name: "Actions groupées" }),
    ).toBeInTheDocument();

    // The bell changes the URL without touching the filters panel.
    await user.click(screen.getByRole("button", { name: /nouvelles alertes/ }));

    expect(router.state.location.search).toBe("?status=new");
    expect(
      screen.queryByRole("region", { name: "Actions groupées" }),
    ).not.toBeInTheDocument();
  });

  it("goes back to the last page when the page is past the end", async () => {
    const { router } = renderRoute("/alertes?page=9");

    const total = openCount();
    const lastPage = Math.ceil(total / 20);
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?page=${lastPage}`),
    );
    expect(
      await screen.findByText(
        `${(lastPage - 1) * 20 + 1}–${total} sur ${total} alertes`,
      ),
    ).toBeInTheDocument();
  });
});
