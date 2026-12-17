import { screen } from "@testing-library/react";
import { renderRoute } from "@/test/render";

async function fillAndSubmit(
  user: ReturnType<typeof renderRoute>["user"],
  { username, password }: { username: string; password: string },
) {
  await user.type(await screen.findByLabelText("Identifiant"), username);
  await user.type(screen.getByLabelText("Mot de passe"), password);
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
}

describe("LoginPage", () => {
  it("validates required fields", async () => {
    const { user } = renderRoute("/connexion", { user: null });

    await user.click(
      await screen.findByRole("button", { name: "Se connecter" }),
    );

    expect(
      await screen.findByText("Saisissez votre identifiant."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Saisissez votre mot de passe."),
    ).toBeInTheDocument();
  });

  it("shows the API error on bad credentials", async () => {
    const { user } = renderRoute("/connexion", { user: null });

    await fillAndSubmit(user, {
      username: "camille.dubois",
      password: "court",
    });

    expect(
      await screen.findByText("Identifiant ou mot de passe incorrect."),
    ).toBeInTheDocument();
  });

  it("signs in and returns to the page that required it", async () => {
    const { user, router } = renderRoute("/alertes?severity=critical", {
      user: null,
    });

    await fillAndSubmit(user, {
      username: "camille.dubois",
      password: "mot-de-passe-test",
    });

    expect(
      await screen.findByRole("heading", { name: "Alertes", level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe("?severity=critical");
    expect(
      screen.getByRole("button", { name: "Compte de Camille Dubois" }),
    ).toBeInTheDocument();
  });

  it("keeps the session for this browser session unless asked", async () => {
    const { user } = renderRoute("/connexion", { user: null });
    localStorage.clear(); // no persistent session "cookie" left by the helper

    expect(
      await screen.findByRole("checkbox", { name: "Rester connecté" }),
    ).not.toBeChecked();
    await fillAndSubmit(user, {
      username: "camille.dubois",
      password: "motdepasse",
    });

    expect(
      await screen.findByRole("heading", { name: "Vue d'ensemble", level: 1 }),
    ).toBeInTheDocument();
    // remember: false reached the backend, so only a session cookie was set.
    expect(sessionStorage.getItem("stormai.mock.session")).not.toBeNull();
    expect(localStorage.getItem("stormai.mock.session")).toBeNull();
    expect(localStorage.getItem("stormai.user")).toBeNull();
  });
});
