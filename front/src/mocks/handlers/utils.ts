/** Helpers shared by the mock handlers. */
import { HttpResponse } from "msw";
import type { Analyst } from "@/api/types";
import { normalize } from "@/utils/text";
import { db } from "../db";
import { readMockSession } from "../session";

const BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";
/** "*" matches any origin (dev server, jsdom, preview…). */
export const route = (path: string) => `*${BASE}${path}`;

export const error = (status: number, message: string) =>
  HttpResponse.json({ message }, { status });

export function intParam(
  value: string | null,
  fallback: number,
  min: number,
  max: number,
) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isNaN(parsed) ? fallback : Math.min(max, Math.max(min, parsed));
}

/**
 * The analyst behind the session "cookie", as the backend would resolve it.
 * Re-registered after a reload, since the mock database is in memory.
 */
export function sessionAnalyst(): Analyst | null {
  const session = readMockSession();
  if (!session) return null;
  let analyst = db.analysts.find((candidate) => candidate.id === session.id);
  if (!analyst) {
    analyst = { ...session };
    db.analysts.push(analyst);
  }
  return analyst;
}

export const sessionExpired = () =>
  error(401, "Session expirée, veuillez vous reconnecter.");

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page,
    pageSize,
  };
}

export function countBy<T, K extends string>(
  items: T[],
  keys: readonly K[],
  keyOf: (item: T) => K,
) {
  const counts = Object.fromEntries(keys.map((key) => [key, 0])) as Record<
    K,
    number
  >;
  for (const item of items) counts[keyOf(item)] += 1;
  return counts;
}

export function slug(text: string) {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
