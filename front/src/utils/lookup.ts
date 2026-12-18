/**
 * `table[key]`, or `fallback(key)` when the table doesn't know the key: an enum
 * value added by the backend after this build must not crash the screen.
 */
export function lookup<K extends string, V>(
  table: Record<K, V>,
  key: string,
  fallback: (key: string) => V,
): V {
  return Object.hasOwn(table, key) ? table[key as K] : fallback(key);
}
