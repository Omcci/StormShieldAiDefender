import { Spin } from "antd";
import { brandLogos } from "@/app/brand";
import { useColorMode } from "@/theme/useColorMode";
import { cx } from "@/utils/cx";

/**
 * Loading state for a whole page. In full-screen mode (first load, login), the
 * logo mark replaces the spinner.
 */
export function PageLoader({ fullScreen = false }: { fullScreen?: boolean }) {
  const { mark } = brandLogos[useColorMode().mode];
  return (
    <div
      className={cx(
        "grid place-items-center",
        fullScreen ? "min-h-screen" : "min-h-80",
      )}
      role="status"
    >
      {fullScreen ? (
        <img
          src={mark}
          alt=""
          className="h-14 animate-pulse-soft motion-reduce:animate-none"
        />
      ) : (
        <Spin size="large" />
      )}
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
