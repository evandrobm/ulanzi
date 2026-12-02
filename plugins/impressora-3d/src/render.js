// Desenho da tecla Impressora em SVG (viewBox 144, mesma grade e cores de icones/orca-slicer/gerar.py).
export const COR = {
  FUNDO: "#1B1E1E", FUNDO_2: "#272C2C", ORCA: "#009688", ORCA_CLARO: "#4DB6AC",
  GELO: "#EEF3F2", CINZA: "#7E8B89", AMBAR: "#F2A33A", VERMELHO: "#E0584B", APAGADO: "#4A5555",
};
const FONTE = "JetBrains Mono, Menlo, Consolas, monospace";
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function texto(t, cor, { y = 124, tam, peso = 700, x = 72, anchor = "middle" } = {}) {
  const n = String(t).length;
  if (!tam) tam = n <= 7 ? 19 : n <= 9 ? 17 : n <= 11 ? 15 : 13;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONTE}" font-size="${tam}" font-weight="${peso}" fill="${cor}">${esc(t)}</text>`;
}
const linha = (d, cor, w = 8) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function tecla(corpo, fundo = COR.FUNDO, borda = null, bordaW = 4) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="196" height="196"><rect width="144" height="144" rx="24" fill="${fundo}"/>`;
  if (borda) {
    const o = bordaW / 2 + 3;
    s += `<rect x="${o}" y="${o}" width="${144 - 2 * o}" height="${144 - 2 * o}" rx="${24 - o / 2}" fill="none" stroke="${borda}" stroke-width="${bordaW}"/>`;
  }
  return s + corpo + "</svg>";
}

const bicoGlifo = (c) => linha("M50 24 H94 V44 L80 58 H64 L50 44 Z", c, 7) + linha("M72 58 V68", c, 7)
  + linha("M38 86 H106 M48 96 H96", c, 7) + `<circle cx="72" cy="76" r="5" fill="${c}"/>`;

export function tempo(seg) {
  if (seg == null || !isFinite(seg)) return "";
  const m = Math.max(0, Math.round(seg / 60));
  if (m < 60) return `${m}min`;
  const h = Math.floor(m / 60), r = m % 60;
  return h >= 24 ? `${Math.floor(h / 24)}d${h % 24}h` : `${h}h${String(r).padStart(2, "0")}`;
}
const grau = (v) => (v == null ? "--" : `${Math.round(v)}°`);

function barra(pct, cor) {
  const w = Math.round((104 * (pct || 0)) / 100);
  return `<rect x="20" y="88" width="104" height="10" rx="5" fill="${COR.FUNDO_2}"/>` +
    (w > 0 ? `<rect x="20" y="88" width="${Math.max(10, w)}" height="10" rx="5" fill="${cor}"/>` : "");
}

function temperaturas(s, titulo, corTitulo = COR.CINZA) {
  return tecla(texto(titulo, corTitulo, { y: 32, tam: 15, peso: 600 })
    + texto(grau(s.bico), COR.GELO, { y: 72, tam: 34 })
    + texto(s.bicoAlvo ? `bico → ${Math.round(s.bicoAlvo)}°` : "bico", COR.CINZA, { y: 92, tam: 13, peso: 500 })
    + texto(`mesa ${grau(s.mesa)}`, COR.GELO, { y: 124, tam: 17, peso: 600 }));
}

/** s = status normalizado (sdcp.normalizar) ou null; conexao = "procurando" | "conectando" | "conectada" | "offline" | "sem-impressora". */
export function impressora(s, conexao, modo = "progresso") {
  if (conexao === "sem-impressora")
    return tecla(bicoGlifo(COR.CINZA) + texto("configurar", COR.GELO, { tam: 15 }), COR.FUNDO, COR.ORCA, 4);
  if (!s || conexao !== "conectada") {
    if (conexao === "procurando" || conexao === "conectando")
      return tecla(bicoGlifo(COR.CINZA) + texto("procurando", COR.CINZA, { tam: 15 }));
    return tecla(bicoGlifo(COR.APAGADO) + linha("M34 30 L110 96", COR.VERMELHO, 6) + texto("offline", COR.CINZA, { tam: 17 }));
  }
  if (modo === "temperaturas") return temperaturas(s, s.camara != null ? `câmara ${grau(s.camara)}` : "temperaturas");
  switch (s.fase) {
    case "imprimindo":
    case "retomando":
    case "pausando":
    case "pausada": {
      const pausa = s.fase === "pausada" || s.fase === "pausando";
      const topo = s.camadas ? `camada ${s.camada ?? 0}/${s.camadas}` : s.fase;
      return tecla(texto(topo, pausa ? COR.AMBAR : COR.CINZA, { y: 32, x: 20, anchor: "start", tam: topo.length > 14 ? 12 : 14, peso: 500 })
        + texto(`${s.pct ?? 0}%`, COR.GELO, { y: 76, tam: 40 })
        + barra(s.pct, pausa ? COR.AMBAR : COR.ORCA)
        + texto(pausa ? "pausada" : s.restante != null ? `⏱ ${tempo(s.restante)}` : "imprimindo", pausa ? COR.AMBAR : COR.GELO, { y: 126, tam: 17, peso: 600 }),
        COR.FUNDO, pausa ? COR.AMBAR : null, 6);
    }
    case "aquecendo":
    case "nivelando":
    case "preparando":
      return temperaturas(s, s.fase, COR.AMBAR);
    case "concluida":
      return tecla(linha("M40 58 L62 80 L104 36", COR.GELO, 10) + texto("pronta", COR.GELO, { tam: 18 }), COR.ORCA);
    case "parando":
    case "parada":
      return tecla(`<rect x="50" y="34" width="44" height="44" rx="6" fill="none" stroke="${COR.CINZA}" stroke-width="8"/>` + texto("parada", COR.CINZA, { tam: 18 }));
    case "erro":
      return tecla(linha("M72 32 V68", COR.GELO, 11) + `<circle cx="72" cy="86" r="7" fill="${COR.GELO}"/>` + texto("erro", COR.GELO, { tam: 18 }), COR.VERMELHO);
    default: // livre
      return tecla(bicoGlifo(COR.CINZA) + texto(`livre ${grau(s.bico)}`, COR.CINZA, { tam: 16 }));
  }
}

export const paraDataUrl = (svg) => "data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64");
