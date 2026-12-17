import { screen, waitFor, within } from "@testing-library/react";
import { renderRoute } from "@/test/render";

/**
 * Text of one column (found by its header) for every data row. Plain DOM
 * queries: role queries over a whole table are too slow in jsdom to poll.
 */
function columnValues(header: string) {
  const table = screen.getByRole("table");
  const headers = Array.from(table.querySelectorAll("thead th"));
  const index = headers.findIndex((cell) => cell.textContent === header);
  expect(index).toBeGreaterThanOrEqual(0);
  const rows = table.querySelectorAll("tbody tr[data-row-key]");
  return Array.from(
    rows,
    (row) => row.querySelectorAll("td")[index]?.textContent,
  );
}

describe("LogsPage", () => {
  it("searches with the query syntax and puts it in the URL", async () => {
    const { user, router } = renderRoute("/logs?size=25");
    const input = await screen.findByRole("textbox", {
      name: "Requête de recherche des logs",
    });
    await screen.findByText(/^1–25 sur .+ lignes$/); // wait for the first page

    await user.click(input);
    await user.paste("source:ad-dc01");
    await user.click(screen.getByRole("button", { name: "Rechercher" }));

    expect(router.state.location.search).toBe("?q=source%3Aad-dc01&size=25");
    await waitFor(() => {
      const sources = columnValues("Source");
      expect(sources.length).toBeGreaterThan(0);
      expect(new Set(sources)).toEqual(new Set(["ad-dc01"]));
    });
  });

  it("opens the query syntax help in the page flow", async () => {
    const { user } = renderRoute("/logs");
    const toggle = await screen.findByRole("button", {
      name: "Aide sur la syntaxe de recherche",
    });
    expect(screen.queryByText("Syntaxe de recherche")).not.toBeVisible();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Syntaxe de recherche")).toBeVisible();
  });

  it("reads filters from the URL", async () => {
    renderRoute("/logs?level=critical&period=24h&size=25");

    expect(
      await screen.findByRole("radio", { name: "Dernières 24 h" }),
    ).toBeChecked();
    await waitFor(() => {
      const levels = columnValues("Niveau");
      expect(levels.length).toBeGreaterThan(0);
      expect(new Set(levels)).toEqual(new Set(["CRITIQUE"]));
    });
  });

  it("goes back to the last page when the page is past the end", async () => {
    const { router } = renderRoute("/logs?q=source:ad-dc01&page=999");

    await waitFor(() =>
      expect(router.state.location.search).not.toContain("page=999"),
    );
    expect(router.state.location.search).toMatch(/&page=\d+$/);
    await waitFor(() =>
      expect(columnValues("Source").length).toBeGreaterThan(0),
    );
  });

  it("keeps a selected source listed even when it has no match", async () => {
    renderRoute("/logs?source=retired-sensor&size=25");

    const sources = await screen.findByRole("group", { name: "Source" });
    expect(
      await within(sources).findByRole("checkbox", { name: /retired-sensor/ }),
    ).toBeChecked();
  });
});
