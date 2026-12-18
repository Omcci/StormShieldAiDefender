/** AI models, training history and retraining. */
import { delay, http, HttpResponse } from "msw";
import type { AiModel, HistoryRange, ModelHistory } from "@/api/types";
import { advanceTrainings, db } from "../db";
import { route, error } from "./utils";

export const modelsHandlers = [
  http.get(route("/models"), async () => {
    await delay();
    advanceTrainings(Date.now());
    return HttpResponse.json<AiModel[]>(db.models);
  }),

  http.get(route("/models/:id/history"), async ({ params, request }) => {
    await delay();
    const history = db.histories[String(params.id)];
    if (!history) return error(404, "Modèle introuvable.");
    const range = (new URL(request.url).searchParams.get("range") ??
      "90d") as HistoryRange;
    const days = range === "30d" ? 30 : range === "1y" ? 365 : 90;
    const points = history.points.slice(-days);
    const firstDate = points[0]?.date ?? "";
    return HttpResponse.json<ModelHistory>({
      modelId: String(params.id),
      range,
      points,
      releases: history.releases.filter((release) => release.date >= firstDate),
    });
  }),

  http.post(route("/models/:id/retrain"), async ({ params }) => {
    await delay();
    const model = db.models.find((candidate) => candidate.id === params.id);
    if (!model) return error(404, "Modèle introuvable.");
    if (model.training)
      return error(409, "Un entraînement est déjà en cours pour ce modèle.");
    model.status = "training";
    model.training = { epoch: 0, totalEpochs: 50 };
    return HttpResponse.json(model);
  }),
];
