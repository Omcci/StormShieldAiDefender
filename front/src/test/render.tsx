import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import type { User } from "@/api/types";
import { AppProviders } from "@/app/AppProviders";
import { routes } from "@/app/routes";
import { writeMockSession } from "@/mocks/session";

export const testUser: User = {
  id: "cdubois",
  name: "Camille Dubois",
  username: "camille.dubois",
  role: "Analyste SOC",
};

interface RenderRouteOptions {
  /** Signed-in user; `null` renders signed out. */
  user?: User | null;
}

/**
 * Renders the real route tree at `path`, with a fresh cache and the mock API
 * (MSW, started in setup.ts), so tests run the same code as the app.
 *
 * Polling stays on, because hooks set their own `refetchInterval`, which
 * overrides client defaults: tests must not assume the data stays frozen.
 */
export function renderRoute(
  path: string,
  { user = testUser }: RenderRouteOptions = {},
) {
  // Signed in on both sides: the UI profile and the backend's session "cookie".
  if (user) writeMockSession(user, true);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity },
      mutations: { retry: false },
    },
  });
  const router = createMemoryRouter(routes, { initialEntries: [path] });

  const view = render(
    <AppProviders queryClient={queryClient} initialUser={user}>
      <RouterProvider router={router} />
    </AppProviders>,
  );

  return { ...view, router, queryClient, user: userEvent.setup() };
}

/** `items[index]`, failing the test clearly when it is missing. */
export function nth<T>(items: readonly T[], index = 0): T {
  const item = items[index];
  if (item === undefined) throw new Error(`No item at index ${index}`);
  return item;
}
