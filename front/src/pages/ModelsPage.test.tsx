import { screen, waitFor, within } from "@testing-library/react";
import { renderRoute } from "@/test/render";

const card = (name: string) =>
  screen
    .getByRole("heading", { name, level: 2 })
    .closest(".ant-card") as HTMLElement;

describe("ModelsPage", () => {
  it("shows each model with its status and scores", async () => {
    renderRoute("/modeles-ia");

    expect(
      await screen.findByText("3 modèles · 1 en entraînement"),
    ).toBeInTheDocument();
    const drift = card("Classification des menaces");
    expect(within(drift).getByText("Dérive détectée")).toBeInTheDocument();
    expect(
      within(drift).getByText(/réentraînement recommandé/),
    ).toBeInTheDocument();
    expect(
      within(card("Analyse comportementale (UEBA)")).getByRole("button", {
        name: /Réentraîner/,
      }),
    ).toBeDisabled();
  });

  it("retrains a model after confirmation", async () => {
    const { user } = renderRoute("/modeles-ia");
    await screen.findByText("3 modèles · 1 en entraînement");

    await user.click(
      within(card("Classification des menaces")).getByRole("button", {
        name: /Réentraîner/,
      }),
    );
    await user.click(await screen.findByRole("button", { name: "Lancer" }));

    expect(
      await screen.findByText(
        "Réentraînement de « Classification des menaces » lancé.",
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("3 modèles · 2 en entraînement"),
    ).toBeInTheDocument();
  });

  it("closes the confirmation with Esc, without retraining", async () => {
    const { user } = renderRoute("/modeles-ia");
    await screen.findByText("3 modèles · 1 en entraînement");

    await user.click(
      within(card("Classification des menaces")).getByRole("button", {
        name: /Réentraîner/,
      }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await user.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(
      screen.getByText("3 modèles · 1 en entraînement"),
    ).toBeInTheDocument();
  });

  it("shows the training history of the chosen model, as a chart or a table", async () => {
    const { user } = renderRoute("/modeles-ia");

    expect(
      await screen.findByRole("figure", {
        name: /^Scores de Détection d'anomalies réseau sur la période : précision, rappel et F1 de \d/,
      }),
    ).toBeInTheDocument();
    const legend = screen.getByText("Seuil de dérive").closest("ul");
    expect(
      within(legend as HTMLElement)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Précision",
      "Rappel",
      "F1",
      "Seuil de dérive",
      "Nouvelle version",
    ]);

    await user.click(
      within(card("Classification des menaces")).getByRole("button", {
        name: /Historique/,
      }),
    );
    expect(
      await screen.findByRole("figure", {
        name: /^Scores de Classification des menaces/,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByText("Tableau"));
    const table = await screen.findByRole("table");
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["Date", "Précision", "Rappel", "F1"]);
    expect(within(table).getAllByRole("row").length).toBeGreaterThan(1);
  });
});
