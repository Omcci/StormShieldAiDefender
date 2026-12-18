import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router";
import { RequireAuth } from "@/auth/RequireAuth";
import { RouteErrorBoundary } from "@/components/feedback/RouteErrorBoundary";
import { PageLoader } from "@/components/feedback/PageLoader";
import { AppLayout } from "@/components/layout/AppLayout";
import { paths } from "./paths";

// One chunk per page, so only the screens a user visits are downloaded.
const OverviewPage = lazy(() => import("@/pages/OverviewPage"));
const AlertsPage = lazy(() => import("@/pages/AlertsPage"));
const LogsPage = lazy(() => import("@/pages/LogsPage"));
const ModelsPage = lazy(() => import("@/pages/ModelsPage"));
const SourcesPage = lazy(() => import("@/pages/SourcesPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

export const routes: RouteObject[] = [
  {
    path: paths.login,
    element: (
      <Suspense fallback={<PageLoader fullScreen />}>
        <LoginPage />
      </Suspense>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    // Authenticated shell. Pages render in its <Outlet />, inside a <Suspense>.
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        // If a page crashes, the error screen replaces it inside the shell, so
        // navigation and the status bar remain usable.
        errorElement: <RouteErrorBoundary />,
        children: [
          { index: true, element: <OverviewPage /> },
          { path: paths.alerts, element: <AlertsPage /> },
          { path: paths.logs, element: <LogsPage /> },
          { path: paths.models, element: <ModelsPage /> },
          { path: paths.sources, element: <SourcesPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
