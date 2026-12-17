import { delay, HttpResponse } from "msw";
import { z } from "zod/mini";
import { failApi, mockApi } from "@/test/api";
import {
  api,
  ApiError,
  buildUrl,
  getErrorMessage,
  request,
  RequestTimeoutError,
  ResponseFormatError,
} from "./client";

const anything = z.unknown();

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

    const error = await api
      .get("/boom", anything)
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(503);
    expect(getErrorMessage(error)).toBe("Service indisponible");
  });

  it("accepts a success response with an empty body", async () => {
    mockApi("post", "/empty", () => new HttpResponse(null, { status: 200 }));

    await expect(api.post("/empty", anything)).resolves.toBeUndefined();
  });

  it("checks the response against its schema", async () => {
    mockApi("get", "/user", () =>
      HttpResponse.json({ id: "jmartin", name: "J. Martin", extra: true }),
    );
    const user = z.object({ id: z.string(), name: z.string() });

    // Unknown fields are dropped, so the backend can add some safely.
    await expect(api.get("/user", user)).resolves.toEqual({
      id: "jmartin",
      name: "J. Martin",
    });

    mockApi("get", "/user", () => HttpResponse.json({ id: 42 }));
    vi.spyOn(console, "error").mockImplementation(() => undefined); // details
    const error = await api
      .get("/user", user)
      .catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ResponseFormatError);
    expect(getErrorMessage(error)).toMatch(/format inattendu/);
  });

  it("gives up on a backend that does not answer in time", async () => {
    mockApi("get", "/stalled", async () => {
      await delay("infinite");
      return HttpResponse.json({});
    });

    const error = await request("/stalled", {
      schema: anything,
      timeoutMs: 50,
    }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(RequestTimeoutError);
    expect(getErrorMessage(error)).toMatch(/trop de temps à répondre/);
  });

  it("keeps a cancellation by the caller apart from a timeout", async () => {
    mockApi("get", "/stalled", async () => {
      await delay("infinite");
      return HttpResponse.json({});
    });
    const controller = new AbortController();

    const pending = request("/stalled", {
      schema: anything,
      signal: controller.signal,
    }).catch((caught: unknown) => caught);
    controller.abort();

    expect(await pending).not.toBeInstanceOf(RequestTimeoutError);
  });
});

describe("request headers", () => {
  it("sends the anti-CSRF header the backend requires", async () => {
    let header: string | null = null;
    mockApi("post", "/ping", ({ request }) => {
      header = request.headers.get("X-Requested-With");
      return new HttpResponse(null, { status: 204 });
    });

    await api.post("/ping", anything);

    expect(header).toBe("XMLHttpRequest");
  });
});
