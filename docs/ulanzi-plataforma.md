# Plataforma Ulanzi: o que sabemos

Notas de pesquisa (30/11/2026). Itens marcados **(confirmar)** precisam ser checados no aparelho ou no Ulanzi Studio.

## Aparelhos

**D200H**: 13 teclas quadradas com tela (cada tecla mostra um ícone) e uma tela larga com a largura de duas teclas, numa grade de 3 × 5 **(posição da tela larga a confirmar)**. Ainda não sabemos se um plugin consegue desenhar na tela larga: o SDK só documenta layout de tela para o D200X.

**D100H ("Dial" no SDK)**, conforme o manual oficial:
- Dial: pressionar, girar, pressionar+girar.
- 7 botões: 3 no topo e 2 em cada lateral. Cada um aceita toque curto e toque longo.
- Combinação: segurar um botão e girar o dial.
- Bluetooth (até 3 computadores, botão embaixo troca entre eles) ou cabo. Com os dois ligados, o cabo tem prioridade.
- Padrão de fábrica (modo offline): topo = faixa anterior, play/pause, próxima; laterais esquerdas = colar, copiar; laterais direitas = refazer, desfazer; dial = volume e mudo.

D200H e D100 usam o mesmo Ulanzi Studio e o mesmo sistema de perfis, e o Studio troca de perfil sozinho conforme o app em foco.

## Ulanzi Studio

- Perfis por aplicativo, com troca automática pelo app em foco.
- Ações nativas usadas no plano: atalho de teclado, digitar texto, multi-ação (sequência), abrir app/URL, trocar página/pasta **(confirmar os nomes exatos na versão instalada)**.
- macOS pede permissões de Acessibilidade e Monitoramento de Entrada para enviar atalhos.

## SDK de plugins

Repositório oficial: <https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK> (protocolo JS V2.1.2, Ulanzi Studio 3.0.11, licença Apache 2.0).

- Pasta do plugin: `com.ulanzi.<nome>.ulanziPlugin/` com `manifest.json`, `plugin/app.js` (Node.js 20) ou `plugin/app.html` (WebView), `property-inspector/` e `resources/`.
- UUID do plugin: `com.ulanzi.ulanzistudio.<nome>` (4 partes). Ação: `com.ulanzi.ulanzistudio.<nome>.<acao>` (5+ partes).
- `Controllers`: `Keypad` (teclas: `onRun`, `onKeyDown`, `onKeyUp`) e/ou `Encoder` (dial: `onDialDown`, `onDialUp`, `onDialRotateLeft/Right`, `onDialRotateHoldLeft/Right`).
- `Devices`: `D200`, `D200H`, `Dial`, `D200X` (vazio = todos).
- APIs úteis: `setPathIcon`, `setBaseDataIcon`, `setGifPathIcon` (ícone dinâmico), `hotkey('⌘C')`, `openUrl`, `toast`, `setSettings`/`getSettings`.
- `OS` no manifest aceita `windows` e `mac`, então um plugin Node.js serve aos dois sistemas.
- Simulador no navegador (`UlanziDeckSimulator`) para testar sem o app. Depuração: abrir o Studio com `--log --webRemoteDebug --nodeRemoteDebug`.

O modelo é muito parecido com o SDK do Stream Deck (Elgato), então plugins de Stream Deck servem de referência para port.

## Fontes

- SDK: <https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK>
- D100H: <https://www.ulanzi.com/products/d100h-dial-creative-controller-i003>
- Resenha D200X + D100H: <https://www.ulanzi.com/blogs/news/ulanzi-d200x-d100h-review>
