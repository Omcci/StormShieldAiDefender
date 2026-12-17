import { render } from "@testing-library/react";
import { Sparkline } from "./Sparkline";

/** The `points` of the drawn line, or null when nothing is drawn. */
function drawnPoints(data: number[], height?: number) {
  const { container } = render(
    <Sparkline data={data} color="#000000" height={height} />,
  );
  return container.querySelector("polyline")?.getAttribute("points") ?? null;
}

describe("Sparkline", () => {
  it("spreads the values over the width, highest at the top", () => {
    expect(drawnPoints([0, 10, 5], 24)).toBe("0,22 50,2 100,12");
  });

  it("draws a flat or single-value series through the middle", () => {
    expect(drawnPoints([3, 3])).toBe("0,16 100,16");
    expect(drawnPoints([7])).toBe("0,16 100,16");
  });

  it("draws nothing without data", () => {
    expect(drawnPoints([])).toBeNull();
  });
});
