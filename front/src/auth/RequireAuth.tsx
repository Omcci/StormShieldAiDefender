import { Fragment, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { paths } from "@/app/paths";
import { useAuth } from "./useAuth";

/** Redirects to the login page, remembering where the user wanted to go. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to={paths.login} replace state={{ from: location }} />;
  }
  // Keyed by user: when someone else signs in from another tab, they get a
  // fresh shell and no component keeps showing the previous user's data.
  return <Fragment key={user.id}>{children}</Fragment>;
}
