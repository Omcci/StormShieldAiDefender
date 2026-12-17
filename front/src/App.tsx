import { createBrowserRouter, RouterProvider } from "react-router";
import { AppProviders } from "@/app/AppProviders";
import { createQueryClient } from "@/app/queryClient";
import { routes } from "@/app/routes";

// Created once per page load, outside React, as TanStack Query and React Router
// both recommend.
const queryClient = createQueryClient();
const router = createBrowserRouter(routes);

// Root component: providers and router. Screens live in src/pages/ and are
// built from the pieces in src/components/.
function App() {
  return (
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  );
}

export default App;
