// Lê o que os hooks e a status line gravaram em ~/.claude/ulanzi/ e resume para as teclas.
import fs from "node:fs";
import path from "node:path";

const MIN = 60 * 1000;
const HORA = 60 * MIN;
const VELHO = 12 * HORA; // sessão sem notícia há 12h é ignorada
const TRAVADO = 30 * MIN; // "trabalhando" sem notícia há 30 min provavelmente morreu

// Prioridade para escolher qual sessão aparece na tecla Status.
const PRIORIDADE = { notification: 6, error: 5, attention: 4, working: 3, thinking: 3, sweeping: 2, idle: 1 };

// Estado do hook (nomes do monitor nativo do Studio) -> estado visual da tecla.
const VISUAL = {
  notification: "esperando",
  attention: "pronto",
  working: "trabalhando",
  thinking: "trabalhando",
  sweeping: "compactando",
  error: "erro",
  idle: "ociosa",
};

function lerPasta(dir) {
  let nomes = [];
  try { nomes = fs.readdirSync(dir).filter((n) => n.endsWith(".json")); } catch { return []; }
  const out = [];
  for (const n of nomes) {
    try { out.push(JSON.parse(fs.readFileSync(path.join(dir, n), "utf8"))); } catch {}
  }
  return out;
}

function lerJson(arquivo) {
  try { return JSON.parse(fs.readFileSync(arquivo, "utf8")); } catch { return null; }
}

const nomeProjeto = (cwd) => (cwd ? path.basename(cwd) : "");

/**
 * @param {string} dir ~/.claude/ulanzi
 * @returns {{status, limites, contexto, sessoes}}
 */
export function ler(dir, agora = Date.now()) {
  const sessoes = lerPasta(path.join(dir, "sessions"))
    .filter((s) => s && s.state && agora - (s.updated_at || 0) < VELHO)
    .map((s) => {
      let state = s.state;
      if ((state === "working" || state === "thinking") && agora - s.updated_at > TRAVADO) state = "idle";
      return { ...s, state };
    });

  // Tecla Status: a sessão mais urgente; empate vai para a mais recente.
  let status = { visual: "ocioso", projeto: "", esperando: 0, app: "", total: 0 };
  if (sessoes.length) {
    const ordenadas = [...sessoes].sort((a, b) =>
      (PRIORIDADE[b.state] || 0) - (PRIORIDADE[a.state] || 0) || (b.updated_at || 0) - (a.updated_at || 0));
    const s = ordenadas[0];
    status = {
      visual: VISUAL[s.state] || "ociosa",
      projeto: nomeProjeto(s.cwd),
      esperando: sessoes.filter((x) => x.state === "notification" || x.state === "attention").length,
      app: s.app || "",
      total: sessoes.length,
      session_id: s.session_id,
    };
  }

  // Limites do plano (5 horas e semana), vindos da status line.
  const lim = lerJson(path.join(dir, "limits.json"));
  const janela = (j) => {
    if (!j || typeof j.pct !== "number") return null;
    if (j.resets_at && j.resets_at <= agora) return { pct: 0, resets_at: null, zerou: true };
    return { pct: j.pct, resets_at: j.resets_at || null };
  };
  const limites = { cinco: janela(lim?.five_hour), semana: janela(lim?.seven_day), updated_at: lim?.updated_at || 0 };

  // Contexto: a sessão cuja status line atualizou por último (e que não foi encerrada há muito).
  const linhas = lerPasta(path.join(dir, "statusline"))
    .filter((l) => l && agora - (l.updated_at || 0) < VELHO)
    .sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
  const l = linhas[0];
  const contexto = l ? { pct: typeof l.context_pct === "number" ? l.context_pct : null, projeto: nomeProjeto(l.cwd), modelo: l.model || "" } : null;

  return { status, limites, contexto, sessoes };
}
