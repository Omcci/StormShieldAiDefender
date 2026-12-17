import { render, screen } from "@testing-library/react";
import { ChartTooltip } from "./ChartTooltip";

// What Recharts passes to a custom tooltip for two series.
const payload = [
  {
    graphicalItemId: "events",
    dataKey: "events",
    name: "Événements",
    value: 12345,
    color: "#257de0",
  },
  {
    graphicalItemId: "anomalies",
    dataKey: "anomalies",
    name: "Anomalies",
    value: 7,
    color: "#ee7fac",
  },
];

describe("ChartTooltip", () => {
  it("lists each series with its French-formatted value", () => {
    render(
      <ChartTooltip
        active
        payload={payload}
        label="2026-12-17T09:00:00Z"
        labelFormatter={() => "jeu. 09:00"}
      />,
    );

    expect(screen.getByText("jeu. 09:00")).toBeInTheDocument();
    expect(screen.getByText("Événements")).toBeInTheDocument();
    expect(screen.getByText(/^12\s345$/)).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("renders nothing while the pointer is off the chart", () => {
    const { container } = render(
      <ChartTooltip active={false} payload={payload} label="x" />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
