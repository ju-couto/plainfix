// Copies the axe-core bundle and the pt-BR locale into public/vendor/axe so
// the browser can load them from our own origin (no CDN, no external request).
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const axeDir = dirname(require.resolve("axe-core/package.json"));
const { version } = JSON.parse(readFileSync(join(axeDir, "package.json"), "utf8"));
const outDir = join(process.cwd(), "public", "vendor", "axe");

mkdirSync(outDir, { recursive: true });
copyFileSync(join(axeDir, "axe.min.js"), join(outDir, "axe.min.js"));
copyFileSync(join(axeDir, "locales", "pt_BR.json"), join(outDir, "pt_BR.json"));
copyFileSync(join(axeDir, "LICENSE"), join(outDir, "LICENSE"));
console.log(`axe-core ${version} copied to public/vendor/axe`);
