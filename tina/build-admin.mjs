import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

// This dedicated directory is generated only. Never ship a previous local
// editor (or a previous deployment's cloud config) when skipping the build.
rmSync(new URL("../public/admin", import.meta.url), {
  recursive: true,
  force: true,
});

if (!process.env.NEXT_PUBLIC_TINA_CLIENT_ID?.trim() || !process.env.TINA_TOKEN?.trim()) {
  console.log(
    "Skipping TinaCMS admin: set NEXT_PUBLIC_TINA_CLIENT_ID and TINA_TOKEN to build the authenticated editor.",
  );
} else {
  const result = spawnSync("tinacms", ["build", "--content=local", "--skip-cloud-checks", "--noTelemetry", "--skip-search-index"], {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
