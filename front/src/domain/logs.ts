import type { LogLevel, LogPeriod } from "@/api/types";
import { lookup } from "@/utils/lookup";

export const LOG_LEVELS = [
  "critical",
  "error",
  "warning",
  "info",
  "debug",
] as const satisfies readonly LogLevel[];

const logLevelMeta: Record<
  LogLevel,
  { label: string; tagColor: string; variant?: "solid" }
> = {
  critical: { label: "CRITIQUE", tagColor: "red", variant: "solid" },
  error: { label: "ERREUR", tagColor: "red" },
  warning: { label: "AVERT.", tagColor: "gold" },
  info: { label: "INFO", tagColor: "blue" },
  debug: { label: "DEBUG", tagColor: "default" },
};

export const LOG_PERIODS = [
  "15m",
  "1h",
  "24h",
  "7d",
] as const satisfies readonly LogPeriod[];

export const logPeriodMeta: Record<
  LogPeriod,
  { label: string; short: string }
> = {
  "15m": { label: "15 dernières minutes", short: "15 dernières minutes" },
  "1h": { label: "Dernière heure", short: "dernière heure" },
  "24h": { label: "Dernières 24 h", short: "dernières 24 h" },
  "7d": { label: "7 derniers jours", short: "7 derniers jours" },
};

export const DEFAULT_LOG_PERIOD: LogPeriod = "1h";

export const LOG_PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_LOG_PAGE_SIZE = 50;

export function getLogLevelMeta(level: string) {
  return lookup(
    logLevelMeta,
    level,
    (label): (typeof logLevelMeta)[LogLevel] => ({
      label: label.toUpperCase(),
      tagColor: "default",
    }),
  );
}

export function getLogPeriodMeta(period: string) {
  return lookup(logPeriodMeta, period, (label) => ({ label, short: label }));
}

export function isLogLevel(value: unknown): value is LogLevel {
  return LOG_LEVELS.includes(value as LogLevel);
}

export function isLogPeriod(value: unknown): value is LogPeriod {
  return LOG_PERIODS.includes(value as LogPeriod);
}
