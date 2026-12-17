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
    // Base JavaScript and TypeScript rules, JSX accessibility checks and
    // TanStack Query rules.
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      jsxA11y.flatConfigs.recommended,
      ...pluginQuery.configs["flat/recommended"],
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser, // window, document and other browser globals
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
);
