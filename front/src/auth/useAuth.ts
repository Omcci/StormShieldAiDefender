import { use } from "react";
import { AuthContext, type AuthContextValue } from "./AuthContext";

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}

/** For screens behind <RequireAuth>, where a user is guaranteed. */
export function useCurrentUser() {
  const { user } = useAuth();
  if (!user)
    throw new Error("useCurrentUser must be used behind <RequireAuth>.");
  return user;
}
