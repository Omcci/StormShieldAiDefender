/** Data sources: live throughput, enabling and disabling, creation. */
import { delay, http, HttpResponse } from "msw";
import type { NewSource, Source } from "@/api/types";
import { SOURCE_KINDS, SOURCE_TRANSPORTS } from "@/domain/sources";
import { db } from "../db";
import { normalize } from "@/utils/text";
import { route, error, slug } from "./utils";

/**
 * Makes the data feel live: each poll adds a throughput sample and refreshes
 * "last event".
 */
function refreshSources(now: number) {
  for (const source of db.sources) {
    if (source.status !== "connected") continue;
    const nominal = db.nominalEps[source.id] ?? source.eventsPerSecond;
    source.eventsPerSecond = Math.round(
      nominal * (0.94 + db.random.next() * 0.12),
    );
    source.throughput = [...source.throughput.slice(1), source.eventsPerSecond];
    source.lastEventAt = new Date(
      now - db.random.int(1, 5) * 1000,
    ).toISOString();
  }
}

export const sourcesHandlers = [
  http.get(route("/sources"), async () => {
    await delay();
    refreshSources(Date.now());
    return HttpResponse.json<Source[]>(db.sources);
  }),

  http.patch(route("/sources/:id"), async ({ params, request }) => {
    await delay();
    const source = db.sources.find((candidate) => candidate.id === params.id);
    if (!source) return error(404, "Source introuvable.");
    const body = (await request.json().catch(() => null)) as {
      enabled?: unknown;
    } | null;
    if (typeof body?.enabled !== "boolean")
      return error(400, "Champ « enabled » attendu.");

    if (!body.enabled) {
      source.status = "disabled";
      source.eventsPerSecond = 0;
      source.statusDetail = null;
    } else if (db.brokenSources.has(source.id)) {
      source.status = "error";
      source.statusDetail = "Jeton d'API expiré (HTTP 401)";
    } else {
      source.status = "connected";
      source.eventsPerSecond = db.nominalEps[source.id] ?? 0;
      source.statusDetail = null;
    }
    return HttpResponse.json(source);
  }),

  http.post(route("/sources"), async ({ request }) => {
    await delay();
    const body = (await request
      .json()
      .catch(() => null)) as Partial<NewSource> | null;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 60) return error(400, "Nom de source invalide.");
    if (!body?.kind || !SOURCE_KINDS.includes(body.kind))
      return error(400, "Type de source invalide.");
    if (!body.transport || !SOURCE_TRANSPORTS.includes(body.transport)) {
      return error(400, "Mode de collecte invalide.");
    }
    if (
      db.sources.some((source) => normalize(source.name) === normalize(name))
    ) {
      return error(409, `Une source nommée « ${name} » existe déjà.`);
    }
    const source: Source = {
      id: `${slug(name) || "source"}-${db.sources.length + 1}`,
      name,
      kind: body.kind,
      transport: body.transport,
      status: "connected",
      eventsPerSecond: 0,
      throughput: new Array<number>(24).fill(0),
      lastEventAt: null,
      statusDetail: null,
    };
    db.sources.push(source);
    db.nominalEps[source.id] = 0;
    return HttpResponse.json(source, { status: 201 });
  }),
];
