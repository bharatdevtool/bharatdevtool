import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // `catch (e) {}` and `_`-prefixed placeholders are deliberate.
      "@typescript-eslint/no-unused-vars": ["warn", { caughtErrors: "none", argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored third-party runtimes (minified, copied as-is): Tesseract OCR, onnxruntime-web, @jsquash/avif.
    "public/ocr/**",
    "public/bg/*.mjs",
    "public/avif/avif_enc.js",
  ]),
]);

export default eslintConfig;
