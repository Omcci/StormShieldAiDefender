import {
  formatDelta,
  formatNumber,
  formatScore,
  getInitials,
  plural,
} from "./format";

// fr-FR groups thousands with a narrow no-break space (U+202F).
const normalizeSpaces = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

describe("format", () => {
  it("formats numbers the French way", () => {
    expect(normalizeSpaces(formatNumber(28640))).toBe("28 640");
    expect(formatScore(0.9)).toBe("0,90");
  });

  it("signs deltas", () => {
    expect(normalizeSpaces(formatDelta(12.4))).toBe("+12,4 %");
    expect(normalizeSpaces(formatDelta(-3))).toBe("-3 %");
  });

  it("pluralizes with French rules (0 and 1 are singular)", () => {
    expect(plural(0, "alerte")).toBe("0 alerte");
    expect(plural(1, "alerte")).toBe("1 alerte");
    expect(plural(2, "pic anormal", "pics anormaux")).toBe("2 pics anormaux");
  });

  it("builds initials", () => {
    expect(getInitials("Camille Dubois")).toBe("CD");
    expect(getInitials("Alex")).toBe("A");
  });
});
