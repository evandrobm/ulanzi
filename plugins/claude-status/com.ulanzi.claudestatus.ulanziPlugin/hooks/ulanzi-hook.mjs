#!/usr/bin/env node
// Hook do Claude Code para o plugin claude-status do Ulanzi Deck.
// Recebe o evento no stdin e grava o estado da sessão em ~/.claude/ulanzi/sessions/<id>.json.
// Nunca imprime nada e sempre sai com código 0, para não atrapalhar o Claude Code.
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

async function main() {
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
