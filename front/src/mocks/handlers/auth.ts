/**
 * Sign-in and sign-out. The session "cookie" is simulated in web storage
 * (../session.ts).
 */
import { delay, http, HttpResponse } from "msw";
import type { User } from "@/api/types";
import { db } from "../db";
import { clearMockSession, writeMockSession } from "../session";
import { route, error, slug } from "./utils";

export const authHandlers = [
  http.post(route("/auth/login"), async ({ request }) => {
    await delay();
    const body = (await request.json().catch(() => null)) as {
      username?: unknown;
      password?: unknown;
      remember?: unknown;
    } | null;
    const username =
      typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!username || !password)
      return error(400, "Identifiant et mot de passe requis.");
    // Mock rule: any username, with a password of at least 8 characters.
    if (password.length < 8)
      return error(401, "Identifiant ou mot de passe incorrect.");

    const id = slug(username).replaceAll("-", "");
    let analyst = db.analysts.find((candidate) => candidate.id === id);
    if (!analyst) {
      const name = username
        .split(/[.\s_-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
      analyst = { id, name };
      db.analysts.push(analyst);
    }
    // The backend would set the session cookie here, persistent or not.
    writeMockSession(analyst, body?.remember === true);
    const user: User = { ...analyst, username, role: "Analyste SOC" };
    return HttpResponse.json({ user });
  }),

  http.post(route("/auth/logout"), async () => {
    await delay();
    clearMockSession();
    return new HttpResponse(null, { status: 204 });
  }),
];
