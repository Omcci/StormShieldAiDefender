import { Segmented } from "antd";
import { LineChartOutlined, TableOutlined } from "@ant-design/icons";

export type ChartView = "chart" | "table";

interface ChartViewToggleProps {
  value: ChartView;
  onChange: (view: ChartView) => void;
}

/**
 * Switches a chart card to a data table, for screen readers and for reading
 * exact values.
 */
export function ChartViewToggle({ value, onChange }: ChartViewToggleProps) {
  return (
    <Segmented<ChartView>
      size="small"
      value={value}
      onChange={onChange}
      aria-label="Mode d'affichage"
      options={[
        { value: "chart", icon: <LineChartOutlined />, label: "Graphique" },
        { value: "table", icon: <TableOutlined />, label: "Tableau" },
      ]}
    />
  );
}
