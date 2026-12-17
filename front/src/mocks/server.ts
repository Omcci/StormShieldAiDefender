// Tests only (see src/test/setup.ts): intercepts /api requests in Node.
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
