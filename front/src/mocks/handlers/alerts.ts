/** Alert list, filters, sorting and bulk updates. */
import { delay, http, HttpResponse } from "msw";
import type {
  AlertList,
  Analyst,
  AlertSort,
  AlertStatus,
  AlertUpdate,
  Severity,
} from "@/api/types";
import { ALERT_STATUSES, isAlertStatus, ME, UNASSIGNED } from "@/domain/alerts";
import { isSeverity, SEVERITIES } from "@/domain/severity";
import { db } from "../db";
import {
  route,
  error,
  intParam,
  sessionAnalyst,
  sessionExpired,
  countBy,
  paginate,
} from "./utils";

export const alertsHandlers = [
  http.get(route("/alerts/types"), async () => {
    await delay();
    const types = [...new Set(db.alerts.map((alert) => alert.type))].sort(
      (a, b) => a.localeCompare(b, "fr"),
    );
    return HttpResponse.json(types);
  }),

  http.get(route("/alerts"), async ({ request }) => {
    await delay();
    const params = new URL(request.url).searchParams;
    const severity = params.get("severity");
    const statuses = params.getAll("status").filter(isAlertStatus);
    const sourceId = params.get("sourceId");
    const type = params.get("type");
    let assigneeId = params.get("assigneeId");
    if (assigneeId === ME) {
      const me = sessionAnalyst();
      if (!me) return sessionExpired();
      assigneeId = me.id;
    }
    const sort = (params.get("sort") ?? "-timestamp") as AlertSort;
    const page = intParam(params.get("page"), 1, 1, 10_000);
    const pageSize = intParam(params.get("pageSize"), 20, 1, 1000);

    const base = db.alerts.filter(
      (alert) =>
        (!sourceId || alert.sourceId === sourceId) &&
        (!type || alert.type === type) &&
        (!assigneeId ||
          (assigneeId === UNASSIGNED
            ? alert.assignee === null
            : alert.assignee?.id === assigneeId)),
    );
    const matchesStatus = (status: AlertStatus) =>
      !statuses.length || statuses.includes(status);
    const matchesSeverity = (value: Severity) =>
      !isSeverity(severity) || value === severity;

    const filtered = base.filter(
      (alert) => matchesStatus(alert.status) && matchesSeverity(alert.severity),
    );
    const rank = (value: Severity) => SEVERITIES.indexOf(value);
    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case "timestamp":
          return a.timestamp.localeCompare(b.timestamp);
        case "severity":
          return (
            rank(b.severity) - rank(a.severity) ||
            b.timestamp.localeCompare(a.timestamp)
          );
        case "-severity":
          return (
            rank(a.severity) - rank(b.severity) ||
            b.timestamp.localeCompare(a.timestamp)
          );
        default:
          return b.timestamp.localeCompare(a.timestamp);
      }
    });

    const body: AlertList = {
      ...paginate(sorted, page, pageSize),
      severityCounts: countBy(
        base.filter((alert) => matchesStatus(alert.status)),
        SEVERITIES,
        (alert) => alert.severity,
      ),
      statusCounts: countBy(
        base.filter((alert) => matchesSeverity(alert.severity)),
        ALERT_STATUSES,
        (alert) => alert.status,
      ),
    };
    return HttpResponse.json(body);
  }),

  http.patch(route("/alerts"), async ({ request }) => {
    await delay();
    const body = (await request
      .json()
      .catch(() => null)) as Partial<AlertUpdate> | null;
    if (!body || !Array.isArray(body.ids) || body.ids.length === 0) {
      return error(400, "Aucune alerte sélectionnée.");
    }
    if (body.status !== undefined && !isAlertStatus(body.status)) {
      return error(400, "Statut inconnu.");
    }
    let assignee: Analyst | null | undefined;
    if (body.assigneeId === ME) {
      assignee = sessionAnalyst();
      if (!assignee) return sessionExpired();
    } else if (body.assigneeId === undefined || body.assigneeId === null) {
      assignee = body.assigneeId;
    } else {
      assignee = db.analysts.find((analyst) => analyst.id === body.assigneeId);
      if (!assignee) return error(400, "Analyste inconnu.");
    }

    const ids = new Set(body.ids);
    const updated = db.alerts.filter((alert) => ids.has(alert.id));
    for (const alert of updated) {
      if (body.status) alert.status = body.status;
      if (assignee !== undefined) alert.assignee = assignee;
    }
    return HttpResponse.json({ items: updated });
  }),
];
