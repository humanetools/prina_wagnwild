/**
 * Build step 3: lay the bundled server code out the way Prina Cloud takes it.
 * `wrangler deploy --dry-run` wrote one bundled module to .prina/bundle/worker.js (nothing is deployed, no
 * Cloudflare account is involved); Prina wants it as .prina/worker/index.js, without the source map.
 */
import { copyFileSync, mkdirSync, rmSync } from "node:fs";

rmSync(".prina/worker", { recursive: true, force: true });
mkdirSync(".prina/worker", { recursive: true });
copyFileSync(".prina/bundle/worker.js", ".prina/worker/index.js");
console.log("server code -> .prina/worker/index.js");
