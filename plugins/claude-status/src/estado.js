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

// ---------- contexto lido da transcrição ----------
// O app desktop não roda a status line. Então lemos o uso de tokens da última resposta
// direto do arquivo da conversa (transcript_path, que o hook grava).
const cacheTranscricao = new Map(); // caminho -> { mtime, tamanho, tokens }

function tokensDaTranscricao(arquivo) {
  let st;
  try { st = fs.statSync(arquivo); } catch { return null; }
  const c = cacheTranscricao.get(arquivo);
  if (c && c.mtime === st.mtimeMs && c.tamanho === st.size) return c.r;
  let tokens = null, modelo = "";
  try {
    const ler = Math.min(st.size, 512 * 1024); // só o fim do arquivo
    const fd = fs.openSync(arquivo, "r");
    const buf = Buffer.alloc(ler);
    fs.readSync(fd, buf, 0, ler, st.size - ler);
    fs.closeSync(fd);
    const linhas = buf.toString("utf8").split("\n");
    for (let i = linhas.length - 1; i >= 0 && tokens === null; i--) {
      if (!linhas[i].includes('"usage"')) continue;
      let d;
      try { d = JSON.parse(linhas[i]); } catch { continue; }
      const u = d?.message?.usage;
      if (d.type !== "assistant" || d.isSidechain || !u) continue;
      tokens = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
      modelo = d.message.model || "";
    }
  } catch {}
  const r = tokens === null ? null : { tokens, modelo };
  cacheTranscricao.set(arquivo, { mtime: st.mtimeMs, tamanho: st.size, r });
  return r;
}

// ---------- nome da sessão ----------
// O app desktop roda sessões sem pasta em "scratch-<data>", que não diz nada. Procuramos o título
// que o Claude dá à conversa (renomeada > título automático > resumo); sem título, usamos o
// começo da primeira mensagem.
const cacheTitulo = new Map(); // caminho -> { mtime, titulo }
const PESO_TITULO = { "custom-title": 4, "ai-title": 3, title: 3, summary: 2 };

function lerTrecho(fd, inicio, tamanho) {
  const buf = Buffer.alloc(tamanho);
  fs.readSync(fd, buf, 0, tamanho, inicio);
  return buf.toString("utf8").split("\n");
}

function textoDoUsuario(d) {
  if (d.type !== "user" || d.isMeta || d.isSidechain) return "";
  const c = d.message?.content;
  const t = typeof c === "string" ? c : Array.isArray(c) ? (c.find((x) => x?.type === "text")?.text || "") : "";
  if (!t || t.startsWith("<") || t.startsWith("/")) return ""; // comandos e lembretes do sistema
  return t.replace(/\s+/g, " ").trim();
}

export function tituloDaTranscricao(arquivo) {
  let st;
  try { st = fs.statSync(arquivo); } catch { return { titulo: "", primeira: "" }; }
  const c = cacheTitulo.get(arquivo);
  if (c && c.mtime === st.mtimeMs) return c.r;
  let melhor = { peso: 0, titulo: "" };
  let primeira = "";
  try {
    const fd = fs.openSync(arquivo, "r");
    const cabeca = Math.min(st.size, 128 * 1024);
    const cauda = Math.min(st.size, 512 * 1024);
    const linhas = [...lerTrecho(fd, 0, cabeca), ...(st.size > cabeca ? lerTrecho(fd, st.size - cauda, cauda) : [])];
    fs.closeSync(fd);
    for (const l of linhas) {
      if (!l.startsWith("{")) continue;
      const titulo = l.includes("itle") || l.includes('"summary"');
      if (!titulo && primeira) continue;
      let d;
      try { d = JSON.parse(l); } catch { continue; }
      if (!primeira) primeira = textoDoUsuario(d);
      const peso = PESO_TITULO[d.type] || 0;
      const t = d.customTitle || d.aiTitle || d.title || d.summary;
      if (peso && typeof t === "string" && t.trim() && peso >= melhor.peso) melhor = { peso, titulo: t.trim() };
    }
  } catch {}
  const r = { titulo: melhor.titulo, primeira };
  cacheTitulo.set(arquivo, { mtime: st.mtimeMs, r });
  return r;
}

/** Nome para mostrar: título da conversa; a pasta só quando não é uma pasta temporária do app. */
function nomeSessao(s) {
  const pasta = nomeProjeto(s.cwd);
  const temporaria = !pasta || /^scratch/i.test(pasta);
  const t = s.transcript ? tituloDaTranscricao(s.transcript) : { titulo: "", primeira: "" };
  if (t.titulo) return t.titulo;
  if (temporaria && t.primeira) return t.primeira;
  return pasta || t.primeira;
}

/** Janela de contexto: 1M se o modelo indicar ou se já passou de 200 mil tokens. */
export function janelaContexto(tokens, modelo = "") {
  return /1m/i.test(modelo) || tokens > 200000 ? 1000000 : 200000;
}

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
      projeto: nomeSessao(s),
      esperando: sessoes.filter((x) => x.state === "notification" || x.state === "attention").length,
      app: s.app || "",
      total: sessoes.length,
      session_id: s.session_id,
    };
  }

  // Limites do plano (5 horas e semana), vindos da status line.
  const lim = lerJson(path.join(dir, "limits.json"));
  // Janela que já zerou desde a última leitura: não sabemos o valor novo (pode já ter uso de novo),
  // então fica sem número até a próxima consulta, em vez de mostrar 0%.
  const janela = (j) => {
    if (!j || typeof j.pct !== "number") return null;
    if (j.resets_at && j.resets_at <= agora) return null;
    return { pct: j.pct, resets_at: j.resets_at || null };
  };
  const limites = { cinco: janela(lim?.five_hour), semana: janela(lim?.seven_day), updated_at: lim?.updated_at || 0 };

  // Contexto: a sessão cuja status line atualizou por último (e que não foi encerrada há muito).
  const linhas = lerPasta(path.join(dir, "statusline"))
    .filter((l) => l && agora - (l.updated_at || 0) < VELHO)
    .sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
  const l = linhas[0];
  let contexto = l ? { pct: typeof l.context_pct === "number" ? l.context_pct : null, projeto: nomeProjeto(l.cwd), modelo: l.model || "", updated_at: l.updated_at } : null;

  // Sem status line recente (app desktop): usa a sessão mais recente dos hooks e a transcrição dela.
  const recente = [...sessoes].sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0))[0];
  if (recente?.transcript && (!contexto || contexto.pct === null || (recente.updated_at || 0) > (contexto.updated_at || 0) + 5000)) {
    const t = tokensDaTranscricao(recente.transcript);
    if (t !== null) {
      const modelo = recente.model || t.modelo;
      const janela = janelaContexto(t.tokens, modelo);
      contexto = { pct: (100 * t.tokens) / janela, tokens: t.tokens, janela, projeto: nomeSessao(recente), modelo, fonte: "transcricao" };
    }
  }

  return { status, limites, contexto, sessoes };
}
