import type { ReactNode } from "react";
import { NavLink } from "react-router";
import {
  AlertOutlined,
  ApiOutlined,
  DashboardOutlined,
  ExperimentOutlined,
  FileSearchOutlined,
} from "@ant-design/icons";
import { paths } from "@/app/paths";
import { cx } from "@/utils/cx";

const ITEMS: { to: string; label: string; icon: ReactNode; end?: boolean }[] = [
  {
    to: paths.overview,
    label: "Vue d'ensemble",
    icon: <DashboardOutlined />,
    end: true,
  },
  { to: paths.alerts, label: "Alertes", icon: <AlertOutlined /> },
  { to: paths.logs, label: "Logs", icon: <FileSearchOutlined /> },
  { to: paths.models, label: "Modèles IA", icon: <ExperimentOutlined /> },
  { to: paths.sources, label: "Sources", icon: <ApiOutlined /> },
];

interface MainNavProps {
  orientation?: "horizontal" | "vertical";
  /** Called after a link is followed (closes the mobile drawer). */
  onNavigate?: () => void;
}

/** Main navigation with real links; the active one has aria-current="page". */
export function MainNav({
  orientation = "horizontal",
  onNavigate,
}: MainNavProps) {
  const vertical = orientation === "vertical";
  return (
    <nav
      aria-label="Navigation principale"
      className={cx(!vertical && "self-stretch")}
    >
      <ul className={cx("flex", vertical ? "flex-col gap-0.5" : "h-full")}>
        {ITEMS.map((item) => (
          <li key={item.to} className={cx(!vertical && "h-full")}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-2.5 whitespace-nowrap no-underline transition-colors duration-150",
                  isActive
                    ? "font-medium text-text"
                    : "text-text-muted hover:text-text",
                  vertical
                    ? cx(
                        "rounded-md px-3 py-2 text-15",
                        isActive ? "bg-primary-tint" : "hover:bg-text/4",
                      )
                    : // The active tab is underlined along the header's bottom edge.
                      cx(
                        "h-full border-y-2 border-t-transparent px-3 text-14",
                        isActive ? "border-b-primary" : "border-b-transparent",
                      ),
                )
              }
            >
              {vertical && <span aria-hidden="true">{item.icon}</span>}
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
