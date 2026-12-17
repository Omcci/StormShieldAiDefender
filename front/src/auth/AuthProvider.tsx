import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import * as authApi from "@/api/auth";
import { ApiError } from "@/api/client";
import type { LoginCredentials, User } from "@/api/types";
import { AuthContext, type AuthContextValue } from "./AuthContext";
import {
  adoptUser,
  announceAuthEvent,
  clearStoredUser,
  readStoredUser,
  storeUser,
  subscribeToAuthEvents,
} from "./userStorage";

interface AuthProviderProps {
  children: ReactNode;
  /** Overrides the stored session (for tests). */
  initialUser?: User | null;
}

const isUnauthorized = (error: unknown) =>
  error instanceof ApiError && error.status === 401;

export function AuthProvider({ children, initialUser }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(() =>
    initialUser === undefined ? readStoredUser() : initialUser,
  );

  /** Signs this tab out; `announce` also signs the other tabs out. */
  const endSession = useCallback(
    ({ announce = true } = {}) => {
      clearStoredUser();
      queryClient.clear();
      setUser(null);
      if (announce) announceAuthEvent({ type: "signed-out" });
    },
    [queryClient],
  );

  // The backend session expired: any 401 from a query or mutation signs the
  // user out.
  useEffect(() => {
    const onError = (error: unknown) => {
      if (isUnauthorized(error)) endSession();
    };
    const unsubscribeQueries = queryClient
      .getQueryCache()
      .subscribe((event) => {
        if (event.type === "updated" && event.action.type === "error") {
          onError(event.action.error);
        }
      });
    const unsubscribeMutations = queryClient
      .getMutationCache()
      .subscribe((event) => {
        if (event.type === "updated" && event.action.type === "error") {
          onError(event.action.error);
        }
      });
    return () => {
      unsubscribeQueries();
      unsubscribeMutations();
    };
  }, [queryClient, endSession]);

  // Another tab signed out, or signed in as someone else. The session cookie is
  // shared between tabs, so follow along rather than act under a profile that
  // no longer matches the session.
  const userId = user?.id;
  useEffect(
    () =>
      subscribeToAuthEvents((event) => {
        if (event.type === "signed-out") {
          if (userId) endSession({ announce: false });
        } else if (event.user.id !== userId) {
          adoptUser(event.user);
          queryClient.clear(); // drop the previous user's data
          setUser(event.user);
        }
      }),
    [userId, endSession, queryClient],
  );

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { user: signedIn } = await authApi.login(credentials);
    storeUser(signedIn, credentials.remember);
    setUser(signedIn);
    announceAuthEvent({ type: "signed-in", user: signedIn });
    return signedIn;
  }, []);

  const logout = useCallback(async () => {
    // Sign out locally first, so a stalled backend never leaves the user stuck
    // in the app (the session cookie is still sent with the request below).
    // Then report whether the backend confirmed: on a shared workstation, that
    // matters. A 401 means its session had already ended.
    endSession();
    const closedOnServer = await authApi.logout().then(
      () => true,
      (error: unknown) => isUnauthorized(error),
    );
    return { closedOnServer };
  }, [endSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, login, logout }),
    [user, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
