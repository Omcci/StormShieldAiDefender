/**
 * Design tokens used from TypeScript (AntD theme, charts, inline styles).
 *
 * The app has a night mode (the default) and a day mode. Every color that
 * changes with the mode exists as a CSS variable in src/index.css: the night
 * values make up the Tailwind theme (`--color-*`, used as `bg-surface`,
 * `text-text-muted`…) and the day values override them under
 * `[data-theme="light"]`. Keep both files in sync (tokens.test.ts checks it).
 *
 * The palette is built on the two logo colors: brand cyan #25E8F3 and brand
 * navy #1D2230. At night, cyan is the primary color and navy the card color;
 * by day, navy is the text color and the primary is a deep teal of the same
 * hue, since the bright cyan is illegible on white (1.5:1).
 */

export type ColorMode = "dark" | "light";

const darkColors = {
  bg: "#151923",
  header: "#191d29",
  statusBar: "#10131b",
  surface: "#1d2230",
  surfaceRaised: "#242a3a",
  surfaceOverlay: "#2b3244",
  surfaceSunken: "#181c27",
  border: "#2d3446",
  borderStrong: "#3a4258",
  /**
   * Border of form controls (inputs, selects, checkboxes, buttons): 3:1
   * against every surface, so their outline stays visible (WCAG 1.4.11).
   */
  borderControl: "#707b94",
  text: "#e6edf7",
  textMuted: "#94a3b8",
  textSubtle: "#8693ae",
  primary: "#25e8f3",
  /** Primary for text, links and focus rings on surfaces. */
  primaryLight: "#7cf0f7",
  /** Background with 10 % primary, for selected rows and the active link. */
  primaryTint: "#1e3644",
  /**
   * Background with 16 % primary, for hovered selected rows, selected chips
   * and icon badges.
   */
  primaryTintStrong: "#1e424f",
  success: "#22c55e",
  warning: "#facc15",
  danger: "#f43f5e",
  /** Text and icons on the primary color (white is illegible on cyan). */
  onPrimary: "#1d2230",
  /** Text on saturated accent backgrounds (avatars). */
  onAccent: "#ffffff",
  /** Critical and serious tints for text and borders on surfaces. */
  criticalText: "#fda4af",
  criticalBorder: "#9f1239",
  seriousText: "#fdba74",
  seriousBorder: "#7c3a12",
} as const;

type ColorName = keyof typeof darkColors;

/** Day mode: every text color reaches 4.5:1 on the surfaces it is used on. */
const lightColors: Record<ColorName, string> = {
  bg: "#f4f6fa",
  header: "#ffffff",
  statusBar: "#e9edf3",
  surface: "#ffffff",
  surfaceRaised: "#f6f8fb",
  surfaceOverlay: "#ffffff",
  surfaceSunken: "#eef1f6",
  border: "#e2e6ee",
  borderStrong: "#cdd3de",
  borderControl: "#858fa3",
  text: "#1d2230",
  textMuted: "#5b6476",
  textSubtle: "#636c7f",
  primary: "#0a7480",
  primaryLight: "#0a7480",
  primaryTint: "#e3f4f6",
  primaryTintStrong: "#cbeaee",
  success: "#137638",
  warning: "#d97706",
  danger: "#e11d48",
  onPrimary: "#ffffff",
  onAccent: "#ffffff",
  criticalText: "#b91c1c",
  criticalBorder: "#fca5a5",
  seriousText: "#c2410c",
  seriousBorder: "#fdba74",
};

/**
 * Chart colors. Slots 1 to 3 and the events/anomalies pair passed the
 * data-viz palette validator in both modes, against each mode's card surface:
 * lightness band, chroma, color-blind and normal-vision separation. By day,
 * slots 2 and 3 and the anomaly color stay under 3:1 against white, which is
 * allowed because every chart has a legend and a table view. Assign the
 * series in order and never cycle them.
 */
const darkChartColors = {
  series1: "#338ced", // blue
  series2: "#e76624", // orange
  series3: "#00a888", // aqua
  anomaly: "#e24d8b", // magenta (paired with series1)
  grid: "#2d3446",
  axis: "#94a3b8",
  reference: "#64748b",
} as const;

const lightChartColors: Record<keyof typeof darkChartColors, string> = {
  series1: "#257de0",
  series2: "#f47230",
  series3: "#00b894",
  anomaly: "#ee7fac",
  grid: "#e2e6ee",
  axis: "#5b6476",
  reference: "#8e98ab",
};

/** The hex values of each mode, for AntD (which needs them) and the tests. */
export const palettes = {
  dark: { colors: darkColors, chart: darkChartColors },
  light: { colors: lightColors, chart: lightChartColors },
} as const;

/** "surfaceRaised" → "surface-raised", as in the CSS variable names. */
export const toKebabCase = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Maps each color name to its CSS variable, `var(--color-<prefix><name>)`, so
 * that inline styles and SVG attributes follow the mode without re-rendering.
 */
function cssVariables<Name extends string>(
  prefix: string,
  palette: Record<Name, string>,
): Record<Name, string> {
  return Object.fromEntries(
    Object.keys(palette).map((name) => [
      name,
      `var(--color-${prefix}${toKebabCase(name)})`,
    ]),
  ) as Record<Name, string>;
}

/** UI colors of the current mode, as CSS variables. */
export const colors = cssVariables("", darkColors);

/** Chart colors of the current mode, as CSS variables. */
export const chartColors = cssVariables("chart-", darkChartColors);

/**
 * Status palette, reserved for states such as severity or health. It is the
 * same in both modes, so a state keeps its color. Never reuse it for chart
 * series, and always pair it with a text label or an icon.
 */
export const statusColors = {
  critical: "#dc3c3d",
  serious: "#f18a59",
  warning: "#fbb315",
  info: "#338ced",
  good: "#22c55e",
  neutral: "#64748b",
} as const;

export const fonts = {
  sans: '"IBM Plex Sans Variable", "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
} as const;
