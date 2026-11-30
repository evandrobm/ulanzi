# Perfil Claude Code (macOS)

**Status:** plano v2 para revisão. Nada foi construído ainda (ícones finais, perfil exportado ou plugin).

O perfil tem duas variantes, e o Ulanzi Studio troca entre elas sozinho pelo app em foco:

| Variante | Quando ativa | Papel |
| --- | --- | --- |
| **App desktop** (aba Code do app Claude) | app Claude em foco | **Principal** |
| **CLI** | Warp ou Terminal em foco | Secundária |

Legenda da coluna "Origem":

- **Nativo**: ação do Ulanzi Studio (atalho de teclado, digitar texto, multi-ação, trocar página).
- **Plugin próprio**: precisa do plugin `claude-status`, descrito no fim.

Comandos `/` e prompts são digitados com a ação nativa de texto + Enter, e só funcionam com o cursor na caixa de prompt.

## Os aparelhos

**D200H:** 13 teclas quadradas com tela e uma tela larga que ocupa o espaço de duas teclas. Assumo uma grade de 3 linhas × 5, com a tela larga no fim da última linha:

```
 [ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ]
 [ 6 ] [ 7 ] [ 8 ] [ 9 ] [10 ]
 [11 ] [12 ] [13 ] [ tela larga ]
```

**D100H** (manual oficial): dial com **girar, pressionar e pressionar+girar**. São 7 botões: 3 no topo (esquerdo, centro, direito) e 2 de cada lado (superior e inferior). Cada botão aceita **toque curto e toque longo**, e qualquer botão segurado + girar o dial forma uma **combinação**. Isso dá 14 ações nos botões, mais 3 no dial e mais os combos.

---

## Variante principal: app desktop

### D200H, página 1: Sessão

O painel que fica aberto enquanto você trabalha.

| Tecla | Função | Atalho | Origem |
| --- | --- | --- | --- |
| 1 | Parar | `Esc` | Nativo |
| 2 | Nova sessão | `Cmd+N` | Nativo |
| 3 | Modo de permissão | `Cmd+Shift+M` | Nativo |
| 4 | Modelo | `Cmd+Shift+I` | Nativo |
| 5 | Esforço | `Cmd+Shift+E` | Nativo |
| 6 | Plano | digita `/plan` + Enter | Nativo |
| 7 | Diff | `Cmd+Shift+D` | Nativo |
| 8 | Terminal | ``Ctrl+` `` | Nativo |
| 9 | Navegador | `Cmd+Shift+B` | Nativo |
| 10 | Chat lateral | `Cmd+;` | Nativo |
| 11 | Print de área | `Cmd+Ctrl+Shift+4` (vai para a área de transferência) | Nativo |
| 12 | Colar no prompt | `Cmd+V` | Nativo |
| 13 | ▶ Comandos | página 2 | Nativo |
| Tela larga | **Status do Claude** | trabalhando / esperando você / pronto, nome da sessão, contexto usado | Plugin próprio **(confirmar se o Studio deixa plugin usar a tela larga; se não, o status vai para uma tecla e a tela larga fica com relógio/CPU nativos)** |

O fluxo de print fica: tecla 11, seleciona a área, tecla 12. Dois toques e a imagem está no prompt.

### D200H, página 2: Comandos

| Tecla | Função | Ação | Origem |
| --- | --- | --- | --- |
| 1 | Compactar | `/compact` | Nativo |
| 2 | Contexto | `/context` | Nativo |
| 3 | Uso | `/usage` | Nativo |
| 4 | Revisar código | `/code-review` | Nativo |
| 5 | Simplificar | `/simplify` | Nativo |
| 6 | Segurança | `/security-review` | Nativo |
| 7 | Commit | prompt: `faça commit das mudanças com uma boa mensagem` | Nativo |
| 8 | Abrir PR | prompt: `faça push e abra um pull request` | Nativo |
| 9 | Comentários do PR | `/pr-comments` | Nativo |
| 10 | Init | `/init` | Nativo |
| 11 | Atalhos do app | `Cmd+/` | Nativo |
| 12 | ◀ Sessão | página 1 | Nativo |
| 13 | ▶ Prompts | página 3 | Nativo |
| Tela larga | Status | (igual à página 1) | Plugin próprio |

### D200H, página 3: Prompts favoritos

Dez teclas para os prompts que você repete no dia a dia. Sugestões iniciais para ajustarmos depois de uma semana de uso:

| Tecla | Prompt |
| --- | --- |
| 1 | `explique o que este código faz` |
| 2 | `rode os testes e corrija o que falhar` |
| 3 | `escreva testes para o que você acabou de mudar` |
| 4 | `revise o diff atual e aponte problemas` |
| 5 | `continue` |
| 6 | `mostre o plano antes de mexer no código` |
| 7 | `resuma o que foi feito nesta sessão` |
| 8 | `atualize a documentação afetada` |
| 9–10 | livres |
| 11 | livre |
| 12 | ◀ Comandos |
| 13 | ◀◀ Sessão |
| Tela larga | Status |

### D100H: app desktop

O dial cuida da navegação, e os botões ficam com o que você aperta sem olhar.

**Dial**

| Gesto | Função | Atalho |
| --- | --- | --- |
| Girar ↻ / ↺ | Próxima / sessão anterior | `Cmd+Shift+]` / `Cmd+Shift+[` |
| Pressionar | Confirmar / enviar | `Enter` |
| Pressionar + girar | Andar em menus e opções abertos | `↓` / `↑` |
| Topo-centro segurado + girar | Rolar a conversa | `Page Down` / `Page Up` |

**Botões** (curto / longo)

| Botão | Toque curto | Toque longo |
| --- | --- | --- |
| Topo esquerdo | Parar (`Esc`) | Fechar painel em foco (`Cmd+\`) |
| Topo centro | Nova sessão (`Cmd+N`) | Chat lateral (`Cmd+;`) |
| Topo direito | Modo (`Cmd+Shift+M`) | Modelo (`Cmd+Shift+I`) |
| Lateral esq. superior | Colar (`Cmd+V`) | Print de área (`Cmd+Ctrl+Shift+4`) |
| Lateral esq. inferior | Diff (`Cmd+Shift+D`) | Terminal (``Ctrl+` ``) |
| Lateral dir. superior | `/compact` | `/context` |
| Lateral dir. inferior | Navegador (`Cmd+Shift+B`) | Atalhos do app (`Cmd+/`) |

Todos os atalhos acima são da documentação oficial do app desktop. Falta confirmar no app: se o cartão de permissão aceita `Enter` e as setas (para o dial aprovar pedidos), e se `Page Up/Down` rola a conversa.

---

## Variante secundária: CLI (Warp e Terminal)

Mesmo perfil vinculado aos dois apps. No Warp, o Claude Code recebe as teclas direto enquanto está rodando. Se algum atalho do Warp roubar uma tecla (por exemplo `Ctrl+G`), ajustamos na construção.

### D200H, página 1: Controle

| Tecla | Função | Atalho |
| --- | --- | --- |
| 1 | Parar | `Esc` |
| 2 | Rewind | `Esc` `Esc` (multi-ação) |
| 3 | Modo de permissão | `Shift+Tab` |
| 4 | Modelo | `Option+P` |
| 5 | Plano | `/plan` + Enter |
| 6 | Sim | `1` |
| 7 | Sim, sempre | `2` |
| 8 | Não | `Esc` |
| 9 | Segundo plano | `Ctrl+B` |
| 10 | Editor externo | `Ctrl+G` |
| 11 | Colar imagem | `Ctrl+V` |
| 12 | Transcrição | `Ctrl+O` |
| 13 | ▶ Comandos | página 2 (a mesma lista de comandos `/` da variante desktop) |
| Tela larga | Status | Plugin próprio |

### D100H: CLI

| Controle | Curto / gesto | Longo |
| --- | --- | --- |
| Girar | `↓` / `↑` (opções de permissão, menu `/`, histórico) | |
| Pressionar | `Enter` | |
| Pressionar + girar | `Shift+Tab` (trocar modo girando) | |
| Topo esquerdo | Parar (`Esc`) | Rewind (`Esc Esc`) |
| Topo centro | Transcrição (`Ctrl+O`) | Tarefas (`Ctrl+T`) |
| Topo direito | Modelo (`Option+P`) | `/effort` |
| Lateral esq. superior | Colar imagem (`Ctrl+V`) | Print de área |
| Lateral esq. inferior | Segundo plano (`Ctrl+B`) | Editor externo (`Ctrl+G`) |
| Lateral dir. superior | `/compact` | `/context` |
| Lateral dir. inferior | Guardar prompt (`Ctrl+S`) | `/clear` |

---

## Plugin próprio: `claude-status`

É a única peça que os recursos nativos não cobrem, e a que mais economiza tempo: você para de olhar a tela para saber se o Claude está esperando você.

**Como funciona:**

1. Hooks do Claude Code (`UserPromptSubmit`, `PreToolUse`, `Notification`, `Stop`) rodam um script curto que grava o estado em `~/.claude/ulanzi/status.json`. Os hooks ficam em `~/.claude/settings.json`, que vale tanto para o CLI quanto para as sessões locais do app desktop.
2. O plugin (Node.js) observa esse arquivo e desenha o status na tela larga do D200H (ou numa tecla).
3. Estados:
   - **Trabalhando**: terracota animado.
   - **Esperando você** (permissão ou pergunta): terracota piscando.
   - **Pronto**: creme, com o tempo desde o fim.
   - **Sem sessão**: cinza.
4. Com várias sessões abertas, mostra quantas estão esperando você.
5. Tocar o status traz o app ou o terminal da sessão para a frente.

**Multiplataforma:** Node.js 20, com os hooks em script Node (não Bash), então o mesmo plugin roda no Windows.

**Referências** (Stream Deck, mesma ideia): [JulienCr/streamdeck-claude](https://github.com/JulienCr/streamdeck-claude), [saeedkolivand/claude-usage-streamdeck-plugin](https://github.com/saeedkolivand/claude-usage-streamdeck-plugin).

---

## Ícones

Veja [icones/ESTILO.md](icones/ESTILO.md) e a prévia em [icones/amostras/previa.png](icones/amostras/previa.png).

## Ordem de construção (depois da sua aprovação)

1. Ícones da variante desktop (3 páginas + rótulos do D100), SVG e PNG.
2. Montar o perfil desktop no Ulanzi Studio e exportar para `macos/`.
3. Plugin `claude-status` com os hooks.
4. Variante CLI (Warp e Terminal).
5. Port para Windows (`Cmd` → `Ctrl`, `Option` → `Alt`).
