#!/usr/bin/env python3
"""Gera os ícones SVG do perfil Orca Slicer.

Uso: python3 gerar.py   (escreve em svg/)
Depois: node renderizar.js   (exporta PNG 196x196 e 458x196 em png/ e as prévias)

Paleta e regras em ESTILO.md. Mesma gramática do pacote Claude Code (glifo de traço grande +
rótulo curto em JetBrains Mono), com as cores do Orca Slicer e sem o logo dele.
"""
import math
from pathlib import Path

AQUI = Path(__file__).parent
SVG = AQUI / "svg"

FUNDO = "#1B1E1E"      # grafite frio
FUNDO_2 = "#272C2C"    # cartão de trás, trilho de barras
ORCA = "#009688"       # verde-azulado do Orca
ORCA_ESC = "#00695F"
ORCA_CLARO = "#4DB6AC"
GELO = "#EEF3F2"       # glifo e texto
CINZA = "#7E8B89"
AMBAR = "#F2A33A"      # calor / imprimindo
VERMELHO = "#E0584B"
FONTE = "JetBrains Mono, monospace"
TRACO = 8


def linha(d, cor, w=TRACO, fill="none"):
    return (f'<path d="{d}" fill="{fill}" stroke="{cor}" stroke-width="{w}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def texto(t, cor=GELO, y=124, tam=None, peso=700, x=72, anchor="middle"):
    if tam is None:
        n = len(t)
        tam = 19 if n <= 7 else 17 if n <= 9 else 15 if n <= 11 else 13
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONTE}" '
            f'font-size="{tam}" font-weight="{peso}" fill="{cor}">{t}</text>')


def tecla(corpo, fundo=FUNDO, borda=None, borda_w=4):
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144">',
         f'<rect width="144" height="144" rx="24" fill="{fundo}"/>']
    if borda:
        o = borda_w / 2 + 3
        s.append(f'<rect x="{o}" y="{o}" width="{144-2*o}" height="{144-2*o}" rx="{24-o/2}" '
                 f'fill="none" stroke="{borda}" stroke-width="{borda_w}"/>')
    s.append(corpo)
    s.append("</svg>")
    return "".join(s)


# ---------------- cubo isométrico (base das vistas e de vários glifos) ----------------
# Centro (72, 60), aresta ~30. Vértices nomeados: t = topo, l/r = laterais, b = baixo, c = centro.
def _cubo(cx=72, cy=60, a=30):
    dx, dy = a * math.cos(math.pi / 6), a * 0.5
    return {
        "t": (cx, cy - a), "tl": (cx - dx, cy - a + dy), "tr": (cx + dx, cy - a + dy),
        "c": (cx, cy), "bl": (cx - dx, cy + dy), "br": (cx + dx, cy + dy), "b": (cx, cy + a),
    }


def _p(*pts):
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"


def cubo(c, face=None, cor_face=ORCA, w=6, cx=72, cy=60, a=30, oculto=None):
    """Cubo em traço; face = 'cima' | 'esq' | 'dir' pintada; oculto = face de trás tracejada."""
    v = _cubo(cx, cy, a)
    faces = {"cima": (v["t"], v["tr"], v["c"], v["tl"]), "esq": (v["tl"], v["c"], v["b"], v["bl"]),
             "dir": (v["c"], v["tr"], v["br"], v["b"])}
    s = ""
    if face:
        s += f'<path d="{_p(*faces[face])}" fill="{cor_face}"/>'
    if oculto:
        # arestas escondidas a partir do vértice de trás (oposto ao centro)
        bx, by = v["t"][0], v["t"][1] + a  # vértice de trás de baixo
        s += (f'<path d="M{bx:.1f} {by:.1f} L{v["bl"][0]:.1f} {v["bl"][1]-a+a:.1f}" fill="none"/>')
    s += f'<path d="{_p(v["t"], v["tr"], v["br"], v["b"], v["bl"], v["tl"])}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"/>'
    s += linha(f'M{v["tl"][0]:.1f} {v["tl"][1]:.1f} L{v["c"][0]:.1f} {v["c"][1]:.1f} L{v["tr"][0]:.1f} {v["tr"][1]:.1f} '
               f'M{v["c"][0]:.1f} {v["c"][1]:.1f} L{v["b"][0]:.1f} {v["b"][1]:.1f}', c, w)
    return s


def mesa(c, y=96, x1=30, x2=114, w=7):
    return linha(f"M{x1} {y} H{x2}", c, w)


def camadas(c, y0=40, n=4, passo=13, x1=36, x2=108, w=7, destaque=None):
    s = ""
    for i in range(n):
        y = y0 + i * passo
        s += linha(f"M{x1} {y} H{x2}", ORCA_CLARO if destaque == i else c, w)
    return s


# ---------------- glifos (área útil ~ x 30..114, y 22..98) ----------------
G = {}
G["importar"] = lambda c: (linha("M72 24 V70 M52 50 L72 70 L92 50", c, 9)
                           + linha("M36 66 V90 H108 V66", c, 8))
G["organizar"] = lambda c: "".join(
    f'<rect x="{x}" y="{y}" width="30" height="30" rx="6" fill="none" stroke="{c}" stroke-width="7"/>'
    for x, y in [(36, 26), (78, 26), (36, 64), (78, 64)])
G["orientar"] = lambda c: (cubo(c, "cima", ORCA_CLARO, 6, 66, 62, 24)
                           + linha("M96 30 A40 40 0 0 1 108 74", c, 7) + linha("M100 66 L108 76 L116 64", c, 7))
G["fatiar"] = lambda c: (camadas(c, 34, 4, 14, 36, 108, 8)
                         + linha("M24 88 L120 30", AMBAR, 7))
G["imprimir"] = lambda c: (linha("M50 24 H94 V44 L80 58 H64 L50 44 Z", c, 7)
                           + linha("M72 58 V68", c, 7)
                           + linha("M38 86 H106 M48 96 H96", c, 7)
                           + f'<circle cx="72" cy="76" r="5" fill="{c}"/>')
G["girar"] = lambda c: (linha("M100 60 A28 28 0 1 1 90 38", c, 8) + linha("M86 24 L92 40 L76 44", c, 8))
G["escala"] = lambda c: (f'<rect x="36" y="56" width="32" height="32" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                         + linha("M60 64 L104 26 M84 26 H104 V46", c, 8))
G["apoiar"] = lambda c: (cubo(c, "esq", ORCA_CLARO, 6, 72, 52, 24) + mesa(c, 96)
                         + linha("M110 30 V64 M102 56 L110 66 L118 56", ORCA_CLARO, 0) )
# Cortar: o cubo separado em duas metades por um plano horizontal (o Fatiar usa a diagonal âmbar sobre camadas).
G["cortar"] = lambda c: (
    linha("M46 36 L72 22 L98 36 L72 50 Z M46 36 V44 M98 36 V44 M72 50 V56", c, 6)
    + f'<path d="M24 56 L72 47 L120 56 L72 65 Z" fill="{ORCA_CLARO}" opacity="0.9"/>'
    + linha("M46 66 V78 L72 92 L98 78 V66 M72 78 V92", c, 6))
G["previa"] = lambda c: (camadas(c, 70, 3, 11, 36, 108, 6)
                         + linha("M32 42 Q72 8 112 42 Q72 76 32 42 Z", c, 7)
                         + f'<circle cx="72" cy="42" r="9" fill="{c}"/>')
G["mover"] = lambda c: linha("M72 24 V96 M36 60 H108 M62 34 L72 24 L82 34 M62 86 L72 96 L82 86 "
                             "M46 50 L36 60 L46 70 M98 50 L108 60 L98 70", c, 8)
G["suportes"] = lambda c: (f'<rect x="40" y="24" width="64" height="22" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                           + linha("M50 46 V92 M72 46 V92 M94 46 V92 M50 66 L72 56 L94 66", ORCA_CLARO, 6)
                           + mesa(c, 96, 32, 112))
G["costura"] = lambda c: (f'<ellipse cx="72" cy="34" rx="30" ry="10" fill="none" stroke="{c}" stroke-width="7"/>'
                          + linha("M42 34 V86 M102 34 V86", c, 7)
                          + f'<path d="M42 86 A30 10 0 0 0 102 86" fill="none" stroke="{c}" stroke-width="7"/>'
                          + linha("M60 46 V58 M60 68 V80 M60 90 V96", AMBAR, 7))
G["pele"] = lambda c: (linha("M36 92 V40 " + " ".join(f"L{40+i*8} {34 if i % 2 == 0 else 26}" for i in range(9)) + " L108 40 V92", c, 6)
                       + linha("M36 92 H108", c, 6))
G["texto"] = lambda c: (linha("M40 30 H104 M72 30 V94", c, 10))
G["medir"] = lambda c: (f'<rect x="26" y="44" width="92" height="32" rx="6" fill="none" stroke="{c}" stroke-width="7" transform="rotate(-30 72 60)"/>'
                        + f'<g transform="rotate(-30 72 60)">{linha("M42 44 V58 M58 44 V54 M74 44 V58 M90 44 V54 M106 44 V58", c, 5)}</g>')
G["booleana"] = lambda c: (f'<circle cx="58" cy="60" r="26" fill="none" stroke="{c}" stroke-width="7"/>'
                           + f'<circle cx="86" cy="60" r="26" fill="none" stroke="{c}" stroke-width="7"/>'
                           + f'<path d="M72 38.2 A26 26 0 0 1 72 81.8 A26 26 0 0 1 72 38.2 Z" fill="{ORCA_CLARO}"/>')
G["montar"] = lambda c: (f'<rect x="28" y="40" width="34" height="40" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                         + f'<rect x="82" y="40" width="34" height="40" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                         + linha("M62 60 H74 M70 52 L78 60 L70 68", ORCA_CLARO, 6))
G["orelhas"] = lambda c: (f'<rect x="44" y="36" width="56" height="48" rx="4" fill="none" stroke="{c}" stroke-width="7"/>'
                          + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="{ORCA_CLARO}" opacity="0.9"/>'
                                    for x, y in [(44, 36), (100, 36), (44, 84), (100, 84)]))
G["clonar"] = lambda c: (f'<rect x="48" y="24" width="48" height="48" rx="7" fill="none" stroke="{CINZA}" stroke-width="7"/>'
                         + f'<rect x="34" y="44" width="48" height="48" rx="7" fill="{FUNDO}" stroke="{c}" stroke-width="7"/>'
                         + linha("M58 58 V78 M48 68 H68", c, 6))
G["recarregar"] = lambda c: (linha("M100 52 A30 30 0 1 0 98 76", c, 8) + linha("M106 34 L100 52 L82 48", c, 8)
                             + f'<rect x="60" y="52" width="24" height="24" rx="4" fill="{ORCA_CLARO}"/>')
G["ferramentas"] = lambda c: (linha("M48 92 L84 56", c, 10)
                              + f'<circle cx="94" cy="44" r="16" fill="none" stroke="{c}" stroke-width="8"/>'
                              + f'<path d="M92 22 L108 32 L100 46 L84 38 Z" fill="{FUNDO}"/>')
G["vista"] = lambda c: cubo(c, "cima", ORCA_CLARO, 7, 72, 62, 32)
G["voltar"] = lambda c: linha("M84 36 L60 60 L84 84", c, 10)
G["rotulos"] = lambda c: (linha("M32 40 H82 L106 60 L82 80 H32 Z", c, 7) + f'<circle cx="80" cy="60" r="6" fill="{c}"/>')
G["wireframe"] = lambda c: linha("M32 92 L52 28 L92 28 L112 92 Z M52 28 L72 92 L92 28 M42 60 H102 M32 92 L72 92 L112 92 M42 60 L72 92 L102 60", c, 5)
G["placa"] = lambda c: (linha("M24 86 L44 40 H100 L120 86 Z", c, 7)
                        + linha("M50 63 H94 M72 40 L72 86", CINZA, 4))
G["camada"] = lambda c: (camadas(CINZA, 30, 2, 12, 36, 108, 6) + linha("M36 58 H108", ORCA_CLARO, 10)
                         + camadas(CINZA, 74, 2, 12, 36, 108, 6))


def gl(nome, cor=GELO):
    return G[nome](cor)


# ---------------- tipos de tecla ----------------
def fluxo(glifo, rotulo):
    """Passo principal do fluxo (importar, fatiar, imprimir): fundo verde-azulado sólido."""
    return tecla(gl(glifo, GELO) + texto(rotulo), fundo=ORCA)


def ferramenta(glifo, rotulo):
    return tecla(gl(glifo, GELO) + texto(rotulo))


def pasta_de(glifo, rotulo):
    """Pasta: cartões empilhados, o da frente com o glifo do conteúdo (mesmo desenho do pacote Claude Code)."""
    return tecla(
        f'<rect x="44" y="20" width="64" height="58" rx="10" fill="none" stroke="#3E4747" stroke-width="5"/>'
        f'<rect x="38" y="28" width="64" height="58" rx="10" fill="{FUNDO_2}" stroke="{CINZA}" stroke-width="5"/>'
        f'<rect x="30" y="36" width="70" height="62" rx="11" fill="{FUNDO}" stroke="{ORCA}" stroke-width="6"/>'
        f'<g transform="translate(25.4 32.9) scale(0.55)">{gl(glifo, GELO)}</g>'
        + texto(rotulo, GELO, y=126, tam=17), borda=ORCA)


def navegacao(glifo, rotulo):
    return tecla(gl(glifo, ORCA_CLARO) + texto(rotulo, tam=16), borda=ORCA)


def vista(face, rotulo, seta=None):
    """Vista de câmera: cubo com a face olhada pintada. Para as faces que o isométrico esconde
    (esquerda, trás, baixo) o cubo fica cinza e uma seta mostra de que lado a câmera olha."""
    cy, a = 56, 28
    if face in ("cima", "esq", "dir"):
        g = cubo(GELO, face, ORCA_CLARO, 6, 72, cy, a)
    elif face == "padrao":
        g = cubo(GELO, None, None, 6, 72, cy, a) + f'<circle cx="72" cy="{cy}" r="7" fill="{ORCA_CLARO}"/>'
    else:
        g = cubo(CINZA, None, None, 5, 72, cy, a)
    if seta:
        g += linha(seta, ORCA_CLARO, 8)
    return tecla(g + texto(rotulo, tam=17))


SETA_ESQ = "M14 56 H36 M27 46 L37 56 L27 66"
SETA_TRAS = "M120 16 L100 36 M100 24 V36 H112"
SETA_BAIXO = "M72 104 V88 M63 96 L72 87 L81 96"


def impressora(estado):
    """Exemplos da tecla ao vivo do plugin (o desenho real é feito pelo plugin em SVG)."""
    if estado == "imprimindo":
        pct, w = 42, round(104 * 0.42)
        return tecla(texto("camada 84/200", CINZA, y=32, tam=14, x=20, anchor="start", peso=500)
                     + texto(f"{pct}%", GELO, y=76, tam=40)
                     + f'<rect x="20" y="88" width="104" height="10" rx="5" fill="{FUNDO_2}"/>'
                     + f'<rect x="20" y="88" width="{w}" height="10" rx="5" fill="{ORCA}"/>'
                     + texto("⏱ 1h52", GELO, y=126, tam=17, peso=600))
    if estado == "aquecendo":
        return tecla(texto("aquecendo", AMBAR, y=32, tam=15, peso=600)
                     + texto("212°", GELO, y=74, tam=34) + texto("bico", CINZA, y=92, tam=13, peso=500)
                     + texto("mesa 58°", GELO, y=124, tam=17, peso=600))
    if estado == "pronta":
        return tecla(linha("M40 58 L62 80 L104 36", GELO, 10) + texto("pronta", GELO, tam=18), fundo=ORCA)
    if estado == "pausada":
        w = round(104 * 0.42)
        return tecla(texto("camada 84/200", AMBAR, y=32, tam=14, x=20, anchor="start", peso=500)
                     + texto("42%", GELO, y=76, tam=40)
                     + f'<rect x="20" y="88" width="104" height="10" rx="5" fill="{FUNDO_2}"/>'
                     + f'<rect x="20" y="88" width="{w}" height="10" rx="5" fill="{AMBAR}"/>'
                     + texto("pausada", AMBAR, y=126, tam=17, peso=600), borda=AMBAR, borda_w=6)
    if estado == "erro":
        return tecla(linha("M72 32 V68", GELO, 11) + f'<circle cx="72" cy="86" r="7" fill="{GELO}"/>'
                     + texto("erro", GELO, tam=18), fundo=VERMELHO)
    if estado == "configurar":
        return tecla(gl("imprimir", CINZA) + texto("configurar", GELO, tam=15), borda=ORCA, borda_w=4)
    if estado == "neutro":
        return tecla(gl("imprimir", GELO) + texto("impressora", GELO, tam=15))
    if estado == "livre":
        return tecla(gl("imprimir", CINZA) + texto("livre 26°", CINZA, tam=16))
    # offline
    return tecla(gl("imprimir", "#4A5555") + linha("M34 30 L110 96", VERMELHO, 6) + texto("offline", CINZA, tam=17))


def fundo_largo(nome, sub):
    """Fundo 458x196 da tela larga, para o modo "Fundo sólido" do Studio."""
    cam = "".join(f'<rect x="40" y="{44 + i*24}" width="{100 - i*0}" height="14" rx="7" fill="{ORCA if i == 2 else GELO}" opacity="{1 if i == 2 else 0.85}"/>'
                  for i in range(4))
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 458 196" width="458" height="196">'
            f'<rect width="458" height="196" fill="{FUNDO}"/>'
            f'<rect x="0" y="0" width="10" height="196" fill="{ORCA}"/>'
            + cam
            + texto(nome, GELO, y=96, tam=38, x=168, anchor="start")
            + texto(sub, CINZA, y=136, tam=22, peso=500, x=168, anchor="start")
            + "</svg>")


def perfil_icone():
    return tecla("".join(f'<rect x="30" y="{30 + i*22}" width="84" height="14" rx="7" fill="{ORCA if i == 2 else GELO}"/>' for i in range(4)))


ICONES = {
    # página principal
    "importar": fluxo("importar", "importar"),
    "organizar": ferramenta("organizar", "organizar"),
    "orientar": ferramenta("orientar", "orientar"),
    "fatiar": fluxo("fatiar", "fatiar"),
    "imprimir": fluxo("imprimir", "imprimir"),
    "girar": ferramenta("girar", "girar"),
    "escala": ferramenta("escala", "escala"),
    "apoiar": ferramenta("apoiar", "apoiar"),
    "cortar": ferramenta("cortar", "cortar"),
    "previa": ferramenta("previa", "prévia"),
    "pasta-ferramentas": pasta_de("ferramentas", "ferramentas"),
    "pasta-vista": pasta_de("vista", "vista"),
    "voltar": navegacao("voltar", "voltar"),
    # pasta Ferramentas
    "mover": ferramenta("mover", "mover"),
    "suportes": ferramenta("suportes", "suportes"),
    "costura": ferramenta("costura", "costura"),
    "pele": ferramenta("pele", "fuzzy"),
    "texto": ferramenta("texto", "texto"),
    "medir": ferramenta("medir", "medir"),
    "booleana": ferramenta("booleana", "booleana"),
    "montar": ferramenta("montar", "montar"),
    "orelhas": ferramenta("orelhas", "orelhas"),
    "clonar": ferramenta("clonar", "clonar"),
    "recarregar": ferramenta("recarregar", "recarregar"),
    # pasta Vista
    "vista-padrao": vista("padrao", "padrão"),
    "vista-cima": vista("cima", "cima"),
    "vista-frente": vista("esq", "frente"),
    "vista-esquerda": vista("esquerda", "esquerda", SETA_ESQ),
    "vista-direita": vista("dir", "direita"),
    "vista-baixo": vista("baixo", "baixo", SETA_BAIXO),
    "vista-tras": vista("tras", "trás", SETA_TRAS),
    "vista-placa": ferramenta("placa", "placa"),
    "rotulos": ferramenta("rotulos", "rótulos"),
    "wireframe": ferramenta("wireframe", "malha"),
    "camada-unica": ferramenta("camada", "camada"),
    # tecla ao vivo da impressora (exemplos; o plugin desenha a sua)
    **{f"impressora-{e}": impressora(e) for e in ["imprimindo", "aquecendo", "pronta", "pausada", "erro", "livre", "offline", "configurar", "neutro"]},
    "perfil-orca": perfil_icone(),
}

LARGOS = {
    "tela-larga-orca": fundo_largo("orca slicer", "fatiar · imprimir"),
}


if __name__ == "__main__":
    SVG.mkdir(exist_ok=True)
    for f in SVG.glob("*.svg"):
        f.unlink()
    for nome, conteudo in {**ICONES, **LARGOS}.items():
        (SVG / f"{nome}.svg").write_text(conteudo, encoding="utf-8")
    print(f"{len(ICONES)} ícones + {len(LARGOS)} fundos em {SVG}")
