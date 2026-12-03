"""Gera os perfis do Ulanzi Studio (.ulanziDeckProfile) do Claude Code, app desktop.

Saída (em perfis/claude-code/saida/, fora do Git):
    Claude Code - D200H - macOS.ulanziDeckProfile
    Claude Code - D100H - macOS.ulanziDeckProfile
    Claude Code - D200H - Windows.ulanziDeckProfile
    Claude Code - D100H - Windows.ulanziDeckProfile

Uso:
    python3 gerar_perfil.py                 # usa dispositivos.local.json se existir
    python3 gerar_perfil.py --d200h <uuid> --d100h <uuid>

O formato está descrito em docs/formato-perfil.md. As teclas seguem o plano v6
(simulador/dados.py). O que ainda não foi calibrado com um perfil exportado do Studio
está marcado com "CALIBRAR".
"""
import argparse
import io
import json
import uuid
import zipfile
from pathlib import Path

from PIL import Image

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
PNG = RAIZ / "icones" / "claude-code" / "png"
SAIDA = AQUI / "saida"
LOCAL = AQUI / "dispositivos.local.json"

# Namespace fixo: os mesmos IDs saem a cada geração, então reimportar substitui em vez de duplicar.
NS = uuid.UUID("6b3f2c1e-5a4d-4e8b-9c7f-0d1e2f3a4b5c")
def uid(*partes):
    return str(uuid.uuid5(NS, "/".join(partes)))

SISTEMA = {"Name": "Sistema", "UUID": "com.ulanzi.deck.system", "Version": "1.0"}
POP = {"Name": "POP", "UUID": "com.ulanzi.deck.popkey", "Version": "1.0"}
PLUGIN = {"Name": "Claude Status", "UUID": "com.evandrobm.ulanzi.claudestatus", "Version": "0.3.8"}

# ---------------------------------------------------------------- atalhos
# Atalho neutro: (modificadores, tecla). Modificadores: "cmd" vira Cmd no Mac e Ctrl no Windows.
MAC_SIMB = {"ctrl": "⌃", "alt": "⌥", "shift": "⇧", "cmd": "⌘"}
MAC_ORDEM = ["ctrl", "alt", "shift", "cmd"]  # ordem que o Studio do Mac grava (ex.: "⇧ ⌘ 5")
# CALIBRAR: nomes de teclas especiais. Seguem os nomes do Qt (o Studio é feito em Qt).
TECLA = {
    "mac": {"enter": "↩", "esc": "⎋", "up": "↑", "down": "↓", "pgup": "⇞", "pgdown": "⇟"},
    "windows": {"enter": "Return", "esc": "Esc", "up": "Up", "down": "Down", "pgup": "PgUp", "pgdown": "PgDown"},
}

def atalho(so, mods, tecla):
    tecla = TECLA[so].get(tecla, tecla.upper() if len(tecla) == 1 else tecla)
    if so == "mac":
        return " ".join([MAC_SIMB[m] for m in MAC_ORDEM if m in mods] + [tecla])
    nomes = {"cmd": "Ctrl", "ctrl": "Ctrl", "alt": "Alt", "shift": "Shift", "win": "Win"}
    ordem = ["win", "ctrl", "cmd", "alt", "shift"]
    return "+".join([nomes[m] for m in ordem if m in mods] + [tecla])

# Falar: ditado do próprio app Claude (Cmd+D no Mac: um toque começa, outro termina e transcreve).
# No Windows é Ctrl+D (confirmado pelo Evandro em 01/12/2026).
def falar(so):
    return atalho(so, ["cmd"], "d")

# ---------------------------------------------------------------- ações
def view(icone=None, texto=None):
    v = {}
    if icone:
        v["Icon"] = f"Images/{icone}.png"
        v["IconRel"] = f"Images/{icone}.png"
    if texto is not None:
        v["Text"] = texto
    return [v]

def hotkey(id_, nome, hk, icone=None, texto=""):
    return {"Action": "com.ulanzi.ulanzideck.system.hotkey", "ActionID": id_, "ActionParam": {"Hotkey": hk},
            "LinkedTitle": True, "Name": nome, "Plugin": SISTEMA, "State": 0, "ViewParam": view(icone, texto)}

def texto(id_, nome, txt, enter=True, icone=None, rotulo=None):
    return {"Action": "com.ulanzi.ulanzideck.system.text", "ActionID": id_, "ActionParam": {"Text": txt, "Enter": enter},
            "LinkedTitle": True, "Name": nome, "Plugin": SISTEMA, "State": 0, "ViewParam": view(icone, rotulo)}

def plugin(id_, acao, nome, icone, param=None, titulo=""):
    return {"Action": f"com.evandrobm.ulanzi.claudestatus.{acao}", "ActionID": id_, "ActionParam": param or {},
            "LinkedTitle": True, "Name": nome, "Plugin": PLUGIN, "State": 0, "ViewParam": view(icone, titulo)}

# Menu radial "Comandos": 8 fatias que digitam o comando e dão Enter.
# Ícones próprios das fatias (radial-*): só a palavra, grande, porque a fatia aparece pequena na tela.
RADIAL = [("/compact", "radial-compact"), ("/clear", "radial-clear"), ("/context", "radial-context"), ("/usage", "radial-usage"),
          ("/code-review", "radial-review"), ("/simplify", "radial-simplify"), ("/resume", "radial-resume"),
          ("Faça commit das mudanças", "radial-commit")]

def comandos(id_, pre):
    fatias = []
    for i, (txt, ic) in enumerate(RADIAL):
        nome = txt if txt.startswith("/") else "Commit"
        fatias.append(texto(uid(pre, "radial", str(i)), nome, txt, True, ic, ""))
    return {"Action": "com.ulanzi.deck.popkey.pop", "ActionID": id_, "ActionParam": {"Actions": fatias},
            "LinkedTitle": True, "Name": "Comandos", "Plugin": POP, "ViewParam": view("comandos-radial", "")}

# Comandos no D200H:
#   "pasta" (padrão, ideia do Evandro em 01/12/2026): a tecla abre uma pasta com um comando por tecla, letra grande;
#   "dial": tecla do plugin que mostra o comando escolhido girando o dial do D100H;
#   "roda": Janela pop-up de funções do Studio (fatias pequenas, só com o mouse).
MODO_COMANDOS = "pasta"
PAGINA_PASTA = {"Name": "Página", "UUID": "com.ulanzi.deck.page", "Version": "1.0"}

# AutoReturnAfterAction: opção "Voltar automaticamente à página anterior após concluir uma função nesta página"
# (campo visto no perfil exportado pelo Evandro em 01/12/2026).
def pasta(id_, nome, pasta_uuid, icone, volta_sozinha=True):
    return {"Action": "com.ulanzi.ulanzideck.page.folder", "ActionID": id_,
            "ActionParam": {"AutoReturnAfterAction": volta_sozinha, "ProfileUUID": pasta_uuid},
            "LinkedTitle": True, "Name": nome, "Plugin": PAGINA_PASTA, "ViewParam": view(icone)}

def voltar(id_):
    return {"Action": "com.ulanzi.ulanzideck.page.back", "ActionID": id_, "ActionParam": {},
            "LinkedTitle": True, "Name": "Voltar", "Plugin": PAGINA_PASTA, "ViewParam": view("nav-voltar")}

def pagina_comandos(so, p, tela_larga):
    """Pasta Comandos do D200H: um comando por tecla nas duas linhas de cima; embaixo Voltar
    (última tecla da esquerda, pedido do Evandro), Uso e Contexto para consulta."""
    k = lambda pos: uid(p, "pasta", pos)
    posicoes = ["0_0", "1_0", "2_0", "3_0", "4_0", "0_1", "1_1", "2_1"]
    teclas = {"0_2": voltar(k("0_2"))}
    for pos, (txt, ic) in zip(posicoes, RADIAL):
        nome = txt if txt.startswith("/") else "Commit"
        teclas[pos] = texto(k(pos), nome, txt, True, ic, "")
    teclas["1_2"] = plugin(k("1_2"), "uso", "Uso do plano", "uso-5h")
    teclas["2_2"] = plugin(k("2_2"), "contexto", "Contexto", "uso-contexto")
    teclas["3_2"] = dict(tela_larga, ActionID=k("3_2"))
    teclas["Icon"] = {}  # os perfis exportados trazem essa chave vazia nas páginas de pasta
    return {"Controllers": [{"Actions": {}, "Type": "Encoder"}, {"Actions": teclas, "Type": "Keypad"}],
            "Icon": "", "Name": "Comandos"}

# Pastas Modelo, Esforço e Modo (pedido do Evandro em 01/12/2026): todas no mesmo padrão. Cada tecla abre
# o menu do app e aperta o número da opção (ação "Opção de menu" do plugin). O ícone é só o número; o nome
# fica no título da tecla, que dá para editar no Studio quando o app mudar (ex.: versão nova de um modelo).
# Ordem dos menus vista no app em 01/12/2026. Esforço e Modo só existem na aba Code: o plugin apaga essas
# teclas fora dela (no Windows; no Mac ainda ficam acesas).
MENUS = {
    "modelo": {"nome": "Modelo", "atalho": (["cmd", "shift"], "i"),
               "opcoes": ["Opus 5.5", "Fable 5.2", "Sonnet 5.5", "Haiku 5.5"]},
    # Esforço: o número troca o modelo mesmo com o menu de esforço aberto (teste do Evandro em 01/12/2026).
    # Funcionam as setas (lista circular: Baixo, Médio, Alto, Extra, Máx, Ultracode) e o Enter/Espaço; o destaque
    # começa no nível atual. Diminuir/Aumentar = seta + Enter num toque, e a pasta volta sozinha (pedido do Evandro).
    "esforco": {"nome": "Esforço", "atalho": (["cmd", "shift"], "e"),
                "navegar": [("subir", "Diminuir"), ("descer", "Aumentar")]},
    "modo": {"nome": "Modo", "atalho": (["cmd", "shift"], "m"),
             "opcoes": ["Automático", "Manual", "Aceitar\nedições", "Planejar"]},
}

def pagina_menu(so, p, menu, tela_larga):
    """Opções na linha de cima. Ao entrar na pasta, o plugin já abre o menu do app ("abrePasta", pedido do
    Evandro em 01/12/2026); as teclas só apertam o número ou as setas. Sair pelo Voltar fecha o menu (Esc)."""
    m = MENUS[menu]
    k = lambda pos: uid(p, f"pasta-{menu}", pos)
    teclas = {}
    for i, (tipo, nome) in enumerate(m.get("navegar", [])):
        pos = f"{i}_0"
        param = {"menu": menu, "navegar": tipo, "abrePasta": True}
        teclas[pos] = plugin(k(pos), "menu", f"{m['nome']}: {nome}", f"{menu}-{tipo}", param, nome)
    for i, nome in enumerate(m.get("opcoes", [])):
        pos = f"{i}_0"
        rotulo = nome.replace("\n", " ")
        teclas[pos] = plugin(k(pos), "menu", f"{m['nome']}: {rotulo}", f"opcao-{menu}-{i + 1}", {"menu": menu, "opcao": i + 1, "abrePasta": True}, nome)
    teclas["0_2"] = voltar(k("0_2"))
    teclas["1_2"] = plugin(k("1_2"), "uso", "Uso do plano", "uso-5h")
    teclas["2_2"] = plugin(k("2_2"), "contexto", "Contexto", "uso-contexto")
    teclas["3_2"] = dict(tela_larga, ActionID=k("3_2"))
    teclas["Icon"] = {}
    return {"Controllers": [{"Actions": {}, "Type": "Encoder"}, {"Actions": teclas, "Type": "Keypad"}],
            "Icon": "", "Name": m["nome"]}

# Linha do meio do D200H: sessões à esquerda, os três menus juntos à direita (pedido do Evandro em 01/12/2026).
# Chat/Cowork/Code com Cmd/Ctrl+1/2/3 não servem: só trocam o item fixado (teste dele no Mac e no Windows).
def linha_do_meio(so, k, p):
    return {
        "0_1": hotkey(k("0_1"), "Sessão anterior", atalho(so, ["cmd", "shift"], "["), "sessao-anterior"),
        "1_1": hotkey(k("1_1"), "Próxima sessão", atalho(so, ["cmd", "shift"], "]"), "sessao-proxima"),
        **{pos: pasta(k(pos), MENUS[m]["nome"], uid(p, f"pasta-{m}"), f"pasta-{m}")
           for pos, m in [("2_1", "esforco"), ("3_1", "modo"), ("4_1", "modelo")]},
    }

# ---------------------------------------------------------------- D200H
def pagina_d200h(so):
    p = f"d200h/{so}"
    k = lambda pos: uid(p, pos)
    hk = lambda mods, t: atalho(so, mods, t)
    teclas = {
        "0_0": hotkey(k("0_0"), "Falar", falar(so), "falar"),
        "1_0": hotkey(k("1_0"), "Enviar", hk([], "enter"), "enviar"),
        "2_0": hotkey(k("2_0"), "Parar", hk([], "esc"), "parar"),
        "3_0": plugin(k("3_0"), "status", "Status", "status-trabalhando"),
        "4_0": hotkey(k("4_0"), "Nova sessão", hk(["cmd"], "n"), "nova-sessao"),
        **linha_do_meio(so, k, p),
        "0_2": (pasta(k("0_2"), "Comandos", uid(p, "pasta-comandos"), "pasta-comandos") if MODO_COMANDOS == "pasta"
                else plugin(k("0_2"), "comandos", "Comandos", "radial-compact") if MODO_COMANDOS == "dial"
                else comandos(k("0_2"), p)),
        "1_2": plugin(k("1_2"), "uso", "Uso do plano", "uso-5h"),
        "2_2": plugin(k("2_2"), "contexto", "Contexto", "uso-contexto"),
        # Tela larga: modo 2 = Fundo sólido com a imagem de ViewParam (1 = relógio, o padrão do Studio).
        "3_2": {"Action": "com.ulanzi.ulanzideck.smallwindow.window", "ActionID": k("3_2"),
                "ActionParam": {"SmallViewMode": 2}, "LinkedTitle": True, "Name": "Tela larga",
                "Plugin": {}, "ViewParam": view("tela-larga-desktop")},
    }
    pagina = {"Controllers": [{"Actions": {}, "Type": "Encoder"}, {"Actions": teclas, "Type": "Keypad"}],
              "Icon": "", "Name": "Claude"}
    pastas = {uid(p, "pasta-comandos"): pagina_comandos(so, p, teclas["3_2"])} if MODO_COMANDOS == "pasta" else {}
    for m in MENUS:
        pastas[uid(p, f"pasta-{m}")] = pagina_menu(so, p, m, teclas["3_2"])
    return pagina, pastas

# ---------------------------------------------------------------- D100H
# Posições do D100H (perfil padrão exportado + manual):
#   topo: 0_0 esquerdo, 1_0 centro, 2_0 direito
#   lateral esquerda: 0_1 superior, 2_1 inferior
#   lateral direita: 1_1 superior, 1_2 inferior
#   dial: Encoder 0_2
def knob(hk, func="func.custom"):
    # CALIBRAR: KnobFunc de um atalho personalizado (o perfil padrão só tem funções prontas, como func.mute).
    return {"Hotkey": hk, "KnobFunc": func}

def pagina_d100h(so):
    p = f"d100h/{so}"
    k = lambda pos: uid(p, pos)
    hk = lambda mods, t: atalho(so, mods, t)
    dial = {"Action": "com.ulanzi.dial.system.hotkey", "ActionID": k("dial"),
            "ActionParam": {
                "knob_rotate_right": knob(hk(["cmd", "shift"], "]")),   # próxima sessão
                "knob_rotate_left": knob(hk(["cmd", "shift"], "[")),    # sessão anterior
                "knob_press": knob(hk([], "enter")),                    # enviar / confirmar
                "knob_hold_right": knob(hk([], "down")),                # apertar + girar: anda no menu
                "knob_hold_left": knob(hk([], "up")),
            },
            "LinkedTitle": True, "Name": "Sessões", "State": 0, "ViewParam": [{"IconRel": "", "Text": "Sessões"}]}
    if MODO_COMANDOS == "dial":
        # Ação do plugin: girar escolhe o comando, apertar roda, girar apertado troca de sessão.
        dial = plugin(k("dial"), "dial", "Comandos no dial", "dial-comandos")
    botoes = {
        "0_0": hotkey(k("0_0"), "Parar", hk([], "esc"), None, "Parar"),
        "1_0": hotkey(k("1_0"), "Falar", falar(so), None, "Falar"),
        "2_0": hotkey(k("2_0"), "Modo", hk(["cmd", "shift"], "m"), None, "Modo"),
        "0_1": hotkey(k("0_1"), "Colar", hk(["cmd"], "v"), None, "Colar"),
        "2_1": hotkey(k("2_1"), "Code", hk(["cmd"], "3"), None, "Code"),
        "1_1": texto(k("1_1"), "/compact", "/compact", True, None, "/compact"),
        "1_2": hotkey(k("1_2"), "Nova sessão", hk(["cmd"], "n"), None, "Nova sessão"),
    }
    return {"Controllers": [{"Actions": {"0_2": dial}, "Type": "Encoder"}, {"Actions": botoes, "Type": "Keypad"}],
            "Icon": "", "Name": "Claude"}, {}

# ---------------------------------------------------------------- empacotar
def icones_usados(pagina):
    out = set()
    def ver(a):
        for v in a.get("ViewParam", []):
            if v.get("Icon"):
                out.add(Path(v["Icon"]).stem)
        for sub in (a.get("ActionParam") or {}).get("Actions", []) or []:
            ver(sub)
    for c in pagina["Controllers"]:
        for a in c["Actions"].values():
            if isinstance(a, dict):
                ver(a)
    return sorted(out)

def icone_perfil():
    im = Image.open(PNG / "status-trabalhando.png").convert("RGBA").resize((48, 48), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "PNG")
    return b.getvalue()

def empacotar(destino, modelo, dev_uuid, versao, paginas, chave):
    pagina, pastas = paginas
    pid = uid("perfil", chave)
    pag = uid("pagina", chave)
    raiz = f"{pid}.ulanziProfile/"
    manifest = {"Device": {"Model": modelo, "UUID": dev_uuid}, "Icon": "icon_claude.png", "Name": "Claude Code",
                "Pages": {"Current": pag, "Pages": [pag]}, "Version": versao}
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        dirs = [raiz, raiz + "Profiles/", raiz + f"Profiles/{pag}/", raiz + f"Profiles/{pag}/Files/", raiz + f"Profiles/{pag}/Images/"]
        for d in dirs:
            z.writestr(zipfile.ZipInfo(d), b"")
        z.writestr(raiz + "manifest.json", json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))
        z.writestr(raiz + "icon_claude.png", icone_perfil())
        z.writestr(raiz + f"Profiles/{pag}/manifest.json", json.dumps(pagina, ensure_ascii=False, separators=(",", ":")))
        for nome in icones_usados(pagina):
            z.write(PNG / f"{nome}.png", raiz + f"Profiles/{pag}/Images/{nome}.png")
        # Pastas: páginas em Profiles/ que não entram em Pages.Pages.
        for puid, ppag in pastas.items():
            for d in [f"Profiles/{puid}/", f"Profiles/{puid}/Files/", f"Profiles/{puid}/Images/"]:
                z.writestr(zipfile.ZipInfo(raiz + d), b"")
            z.writestr(raiz + f"Profiles/{puid}/manifest.json", json.dumps(ppag, ensure_ascii=False, separators=(",", ":")))
            for nome in icones_usados(ppag):
                z.write(PNG / f"{nome}.png", raiz + f"Profiles/{puid}/Images/{nome}.png")
    destino.write_bytes(b"#Version: 2\n" + buf.getvalue())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--d200h", help="UUID do D200H (está no manifest.json de um perfil exportado)")
    ap.add_argument("--d100h", help="UUID do D100H")
    ap.add_argument("--repo", action="store_true",
                    help="gera as versões publicadas no Git (macos/ e windows/), sem o número de série dos aparelhos")
    a = ap.parse_args()
    local = json.loads(LOCAL.read_text()) if LOCAL.exists() and not a.repo else {}
    d200h = "" if a.repo else (a.d200h or local.get("D200H", ""))
    d100h = "" if a.repo else (a.d100h or local.get("D100H", ""))
    SAIDA.mkdir(exist_ok=True)
    for so, nome_so, pasta_repo in [("mac", "macOS", "macos"), ("windows", "Windows", "windows")]:
        destino = (AQUI / pasta_repo) if a.repo else SAIDA
        empacotar(destino / f"Claude Code - D200H - {nome_so}.ulanziDeckProfile", "D200H", d200h, 2, pagina_d200h(so), f"d200h-{so}")
        empacotar(destino / f"Claude Code - D100H - {nome_so}.ulanziDeckProfile", "Dial", d100h, "2.0", pagina_d100h(so), f"d100h-{so}")
    for pasta in ([AQUI / "macos", AQUI / "windows"] if a.repo else [SAIDA]):
        for f in sorted(pasta.glob("*.ulanziDeckProfile")):
            print(f"{pasta.name}/{f.name}  ({f.stat().st_size // 1024} KB)")

if __name__ == "__main__":
    main()
