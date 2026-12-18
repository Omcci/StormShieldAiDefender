import { createContext } from "react";
import type { LoginCredentials, User } from "@/api/types";

export interface AuthContextValue {
  user: User | null;
  /** Resolves with the signed-in user; rejects with an ApiError on failure. */
  login: (credentials: LoginCredentials) => Promise<User>;
  /**
   * Always signs out locally; `closedOnServer` is false when the backend didn't
   * confirm the sign-out.
   */
  logout: () => Promise<{ closedOnServer: boolean }>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
