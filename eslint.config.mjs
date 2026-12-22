import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "public/sw.js",
    "public/sw.js.map",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
