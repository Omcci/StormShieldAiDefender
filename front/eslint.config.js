// ESLint flat config (ESLint 9+). Applied by `npm run lint`.
import js from "@eslint/js";
import globals from "globals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import pluginQuery from "@tanstack/eslint-plugin-query";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // Never lint build output, coverage, or the generated MSW worker.
  { ignores: ["dist", "coverage", "public/mockServiceWorker.js"] },
  {
    // Base JavaScript rules, TypeScript rules that use type information
    // (unhandled promises, unsafe `any`…), JSX accessibility checks and
    // TanStack Query rules.
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      jsxA11y.flatConfigs.recommended,
      ...pluginQuery.configs["flat/recommended"],
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser, // window, document and other browser globals
      // Type information comes from the tsconfig that includes each file.
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      // Enforce the Rules of Hooks (call order, dependency arrays…).
      ...reactHooks.configs.recommended.rules,
      // Warn when a module exports something that breaks Fast Refresh.
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
  {
    // The mock API (fixtures, MSW handlers) must never ship to production.
    // main.tsx loads it with a dynamic import that Vite drops from the
    // production build; tests and test helpers may import it directly.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/mocks/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/mocks", "@/mocks/*", "**/mocks/*"],
              message:
                "The mock API is for development and tests only: load it from main.tsx.",
            },
          ],
        },
      ],
    },
  },
  {
    // Node scripts run by npm or the CI.
    extends: [js.configs.recommended],
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: globals.node },
  },
);
