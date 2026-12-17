import { z } from "zod/mini";
import { api } from "./client";
import { loginResponseSchema, type LoginCredentials } from "./types";

/** The backend returns the user profile and sets an httpOnly session cookie. */
export function login(credentials: LoginCredentials) {
  return api.post("/auth/login", loginResponseSchema, credentials);
}

/**
 * A short time limit: the user is already signed out of the UI and only waits
 * to learn whether the backend confirmed.
 */
export function logout() {
  // Whatever the body, only the status matters.
  return api.post("/auth/logout", z.unknown(), undefined, { timeoutMs: 5_000 });
}
