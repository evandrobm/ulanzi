#!/usr/bin/env node
// Hook do Claude Code para o plugin claude-status do Ulanzi Deck.
// Recebe o evento no stdin e grava o estado da sessão em ~/.claude/ulanzi/sessions/<id>.json.
// Nunca imprime nada e sempre sai com código 0, para não atrapalhar o Claude Code.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
const DIR = path.join(BASE, "ulanzi");

function lerStdin() {
  return new Promise((ok) => {
    let dados = "";
    const fim = setTimeout(() => ok(dados), 2000);
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => (dados += c));
    process.stdin.on("end", () => { clearTimeout(fim); ok(dados); });
    process.stdin.on("error", () => { clearTimeout(fim); ok(dados); });
  });
}

function gravar(arquivo, obj) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const tmp = `${arquivo}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, arquivo);
}

// De onde a sessão está rodando, para o plugin saber qual app trazer para a frente.
function appDaSessao() {
  const t = process.env.TERM_PROGRAM || "";
  if (t === "WarpTerminal") return "Warp";
  if (t === "Apple_Terminal") return "Terminal";
  if (t === "iTerm.app") return "iTerm";
  if (t === "vscode") return "Visual Studio Code";
  if (t) return t;
  return "Claude";
}

// Mesmos nomes de estado do monitor de agentes nativo do Ulanzi Studio.
function estadoDoEvento(e) {
  switch (e.hook_event_name) {
    case "SessionStart": return "idle";
    case "UserPromptSubmit": return "thinking";
    case "PreToolUse":
    case "PostToolUse": return "working";
    case "PreCompact": return "sweeping";
    case "Stop": return "attention";
    case "Notification": {
      const tipo = e.notification_type || "";
      if (tipo === "permission_prompt" || tipo === "elicitation_dialog") return "notification";
      if (tipo === "idle_prompt") return "attention";
      if (!tipo && /permission|permiss/i.test(e.message || "")) return "notification";
      return null;
    }
    default: return null;
  }
}

// ---------- uso do plano pelo login da própria sessão ----------
// O app desktop passa o login para o Claude Code por variável de ambiente, e o hook herda.
// Quando existe, um processo separado consulta o uso na Anthropic (no máximo a cada 3 min)
// e grava limits.json. O token fica só na memória: não é gravado em lugar nenhum.
const INTERVALO_USO = 3 * 60 * 1000;
const VERSAO = "0.1.5";
const tokenDoAmbiente = () => process.env.CLAUDE_CODE_OAUTH_TOKEN || "";
// O app desktop não passa o token: ele põe um intermediário local em ANTHROPIC_BASE_URL que
// acrescenta o login em cada pedido. Tentamos a consulta de uso por ele, sem token nosso.
function intermediarioLocal() {
  try {
    const u = new URL(process.env.ANTHROPIC_BASE_URL || "");
    return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname) ? u.origin + u.pathname.replace(/\/$/, "") : "";
  } catch { return ""; }
}

/** Tipo do endereço em ANTHROPIC_BASE_URL, sem o endereço em si (para o diagnóstico). */
function tipoDoEndereco() {
  const v = process.env.ANTHROPIC_BASE_URL;
  if (!v) return "vazio";
  try {
    const u = new URL(v);
    if (intermediarioLocal()) return `local (${u.protocol})`;
    if (/(^|\.)anthropic\.com$/.test(u.hostname)) return `anthropic (${u.hostname})`;
    if (/(^|\.)claude\.ai$/.test(u.hostname)) return `claude.ai (${u.hostname})`;
    return `outro (${u.protocol})`;
  } catch { return "não é URL"; }
}

/** Devolve o motivo de não consultar, ou "" se vai consultar. */
function talvezConsultarUso() {
  if (!tokenDoAmbiente() && !intermediarioLocal()) return "sem token nem intermediário local";
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(DIR, "config.json"), "utf8")); } catch {}
  if (cfg.uso_pela_conta === false) return "desligado na tecla Status";
  const marca = path.join(DIR, "uso-hook.json");
  try { if (Date.now() - JSON.parse(fs.readFileSync(marca, "utf8")).em < INTERVALO_USO) return "consultou há menos de 3 min"; } catch {}
  gravar(marca, { em: Date.now() });
  try {
    spawn(process.execPath, [process.argv[1], "--uso"], { detached: true, stdio: "ignore", windowsHide: true, env: process.env }).unref();
  } catch (e) { return `falhou ao iniciar: ${e.code || e.message}`; }
  return "";
}

const janela = (j) => {
  if (!j || typeof j.utilization !== "number") return null;
  const t = j.resets_at ? Date.parse(j.resets_at) : NaN;
  return { pct: j.utilization, resets_at: isNaN(t) ? null : t };
};

async function consultarUso() {
  const token = tokenDoAmbiente();
  const via = token ? "token" : "intermediario";
  const url = token ? "https://api.anthropic.com/api/oauth/usage" : `${intermediarioLocal()}/api/oauth/usage`;
  const headers = { "anthropic-beta": "oauth-2025-04-20" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const marca = path.join(DIR, "uso-hook.json");
  let r;
  try { r = await fetch(url, { headers, signal: AbortSignal.timeout(10000) }); }
  catch (e) { gravar(marca, { em: Date.now(), via, resultado: `falhou: ${e.cause?.code || e.name}` }); return; }
  if (!r.ok) { gravar(marca, { em: Date.now(), via, resultado: `http-${r.status}` }); return; }
  const j = await r.json().catch(() => null);
  if (!j || (!j.five_hour && !j.seven_day)) { gravar(marca, { em: Date.now(), via, resultado: "formato", campos: j ? Object.keys(j) : [] }); return; }
  gravar(path.join(DIR, "limits.json"), { five_hour: janela(j.five_hour), seven_day: janela(j.seven_day), updated_at: Date.now(), fonte: "sessao" });
  gravar(marca, { em: Date.now(), via, resultado: "ok" });
}

// Para diagnóstico: só NOMES (variáveis do Claude que a sessão recebeu e tipos de registro da conversa),
// nunca valores nem texto da conversa.
function tiposDaTranscricao(arquivo) {
  const tipos = {};
  try {
    const st = fs.statSync(arquivo);
    const ler = Math.min(st.size, 2 * 1024 * 1024);
    const fd = fs.openSync(arquivo, "r");
    const buf = Buffer.alloc(ler);
    fs.readSync(fd, buf, 0, ler, st.size - ler);
    fs.closeSync(fd);
    for (const l of buf.toString("utf8").split("\n")) {
      let d; try { d = JSON.parse(l); } catch { continue; }
      const k = String(d.type || "?");
      tipos[k] = tipos[k] || Object.keys(d).filter((c) => !/^(message|content|uuid|parentUuid|timestamp)$/.test(c)).sort();
    }
  } catch {}
  return tipos;
}

function gravarDiagnostico(e, uso) {
  const nomes = Object.keys(process.env).filter((n) => /^(CLAUDE|ANTHROPIC)/.test(n)).sort();
  const extra = e.transcript_path ? { tipos_na_conversa: tiposDaTranscricao(e.transcript_path) } : {};
  const credenciais = fs.existsSync(path.join(BASE, ".credentials.json"));
  try {
    gravar(path.join(DIR, "diagnostico.json"), {
      versao_hook: VERSAO, em: Date.now(), plataforma: process.platform, evento: e.hook_event_name,
      uso: { endereco: tipoDoEndereco(), tem_token: !!tokenDoAmbiente(), tem_credentials_json: credenciais, consulta: uso || "iniciada" },
      variaveis: nomes, campos_do_evento: Object.keys(e).sort(), ...extra,
    });
  } catch {}
}

async function main() {
  if (process.argv.includes("--uso")) return consultarUso();
  const bruto = await lerStdin();
  let e;
  try { e = JSON.parse(bruto); } catch { return; }
  const id = String(e.session_id || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!id) return;
  const arqSessao = path.join(DIR, "sessions", `${id}.json`);

  if (e.hook_event_name === "SessionEnd") {
    for (const f of [arqSessao, path.join(DIR, "statusline", `${id}.json`)]) {
      try { fs.unlinkSync(f); } catch {}
    }
    return;
  }

  const evUso = e.hook_event_name === "UserPromptSubmit" || e.hook_event_name === "Stop" || e.hook_event_name === "SessionStart";
  const uso = evUso ? talvezConsultarUso() : "evento sem consulta";
  if (e.hook_event_name === "SessionStart" || e.hook_event_name === "Stop") gravarDiagnostico(e, uso);

  const estado = estadoDoEvento(e);
  if (!estado) return;
  let anterior = {};
  try { anterior = JSON.parse(fs.readFileSync(arqSessao, "utf8")); } catch {}
  gravar(arqSessao, {
    session_id: id,
    state: estado,
    event: e.hook_event_name,
    tool: e.tool_name || undefined,
    cwd: e.cwd || anterior.cwd || "",
    transcript: e.transcript_path || anterior.transcript || "",
    model: (typeof e.model === "string" ? e.model : e.model?.id) || anterior.model || "",
    app: anterior.app || appDaSessao(),
    entrypoint: process.env.CLAUDE_CODE_ENTRYPOINT || anterior.entrypoint || "",
    started_at: anterior.started_at || Date.now(),
    updated_at: Date.now(),
  });
}

main().catch(() => {}).finally(() => process.exit(0));
