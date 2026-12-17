import { act, screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { HttpResponse } from "msw";
import { failApi, mockApi } from "@/test/api";
import { readMockSession } from "@/mocks/session";
import { renderRoute, testUser } from "@/test/render";
import { storeUser, type AuthEvent } from "./userStorage";

const STORAGE_KEY = "stormai.user";

const loginHeading = () =>
  screen.findByRole("heading", { name: "Connexion", level: 1 });

async function signOutFromAccountMenu(user: UserEvent) {
  await user.click(
    await screen.findByRole("button", { name: "Compte de Camille Dubois" }),
  );
  await user.click(await screen.findByText("Se déconnecter"));
}

/** Simulates a message broadcast by another tab of the app. */
function fromAnotherTab(event: AuthEvent) {
  const channel = new BroadcastChannel("stormai.auth");
  channel.postMessage(event);
  channel.close();
}

describe("session", () => {
  it("signs out when the backend answers 401 (expired session)", async () => {
    storeUser(testUser, true);
    failApi("get", "/sources", { status: 401, message: "Session expirée." });

    renderRoute("/sources");

    expect(await loginHeading()).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("signs out from the account menu", async () => {
    storeUser(testUser, false);
    const { user } = renderRoute("/");

    await signOutFromAccountMenu(user);

    expect(await loginHeading()).toBeInTheDocument();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(readMockSession()).toBeNull(); // the backend ended the session too
  });

  it("warns when the backend does not confirm the sign-out", async () => {
    failApi("post", "/auth/logout");
    const { user } = renderRoute("/");

    await signOutFromAccountMenu(user);

    expect(await loginHeading()).toBeInTheDocument();
    expect(
      await screen.findByText(
        /le serveur n'a pas confirmé la fin de la session/,
      ),
    ).toBeInTheDocument();
  });

  it("does not warn when the backend's session had already ended", async () => {
    failApi("post", "/auth/logout", { status: 401 });
    const { user } = renderRoute("/");

    await signOutFromAccountMenu(user);

    expect(await loginHeading()).toBeInTheDocument();
    expect(
      screen.queryByText(/le serveur n'a pas confirmé/),
    ).not.toBeInTheDocument();
  });

  it("signs out at once, even while the backend is slow to confirm", async () => {
    let confirm: (() => void) | undefined;
    mockApi(
      "post",
      "/auth/logout",
      () =>
        new Promise((resolve) => {
          confirm = () => resolve(new HttpResponse(null, { status: 200 }));
        }),
    );
    const { user } = renderRoute("/");

    await signOutFromAccountMenu(user);

    expect(await loginHeading()).toBeInTheDocument();
    confirm?.(); // an empty 200 counts as a confirmation
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(
      screen.queryByText(/le serveur n'a pas confirmé/),
    ).not.toBeInTheDocument();
  });

  it("follows a sign-out made in another tab", async () => {
    renderRoute("/sources");
    await screen.findByRole("heading", { name: "Sources", level: 1 });

    act(() => fromAnotherTab({ type: "signed-out" }));

    expect(await loginHeading()).toBeInTheDocument();
  });

  it("follows a sign-in as someone else in another tab", async () => {
    renderRoute("/sources");
    await screen.findByRole("heading", { name: "Sources", level: 1 });

    act(() =>
      fromAnotherTab({
        type: "signed-in",
        user: {
          id: "jmartin",
          name: "Jules Martin",
          username: "jules.martin",
          role: "Analyste SOC",
        },
      }),
    );

    // The session cookie is now Jules's: this tab acts as Jules too.
    expect(
      await screen.findByRole("button", { name: "Compte de Jules Martin" }),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem(STORAGE_KEY)).toContain("jmartin");
  });
});
