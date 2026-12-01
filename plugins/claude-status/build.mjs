// Gera com.ulanzi.claudestatus.ulanziPlugin/plugin/app.js (um arquivo só, com a SDK e o ws dentro),
// para o pacote não precisar de node_modules. Com --zip, também gera o .zip para instalar ou publicar.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PACOTE = path.join(AQUI, "com.ulanzi.claudestatus.ulanziPlugin");

await build({
  entryPoints: [path.join(AQUI, "src/app.js")],
  outfile: path.join(PACOTE, "plugin/app.js"),
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  // ws tenta carregar estes módulos nativos opcionais; sem eles funciona normalmente.
  external: ["bufferutil", "utf-8-validate"],
  banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  legalComments: "eof",
  logLevel: "info",
});

if (process.argv.includes("--zip")) {
  const zip = path.join(AQUI, "dist", "com.ulanzi.claudestatus.ulanziPlugin.zip");
  fs.mkdirSync(path.dirname(zip), { recursive: true });
  fs.rmSync(zip, { force: true });
  execFileSync("zip", ["-rq", zip, path.basename(PACOTE), "-x", "*.DS_Store"], { cwd: AQUI, stdio: "inherit" });
  console.log(`zip: ${zip}`);
}
