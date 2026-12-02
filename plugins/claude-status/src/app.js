// Serviço principal do plugin claude-status (Ulanzi Studio, Node 20).
// Lê o estado gravado pelos hooks e pela status line do Claude Code e desenha três teclas:
//   Status   - o Claude está trabalhando, esperando você, pronto...; toque traz o app para a frente
//   Uso      - limite de 5 horas ou da semana; toque alterna
//   Contexto - anel de contexto da sessão ativa; toque digita /compact
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import UlanziApi from "./sdk/libs/ulanziApi.js";
import * as desenho from "./render.js";
import { ler } from "./estado.js";
import { ativarApp, digitarComando, trocarSessao, escolherNoMenu, navegarNoMenu, MENUS, vigiarAba } from "./sistema.js";
import { COMANDOS, normalizar, giro } from "./comandos.js";
import { atualizarUso, iniciarUsoConta, ultimoResultado } from "./uso-conta.js";
import { caminhos, instalar, remover, verificar } from "../com.ulanzi.claudestatus.ulanziPlugin/hooks/integracao.mjs";

const UUID = "com.evandrobm.ulanzi.claudestatus";
const ACAO = {
  status: `${UUID}.status`, uso: `${UUID}.uso`, contexto: `${UUID}.contexto`,
  comandos: `${UUID}.comandos`, dial: `${UUID}.dial`, menu: `${UUID}.menu`,
};
const TIPO = Object.fromEntries(Object.entries(ACAO).map(([k, v]) => [v, k]));

// Raiz do pacote .ulanziPlugin (este arquivo roda como plugin/app.js depois do build).
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PASTA_HOOKS = path.join(RAIZ, "hooks");

// A SDK oficial registra cada mensagem enviada no console, inclusive as imagens em base64.
// Aqui mandamos direto, sem esse log.
class Api extends UlanziApi {
  send(cmd, params) {
    const ws = this.websocket;
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ cmd, uuid: this.uuid, key: this.key, actionid: this.actionid, ...params }));
  }
}

const ARGS = process.argv.slice(2); // a SDK consome process.argv no connect; guardamos para reconectar
const $UD = new Api();

/** context -> { tipo, settings, ativo, ultimaImagem } */
const teclas = new Map();
let estado = null;
let quadro = 0;
let integracao = { instalado: false };

function log(msg) {
  try { $UD.logMessage(String(msg), "info"); } catch {}
}

// ---------- desenho ----------

// Texto curto na tecla Uso quando não há número, para saber o que fazer.
const MOTIVO_USO = { "sem-login": "sem login", "login-expirado": "login vencido", "sem-rede": "sem internet", "http-429": "aguardando" };
// "ok" se algum caminho (plugin ou hook da sessão) gravou o uso há pouco; senão, o motivo da última falha do plugin.
function resultadoUso() {
  const lim = (estado || ler(caminhos().dir)).limites;
  if (lim.updated_at && Date.now() - lim.updated_at < 10 * 60 * 1000) return "ok";
  return ultimoResultado();
}
function motivoSemUso() {
  if (!usoPelaConta()) return "sem dados";
  let r = resultadoUso();
  // Sem login no computador: vale o que a sessão do app desktop conseguiu (uso-hook.json).
  if (r === "sem-login") {
    try {
      const h = JSON.parse(fs.readFileSync(path.join(caminhos().dir, "uso-hook.json"), "utf8"));
      if (h.resultado && h.resultado !== "ok") return /^http-4/.test(h.resultado) ? "sem acesso" : "falhou";
    } catch {}
  }
  if (r === null) return "buscando";
  return MOTIVO_USO[r] || (r === "ok" ? "sem dados" : "erro");
}

function svgDa(t) {
  const dados = estado || ler(caminhos().dir);
  if (t.tipo === "status") {
    if (!integracao.instalado && dados.sessoes.length === 0) return desenho.status("configurar");
    const s = dados.status;
    const anima = s.visual === "trabalhando" || s.visual === "esperando";
    return desenho.status(s.visual, { projeto: s.projeto, esperando: s.esperando, quadro: anima ? quadro : 0 });
  }
  if (t.tipo === "uso") {
    const semana = t.settings.janela === "semana";
    const j = semana ? dados.limites.semana : dados.limites.cinco;
    return desenho.uso(semana ? "semana" : "5h", j ? j.pct : null, j?.zerou ? "zerou" : desenho.tempoAte(j?.resets_at), j ? "" : motivoSemUso());
  }
  if (t.tipo === "comandos") {
    const c = COMANDOS[indiceComando()];
    return desenho.comando(c.partes, indiceComando(), COMANDOS.length, Date.now() < destaqueAte);
  }
  if (t.tipo === "menu") return desenhoMenu(t);
  if (t.tipo === "contexto") {
    const c = dados.contexto;
    const svg = desenho.contexto(c ? c.pct : null, c?.projeto || "contexto", c?.tokens || null);
    return aba === "outra" ? desenho.apagada(svg, "só Code") : svg; // contexto é da sessão da aba Code
  }
  return null;
}

// Teclas "Opção de menu": o plugin desenha o número da opção; o nome fica no título da tecla no Studio
// (o desenho não mexe no título). Esforço e Modo só existem na aba Code; fora dela a tecla fica apagada.
let aba = null; // "code" | "outra" | null (não sabemos)
const foraDoCode = (t) => !!MENUS[t.settings.menu]?.soCode && aba === "outra";
function desenhoMenu(t) {
  const n = Number(t.settings.opcao);
  const nav = t.settings.navegar;
  let svg = null;
  if (nav) svg = desenho.navMenu(t.settings.menu, nav);
  else if (Number.isInteger(n) && n >= 1) svg = desenho.opcaoMenu(t.settings.menu, n);
  else if (n === 0 && MENUS[t.settings.menu]?.soCode) svg = desenho.navMenu(t.settings.menu, "abrir");
  if (!svg) return null;
  return foraDoCode(t) ? desenho.apagada(svg, "só Code") : svg;
}

function desenhar(context, forcar = false) {
  const t = teclas.get(context);
  if (!t || !t.ativo) return;
  const svg = svgDa(t);
  if (!svg || (!forcar && svg === t.ultimaImagem)) return; // só manda quando muda
  t.ultimaImagem = svg;
  $UD.setBaseDataIcon(context, desenho.paraDataUrl(svg), "");
}

function desenharTodas(forcar = false) {
  for (const ctx of teclas.keys()) desenhar(ctx, forcar);
}

// ---------- ciclo de leitura ----------

function atualizar() {
  try { estado = ler(caminhos().dir); } catch (e) { log(`leitura falhou: ${e.message}`); }
  quadro = (quadro + 1) % 2;
  desenharTodas();
}

function conferirIntegracao() {
  try {
    integracao = verificar();
    // Se o Studio foi atualizado e o Node que os hooks usavam sumiu, reinstala com o Node atual.
    if (!integracao.nodeOk && integracao.hooks > 0) {
      instalar(PASTA_HOOKS);
      integracao = verificar();
      log("integração reinstalada com o Node atual do Studio");
    }
    // Plugin atualizado: troca os scripts copiados por versões novas, sem mexer no settings.json.
    if (integracao.hooks > 0) atualizarScripts();
  } catch (e) {
    integracao = { instalado: false, erro: e.message };
  }
}

function atualizarScripts() {
  for (const f of ["ulanzi-hook.mjs", "ulanzi-statusline.mjs"]) {
    const novo = path.join(PASTA_HOOKS, f), atual = path.join(caminhos().bin, f);
    try {
      if (fs.readFileSync(novo, "utf8") !== fs.readFileSync(atual, "utf8")) {
        fs.copyFileSync(novo, atual);
        log(`${f} atualizado`);
      }
    } catch {}
  }
}

// ---------- toques ----------

const ultimoToque = new Map();

async function tocar(jsn) {
  const ctx = jsn.context;
  // O Studio pode mandar "run" e "keydown" para o mesmo toque. Vale só o primeiro.
  const agora = Date.now();
  if (agora - (ultimoToque.get(ctx) || 0) < 400) return;
  ultimoToque.set(ctx, agora);

  const t = garantir(jsn);
  if (!t) return;

  if (t.tipo === "status") {
    if (!integracao.instalado && (!estado || estado.sessoes.length === 0)) {
      $UD.toast("Conecte ao Claude Code na configuração da tecla Status.");
      return;
    }
    if (t.settings.app === "nenhum") return;
    const escolhido = t.settings.app && t.settings.app !== "auto" ? t.settings.app : estado?.status.app || "Claude";
    const ok = await ativarApp(escolhido);
    if (!ok) { $UD.showAlert(ctx); $UD.toast(`Não achei a janela do ${escolhido}.`); }
    return;
  }

  if (t.tipo === "uso") {
    t.settings.janela = t.settings.janela === "semana" ? "5h" : "semana";
    $UD.setSettings(t.settings, ctx);
    desenhar(ctx, true);
    return;
  }

  if (t.tipo === "comandos") return executarComando(ctx);

  // Opção de menu (modelo, esforço, modo): abre o menu e aperta o número. Configurado pelo perfil.
  if (t.tipo === "menu") {
    if (foraDoCode(t)) { $UD.toast("Esta tecla só funciona na aba Code do app Claude."); return; }
    const menu = t.settings.menu;
    if (abrindo.has(menu)) await abrindo.get(menu); // a pasta ainda está abrindo o menu
    const jaAberto = menuAberto.has(menu);
    // A escolha fecha o menu: tira a marca antes de esperar, porque a pasta pode voltar sozinha
    // (e mandaria Esc) enquanto as teclas ainda estão sendo enviadas.
    if (!t.settings.navegar || t.settings.navegar === "escolher") menuAberto.delete(menu);
    // Subir/descer no esforço: seta + Enter num toque só (a pasta volta sozinha depois).
    const um = t.settings.navegar === "subir" || t.settings.navegar === "descer";
    if (um) menuAberto.delete(menu);
    const r = t.settings.navegar
      ? await navegarNoMenu(t.settings.navegar, { escolher: um, abrirAntes: jaAberto ? null : menu })
      : await escolherNoMenu(menu, t.settings.opcao, { jaAberto: jaAberto && Number(t.settings.opcao) > 0 });
    registro(`toque ${menu} ${t.settings.navegar || t.settings.opcao} jaAberto=${jaAberto} -> ${r}`);
    if (r === "outro-app") $UD.toast("Deixe o Claude em primeiro plano.");
    else if (r === "invalido") $UD.toast("Configure o menu e o número da opção desta tecla.");
    else if (r === "sem-suporte") $UD.toast("Ainda não funciona neste sistema.");
    else if (r === "erro") { $UD.showAlert(ctx); $UD.toast("Não consegui apertar as teclas."); }
    return;
  }

  if (t.tipo === "contexto") {
    const r = await digitarComando(t.settings.comando || "/compact");
    if (r === "outro-app") $UD.toast("Deixe o Claude em primeiro plano para compactar.");
    else if (r === "sem-suporte") $UD.toast("Compactar pela tecla ainda não funciona neste sistema.");
    else if (r === "erro") {
      $UD.showAlert(ctx);
      $UD.toast(process.platform === "darwin"
        ? "Não consegui digitar. Dê ao Ulanzi Studio acesso em Privacidade e Segurança > Acessibilidade."
        : "Não consegui digitar o comando.");
    }
  }
}

// ---------- seletor de comandos (dial do D100H + tecla Comandos do D200H) ----------

let destaqueAte = 0;
const indiceComando = () => normalizar(Number(lerConfig().comando) || 0);

function escolherComando(passo) {
  gravarConfig({ comando: normalizar(indiceComando() + passo) });
  for (const [ctx, t] of teclas) if (t.tipo === "comandos") desenhar(ctx);
}

async function executarComando(ctx) {
  const c = COMANDOS[indiceComando()];
  destaqueAte = Date.now() + 500;
  desenharTodas();
  setTimeout(() => desenharTodas(), 600);
  const r = await digitarComando(c.texto);
  if (r === "outro-app") $UD.toast("Deixe o Claude em primeiro plano para rodar o comando.");
  else if (r === "sem-suporte") $UD.toast("Rodar comandos pela tecla ainda não funciona neste sistema.");
  else if (r === "erro") { if (ctx) $UD.showAlert(ctx); $UD.toast("Não consegui digitar o comando."); }
}

// Dial: girar escolhe; apertar e soltar sem girar roda; girar apertado troca de sessão no Claude.
const dialApertado = new Map(); // context -> girou enquanto apertado?

$UD.on("dialrotate", (jsn) => {
  const t = garantir(jsn);
  if (!t || t.tipo !== "dial") return;
  const g = giro(jsn);
  if (!g) return;
  if (g.apertado) {
    if (dialApertado.has(jsn.context)) dialApertado.set(jsn.context, true);
    trocarSessao(g.passo);
  } else {
    escolherComando(g.passo);
  }
});
$UD.on("dialdown", (jsn) => {
  const t = garantir(jsn);
  if (t?.tipo === "dial") dialApertado.set(jsn.context, false);
});
$UD.on("dialup", (jsn) => {
  const t = garantir(jsn);
  if (t?.tipo !== "dial") return;
  const girou = dialApertado.get(jsn.context);
  dialApertado.delete(jsn.context);
  if (!girou) executarComando(null);
});

// ---------- pasta que abre o menu ----------
// Teclas com "abrePasta": quando a pasta aparece no aparelho (o Studio manda add/setactive das teclas
// dela), o plugin abre o menu do app sozinho; as teclas de número então só apertam o número.
// Se a pasta fecha sem escolha (Voltar), o plugin manda Esc para fechar o menu.
const menuAberto = new Map();   // menu -> hora em que a pasta abriu o menu
const abrindo = new Map();      // menu -> promessa da abertura em andamento
const ultimaAbertura = new Map(); // menu -> hora (evita abrir de novo com as várias teclas da pasta)
let pastaAtual = null;          // { menu, desde, contextos } enquanto uma dessas pastas está na tela
let conectadoEm = Date.now();
$UD.onConnected(() => { conectadoEm = Date.now(); });

// Registro simples para diagnóstico (~/.claude/ulanzi/plugin-log.txt): só eventos e resultados.
function registro(msg) {
  try {
    const arq = path.join(caminhos().dir, "plugin-log.txt");
    let linhas = [];
    try { linhas = fs.readFileSync(arq, "utf8").split("\n").filter(Boolean).slice(-300); } catch {}
    linhas.push(`${new Date().toISOString()} ${msg}`);
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    fs.writeFileSync(arq, linhas.join("\n") + "\n");
  } catch {}
}

// Qualquer tecla do plugin que aparece: se for de outra página, a pasta foi fechada.
function teclaApareceu(ctx, t, evento) {
  registro(`${evento} ${t.tipo}${t.settings.menu ? " " + t.settings.menu : ""} ${ctx.split("___")[1] || ""}`);
  if (pastaAtual && Date.now() - pastaAtual.desde > 800 && !pastaAtual.contextos.has(ctx)) saiuDaPasta();
  if (pastaAtual && Date.now() - pastaAtual.desde <= 800) pastaAtual.contextos.add(ctx);
  if (t.tipo === "menu" && t.settings.abrePasta) pastaApareceu(ctx, t);
}

function pastaApareceu(ctx, t) {
  const menu = t.settings.menu, agora = Date.now();
  if (agora - conectadoEm < 3000) return; // Studio abrindo: não é a pessoa entrando na pasta
  if (agora - (ultimaAbertura.get(menu) || 0) < 1500) return;
  ultimaAbertura.set(menu, agora);
  pastaAtual = { menu, desde: agora, contextos: new Set([ctx]) };
  if (foraDoCode(t)) return;
  const p = escolherNoMenu(menu, 0).then((r) => {
    registro(`abrir menu ${menu} -> ${r}`);
    if (r === "ok" && pastaAtual?.menu === menu) menuAberto.set(menu, agora);
  }).finally(() => abrindo.delete(menu));
  abrindo.set(menu, p);
}

function saiuDaPasta() {
  const menu = pastaAtual.menu;
  pastaAtual = null;
  registro(`saiu da pasta ${menu} menuAberto=${menuAberto.has(menu)}`);
  if (!menuAberto.has(menu)) return;
  menuAberto.delete(menu);
  navegarNoMenu("fechar").then((r) => registro(`fechar menu -> ${r}`));
}

function pastaSumiu(ctx, t) {
  registro(`setactive=false ${t.tipo}${t.settings.menu ? " " + t.settings.menu : ""}`);
  if (pastaAtual && pastaAtual.contextos.has(ctx) && t.tipo === "menu" && t.settings.abrePasta) saiuDaPasta();
}

// ---------- instâncias ----------

function garantir(jsn) {
  const ctx = jsn.context;
  let t = teclas.get(ctx);
  if (!t) {
    const tipo = TIPO[jsn.uuid];
    if (!tipo) return null;
    t = { tipo, settings: {}, ativo: true, ultimaImagem: null };
    teclas.set(ctx, t);
  }
  if (jsn.param && typeof jsn.param === "object" && Object.keys(jsn.param).length) t.settings = { ...t.settings, ...jsn.param };
  return t;
}

$UD.onConnected(() => {
  conferirIntegracao();
  atualizar();
});

$UD.onAdd((jsn) => {
  const t = garantir(jsn);
  if (!t) return;
  t.ativo = true;
  desenhar(jsn.context, true);
  teclaApareceu(jsn.context, t, "add");
});

$UD.onParamFromApp((jsn) => { garantir(jsn); desenhar(jsn.context, true); });
$UD.onParamFromPlugin((jsn) => { garantir(jsn); desenhar(jsn.context, true); });
$UD.onDidReceiveSettings((jsn) => {
  const t = garantir(jsn);
  if (t && jsn.settings && typeof jsn.settings === "object") t.settings = { ...t.settings, ...jsn.settings };
  desenhar(jsn.context, true);
});

$UD.onSetActive((jsn) => {
  const t = garantir(jsn);
  if (!t) return;
  t.ativo = !!jsn.active;
  if (t.ativo) { desenhar(jsn.context, true); teclaApareceu(jsn.context, t, "setactive"); }
  else pastaSumiu(jsn.context, t);
});

$UD.onClear((jsn) => {
  for (const p of jsn.param || []) teclas.delete(p.context);
});

$UD.onRun(tocar);
$UD.onKeyDown(tocar);

// Mensagens da tela de configuração da tecla Status.
$UD.onSendToPlugin((jsn) => {
  const pedido = jsn.payload || jsn.param || {};
  const ctx = jsn.context;
  const responder = (extra = {}) => $UD.sendToPropertyInspector({ tipo: "integracao", ...verificarSeguro(), ...extra }, ctx);
  if (pedido.acao === "verificar") return responder({ uso_pela_conta: usoPelaConta(), uso_resultado: usoPelaConta() ? resultadoUso() : null });
  if (pedido.acao === "uso-conta") {
    gravarConfig({ uso_pela_conta: !!pedido.ligado });
    if (!pedido.ligado) return responder({ uso_pela_conta: false });
    atualizarUso(caminhos().dir)
      .then(() => { atualizar(); responder({ uso_pela_conta: true, uso_resultado: resultadoUso() }); })
      .catch((e) => responder({ uso_pela_conta: true, uso_resultado: e.message }));
    return;
  }
  if (pedido.acao === "remover") {
    try {
      const r = remover();
      conferirIntegracao();
      desenharTodas(true);
      responder({ mensagem: "removido", backup: r.backup });
    } catch (e) {
      responder({ mensagem: "erro", erro: e.message });
    }
    return;
  }
  if (pedido.acao === "instalar") {
    try {
      const r = instalar(PASTA_HOOKS);
      conferirIntegracao();
      atualizar();
      responder({ mensagem: "ok", backup: r.backup });
      log(`integração instalada; backup: ${r.backup}`);
    } catch (e) {
      responder({ mensagem: "erro", erro: e.message });
    }
  }
});

// Opção "uso pela conta" (para o app desktop, que não roda a status line). Fica no config.json da integração.
function lerConfig() {
  try { return JSON.parse(fs.readFileSync(caminhos().config, "utf8")); } catch { return {}; }
}
function gravarConfig(mudancas) {
  const c = { ...lerConfig(), ...mudancas };
  fs.mkdirSync(path.dirname(caminhos().config), { recursive: true });
  fs.writeFileSync(caminhos().config, JSON.stringify(c, null, 2) + "\n");
}
// Ligado por padrão (escolha do Evandro em 01/12/2026); dá para desligar na tecla Status.
const usoPelaConta = () => lerConfig().uso_pela_conta !== false;

function verificarSeguro() {
  try { return verificar(); } catch (e) { return { instalado: false, erro: e.message }; }
}

// ---------- conexão ----------

let tentativas = 0;
function conectar() {
  process.argv = [process.argv[0], process.argv[1], ...ARGS];
  $UD.connect(UUID);
}
let reconexao = null;
$UD.onClose(() => {
  // O connect da SDK fecha o socket antigo, o que também dispara "close": ignoramos se o atual está vivo.
  const ws = $UD.websocket;
  if (reconexao || (ws && (ws.readyState === 0 || ws.readyState === 1))) return;
  // O Studio costuma encerrar o processo ao fechar; se não, tentamos reconectar com intervalo crescente.
  const espera = Math.min(30000, 1000 * 2 ** tentativas++);
  reconexao = setTimeout(() => { reconexao = null; conectar(); }, espera);
});
$UD.onError(() => {}); // sem ouvinte, o "error" do EventEmitter derrubaria o processo
$UD.onConnected(() => { tentativas = 0; });

conectar();
setInterval(atualizar, 1000);
setInterval(conferirIntegracao, 60 * 1000);
iniciarUsoConta(caminhos().dir, usoPelaConta, (m) => { log(m); registro(m); });
// Vigia da aba ativa do app: liga já no início (a leitura demora alguns segundos para começar a
// funcionar, e as teclas de Esforço e Modo ficam dentro de pastas que aparecem só quando abertas).
vigiarAba((a) => {
  if (a === aba) return;
  registro(`aba: ${a ?? "?"}`);
  aba = a;
  for (const [ctx, t] of teclas) if (t.tipo === "menu" || t.tipo === "contexto") desenhar(ctx);
});
