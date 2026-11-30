#!/usr/bin/env node
// Status line do Claude Code para o plugin claude-status do Ulanzi Deck.
// Grava uso do contexto e limites do plano em ~/.claude/ulanzi/ e imprime a linha de status.
// Se você já tinha uma status line, ela continua sendo usada: o instalador guarda o comando
// em ~/.claude/ulanzi/config.json e este script repassa a entrada para ele.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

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

const num = (v) => (typeof v === "number" && isFinite(v) ? v : null);

// resets_at pode vir em segundos (epoch) ou como texto ISO. Guardamos em milissegundos.
function emMs(v) {
  if (typeof v === "number") return v < 1e12 ? v * 1000 : v;
  if (typeof v === "string") { const t = Date.parse(v); return isNaN(t) ? null : t; }
  return null;
}

function janela(j) {
  if (!j || typeof j !== "object") return null;
  const pct = num(j.used_percentage ?? j.utilization);
  if (pct === null) return null;
  return { pct, resets_at: emMs(j.resets_at) };
}

function linhaPadrao(e, ctx, limites) {
  const partes = [];
  if (e.model?.display_name) partes.push(e.model.display_name);
  if (ctx !== null) partes.push(`ctx ${Math.round(ctx)}%`);
  if (limites?.five_hour) partes.push(`5h ${Math.round(limites.five_hour.pct)}%`);
  return partes.join(" · ");
}

async function main() {
  const bruto = await lerStdin();
  let e = {};
  try { e = JSON.parse(bruto); } catch {}
  const id = String(e.session_id || "").replace(/[^A-Za-z0-9_-]/g, "");
  const ctx = num(e.context_window?.used_percentage);
  let limites = null;

  try {
    if (id) {
      gravar(path.join(DIR, "statusline", `${id}.json`), {
        session_id: id,
        cwd: e.workspace?.current_dir || e.cwd || "",
        model: e.model?.display_name || "",
        context_pct: ctx,
        cost_usd: num(e.cost?.total_cost_usd),
        updated_at: Date.now(),
      });
    }
    const rl = e.rate_limits;
    if (rl && typeof rl === "object") {
      const five = janela(rl.five_hour), seven = janela(rl.seven_day);
      if (five || seven) {
        limites = { five_hour: five, seven_day: seven, updated_at: Date.now() };
        gravar(path.join(DIR, "limits.json"), limites);
      }
    }
  } catch {}

  let anterior = null;
  try { anterior = JSON.parse(fs.readFileSync(path.join(DIR, "config.json"), "utf8")).statusline_anterior; } catch {}
  if (anterior?.command) {
    const r = spawnSync(anterior.command, { input: bruto, shell: true, encoding: "utf8", timeout: 5000 });
    process.stdout.write(r.stdout || "");
    return;
  }
  process.stdout.write(linhaPadrao(e, ctx, limites) + "\n");
}

// Sem process.exit: no macOS o stdout em pipe é assíncrono e a linha poderia se perder.
main().catch(() => {}).finally(() => { process.exitCode = 0; process.stdin.destroy(); });
