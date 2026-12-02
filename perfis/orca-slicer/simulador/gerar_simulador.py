#!/usr/bin/env python3
"""Monta simulador.html (artefato de acompanhamento do perfil Orca Slicer).

Fonte única das teclas: ../gerar_perfil.py (atalhos e layout) + os ícones SVG de icones/orca-slicer/svg.
Aqui ficam só as descrições, o andamento e o que testar. Uso: python3 gerar_simulador.py
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
import gerar_perfil as gp  # noqa: E402

SVG = AQUI.parents[2] / "icones" / "orca-slicer" / "svg"

DESC = {
    "importar": "Abre a janela para importar STL, STEP, 3MF, OBJ ou AMF na placa.",
    "organizar": "Arruma todos os objetos na placa sem sobrepor. Shift+A arruma só a placa selecionada.",
    "orientar": "Orientação automática dos objetos selecionados (ou de todos) para imprimir com menos suporte.",
    "fatiar": "Fatia a placa atual. O Orca vai sozinho para a Prévia quando termina.",
    "imprimir": "Imprimir placa: abre o envio para a Centauri Carbon pela rede. Nada sai sem você confirmar na janela.",
    "girar": "Ferramenta de girar o objeto selecionado.",
    "escala": "Ferramenta de escala do objeto selecionado.",
    "apoiar": "Apoiar face na mesa: clique na face do modelo que deve ficar para baixo.",
    "cortar": "Ferramenta de corte: divide o modelo por um plano, com conectores se quiser.",
    "previa": "Alterna entre Preparar e Prévia. É a mesma função de apertar o dial do D100H.",
    "mover": "Ferramenta de mover, com valores exatos em X, Y e Z.",
    "suportes": "Pintar onde o suporte deve ou não deve sair.",
    "costura": "Pintar onde a costura (início de cada camada) deve ficar.",
    "fuzzy": "Pintar onde a pele difusa (fuzzy skin) é aplicada.",
    "texto": "Texto em relevo ou gravado na superfície do modelo.",
    "medir": "Medir distâncias e ângulos entre pontos, arestas e faces.",
    "booleana": "Unir, subtrair ou cruzar dois objetos.",
    "montar": "Montar peças encaixando faces.",
    "orelhas": "Orelhas de brim: discos nos cantos para a peça não descolar.",
    "clonar": "Clona o objeto selecionado (várias cópias de uma vez).",
    "recarregar": "Recarrega do disco o arquivo do modelo, depois de editar no CAD.",
    "v-padrao": "Volta para a vista isométrica padrão.",
    "v-cima": "Vista de cima.", "v-baixo": "Vista de baixo.", "v-frente": "Vista de frente.", "v-tras": "Vista de trás.",
    "v-esquerda": "Vista da esquerda.", "v-direita": "Vista da direita.",
    "v-placa": "Enquadra a placa atual.",
    "rotulos": "Mostra ou esconde o nome dos objetos na vista 3D.",
    "malha": "Mostra a malha de triângulos (wireframe).",
    "salvar": "Salva o projeto 3MF.", "desfazer": "Desfaz a última ação.", "refazer": "Refaz.",
    "camada": "Prévia: liga e desliga o modo de uma camada só.",
    "ir-camada": "Prévia: abre o campo para ir direto a uma camada.",
}
CONFIRMAR = {
    "previa": "Tab segue o padrão do Qt (como Return e Esc, que já funcionaram), mas nenhum perfil exportado tem Tab.",
    "malha": "Ctrl+Shift+Enter: nome do Enter com modificadores a confirmar.",
}

def tecla(chave):
    nome, mods, t, icone = gp.A[chave]
    d = {"nome": nome, "win": gp.atalho("windows", mods, t), "mac": gp.atalho("mac", mods, t),
         "icone": icone, "desc": DESC.get(chave, ""), "letra": not mods}
    if chave in CONFIRMAR:
        d["confirmar"] = CONFIRMAR[chave]
    return d

IMPRESSORA = {"nome": "Impressora (ao vivo)", "win": "plugin", "mac": "plugin", "icone": "impressora-imprimindo",
              "desc": "Plugin Impressora 3D: camada, %, tempo restante e temperaturas da Centauri Carbon. Toque mostra as temperaturas por 8 s. Acha a impressora pelo endereço que o Orca já usa; se não achar nada, mostra configurar.",
              "confirmar": "Primeiro teste com a impressora real: conferir se os números batem com a tela dela."}
LARGA = {"nome": "Tela larga", "win": "fundo", "mac": "fundo", "icone": "tela-larga-orca",
         "desc": "Fundo do perfil. Tocar abre as predefinições do Studio para trocar de perfil. O protocolo de plugins não deixa desenhar na tela larga do D200H, por isso o status ao vivo fica na tecla Impressora."}
VOLTAR = {"nome": "Voltar", "win": "pasta", "mac": "pasta", "icone": "voltar", "desc": "Volta para a página principal."}

def pagina(linhas, extra_2):
    out = [tecla(c) for linha in linhas for c in linha]
    return out + extra_2

PAGINAS = [
    {"id": "principal", "nome": "Principal", "teclas": pagina(gp.PRINCIPAL, [
        {"nome": "Ferramentas", "win": "pasta", "mac": "pasta", "icone": "pasta-ferramentas", "vai": "ferramentas",
         "desc": "Abre a pasta com as outras ferramentas do objeto. Depois de escolher uma, volta sozinha."},
        {"nome": "Vista", "win": "pasta", "mac": "pasta", "icone": "pasta-vista", "vai": "vista",
         "desc": "Abre a pasta das vistas de câmera. Volta sozinha depois de escolher."},
        IMPRESSORA, LARGA])},
    {"id": "ferramentas", "nome": "Ferramentas", "teclas": pagina(gp.FERRAMENTAS, [
        {**VOLTAR, "vai": "principal"}, tecla("recarregar"), IMPRESSORA, LARGA])},
    {"id": "vista", "nome": "Vista", "teclas": pagina(gp.VISTA, [
        {**VOLTAR, "vai": "principal"}, tecla("previa"), IMPRESSORA, LARGA])},
]

def b(chave):
    t = tecla(chave)
    return {k: t[k] for k in ("nome", "win", "mac", "desc")}

D100H = {
    "dial": [
        {"gesto": "Girar", "nome": "Camadas", "win": "Up / Down", "mac": "↑ / ↓",
         "desc": "Na Prévia, sobe e desce uma camada por clique. Na aba Preparar, as mesmas setas movem o objeto selecionado 10 mm (Ctrl+Z desfaz).",
         "confirmar": "Setas seguem o padrão do Qt; o atalho personalizado no dial (KnobFunc) só aparece com funções prontas nos perfis exportados."},
        {"gesto": "Apertar", "nome": "Preparar / Prévia", "win": "Tab", "mac": "⇥", "desc": "Alterna entre Preparar e Prévia."},
        {"gesto": "Apertar + girar", "nome": "Movimentos", "win": "Left / Right", "mac": "← / →",
         "desc": "Na Prévia, anda nos movimentos do bico dentro da camada."},
    ],
    "botoes": {"0_0": b("desfazer"), "1_0": b("fatiar"), "2_0": b("imprimir"), "0_1": b("salvar"),
               "2_1": b("refazer"), "1_1": b("camada"), "1_2": b("ir-camada")},
}

ESTADOS = [["impressora-imprimindo", "imprimindo"], ["impressora-aquecendo", "aquecendo"], ["impressora-pausada", "pausada"],
           ["impressora-pronta", "pronta"], ["impressora-livre", "livre"], ["impressora-offline", "offline"], ["impressora-configurar", "sem endereço"], ["impressora-erro", "erro"]]

ETAPAS = [
    ["feito", "Atalhos do Orca 2.5", "Tirados do código do Orca (Shortcuts.cpp), não de páginas antigas. Conferido com a sua instalação: Orca 2.5.2 no Windows, Centauri Carbon."],
    ["feito", "Ícones", "43 teclas e a tela larga, nas cores do Orca, sem o logo."],
    ["feito", "Perfis D200H e D100H", "Windows e macOS, gerados com os números de série dos seus aparelhos."],
    ["feito", "Plugin Impressora 3D v0.1", "Status ao vivo pela rede (SDCP). Testado com uma impressora simulada; falta a real."],
    ["feito", "v1.1: revisão", "Cortar com ícone próprio, tecla Impressora pede para configurar quando não acha nada, passo do foco na vista 3D em destaque."],
    ["agora", "Seu teste no Windows", "Importar, testar o fluxo e a tecla Impressora. Ver a lista ao lado."],
    ["depois", "Ajustes do teste", "Calibrar Tab, setas e o dial; corrigir o que você apontar."],
    ["depois", "Toques longos no D100H", "Depois de calibrar com um perfil exportado."],
    ["depois", "v2", "Favoritos do Speed Dial, atalhos para as abas, controles da impressora com confirmação."],
    ["depois", "Loja da Ulanzi", "Plugin com o perfil dentro, mais impressoras (Klipper, OctoPrint, Bambu)."],
]

TESTAR = [
    "Importar os dois perfis (D200H e D100H) do Windows e ligar a troca automática para o OrcaSlicer.",
    "Clicar uma vez na vista 3D e testar Organizar, Orientar, Girar, Escala, Apoiar e Cortar.",
    "Fatiar e ver se a tecla Prévia (Tab) volta para Preparar.",
    "Na Prévia, girar o dial (camadas) e girar apertado (movimentos).",
    "Instalar o plugin e ver se a tecla Impressora acha a Centauri Carbon.",
    "Com uma impressão rodando, comparar camada, % e tempo com a tela da impressora.",
    "Se algo falhar: exportar o perfil corrigido ou mandar o diagnostico.json.",
]

def main():
    icones = {}
    for f in SVG.glob("*.svg"):
        icones[f.stem] = f.read_text(encoding="utf-8")
    usados = {t["icone"] for p in PAGINAS for t in p["teclas"]} | {e[0] for e in ESTADOS}
    dados = {"paginas": PAGINAS, "d100h": D100H, "estados": ESTADOS, "etapas": ETAPAS, "testar": TESTAR,
             "icones": {k: v for k, v in icones.items() if k in usados}}
    html = (AQUI / "modelo.html").read_text(encoding="utf-8").replace("__DADOS__", json.dumps(dados, ensure_ascii=False))
    (AQUI / "simulador.html").write_text(html, encoding="utf-8")
    print("simulador.html", len(html), "bytes")

if __name__ == "__main__":
    main()
