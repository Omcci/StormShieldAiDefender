// Avatar backgrounds: white initials stay readable (>= 4.5:1) on each of them.
const AVATAR_COLORS = [
  "#0369a1",
  "#6d28d9",
  "#0f766e",
  "#b45309",
  "#be123c",
  "#4338ca",
] as const;

/** Stable color for an id, so a person keeps the same avatar everywhere. */
export function colorFromString(value: string): string {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] ?? AVATAR_COLORS[0];
}
