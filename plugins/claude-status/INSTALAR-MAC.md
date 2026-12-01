# Claude Status v1: instalar e testar no Mac

Tempo: uns 10 minutos. Você precisa do Ulanzi Studio 3.3 ou mais novo (o seu é o 3.4.16) e do D200H conectado.

O plugin traz três teclas ao vivo:

| Tecla | Mostra | Toque |
| --- | --- | --- |
| **Status** | trabalhando (terracota, cursor piscando), sua vez (borda piscando, o Claude pediu permissão ou fez uma pergunta), pronto (creme), compactando, ociosa, sem sessão. Em cima, o nome da pasta do projeto. Um número no canto quando mais de uma sessão espera você. | traz o app da sessão para a frente (Claude, Warp ou Terminal) |
| **Uso do plano** | % do limite de 5 horas e em quanto tempo ele zera. Fica vermelho a partir de 80%. | alterna entre 5 horas e semana |
| **Contexto** | anel com o contexto usado pela sessão ativa | digita `/compact` e Enter, só se o Claude, o Warp ou o Terminal estiver em primeiro plano |

## 1. Copiar o plugin para o Studio

1. Baixe `com.ulanzi.claudestatus.ulanziPlugin.zip` (anexado na conversa, ou em `plugins/claude-status/dist/` do repositório) e dê dois cliques para descompactar. Vai aparecer a pasta `com.ulanzi.claudestatus.ulanziPlugin`.
2. No Finder, aperte `Cmd+Shift+G`, cole o caminho abaixo e aperte Enter:
   ```
   ~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/
   ```
3. Arraste a pasta `com.ulanzi.claudestatus.ulanziPlugin` para dentro dessa pasta `Plugins`.
4. Feche o Ulanzi Studio de vez (`Cmd+Q`) e abra de novo.

> Quer atualizar pelo Git em vez de copiar? Clone o repositório e crie um link no lugar da cópia:
> ```bash
> git clone https://github.com/evandrobm/ulanzi.git ~/Projetos/ulanzi
> ln -s ~/Projetos/ulanzi/plugins/claude-status/com.ulanzi.claudestatus.ulanziPlugin \
>   ~/Library/Application\ Support/Ulanzi/UlanziDeck/Plugins/com.ulanzi.claudestatus.ulanziPlugin
> ```
> Depois de cada `git pull`, feche e abra o Studio.

## 2. Colocar as teclas

1. No Studio, escolha o D200H e uma página com três teclas livres (pode ser a do perfil Claude do passo 6).
2. Na lista de ações, procure a categoria **Claude Status**. Se não aparecer, limpe a busca e confira se o Studio foi reaberto.
3. Arraste as ações para as posições do plano v6:
   - **Status**: linha 1, coluna 4.
   - **Uso do plano**: linha 3, coluna 2.
   - **Contexto**: linha 3, coluna 3.

A tecla Status vai mostrar um **plugue terracota escrito "conectar"**. É o sinal de que falta o passo 3.

## 3. Conectar ao Claude Code

1. Clique na tecla **Status** no Studio para abrir a configuração dela.
2. Clique em **Conectar ao Claude Code**. Deve aparecer a bolinha verde e "Conectado".

O que esse botão faz:

- Copia dois scripts pequenos para `~/.claude/ulanzi/bin/`.
- Faz um backup do seu `~/.claude/settings.json` (fica ao lado dele, com `antes-ulanzi` no nome).
- Acrescenta hooks e uma status line no `settings.json`. Os hooks que você já tem continuam lá. Se você já tinha uma status line, ela continua aparecendo igual: a nossa grava os números e chama a sua.

Os hooks usam o Node que vem dentro do Ulanzi Studio, então você não precisa instalar nada. Para desfazer, use o botão **Desconectar** na mesma tela.

## 4. Testar

Abra uma sessão **nova** do Claude Code (as sessões que já estavam abertas não leem os hooks novos).

| O que fazer | O que a tecla deve mostrar |
| --- | --- |
| Abrir a sessão | Status: **ociosa**, com o nome da pasta |
| Mandar um pedido que use ferramentas | Status: **trabalhando** (terracota) |
| Esperar o Claude pedir permissão | Status: **sua vez**, com a borda piscando |
| Esperar a resposta terminar | Status: **pronto** (creme) |
| Tocar na tecla Status com outro app na frente | o app da sessão vem para a frente |
| Depois da primeira resposta | Uso e Contexto mostram os números (antes disso, "sem dados" e "--") |
| Tocar em Uso | troca para **semana** |
| Com o Claude na frente, tocar em Contexto | digita `/compact` e Enter |

Para o Contexto conseguir digitar, o macOS pede uma permissão uma vez: Ajustes do Sistema > Privacidade e Segurança > **Acessibilidade** > ligar o **Ulanzi Studio**. Se a tecla mostrar um alerta ao tocar, é isso.

## 5. O que eu preciso que você me conte

Estas são as dúvidas que só o seu Mac responde:

1. **App desktop, aba Code:** a tecla Status muda de estado? (os hooks devem rodar nas sessões locais.)
2. **App desktop, aba Code:** Uso e Contexto aparecem? O app desktop não roda a status line, então desde a versão 0.1.1 o Contexto é lido do arquivo da conversa e o Uso é consultado na sua conta (veja abaixo).
3. **Uso:** o seu plano mostra os limites? (`rate_limits` só vem para quem assina Pro ou Max.)
4. **Visual:** o texto aparece certinho nas teclas? O desenho é um SVG que o próprio Studio rasteriza. Se a fonte ou os acentos ficarem estranhos, eu troco para PNG.
5. Uma foto do deck funcionando, se der.

## 6. Montar o resto da página (perfil v6)

O perfil ainda não vem pronto: eu não consigo gerar o arquivo de perfil do Studio daqui. Montando uma vez à mão e exportando, eu coloco ele dentro do plugin para instalar sozinho nas próximas vezes.

1. Crie um perfil **Claude** no D200H e ligue a troca automática para o app **Claude**.
2. Para cada tecla, use a ação nativa do Studio indicada e, no ícone, escolha o PNG da pasta `icones/claude-code/png/` do repositório (ou do zip de ícones anexado).

| Posição | Tecla | Ação do Studio | Configuração | Ícone |
| --- | --- | --- | --- | --- |
| 1,1 | Falar | Atalho | `Cmd+D` (ditado do app Claude) | `falar.png` |
| 1,2 | Enviar | Atalho | `Enter` | `enviar.png` |
| 1,3 | Parar | Atalho | `Esc` | `parar.png` |
| 1,4 | Status | **Claude Status > Status** | conectar (passo 3) | automático |
| 1,5 | Nova | Atalho | `Cmd+N` | `nova-sessao.png` |
| 2,1 | Chat | Atalho | `Cmd+1` | `modo-chat.png` |
| 2,2 | Cowork | Atalho | `Cmd+2` | `modo-cowork.png` |
| 2,3 | Code | Atalho | `Cmd+3` | `modo-code.png` |
| 2,4 | Modo | Atalho | `Cmd+Shift+M` | `modo.png` |
| 2,5 | Modelo | Atalho | `Cmd+Shift+I` | `modelo.png` |
| 3,1 | Comandos | Janela pop-up de funções | 8 fatias, cada uma uma ação de Texto que digita o comando e dá Enter: `/compact`, `/clear`, `/context`, `/usage`, `/code-review`, `/simplify`, `/resume`, e "faça commit das mudanças" | `comandos-radial.png` |
| 3,2 | Uso | **Claude Status > Uso do plano** | nenhuma | automático |
| 3,3 | Contexto | **Claude Status > Contexto** | nenhuma | automático |
| tela larga | fundo | imagem de fundo, modo Fundo sólido | `tela-larga-desktop.png` | |

O D100H segue a tabela do [plano do perfil](../../perfis/claude-code/README.md#d100h-app-desktop).

3. No fim, exporte o perfil pelo Studio e me mande o arquivo. Também vale me dizer o que não funcionou (por exemplo, se `Cmd+1/2/3` trocam mesmo de aba no seu app).

## Se algo der errado

| Sintoma | O que ver |
| --- | --- |
| A categoria Claude Status não aparece | A pasta precisa estar direto em `Plugins/`, com o `manifest.json` dentro dela (não uma pasta dentro da outra). Feche e abra o Studio. |
| A tecla fica em "conectar" mesmo depois do botão | Abra uma sessão nova do Claude Code e mande um pedido. Confira se `~/.claude/ulanzi/sessions/` ganhou um arquivo. |
| O botão Conectar dá erro de `settings.json` | O arquivo tem algum erro de JSON. Nada foi alterado. Me mande o erro. |
| Uso fica em "sem dados" | Na configuração da tecla Status, veja a mensagem embaixo de **Mostrar o uso do plano no app desktop** (vem ligado). "Sem login" quer dizer que o plugin não achou o login do Claude Code: abra o Claude Code no terminal uma vez e faça login. No terminal, a status line também grava o uso. |
| Uso mostra "sem login" ou "login vencido" | O app desktop não deixa o plugin ler o login dele. Faça login uma vez no Claude Code pelo terminal (Warp ou Terminal: rode `claude` e entre com a sua conta). O plugin lê esse login em até 3 minutos. Se aparecer "login vencido", rode `claude` de novo. |
| Status e Contexto não mudam nas conversas do chat ou do Cowork | É esperado: só sessões do Claude Code (aba Code do app ou terminal) avisam o plugin. Conversas do chat e do Cowork não rodam os hooks. |
| Contexto fica em "--" no app desktop | Clique em **Reinstalar conexão** na tecla Status (o hook novo guarda o arquivo da conversa) e mande uma mensagem numa sessão nova. |
| Quero tirar tudo | Botão **Desconectar** na configuração da Status. Depois apague a pasta do plugin em `Plugins/`. |

Os arquivos de estado ficam em `~/.claude/ulanzi/` e podem ser apagados a qualquer momento.
