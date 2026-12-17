import { screen } from "@testing-library/react";
import { renderRoute } from "@/test/render";

// A page that crashes while rendering, to exercise the route error boundary.
vi.mock("@/pages/LogsPage", () => ({
  default: function CrashingPage(): never {
    throw new Error("Page crashed");
  },
}));

const mainNav = () =>
  screen.getByRole("navigation", { name: "Navigation principale" });

describe("routes", () => {
  it("shows a page not found inside the shell for an unknown address", async () => {
    const { user } = renderRoute("/inconnue");

    expect(await screen.findByText("Page introuvable")).toBeInTheDocument();
    expect(mainNav()).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Retour à la vue d'ensemble" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Vue d'ensemble", level: 1 }),
    ).toBeInTheDocument();
  });

  it("keeps the navigation usable when a page crashes", async () => {
    // React and the boundary log the crash; keep the test output readable.
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    renderRoute("/logs");

    expect(
      await screen.findByText("Une erreur est survenue"),
    ).toBeInTheDocument();
    expect(mainNav()).toBeInTheDocument();
  });
});
