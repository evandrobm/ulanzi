// Serviço principal do plugin impressora-3d (Ulanzi Studio, Node 20).
// Tecla Impressora: mostra ao vivo a impressão da impressora 3D da rede (protocolo SDCP: Elegoo Centauri Carbon,
// Saturn, Mars). Acha a impressora sozinha: endereço da configuração da tecla, depois os endereços que o Orca
// Slicer já conhece, depois procura na rede. Só lê; não manda nenhum comando que mexa na impressora.
// Toque: alterna progresso / temperaturas. Se estiver offline, procura de novo.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import UlanziApi from "./sdk/libs/ulanziApi.js";
import * as desenho from "./render.js";
import { descobrir, Impressora } from "./sdcp.js";
import { enderecosDoOrca } from "./orca.js";

const UUID = "com.evandrobm.ulanzi.impressora3d";
const ACAO = { status: `${UUID}.status` };
const TIPO = Object.fromEntries(Object.entries(ACAO).map(([k, v]) => [v, k]));

class Api extends UlanziApi {
  // A SDK oficial registra cada mensagem no console, inclusive as imagens em base64. Aqui mandamos direto.
  send(cmd, params) {
    const ws = this.websocket;
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ cmd, uuid: this.uuid, key: this.key, actionid: this.actionid, ...params }));
  }
}

const ARGS = process.argv.slice(2);
const $UD = new Api();

// ---------- diagnóstico (~/.ulanzi/impressora-3d/) ----------
const DIR = process.env.IMPRESSORA3D_DIR || path.join(os.homedir(), ".ulanzi", "impressora-3d");
const diag = { versao: "0.1.1", sistema: process.platform, procuras: [], conexao: null, ultimoBruto: null, ultimoStatus: null };
function registro(msg) {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const arq = path.join(DIR, "log.txt");
    let linhas = [];
    try { linhas = fs.readFileSync(arq, "utf8").split("\n").filter(Boolean).slice(-300); } catch {}
    linhas.push(`${new Date().toISOString()} ${msg}`);
    fs.writeFileSync(arq, linhas.join("\n") + "\n");
  } catch {}
}
let gravarDiag = null;
function salvarDiagnostico() {
  if (gravarDiag) return;
  gravarDiag = setTimeout(() => {
    gravarDiag = null;
    try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(path.join(DIR, "diagnostico.json"), JSON.stringify(diag, null, 2)); } catch {}
  }, 2000);
}

// ---------- teclas ----------
/** context -> { settings, ativo, modo, ultimaImagem } */
const teclas = new Map();
let conexao = "procurando";
let status = null;
let impressora = null;
let offlineDesde = null;

function garantir(jsn) {
  const ctx = jsn.context;
  let t = teclas.get(ctx);
  if (!t) {
    if (!TIPO[jsn.uuid]) return null;
    t = { settings: {}, ativo: true, modo: "progresso", ultimaImagem: null };
    teclas.set(ctx, t);
  }
  if (jsn.param && typeof jsn.param === "object" && Object.keys(jsn.param).length) t.settings = { ...t.settings, ...jsn.param };
  return t;
}

function desenhar(ctx, forcar = false) {
  const t = teclas.get(ctx);
  if (!t || !t.ativo) return;
  // Volta para o progresso sozinho depois de 8 s mostrando temperaturas.
  if (t.modo === "temperaturas" && Date.now() - (t.modoDesde || 0) > 8000) t.modo = "progresso";
  const svg = desenho.impressora(status, conexao, t.modo);
  if (!forcar && svg === t.ultimaImagem) return;
  t.ultimaImagem = svg;
  $UD.setBaseDataIcon(ctx, desenho.paraDataUrl(svg), "");
}
const desenharTodas = (forcar) => { for (const c of teclas.keys()) desenhar(c, forcar); };

// ---------- achar e conectar ----------
const ipDaConfiguracao = () => {
  for (const t of teclas.values()) if (t.settings.ip && String(t.settings.ip).trim()) return String(t.settings.ip).trim();
  return "";
};

let procurando = null;
async function localizar(motivo) {
  if (procurando) return procurando;
  procurando = (async () => {
    conexao = "procurando";
    desenharTodas();
    const fixo = ipDaConfiguracao();
    const doOrca = enderecosDoOrca();
    const candidatos = [...new Set([fixo, ...doOrca.map((e) => e.ip)].filter(Boolean))];
    const achadas = await descobrir({ destinos: ["255.255.255.255", ...candidatos] });
    const escolhida =
      (fixo && (achadas.find((a) => a.ip === fixo) || { ip: fixo })) ||
      achadas.find((a) => a.ip === doOrca[0]?.ip) || achadas[0] ||
      (doOrca[0] ? { ip: doOrca[0].ip } : null);
    diag.procuras = [{ quando: new Date().toISOString(), motivo, fixo, doOrca, achadas, escolhida }, ...diag.procuras].slice(0, 5);
    salvarDiagnostico();
    registro(`procura (${motivo}): orca=${doOrca.map((e) => e.ip).join(",") || "-"} rede=${achadas.map((a) => a.ip).join(",") || "-"} -> ${escolhida?.ip || "nenhuma"}`);
    // Nenhum endereço em lugar nenhum: a tecla pede para configurar (toque procura de novo).
    if (!escolhida) { conexao = "sem-impressora"; offlineDesde = Date.now(); desenharTodas(); return; }
    conectar(escolhida);
  })().finally(() => { procurando = null; });
  return procurando;
}

function conectar(alvo) {
  if (impressora && impressora.ip === alvo.ip) return;
  impressora?.parar();
  impressora = new Impressora(alvo.ip, { id: alvo.id || "" });
  diag.conexao = { ip: alvo.ip, id: alvo.id || "", nome: alvo.nome || "", modelo: alvo.modelo || "", firmware: alvo.firmware || "" };
  impressora.on("estado", (e) => {
    conexao = e;
    offlineDesde = e === "offline" ? offlineDesde || Date.now() : null;
    registro(`impressora ${alvo.ip}: ${e}`);
    desenharTodas();
  });
  impressora.on("status", (s) => {
    const mudouFase = status?.fase !== s.fase;
    status = s;
    diag.ultimoStatus = s;
    if (mudouFase) registro(`fase: ${s.fase}${s.pct != null ? ` ${s.pct}%` : ""}`);
    salvarDiagnostico();
    desenharTodas();
  });
  let brutos = 0;
  impressora.on("bruto", (j) => {
    diag.ultimoBruto = j;
    if (brutos++ < 3) registro(`recebido: ${JSON.stringify(j).slice(0, 600)}`);
    salvarDiagnostico();
  });
  impressora.iniciar();
}

// Offline por mais de 1 min (impressora desligada ou IP mudou): procura de novo, no máximo a cada 2 min.
let ultimaProcura = 0;
setInterval(() => {
  if (teclas.size === 0) return;
  if (!impressora && !procurando && Date.now() - ultimaProcura > 120000) { ultimaProcura = Date.now(); localizar("sem impressora"); }
  if ((conexao === "offline" || conexao === "sem-impressora") && offlineDesde && Date.now() - offlineDesde > 60000 && Date.now() - ultimaProcura > 120000) {
    ultimaProcura = Date.now();
    impressora?.parar();
    impressora = null;
    localizar("offline");
  }
  desenharTodas();
}, 1000);

// ---------- eventos do Studio ----------
const ultimoToque = new Map();
function tocar(jsn) {
  const ctx = jsn.context, agora = Date.now();
  if (agora - (ultimoToque.get(ctx) || 0) < 400) return; // run e keydown do mesmo toque
  ultimoToque.set(ctx, agora);
  const t = garantir(jsn);
  if (!t) return;
  if (conexao !== "conectada") {
    const semNada = conexao === "sem-impressora";
    ultimaProcura = agora;
    impressora?.parar();
    impressora = null;
    localizar("toque");
    $UD.toast(semNada ? "Nenhuma impressora achada. Escreva o IP na configuração da tecla." : "Procurando a impressora na rede...");
    return;
  }
  t.modo = t.modo === "progresso" ? "temperaturas" : "progresso";
  t.modoDesde = agora;
  desenhar(ctx, true);
}

$UD.onConnected(() => { if (teclas.size) localizar("studio"); });
$UD.onAdd((jsn) => {
  const t = garantir(jsn);
  if (!t) return;
  t.ativo = true;
  desenhar(jsn.context, true);
  if (!impressora && !procurando) { ultimaProcura = Date.now(); localizar("tecla"); }
});
$UD.onSetActive((jsn) => {
  const t = garantir(jsn);
  if (!t) return;
  t.ativo = !!jsn.active;
  if (t.ativo) desenhar(jsn.context, true);
});
$UD.onParamFromApp((jsn) => { garantir(jsn); desenhar(jsn.context, true); });
$UD.onParamFromPlugin((jsn) => mudouConfig(jsn, jsn.param));
$UD.onDidReceiveSettings((jsn) => mudouConfig(jsn, jsn.settings));
function mudouConfig(jsn, novos) {
  const t = garantir(jsn);
  if (!t) return;
  const antes = ipDaConfiguracao();
  if (novos && typeof novos === "object") t.settings = { ...t.settings, ...novos };
  if (ipDaConfiguracao() !== antes) { impressora?.parar(); impressora = null; localizar("configuração"); }
  desenhar(jsn.context, true);
}
$UD.onClear((jsn) => { for (const p of jsn.param || []) teclas.delete(p.context); });
$UD.onRun(tocar);
$UD.onKeyDown(tocar);

// Tela de configuração: pede a lista de impressoras achadas e o estado da conexão.
$UD.onSendToPlugin(async (jsn) => {
  const pedido = jsn.payload || jsn.param || {};
  if (pedido.acao !== "procurar" && pedido.acao !== "verificar") return;
  if (pedido.acao === "procurar") { impressora?.parar(); impressora = null; ultimaProcura = Date.now(); await localizar("botão"); }
  $UD.sendToPropertyInspector({
    tipo: "impressora", conexao, alvo: diag.conexao, ultima: diag.procuras[0] || null,
    fase: status?.fase || null, pasta: DIR,
  }, jsn.context);
});

// ---------- conexão com o Studio ----------
let tentativas = 0, reconexao = null;
function conectarStudio() {
  process.argv = [process.argv[0], process.argv[1], ...ARGS]; // a SDK lê o endereço do Studio dos argumentos
  $UD.connect(UUID);
}
$UD.onClose(() => {
  const ws = $UD.websocket;
  if (reconexao || (ws && (ws.readyState === 0 || ws.readyState === 1))) return;
  const espera = Math.min(30000, 1000 * 2 ** tentativas++);
  reconexao = setTimeout(() => { reconexao = null; conectarStudio(); }, espera);
});
$UD.onError(() => {});
$UD.onConnected(() => { tentativas = 0; });
registro(`plugin iniciado (${process.platform}, node ${process.version})`);
conectarStudio();
