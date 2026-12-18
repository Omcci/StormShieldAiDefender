import { Button, Tooltip } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useColorMode } from "@/theme/useColorMode";

/** Switches between day and night mode; the icon shows the mode it leads to. */
export function ColorModeToggle() {
  const { mode, setMode } = useColorMode();
  const toLight = mode === "dark";
  const label = toLight ? "Passer en mode jour" : "Passer en mode nuit";

  return (
    <Tooltip title={label}>
      <Button
        icon={toLight ? <SunOutlined /> : <MoonOutlined />}
        aria-label={label}
        onClick={() => setMode(toLight ? "light" : "dark")}
      />
    </Tooltip>
  );
}
