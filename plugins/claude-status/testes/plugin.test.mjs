// Teste de ponta a ponta com um "Studio falso": um servidor WebSocket que fala o protocolo Ulanzi,
// sobe o plugin já compilado (plugin/app.js) com um HOME temporário e confere o que ele desenha.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PACOTE = path.resolve(AQUI, "../com.ulanzi.claudestatus.ulanziPlugin");
const UUID = "com.evandrobm.ulanzi.claudestatus";

function svgDe(msg) {
  const data = msg.param.statelist[0].data;
  return Buffer.from(data.split(",")[1], "base64").toString("utf8");
}

test("plugin conecta, desenha as três teclas, alterna o uso e instala a integração", async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-home-"));
  const dir = path.join(home, ".claude", "ulanzi");
  fs.mkdirSync(path.join(dir, "sessions"), { recursive: true });
  fs.mkdirSync(path.join(dir, "statusline"), { recursive: true });
  const agora = Date.now();
  fs.writeFileSync(path.join(dir, "sessions", "s1.json"), JSON.stringify({ session_id: "s1", state: "notification", cwd: "/x/ulanzi", app: "Warp", updated_at: agora }));
  fs.writeFileSync(path.join(dir, "sessions", "s2.json"), JSON.stringify({ session_id: "s2", state: "working", cwd: "/x/outro", app: "Claude", updated_at: agora }));
  fs.writeFileSync(path.join(dir, "statusline", "s2.json"), JSON.stringify({ session_id: "s2", cwd: "/x/outro", context_pct: 57, updated_at: agora }));
  fs.writeFileSync(path.join(dir, "limits.json"), JSON.stringify({ five_hour: { pct: 31, resets_at: agora + 3600e3 }, seven_day: { pct: 84, resets_at: agora + 4 * 86400e3 }, updated_at: agora }));

  const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  let proc;
  t.after(() => { proc?.kill(); for (const c of wss.clients) c.terminate(); wss.close(); });
  await new Promise((ok) => wss.once("listening", ok));
  const porta = wss.address().port;
  const recebidas = [];
  let sock;
  const conectado = new Promise((ok) => wss.on("connection", (s) => {
    sock = s;
    s.on("message", (m) => recebidas.push(JSON.parse(m)));
    ok();
  }));

  proc = spawn(process.execPath, [path.join(PACOTE, "plugin/app.js"), "127.0.0.1", String(porta), "pt-BR"], {
    env: { ...process.env, HOME: home, CLAUDE_CONFIG_DIR: "" }, stdio: "ignore",
  });

  await conectado;
  const esperar = async (cond, ms = 4000) => {
    const fim = Date.now() + ms;
    while (Date.now() < fim) { const r = recebidas.find(cond); if (r) return r; await new Promise((r) => setTimeout(r, 50)); }
    throw new Error("tempo esgotado");
  };
  await esperar((m) => m.cmd === "connected" && m.uuid === UUID);

  const enviar = (o) => sock.send(JSON.stringify(o));
  const tecla = (acao, key) => ({ uuid: `${UUID}.${acao}`, key, actionid: `id-${acao}` });
  enviar({ cmd: "add", ...tecla("status", "0_3"), param: {} });
  enviar({ cmd: "add", ...tecla("uso", "1_2"), param: {} });
  enviar({ cmd: "add", ...tecla("contexto", "2_2"), param: {} });

  const st = await esperar((m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === "id-status");
  const svgStatus = svgDe(st);
  assert.match(svgStatus, /sua vez/, "sessão esperando permissão tem prioridade");
  assert.match(svgStatus, /ulanzi/);
  assert.doesNotMatch(svgStatus, /<circle/, "só uma sessão espera você: sem contador");

  const uso = await esperar((m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === "id-uso");
  assert.match(svgDe(uso), /31%/);
  assert.match(svgDe(uso), /5h/);

  const ctx = await esperar((m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === "id-contexto");
  assert.match(svgDe(ctx), /57%/);
  assert.match(svgDe(ctx), /outro/);

  // Toque no Uso alterna para a semana e salva a escolha.
  recebidas.length = 0;
  enviar({ cmd: "keydown", ...tecla("uso", "1_2"), param: {} });
  enviar({ cmd: "run", ...tecla("uso", "1_2"), param: {} }); // mesmo toque: não pode alternar duas vezes
  const salvo = await esperar((m) => m.cmd === "setSettings");
  assert.equal(salvo.settings.janela, "semana");
  const semana = await esperar((m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === "id-uso");
  assert.match(svgDe(semana), /84%/);
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(recebidas.filter((m) => m.cmd === "setSettings").length, 1);

  // Mudança de estado aparece em até ~1 s.
  recebidas.length = 0;
  fs.writeFileSync(path.join(dir, "sessions", "s1.json"), JSON.stringify({ session_id: "s1", state: "attention", cwd: "/x/ulanzi", updated_at: Date.now() }));
  fs.writeFileSync(path.join(dir, "sessions", "s2.json"), JSON.stringify({ session_id: "s2", state: "attention", cwd: "/x/outro", updated_at: Date.now() - 1000 }));
  const pronto = await esperar((m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === "id-status" && /pronto/.test(svgDe(m)), 3000);
  assert.match(svgDe(pronto), />2</, "contador de sessões que esperam você");
  assert.match(svgDe(pronto), /ulanzi/, "empate: vale a mais recente");

  // Configuração da tecla Status: verificar e instalar a integração.
  recebidas.length = 0;
  enviar({ cmd: "sendToPlugin", ...tecla("status", "0_3"), payload: { acao: "verificar" } });
  const v = await esperar((m) => m.cmd === "sendToPropertyInspector");
  assert.equal(v.payload.instalado, false);
  recebidas.length = 0;
  enviar({ cmd: "sendToPlugin", ...tecla("status", "0_3"), payload: { acao: "instalar" } });
  const inst = await esperar((m) => m.cmd === "sendToPropertyInspector");
  assert.equal(inst.payload.mensagem, "ok", JSON.stringify(inst.payload));
  assert.equal(inst.payload.instalado, true);
  const settings = JSON.parse(fs.readFileSync(path.join(home, ".claude", "settings.json"), "utf8"));
  assert.equal(Object.keys(settings.hooks).length, 8);
  assert.match(settings.statusLine.command, /ulanzi-statusline\.mjs/);

  // Tecla removida da página: para de desenhar.
  enviar({ cmd: "clear", param: [tecla("status", "0_3")] });
  enviar({ cmd: "setactive", ...tecla("uso", "1_2"), active: false });
  await new Promise((r) => setTimeout(r, 200));
  recebidas.length = 0;
  fs.writeFileSync(path.join(dir, "sessions", "s1.json"), JSON.stringify({ session_id: "s1", state: "working", cwd: "/x/ulanzi", updated_at: Date.now() }));
  fs.writeFileSync(path.join(dir, "limits.json"), JSON.stringify({ five_hour: { pct: 50 }, seven_day: { pct: 90 }, updated_at: Date.now() }));
  await new Promise((r) => setTimeout(r, 1500));
  const ids = recebidas.filter((m) => m.cmd === "state").map((m) => m.param.statelist[0].actionid);
  assert.ok(!ids.includes("id-status") && !ids.includes("id-uso"), `não devia desenhar: ${ids}`);
});

test("hook e status line gravam o estado", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-hook-"));
  const env = { ...process.env, HOME: home, CLAUDE_CONFIG_DIR: "", TERM_PROGRAM: "Apple_Terminal" };
  const hook = path.join(PACOTE, "hooks/ulanzi-hook.mjs");
  const linha = path.join(PACOTE, "hooks/ulanzi-statusline.mjs");
  const rodar = (script, obj) => execFileSync(process.execPath, [script], { input: JSON.stringify(obj), env, encoding: "utf8" });
  const arq = path.join(home, ".claude/ulanzi/sessions/abc.json");
  const ler = () => JSON.parse(fs.readFileSync(arq, "utf8"));

  rodar(hook, { session_id: "abc", hook_event_name: "SessionStart", cwd: "/p/x" });
  assert.equal(ler().state, "idle");
  assert.equal(ler().app, "Terminal");
  rodar(hook, { session_id: "abc", hook_event_name: "UserPromptSubmit" });
  assert.equal(ler().state, "thinking");
  assert.equal(ler().cwd, "/p/x", "mantém o cwd anterior");
  rodar(hook, { session_id: "abc", hook_event_name: "Notification", notification_type: "permission_prompt" });
  assert.equal(ler().state, "notification");
  rodar(hook, { session_id: "abc", hook_event_name: "PostToolUse" });
  assert.equal(ler().state, "working");
  rodar(hook, { session_id: "abc", hook_event_name: "Stop" });
  assert.equal(ler().state, "attention");
  assert.equal(rodar(hook, "lixo"), "", "entrada inválida não quebra nem imprime");

  const saida = rodar(linha, { session_id: "abc", model: { display_name: "Opus" }, context_window: { used_percentage: 12 }, rate_limits: { five_hour: { used_percentage: 7, resets_at: 1900000000 } } });
  assert.equal(saida.trim(), "Opus · ctx 12% · 5h 7%");
  const lim = JSON.parse(fs.readFileSync(path.join(home, ".claude/ulanzi/limits.json"), "utf8"));
  assert.equal(lim.five_hour.resets_at, 1900000000000, "segundos viram milissegundos");

  rodar(hook, { session_id: "abc", hook_event_name: "SessionEnd" });
  assert.ok(!fs.existsSync(arq));
});

test("contexto vem da transcrição quando não há status line (app desktop)", async () => {
  const { ler } = await import("../src/estado.js");
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-tr-"));
  const dir = path.join(home, "ulanzi");
  fs.mkdirSync(path.join(dir, "sessions"), { recursive: true });
  const tr = path.join(home, "conversa.jsonl");
  const linha = (o) => JSON.stringify(o) + "\n";
  fs.writeFileSync(tr,
    linha({ type: "assistant", message: { usage: { input_tokens: 5, cache_read_input_tokens: 1000, cache_creation_input_tokens: 0 } } }) +
    linha({ type: "assistant", isSidechain: true, message: { usage: { input_tokens: 999999 } } }) +
    linha({ type: "assistant", message: { usage: { input_tokens: 10, cache_read_input_tokens: 79990, cache_creation_input_tokens: 20000 } } }) +
    linha({ type: "user", message: { content: "oi" } }));
  fs.writeFileSync(path.join(dir, "sessions", "d1.json"), JSON.stringify({ session_id: "d1", state: "attention", cwd: "/x/app", transcript: tr, updated_at: Date.now() }));
  let r = ler(dir);
  assert.equal(r.contexto.tokens, 100000);
  assert.equal(r.contexto.pct, 50);
  assert.equal(r.contexto.projeto, "app");
  fs.appendFileSync(tr, linha({ type: "assistant", message: { usage: { input_tokens: 300000 } } }));
  r = ler(dir);
  assert.equal(r.contexto.janela, 1000000, "acima de 200 mil tokens é janela de 1M");
  assert.equal(r.contexto.pct, 30);
});

test("uso pela conta grava limits.json no formato da status line", async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-conta-"));
  fs.mkdirSync(path.join(home, ".claude"));
  fs.writeFileSync(path.join(home, ".claude/.credentials.json"), JSON.stringify({ claudeAiOauth: { accessToken: "tok-teste" } }));
  const antes = { cfg: process.env.CLAUDE_CONFIG_DIR, fetch: globalThis.fetch };
  process.env.CLAUDE_CONFIG_DIR = path.join(home, ".claude");
  let pedido;
  globalThis.fetch = async (url, op) => { pedido = { url, op }; return new Response(JSON.stringify({
    five_hour: { utilization: 37.5, resets_at: "2099-01-01T00:00:00+00:00" }, seven_day: { utilization: 12, resets_at: null } }), { status: 200 }); };
  try {
    const { atualizarUso } = await import("../src/uso-conta.js");
    const dir = path.join(home, ".claude/ulanzi");
    assert.equal(await atualizarUso(dir), "ok");
    assert.equal(pedido.op.headers.Authorization, "Bearer tok-teste");
    const lim = JSON.parse(fs.readFileSync(path.join(dir, "limits.json"), "utf8"));
    assert.equal(lim.five_hour.pct, 37.5);
    assert.equal(lim.five_hour.resets_at, Date.parse("2099-01-01T00:00:00Z"));
    assert.equal(lim.seven_day.resets_at, null);
    globalThis.fetch = async () => new Response("", { status: 401 });
    assert.equal(await atualizarUso(dir), "login-expirado");
  } finally {
    if (antes.cfg === undefined) delete process.env.CLAUDE_CONFIG_DIR; else process.env.CLAUDE_CONFIG_DIR = antes.cfg;
    globalThis.fetch = antes.fetch;
  }
});

test("nome da sessão: título da conversa ou primeira mensagem em vez de scratch-...", async () => {
  const { ler } = await import("../src/estado.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-nome-"));
  fs.mkdirSync(path.join(dir, "sessions"));
  const tr = path.join(dir, "t.jsonl");
  const linhas = [
    { type: "user", message: { role: "user", content: "<lembrete do sistema>" } },
    { type: "user", message: { role: "user", content: "Teste   do plugin\nnovo" } },
    { type: "assistant", message: { model: "claude-x", usage: { input_tokens: 10, cache_read_input_tokens: 81990 } } },
  ];
  fs.writeFileSync(tr, linhas.map((l) => JSON.stringify(l)).join("\n") + "\n");
  const s = { session_id: "s1", state: "attention", cwd: "/x/scratch-2026-11-30", transcript: tr, updated_at: Date.now() };
  fs.writeFileSync(path.join(dir, "sessions/s1.json"), JSON.stringify(s));
  let r = ler(dir);
  assert.equal(r.status.projeto, "Teste do plugin novo");
  assert.equal(r.contexto.tokens, 82000);
  // Com título salvo na conversa, ele vence.
  fs.appendFileSync(tr, JSON.stringify({ type: "custom-title", customTitle: "Gerador de perfis" }) + "\n");
  r = ler(dir);
  assert.equal(r.status.projeto, "Gerador de perfis");
  // Pasta de verdade sem título: fica o nome da pasta.
  const tr2 = path.join(dir, "t2.jsonl");
  fs.writeFileSync(tr2, linhas.map((l) => JSON.stringify(l)).join("\n") + "\n");
  fs.writeFileSync(path.join(dir, "sessions/s1.json"), JSON.stringify({ ...s, cwd: "/x/ulanzi", transcript: tr2 }));
  assert.equal(ler(dir).status.projeto, "ulanzi");
});

test("dial escolhe o comando e a tecla Comandos mostra o escolhido", async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-dial-"));
  fs.mkdirSync(path.join(home, ".claude", "ulanzi"), { recursive: true });
  const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  let proc;
  t.after(() => { proc?.kill(); for (const c of wss.clients) c.terminate(); wss.close(); });
  await new Promise((ok) => wss.once("listening", ok));
  const recebidas = [];
  let sock;
  const conectado = new Promise((ok) => wss.on("connection", (s) => { sock = s; s.on("message", (m) => recebidas.push(JSON.parse(m))); ok(); }));
  proc = spawn(process.execPath, [path.join(PACOTE, "plugin/app.js"), "127.0.0.1", String(wss.address().port), "pt-BR"], {
    env: { ...process.env, HOME: home, CLAUDE_CONFIG_DIR: "" }, stdio: "ignore",
  });
  await conectado;
  const esperar = async (cond, ms = 4000) => {
    const fim = Date.now() + ms;
    while (Date.now() < fim) { const r = recebidas.find(cond); if (r) return r; await new Promise((r) => setTimeout(r, 50)); }
    throw new Error("tempo esgotado");
  };
  await esperar((m) => m.cmd === "connected");
  const enviar = (o) => sock.send(JSON.stringify(o));
  const tecla = { uuid: `${UUID}.comandos`, key: "0_2", actionid: "id-cmd" };
  const dial = { uuid: `${UUID}.dial`, key: "0_2", actionid: "id-dial", controller: "Encoder" };
  const daTecla = (m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === "id-cmd";

  enviar({ cmd: "add", ...tecla, param: {} });
  enviar({ cmd: "add", ...dial, param: {} });
  assert.match(svgDe(await esperar(daTecla)), />com<.*>pact</s);

  recebidas.length = 0;
  enviar({ cmd: "dialrotate", ...dial, rotateEvent: "right" });
  assert.match(svgDe(await esperar(daTecla)), />cle<.*>ar</s);

  recebidas.length = 0;
  enviar({ cmd: "dialrotate", ...dial, rotateEvent: "left" });
  enviar({ cmd: "dialrotate", ...dial, rotateEvent: "left" });
  await new Promise((r) => setTimeout(r, 300));
  const ultima = recebidas.filter(daTecla).pop();
  assert.match(svgDe(ultima), />com<.*>mit</s, "antes do primeiro volta para o último");

  // Girar apertado troca de sessão, não de comando.
  recebidas.length = 0;
  enviar({ cmd: "dialdown", ...dial });
  enviar({ cmd: "dialrotate", ...dial, rotateEvent: "hold—right" });
  enviar({ cmd: "dialup", ...dial });
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(recebidas.filter(daTecla).filter((m) => !/>com<.*>mit</s.test(svgDe(m))).length, 0);
  assert.equal(JSON.parse(fs.readFileSync(path.join(home, ".claude/ulanzi/config.json"), "utf8")).comando, 7);
});

test("Esforço e Modo ficam apagados fora da aba Code e não apertam nada", async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ulanzi-aba-"));
  fs.mkdirSync(path.join(home, ".claude", "ulanzi"), { recursive: true });
  const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  let proc;
  t.after(() => { proc?.kill(); for (const c of wss.clients) c.terminate(); wss.close(); });
  await new Promise((ok) => wss.once("listening", ok));
  const recebidas = [];
  let sock;
  const conectado = new Promise((ok) => wss.on("connection", (s) => { sock = s; s.on("message", (m) => recebidas.push(JSON.parse(m))); ok(); }));
  proc = spawn(process.execPath, [path.join(PACOTE, "plugin/app.js"), "127.0.0.1", String(wss.address().port), "pt-BR"], {
    env: { ...process.env, HOME: home, CLAUDE_CONFIG_DIR: "", CLAUDE_STATUS_ABA: "outra" }, stdio: "ignore",
  });
  await conectado;
  const esperar = async (cond, ms = 5000) => {
    const fim = Date.now() + ms;
    while (Date.now() < fim) { const r = recebidas.find(cond); if (r) return r; await new Promise((r) => setTimeout(r, 50)); }
    throw new Error("tempo esgotado");
  };
  await esperar((m) => m.cmd === "connected");
  const enviar = (o) => sock.send(JSON.stringify(o));
  const esforco = { uuid: `${UUID}.menu`, key: "0_1", actionid: "id-esf" };
  const modelo = { uuid: `${UUID}.menu`, key: "0_0", actionid: "id-mod" };
  const de = (id) => (m) => m.cmd === "state" && m.param?.statelist?.[0]?.actionid === id;
  enviar({ cmd: "add", ...esforco, param: { menu: "esforco", opcao: 0, icone: "esforco" } });
  enviar({ cmd: "add", ...modelo, param: { menu: "modelo", opcao: 1 } });
  // Primeiro desenha normal; quando o vigia diz "outra", apaga.
  await esperar((m) => de("id-esf")(m) && /só Code/.test(svgDe(m)));
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(recebidas.filter(de("id-mod")).length, 0, "sem ícone no perfil, a tecla do modelo fica com o ícone do perfil");
  recebidas.length = 0;
  enviar({ cmd: "run", ...esforco, param: {} });
  const aviso = await esperar((m) => /toast/i.test(m.cmd || ""));
  assert.match(JSON.stringify(aviso), /aba Code/);
});
