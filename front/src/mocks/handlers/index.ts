/**
 * Mock REST API (MSW). It implements the contract described in
 * src/api/types.ts, so the frontend can be built before the backend exists. The
 * browser uses it in development (../browser.ts), and so do the tests
 * (../server.ts).
 */
import { authHandlers } from "./auth";
import { systemHandlers } from "./system";
import { overviewHandlers } from "./overview";
import { alertsHandlers } from "./alerts";
import { logsHandlers } from "./logs";
import { modelsHandlers } from "./models";
import { sourcesHandlers } from "./sources";

export const handlers = [
  ...authHandlers,
  ...systemHandlers,
  ...overviewHandlers,
  ...alertsHandlers,
  ...logsHandlers,
  ...modelsHandlers,
  ...sourcesHandlers,
];
