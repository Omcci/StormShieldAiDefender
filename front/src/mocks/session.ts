import type { Analyst } from "@/api/types";

/**
 * Stands in for the backend's httpOnly session cookie: who is signed in, as the
 * server sees it. With "Rester connecté" it lives in localStorage (like a
 * persistent cookie), otherwise in sessionStorage (like a session cookie). Both
 * survive a reload, unlike the in-memory mock database.
 */
const KEY = "stormai.mock.session";

function read(storage: Storage): Analyst | null {
  try {
    const value: unknown = JSON.parse(storage.getItem(KEY) ?? "null");
    if (typeof value !== "object" || value === null) return null;
    const { id, name } = value as Partial<Analyst>;
    return typeof id === "string" && typeof name === "string"
      ? { id, name }
      : null;
  } catch {
    return null;
  }
}

export function readMockSession(): Analyst | null {
  return read(sessionStorage) ?? read(localStorage);
}

export function writeMockSession(analyst: Analyst, remember: boolean): void {
  clearMockSession();
  (remember ? localStorage : sessionStorage).setItem(
    KEY,
    JSON.stringify({ id: analyst.id, name: analyst.name }),
  );
}

export function clearMockSession(): void {
  sessionStorage.removeItem(KEY);
  localStorage.removeItem(KEY);
}
