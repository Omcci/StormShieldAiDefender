import dayjs from "./dayjs";

// Formatters are created once, since Intl objects are expensive to build.
const LOCALE = "fr-FR";
const integer = new Intl.NumberFormat(LOCALE);
const compact = new Intl.NumberFormat(LOCALE, {
  notation: "compact",
  maximumFractionDigits: 2,
});
const share = new Intl.NumberFormat(LOCALE, {
  style: "percent",
  maximumFractionDigits: 0,
});
const delta = new Intl.NumberFormat(LOCALE, {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});
const score = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * ISO 8601 with milliseconds and the UTC offset, for exports:
 * "2026-12-17T09:41:07.250+01:00". dayjs's default format drops the
 * milliseconds, which tell apart events of the same second.
 */
export const formatIsoTimestamp = (value: string) =>
  dayjs(value).format("YYYY-MM-DDTHH:mm:ss.SSSZ");

/** 28640 → "28 640" */
export const formatNumber = (value: number) => integer.format(value);

/** 2480000 → "2,48 M" */
export const formatCompact = (value: number) => compact.format(value);

/** 0.109 → "11 %" */
export const formatShare = (ratio: number) => share.format(ratio);

/** 12.4 (percent) → "+12,4 %" */
export const formatDelta = (percent: number) => delta.format(percent / 100);

/** 0.9 → "0,90" (model scores) */
export const formatScore = (value: number) => score.format(value);

export const formatTime = (iso: string) => dayjs(iso).format("HH:mm:ss");

/** Time only for today's events, otherwise day and time ("14/12 18:02"). */
export const formatEventTime = (iso: string) =>
  dayjs(iso).isSame(dayjs(), "day")
    ? formatTime(iso)
    : dayjs(iso).format("DD/MM HH:mm");

export const formatDateTime = (iso: string) =>
  dayjs(iso).format("DD/MM/YYYY HH:mm:ss");

export const formatLogTimestamp = (iso: string) =>
  dayjs(iso).format("DD/MM HH:mm:ss.SSS");

/** "il y a 3 minutes" */
export const formatRelative = (iso: string) => dayjs(iso).fromNow();

/** plural(3, "alerte") → "3 alertes" (French: 0 and 1 are singular). */
export function plural(
  count: number,
  singular: string,
  pluralForm = `${singular}s`,
) {
  return `${formatNumber(count)} ${count > 1 ? pluralForm : singular}`;
}

/** "Camille Dubois" → "CD" */
export function getInitials(name: string): string {
  return name
    .split(/[\s.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
