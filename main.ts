// main.ts — Emberline Tactics entry packager: copies game/ and screenshots/ to the output
// directory and writes dossier.json built by the kit's vendored dossier library.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DOSSIER_MAX_BYTES } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const gameDir = join(repoDir, "game");
const screenshotsDir = join(repoDir, "screenshots");

mkdirSync(outputDir, { recursive: true });
cpSync(gameDir, join(outputDir, "game"), { recursive: true });
cpSync(screenshotsDir, join(outputDir, "screenshots"), { recursive: true });

// Probe-verified contract: buildDossier(repoDir, caps) reads game/ + screenshots/
// under the repo dir and returns the dossier.json bytes.
const dossier = await buildDossier(repoDir, { text_max_bytes: DOSSIER_MAX_BYTES });
const dossierBytes = typeof dossier === "string" || dossier instanceof Uint8Array
  ? dossier
  : JSON.stringify(dossier);
writeFileSync(join(outputDir, "dossier.json"), dossierBytes);
const dossierSize = typeof dossierBytes === "string"
  ? Buffer.byteLength(dossierBytes)
  : dossierBytes.byteLength;
console.log("Emberline Tactics packaged to " + outputDir + " (dossier.json " + dossierSize + " bytes)");
