import css from "@/index.css?raw";
import indexHtml from "../../index.html?raw";
import { palettes, statusColors, toKebabCase } from "./tokens";

/** Parses "--color-surface: #1d2230;" lines into { surface: "#1d2230" }. */
function parseColors(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{3,8})\s*;/gi)].map(
      ([, name = "", value = ""]) => [name, value.toLowerCase()],
    ),
  );
}

/** The body of the first `{ … }` block after `selector` (no nested braces). */
function blockAfter(selector: string) {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`${selector} not found in index.css`);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
}

const cssColors = {
  dark: parseColors(blockAfter("@theme static")),
  light: parseColors(blockAfter('[data-theme="light"]')),
};

/** Every token of a mode as [CSS variable name, hex value] pairs. */
function tokensOf(mode: keyof typeof palettes) {
  const { colors, chart } = palettes[mode];
  const entries = (prefix: string, palette: Record<string, string>) =>
    Object.entries(palette).map(([name, value]) => [
      `${prefix}${toKebabCase(name)}`,
      value.toLowerCase(),
    ]);
  return [...entries("", colors), ...entries("chart-", chart)];
}

describe("design tokens", () => {
  describe.each(["dark", "light"] as const)("%s mode", (mode) => {
    it.each(tokensOf(mode))(
      "--color-%s matches tokens.ts in index.css",
      (name, value) => {
        expect(cssColors[mode][name]).toBe(value);
      },
    );

    it("defines no color in index.css that tokens.ts lacks", () => {
      const known = new Set([
        ...tokensOf(mode).map(([name]) => name),
        ...Object.keys(statusColors).map((name) => `status-${name}`),
      ]);
      expect(
        Object.keys(cssColors[mode]).filter((name) => !known.has(name)),
      ).toEqual([]);
    });
  });

  it("index.html paints the browser UI with the page background before React loads", () => {
    const { dark, light } = palettes;
    expect(indexHtml).toContain(
      `<meta name="theme-color" content="${dark.colors.bg}" />`,
    );
    expect(indexHtml).toContain(
      `light ? "${light.colors.bg}" : "${dark.colors.bg}"`,
    );
  });

  it.each(Object.entries(statusColors))(
    "statusColors.%s is in the theme and stays the same by day",
    (name, value) => {
      expect(cssColors.dark[`status-${name}`]).toBe(value.toLowerCase());
      expect(cssColors.light[`status-${name}`]).toBeUndefined();
    },
  );
});
