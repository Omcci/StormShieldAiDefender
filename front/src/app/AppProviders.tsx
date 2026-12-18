import type { ReactNode } from "react";
import { StyleProvider } from "@ant-design/cssinjs";
import { App as AntdApp, ConfigProvider } from "antd";
import frFR from "antd/locale/fr_FR";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import type { User } from "@/api/types";
import { AuthProvider } from "@/auth/AuthProvider";
import { antdThemes } from "@/theme/antdTheme";
import { ColorModeProvider } from "@/theme/ColorModeProvider";
import { useColorMode } from "@/theme/useColorMode";
import "@/utils/dayjs"; // sets up dayjs (French locale, relative time) before anything uses it

interface AppProvidersProps {
  children: ReactNode;
  queryClient: QueryClient;
  /** Tests only: start signed in (or out) regardless of storage. */
  initialUser?: User | null;
}

/** AntD components in the current color mode, with French texts. */
function AntdConfig({ children }: { children: ReactNode }) {
  const { mode } = useColorMode();
  return (
    <ConfigProvider theme={antdThemes[mode]} locale={frFR}>
      {children}
    </ConfigProvider>
  );
}

/**
 * Everything the app needs above the router: color mode, theme, i18n, data
 * cache, auth.
 */
export function AppProviders({
  children,
  queryClient,
  initialUser,
}: AppProvidersProps) {
  return (
    // AntD styles go in the "antd" cascade layer, declared in index.css
    // between Tailwind's reset and its utilities: AntD overrides the reset,
    // and a Tailwind class on an AntD component overrides AntD.
    <ColorModeProvider>
      <StyleProvider layer>
        <AntdConfig>
          {/* AntdApp lets message, notification and modal use the theme. */}
          <AntdApp>
            <QueryClientProvider client={queryClient}>
              <AuthProvider initialUser={initialUser}>{children}</AuthProvider>
            </QueryClientProvider>
          </AntdApp>
        </AntdConfig>
      </StyleProvider>
    </ColorModeProvider>
  );
}
