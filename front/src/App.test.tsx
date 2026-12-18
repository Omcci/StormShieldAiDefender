import { render, screen } from "@testing-library/react";
import App from "./App";

// Smoke test of the real entry component, with its browser router, providers
// and lazy routes: a signed-out visitor should land on the sign-in page.
describe("App", () => {
  it("sends signed-out visitors to the sign-in page", async () => {
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "Connexion" }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/connexion");
  });
});
