// Instala e remove a integração do plugin claude-status com o Claude Code.
// Usado pelo instalador de linha de comando (instalar.mjs) e pelo próprio plugin
// (botão "Conectar ao Claude Code" na configuração da tecla Status).
//
// O que faz:
// 1. Copia ulanzi-hook.mjs e ulanzi-statusline.mjs para ~/.claude/ulanzi/bin/.
// 2. Faz backup de ~/.claude/settings.json.
// 3. Acrescenta os hooks (sem duplicar e sem mexer nos seus) e a status line.
//    Uma status line que você já tinha continua funcionando: ela é guardada em
//    ~/.claude/ulanzi/config.json e chamada pela nossa.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const VERSAO = 1;
const MARCA_HOOK = "ulanzi-hook.mjs";
const MARCA_STATUS = "ulanzi-statusline.mjs";
const EVENTOS = ["SessionStart", "UserPromptSubmit", "PreToolUse", "PostToolUse", "Notification", "Stop", "PreCompact", "SessionEnd"];

export function caminhos() {
  const base = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
  const dir = path.join(base, "ulanzi");
  return {
    base,
    dir,
    bin: path.join(dir, "bin"),
    settings: path.join(base, "settings.json"),
    config: path.join(dir, "config.json"),
  };
}

const aspas = (p) => `"${p}"`;

function lerJson(arquivo, padrao) {
  let texto;
  try { texto = fs.readFileSync(arquivo, "utf8"); } catch { return padrao; }
  if (!texto.trim()) return padrao;
  return JSON.parse(texto); // se o arquivo estiver quebrado, deixa o erro subir e não mexe em nada
}

function gravarJson(arquivo, obj) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const tmp = `${arquivo}.ulanzi.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + "\n");
  fs.renameSync(tmp, arquivo);
}

const ehNosso = (h, marca) => typeof h?.command === "string" && h.command.includes(marca);

function tirarNossosHooks(settings) {
  if (!settings.hooks || typeof settings.hooks !== "object") return;
  for (const ev of Object.keys(settings.hooks)) {
    const grupos = Array.isArray(settings.hooks[ev]) ? settings.hooks[ev] : [];
    const limpos = grupos
      .map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !ehNosso(h, MARCA_HOOK)) }))
      .filter((g) => g.hooks.length > 0);
    if (limpos.length) settings.hooks[ev] = limpos;
    else delete settings.hooks[ev];
  }
  if (!Object.keys(settings.hooks).length) delete settings.hooks;
}

/** Situação atual da integração, para mostrar na configuração da tecla. */
export function verificar() {
  const c = caminhos();
  let settings = {};
  try { settings = lerJson(c.settings, {}); } catch { return { instalado: false, erro: "settings.json inválido" }; }
  const hooks = EVENTOS.filter((ev) => (settings.hooks?.[ev] || []).some((g) => (g.hooks || []).some((h) => ehNosso(h, MARCA_HOOK))));
  const statusline = ehNosso(settings.statusLine, MARCA_STATUS);
  let config = {};
  try { config = lerJson(c.config, {}); } catch {}
  const nodeOk = !config.node || fs.existsSync(config.node);
  return {
    instalado: hooks.length === EVENTOS.length && statusline && nodeOk,
    hooks: hooks.length,
    totalHooks: EVENTOS.length,
    statusline,
    nodeOk,
    config,
  };
}

/**
 * Instala ou atualiza a integração.
 * @param {string} origem pasta com ulanzi-hook.mjs e ulanzi-statusline.mjs
 * @param {string} node caminho do executável do Node que o Claude Code vai chamar
 */
export function instalar(origem, node = process.execPath) {
  const c = caminhos();
  const settings = lerJson(c.settings, {});
  if (typeof settings !== "object" || Array.isArray(settings)) throw new Error("settings.json não é um objeto JSON");

  fs.mkdirSync(c.bin, { recursive: true });
  for (const f of [MARCA_HOOK, MARCA_STATUS]) fs.copyFileSync(path.join(origem, f), path.join(c.bin, f));

  let backup = null;
  if (fs.existsSync(c.settings)) {
    const carimbo = new Date().toISOString().replace(/[:.]/g, "-");
    backup = `${c.settings}.antes-ulanzi-${carimbo}`;
    fs.copyFileSync(c.settings, backup);
  }

  const cmdHook = `${aspas(node)} ${aspas(path.join(c.bin, MARCA_HOOK))}`;
  const cmdStatus = `${aspas(node)} ${aspas(path.join(c.bin, MARCA_STATUS))}`;

  tirarNossosHooks(settings);
  settings.hooks = settings.hooks || {};
  for (const ev of EVENTOS) {
    settings.hooks[ev] = settings.hooks[ev] || [];
    settings.hooks[ev].push({ hooks: [{ type: "command", command: cmdHook, timeout: 10 }] });
  }

  let config = {};
  try { config = lerJson(c.config, {}); } catch {}
  if (settings.statusLine && !ehNosso(settings.statusLine, MARCA_STATUS)) config.statusline_anterior = settings.statusLine;
  settings.statusLine = { type: "command", command: cmdStatus, padding: 0 };

  config.versao = VERSAO;
  config.node = node;
  config.instalado_em = new Date().toISOString();
  gravarJson(c.config, config);
  gravarJson(c.settings, settings);
  return { backup, settings: c.settings, node };
}

/** Remove hooks e status line nossos e devolve a status line que você tinha antes. */
export function remover() {
  const c = caminhos();
  const settings = lerJson(c.settings, {});
  let backup = null;
  if (fs.existsSync(c.settings)) {
    const carimbo = new Date().toISOString().replace(/[:.]/g, "-");
    backup = `${c.settings}.antes-remover-ulanzi-${carimbo}`;
    fs.copyFileSync(c.settings, backup);
  }
  tirarNossosHooks(settings);
  let config = {};
  try { config = lerJson(c.config, {}); } catch {}
  if (ehNosso(settings.statusLine, MARCA_STATUS)) {
    if (config.statusline_anterior) settings.statusLine = config.statusline_anterior;
    else delete settings.statusLine;
  }
  gravarJson(c.settings, settings);
  fs.rmSync(c.bin, { recursive: true, force: true });
  fs.rmSync(c.config, { force: true });
  return { backup, settings: c.settings };
}
