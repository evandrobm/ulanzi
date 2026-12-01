// Desenho das teclas ao vivo em SVG (viewBox 144, mesma grade dos ícones de icones/claude-code/gerar.py).
// O Studio recebe o SVG em base64 e desenha na tecla.

export const COR = {
  FUNDO: "#1F1E1C",
  TERRA: "#D97757",
  CREME: "#F0EEE6",
  CINZA: "#8A8578",
  TIJOLO: "#C8553D",
  TRILHO: "#3A3733",
  OCIOSO: "#2B2A27",
};
const FONTE = "JetBrains Mono, Menlo, Consolas, monospace";

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function texto(t, cor, { y = 124, tam, peso = 700, x = 72, anchor = "middle", cru = false } = {}) {
  const n = String(t).length;
  if (!tam) tam = n <= 7 ? 19 : n <= 9 ? 17 : n <= 11 ? 15 : 13;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONTE}" font-size="${tam}" font-weight="${peso}" fill="${cor}">${cru ? t : esc(t)}</text>`;
}

function linha(d, cor, w = 8) {
  return `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function tecla(corpo, fundo = COR.FUNDO, borda = null, bordaW = 4) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="196" height="196"><rect width="144" height="144" rx="24" fill="${fundo}"/>`;
  if (borda) {
    const o = bordaW / 2 + 3;
    s += `<rect x="${o}" y="${o}" width="${144 - 2 * o}" height="${144 - 2 * o}" rx="${24 - o / 2}" fill="none" stroke="${borda}" stroke-width="${bordaW}"/>`;
  }
  return s + corpo + "</svg>";
}

function curto(t, max) {
  t = String(t || "");
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
}

// Estados visuais da tecla Status. A chave é o nome usado no perfil e no simulador.
const ESTADOS = {
  trabalhando: { fundo: COR.TERRA, cor: COR.CREME, rotulo: "trabalhando", glifo: "cursor" },
  esperando: { fundo: COR.FUNDO, cor: COR.TERRA, rotulo: "sua vez", glifo: "pergunta", borda: COR.TERRA },
  pronto: { fundo: COR.CREME, cor: COR.FUNDO, rotulo: "pronto", glifo: "check" },
  compactando: { fundo: COR.FUNDO, cor: COR.CINZA, rotulo: "compactando", glifo: "compactar" },
  erro: { fundo: COR.TIJOLO, cor: COR.CREME, rotulo: "erro", glifo: "exclamacao" },
  ociosa: { fundo: COR.OCIOSO, cor: COR.CINZA, rotulo: "ociosa", glifo: "cursor" },
  ocioso: { fundo: COR.OCIOSO, cor: COR.CINZA, rotulo: "sem sessão", glifo: "cursor" },
  configurar: { fundo: COR.OCIOSO, cor: COR.TERRA, rotulo: "conectar", glifo: "plugue" },
};

function glifo(nome, cor, quadro) {
  switch (nome) {
    case "cursor": {
      const cursor = quadro % 2 === 0 ? `<rect x="78" y="42" width="20" height="46" rx="3" fill="${cor}"/>` : "";
      return texto("&gt;", cor, { y: 86, tam: 56, x: 36, anchor: "start", cru: true }) + cursor;
    }
    case "pergunta": return texto("?", cor, { y: 88, tam: 64 });
    case "check": return linha("M40 62 L62 84 L104 40", cor, 10);
    case "compactar":
      return linha("M44 34 L72 52 L100 34 M44 92 L72 74 L100 92", cor);
    case "exclamacao": return linha("M72 34 V70", cor, 11) + `<circle cx="72" cy="88" r="7" fill="${cor}"/>`;
    case "plugue":
      return linha("M58 30 V46 M86 30 V46", cor) + linha("M48 46 H96 V62 A24 24 0 0 1 48 62 Z", cor) + linha("M72 86 V98", cor);
    default: return "";
  }
}

/**
 * Tecla Status.
 * @param {string} estado chave de ESTADOS
 * @param {object} o { projeto, esperando (quantas sessões esperam você), quadro (0/1 para piscar) }
 */
export function status(estado, { projeto = "", esperando = 0, quadro = 0 } = {}) {
  const e = ESTADOS[estado] || ESTADOS.ocioso;
  // "sua vez" pisca a borda; "trabalhando" pisca o cursor.
  const borda = e.borda && quadro % 2 === 1 ? null : e.borda;
  let corpo = glifo(e.glifo, e.cor, estado === "trabalhando" ? quadro : 0);
  const corRotulo = estado === "esperando" ? COR.CREME : e.cor;
  corpo += texto(e.rotulo, corRotulo, { tam: e.rotulo.length > 8 ? 15 : 18 });
  const badge = esperando > 1;
  const corProjeto = estado === "pronto" ? "#5C5850" : estado === "trabalhando" ? "#FBE3D8" : COR.CINZA;
  // Com o contador no canto, o nome do projeto encolhe e vai um pouco para a esquerda.
  if (projeto) corpo += texto(curto(projeto, badge ? 11 : 15), corProjeto, { y: 26, tam: 12, peso: 500, x: badge ? 58 : 72 });
  if (badge) {
    corpo += `<circle cx="118" cy="26" r="15" fill="${estado === "pronto" ? COR.FUNDO : COR.CREME}"/>`;
    corpo += texto(String(Math.min(esperando, 9)), estado === "pronto" ? COR.CREME : COR.FUNDO, { x: 118, y: 32, tam: 17 });
  }
  return tecla(corpo, e.fundo, borda, 8);
}

/** Texto curto do tempo até o limite zerar: "2h13", "45min", "3d 4h". */
export function tempoAte(ms, agora = Date.now()) {
  if (!ms) return "";
  let s = Math.max(0, Math.round((ms - agora) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h${String(m).padStart(2, "0")}`;
  return `${m}min`;
}

/**
 * Tecla Uso do plano.
 * @param {string} janela "5h" ou "semana"
 * @param {number|null} pct porcentagem usada (null = sem dados)
 * @param {string} reseta texto do tempo até zerar
 */
export function uso(janela, pct, reseta, motivo = "sem dados") {
  if (pct === null || pct === undefined) {
    return tecla(texto(janela, COR.CINZA, { y: 34, tam: 17, x: 20, anchor: "start" })
      + texto("--", COR.CINZA, { y: 78, tam: 40 })
      + `<rect x="20" y="90" width="104" height="10" rx="5" fill="${COR.TRILHO}"/>`
      + texto(motivo || "sem dados", motivo && motivo !== "sem dados" && motivo !== "buscando" ? COR.TERRA : COR.CINZA, { y: 128, tam: 15, peso: 500 }));
  }
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  const cor = p >= 80 ? COR.TIJOLO : COR.TERRA;
  const w = Math.max(p > 0 ? 10 : 0, Math.round(104 * p / 100));
  return tecla(texto(janela, COR.CINZA, { y: 34, tam: 17, x: 20, anchor: "start" })
    + texto(`${p}%`, COR.CREME, { y: 78, tam: 40 })
    + `<rect x="20" y="90" width="104" height="10" rx="5" fill="${COR.TRILHO}"/>`
    + (w ? `<rect x="20" y="90" width="${w}" height="10" rx="5" fill="${cor}"/>` : "")
    + (reseta ? texto(`↺ ${reseta}`, COR.CINZA, { y: 128, tam: 16, peso: 500 }) : ""));
}

/**
 * Tecla Contexto: anel com o quanto do contexto da sessão ativa já foi usado.
 * @param {number|null} pct
 * @param {string} rotulo texto de baixo (nome do projeto ou "contexto")
 */
const mil = (n) => (n >= 1000000 ? `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M` : `${Math.round(n / 1000)}k`);

export function contexto(pct, rotulo = "contexto", tokens = null) {
  const trilho = `<circle cx="72" cy="60" r="34" fill="none" stroke="${COR.TRILHO}" stroke-width="10"/>`;
  if (pct === null || pct === undefined) {
    return tecla(trilho + texto("--", COR.CINZA, { y: 68, tam: 22 }) + texto(curto(rotulo, 12), COR.CINZA, { y: 126, tam: 16 }));
  }
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  const cor = p >= 80 ? COR.TIJOLO : COR.TERRA;
  let arco = "";
  if (p >= 100) {
    arco = `<circle cx="72" cy="60" r="34" fill="none" stroke="${cor}" stroke-width="10"/>`;
  } else if (p > 0) {
    const a = 2 * Math.PI * p / 100;
    const x = (72 + 34 * Math.sin(a)).toFixed(1), y = (60 - 34 * Math.cos(a)).toFixed(1);
    arco = `<path d="M72 26 A34 34 0 ${p > 50 ? 1 : 0} 1 ${x} ${y}" fill="none" stroke="${cor}" stroke-width="10" stroke-linecap="round"/>`;
  }
  const centro = tokens
    ? texto(`${p}%`, COR.CREME, { y: 62, tam: 20 }) + texto(mil(tokens), COR.CINZA, { y: 78, tam: 12, peso: 500 })
    : texto(`${p}%`, COR.CREME, { y: 68, tam: 22 });
  return tecla(trilho + arco + centro + texto(curto(rotulo, 14), COR.CREME, { y: 126, tam: 14 }));
}

/**
 * Tecla Comandos: o comando escolhido em letra grande (duas linhas) e a posição na lista em pontos.
 * @param {string[]} partes  @param {number} i  @param {number} n  @param {boolean} destaque pisca ao rodar
 */
export function comando(partes, i, n, destaque = false) {
  const [a, b] = partes.length > 1 ? partes : [partes[0], ""];
  const maior = Math.max(a.length, b.length);
  const tam = Math.min(54, Math.floor(130 / (0.6 * maior)));
  let corpo = texto(a, COR.CREME, { y: b ? 62 : 80, tam }) + (b ? texto(b, COR.TERRA, { y: 62 + Math.round(tam * 0.95), tam }) : "");
  const passo = 12, x0 = 72 - ((n - 1) * passo) / 2;
  for (let k = 0; k < n; k++) corpo += `<circle cx="${x0 + k * passo}" cy="128" r="${k === i ? 4 : 2.5}" fill="${k === i ? COR.TERRA : COR.TRILHO}"/>`;
  return tecla(corpo, destaque ? "#2E2B27" : COR.FUNDO, destaque ? COR.TERRA : null);
}

export const paraDataUrl = (svg) => "data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64");

/** Versão apagada de uma tecla (opção indisponível agora), com um aviso curto em cima. */
export function apagada(svg, aviso) {
  const ini = svg.indexOf(">", svg.indexOf("<svg")) + 1;
  const fim = svg.lastIndexOf("</svg>");
  const fundo = svg.slice(ini, fim).match(/^<rect[^>]*\/>/);
  const corpo = svg.slice(ini + (fundo ? fundo[0].length : 0), fim);
  const base = fundo ? fundo[0].replace(/fill="[^"]*"/, `fill="${COR.FUNDO}"`) : "";
  return svg.slice(0, ini) + base + `<g opacity="0.25">${corpo}</g>`
    + `<rect x="30" y="8" width="84" height="24" rx="12" fill="${COR.TRILHO}"/>`
    + texto(aviso, COR.CREME, { y: 25, tam: 14 }) + "</svg>";
}

// Glifos dos menus (mesmos de icones/claude-code/gerar.py), para o canto das teclas de opção.
const GLIFO_MENU = {
  modelo: (c) => linha("M72 32 L104 48 L72 64 L40 48 Z", c, 7) + linha("M40 62 L72 78 L104 62", c, 7) + linha("M40 76 L72 92 L104 76", c, 7),
  esforco: (c) => linha("M38 84 A36 36 0 0 1 106 84", c) + linha("M72 84 L92 56", c) + `<circle cx="72" cy="84" r="6" fill="${c}"/>`,
  modo: (c) => linha("M42 46 H96 L84 34 M102 76 H48 L60 88", c),
};

/** Opção numerada de um menu (igual a opcao() em gerar.py). O nome fica no título da tecla no Studio. */
export function opcaoMenu(menu, n) {
  const g = GLIFO_MENU[menu] ? `<g transform="translate(8 4) scale(0.32)">${GLIFO_MENU[menu](COR.CINZA)}</g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144">`
    + `<rect width="144" height="144" rx="24" fill="${COR.FUNDO}"/>` + g + texto(String(n), COR.CREME, { y: 74, tam: 62 }) + "</svg>";
}

// Navegação dentro de um menu (igual a nav_menu() em gerar.py).
const NAV_MENU = {
  subir: "M72 76 V28 M52 48 L72 28 L92 48",
  descer: "M72 28 V76 M52 56 L72 76 L92 56",
  escolher: "M100 28 V54 H46 M60 40 L46 54 L60 68",
};
export function navMenu(menu, tipo) {
  const g = GLIFO_MENU[menu] || (() => "");
  const corpo = tipo === "abrir"
    ? `<g transform="translate(14.4 -8) scale(0.8)">${g(COR.CREME)}</g>`
    : `<g transform="translate(8 4) scale(0.32)">${g(COR.CINZA)}</g>` + linha(NAV_MENU[tipo] || "", COR.CREME, 10);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144">`
    + `<rect width="144" height="144" rx="24" fill="${COR.FUNDO}"/>` + corpo + "</svg>";
}
