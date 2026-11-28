// PriceHunt hand-in program (Node 22, standard library only).
//
// The site itself is the app/ folder beside this file: plain static files a
// browser opens at app/index.html, its deals held in its own files, nothing
// loaded over the network at runtime. This program hands the entry in: it
// copies app/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library, byte for byte what
// the scorer writes from the same files.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader's container.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });

const shotsDir = join(out, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), shotsDir, { recursive: true });
}
const shotCount = readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).length;
if (shotCount < 3 || shotCount > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 captures for this bounty, found ${shotCount}`);
}

// The scorer's own caps for this bounty: at most 4 screenshots of at most
// 256 KiB each, at most 993 files in app/ and 16 MiB of app files.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`handed in: app/ copied, ${shotCount} screenshots, dossier.json ${statSync(join(out, "dossier.json")).size} bytes -> ${out}`);
