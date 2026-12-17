import { screen, waitFor, within } from "@testing-library/react";
import { server } from "@/mocks/server";
import { failApi } from "@/test/api";
import { nth, renderRoute } from "@/test/render";

describe("SourcesPage", () => {
  it("shows every source with its state", async () => {
    renderRoute("/sources");

    expect(await screen.findByText("9 connectées sur 11")).toBeInTheDocument();
    const mail = screen.getByRole("group", { name: "Messagerie" });
    expect(within(mail).getByText("Erreur de connexion")).toBeInTheDocument();
    expect(
      within(mail).getByRole("link", { name: /Diagnostiquer/ }),
    ).toHaveAttribute("href", "/logs?q=source%3Amail-gw&period=24h");
  });

  it("loads again from the error message", async () => {
    failApi("get", "/sources");
    const { user } = renderRoute("/sources");
    expect(
      await screen.findByText("Impossible de charger les données"),
    ).toBeInTheDocument();

    server.resetHandlers(); // the backend is back
    await user.click(screen.getByRole("button", { name: "Réessayer" }));

    expect(await screen.findByText("9 connectées sur 11")).toBeInTheDocument();
  });

  it("turns collection on for a disabled source", async () => {
    const { user } = renderRoute("/sources");
    const toggle = await screen.findByRole("switch", {
      name: "Collecte de la source Cloud public",
    });
    expect(toggle).not.toBeChecked();

    await user.click(toggle);

    expect(toggle).toBeChecked(); // checked before the server replies
    expect(
      await screen.findByText("Collecte activée : Cloud public."),
    ).toBeInTheDocument();
    expect(await screen.findByText("10 connectées sur 11")).toBeInTheDocument();
  });

  it("rejects a duplicate source name on the field", async () => {
    const { user } = renderRoute("/sources");
    await screen.findByText("9 connectées sur 11");
    const headerButton = nth(
      screen.getAllByRole("button", {
        name: /Ajouter une source/,
      }),
    );
    await user.click(headerButton);

    // AntD generates fixed ids under test, so find the dialog by role only.
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Ajouter une source")).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText("Nom"), "VPN");
    await user.click(within(dialog).getByLabelText("Type"));
    await user.click(await screen.findByTitle("VPN"));
    await user.click(within(dialog).getByRole("button", { name: "Ajouter" }));

    expect(await within(dialog).findByText(/existe déjà/)).toBeInTheDocument();
  });

  it("asks before turning collection off", async () => {
    const { user } = renderRoute("/sources");
    const toggle = await screen.findByRole("switch", {
      name: "Collecte de la source VPN",
    });

    await user.click(toggle);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Désactiver la collecte de « VPN » ?");
    await user.click(within(dialog).getByRole("button", { name: "Annuler" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(toggle).toBeChecked();
  });

  it("rolls back only the toggle that failed when toggles overlap", async () => {
    // Slow failure, so the second toggle starts and ends while it is pending.
    failApi("patch", "/sources/cloud-public", {
      message: "Source injoignable.",
      delayMs: 300,
    });
    const { user } = renderRoute("/sources");
    const cloud = await screen.findByRole("switch", {
      name: "Collecte de la source Cloud public",
    });
    const vpn = screen.getByRole("switch", {
      name: "Collecte de la source VPN",
    });

    await user.click(cloud);
    await user.click(vpn);
    // Turning collection off is confirmed first.
    await user.click(await screen.findByRole("button", { name: "Désactiver" }));

    // Each toggle gets its own feedback…
    expect(
      await screen.findByText("Collecte désactivée : VPN."),
    ).toBeInTheDocument();
    expect(await screen.findByText("Source injoignable.")).toBeInTheDocument();
    // …and the failure only reverts its own source.
    await waitFor(() => expect(cloud).not.toBeChecked());
    expect(vpn).not.toBeChecked();
  });
});
