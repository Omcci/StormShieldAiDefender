import { HttpResponse } from "msw";
import { failApi, mockApi } from "@/test/api";
import { api, ApiError, buildUrl, getErrorMessage } from "./client";

describe("buildUrl", () => {
  it("repeats array values and skips empty ones", () => {
    const url = buildUrl("/alerts", {
      status: ["new", "in_progress"],
      page: 2,
      type: undefined,
    });
    expect(url.pathname).toBe("/api/alerts");
    expect(url.searchParams.getAll("status")).toEqual(["new", "in_progress"]);
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.has("type")).toBe(false);
  });
});

describe("api", () => {
  it("turns error responses into an ApiError carrying the backend's message", async () => {
    failApi("get", "/boom", { message: "Service indisponible" });

    const error = await api.get("/boom").catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(503);
    expect(getErrorMessage(error)).toBe("Service indisponible");
  });
});

describe("request headers", () => {
  it("sends the anti-CSRF header the backend requires", async () => {
    let header: string | null = null;
    mockApi("post", "/ping", ({ request }) => {
      header = request.headers.get("X-Requested-With");
      return new HttpResponse(null, { status: 204 });
    });

    await api.post("/ping");

    expect(header).toBe("XMLHttpRequest");
  });
});
