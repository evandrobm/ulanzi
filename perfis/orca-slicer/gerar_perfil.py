"""Gera os perfis do Ulanzi Studio (.ulanziDeckProfile) do Orca Slicer.

Saída (em perfis/orca-slicer/saida/, fora do Git porque leva o número de série dos aparelhos):
    Orca Slicer - D200H - macOS.ulanziDeckProfile
    Orca Slicer - D100H - macOS.ulanziDeckProfile
    Orca Slicer - D200H - Windows.ulanziDeckProfile
    Orca Slicer - D100H - Windows.ulanziDeckProfile

Uso:
    python3 gerar_perfil.py                  # usa dispositivos.local.json se existir
    python3 gerar_perfil.py --d200h <serial> --d100h <serial>
    python3 gerar_perfil.py --sem-plugin     # tecla da impressora vira "Fila de envio" (nativa)

Atalhos tirados do código do Orca Slicer 2.5 (src/slic3r/GUI/Shortcuts.cpp, tabela shortcut_table).
No Mac o Orca usa Cmd onde o Windows usa Ctrl, menos a troca de aba (Control físico + Tab).
Formato do arquivo em docs/formato-perfil.md. O que ainda não foi calibrado está marcado com "CALIBRAR".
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
PNG = RAIZ / "icones" / "orca-slicer" / "png"
SAIDA = AQUI / "saida"
LOCAL = AQUI / "dispositivos.local.json"
LOCAL_CLAUDE = RAIZ / "perfis" / "claude-code" / "dispositivos.local.json"

NOME = "Orca Slicer"
# Namespace fixo: os mesmos IDs saem a cada geração, então reimportar substitui em vez de duplicar.
NS = uuid.UUID("0f3a9e52-7c1d-4b6e-8a2f-5d9c3b1e7a40")
def uid(*partes):
    return str(uuid.uuid5(NS, "/".join(partes)))

SISTEMA = {"Name": "Sistema", "UUID": "com.ulanzi.deck.system", "Version": "1.0"}
PAGINA = {"Name": "Página", "UUID": "com.ulanzi.deck.page", "Version": "1.0"}
PLUGIN = {"Name": "Impressora 3D", "UUID": "com.evandrobm.ulanzi.impressora3d", "Version": "0.1.1"}

# ---------------------------------------------------------------- atalhos
# Atalho neutro: (modificadores, tecla). "cmd" vira Cmd no Mac e Ctrl no Windows; "ctrl" é o Control físico.
MAC_SIMB = {"ctrl": "⌃", "alt": "⌥", "shift": "⇧", "cmd": "⌘"}
MAC_ORDEM = ["ctrl", "alt", "shift", "cmd"]  # ordem que o Studio do Mac grava (ex.: "⇧ ⌘ 5")
# Windows: Return e Esc confirmados no teste de 01/12/2026 (perfil Claude Code). Os outros seguem os nomes do Qt
# (o Studio é feito em Qt). CALIBRAR: setas, Tab e os símbolos do Mac.
TECLA = {
    "mac": {"enter": "↩", "esc": "⎋", "tab": "⇥", "up": "↑", "down": "↓", "left": "←", "right": "→"},
    "windows": {"enter": "Return", "esc": "Esc", "tab": "Tab", "up": "Up", "down": "Down", "left": "Left", "right": "Right"},
}

def atalho(so, mods, tecla):
    tecla = TECLA[so].get(tecla, tecla.upper() if len(tecla) == 1 else tecla)
    if so == "mac":
        return " ".join([MAC_SIMB[m] for m in MAC_ORDEM if m in mods] + [tecla])
    nomes = {"cmd": "Ctrl", "ctrl": "Ctrl", "alt": "Alt", "shift": "Shift"}
    ordem = ["ctrl", "cmd", "alt", "shift"]
    return "+".join([nomes[m] for m in ordem if m in mods] + [tecla])

# Tudo o que o perfil usa do Orca. (nome, modificadores, tecla, ícone). Teclas de uma letra só funcionam com a
# vista 3D em foco (clique no modelo ou na mesa antes); as com Cmd/Ctrl funcionam em qualquer lugar da janela.
A = {
    # fluxo
    "importar":   ("Importar modelo",        ["cmd"], "i", "importar"),
    "organizar":  ("Organizar tudo",         [], "a", "organizar"),
    "orientar":   ("Orientar automático",    [], "q", "orientar"),
    "fatiar":     ("Fatiar placa",           ["cmd"], "r", "fatiar"),
    "imprimir":   ("Imprimir placa",         ["cmd", "shift"], "g", "imprimir"),
    # objeto
    "girar":      ("Girar",                  [], "r", "girar"),
    "escala":     ("Escala",                 [], "s", "escala"),
    "apoiar":     ("Apoiar face na mesa",    [], "f", "apoiar"),
    "cortar":     ("Cortar",                 [], "c", "cortar"),
    "previa":     ("Preparar / Prévia",      [], "tab", "previa"),
    # pasta Ferramentas
    "mover":      ("Mover",                  [], "m", "mover"),
    "suportes":   ("Pintar suportes",        [], "l", "suportes"),
    "costura":    ("Pintar costura",         [], "p", "costura"),
    "fuzzy":      ("Pintar fuzzy skin",      [], "h", "pele"),
    "texto":      ("Texto em relevo",        [], "t", "texto"),
    "medir":      ("Medir",                  [], "u", "medir"),
    "booleana":   ("Booleana",               [], "b", "booleana"),
    "montar":     ("Montar",                 [], "y", "montar"),
    "orelhas":    ("Orelhas de brim",        [], "e", "orelhas"),
    "clonar":     ("Clonar",                 ["cmd"], "k", "clonar"),
    "recarregar": ("Recarregar do disco",    ["cmd", "shift"], "r", "recarregar"),
    # pasta Vista
    "v-padrao":   ("Vista padrão",           ["cmd"], "0", "vista-padrao"),
    "v-cima":     ("Vista de cima",          ["cmd"], "1", "vista-cima"),
    "v-baixo":    ("Vista de baixo",         ["cmd"], "2", "vista-baixo"),
    "v-frente":   ("Vista de frente",        ["cmd"], "3", "vista-frente"),
    "v-tras":     ("Vista de trás",          ["cmd"], "4", "vista-tras"),
    "v-esquerda": ("Vista da esquerda",      ["cmd"], "5", "vista-esquerda"),
    "v-direita":  ("Vista da direita",       ["cmd"], "6", "vista-direita"),
    "v-placa":    ("Vista da placa",         ["cmd"], "7", "vista-placa"),
    "rotulos":    ("Rótulos dos objetos",    ["cmd"], "e", "rotulos"),
    "malha":      ("Malha (wireframe)",      ["cmd", "shift"], "enter", "wireframe"),
    # D100H e extras
    "fila":       ("Fila de envio",          ["cmd"], "j", "imprimir"),
    "salvar":     ("Salvar projeto",         ["cmd"], "s", None),
    "desfazer":   ("Desfazer",               ["cmd"], "z", None),
    "refazer":    ("Refazer",                ["cmd"], "y", None),
    "camada":     ("Camada única",           [], "l", "camada-unica"),
    "ir-camada":  ("Ir para a camada",       ["shift"], "g", None),
}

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

def acao(so, id_, chave, texto=""):
    nome, mods, tecla, icone = A[chave]
    return hotkey(id_, nome, atalho(so, mods, tecla), icone, texto)

def pasta(id_, nome, pasta_uuid, icone, volta_sozinha=True):
    # AutoReturnAfterAction: "Voltar automaticamente à página anterior após concluir uma função nesta página".
    return {"Action": "com.ulanzi.ulanzideck.page.folder", "ActionID": id_,
            "ActionParam": {"AutoReturnAfterAction": volta_sozinha, "ProfileUUID": pasta_uuid},
            "LinkedTitle": True, "Name": nome, "Plugin": PAGINA, "ViewParam": view(icone)}

def voltar(id_):
    return {"Action": "com.ulanzi.ulanzideck.page.back", "ActionID": id_, "ActionParam": {},
            "LinkedTitle": True, "Name": "Voltar", "Plugin": PAGINA, "ViewParam": view("voltar")}

def tela_larga(id_):
    # Modo 2 = Fundo sólido com a imagem de ViewParam (1 = relógio, o padrão do Studio).
    return {"Action": "com.ulanzi.ulanzideck.smallwindow.window", "ActionID": id_,
            "ActionParam": {"SmallViewMode": 2}, "LinkedTitle": True, "Name": "Tela larga",
            "Plugin": {}, "ViewParam": view("tela-larga-orca")}

def impressora(so, id_, com_plugin):
    """Tecla ao vivo da impressora (plugin impressora-3d). Sem o plugin, vira a Fila de envio do Orca."""
    if not com_plugin:
        return acao(so, id_, "fila")
    return {"Action": "com.evandrobm.ulanzi.impressora3d.status", "ActionID": id_, "ActionParam": {},
            "LinkedTitle": True, "Name": "Impressora", "Plugin": PLUGIN, "State": 0,
            "ViewParam": view("impressora-neutro", "")}

def pagina(teclas, nome, pasta_=False):
    if pasta_:
        teclas["Icon"] = {}  # os perfis exportados trazem essa chave vazia nas páginas de pasta
    return {"Controllers": [{"Actions": {}, "Type": "Encoder"}, {"Actions": teclas, "Type": "Keypad"}],
            "Icon": "", "Name": nome}

# ---------------------------------------------------------------- D200H
#   0_0 0_1 ... posição = "<coluna>_<linha>"; a tela larga é 3_2 (ocupa 3_2 e 4_2).
PRINCIPAL = [["importar", "organizar", "orientar", "fatiar", "imprimir"],
             ["girar", "escala", "apoiar", "cortar", "previa"]]
FERRAMENTAS = [["mover", "suportes", "costura", "fuzzy", "texto"],
               ["medir", "booleana", "montar", "orelhas", "clonar"]]
VISTA = [["v-padrao", "v-cima", "v-frente", "v-esquerda", "v-direita"],
         ["v-baixo", "v-tras", "v-placa", "rotulos", "malha"]]

def grade(so, k, linhas):
    return {f"{c}_{l}": acao(so, k(f"{c}_{l}"), chave) for l, linha in enumerate(linhas) for c, chave in enumerate(linha)}

def paginas_d200h(so, com_plugin):
    p = f"d200h/{so}"
    k = lambda pos: uid(p, pos)
    teclas = {
        **grade(so, k, PRINCIPAL),
        "0_2": pasta(k("0_2"), "Ferramentas", uid(p, "pasta-ferramentas"), "pasta-ferramentas"),
        "1_2": pasta(k("1_2"), "Vista", uid(p, "pasta-vista"), "pasta-vista"),
        "2_2": impressora(so, k("2_2"), com_plugin),
        "3_2": tela_larga(k("3_2")),
    }
    pastas = {}
    # Pastas: Voltar na última tecla da esquerda (0_2, como no perfil Claude Code); impressora e tela larga
    # ficam no mesmo lugar em todas as páginas.
    for nome, linhas, extra in [("ferramentas", FERRAMENTAS, "recarregar"), ("vista", VISTA, "previa")]:
        kp = lambda pos, n=nome: uid(p, f"pasta-{n}", pos)
        t = {**grade(so, kp, linhas), "0_2": voltar(kp("0_2")), "1_2": acao(so, kp("1_2"), extra),
             "2_2": impressora(so, kp("2_2"), com_plugin), "3_2": tela_larga(kp("3_2"))}
        pastas[uid(p, f"pasta-{nome}")] = pagina(t, nome.capitalize(), True)
    return pagina(teclas, NOME), pastas

# ---------------------------------------------------------------- D100H
# Posições (perfil padrão exportado + manual): topo 0_0 / 1_0 / 2_0; lateral esquerda 0_1 (cima) e 2_1 (baixo);
# lateral direita 1_1 (cima) e 1_2 (baixo); dial = Encoder 0_2.
def knob(hk, func="func.custom"):
    # CALIBRAR: KnobFunc de um atalho personalizado (o perfil padrão só tem funções prontas, como func.mute).
    return {"Hotkey": hk, "KnobFunc": func}

def paginas_d100h(so):
    p = f"d100h/{so}"
    k = lambda pos: uid(p, pos)
    hk = lambda mods, t: atalho(so, mods, t)
    # Dial = a linha do tempo da impressão: na Prévia, girar anda nas camadas e girar apertado anda nos
    # movimentos da camada. Apertar troca Preparar/Prévia. Na aba Preparar as mesmas setas movem o objeto
    # selecionado 10 mm (Ctrl+Z desfaz).
    dial = {"Action": "com.ulanzi.dial.system.hotkey", "ActionID": k("dial"),
            "ActionParam": {
                "knob_rotate_right": knob(hk([], "up")),      # sobe uma camada
                "knob_rotate_left": knob(hk([], "down")),     # desce uma camada
                "knob_press": knob(hk([], "tab")),            # Preparar <-> Prévia
                "knob_hold_right": knob(hk([], "right")),     # avança nos movimentos da camada
                "knob_hold_left": knob(hk([], "left")),
            },
            "LinkedTitle": True, "Name": "Camadas", "State": 0, "ViewParam": [{"IconRel": "", "Text": "Camadas"}]}
    b = lambda pos, chave: acao(so, k(pos), chave, A[chave][0])
    botoes = {
        "0_0": b("0_0", "desfazer"),
        "1_0": b("1_0", "fatiar"),
        "2_0": b("2_0", "imprimir"),
        "0_1": b("0_1", "salvar"),
        "2_1": b("2_1", "refazer"),
        "1_1": b("1_1", "camada"),
        "1_2": b("1_2", "ir-camada"),
    }
    for a in botoes.values():  # botões do D100H não têm tela
        a["ViewParam"] = [{"IconRel": "", "Text": a["Name"]}]
    return {"Controllers": [{"Actions": {"0_2": dial}, "Type": "Encoder"}, {"Actions": botoes, "Type": "Keypad"}],
            "Icon": "", "Name": NOME}, {}

# ---------------------------------------------------------------- empacotar
def icones_usados(pag):
    out = set()
    for c in pag["Controllers"]:
        for a in c["Actions"].values():
            if isinstance(a, dict):
                for v in a.get("ViewParam", []):
                    if v.get("Icon"):
                        out.add(Path(v["Icon"]).stem)
    return sorted(out)

def icone_perfil():
    im = Image.open(PNG / "perfil-orca.png").convert("RGBA").resize((48, 48), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "PNG")
    return b.getvalue()

def empacotar(destino, modelo, dev_uuid, versao, paginas, chave):
    pag_principal, pastas = paginas
    pid = uid("perfil", chave)
    pag = uid("pagina", chave)
    raiz = f"{pid}.ulanziProfile/"
    manifest = {"Device": {"Model": modelo, "UUID": dev_uuid}, "Icon": "icon_orca.png", "Name": NOME,
                "Pages": {"Current": pag, "Pages": [pag]}, "Version": versao}
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(zipfile.ZipInfo(raiz), b"")
        z.writestr(zipfile.ZipInfo(raiz + "Profiles/"), b"")
        z.writestr(raiz + "manifest.json", json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))
        z.writestr(raiz + "icon_orca.png", icone_perfil())
        # Pastas: páginas em Profiles/ que não entram em Pages.Pages.
        for puid, ppag in [(pag, pag_principal), *pastas.items()]:
            for d in [f"Profiles/{puid}/", f"Profiles/{puid}/Files/", f"Profiles/{puid}/Images/"]:
                z.writestr(zipfile.ZipInfo(raiz + d), b"")
            z.writestr(raiz + f"Profiles/{puid}/manifest.json", json.dumps(ppag, ensure_ascii=False, separators=(",", ":")))
            for nome in icones_usados(ppag):
                z.write(PNG / f"{nome}.png", raiz + f"Profiles/{puid}/Images/{nome}.png")
    destino.write_bytes(b"#Version: 2\n" + buf.getvalue())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--d200h", help="número de série do D200H (Device.UUID de um perfil exportado)")
    ap.add_argument("--d100h", help="número de série do D100H")
    ap.add_argument("--sem-plugin", action="store_true", help="não usa o plugin impressora-3d")
    ap.add_argument("--saida", type=Path, default=SAIDA)
    a = ap.parse_args()
    local = {}
    for f in (LOCAL, LOCAL_CLAUDE):
        if f.exists():
            local = json.loads(f.read_text())
            break
    d200h = a.d200h or local.get("D200H", "")
    d100h = a.d100h or local.get("D100H", "")
    a.saida.mkdir(parents=True, exist_ok=True)
    for so, nome_so in [("mac", "macOS"), ("windows", "Windows")]:
        empacotar(a.saida / f"{NOME} - D200H - {nome_so}.ulanziDeckProfile", "D200H", d200h, 2,
                  paginas_d200h(so, not a.sem_plugin), f"d200h-{so}")
        empacotar(a.saida / f"{NOME} - D100H - {nome_so}.ulanziDeckProfile", "Dial", d100h, "2.0",
                  paginas_d100h(so), f"d100h-{so}")
    for f in sorted(a.saida.glob("*.ulanziDeckProfile")):
        print(f"{f.name}  ({f.stat().st_size // 1024} KB)")

if __name__ == "__main__":
    main()
