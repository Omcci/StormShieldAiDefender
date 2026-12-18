import logoUrl from "@/assets/brand/storm-ai-logo.svg";
import logoNavyUrl from "@/assets/brand/storm-ai-logo-navy.svg";
import markUrl from "@/assets/brand/storm-ai-mark.svg";
import markNavyUrl from "@/assets/brand/storm-ai-mark-navy.svg";
import wordmarkUrl from "@/assets/brand/storm-ai-wordmark.svg";
import wordmarkNavyUrl from "@/assets/brand/storm-ai-wordmark-navy.svg";
import type { ColorMode } from "@/theme/tokens";

/** Product name, as written in the logo. */
export const APP_NAME = "STORM AI";

/** Browser tab title of a screen: "Alertes · STORM AI". */
export const pageTitle = (title: string) => `${title} · ${APP_NAME}`;

/**
 * Logo files for each color mode, as in the brand files: cyan mark and white
 * text on dark backgrounds, all navy on light ones.
 */
export const brandLogos: Record<
  ColorMode,
  { logo: string; mark: string; wordmark: string }
> = {
  dark: { logo: logoUrl, mark: markUrl, wordmark: wordmarkUrl },
  light: { logo: logoNavyUrl, mark: markNavyUrl, wordmark: wordmarkNavyUrl },
};
