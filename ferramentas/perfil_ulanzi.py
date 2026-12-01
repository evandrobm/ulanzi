"""Lê um perfil exportado do Ulanzi Studio (.ulanziDeckProfile), mostra o mapa de teclas e confere a estrutura.

    python3 ferramentas/perfil_ulanzi.py mostrar "Perfil.ulanziDeckProfile"
    python3 ferramentas/perfil_ulanzi.py conferir "Perfil.ulanziDeckProfile"
    python3 ferramentas/perfil_ulanzi.py previa "Perfil.ulanziDeckProfile" saida.png   # só D200H

O formato está em docs/formato-perfil.md.
"""
import io
import json
import sys
import zipfile
from pathlib import PurePosixPath

CABECALHO = b"#Version: 2\n"
GRADE = {"D200H": [f"{c}_{r}" for r in range(3) for c in range(5) if (c, r) != (4, 2)],
         "Dial": ["0_0", "1_0", "2_0", "0_1", "2_1", "1_1", "1_2"]}
NOME_D100H = {"0_0": "topo esq.", "1_0": "topo centro", "2_0": "topo dir.", "0_1": "lateral esq. sup.",
              "2_1": "lateral esq. inf.", "1_1": "lateral dir. sup.", "1_2": "lateral dir. inf.", "0_2": "dial"}


def abrir(caminho):
    dados = open(caminho, "rb").read()
    if not dados.startswith(CABECALHO):
        raise ValueError("não começa com '#Version: 2'")
    z = zipfile.ZipFile(io.BytesIO(dados[len(CABECALHO):]))
    raiz = z.namelist()[0].split("/")[0]
    perfil = json.loads(z.read(f"{raiz}/manifest.json"))
    paginas = {}
    for n in z.namelist():
        p = PurePosixPath(n)
        if p.name == "manifest.json" and len(p.parts) == 4:
            paginas[p.parts[2]] = json.loads(z.read(n))
    return z, raiz, perfil, paginas


def resumo(a):
    ap = a.get("ActionParam") or {}
    acao = a.get("Action", "").replace("com.ulanzi.ulanzideck.", "").replace("com.ulanzi.", "")
    if "Hotkey" in ap:
        return f"{acao}: {ap['Hotkey']}"
    if "Text" in ap:
        return f"{acao}: {ap['Text']!r}{' + Enter' if ap.get('Enter') else ''}"
    if "Actions" in ap:
        return f"{acao}: [" + ", ".join(resumo(x) for x in ap["Actions"] if x) + "]"
    if any(k.startswith("knob_") for k in ap):
        return f"{acao}: " + ", ".join(f"{k[5:]}={v.get('Hotkey')}" for k, v in sorted(ap.items()))
    extra = {k: v for k, v in ap.items() if k != "Icon"}
    return f"{acao} {json.dumps(extra, ensure_ascii=False) if extra else ''}".strip()


def mostrar(caminho):
    _, _, perfil, paginas = abrir(caminho)
    modelo = perfil["Device"]["Model"]
    print(f"{perfil['Name']}  ({modelo}, versão {perfil['Version']!r})")
    for pid, pag in paginas.items():
        topo = "página" if pid in perfil["Pages"]["Pages"] else "pasta"
        print(f"\n[{topo} {pid[:8]}] {pag.get('Name', '')}")
        for c in pag["Controllers"]:
            # Páginas de pasta trazem uma chave "Icon" vazia junto das posições: pula.
            for pos in sorted((p for p in c["Actions"] if "_" in p), key=lambda p: (int(p.split("_")[1]), int(p.split("_")[0]))):
                a = c["Actions"][pos]
                lugar = NOME_D100H.get(pos, pos) if modelo == "Dial" else pos
                print(f"  {c['Type'][:6]:6} {lugar:18} {a.get('Name', ''):14} {resumo(a)}")


def conferir(caminho):
    z, raiz, perfil, paginas = abrir(caminho)
    erros = []
    nomes = set(z.namelist())
    for k in ("Device", "Icon", "Name", "Pages", "Version"):
        if k not in perfil:
            erros.append(f"manifest do perfil sem {k}")
    if f"{raiz}/{perfil.get('Icon')}" not in nomes and not any(n.endswith(".png") and n.count("/") == 1 for n in nomes):
        erros.append("ícone do perfil não está no pacote")
    for p in perfil["Pages"]["Pages"]:
        if p not in paginas:
            erros.append(f"página {p} listada mas ausente")
    modelo = perfil["Device"]["Model"]
    for pid, pag in paginas.items():
        tipos = [c["Type"] for c in pag["Controllers"]]
        if sorted(tipos) != ["Encoder", "Keypad"]:
            erros.append(f"{pid[:8]}: Controllers {tipos}")
        ids = set()
        for c in pag["Controllers"]:
            for pos, a in c["Actions"].items():
                if pos == "Icon":  # páginas de pasta guardam o ícone da pasta aqui; não é tecla
                    continue
                if c["Type"] == "Keypad" and modelo in GRADE and pos not in GRADE[modelo] and pos != "3_2":
                    erros.append(f"{pid[:8]}: posição {pos} não existe no {modelo}")
                pilha = [a]
                while pilha:
                    x = pilha.pop()
                    if not x:
                        continue
                    for campo in ("Action", "ActionID", "ActionParam", "ViewParam"):
                        if campo not in x:
                            erros.append(f"{pid[:8]} {pos}: sem {campo}")
                    if x.get("ActionID") in ids:
                        erros.append(f"{pid[:8]} {pos}: ActionID repetido")
                    ids.add(x.get("ActionID"))
                    for v in x.get("ViewParam", []):
                        ic = v.get("Icon", "")
                        if ic.startswith("Images/") and f"{raiz}/Profiles/{pid}/{ic}" not in nomes:
                            erros.append(f"{pid[:8]} {pos}: imagem {ic} ausente")
                    pilha += (x.get("ActionParam") or {}).get("Actions", []) or []
    print("\n".join(erros) if erros else "OK: estrutura igual à dos perfis exportados pelo Studio")
    return not erros


def previa(caminho, saida, nome_pagina=None):
    """Desenha a página atual, ou a página/pasta com esse nome (ex.: "Comandos")."""
    from PIL import Image, ImageDraw
    z, raiz, perfil, paginas = abrir(caminho)
    pag_id = perfil["Pages"]["Current"]
    if nome_pagina:
        pag_id = next(i for i, p in paginas.items() if p.get("Name") == nome_pagina or i.startswith(nome_pagina))
    teclas = next(c for c in paginas[pag_id]["Controllers"] if c["Type"] == "Keypad")["Actions"]
    t, m = 196, 24
    im = Image.new("RGB", (5 * t + 6 * m, 3 * t + 4 * m), "#0E0E0D")
    d = ImageDraw.Draw(im)
    for pos, a in teclas.items():
        if "_" not in pos:
            continue
        c, r = map(int, pos.split("_"))
        x, y = m + c * (t + m), m + r * (t + m)
        w = 2 * t + m if pos == "3_2" else t
        ic = (a.get("ViewParam") or [{}])[0].get("Icon", "")
        if ic.startswith("Images/"):
            k = Image.open(z.open(f"{raiz}/Profiles/{pag_id}/{ic}")).convert("RGBA").resize((w, t))
            im.paste(k, (x, y), k)
        else:
            d.rounded_rectangle((x, y, x + w, y + t), 24, outline="#555")
        # Título da tecla (aproximação: o Studio escreve embaixo, em branco, com sombra).
        txt = (a.get("ViewParam") or [{}])[0].get("Text", "")
        if txt:
            from PIL import ImageFont
            try:
                f = ImageFont.truetype("DejaVuSans-Bold.ttf", 24)
            except OSError:
                f = ImageFont.load_default()
            linhas = txt.split("\n")
            for i, l in enumerate(linhas):
                ly = y + t - 14 - (len(linhas) - i) * 28
                for dx, dy, cor in [(2, 2, "#000"), (0, 0, "#fff")]:
                    d.text((x + w / 2 + dx, ly + dy), l, font=f, fill=cor, anchor="ma")
    im.save(saida)
    print(saida)


if __name__ == "__main__":
    cmd, arq = sys.argv[1], sys.argv[2]
    if cmd == "mostrar":
        mostrar(arq)
    elif cmd == "conferir":
        sys.exit(0 if conferir(arq) else 1)
    elif cmd == "previa":
        previa(arq, sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
