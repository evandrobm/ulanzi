# Perfil Orca Slicer

**Status:** v1.1 pronta para testar (02/12/2026). Acompanhamento e simulador: https://claude.ai/artifact/JsookugVzTwwrEVBK8RGJ8 (fonte em `simulador/`). Orca Slicer 2.5 (o seu é o 2.5.2 no Windows), impressora Elegoo Centauri Carbon. Como importar: [IMPORTAR.md](IMPORTAR.md).

Atalhos tirados direto do código do Orca 2.5 (`src/slic3r/GUI/Shortcuts.cpp`), não de páginas de ajuda antigas. No Mac o Orca usa `⌘` onde o Windows usa `Ctrl`.

## O que vamos publicar

| Entrega | Conteúdo | Depende de |
| --- | --- | --- |
| **Plugin** [`impressora-3d`](../../plugins/impressora-3d/README.md) | Tecla Impressora ao vivo (progresso, camada, tempo, temperaturas) para impressoras SDCP (Elegoo). Traz o perfil junto quando publicarmos. | impressora na mesma rede |
| **Perfil** Orca Slicer | D200H + D100H, macOS e Windows. Só a tecla Impressora usa o plugin; o resto é nativo. | plugin, só para a tecla Impressora |
| **Ícones** Orca Slicer | Pacote em [icones/orca-slicer](../../icones/orca-slicer/ESTILO.md) | nada |

## D200H

O fluxo de trabalho vai da esquerda para a direita na linha de cima. A linha do meio mexe no objeto selecionado.

```
 [ Importar ] [ Organizar ] [ Orientar ] [ Fatiar ] [ Imprimir ]
 [ Girar    ] [ Escala    ] [ Apoiar   ] [ Cortar ] [ Prévia   ]
 [Ferramentas] [ Vista    ] [Impressora] [     tela larga      ]
```

| Tecla | Atalho (Windows / Mac) | O que faz |
| --- | --- | --- |
| Importar | `Ctrl+I` / `⌘ I` | importa STL, STEP, 3MF, OBJ |
| Organizar | `A` | arruma todos os objetos na placa |
| Orientar | `Q` | orientação automática |
| Fatiar | `Ctrl+R` / `⌘ R` | fatia a placa e vai para a Prévia |
| Imprimir | `Ctrl+Shift+G` / `⇧ ⌘ G` | abre o envio para a impressora |
| Girar / Escala / Apoiar / Cortar | `R` / `S` / `F` / `C` | ferramentas do objeto (Apoiar = face na mesa) |
| Prévia | `Tab` | alterna Preparar e Prévia |
| Ferramentas | pasta | Mover `M`, Suportes `L`, Costura `P`, Fuzzy `H`, Texto `T`, Medir `U`, Booleana `B`, Montar `Y`, Orelhas de brim `E`, Clonar `Ctrl+K`, Recarregar do disco `Ctrl+Shift+R` |
| Vista | pasta | Padrão, Cima, Frente, Esquerda, Direita, Baixo, Trás, Placa (`Ctrl+0..7`), Rótulos `Ctrl+E`, Malha `Ctrl+Shift+Enter`, Prévia |
| Impressora | plugin | ao vivo; toque mostra as temperaturas por 8 s |

**Tela larga:** fica com o fundo do Orca. O protocolo de plugins da Ulanzi não tem comando para desenhar na tela larga do D200H (só no D200X), então o status ao vivo da impressora fica numa tecla comum, que o plugin desenha.

Nas pastas, Voltar fica na última tecla da esquerda (como no perfil Claude Code), Impressora e tela larga ficam no mesmo lugar, e a pasta volta sozinha depois de usar uma ferramenta.

## D100H

| Controle | Ação |
| --- | --- |
| Dial: girar | `↑` / `↓`: sobe e desce camadas na Prévia (na aba Preparar, move o objeto selecionado 10 mm) |
| Dial: apertar | `Tab`: Preparar ⇄ Prévia |
| Dial: apertar + girar | `←` / `→`: anda nos movimentos da camada |
| Topo esquerdo | Desfazer |
| Topo centro | Fatiar |
| Topo direito | Imprimir |
| Lateral esq. superior | Salvar projeto |
| Lateral esq. inferior | Refazer |
| Lateral dir. superior | Camada única `L` (Prévia) |
| Lateral dir. inferior | Ir para a camada `Shift+G` (Prévia) |

Toques longos ficam para depois de calibrarmos com um perfil exportado.

## Ideias para a v2

- **Favoritos do Speed Dial:** o Orca 2.5 tem uma paleta de comandos (`Espaço`) em que você fixa ações com `Ctrl+B` e roda com `Alt+1..0`. Uma pasta "Favoritos" no deck daria um toque para qualquer menu do Orca, inclusive calibrações.
- **Abas sem atalho:** Home, Dispositivo, Projeto e Calibração não têm atalho padrão, mas o Orca 2.5 deixa criar um (Preferências > Atalhos). Se você criar, viram teclas.
- **Controles da impressora** no plugin (luz, pausar, retomar), com confirmação.
- Outras impressoras no plugin: Klipper (Moonraker), OctoPrint e Bambu, para a loja.
