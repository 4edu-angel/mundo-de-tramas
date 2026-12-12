import { execSync } from "node:child_process";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/mundo-de-tramas";
console.log(`[build:static] Exportando site estático com basePath="${basePath}"…`);

execSync("npx next build", {
  stdio: "inherit",
  env: {
    ...process.env,
    STATIC_EXPORT: "1",
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
});
