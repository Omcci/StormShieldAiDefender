import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Input, type InputRef } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { logsUrl } from "@/components/logs/useLogFilters";

/** Top-bar search: Ctrl/⌘ + K focuses it, Enter opens the matching logs. */
export function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef<InputRef>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const q = value.trim();
    if (!q) return;
    navigate(logsUrl({ q }));
    setValue("");
    inputRef.current?.blur();
  };

  return (
    <form
      role="search"
      aria-label="Recherche dans les logs"
      // Shrinks down to 144px when the header runs short of room (desktop
      // widths just above the drawer breakpoint).
      className="w-50 min-w-36 max-sm:hidden xl:w-65"
      onSubmit={onSubmit}
    >
      <Input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        prefix={<SearchOutlined aria-hidden="true" />}
        suffix={
          <kbd className="rounded-sm border border-border-strong bg-surface-overlay px-1.5 py-px font-sans text-11 font-semibold text-text-muted">
            Ctrl K
          </kbd>
        }
        placeholder="Rechercher dans les logs…"
        aria-label="Rechercher dans les logs"
        aria-keyshortcuts="Control+K"
      />
    </form>
  );
}
