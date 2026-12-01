#!/usr/bin/env python3
"""Gera os ícones SVG do perfil Claude Code.

Uso: python3 gerar.py   (escreve em svg/)
Depois: node renderizar.js   (exporta PNG 196x196 e 458x196 em png/ e as prévias)

Paleta e regras em ESTILO.md. Cada ícone é um glifo de traço + rótulo curto em JetBrains Mono.
"""
from pathlib import Path

AQUI = Path(__file__).parent
SVG = AQUI / "svg"

FUNDO = "#1F1E1C"
TERRA = "#D97757"
TERRA_ESC = "#B4532F"
CREME = "#F0EEE6"
CINZA = "#8A8578"
VERDE = "#8FA66B"
TIJOLO = "#C8553D"
FONTE = "JetBrains Mono, monospace"
TRACO = 8


def linha(d, cor, w=TRACO, fill="none"):
    return (f'<path d="{d}" fill="{fill}" stroke="{cor}" stroke-width="{w}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def texto(t, cor=CREME, y=124, tam=None, peso=700, x=72, anchor="middle"):
    if tam is None:
        n = len(t.replace("<tspan", "").split(">")[-1]) if "<" in t else len(t)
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


def cmd(nome):
    """Rótulo de comando: barra terracota + nome creme."""
    return f'<tspan fill="{TERRA}">/</tspan>{nome}'


# ---------------- glifos (área útil ~ x 36..108, y 28..96) ----------------
G = {}
G["parar"] = lambda c: f'<rect x="48" y="36" width="48" height="48" rx="8" fill="none" stroke="{c}" stroke-width="9"/>'
G["mais"] = lambda c: linha("M72 34 V86 M46 60 H98", c, 9)
G["modo"] = lambda c: linha("M42 46 H96 L84 34 M102 76 H48 L60 88", c)
G["modelo"] = lambda c: (linha("M72 32 L104 48 L72 64 L40 48 Z", c, 7)
                         + linha("M40 62 L72 78 L104 62", c, 7) + linha("M40 76 L72 92 L104 76", c, 7))
G["esforco"] = lambda c: (linha("M38 84 A36 36 0 0 1 106 84", c) + linha("M72 84 L92 56", c)
                          + f'<circle cx="72" cy="84" r="6" fill="{c}"/>')
G["plano"] = lambda c: (linha("M40 40 h10 M40 62 h10 M40 84 h10", c, 9)
                        + linha("M62 40 H104 M62 62 H104 M62 84 H92", c, 7))
G["diff"] = lambda c: linha("M52 34 V62 M38 48 H66 M78 76 H106", c, 9)
G["terminal"] = lambda c: linha("M40 42 L60 60 L40 78", c, 9) + linha("M70 82 H102", c, 9)
G["navegador"] = lambda c: (f'<circle cx="72" cy="60" r="30" fill="none" stroke="{c}" stroke-width="7"/>'
                            + linha("M42 60 H102 M72 30 C56 46 56 74 72 90 M72 30 C88 46 88 74 72 90", c, 6))
G["print"] = lambda c: (f'<rect x="38" y="34" width="68" height="52" rx="6" fill="none" stroke="{c}" '
                        f'stroke-width="6" stroke-dasharray="12 9"/>' + linha("M86 70 L104 92 M86 70 L106 72", TERRA, 7))
G["colar"] = lambda c: (f'<rect x="44" y="38" width="56" height="58" rx="7" fill="none" stroke="{c}" stroke-width="7"/>'
                        + f'<rect x="58" y="30" width="28" height="16" rx="4" fill="{FUNDO}" stroke="{c}" stroke-width="7"/>'
                        + linha("M58 66 H86 M58 80 H78", c, 6))
G["seta_dir"] = lambda c: linha("M60 36 L84 60 L60 84", c, 10)
G["seta_esq"] = lambda c: linha("M84 36 L60 60 L84 84", c, 10)
# sessão anterior / próxima: lista de sessões (como na barra lateral do app) com a de cima ou a de
# baixo destacada e uma divisa grossa mostrando a direção.
def _lista_sessoes(c, destaque):
    s = ""
    for i, y in enumerate([30, 54, 78]):
        if i == destaque:
            s += f'<rect x="56" y="{y}" width="58" height="18" rx="9" fill="{TERRA}"/>'
        else:
            s += f'<rect x="60" y="{y + 3}" width="50" height="12" rx="6" fill="none" stroke="{c}" stroke-width="5"/>'
    return s
G["sessao_ant"] = lambda c: _lista_sessoes(c, 0) + linha("M28 62 L40 46 L52 62", c, 9) + linha("M40 48 V90", c, 9)
G["sessao_prox"] = lambda c: _lista_sessoes(c, 2) + linha("M28 72 L40 88 L52 72", c, 9) + linha("M40 86 V36", c, 9)
G["seta_esq2"] = lambda c: linha("M72 36 L48 60 L72 84 M98 36 L74 60 L98 84", c, 10)
G["compactar"] = lambda c: linha("M44 34 L72 52 L100 34 M44 92 L72 74 L100 92", c)
G["contexto"] = lambda c: (f'<circle cx="72" cy="62" r="30" fill="none" stroke="{c}" stroke-width="7"/>'
                           + f'<path d="M72 62 L72 32 A30 30 0 0 1 99 75 Z" fill="{TERRA}"/>')
G["uso"] = lambda c: (linha("M44 92 V72 M64 92 V52 M84 92 V62 M104 92 V36", c, 10))
G["lupa"] = lambda c: (f'<circle cx="64" cy="54" r="22" fill="none" stroke="{c}" stroke-width="8"/>'
                       + linha("M80 70 L100 90", c, 10))
G["simplificar"] = lambda c: linha("M36 40 H108 M48 62 H96 M60 84 H84", c, 9)
G["escudo"] = lambda c: (linha("M72 30 L102 42 V62 C102 80 88 90 72 96 C56 90 42 80 42 62 V42 Z", c, 7)
                         + linha("M60 62 L69 71 L86 52", c, 7))
G["commit"] = lambda c: (linha("M30 62 H54 M90 62 H114", c, 7)
                         + f'<circle cx="72" cy="62" r="16" fill="none" stroke="{c}" stroke-width="8"/>')
G["pr"] = lambda c: (f'<circle cx="48" cy="38" r="9" fill="none" stroke="{c}" stroke-width="6"/>'
                     + f'<circle cx="48" cy="88" r="9" fill="none" stroke="{c}" stroke-width="6"/>'
                     + f'<circle cx="96" cy="88" r="9" fill="none" stroke="{c}" stroke-width="6"/>'
                     + linha("M48 47 V79 M96 79 V56 C96 46 90 40 80 40 H66 L74 32 M66 40 L74 48", c, 6))
G["comentario"] = lambda c: (linha("M36 38 H108 V80 H66 L48 96 V80 H36 Z", c, 7)
                             + linha("M52 54 H92 M52 66 H80", c, 6))
G["init"] = lambda c: (linha("M46 30 H82 L100 48 V96 H46 Z M82 30 V48 H100", c, 7)
                       + linha("M73 58 V82 M61 70 H85", TERRA, 7))
G["teclado"] = lambda c: (f'<rect x="32" y="40" width="80" height="48" rx="7" fill="none" stroke="{c}" stroke-width="7"/>'
                          + linha("M46 56 h4 M60 56 h4 M74 56 h4 M88 56 h4 M54 72 H90", c, 7))
G["chat_lateral"] = lambda c: (f'<rect x="32" y="34" width="80" height="56" rx="7" fill="none" stroke="{c}" stroke-width="7"/>'
                               + linha("M78 34 V90", c, 7) + linha("M88 50 H102 M88 62 H98", TERRA, 6))
# CLI
G["rewind"] = lambda c: linha("M50 40 A28 28 0 1 1 46 72 M50 40 L50 22 M50 40 L68 40", c)
G["sim"] = lambda c: linha("M40 62 L62 84 L104 40", VERDE, 10)
G["sim_sempre"] = lambda c: linha("M32 62 L50 80 L84 44 M62 80 L68 86 L108 44", VERDE, 9)
G["nao"] = lambda c: linha("M46 36 L98 88 M98 36 L46 88", TIJOLO, 10)
G["fundo_bg"] = lambda c: (f'<rect x="38" y="30" width="56" height="40" rx="6" fill="none" stroke="{CINZA}" stroke-width="6"/>'
                           + f'<rect x="50" y="44" width="56" height="40" rx="6" fill="{FUNDO}" stroke="{c}" stroke-width="7"/>'
                           + linha("M78 54 V74 M70 66 L78 74 L86 66", TERRA, 6))
G["editor"] = lambda c: linha("M46 90 L50 72 L88 34 L102 48 L64 86 Z M80 42 L94 56", c, 7)
G["transcricao"] = lambda c: linha("M40 36 H104 M40 52 H104 M40 68 H90 M40 84 H76", c, 7)
G["tarefas"] = lambda c: linha("M40 40 l6 6 l10 -10 M40 64 l6 6 l10 -10 M66 40 H104 M66 64 H104 M66 88 H96 M44 88 h4", c, 7)
G["guardar"] = lambda c: linha("M44 32 H100 V96 L72 80 L44 96 Z", c, 7)
G["limpar"] = lambda c: linha("M40 44 H104 M52 44 V92 H92 V44 M62 34 H82", c, 7)
# prompts
G["p_explicar"] = lambda c: texto("?", c, y=86, tam=64)
G["p_testar"] = lambda c: (linha("M40 36 L68 60 L40 84 Z", c, 7, fill="none") + linha("M76 66 L86 76 L106 52", VERDE, 8))
G["p_criar_testes"] = lambda c: linha("M60 32 H84 M64 32 V54 L44 90 H100 L80 54 V32 M52 76 H92", c, 7)
G["p_revisar"] = G["lupa"]
G["p_continuar"] = lambda c: linha("M40 36 L64 60 L40 84 M72 36 L96 60 L72 84", c, 10)
G["p_plano"] = G["plano"]
G["p_resumo"] = lambda c: linha("M38 38 H106 M38 56 H106 M38 74 H76", c, 8) + f'<circle cx="96" cy="80" r="8" fill="{c}"/>'
G["p_docs"] = lambda c: linha("M72 40 C60 32 44 32 34 36 V90 C44 86 60 86 72 94 C84 86 100 86 110 90 V36 C100 32 84 32 72 40 Z M72 40 V94", c, 6)
G["livre"] = lambda c: linha("M72 46 V74 M58 60 H86", CINZA, 6)

G["mic"] = lambda c: (f'<rect x="58" y="28" width="28" height="46" rx="14" fill="none" stroke="{c}" stroke-width="8"/>'
                     + linha("M46 60 C46 78 58 86 72 86 C86 86 98 78 98 60 M72 86 V96", c, 7))
G["mic_enviar"] = lambda c: (f'<rect x="40" y="28" width="24" height="40" rx="12" fill="none" stroke="{c}" stroke-width="7"/>'
                             + linha("M30 56 C30 72 40 80 52 80 C64 80 74 72 74 56 M52 80 V92", c, 6)
                             + linha("M84 70 H110 M98 58 L110 70 L98 82", TERRA, 8))
G["enviar"] = lambda c: linha("M72 94 V34 M48 56 L72 32 L96 56", c, 10)
G["chat"] = lambda c: linha("M34 36 H110 V80 H66 L46 96 V80 H34 Z", c, 8)
G["cowork"] = lambda c: (f'<rect x="32" y="34" width="34" height="26" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                         + f'<rect x="78" y="34" width="34" height="26" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                         + f'<rect x="32" y="70" width="34" height="26" rx="5" fill="none" stroke="{c}" stroke-width="7"/>'
                         + f'<rect x="78" y="70" width="34" height="26" rx="5" fill="{TERRA}" stroke="{TERRA}" stroke-width="7"/>')
G["code"] = lambda c: linha("M56 36 L32 62 L56 88 M88 36 L112 62 L88 88", c, 9) + linha("M80 32 L64 92", TERRA, 7)
G["radial"] = lambda c: "".join(
    f'<path d="M72 60 L{72+38*__import__("math").sin(i*0.7854+0.08):.1f} {60-38*__import__("math").cos(i*0.7854+0.08):.1f} A38 38 0 0 1 {72+38*__import__("math").sin((i+1)*0.7854-0.08):.1f} {60-38*__import__("math").cos((i+1)*0.7854-0.08):.1f} Z" fill="{TERRA if i==1 else c}" opacity="{1 if i==1 else 0.55}"/>'
    for i in range(8)) + f'<circle cx="72" cy="60" r="16" fill="{FUNDO}"/>'
G["raio"] = lambda c: linha("M80 28 L48 68 H72 L64 98 L98 54 H74 Z", c, 7)


def gl(nome, cor=CREME):
    return G[nome](cor)


# ---------------- tipos de tecla ----------------
def controle(glifo, rotulo):
    return tecla(gl(glifo, CREME) + texto(rotulo), fundo=TERRA)


def ferramenta(glifo, rotulo):
    return tecla(gl(glifo, CREME) + texto(rotulo))


def resposta(glifo, rotulo):
    return tecla(gl(glifo) + texto(rotulo))


def comando(glifo, nome):
    return tecla(gl(glifo, CINZA) + texto(cmd(nome), tam=19 if len(nome) <= 7 else 16 if len(nome) <= 9 else 14))


def radial(nome, partes=None):
    """Fatia do menu radial (Janela pop-up de funções). A fatia aparece com uns 50 px na tela,
    então só a palavra, ocupando a tecla inteira. Palavras longas vão em duas linhas."""
    linhas = partes or [nome]
    maior = max(len(l) for l in linhas)
    tam = min(58, int(136 / (0.6 * maior)))
    if len(linhas) == 1:
        return tecla(texto(nome, CREME, y=72 + int(tam * 0.36), tam=tam)
                     + linha("M58 118 H86", TERRA, 7))
    a, b = linhas
    return tecla(texto(a, CREME, y=70, tam=tam) + texto(b, TERRA, y=70 + int(tam * 0.95), tam=tam))


def modelo_tecla(nome, numero):
    """Tecla de um modelo na pasta Modelo: o nome grande e o número do menu no canto."""
    tam = min(46, int(128 / (0.6 * len(nome))))
    return tecla(texto(nome, CREME, y=70 + int(tam * 0.36), tam=tam)
                 + linha("M58 104 H86", TERRA, 7)
                 + texto(str(numero), CINZA, y=34, tam=20, x=124, anchor="end"))


def esforco_tecla(nivel, rotulo):
    """Tecla de um nível de esforço (1 a 5): medidor com a parte até o nível em terracota e o ponteiro."""
    import math
    cx, cy, r = 72, 82, 40
    def ponto(ang, raio=r):
        a = math.radians(ang)
        return cx + raio * math.cos(a), cy - raio * math.sin(a)
    partes = []
    for i in range(5):  # cinco segmentos do arco, de 180 a 0 graus
        a0, a1 = 180 - i * 36 - 3, 180 - (i + 1) * 36 + 3
        (x0, y0), (x1, y1) = ponto(a0), ponto(a1)
        cor = TERRA if i < nivel else "#4A4640"
        partes.append(linha(f"M{x0:.1f} {y0:.1f} A{r} {r} 0 0 1 {x1:.1f} {y1:.1f}", cor, 9).replace('stroke-linecap="round"', 'stroke-linecap="butt"'))
    xa, ya = ponto(180 - (nivel - 0.5) * 36, 28)
    partes.append(linha(f"M{cx} {cy} L{xa:.1f} {ya:.1f}", CREME, 6))
    partes.append(f'<circle cx="{cx}" cy="{cy}" r="6" fill="{CREME}"/>')
    return tecla("".join(partes) + texto(rotulo, CREME, y=124, tam=19))


def navegacao(glifo, rotulo):
    return tecla(gl(glifo, TERRA) + texto(rotulo, tam=16), borda=TERRA)


def prompt(glifo, rotulo):
    # prompts: glifo terracota, aspas sutis no canto
    marca = texto("›", TERRA_ESC, y=34, tam=26, x=20, anchor="start")
    return tecla(marca + gl(glifo, TERRA) + texto(rotulo, tam=16), borda="#3A3733", borda_w=3)


def status(estado):
    cfg = {
        "trabalhando": (TERRA, CREME, "trabalhando", "cursor"),
        "esperando": (FUNDO, TERRA, "sua vez", "pergunta"),
        "pronto": (CREME, FUNDO, "pronto", "check"),
        "compactando": (FUNDO, CINZA, "compactando", "compactar"),
        "erro": (TIJOLO, CREME, "erro", "exclamacao"),
        "ocioso": ("#2B2A27", CINZA, "sem sessão", "cursor"),
    }[estado]
    fundo, cor, rotulo, gli = cfg
    if gli == "cursor":
        g = texto("&gt;", cor, y=86, tam=56, x=36, anchor="start") + f'<rect x="78" y="42" width="20" height="46" rx="3" fill="{cor}"/>'
    elif gli == "pergunta":
        g = texto("?", cor, y=88, tam=64)
    elif gli == "check":
        g = linha("M40 62 L62 84 L104 40", cor, 10)
    elif gli == "compactar":
        g = gl("compactar", cor)
    else:
        g = linha("M72 34 V70", cor, 11) + f'<circle cx="72" cy="88" r="7" fill="{cor}"/>'
    borda = TERRA if estado == "esperando" else None
    return tecla(g + texto(rotulo, cor if estado != "esperando" else CREME, tam=15 if len(rotulo) > 8 else 18),
                 fundo=fundo, borda=borda, borda_w=8)


def uso(janela, pct, reseta):
    """Exemplo de tecla ao vivo de limite de uso: janela, % usado, barra e tempo até zerar."""
    cor = TIJOLO if pct >= 80 else TERRA
    w = round(104 * pct / 100)
    return tecla(texto(janela, CINZA, y=34, tam=17, x=20, anchor="start")
                 + texto(f"{pct}%", CREME, y=78, tam=40)
                 + f'<rect x="20" y="90" width="104" height="10" rx="5" fill="#3A3733"/>'
                 + f'<rect x="20" y="90" width="{w}" height="10" rx="5" fill="{cor}"/>'
                 + texto(f"↺ {reseta}", CINZA, y=128, tam=16, peso=500))


def contexto(pct):
    """Exemplo de tecla ao vivo de contexto da sessão: anel com % usado."""
    import math
    a = 2 * math.pi * pct / 100
    x, y = 72 + 34 * math.sin(a), 60 - 34 * math.cos(a)
    large = 1 if pct > 50 else 0
    return tecla(f'<circle cx="72" cy="60" r="34" fill="none" stroke="#3A3733" stroke-width="10"/>'
                 + f'<path d="M72 26 A34 34 0 {large} 1 {x:.1f} {y:.1f}" fill="none" stroke="{TERRA}" stroke-width="10" stroke-linecap="round"/>'
                 + texto(f"{pct}%", CREME, y=68, tam=22)
                 + texto("contexto", CREME, y=126, tam=16))


def perfil(rotulo):
    """Ícone de perfil para o popup de predefinições."""
    g = texto("&gt;", CREME, y=80, tam=50, x=38, anchor="start") + f'<rect x="76" y="42" width="18" height="40" rx="3" fill="{CREME}"/>'
    return tecla(g + texto(rotulo, CREME, tam=18), fundo=TERRA)


def fundo_largo(nome, sub):
    """Fundo 458x196 da tela larga, pensado para o modo "Fundo sólido" do Studio."""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 458 196" width="458" height="196">'
            f'<rect width="458" height="196" fill="{FUNDO}"/>'
            f'<rect x="0" y="0" width="10" height="196" fill="{TERRA}"/>'
            + texto("&gt;", TERRA, y=124, tam=92, x=40, anchor="start")
            + f'<rect x="104" y="56" width="32" height="76" rx="4" fill="{TERRA}"/>'
            + texto(nome, CREME, y=96, tam=38, x=164, anchor="start")
            + texto(sub, CINZA, y=136, tam=26, peso=500, x=164, anchor="start")
            + "</svg>")


ICONES = {
    # ícone da ação "Comandos no dial" do plugin: anel do dial com setas de girar
    "dial-comandos": tecla('<circle cx="72" cy="62" r="30" fill="none" stroke="#F0EEE6" stroke-width="8"/>'
                           + linha("M30 40 A48 48 0 0 1 52 18", TERRA, 7) + linha("M52 18 L40 16 M52 18 L48 30", TERRA, 7)
                           + linha("M114 84 A48 48 0 0 1 92 106", TERRA, 7) + linha("M92 106 L104 108 M92 106 L96 94", TERRA, 7)
                           + texto("comandos", CINZA, y=128, tam=16)),
    "radial-compact": radial("compact", ["com", "pact"]),
    "radial-clear": radial("clear", ["cle", "ar"]),
    "radial-context": radial("context", ["con", "text"]),
    "radial-usage": radial("usage", ["us", "age"]),
    "radial-review": radial("review", ["re", "view"]),
    "radial-simplify": radial("simplify", ["simp", "lify"]),
    "radial-resume": radial("resume", ["re", "sume"]),
    "radial-commit": radial("commit", ["com", "mit"]),
    # comum / desktop página 1
    "parar": controle("parar", "parar"),
    "nova-sessao": controle("mais", "nova"),
    "modo": controle("modo", "modo"),
    "modelo": controle("modelo", "modelo"),
    "esforco": controle("esforco", "esforço"),
    "plano": tecla(gl("plano", CREME) + texto(cmd("plan").replace(TERRA, TERRA_ESC), tam=19), fundo=TERRA),
    "diff": ferramenta("diff", "diff"),
    "terminal": ferramenta("terminal", "terminal"),
    "navegador": ferramenta("navegador", "browser"),
    "print": ferramenta("print", "print"),
    "colar": ferramenta("colar", "colar"),
    "chat-lateral": ferramenta("chat_lateral", "lateral"),
    "nav-comandos": navegacao("seta_dir", "comandos"),
    # Pasta de comandos: um conjunto de cartões empilhados, o da frente com "/".
    "pasta-comandos": tecla(
        '<rect x="44" y="20" width="64" height="58" rx="10" fill="none" stroke="#5C574F" stroke-width="5"/>'
        '<rect x="38" y="28" width="64" height="58" rx="10" fill="#2E2B27" stroke="#8A8578" stroke-width="5"/>'
        '<rect x="30" y="36" width="70" height="62" rx="11" fill="#1F1E1C" stroke="#D97757" stroke-width="6"/>'
        + linha("M73 48 L57 86", CREME, 9)
        + texto("comandos", CREME, y=126, tam=17), borda=TERRA),
    # Pasta Modelo: um modelo por tecla (número do menu Ctrl/Cmd+Shift+I) e um nível de esforço por tecla
    "pasta-modelo": tecla(
        '<rect x="44" y="20" width="64" height="58" rx="10" fill="none" stroke="#5C574F" stroke-width="5"/>'
        '<rect x="38" y="28" width="64" height="58" rx="10" fill="#2E2B27" stroke="#8A8578" stroke-width="5"/>'
        '<rect x="30" y="36" width="70" height="62" rx="11" fill="#1F1E1C" stroke="#D97757" stroke-width="6"/>'
        + linha("M44 84 A21 21 0 0 1 86 84", CREME, 6) + linha("M65 84 L76 70", TERRA, 6)
        + '<circle cx="65" cy="84" r="4" fill="#F0EEE6"/>'
        + texto("modelo", CREME, y=126, tam=17), borda=TERRA),
    "modelo-opus": modelo_tecla("opus", 1),
    "modelo-fable": modelo_tecla("fable", 2),
    "modelo-sonnet": modelo_tecla("sonnet", 3),
    "modelo-haiku": modelo_tecla("haiku", 4),
    **{f"esforco-{i}": esforco_tecla(i, r) for i, r in enumerate(["baixo", "médio", "alto", "extra", "máx"], 1)},
    "menu-modelo": ferramenta("modelo", "menu"),
    # desktop página 2
    "cmd-compact": comando("compactar", "compact"),
    "cmd-context": comando("contexto", "context"),
    "cmd-usage": comando("uso", "usage"),
    "cmd-code-review": comando("lupa", "review"),
    "cmd-simplify": comando("simplificar", "simplify"),
    "cmd-security-review": comando("escudo", "security"),
    "commit": ferramenta("commit", "commit"),
    "abrir-pr": ferramenta("pr", "abrir PR"),
    "cmd-pr-comments": comando("comentario", "pr-com"),
    "cmd-init": comando("init", "init"),
    "atalhos": ferramenta("teclado", "atalhos"),
    "nav-sessao": navegacao("seta_esq", "sessão"),
    "sessao-anterior": ferramenta("sessao_ant", "anterior"),
    "sessao-proxima": ferramenta("sessao_prox", "próxima"),
    "nav-prompts": navegacao("seta_dir", "prompts"),
    # desktop página 3
    "p-explicar": prompt("p_explicar", "explicar"),
    "p-testar": prompt("p_testar", "testar"),
    "p-criar-testes": prompt("p_criar_testes", "testes"),
    "p-revisar": prompt("p_revisar", "revisar"),
    "p-continuar": prompt("p_continuar", "continue"),
    "p-plano": prompt("p_plano", "plano 1º"),
    "p-resumo": prompt("p_resumo", "resumo"),
    "p-docs": prompt("p_docs", "docs"),
    "p-livre": prompt("livre", "livre"),
    "nav-comandos-volta": navegacao("seta_esq", "comandos"),
    "nav-sessao-inicio": navegacao("seta_esq2", "sessão"),
    # CLI
    "rewind": controle("rewind", "rewind"),
    "sim": resposta("sim", "sim"),
    "sim-sempre": resposta("sim_sempre", "sempre"),
    "nao": resposta("nao", "não"),
    "segundo-plano": ferramenta("fundo_bg", "fundo"),
    "editor": ferramenta("editor", "editor"),
    "transcricao": ferramenta("transcricao", "transcr."),
    "tarefas": ferramenta("tarefas", "tarefas"),
    "guardar-prompt": ferramenta("guardar", "guardar"),
    "cmd-clear": comando("limpar", "clear"),
    "cmd-resume": comando("rewind", "resume"),
    # status (estados do plugin claude-status)
    **{f"status-{e}": status(e) for e in ["trabalhando", "esperando", "pronto", "compactando", "erro", "ocioso"]},
    # perfis (popup de predefinições)
    "perfil-desktop": perfil("desktop"),
    "perfil-cli": perfil("cli"),
    # v6: teclas ao vivo (desenhadas pelo plugin; aqui, exemplos)
    "uso-5h": uso("5h", 42, "1h20"),
    "uso-semana": uso("sem", 18, "4d"),
    "uso-contexto": contexto(63),
    "nav-voltar": navegacao("seta_esq", "voltar"),
    "comandos-radial": ferramenta("radial", "comandos"),
    # v5: página única
    "falar": controle("mic", "falar"),
    "falar-enviar": controle("mic_enviar", "falar+env"),
    "enviar": ferramenta("enviar", "enviar"),
    "modo-chat": ferramenta("chat", "chat"),
    "modo-cowork": ferramenta("cowork", "cowork"),
    "modo-code": ferramenta("code", "code"),
    "quick-entry": ferramenta("raio", "rápido"),
}

LARGOS = {
    "tela-larga-desktop": fundo_largo("claude code", "desktop"),
    "tela-larga-cli": fundo_largo("claude code", "cli · warp"),
}


if __name__ == "__main__":
    SVG.mkdir(exist_ok=True)
    for nome, conteudo in {**ICONES, **LARGOS}.items():
        (SVG / f"{nome}.svg").write_text(conteudo, encoding="utf-8")
    print(f"{len(ICONES)} ícones + {len(LARGOS)} fundos em {SVG}")
