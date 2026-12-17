import { act, screen, waitFor, within } from "@testing-library/react";
import { queryKeys } from "@/api/queryKeys";
import { HttpResponse } from "msw";
import { failApi, mockApi } from "@/test/api";
import { renderRoute } from "@/test/render";

const failOverview = () => failApi("get", "/overview");

describe("OverviewPage", () => {
  it("shows the key figures and the latest open alerts", async () => {
    renderRoute("/");

    expect(
      await screen.findByRole("heading", { name: "Vue d'ensemble", level: 1 }),
    ).toBeInTheDocument();
    expect(await screen.findByText("9 / 11")).toBeInTheDocument();
    expect(screen.getByText("7 critiques")).toBeInTheDocument();

    const legend = screen.getByRole("list", {
      name: "Alertes ouvertes par sévérité",
    });
    expect(
      within(legend).getByRole("link", { name: "Critique" }),
    ).toHaveAttribute("href", "/alertes?severity=critical");

    const recent = await screen.findByRole("link", {
      name: /Voir toutes les alertes/,
    });
    expect(recent).toHaveAttribute("href", "/alertes");
  });

  it("shows an error instead of crashing on a response in the wrong format", async () => {
    // The details go to the console, for developers.
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    mockApi("get", "/overview", () =>
      HttpResponse.json({ range: "24h", events: "beaucoup" }),
    );
    renderRoute("/");

    expect(
      (await screen.findAllByText(/format inattendu/)).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: "Vue d'ensemble", level: 1 }),
    ).toBeInTheDocument();
    expect(log).toHaveBeenCalled();
  });

  it("highlights the current page in the main navigation", async () => {
    renderRoute("/");

    const nav = await screen.findByRole("navigation", {
      name: "Navigation principale",
    });
    expect(
      within(nav).getByRole("link", { name: "Vue d'ensemble" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("keeps the last figures on screen when a refresh fails", async () => {
    const { queryClient } = renderRoute("/");
    await screen.findByText("9 / 11");
    failOverview();

    // Trigger a refetch, as the periodic refresh would.
    await act(() => queryClient.refetchQueries({ queryKey: ["overview"] }));

    expect(
      await screen.findByText("Actualisation impossible"),
    ).toBeInTheDocument();
    expect(screen.getByText("9 / 11")).toBeInTheDocument();
  });

  it("still lists the latest alerts when the overview fails", async () => {
    failOverview();
    renderRoute("/");

    expect(
      await screen.findByText("Impossible de charger les données"),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: /Voir toutes les alertes/ }),
    ).toBeInTheDocument();
  });

  it("keeps the latest alerts on screen when their refresh fails", async () => {
    const { queryClient } = renderRoute("/");
    const card = (await screen.findByText("Alertes récentes")).closest(
      ".ant-card",
    ) as HTMLElement;
    await waitFor(() =>
      expect(within(card).getAllByRole("row")).toHaveLength(6),
    );
    failApi("get", "/alerts");

    await act(() =>
      queryClient.refetchQueries({ queryKey: queryKeys.alerts.all }),
    );

    expect(
      await within(card).findByText("Actualisation impossible"),
    ).toBeInTheDocument();
    expect(within(card).getAllByRole("row")).toHaveLength(6); // header row and 5 alerts
  });
});
