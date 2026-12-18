import { api } from "./client";
import type { LoginCredentials, User } from "./types";

/** The backend returns the user profile and sets an httpOnly session cookie. */
export function login(credentials: LoginCredentials) {
  return api.post<{ user: User }>("/auth/login", credentials);
}

export function logout() {
  return api.post<void>("/auth/logout");
}
