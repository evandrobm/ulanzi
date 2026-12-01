# Perfil Claude Code (macOS)

**Status:** v6. Plugin `claude-status` v0.1.0 pronto para testar no Mac ([como instalar](../../plugins/claude-status/INSTALAR-MAC.md)). **Veja o [simulador interativo](https://claude.ai/artifact/11UbYbkxsSvF8JxHWhGtom)**: ele é a forma principal de revisar o perfil. A fonte de cada tecla está em [simulador/dados.py](simulador/dados.py). Ulanzi Studio no Mac: 3.4.16.

## O que mudou na v5

Depois de ver o simulador, o Evandro apontou que só a primeira página teria uso real. Então:

- **D200H em uma página só.** Saíram as páginas de comandos e de prompts, e também plano, navegador, diff e terminal.
- **Entraram:** Falar (ditado), Enviar, troca entre Chat, Cowork e Code, além de `/context` e `/usage`.
- **D100H:** o botão do topo-centro virou o botão de falar. O toque curto liga e desliga o ditado. O toque longo desliga e já envia.

## O que vamos publicar

| Entrega | Conteúdo | Depende de |
| --- | --- | --- |
| **Plugin** `claude-status` | Ação Status (e, na fase 2, Sessões no dial). Traz o perfil Claude Code junto (`Profiles` com `AutoInstall`). | hooks do Claude Code |
| **Perfil** Claude Code | Variantes desktop e CLI, D200H + D100H. Só a tecla Status usa o plugin; o resto é nativo. | plugin, só para a tecla Status |
| **Ícones** Claude Code | Pacote em [icones/claude-code](../../icones/claude-code/ESTILO.md), útil também para quem monta o próprio layout. | nada |

## As duas variantes

| Variante | Quando ativa | Papel |
| --- | --- | --- |
| **App desktop** | app Claude em foco | Principal |
| **CLI** | Warp ou Terminal em foco | Secundária |

A troca é automática pelo app em foco. A tela larga (458×196) mostra o fundo do perfil ativo e, ao ser tocada, abre o popup de predefinições do Studio, onde dá para trocar de perfil à mão.

## Perfil pronto para importar

[gerar_perfil.py](gerar_perfil.py) monta os arquivos `.ulanziDeckProfile` do app desktop a partir do plano v6, com as teclas do plugin `claude-status` e os ícones de [icones/claude-code](../../icones/claude-code/ESTILO.md). O formato está em [docs/formato-perfil.md](../../docs/formato-perfil.md).

```bash
python3 perfis/claude-code/gerar_perfil.py --d200h <uuid> --d100h <uuid>
# ou crie perfis/claude-code/dispositivos.local.json: {"D200H": "...", "D100H": "..."}
```

Sai um arquivo por aparelho e sistema em `perfis/claude-code/saida/` (fora do Git, porque leva o número de série dos aparelhos). Para importar: Ulanzi Studio > lista de perfis > Importar.

| | macOS | Windows |
| --- | --- | --- |
| Atalhos | `⌘` | `Ctrl` no lugar de `Cmd` |
| Falar | Ditado do macOS, `⌃ ⌥ ⌘ D` | digitação por voz do Windows, `Win+H` |
| Teclas do plugin | tudo | Status, Uso e Contexto mostram os dados; tocar em Status e Contexto ainda só funciona no Mac |

Ficam de fora até calibrarmos com um perfil exportado: toques longos e botão+dial do D100H, a multi-ação "parar de falar e enviar", a imagem de fundo da tela larga e a troca automática pelo app. No D100H, o botão lateral direito superior digita `/compact` (o menu Comandos fica no D200H).

## D200H, app desktop

```
 [ Falar ] [ Enviar ] [ Parar ] [ Status ] [ Nova    ]
 [ Chat  ] [ Cowork ] [ Code  ] [ Modo   ] [ Modelo  ]
 [Comandos] [Uso 5h ] [Contexto] [   tela larga       ]
```

| Tecla | Atalho | Observação |
| --- | --- | --- |
| Falar | `Ctrl+Option+Cmd+D` (Ditado do macOS) | O app Claude não tem atalho para o microfone da janela principal. Usamos o Ditado do sistema, que funciona em qualquer aba e em português. |
| Enviar | `Enter` | |
| Parar | `Esc` | |
| Status | plugin `claude-status` | |
| Nova | `Cmd+N` | |
| Chat / Cowork / Code | `Cmd+1` / `Cmd+2` / `Cmd+3` | **A confirmar:** há relatos de versões em que esses atalhos pararam de funcionar. |
| Modo / Modelo | `Cmd+Shift+M` / `Cmd+Shift+I` | |
| Comandos | Janela pop-up de funções (menu radial do Studio, 8 fatias) | /compact, /clear, /context, /usage, /code-review, /simplify, /resume, Commit. **A confirmar:** se dá para escolher a fatia com o dial. |
| Uso 5h (ao vivo) | plugin; toque alterna 5 horas / semana | Lê `rate_limits` da status line do Claude Code. Fica vermelho acima de 80%. |
| Contexto (ao vivo) | plugin; toque digita /compact | Lê `context_window.used_percentage` da status line. |

O print de área passou para o toque longo do botão lateral esquerdo superior do D100H.

**Tela larga com imagem dinâmica: não dá.** O protocolo de plugins (V3.1) não tem nenhum comando para a tela larga do D200H. O fundo só é escolhido à mão na interface do Studio. Trocar o arquivo por fora seria gambiarra sem garantia, então as informações ao vivo ficam em teclas comuns.

**Plugin pronto para comparar:** o [AgentDeck](https://github.com/puritysb/AgentDeck) (MIT) já está no Marketplace da Ulanzi. Ele mostra status, opções de permissão e limites de uso do Claude Code no D200H, mas depende do daemon do AgentDeck (app de Mac para macOS 26+, ou `npx @agentdeck/setup`). Vale testar antes de construirmos o nosso.

### Ditado: como configurar (uma vez)

1. Ajustes do Sistema > Teclado > Ditado: ligar, idioma Português (Brasil).
2. Atalho > Personalizar: gravar `Ctrl+Option+Cmd+D`.
3. No Ulanzi Studio, a tecla Falar envia esse atalho, e a multi-ação "Parar de falar e enviar" envia o atalho, espera cerca de 0,5 s e aperta Enter.

No CLI, a tecla Falar usa o ditado do próprio Claude Code (`/voice tap`, tecla `Space`), que já envia sozinho quando a fala tem 3 palavras ou mais.

## D100H, app desktop

| Controle | Toque curto / gesto | Toque longo |
| --- | --- | --- |
| Dial: girar | Próxima / sessão anterior (`Cmd+Shift+]` / `[`) | |
| Dial: apertar | `Enter` | |
| Dial: apertar + girar | `↓` / `↑` em menus abertos | |
| Topo-centro + girar | Rolar a conversa | |
| Topo esquerdo | Parar (`Esc`) | Fechar painel (`Cmd+\`) |
| Topo centro | **Falar** | **Parar de falar e enviar** |
| Topo direito | Modo | Modelo |
| Lateral esq. superior | Colar (`Cmd+V`) | Print de área |
| Lateral esq. inferior | Code (`Cmd+3`) | Chat (`Cmd+1`) |
| Lateral dir. superior | `/context` | `/usage` |
| Lateral dir. inferior | Nova sessão | Chat lateral (`Cmd+;`) |

## Variante CLI

Ela tem a mesma ideia, com os atalhos do terminal: Falar (`Space`), Enviar, Parar, Status, Rewind, Sim / Sim sempre / Não (`1` / `2` / `Esc`), Modo (`Shift+Tab`), Modelo (`Option+P`), Colar imagem, `/context` e `/usage`. No dial, girar anda nos menus, apertar dá Enter e apertar+girar troca o modo. Os detalhes estão no simulador.

---

## Plugin próprio: `claude-status`

É a única peça que os recursos nativos não cobrem, e a que mais economiza tempo: você para de olhar a tela para saber se o Claude está esperando você.

**Novidade da skill da Ulanzi:** o Ulanzi Studio 3.2+ já tem um monitor nativo de agentes de IA (`claude-code` e `codex`). Ele instala hooks no Claude Code e entrega aos plugins o estado de cada sessão: `idle`, `thinking`, `working`, `attention` (terminou e quer você), `notification` (esperando permissão), `error`, `sleeping`, `sweeping` (compactando), com título, modelo e lista de projetos e sessões. **Porém, hoje isso só é liberado quando um Ulanzi AU05 (Vibe Key) está conectado**, e você não tem um.

Por isso o plugin terá duas fontes, com a mesma tela:

1. **Monitor nativo do Studio**, quando estiver disponível (assinatura `subscribeAiAgentState`). Vale para o dia em que a Ulanzi liberar sem o AU05.
2. **Nossos hooks**, enquanto isso: hooks do Claude Code em `~/.claude/settings.json` (vale para o CLI e para as sessões locais do app desktop) gravam o estado em `~/.claude/ulanzi/sessions/`, usando os mesmos nomes de estado do monitor nativo. A status line grava contexto e limites do plano.

**Ações do plugin (v0.1.0, pronto para testar):** veja [plugins/claude-status](../../plugins/claude-status/README.md) e o [passo a passo de instalação no Mac](../../plugins/claude-status/INSTALAR-MAC.md).

| Ação | Mostra | Toque |
| --- | --- | --- |
| Status | trabalhando, sua vez, pronto, compactando, ociosa, sem sessão; nome do projeto e quantas sessões esperam você | traz o app da sessão para a frente (Claude, Warp ou Terminal; configurável) |
| Uso do plano | % do limite de 5 horas ou da semana e quando zera | alterna 5 horas / semana |
| Contexto | anel com o contexto usado pela sessão ativa | digita `/compact` e Enter, só com o Claude na frente |
| Sessões (fase 2) | nome e estado da sessão escolhida no dial | abre a sessão |

A tecla Status tem um botão **Conectar ao Claude Code** que instala os hooks e a status line (com backup do `settings.json`), usando o Node que já vem no Studio.

**Versão do Studio:** o seu é 3.4.16, então podemos usar os comandos novos do protocolo V3.1 (`setImage`, `setTitle`, `setState`, exigem 3.3.0). O manifest declara `Software.MinVersion: "3.3.0"`.

**Regras do protocolo que seguimos:** no máximo 2 estados declarados por ação (o resto é imagem dinâmica), ícones PNG 196×196, `Devices: ["D200", "D200H", "D200X"]` (mais `Dial` para a ação Sessões), Node.js 20.12.2, versão mínima do Studio conforme os recursos usados.

**Multiplataforma:** Node.js com os hooks também em Node (não Bash), então o mesmo plugin roda no Windows.

**Como vamos construir:** a skill oficial está copiada neste repositório em `.claude/skills/ulanzi-plugin/` (licença MIT). Abrindo o Claude Code na pasta do repositório, ela carrega sozinha e traz o protocolo completo, o validador (`scripts/validate_plugin.py`) e o passo a passo de instalação local por link simbólico em `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/`. O teste final precisa rodar no seu Mac, com o Studio aberto.

**Referência de plugin Ulanzi bem feito:** [buzs/ulanzi-spotify-enhanced](https://github.com/buzs/ulanzi-spotify-enhanced): Node.js, ícone desenhado na hora com capa e título, dial navegando por playlists (o mesmo padrão da nossa ação Sessões), guia de configuração embutido e tradução pt_BR.

**Referências** (Stream Deck, mesma ideia): [JulienCr/streamdeck-claude](https://github.com/JulienCr/streamdeck-claude), [saeedkolivand/claude-usage-streamdeck-plugin](https://github.com/saeedkolivand/claude-usage-streamdeck-plugin).

Depois de pronto, dá para publicar o plugin na loja da Ulanzi ([UGC](https://ugc.ulanzistudio.com/)).

---

## Ícones

Rascunhos gerados por [gerar.py](../../icones/claude-code/gerar.py) e exportados por [renderizar.js](../../icones/claude-code/renderizar.js) (PNG 196×196 e 458×196). Estilo em [ESTILO.md](../../icones/claude-code/ESTILO.md).

## Ordem de construção (depois da sua aprovação)

1. Finalizar os ícones da página única e o fundo da tela larga.
2. Configurar o Ditado do macOS e montar o perfil desktop no Ulanzi Studio. Exportar para `macos/`.
3. Plugin `claude-status` com os hooks.
4. Variante CLI.
5. Port para Windows.
