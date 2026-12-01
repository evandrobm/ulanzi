// Uso do plano lido direto da conta, para quando a status line não roda (app desktop do Claude).
// Vem ligado; dá para desligar na configuração da tecla Status ("uso_pela_conta": false em ~/.claude/ulanzi/config.json).
// Usa o token de login que o Claude Code já guarda no computador e consulta a própria Anthropic.
// O token não é gravado nem enviado para nenhum outro lugar.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const URL_USO = "https://api.anthropic.com/api/oauth/usage";
const INTERVALO = 3 * 60 * 1000;

function tokenDoArquivo() {
  const base = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
  try {
    const j = JSON.parse(fs.readFileSync(path.join(base, ".credentials.json"), "utf8"));
    return j?.claudeAiOauth?.accessToken || null;
  } catch { return null; }
}

function tokenDoKeychain() {
  return new Promise((ok) => {
    const conta = process.env.USER || os.userInfo().username;
    execFile("/usr/bin/security", ["find-generic-password", "-s", "Claude Code-credentials", "-a", conta, "-w"], { timeout: 10000 },
      (err, stdout) => {
        if (err) return ok(null);
        try { ok(JSON.parse(String(stdout).trim())?.claudeAiOauth?.accessToken || null); } catch { ok(null); }
      });
  });
}

export async function lerToken() {
  return tokenDoArquivo() || (process.platform === "darwin" ? await tokenDoKeychain() : null);
}

const janela = (j) => {
  if (!j || typeof j.utilization !== "number") return null;
  const t = j.resets_at ? Date.parse(j.resets_at) : NaN;
  return { pct: j.utilization, resets_at: isNaN(t) ? null : t };
};

let ultimo = null;
let resumo = "";
/** Resultado da última consulta ("ok", "sem-login", "login-expirado", "sem-rede"...), ou null se ainda não rodou. */
export const ultimoResultado = () => ultimo;

/** Consulta o uso e grava em limits.json no mesmo formato da status line. Devolve "ok" ou o motivo da falha. */
export async function atualizarUso(dir) {
  ultimo = await consultar(dir).catch((e) => `erro: ${e.message}`);
  return ultimo;
}

async function consultar(dir) {
  const token = await lerToken();
  if (!token) return "sem-login";
  let r;
  try {
    r = await fetch(URL_USO, {
      headers: { Authorization: `Bearer ${token}`, "anthropic-beta": "oauth-2025-04-20" },
      signal: AbortSignal.timeout(10000),
    });
  } catch { return "sem-rede"; }
  if (r.status === 401 || r.status === 403) return "login-expirado";
  if (!r.ok) return `http-${r.status}`;
  const j = await r.json().catch(() => null);
  if (!j) return "resposta-invalida";
  const limites = { five_hour: janela(j.five_hour), seven_day: janela(j.seven_day), updated_at: Date.now(), fonte: "conta" };
  // Para diagnóstico: só os nomes dos campos e os números das duas janelas (nada da conta).
  resumo = `campos=${Object.keys(j).join(",")} 5h=${JSON.stringify(j.five_hour)} semana=${j.seven_day?.utilization}`;
  const arq = path.join(dir, "limits.json");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${arq}.tmp`, JSON.stringify(limites));
  fs.renameSync(`${arq}.tmp`, arq);
  return "ok";
}

/** Liga a consulta periódica. `ligado()` é lido a cada ciclo, então dá para ligar e desligar sem reiniciar. */
export function iniciarUsoConta(dir, ligado, log = () => {}) {
  let anterior = "";
  const ciclo = async () => {
    if (!ligado()) return;
    const r = await atualizarUso(dir);
    const msg = `uso pela conta: ${r} ${resumo}`;
    if (msg !== anterior) { log(msg); anterior = msg; }
  };
  ciclo();
  return setInterval(ciclo, INTERVALO);
}
