/// <reference types="vite/client" />

// Typed environment variables (see .env.example).
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_MOCKING?: "true" | "false";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// dayjs locales ship without type declarations; they are only imported for
// their side effects.
declare module "dayjs/locale/fr";
