# Perfil Claude Code (macOS)

**Status:** plano em revisão final, com [simulador interativo](simulador/README.md). Ícones em rascunho. Ulanzi Studio no Mac: **3.4.16**.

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

**D200H:** 13 teclas quadradas com tela e uma tela larga de 458×196 px que ocupa o espaço de duas teclas, no fim da última linha (confirmado no Ulanzi Studio):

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
| 10 | **Status do Claude** | trabalhando / esperando você / pronto | Plugin próprio |
| 11 | Print de área | `Cmd+Ctrl+Shift+4` (vai para a área de transferência) | Nativo |
| 12 | Colar no prompt | `Cmd+V` | Nativo |
| 13 | ▶ Comandos | página 2 | Nativo |
| Tela larga | Fundo do perfil + hora; tocar abre o popup de predefinições | | Nativo |

O chat lateral (`Cmd+;`) sai do D200H e fica no toque longo do botão do topo-centro do D100H.

**Tela larga.** Ela não aceita ações nem desenho de plugin, mas aceita uma **imagem de fundo (458×196)** sobreposta por um modo de exibição: hora, data/hora/dia, hora e dia, hora e data, tempo, CPU+RAM+GPU ou fundo sólido. Tocar nela abre o **popup de predefinições**, um seletor radial de perfis. O plano usa as duas coisas:

- **Fundo com a identidade do perfil**: grafite com o motivo `>▌` em terracota e o nome do perfil (`claude code · desktop`, `claude code · cli`) do lado esquerdo, deixando o lado direito livre para a hora. Modo de exibição: "Hora do mostrador". Assim você sabe de relance qual perfil está ativo.
- **Popup de predefinições como troca manual de perfil**: a troca automática pelo app em foco continua, e o popup serve para forçar Desktop, CLI ou outros perfis futuros. No popup, cada perfil aparece com o ícone dele, então o ícone de perfil entra na lista de ícones.
- **A confirmar:** se o fundo pode mudar por página (Sessão / Comandos / Prompts) ou só por perfil. Se puder, cada página ganha o nome dela no fundo.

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
| Tela larga | Fundo do perfil + hora; popup de predefinições | | Nativo |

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
| Tela larga | Fundo do perfil + hora; popup de predefinições |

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
| 12 | **Status** (plugin; a transcrição fica no D100H) | Plugin próprio |
| 13 | ▶ Comandos | página 2 (a mesma lista de comandos `/` da variante desktop) |
| Tela larga | Fundo do perfil + hora; popup de predefinições |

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

**Novidade da skill da Ulanzi:** o Ulanzi Studio 3.2+ já tem um monitor nativo de agentes de IA (`claude-code` e `codex`). Ele instala hooks no Claude Code e entrega aos plugins o estado de cada sessão: `idle`, `thinking`, `working`, `attention` (terminou e quer você), `notification` (esperando permissão), `error`, `sleeping`, `sweeping` (compactando), com título, modelo e lista de projetos e sessões. **Porém, hoje isso só é liberado quando um Ulanzi AU05 (Vibe Key) está conectado**, e você não tem um.

Por isso o plugin terá duas fontes, com a mesma tela:

1. **Monitor nativo do Studio**, quando estiver disponível (assinatura `subscribeAiAgentState`). Vale para o dia em que a Ulanzi liberar sem o AU05.
2. **Nossos hooks**, enquanto isso: hooks do Claude Code em `~/.claude/settings.json` (vale para o CLI e para as sessões locais do app desktop) gravam o estado em `~/.claude/ulanzi/status.json`, usando os mesmos nomes de estado do monitor nativo.

**Ações do plugin:**

| Ação | Tecla | Dial | Visual | Configuração |
| --- | --- | --- | --- | --- |
| Status | toque traz o app/terminal da sessão para a frente | não usa | ícone 196×196 desenhado na hora com `setImage`: trabalhando (terracota animado), esperando você (terracota piscando), pronto (creme), compactando, erro, sem sessão (cinza); título com nome da sessão e quantas esperam você | qual app trazer para frente (Claude desktop, Warp, Terminal) |
| Sessões (fase 2) | toque abre a sessão escolhida | girar escolhe entre as sessões abertas | nome da sessão e estado | não precisa |

**Versão do Studio:** o seu é 3.4.16, então podemos usar os comandos novos do protocolo V3.1 (`setImage`, `setTitle`, `setState`, exigem 3.3.0). O manifest declara `Software.MinVersion: "3.3.0"`.

**Regras do protocolo que seguimos:** no máximo 2 estados declarados por ação (o resto é imagem dinâmica), ícones PNG 196×196, `Devices: ["D200", "D200H", "D200X"]` (mais `Dial` para a ação Sessões), Node.js 20.12.2, versão mínima do Studio conforme os recursos usados.

**Multiplataforma:** Node.js com os hooks também em Node (não Bash), então o mesmo plugin roda no Windows.

**Como vamos construir:** a skill oficial está copiada neste repositório em `.claude/skills/ulanzi-plugin/` (licença MIT). Abrindo o Claude Code na pasta do repositório, ela carrega sozinha e traz o protocolo completo, o validador (`scripts/validate_plugin.py`) e o passo a passo de instalação local por link simbólico em `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/`. O teste final precisa rodar no seu Mac, com o Studio aberto.

**Referência de plugin Ulanzi bem feito:** [buzs/ulanzi-spotify-enhanced](https://github.com/buzs/ulanzi-spotify-enhanced): Node.js, ícone desenhado na hora com capa e título, dial navegando por playlists (o mesmo padrão da nossa ação Sessões), guia de configuração embutido e tradução pt_BR.

**Referências** (Stream Deck, mesma ideia): [JulienCr/streamdeck-claude](https://github.com/JulienCr/streamdeck-claude), [saeedkolivand/claude-usage-streamdeck-plugin](https://github.com/saeedkolivand/claude-usage-streamdeck-plugin).

Depois de pronto, dá para publicar o plugin na loja da Ulanzi ([UGC](https://ugc.ulanzistudio.com/)).

---

## Ícones

Veja [icones/ESTILO.md](icones/ESTILO.md) e a prévia em [icones/amostras/previa.png](icones/amostras/previa.png).

## Ordem de construção (depois da sua aprovação)

1. Ícones da variante desktop (3 páginas + rótulos do D100), SVG e PNG 196×196, mais o fundo da tela larga (458×196) e o ícone do perfil para o popup.
2. Montar o perfil desktop no Ulanzi Studio e exportar para `macos/`.
3. Plugin `claude-status` com os hooks.
4. Variante CLI (Warp e Terminal).
5. Port para Windows (`Cmd` → `Ctrl`, `Option` → `Alt`).
