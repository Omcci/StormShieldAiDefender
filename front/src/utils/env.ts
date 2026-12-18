/** True when the MSW mock API answers /api (dev only, see .env.example). */
export const isApiMocked =
  import.meta.env.DEV && import.meta.env.VITE_API_MOCKING !== "false";
