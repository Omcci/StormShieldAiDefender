import { theme } from "antd";
import type { ModelStatus } from "@/api/types";
import { ALERT_STATUSES, getAlertStatusMeta } from "@/domain/alerts";
import { getLogLevelMeta, LOG_LEVELS } from "@/domain/logs";
import { getModelStatusMeta } from "@/domain/models";
import { getSeverityMeta, SEVERITIES } from "@/domain/severity";
import { antdThemes } from "./antdTheme";
import { palettes } from "./tokens";

/** WCAG contrast ratio between two #rrggbb colors. */
function contrast(a: string, b: string) {
  const luminance = (hex: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => {
      const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

const MODEL_STATUSES: ModelStatus[] = ["production", "drift", "training"];

/** Every tag the app shows: its AntD preset color, and whether it is solid. */
const tags = [
  ...SEVERITIES.map((severity) => getSeverityMeta(severity)),
  ...ALERT_STATUSES.map((status) => getAlertStatusMeta(status)),
  ...LOG_LEVELS.map((level) => getLogLevelMeta(level)),
  ...MODEL_STATUSES.map((status) => getModelStatusMeta(status)),
]
  .filter((meta) => meta.tagColor !== "default")
  .map((meta) => ({
    label: meta.label,
    color: meta.tagColor,
    solid: "variant" in meta && meta.variant === "solid",
  }));

describe.each(["dark", "light"] as const)("AntD theme, %s mode", (mode) => {
  const token = theme.getDesignToken(antdThemes[mode]) as unknown as Record<
    string,
    string
  >;
  const { colors } = palettes[mode];

  it.each(tags)("$label tag text reaches 4.5:1", ({ color, solid }) => {
    const ratio = solid
      ? contrast("#ffffff", token[`${color}6`]!)
      : contrast(token[`${color}7`]!, token[`${color}1`]!);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("draws a focus ring of at least 3:1 on the surfaces", () => {
    for (const surface of [colors.surface, colors.surfaceOverlay]) {
      expect(
        contrast(token.colorPrimaryBorder!, surface),
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps placeholders readable and control borders visible", () => {
    for (const surface of [
      colors.surface,
      colors.surfaceRaised,
      colors.surfaceOverlay,
    ]) {
      expect(
        contrast(token.colorTextPlaceholder!, surface),
      ).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token.colorBorder!, surface)).toBeGreaterThanOrEqual(3);
    }
  });
});
