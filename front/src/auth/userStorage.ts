import type { User } from "@/api/types";

/**
 * Keeps the signed-in user's *profile* so the UI stays signed in after a
 * reload. No secret is stored here: the session itself is the httpOnly cookie
 * set by the backend, and any 401 signs the UI out (see AuthProvider).
 */
const KEY = "stormai.user";
/** How the app's tabs tell each other about sign-ins and sign-outs. */
const CHANNEL = "stormai.auth";

type Area = "sessionStorage" | "localStorage";

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  const { id, name, username, role } = value as Partial<User>;
  return [id, name, username, role].every((field) => typeof field === "string");
}

/** Privacy settings can block web storage; that must not crash the app. */
function withStorage<T>(area: Area, action: (storage: Storage) => T): T | null {
  try {
    return action(window[area]);
  } catch {
    return null;
  }
}

function read(area: Area): User | null {
  return withStorage(area, (storage) => {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(KEY) ?? "null");
      if (isUser(parsed)) return parsed;
    } catch {
      storage.removeItem(KEY); // drop the corrupted entry
    }
    return null;
  });
}

function write(area: Area, user: User) {
  // Keep only the profile fields, whatever else the object carries.
  const { id, name, username, role } = user;
  withStorage(area, (storage) =>
    storage.setItem(KEY, JSON.stringify({ id, name, username, role })),
  );
}

/**
 * Reads this tab's profile (sessionStorage) first, then the remembered one
 * (localStorage).
 */
export function readStoredUser(): User | null {
  return read("sessionStorage") ?? read("localStorage");
}

/** `remember` keeps the profile across browser restarts (localStorage). */
export function storeUser(user: User, remember: boolean): void {
  clearStoredUser();
  write(remember ? "localStorage" : "sessionStorage", user);
}

/**
 * Adopts the profile another tab signed in with, for this tab only. The
 * remembered profile (localStorage) is left to that other tab.
 */
export function adoptUser(user: User): void {
  write("sessionStorage", user);
}

export function clearStoredUser(): void {
  withStorage("sessionStorage", (storage) => storage.removeItem(KEY));
  withStorage("localStorage", (storage) => storage.removeItem(KEY));
}

export type AuthEvent =
  { type: "signed-in"; user: User } | { type: "signed-out" };

function isAuthEvent(value: unknown): value is AuthEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Partial<{ type: string; user: unknown }>;
  return (
    event.type === "signed-out" ||
    (event.type === "signed-in" && isUser(event.user))
  );
}

/**
 * One channel per tab, used both to send and to listen: a BroadcastChannel
 * never receives its own messages, so a tab is not told about what it did
 * itself. Undefined where the browser has no BroadcastChannel.
 */
let tabChannel: BroadcastChannel | undefined;
function getTabChannel() {
  if (typeof BroadcastChannel === "undefined") return undefined;
  tabChannel ??= new BroadcastChannel(CHANNEL);
  return tabChannel;
}

/** Tells the other tabs (never this one) that the session changed. */
export function announceAuthEvent(event: AuthEvent): void {
  getTabChannel()?.postMessage(event);
}

/**
 * Calls `onEvent` when another tab signs in or out. Every tab shares the
 * session cookie, so what happened there applies here too, whether or not
 * "Rester connecté" was checked.
 */
export function subscribeToAuthEvents(
  onEvent: (event: AuthEvent) => void,
): () => void {
  const channel = getTabChannel();
  if (!channel) return () => undefined;
  const onMessage = (message: MessageEvent<unknown>) => {
    if (isAuthEvent(message.data)) onEvent(message.data);
  };
  channel.addEventListener("message", onMessage);
  return () => channel.removeEventListener("message", onMessage);
}
