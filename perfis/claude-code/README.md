# Perfil Claude Code (macOS)

**Status:** plano para revisão. Nada foi construído ainda (ícones finais, perfil exportado ou plugin).

O perfil cobre os dois jeitos de usar o Claude Code no Mac:

- **CLI** no terminal (perfil principal, troca automática quando o terminal está em foco).
- **App desktop** (aba Code do Claude), com um perfil irmão menor, porque os atalhos são outros.

Legenda da coluna "Origem":

- **Nativo**: ação do Ulanzi Studio (atalho de teclado, digitar texto, multi-ação, trocar página).
- **Plugin próprio**: precisa do plugin `claude-status` descrito no fim.

> Atalhos de texto como `/compact` são enviados com a ação nativa de digitar texto + Enter. Se o campo já tiver texto, o comando entra no meio dele; por isso as teclas de comando começam com `Ctrl+U` (apaga a linha) numa multi-ação.

---

## D200H: CLI (13 teclas, 3 páginas)

Ideia: a **página 1** é o "painel de controle" que fica sempre visível enquanto o Claude trabalha. As outras páginas são comandos que você usa algumas vezes por sessão. A última tecla de cada página fica fixa como navegação.

### Página 1: Controle

| # | Tecla | Atalho / ação | Origem | Por quê |
| --- | --- | --- | --- | --- |
| 1 | **Status** | mostra: trabalhando, esperando você, pronto; contexto usado | Plugin próprio | Saber de relance se o Claude parou para pedir permissão |
| 2 | Parar | `Esc` | Nativo | Interromper e corrigir o rumo sem perder o trabalho |
| 3 | Rewind | `Esc` `Esc` (multi-ação) | Nativo | Voltar a um ponto anterior do código e da conversa |
| 4 | Modo | `Shift+Tab` | Nativo | Alternar manual, aceitar edições, plano, auto |
| 5 | Plano | `/plan` + Enter | Nativo | Entrar direto em modo plano |
| 6 | Sim | `1` | Nativo | Aprovar o pedido de permissão em foco |
| 7 | Sim, sempre | `2` | Nativo | Aprovar e não perguntar de novo nesta sessão |
| 8 | Não | `Esc` | Nativo | Recusar a permissão |
| 9 | Segundo plano | `Ctrl+B` | Nativo | Mandar um comando longo ou agente para o fundo |
| 10 | Editor | `Ctrl+G` | Nativo | Escrever prompt longo no editor de texto |
| 11 | Colar imagem | `Ctrl+V` | Nativo | Colar print direto no prompt |
| 12 | Ditado | segurar `Space` | Nativo **(confirmar)** ou plugin | Falar o prompt. Se o Studio não segurar a tecla, uso `/voice tap` e a tecla vira um toque |
| 13 | ▶ Comandos | ir para página 2 | Nativo | Navegação |

### Página 2: Comandos de sessão

| # | Tecla | Ação | Origem |
| --- | --- | --- | --- |
| 1 | Status | (igual à página 1) | Plugin próprio |
| 2 | Compactar | `/compact` | Nativo |
| 3 | Limpar | `/clear` | Nativo |
| 4 | Contexto | `/context` | Nativo |
| 5 | Uso | `/usage` | Nativo |
| 6 | Retomar | `/resume` | Nativo |
| 7 | Modelo | `Option+P` | Nativo |
| 8 | Esforço | `/effort` | Nativo |
| 9 | Transcrição | `Ctrl+O` | Nativo |
| 10 | Tarefas | `Ctrl+T` | Nativo |
| 11 | Guardar prompt | `Ctrl+S` | Nativo |
| 12 | ◀ Controle | página 1 | Nativo |
| 13 | ▶ Código | página 3 | Nativo |

### Página 3: Código e Git

| # | Tecla | Ação | Origem |
| --- | --- | --- | --- |
| 1 | Status | (igual à página 1) | Plugin próprio |
| 2 | Diff | `/diff` | Nativo |
| 3 | Revisar | `/code-review` | Nativo |
| 4 | Simplificar | `/simplify` | Nativo |
| 5 | Segurança | `/security-review` | Nativo |
| 6 | Commit | texto: `faça commit das mudanças com uma boa mensagem` | Nativo |
| 7 | Comentários PR | `/pr-comments` | Nativo |
| 8 | Shell | `!` (entra no modo shell) | Nativo |
| 9 | Init | `/init` | Nativo |
| 10 | Memória | `/memory` | Nativo |
| 11 | MCP | `/mcp` | Nativo |
| 12 | ◀ Comandos | página 2 | Nativo |
| 13 | Nova sessão | multi-ação: `Ctrl+C` `Ctrl+C`, digita `claude` + Enter | Nativo |

As teclas de texto (Commit e afins) são o lugar natural para os seus prompts recorrentes. Vale a gente montar essa lista juntos depois de uma semana de uso.

---

## D100: CLI

O dial vira o **navegador de menus e permissões** do Claude Code, que é onde mais se perde tempo com teclado.

| Gesto | Ação | Origem | Uso |
| --- | --- | --- | --- |
| Girar ↻ / ↺ | `↓` / `↑` | Nativo | Andar nas opções de permissão, no menu `/`, no rewind e no histórico de prompts |
| Pressionar | `Enter` | Nativo | Confirmar a opção escolhida |
| Segurar + girar ↻ | `Shift+Tab` | Nativo | Trocar o modo de permissão girando |
| Segurar + girar ↺ | `Option+P` | Nativo | Abrir troca de modelo |
| Botão 1 | `Esc` (parar) | Nativo | Interromper sem tirar a mão do dial |
| Botão 2 | Ditado (segurar `Space`) | Nativo **(confirmar)** | Falar o prompt |
| Botão 3 | `Ctrl+O` | Nativo | Abrir e fechar a transcrição |

Se o D100 tiver 7 botões em vez de 3, os 4 extras ficam com: Rewind (`Esc Esc`), Segundo plano (`Ctrl+B`), Colar imagem (`Ctrl+V`) e `/compact`.

---

## Perfil irmão: app desktop (aba Code)

Troca automática quando o app Claude está em foco. Atalhos tirados da documentação oficial do app.

**D200H (1 página):**

| # | Tecla | Atalho |
| --- | --- | --- |
| 1 | Status | plugin (quando o app expuser hooks iguais ao CLI) |
| 2 | Parar | `Esc` |
| 3 | Nova sessão | `Cmd+N` |
| 4 | Fechar sessão | `Cmd+W` |
| 5 | Modo | `Cmd+Shift+M` |
| 6 | Modelo | `Cmd+Shift+I` |
| 7 | Esforço | `Cmd+Shift+E` |
| 8 | Diff | `Cmd+Shift+D` |
| 9 | Terminal | ``Ctrl+` `` |
| 10 | Navegador | `Cmd+Shift+B` |
| 11 | Chat lateral | `Cmd+;` |
| 12 | Modos de visão | `Ctrl+O` |
| 13 | Atalhos | `Cmd+/` |

**D100:** girar = próxima/anterior sessão (`Cmd+Shift+]` / `Cmd+Shift+[`), pressionar = `Enter`, segurar+girar = `↓` / `↑` (andar em menus abertos). Botões: `Esc`, `Cmd+;`, `Cmd+\` (fechar painel).

---

## Plugin próprio: `claude-status`

Uma tecla que mostra o estado do Claude Code em tempo real. É a única peça que os recursos nativos não cobrem, e é a que mais economiza tempo: você para de olhar o terminal para saber se ele está esperando você.

**Como funciona:**

1. Hooks do Claude Code (`UserPromptSubmit`, `PreToolUse`, `Notification`, `Stop`) rodam um script curto que grava o estado em `~/.claude/ulanzi/status.json`.
2. O plugin (Node.js, `Controllers: ["Keypad", "Encoder"]`) observa esse arquivo e troca o ícone com `setPathIcon` / `setGifPathIcon`.
3. Estados e ícones:
   - **Trabalhando**: laranja animado.
   - **Esperando você** (permissão ou pergunta): laranja piscando, opcionalmente com vibração no D100.
   - **Pronto**: creme, com o tempo desde o fim.
   - **Ocioso / sem sessão**: cinza.
4. Apertar a tecla traz o terminal da sessão para a frente.
5. Extra opcional: segunda linha com contexto usado (lido do `statusLine`).

**Multiplataforma:** Node.js 20 + hooks em script Node (não Bash), assim o mesmo plugin roda no Windows sem mudança.

**Referências** (Stream Deck, mesma ideia, para não reinventar): [JulienCr/streamdeck-claude](https://github.com/JulienCr/streamdeck-claude), [saeedkolivand/claude-usage-streamdeck-plugin](https://github.com/saeedkolivand/claude-usage-streamdeck-plugin).

Fase 2, se fizer falta: ação "Prompt" com lista de prompts favoritos editável no Property Inspector, e o dial do D100 escolhendo qual prompt enviar.

---

## Ícones

Veja [icones/ESTILO.md](icones/ESTILO.md) e as amostras em [icones/amostras/](icones/amostras/).

## Ordem de construção (depois da sua aprovação)

1. Ícones das 3 páginas + D100 (SVG fonte, PNG exportado).
2. Montar o perfil no Ulanzi Studio no Mac e exportar para `macos/`.
3. Plugin `claude-status` + hooks.
4. Port para Windows (`Cmd` → `Ctrl`, `Option` → `Alt`).
