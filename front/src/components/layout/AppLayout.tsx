import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { Button, Drawer, Grid, Layout } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { PageLoader } from "@/components/feedback/PageLoader";
import { Brand } from "./Brand";
import { ColorModeToggle } from "./ColorModeToggle";
import { GlobalSearch } from "./GlobalSearch";
import { MainNav } from "./MainNav";
import { NotificationsButton } from "./NotificationsButton";
import { StatusBar } from "./StatusBar";
import { UserMenu } from "./UserMenu";

/** Authenticated shell: status bar, top bar and page content. */
export function AppLayout() {
  const screens = Grid.useBreakpoint();
  // useBreakpoint is empty on the first render, so assume a desktop screen.
  const isDesktop = screens.lg ?? true;
  const [navOpen, setNavOpen] = useState(false);

  // After navigating, move focus to the content, as a full page load would, so
  // keyboard and screen reader users start on the new page rather than in the
  // navigation.
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    document.getElementById("main-content")?.focus();
  }, [pathname]);

  return (
    <Layout className="min-h-screen">
      <a
        href="#main-content"
        className="absolute -top-12 left-4 z-1000 rounded-md bg-primary px-3 py-2 text-on-primary transition-[top] duration-150 focus:top-2"
      >
        Aller au contenu principal
      </a>
      <StatusBar />
      <Layout.Header className="sticky top-0 z-100 flex items-center gap-6 border-b border-border leading-normal max-md:gap-3 max-md:px-3">
        {!isDesktop && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            aria-label="Ouvrir la navigation"
            onClick={() => setNavOpen(true)}
          />
        )}
        <Brand />
        {isDesktop && <MainNav />}
        <div className="ml-auto flex min-w-0 items-center gap-3">
          <GlobalSearch />
          <ColorModeToggle />
          <NotificationsButton />
          <UserMenu />
        </div>
      </Layout.Header>

      <Drawer
        open={navOpen && !isDesktop}
        onClose={() => setNavOpen(false)}
        placement="left"
        size={280}
        title={<Brand />}
        aria-label="Menu de navigation"
      >
        <MainNav orientation="vertical" onNavigate={() => setNavOpen(false)} />
      </Drawer>

      <Layout.Content
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-400 p-6 outline-none max-md:p-4"
      >
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </Layout.Content>
    </Layout>
  );
}
