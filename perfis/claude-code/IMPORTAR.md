# Importar o perfil Claude Code

Os perfis prontos ficam em [`perfis/claude-code/macos/`](macos/) e [`perfis/claude-code/windows/`](windows/), e o plugin em [`plugins/claude-status/dist/com.ulanzi.claudestatus.ulanziPlugin.zip`](../../plugins/claude-status/dist/com.ulanzi.claudestatus.ulanziPlugin.zip). No GitHub, abra o arquivo e use o botão de download.

Estes perfis vão sem o número de série dos aparelhos (o repositório é público): o Studio importa para o aparelho escolhido na tela. Para gerar de novo: `python3 gerar_perfil.py --repo`.

São quatro arquivos, um por aparelho e sistema:

| Arquivo | Para |
| --- | --- |
| `Claude Code - D200H - Windows.ulanziDeckProfile` | Deck no Windows |
| `Claude Code - D100H - Windows.ulanziDeckProfile` | Dial no Windows |
| `Claude Code - D200H - macOS.ulanziDeckProfile` | Deck no Mac |
| `Claude Code - D100H - macOS.ulanziDeckProfile` | Dial no Mac |

A diferença é só nos atalhos: `Ctrl` no Windows, `⌘` no Mac. Falar usa o ditado do próprio app Claude: `⌘ D` no Mac e `Ctrl+D` no Windows.

## 1. Instalar o plugin antes

As teclas Status, Uso e Contexto são do plugin Claude Status. Sem ele, ficam vazias.

- **Windows:** descompacte `com.ulanzi.claudestatus.ulanziPlugin.zip` e copie a pasta para `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` (cole esse caminho na barra do Explorador). Feche o Studio pelo ícone da bandeja e abra de novo (sem reiniciar, as ações novas do plugin aparecem como "faltando um plugin").
- **Mac:** siga o [INSTALAR-MAC.md](../../plugins/claude-status/INSTALAR-MAC.md), passos 1 e 3.

## 2. Importar

1. No Ulanzi Studio, escolha o aparelho (D200H ou D100H).
2. Na lista de perfis, use **Importar** e escolha o arquivo do seu sistema.
3. Ative o perfil **Claude Code**. Para trocar sozinho, ligue a troca automática para o app **Claude**.
4. Na tecla Status, clique em **Conectar ao Claude Code** (só na primeira vez).

## 3. O que conferir e me contar

O formato do perfil foi tirado dos seus dois perfis exportados, mas algumas teclas usam nomes que eu ainda não vi num perfil de verdade. Confira estas:

| Tecla | O que pode falhar |
| --- | --- |
| Enviar, Parar | Enter e Esc (nome da tecla especial) |
| Dial: apertar / apertar e girar | Enter e setas |
| Dial: girar | o atalho personalizado no dial (campo `KnobFunc`) |
| Tela larga | se a imagem de fundo do Claude aparece |
| Falar | se segurar a tecla do deck funciona como segurar o atalho (falar enquanto segura) |
| Chat / Cowork / Code | se `Ctrl+1/2/3` (ou `⌘1/2/3`) trocam de aba no app |

Se alguma tecla vier vazia ou errada, corrija no Studio e **exporte o perfil de novo**. Com esse arquivo eu acerto o gerador. O que mais me ajuda: uma tecla com Enter, uma com Esc, uma com seta, um botão do D100H com toque longo e o dial com um atalho seu.
