import { Link } from "react-router";
import { APP_NAME, brandLogos } from "@/app/brand";
import { paths } from "@/app/paths";
import { useColorMode } from "@/theme/useColorMode";
import { cx } from "@/utils/cx";

interface BrandProps {
  /**
   * "inline" puts the mark and the wordmark side by side (header); "stacked"
   * shows the full logo.
   */
  variant?: "inline" | "stacked";
  /** Render as a home link (the default) or as a plain logo. */
  asLink?: boolean;
}

/** The STORM AI logo, vectorized from the brand files (see README). */
export function Brand({ variant = "inline", asLink = true }: BrandProps) {
  const { logo, mark, wordmark } = brandLogos[useColorMode().mode];
  // In a link, the images get an empty alt: the link's aria-label names them.
  const alt = asLink ? "" : APP_NAME;
  const className = cx(
    "shrink-0 rounded-md no-underline",
    variant === "stacked" ? "block" : "inline-flex items-center gap-2.5",
  );
  const content =
    variant === "stacked" ? (
      // Only heights are set, so the logo keeps its proportions.
      <img src={logo} alt={alt} className="h-37.5" />
    ) : (
      <>
        <img src={mark} alt="" className="h-7.5" />
        <img src={wordmark} alt={alt} className="h-3.25" />
      </>
    );

  return asLink ? (
    <Link
      to={paths.overview}
      className={className}
      aria-label={`${APP_NAME} — Vue d'ensemble`}
    >
      {content}
    </Link>
  ) : (
    <span className={className}>{content}</span>
  );
}
