import { screen, waitFor, within } from "@testing-library/react";
import { HttpResponse } from "msw";
import { ALERT_EXPORT_LIMIT } from "@/api/alerts";
import type { Alert } from "@/api/types";
import { isOpenAlert } from "@/domain/alerts";
import { db } from "@/mocks/db";
import { failApi, mockApi } from "@/test/api";
import { nth, renderRoute } from "@/test/render";
import { downloadCsv } from "@/utils/csv";

// jsdom can't perform the actual download, so check what would be sent to it.
vi.mock("@/utils/csv", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/utils/csv")>()),
  downloadCsv: vi.fn(),
}));

const openCount = () => db.alerts.filter(isOpenAlert).length;
/** ISO 8601 with milliseconds and the UTC offset. */
const ISO_WITH_OFFSET =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}[+-]\d{2}:\d{2}$/;

describe("AlertsPage data", () => {
  it("exports every matching alert with ISO 8601 timestamps", async () => {
    const { user } = renderRoute("/alertes");
    const total = openCount();
    await screen.findByText(`${total} alertes pour ces filtres`);

    await user.click(screen.getByRole("button", { name: /Exporter CSV/ }));

    expect(
      await screen.findByText(`${total} alertes exportées.`),
    ).toBeInTheDocument();
    const [filename, headers, rows] = nth(vi.mocked(downloadCsv).mock.calls);
    expect(filename).toMatch(/^storm-ai-alertes-\d{8}-\d{6}\.csv$/);
    expect(headers).toContain("Horodatage (ISO 8601)");
    expect(rows).toHaveLength(total);
    expect(nth(rows)[1]).toMatch(ISO_WITH_OFFSET);
  });

  it("says so when the export limit cuts the file short", async () => {
    mockApi("get", "/alerts", ({ request }) => {
      // Only answer the export request (pageSize equals the limit); list
      // requests pass through.
      const pageSize = new URL(request.url).searchParams.get("pageSize");
      if (pageSize !== String(ALERT_EXPORT_LIMIT)) return undefined;
      return HttpResponse.json({
        items: db.alerts.slice(0, 2),
        total: 3000,
        page: 1,
        pageSize: ALERT_EXPORT_LIMIT,
        severityCounts: { critical: 0, high: 0, medium: 0, low: 0 },
        statusCounts: {
          new: 2,
          in_progress: 0,
          resolved: 0,
          false_positive: 0,
        },
      });
    });
    const { user } = renderRoute("/alertes");
    await screen.findByText(/alertes pour ces filtres$/);

    await user.click(screen.getByRole("button", { name: /Exporter CSV/ }));

    expect(
      await screen.findByText(
        /^Export partiel : 2 alertes exportées sur 3\s000/,
      ),
    ).toBeInTheDocument();
  });

  it("signs out when the session expires during an export", async () => {
    mockApi("get", "/alerts", ({ request }) => {
      const pageSize = new URL(request.url).searchParams.get("pageSize");
      if (pageSize !== String(ALERT_EXPORT_LIMIT)) return undefined;
      return HttpResponse.json(
        { message: "Session expirée." },
        { status: 401 },
      );
    });
    const { user } = renderRoute("/alertes");
    await screen.findByText(/alertes pour ces filtres$/);

    await user.click(screen.getByRole("button", { name: /Exporter CSV/ }));

    expect(
      await screen.findByRole("heading", { name: "Connexion", level: 1 }),
    ).toBeInTheDocument();
  });

  it("sorts by severity from the column header", async () => {
    const { user, router } = renderRoute("/alertes");
    await screen.findByText(/alertes pour ces filtres$/);

    // AntD renders the header twice (fixed layout): click the first one.
    await user.click(
      nth(
        within(screen.getByRole("table")).getAllByText("Sévérité", {
          selector: ".ant-table-column-title",
        }),
      ),
    );

    // Most severe first on the first click.
    await waitFor(() =>
      expect(router.state.location.search).toBe("?sort=-severity"),
    );
  });

  it("explains a failed load", async () => {
    failApi("get", "/alerts");
    renderRoute("/alertes");

    expect(
      await screen.findByText("Impossible de charger les données"),
    ).toBeInTheDocument();
    expect(screen.getByText("Service indisponible.")).toBeInTheDocument();
  });

  it("shows values unknown to this build instead of crashing", async () => {
    const alert = {
      ...nth(db.alerts),
      severity: "info",
      status: "snoozed",
    } as unknown as Alert;
    mockApi("get", "/alerts", () =>
      HttpResponse.json({
        items: [alert],
        total: 1,
        page: 1,
        pageSize: 20,
        severityCounts: { critical: 0, high: 0, medium: 0, low: 0 },
        statusCounts: {
          new: 0,
          in_progress: 0,
          resolved: 0,
          false_positive: 0,
        },
      }),
    );
    renderRoute("/alertes");

    const table = await screen.findByRole("table");
    expect(await within(table).findByText("info")).toBeInTheDocument();
    expect(within(table).getByText("snoozed")).toBeInTheDocument();
  });
});
