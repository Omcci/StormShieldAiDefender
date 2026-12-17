import { theme, type ThemeConfig } from "antd";
import { fonts, palettes, type ColorMode } from "./tokens";

/**
 * AntD tags draw their text in shade 7 of a palette on shade 1, and solid tags
 * in white on shade 6. With the STORM AI backgrounds, a few of these pairs fall
 * below 4.5:1, so they take the closest shade of the same palette that passes
 * (antdTheme.test.ts checks every tag color the app uses).
 */
const tagShades: Record<ColorMode, Record<string, string>> = {
  dark: { geekblue7: "#7f9ef3", purple7: "#ab7ae0" },
  light: {
    gold7: "#874d00",
    green7: "#237804",
    orange7: "#ad4e00",
    red6: "#cf1322",
  },
};

/**
 * AntD theme for one color mode: AntD's dark or default algorithm, with the
 * STORM AI colors of that mode (see tokens.ts). AntD computes hover and
 * pressed shades from these values, so it gets hex colors, not the CSS
 * variables the rest of the app uses.
 */
function createAntdTheme(mode: ColorMode): ThemeConfig {
  const colors = palettes[mode].colors;
  const dark = mode === "dark";

  return {
    algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: colors.primary,
      colorInfo: colors.primary,
      colorSuccess: colors.success,
      colorWarning: colors.warning,
      colorError: colors.danger,
      colorLink: colors.primaryLight,
      colorBgBase: colors.bg,
      colorBgLayout: colors.bg,
      colorBgContainer: colors.surface,
      colorBgElevated: colors.surfaceOverlay,
      // Outline of inputs, selects, checkboxes and default buttons.
      colorBorder: colors.borderControl,
      colorBorderSecondary: colors.border,
      colorTextBase: colors.text,
      colorText: colors.text,
      colorTextSecondary: colors.textMuted,
      colorTextTertiary: colors.textSubtle,
      // Placeholders such as "Toutes les sources" carry information, so they
      // keep the 4.5:1 of body text instead of AntD's 25 % opacity.
      colorTextPlaceholder: colors.textMuted,
      // Keyboard focus ring of every AntD control (AntD derives a low-contrast
      // shade otherwise: 1.9:1 at night).
      colorPrimaryBorder: colors.primaryLight,
      fontFamily: fonts.sans,
      fontFamilyCode: fonts.mono,
      // Small radii, as in most professional tools.
      borderRadius: 4,
      borderRadiusLG: 6,
      borderRadiusSM: 3,
      borderRadiusXS: 2,
      wireframe: false,
      // AntD derives the light backgrounds of the primary color (info boxes,
      // selected items) from it, and from a deep teal it gets a dull gray
      // (#acbfbe). By day, they come from the palette instead.
      ...(!dark && {
        colorPrimaryBg: colors.primaryTint,
        colorPrimaryBgHover: colors.primaryTintStrong,
        colorInfoBg: colors.primaryTint,
      }),
      ...tagShades[mode],
    },
    components: {
      Layout: {
        headerBg: colors.header,
        bodyBg: colors.bg,
        headerHeight: 60,
        headerPadding: "0 24px",
      },
      Card: {
        headerFontSize: 14,
        headerHeight: 48,
        headerPadding: 20,
        bodyPadding: 20,
      },
      Button: {
        primaryColor: colors.onPrimary,
      },
      // Checkmarks and radio dots sit on the primary color, so they take its
      // text color (navy on cyan at night, white on teal by day).
      Checkbox: {
        colorWhite: colors.onPrimary,
      },
      Radio: {
        colorWhite: colors.onPrimary,
        buttonSolidCheckedColor: colors.onPrimary,
      },
      Table: {
        headerBg: colors.surfaceRaised,
        headerColor: colors.textMuted,
        headerSplitColor: "transparent",
        // At night, a raised surface is enough to separate rows; on white it
        // would be invisible.
        borderColor: dark ? colors.surfaceRaised : colors.border,
        rowHoverBg: colors.surfaceRaised,
        rowSelectedBg: colors.primaryTint,
        rowSelectedHoverBg: colors.primaryTintStrong,
      },
      Input: {
        colorBgContainer: colors.surfaceRaised,
        activeBg: colors.surfaceRaised,
        hoverBg: colors.surfaceRaised,
      },
      Select: {
        colorBgContainer: colors.surfaceRaised,
        optionSelectedBg: colors.primaryTint,
      },
      Segmented: {
        // The track sits on the page background: the card color stands out
        // from it at night, a border gray does by day.
        trackBg: dark ? colors.surface : colors.border,
        itemSelectedBg: colors.primaryTintStrong,
        itemSelectedColor: colors.text,
      },
      Drawer: {
        colorBgElevated: colors.header,
      },
    },
  };
}

export const antdThemes: Record<ColorMode, ThemeConfig> = {
  dark: createAntdTheme("dark"),
  light: createAntdTheme("light"),
};
