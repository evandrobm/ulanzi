// Endereços de impressora que o próprio Orca Slicer já conhece (campo "print_host" dos perfis de impressora
// do usuário). Assim a tecla acha a impressora sem configurar nada. Primeiro o perfil selecionado no Orca.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function pastasOrca() {
  const h = os.homedir();
  if (process.platform === "win32") return [path.join(process.env.APPDATA || path.join(h, "AppData", "Roaming"), "OrcaSlicer")];
  if (process.platform === "darwin") return [path.join(h, "Library", "Application Support", "OrcaSlicer")];
  return [path.join(h, ".config", "OrcaSlicer")];
}

const lerJson = (f) => {
  try { return JSON.parse(fs.readFileSync(f, "utf8").replace(/^#.*$/gm, "")); } catch { return null; }
};

const soHost = (v) => String(v || "").trim().replace(/^[a-z]+:\/\//i, "").replace(/[/?#].*$/, "").replace(/:\d+$/, "");

/** [{ ip, perfil, selecionado }] sem repetir, o perfil em uso primeiro. */
export function enderecosDoOrca(pastas = pastasOrca()) {
  const out = [];
  for (const base of pastas) {
    const conf = lerJson(path.join(base, "OrcaSlicer.conf")) || {};
    const selecionado = conf.presets?.machine || "";
    let users = [];
    try { users = fs.readdirSync(path.join(base, "user")); } catch { continue; }
    for (const u of users) {
      const dir = path.join(base, "user", u, "machine");
      let arqs = [];
      try { arqs = fs.readdirSync(dir).filter((f) => f.endsWith(".json")); } catch { continue; }
      for (const f of arqs) {
        const j = lerJson(path.join(dir, f));
        const ip = soHost(j?.print_host);
        if (!ip) continue;
        const perfil = j.name || f.replace(/\.json$/, "");
        out.push({ ip, perfil, selecionado: perfil === selecionado || f === `${selecionado}.json` });
      }
    }
  }
  out.sort((a, b) => Number(b.selecionado) - Number(a.selecionado));
  const vistos = new Set();
  return out.filter((e) => (vistos.has(e.ip) ? false : vistos.add(e.ip)));
}
