// Seletor de comandos: o dial do D100H escolhe, a tecla Comandos do D200H mostra e roda.
// A lista é a mesma do menu radial do perfil. "partes" é a palavra partida em duas linhas.
export const COMANDOS = [
  { texto: "/compact", partes: ["com", "pact"] },
  { texto: "/clear", partes: ["cle", "ar"] },
  { texto: "/context", partes: ["con", "text"] },
  { texto: "/usage", partes: ["us", "age"] },
  { texto: "/code-review", partes: ["re", "view"] },
  { texto: "/simplify", partes: ["simp", "lify"] },
  { texto: "/resume", partes: ["re", "sume"] },
  { texto: "Faça commit das mudanças", partes: ["com", "mit"] },
];

/** Índice atual, sempre dentro da lista (girar além do fim volta ao começo). */
export const normalizar = (i) => ((i % COMANDOS.length) + COMANDOS.length) % COMANDOS.length;

/** O Studio manda "hold-right" e às vezes "hold—right" (travessão). */
export function giro(jsn) {
  const r = String(jsn?.rotateEvent ?? jsn?.param?.rotateEvent ?? jsn?.rotate ?? "").replace(/[—–]/g, "-").toLowerCase();
  if (r === "left" || r === "leftrotate") return { passo: -1, apertado: false };
  if (r === "right" || r === "rightrotate") return { passo: 1, apertado: false };
  if (r === "hold-left") return { passo: -1, apertado: true };
  if (r === "hold-right") return { passo: 1, apertado: true };
  return null;
}
