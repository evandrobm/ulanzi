# Formato do perfil do Ulanzi Studio (`.ulanziDeckProfile`)

Levantado em 01/12/2026 a partir de dois perfis exportados pelo Evandro no Ulanzi Studio para **Windows**: o perfil padrão do D200H e o do D100H. Completado com as notas do projeto [proyecto26/ulanzi-deck-skills](https://github.com/proyecto26/ulanzi-deck-skills) (MIT), que testou o formato no Windows 11 e no macOS 26 com o Studio 3.4.4.

Ferramenta para ler um perfil: `python3 ferramentas/perfil_ulanzi.py mostrar|conferir|previa <arquivo>`.

## Arquivo

O `.ulanziDeckProfile` é a linha de texto `#Version: 2` (com quebra de linha, 12 bytes) seguida de um **zip** comum. Dentro do zip:

```
<uuid-do-perfil>.ulanziProfile/
  manifest.json                 perfil: aparelho, nome, ícone, páginas
  icon_*.png                    ícone do perfil
  Profiles/
    <uuid-da-página>/
      manifest.json             teclas da página
      Files/                    (vazia nos exemplos)
      Images/*.png|jpg|svg      imagens das teclas
```

O zip também guarda as entradas de pasta (`.../`). Páginas de **pasta** (abertas por uma tecla) ficam em `Profiles/` como as outras, mas não entram na lista `Pages.Pages`.

## Manifest do perfil

```json
{"Device": {"Model": "D200H", "UUID": "<número de série do aparelho>"},
 "Icon": "icon_default_profile.png", "Name": "Default Profile",
 "Pages": {"Current": "<uuid>", "Pages": ["<uuid>"]}, "Version": 2}
```

| Aparelho | `Device.Model` | `Version` |
| --- | --- | --- |
| D200H | `D200H` | `2` (número) |
| D100H | `Dial` | `"2.0"` (texto) |

## Manifest da página

```json
{"Controllers": [{"Actions": {...}, "Type": "Encoder"},
                 {"Actions": {"0_0": {...}, "1_0": {...}}, "Type": "Keypad"}],
 "Icon": "", "Name": ""}
```

Cada ação:

```json
{"Action": "com.ulanzi.ulanzideck.system.hotkey", "ActionID": "<uuid>",
 "ActionParam": {"Hotkey": "Win+Shift+S"}, "LinkedTitle": true, "Name": "Atalho",
 "Plugin": {"Name": "Sistema", "UUID": "com.ulanzi.deck.system", "Version": "1.0"},
 "State": 0,
 "ViewParam": [{"Icon": "Images/x.png", "IconRel": "Images/x.png", "Text": ""}]}
```

`ViewParam` tem uma entrada por estado. `Text` é o título desenhado por cima da imagem. Nos exportados, `IconEx` traz o caminho absoluto da máquina de origem (ex.: `C:/Users/.../UlanziDeck/Images/...`); não é necessário para importar.

## Posições das teclas

**D200H:** `"<coluna>_<linha>"`, colunas 0 a 4, linhas 0 a 2. A tela larga é a posição `3_2` (ocupa também a `4_2`).

```
0_0 1_0 2_0 3_0 4_0
0_1 1_1 2_1 3_1 4_1
0_2 1_2 2_2 [ 3_2 tela larga ]
```

**D100H:** a numeração não segue a posição física. Conferida com o perfil padrão e com o manual (topo: faixa anterior, play, próxima; esquerda: colar, copiar; direita: refazer, desfazer):

| Posição | Botão |
| --- | --- |
| `0_0` / `1_0` / `2_0` | topo esquerdo / centro / direito |
| `0_1` / `2_1` | lateral esquerda superior / inferior |
| `1_1` / `1_2` | lateral direita superior / inferior |
| Encoder `0_2` | dial |

## Ações vistas

| Ação | `ActionParam` | Observação |
| --- | --- | --- |
| `com.ulanzi.ulanzideck.system.hotkey` | `{"Hotkey": "Ctrl+V"}` | Windows: `Win+Alt+R`, `Ctrl+V`. macOS: símbolos separados por espaço na ordem `⌃ ⌥ ⇧ ⌘` e depois a tecla (`"⇧ ⌘ 4"`). |
| `com.ulanzi.ulanzideck.system.text` | `{"Text": "...", "Enter": true}` | digita o texto; `Enter` aperta Enter no fim |
| `com.ulanzi.ulanzideck.system.multimedia` | `{"Hotkey": "Play_Pause"}` | também `Next_Track`, `Prev_Track`, `Volumn_Up`, `Volumn_Down`, `Volumn_Mute` (com o erro de grafia) |
| `com.ulanzi.ulanzideck.system.open` | `{"Path": "firefox"}` | no Mac, o caminho do `.app` |
| `com.ulanzi.ulanzideck.system.website` | `{"Url": "..."}` | |
| `com.ulanzi.ulanzideck.page.folder` | `{"AutoReturnAfterAction": true, "ProfileUUID": "<uuid da pasta>"}` | plugin `com.ulanzi.deck.page`. `AutoReturnAfterAction` = "Voltar automaticamente à página anterior após concluir uma função nesta página" (confirmado no perfil exportado em 01/12/2026) |
| `com.ulanzi.ulanzideck.page.back` | `{}` | volta da pasta (o Studio põe em `0_0`; nós usamos `0_2`). Exportado com `Plugin` = Página (`com.ulanzi.deck.page`). A página da pasta traz também uma chave `"Icon": {}` junto das posições em `Actions` |
| `com.ulanzi.deck.popkey.pop` | `{"Actions": [8 ações ou {}]}` | **Janela pop-up de funções** (menu radial); cada fatia é uma ação completa |
| `com.ulanzi.ulanzideck.smallwindow.window` | `{"SmallViewMode": 2}` | tela larga do D200H, `Plugin: {}`. `1` = relógio (padrão), `2` = Fundo sólido, com a imagem de `ViewParam[0].Icon` (confirmado no perfil exportado pelo Evandro em 01/12/2026) |
| `com.ulanzi.dial.system.hotkey` (botão do D100H) | `{"Hotkey": "Ctrl+V", "KnobFunc": "func.paste"}` | funções prontas do D100H |
| `com.ulanzi.dial.system.hotkey` (dial) | `{"knob_rotate_left": {...}, "knob_rotate_right": {...}, "knob_press": {...}, "knob_hold_left": {...}, "knob_hold_right": {...}}` | cada gesto é `{"Hotkey", "KnobFunc"}`; `hold` = apertar e girar |
| ação de plugin | `{}` (ou as configurações da ação) | `Action` = UUID da ação; `Plugin` = `{"Name", "UUID", "Version"}` do plugin |

## Ainda não sabemos (calibrar com um perfil exportado)

1. **Nomes das teclas especiais** no `Hotkey`. No Windows, `Return` e `Esc` funcionam (teste de 01/12/2026). Faltam setas e Page Up/Down, e os nomes do Mac (`↩`, `⎋`, `↑`).
2. **`KnobFunc` de um atalho personalizado** no D100H (o perfil padrão só tem funções prontas).
3. **Toque longo** dos botões do D100H e **botão + dial**: como ficam no manifest.
4. **Multi-ação** (para "parar de falar e enviar").
5. Outros valores de `SmallViewMode` além de 1 (relógio) e 2 (Fundo sólido).
6. **Troca automática por app** (fica nas configurações do Studio, não no perfil exportado, ao que parece).
7. Se o Studio aceita importar um perfil cujo `Device.UUID` é de outro aparelho.

Para cada item: montar uma tecla assim no Studio, exportar e rodar `ferramentas/perfil_ulanzi.py mostrar`.
