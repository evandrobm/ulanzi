#!/usr/bin/env python3
"""Monta simulador.html a partir de modelo.html, dos ícones (icones/claude-code/gerar.py) e de dados.py."""
import json, sys
from pathlib import Path
AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parents[2] / "icones" / "claude-code"))
sys.path.insert(0, str(AQUI))
import gerar, dados

icones = {**gerar.ICONES, **gerar.LARGOS}
html = (AQUI / "modelo.html").read_text(encoding="utf-8")
html = html.replace("__ICONS__", json.dumps(icones, ensure_ascii=False))
html = html.replace("__VARIANTES__", json.dumps({"desktop": dados.DESKTOP, "cli": dados.CLI}, ensure_ascii=False))
html = html.replace("__ESTADOS__", json.dumps(dados.ESTADOS, ensure_ascii=False))
(AQUI / "simulador.html").write_text(html, encoding="utf-8")
print("simulador.html", len(html), "bytes")
