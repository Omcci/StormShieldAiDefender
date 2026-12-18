import { act, renderHook, screen } from "@testing-library/react";
import { storeUser } from "@/auth/userStorage";
import { renderRoute, testUser } from "@/test/render";
import { ColorModeProvider } from "./ColorModeProvider";
import { palettes, type ColorMode } from "./tokens";
import { useColorMode } from "./useColorMode";

const STORAGE_KEY = "stormai.color-mode";
const html = document.documentElement;

/** Replaces the system setting, which `switchTo` then changes live. */
function mockSystemMode(initial: ColorMode) {
  let matches = initial === "light";
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  vi.spyOn(window, "matchMedia").mockImplementation(
    (media) =>
      ({
        matches,
        media,
        addEventListener: (_type: string, listener: () => void) =>
          listeners.add(listener),
        removeEventListener: (_type: string, listener: () => void) =>
          listeners.delete(listener),
      }) as unknown as MediaQueryList,
  );
  return {
    switchTo(mode: ColorMode) {
      matches = mode === "light";
      act(() =>
        listeners.forEach((listener) =>
          listener({ matches } as MediaQueryListEvent),
        ),
      );
    },
  };
}

const renderColorMode = () =>
  renderHook(useColorMode, { wrapper: ColorModeProvider });

afterEach(() => {
  vi.restoreAllMocks();
  delete html.dataset.theme;
});

describe("color mode", () => {
  it("follows the system setting until the user picks a mode", () => {
    const system = mockSystemMode("dark");
    const { result } = renderColorMode();
    expect(result.current.mode).toBe("dark");
    expect(html.dataset.theme).toBe("dark");

    system.switchTo("light");

    expect(result.current.mode).toBe("light");
    expect(html.dataset.theme).toBe("light");
  });

  it("keeps the picked mode over the system setting, after a reload too", () => {
    const system = mockSystemMode("dark");
    const { result, unmount } = renderColorMode();

    act(() => result.current.setMode("light"));
    system.switchTo("dark");

    expect(result.current.mode).toBe("light");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("light");
    unmount();
    expect(renderColorMode().result.current.mode).toBe("light");
  });

  it("gives the browser UI the page background (theme-color)", () => {
    mockSystemMode("dark");
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.append(meta);
    const { result } = renderColorMode();
    expect(meta.content).toBe(palettes.dark.colors.bg);

    act(() => result.current.setMode("light"));

    expect(meta.content).toBe(palettes.light.colors.bg);
    meta.remove();
  });

  it("switches from the header button", async () => {
    localStorage.setItem(STORAGE_KEY, "dark");
    storeUser(testUser, false);
    const { user } = renderRoute("/");

    await user.click(
      await screen.findByRole("button", { name: "Passer en mode jour" }),
    );

    expect(html.dataset.theme).toBe("light");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("light");
    await user.click(
      screen.getByRole("button", { name: "Passer en mode nuit" }),
    );
    expect(html.dataset.theme).toBe("dark");
  });
});
