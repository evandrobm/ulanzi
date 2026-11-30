"""Dados do simulador: o que cada tecla, botão e gesto faz em cada variante do perfil."""

def k(icon, nome, atalho, desc, origem="nativo", confirmar=None, vai=None):
    d = {"icon": icon, "nome": nome, "atalho": atalho, "desc": desc, "origem": origem}
    if confirmar: d["confirmar"] = confirmar
    if vai is not None: d["vai"] = vai
    return d

def b(curto, longo):
    return {"curto": curto, "longo": longo}

def a(nome, atalho, desc, confirmar=None):
    d = {"nome": nome, "atalho": atalho, "desc": desc}
    if confirmar: d["confirmar"] = confirmar
    return d

STATUS = k("status-trabalhando", "Status do Claude", "toque: traz a sessão para a frente",
           "Mostra em tempo real se o Claude está trabalhando, esperando você (permissão ou pergunta), pronto, compactando, com erro ou sem sessão. Com várias sessões, mostra quantas esperam você.",
           "plugin")

COMANDOS = [
    k("cmd-compact", "/compact", "digita /compact + Enter", "Resume a conversa para liberar contexto sem perder o fio."),
    k("cmd-context", "/context", "digita /context + Enter", "Mostra quanto do contexto já foi usado e com o quê."),
    k("cmd-usage", "/usage", "digita /usage + Enter", "Mostra o uso do plano e os limites."),
    k("cmd-code-review", "/code-review", "digita /code-review + Enter", "Revisa as mudanças atuais procurando bugs."),
    k("cmd-simplify", "/simplify", "digita /simplify + Enter", "Revisa o código alterado em busca de simplificação e reuso, e aplica."),
    k("cmd-security-review", "/security-review", "digita /security-review + Enter", "Revisão de segurança das mudanças do branch."),
    k("commit", "Commit", "prompt: faça commit das mudanças com uma boa mensagem", "Pede ao Claude para fazer o commit com uma mensagem bem escrita."),
    k("abrir-pr", "Abrir PR", "prompt: faça push e abra um pull request", "Pede ao Claude para subir o branch e abrir o pull request."),
    k("cmd-pr-comments", "/pr-comments", "digita /pr-comments + Enter", "Traz os comentários do PR para a conversa."),
    k("cmd-init", "/init", "digita /init + Enter", "Cria ou atualiza o CLAUDE.md do projeto."),
    k("atalhos", "Atalhos do app", "Cmd+/", "Abre a lista de atalhos do app desktop.", confirmar="No CLI esta tecla não faz nada; no perfil CLI ela vira /help."),
    k("nav-sessao", "◀ Sessão", "vai para a página 1", "Volta para o painel principal.", vai=0),
    k("nav-prompts", "▶ Prompts", "vai para a página 3", "Abre os prompts favoritos.", vai=2),
]

PROMPTS = [
    k("p-explicar", "Explicar", "prompt: explique o que este código faz", "Prompt pronto, enviado com Enter."),
    k("p-testar", "Testar e corrigir", "prompt: rode os testes e corrija o que falhar", "Prompt pronto, enviado com Enter."),
    k("p-criar-testes", "Criar testes", "prompt: escreva testes para o que você acabou de mudar", "Prompt pronto, enviado com Enter."),
    k("p-revisar", "Revisar diff", "prompt: revise o diff atual e aponte problemas", "Prompt pronto, enviado com Enter."),
    k("p-continuar", "Continuar", "prompt: continue", "Para quando o Claude parou no meio e você só quer que siga."),
    k("p-plano", "Plano primeiro", "prompt: mostre o plano antes de mexer no código", "Prompt pronto, enviado com Enter."),
    k("p-resumo", "Resumo", "prompt: resuma o que foi feito nesta sessão", "Prompt pronto, enviado com Enter."),
    k("p-docs", "Docs", "prompt: atualize a documentação afetada", "Prompt pronto, enviado com Enter."),
    k("p-livre", "Livre", "a definir", "Vaga para um prompt seu. Vamos preencher depois de uma semana de uso."),
    k("p-livre", "Livre", "a definir", "Vaga para um prompt seu."),
    k("p-livre", "Livre", "a definir", "Vaga para um prompt seu."),
    k("nav-comandos-volta", "◀ Comandos", "vai para a página 2", "Volta para os comandos.", vai=1),
    k("nav-sessao-inicio", "◀◀ Sessão", "vai para a página 1", "Volta direto para o painel principal.", vai=0),
]

DESKTOP = {
    "nome": "App desktop",
    "quando": "Ativa sozinha quando o app Claude está em foco. É a variante principal.",
    "larga": "tela-larga-desktop",
    "paginas": [
        {"nome": "Sessão", "teclas": [
            k("parar", "Parar", "Esc", "Interrompe a resposta do Claude na hora. O trabalho feito até ali fica."),
            k("nova-sessao", "Nova sessão", "Cmd+N", "Abre uma sessão nova para outra tarefa em paralelo."),
            k("modo", "Modo de permissão", "Cmd+Shift+M", "Abre o menu de modo: Manual, Aceitar edições, Plano, Auto."),
            k("modelo", "Modelo", "Cmd+Shift+I", "Abre o menu de modelo."),
            k("esforco", "Esforço", "Cmd+Shift+E", "Abre o menu de esforço (quanto o Claude pensa)."),
            k("plano", "Plano", "digita /plan + Enter", "Entra em modo plano: o Claude desenha a abordagem antes de mexer no código.", confirmar="Precisa do cursor na caixa de prompt."),
            k("diff", "Diff", "Cmd+Shift+D", "Mostra ou esconde o painel de diff."),
            k("terminal", "Terminal", "Ctrl+`", "Mostra ou esconde o painel de terminal."),
            k("navegador", "Navegador", "Cmd+Shift+B", "Mostra ou esconde o navegador embutido."),
            STATUS,
            k("print", "Print de área", "Cmd+Ctrl+Shift+4", "Seleciona uma área da tela e copia para a área de transferência. Depois, a tecla Colar põe a imagem no prompt."),
            k("colar", "Colar no prompt", "Cmd+V", "Cola texto ou imagem na caixa de prompt."),
            k("nav-comandos", "▶ Comandos", "vai para a página 2", "Abre a página de comandos.", vai=1),
        ]},
        {"nome": "Comandos", "teclas": COMANDOS},
        {"nome": "Prompts", "teclas": PROMPTS},
    ],
    "dial": {
        "girar": a("Girar", "↻ Cmd+Shift+]   ↺ Cmd+Shift+[", "Passa para a próxima sessão ou volta para a anterior."),
        "pressionar": a("Pressionar", "Enter", "Envia o prompt ou confirma a opção escolhida.", confirmar="Ver no app se o cartão de permissão aceita Enter."),
        "pressionar_girar": a("Pressionar + girar", "↓ / ↑", "Anda pelas opções de um menu aberto (modo, modelo, esforço, permissão)."),
        "combo": a("Topo-centro segurado + girar", "Page Down / Page Up", "Rola a conversa sem tirar a mão do dial.", confirmar="Ver se a conversa rola com Page Up/Down."),
    },
    "botoes": {
        "tl": b(a("Parar", "Esc", "Interrompe o Claude."), a("Fechar painel", "Cmd+\\", "Fecha o painel em foco.")),
        "tc": b(a("Nova sessão", "Cmd+N", "Abre uma sessão nova."), a("Chat lateral", "Cmd+;", "Pergunta rápida ao lado, sem desviar a sessão.")),
        "tr": b(a("Modo", "Cmd+Shift+M", "Menu de modo de permissão."), a("Modelo", "Cmd+Shift+I", "Menu de modelo.")),
        "ls": b(a("Colar", "Cmd+V", "Cola no prompt."), a("Print de área", "Cmd+Ctrl+Shift+4", "Captura uma área para a área de transferência.")),
        "li": b(a("Diff", "Cmd+Shift+D", "Painel de diff."), a("Terminal", "Ctrl+`", "Painel de terminal.")),
        "rs": b(a("/compact", "digita /compact", "Compacta o contexto."), a("/context", "digita /context", "Mostra o uso de contexto.")),
        "ri": b(a("Navegador", "Cmd+Shift+B", "Navegador embutido."), a("Atalhos", "Cmd+/", "Lista de atalhos do app.")),
    },
}

CLI_P1 = [
    k("parar", "Parar", "Esc", "Interrompe o Claude e deixa você corrigir o rumo."),
    k("rewind", "Rewind", "Esc Esc", "Abre o menu para voltar código e conversa a um ponto anterior."),
    k("modo", "Modo de permissão", "Shift+Tab", "Alterna Manual, Aceitar edições, Plano e Auto a cada toque."),
    k("modelo", "Modelo", "Option+P", "Troca de modelo sem apagar o prompt.", confirmar="Ver se o Warp entrega Option+P ao Claude Code."),
    k("plano", "Plano", "digita /plan + Enter", "Entra em modo plano."),
    k("sim", "Sim", "1", "Aprova o pedido de permissão em foco."),
    k("sim-sempre", "Sim, sempre", "2", "Aprova e não pergunta de novo nesta sessão."),
    k("nao", "Não", "Esc", "Recusa o pedido de permissão."),
    k("segundo-plano", "Segundo plano", "Ctrl+B", "Manda o comando ou agente em execução para o fundo."),
    k("editor", "Editor externo", "Ctrl+G", "Escreve o prompt no seu editor de texto.", confirmar="Ver se o Warp não captura Ctrl+G."),
    k("colar", "Colar imagem", "Ctrl+V", "Cola uma imagem da área de transferência no prompt."),
    STATUS,
    k("nav-comandos", "▶ Comandos", "vai para a página 2", "Abre a página de comandos.", vai=1),
]

CLI_COMANDOS = [dict(c) for c in COMANDOS]
CLI_COMANDOS[10] = k("atalhos", "Ajuda", "digita /help + Enter", "Mostra a ajuda e os comandos do Claude Code.")
CLI_COMANDOS[11] = k("nav-sessao", "◀ Controle", "vai para a página 1", "Volta para o painel principal.", vai=0)

CLI = {
    "nome": "CLI",
    "quando": "Ativa sozinha quando o Warp ou o Terminal está em foco.",
    "larga": "tela-larga-cli",
    "paginas": [
        {"nome": "Controle", "teclas": CLI_P1},
        {"nome": "Comandos", "teclas": CLI_COMANDOS},
        {"nome": "Prompts", "teclas": PROMPTS},
    ],
    "dial": {
        "girar": a("Girar", "↓ / ↑", "Anda pelas opções de permissão, pelo menu / e pelo histórico de prompts."),
        "pressionar": a("Pressionar", "Enter", "Confirma a opção ou envia o prompt."),
        "pressionar_girar": a("Pressionar + girar", "Shift+Tab", "Troca o modo de permissão girando."),
        "combo": a("Topo-centro segurado + girar", "livre", "Ainda sem uso no CLI."),
    },
    "botoes": {
        "tl": b(a("Parar", "Esc", "Interrompe o Claude."), a("Rewind", "Esc Esc", "Volta a um ponto anterior.")),
        "tc": b(a("Transcrição", "Ctrl+O", "Mostra os detalhes de cada ferramenta usada."), a("Tarefas", "Ctrl+T", "Mostra ou esconde a lista de tarefas do Claude.")),
        "tr": b(a("Modelo", "Option+P", "Troca de modelo."), a("Esforço", "digita /effort", "Ajusta o esforço.")),
        "ls": b(a("Colar imagem", "Ctrl+V", "Cola imagem no prompt."), a("Print de área", "Cmd+Ctrl+Shift+4", "Captura uma área da tela.")),
        "li": b(a("Segundo plano", "Ctrl+B", "Manda a tarefa para o fundo."), a("Editor externo", "Ctrl+G", "Abre o prompt no editor.")),
        "rs": b(a("/compact", "digita /compact", "Compacta o contexto."), a("/context", "digita /context", "Uso de contexto.")),
        "ri": b(a("Guardar prompt", "Ctrl+S", "Guarda o rascunho e limpa; de novo, devolve."), a("/clear", "digita /clear", "Começa uma conversa limpa.")),
    },
}

ESTADOS = [("status-trabalhando", "Trabalhando"), ("status-esperando", "Esperando você"), ("status-pronto", "Pronto"),
           ("status-compactando", "Compactando"), ("status-erro", "Erro"), ("status-ocioso", "Sem sessão")]
