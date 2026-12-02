# Importar o perfil Orca Slicer

> **Antes de tudo: clique uma vez na vista 3D do Orca.** As teclas de uma letra (Organizar `A`, Orientar `Q`, Girar `R`, Escala `S`, Apoiar `F`, Cortar `C`, as ferramentas, Prévia `Tab`) e o dial só funcionam com a vista 3D em foco. Se uma tecla "não fez nada", quase sempre é isso: clique no modelo ou na mesa e tente de novo. As teclas com `Ctrl`/`⌘` (Importar, Fatiar, Imprimir, Vistas) funcionam em qualquer lugar da janela.

São quatro arquivos, um por aparelho e sistema:

| Arquivo | Para |
| --- | --- |
| `Orca Slicer - D200H - Windows.ulanziDeckProfile` | Deck no Windows |
| `Orca Slicer - D100H - Windows.ulanziDeckProfile` | Dial no Windows |
| `Orca Slicer - D200H - macOS.ulanziDeckProfile` | Deck no Mac |
| `Orca Slicer - D100H - macOS.ulanziDeckProfile` | Dial no Mac |

A diferença é só nos atalhos: `Ctrl` no Windows, `⌘` no Mac (é assim que o próprio Orca faz).

## 1. Instalar o plugin Impressora 3D (para a tecla ao vivo)

A tecla **Impressora** (linha de baixo, 3ª tecla) mostra a impressão da sua Centauri Carbon ao vivo. Sem o plugin ela fica só com o desenho da impressora e o resto funciona igual. Se o plugin não achar a impressora em lugar nenhum, a tecla mostra **configurar**: clique nela no Studio e escreva o IP.

- **Windows:** descompacte `com.ulanzi.impressora3d.ulanziPlugin.zip` e copie a pasta para `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` (cole esse caminho na barra do Explorador). Feche o Studio pelo ícone da bandeja e abra de novo.
- **Mac:** descompacte e arraste a pasta para `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/` (no Finder, `Cmd+Shift+G` e cole o caminho). Feche o Studio com `Cmd+Q` e abra de novo. Se o Mac perguntar se o Ulanzi Studio pode acessar a **rede local**, permita: é por ela que a tecla fala com a impressora.

A tecla acha a impressora sozinha: primeiro o endereço que o Orca já usa para enviar impressões, depois procura na rede. Se não achar, clique na tecla no Studio e escreva o IP da impressora (aparece na tela dela em Configurações > Rede).

## 2. Importar

1. No Ulanzi Studio, escolha o aparelho (D200H ou D100H).
2. Na lista de perfis, use **Importar** e escolha o arquivo do seu sistema. Depois de instalar o plugin, feche o Studio de vez (inclusive pelo ícone perto do relógio) antes de importar, senão a tecla Impressora aparece como "falta plugin".
3. Ative o perfil **Orca Slicer**. Para trocar sozinho, ligue a troca automática para o app **OrcaSlicer**.

## 3. O que conferir e me contar

Conferi nos perfis que você exportou: `Return` e `Esc` já funcionaram, e o Studio grava as teclas com os nomes do Qt (é `Esc`, não `Escape`). Tab e setas seguem esse mesmo padrão (`Tab`, `Up`, `Down`, `Left`, `Right`), mas nenhum perfil exportado tem essas teclas nem um atalho seu no dial, então só o aparelho confirma:

| Tecla | O que pode falhar |
| --- | --- |
| **Prévia** (e apertar o dial) | a tecla `Tab` |
| **Dial: girar** | setas ↑ ↓ (devem andar nas camadas na Prévia) e o atalho personalizado no dial (campo `KnobFunc`, que nos perfis exportados só aparece com funções prontas, como volume) |
| **Dial: apertar e girar** | setas ← → (devem andar nos movimentos da camada) |
| **Malha** (pasta Vista) | `Ctrl+Shift+Enter` |
| **Impressora** | se acha a Centauri Carbon e se os números batem com a tela da impressora |

Se o dial não responder, o jeito mais rápido de eu acertar: no Studio, clique no dial, grave um atalho seu qualquer (por exemplo, seta para cima) e **exporte o perfil do D100H**.

Se a tecla Impressora não mostrar nada certo, me mande o arquivo `diagnostico.json` da pasta `%USERPROFILE%\.ulanzi\impressora-3d\` (no Mac, `~/.ulanzi/impressora-3d/`). Ele tem o que a impressora respondeu, sem nada pessoal.

Se alguma tecla vier vazia ou errada, corrija no Studio e **exporte o perfil de novo**: com esse arquivo eu acerto o gerador.
