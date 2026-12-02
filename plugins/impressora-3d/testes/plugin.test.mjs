// Teste de ponta a ponta: "Studio falso" (WebSocket do protocolo Ulanzi) + "impressora falsa" (SDCP: UDP 3000 e
// WebSocket 3030 em 127.0.0.1). O plugin acha a impressora pelo endereço que o Orca Slicer conhece (config falsa
// num HOME temporário), conecta e desenha a tecla.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import dgram from "node:dgram";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import { normalizar } from "../src/sdcp.js";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PACOTE = path.resolve(AQUI, "../com.ulanzi.impressora3d.ulanziPlugin");
const UUID = "com.evandrobm.ulanzi.impressora3d";
const ID = "000000000001d354";

const svgDe = (msg) => Buffer.from(msg.param.statelist[0].data.split(",")[1], "base64").toString("utf8");

function statusCC({ sub = 13, camada = 84, total = 200, feito = 3000, totalTicks = 9720, bico = 220, mesa = 60 } = {}) {
  return {
    Status: {
      CurrentStatus: [1], TempOfNozzle: bico, TempTargetNozzle: 220, TempOfHotbed: mesa, TempTargetHotbed: 60, TempOfBox: 31,
      CurrentFanSpeed: { ModelFan: 100 }, LightStatus: { SecondLight: 1 },
      PrintInfo: { Status: sub, CurrentLayer: camada, TotalLayer: total, CurrentTicks: feito, TotalTicks: totalTicks, Filename: "vaso.gcode", ErrorNumber: 0, Progress: 42 },
    },
    MainboardID: ID, TimeStamp: Math.floor(Date.now() / 1000), Topic: `sdcp/status/${ID}`,
  };
}

test("normalizar: Centauri Carbon imprimindo, aquecendo, pausada e concluída", () => {
  const s = normalizar(statusCC().Status);
  assert.equal(s.fase, "imprimindo");
  assert.equal(s.pct, 42);
  assert.equal(s.camada, 84);
  assert.equal(s.restante, 6720);
  assert.equal(normalizar(statusCC({ camada: 0, bico: 120 }).Status).fase, "aquecendo");
  assert.equal(normalizar(statusCC({ sub: 6 }).Status).fase, "pausada");
  assert.equal(normalizar({ CurrentStatus: [0], PrintInfo: { Status: 9 } }).fase, "concluida");
  assert.equal(normalizar({ CurrentStatus: [0], PrintInfo: { Status: 0 } }).fase, "livre");
  assert.equal(normalizar({}).fase, "livre");
});

test("plugin acha a impressora pelo Orca, conecta e desenha progresso e temperaturas", async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "impressora-home-"));
  const orca = path.join(home, ".config", "OrcaSlicer");
  fs.mkdirSync(path.join(orca, "user", "abc", "machine"), { recursive: true });
  fs.writeFileSync(path.join(orca, "OrcaSlicer.conf"), "# comentário\n" + JSON.stringify({ presets: { machine: "CC" } }));
  fs.writeFileSync(path.join(orca, "user", "abc", "machine", "CC.json"), JSON.stringify({ name: "CC", print_host: "http://127.0.0.1" }));

  // impressora falsa
  const udp = dgram.createSocket("udp4");
  await new Promise((ok) => udp.bind(3000, "127.0.0.1", ok));
  let perguntas = 0;
  udp.on("message", (m, r) => {
    if (m.toString() !== "M99999") return;
    perguntas++;
    udp.send(JSON.stringify({ Id: "x", Data: { Name: "Centauri Carbon", MachineName: "Centauri Carbon", BrandName: "ELEGOO", MainboardIP: "127.0.0.1", MainboardID: ID, ProtocolVersion: "V3.0.0", FirmwareVersion: "V1.1.29" } }), r.port, r.address);
  });
  const sdcp = new WebSocketServer({ port: 3030, host: "127.0.0.1", path: "/websocket" });
  const pedidos = [];
  sdcp.on("connection", (s) => s.on("message", (m) => {
    const txt = m.toString();
    if (txt === "ping") return s.send("pong");
    const j = JSON.parse(txt);
    pedidos.push(j);
    if (j.Data.Cmd === 0) s.send(JSON.stringify(statusCC()));
  }));

  // Studio falso
  const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  let proc;
  t.after(() => { proc?.kill(); for (const c of [...wss.clients, ...sdcp.clients]) c.terminate(); wss.close(); sdcp.close(); udp.close(); });
  await new Promise((ok) => wss.once("listening", ok));
  const recebidas = [];
  let sock;
  const conectado = new Promise((ok) => wss.on("connection", (s) => { sock = s; s.on("message", (m) => recebidas.push(JSON.parse(m))); ok(); }));
  proc = spawn(process.execPath, [path.join(PACOTE, "plugin/app.js"), "127.0.0.1", String(wss.address().port), "pt-BR"], {
    env: { ...process.env, HOME: home, IMPRESSORA3D_DIR: path.join(home, "diag") }, stdio: "ignore",
  });
  await conectado;
  const esperar = async (cond, ms = 8000) => {
    const fim = Date.now() + ms;
    while (Date.now() < fim) { const r = recebidas.findLast(cond); if (r) return r; await new Promise((r) => setTimeout(r, 50)); }
    throw new Error("tempo esgotado");
  };
  await esperar((m) => m.cmd === "connected" && m.uuid === UUID);
  sock.send(JSON.stringify({ cmd: "add", uuid: `${UUID}.status`, key: "2_2", actionid: "a1", param: {} }));

  const desenho = await esperar((m) => m.cmd === "state" && svgDe(m).includes("42%"));
  const svg = svgDe(desenho);
  assert.match(svg, /camada 84\/200/);
  assert.match(svg, /1h52/);
  assert.ok(perguntas >= 1, "perguntou pela impressora via UDP");
  assert.ok(pedidos.every((p) => p.Data.MainboardID === ID), "pedidos com o MainboardID da descoberta");
  assert.ok(pedidos.some((p) => p.Data.Cmd === 0));
  assert.ok(pedidos.every((p) => [0, 1, 512].includes(p.Data.Cmd)), "só pedidos de leitura");

  // toque alterna para temperaturas
  const n = recebidas.length;
  sock.send(JSON.stringify({ cmd: "run", uuid: `${UUID}.status`, key: "2_2", actionid: "a1", param: {} }));
  const temp = await esperar((m, i) => m.cmd === "state" && svgDe(m).includes("220°"));
  assert.ok(recebidas.indexOf(temp) >= n);
  assert.match(svgDe(temp), /mesa 60°/);

  // diagnóstico gravado
  await new Promise((r) => setTimeout(r, 2500));
  const diag = JSON.parse(fs.readFileSync(path.join(home, "diag", "diagnostico.json"), "utf8"));
  assert.equal(diag.conexao.ip, "127.0.0.1");
  assert.equal(diag.ultimoStatus.fase, "imprimindo");
});

test("sem impressora em lugar nenhum: a tecla pede para configurar", async (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "impressora-vazio-"));
  const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  let proc;
  t.after(() => { proc?.kill(); for (const c of wss.clients) c.terminate(); wss.close(); });
  await new Promise((ok) => wss.once("listening", ok));
  const recebidas = [];
  let sock;
  const conectado = new Promise((ok) => wss.on("connection", (s) => { sock = s; s.on("message", (m) => recebidas.push(JSON.parse(m))); ok(); }));
  proc = spawn(process.execPath, [path.join(PACOTE, "plugin/app.js"), "127.0.0.1", String(wss.address().port), "pt-BR"], {
    env: { ...process.env, HOME: home, IMPRESSORA3D_DIR: path.join(home, "diag") }, stdio: "ignore",
  });
  await conectado;
  const fim = Date.now() + 9000;
  let ok = false;
  while (Date.now() < fim && !ok) {
    if (recebidas.some((m) => m.cmd === "connected") && !recebidas.some((m) => m.cmd === "state")) {
      sock.send(JSON.stringify({ cmd: "add", uuid: `${UUID}.status`, key: "2_2", actionid: "a1", param: {} }));
      await new Promise((r) => setTimeout(r, 300));
    }
    ok = recebidas.some((m) => m.cmd === "state" && svgDe(m).includes("configurar"));
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.ok(ok, "tecla mostra configurar");
});
