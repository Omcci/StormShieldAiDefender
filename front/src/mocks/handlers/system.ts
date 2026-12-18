/** Platform status and analysts. */
import { delay, http, HttpResponse } from "msw";
import type { SystemStatus } from "@/api/types";
import { db } from "../db";
import { route } from "./utils";

export const systemHandlers = [
  http.get(route("/system/status"), async () => {
    await delay();
    const enabled = db.sources.filter((source) => source.status !== "disabled");
    const connected = enabled.filter((source) => source.status === "connected");
    const ratio = enabled.length ? connected.length / enabled.length : 0;
    const status: SystemStatus = {
      ingestion: ratio === 0 ? "down" : ratio < 0.8 ? "degraded" : "active",
      eventsPerSecond: connected.reduce(
        (total, source) => total + source.eventsPerSecond,
        0,
      ),
      latencyMs: db.random.int(120, 160),
      activeModels: db.models.filter((model) => model.status !== "training")
        .length,
      newAlerts: db.alerts.filter((alert) => alert.status === "new").length,
      lastSyncAt: new Date().toISOString(),
      environment: "Démo",
    };
    return HttpResponse.json(status);
  }),

  http.get(route("/analysts"), async () => {
    await delay();
    return HttpResponse.json(db.analysts);
  }),
];
