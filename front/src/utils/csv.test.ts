import { toCsv } from "./csv";

describe("toCsv", () => {
  it("joins cells with semicolons and rows with CRLF", () => {
    expect(
      toCsv(
        ["a", "b"],
        [
          [1, "x"],
          [2, null],
        ],
      ),
    ).toBe("a;b\r\n1;x\r\n2;");
  });

  it("quotes cells containing separators, quotes or line breaks", () => {
    expect(toCsv(["m"], [['dit "bonjour"; au revoir']])).toBe(
      'm\r\n"dit ""bonjour""; au revoir"',
    );
  });

  it("neutralizes spreadsheet formulas (CSV injection)", () => {
    expect(toCsv(["m"], [['=HYPERLINK("x")'], ["+1"], ["@SUM(A1)"]])).toBe(
      'm\r\n"\'=HYPERLINK(""x"")"\r\n\'+1\r\n\'@SUM(A1)',
    );
  });
});
