"""Dados do simulador: o que cada tecla, botão e gesto faz em cada variante do perfil.

v5: uma página só no D200H, com foco em ditado, troca Chat/Cowork/Code e status.
"""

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

DITADO = "Ctrl+Option+Cmd+D"  # atalho do Ditado do macOS que vamos configurar (Ajustes > Teclado > Ditado > Atalho > Personalizar)

RADIAL = [["/compact", "Compacta o contexto"], ["/clear", "Conversa limpa"], ["/context", "Uso de contexto"], ["/usage", "Uso do plano"],
          ["/code-review", "Revisa as mudanças"], ["/simplify", "Simplifica o código alterado"], ["/resume", "Retoma uma sessão"], ["Commit", "prompt: faça commit das mudanças"]]

COMANDOS_RADIAL = k("comandos-radial", "Comandos", "abre a Janela pop-up de funções",
    "Abre o menu radial do Studio na tela com 8 comandos. Você escolhe a fatia e o comando é digitado no prompt. Assim os comandos que você usa de vez em quando ficam a um toque, sem ocupar teclas.",
    confirmar="Ver se dá para escolher a fatia girando o dial do D100H, ou só com o mouse.")
COMANDOS_RADIAL["radial"] = RADIAL

USO = k("uso-5h", "Uso do plano (ao vivo)", "toque: alterna 5 horas / semana",
    "Mostra sempre quanto do limite de 5 horas já foi usado e em quanto tempo ele zera. Um toque troca para o limite semanal. Fica vermelho acima de 80%.",
    "plugin", confirmar="Os números vêm da status line do Claude Code (rate_limits). Testar se o app desktop também roda a status line; no CLI ela funciona.")
USO["extra"] = ["uso-5h", "uso-semana"]

CONTEXTO = k("uso-contexto", "Contexto da sessão (ao vivo)", "toque: digita /compact",
    "Anel com quanto do contexto da sessão ativa já foi usado. Quando estiver cheio, um toque compacta.",
    "plugin", confirmar="Mesmo dado da status line (context_window.used_percentage).")

STATUS = k("status-trabalhando", "Status do Claude", "toque: traz a sessão para a frente",
           "Mostra em tempo real se o Claude está trabalhando, esperando você (permissão ou pergunta), pronto, compactando, com erro ou sem sessão. Com várias sessões, mostra quantas esperam você.",
           "plugin")

DESKTOP = {
    "nome": "App desktop",
    "quando": "Ativa sozinha quando o app Claude está em foco. É a variante principal.",
    "larga": "tela-larga-desktop",
    "paginas": [{"nome": "Claude", "teclas": [
        k("falar", "Falar", DITADO,
          "Liga o Ditado do macOS na caixa de prompt: você fala e o texto aparece. Tocar de novo para de ouvir. Funciona em qualquer aba (Chat, Cowork, Code), em português.",
          confirmar="O app Claude não tem atalho próprio para o microfone da janela principal. Por isso usamos o Ditado do sistema, com um atalho personalizado que o deck consegue enviar."),
        k("enviar", "Enviar", "Enter", "Envia o que está no prompt, depois de ditar ou revisar o texto."),
        k("parar", "Parar", "Esc", "Interrompe a resposta do Claude na hora. O trabalho feito até ali fica."),
        STATUS,
        k("nova-sessao", "Nova sessão", "Cmd+N", "Abre uma conversa ou sessão nova na aba em que você está."),
        k("modo-chat", "Chat", "Cmd+1", "Vai para a aba Chat.", confirmar="Há relatos de Cmd+1/2/3 parando de funcionar em algumas versões do app. Testar no seu."),
        k("modo-cowork", "Cowork", "Cmd+2", "Vai para a aba Cowork.", confirmar="Testar Cmd+2 na sua versão do app."),
        k("modo-code", "Code", "Cmd+3", "Vai para a aba Code.", confirmar="Testar Cmd+3 na sua versão do app."),
        k("modo", "Modo de permissão", "Cmd+Shift+M", "Abre o menu de modo: Manual, Aceitar edições, Plano, Auto. Gire o dial apertado para escolher."),
        k("modelo", "Modelo", "Cmd+Shift+I", "Abre o menu de modelo."),
        COMANDOS_RADIAL,
        USO,
        CONTEXTO,
    ]}],
    "dial": {
        "girar": a("Girar", "↻ Cmd+Shift+]   ↺ Cmd+Shift+[", "Passa para a próxima sessão ou volta para a anterior."),
        "pressionar": a("Pressionar", "Enter", "Envia o prompt ou confirma a opção escolhida.", confirmar="Ver no app se o cartão de permissão aceita Enter."),
        "pressionar_girar": a("Pressionar + girar", "↓ / ↑", "Anda pelas opções de um menu aberto (modo, modelo, permissão)."),
        "combo": a("Topo-centro segurado + girar", "Page Down / Page Up", "Rola a conversa sem tirar a mão do dial.", confirmar="Ver se a conversa rola com Page Up/Down."),
    },
    "botoes": {
        "tl": b(a("Parar", "Esc", "Interrompe o Claude."), a("Fechar painel", "Cmd+\\", "Fecha o painel em foco.")),
        "tc": b(a("Falar", DITADO, "Liga e desliga o ditado. Fica no polegar enquanto a outra mão está no mouse."),
                a("Parar de falar e enviar", f"{DITADO}   Enter", "Desliga o ditado e envia o texto em seguida (multi-ação com pequena pausa).", confirmar="Ajustar a pausa entre as duas teclas no Studio.")),
        "tr": b(a("Modo", "Cmd+Shift+M", "Menu de modo de permissão."), a("Modelo", "Cmd+Shift+I", "Menu de modelo.")),
        "ls": b(a("Colar", "Cmd+V", "Cola texto ou o print no prompt."), a("Print de área", "Cmd+Ctrl+Shift+4", "Captura uma área para colar depois.")),
        "li": b(a("Code", "Cmd+3", "Vai para a aba Code."), a("Chat", "Cmd+1", "Vai para a aba Chat.")),
        "rs": b(a("Comandos", "Janela pop-up de funções", "Abre o menu radial com os 8 comandos."), a("/compact", "digita /compact", "Compacta o contexto.")),
        "ri": b(a("Nova sessão", "Cmd+N", "Abre uma sessão nova."), a("Chat lateral", "Cmd+;", "Pergunta rápida ao lado, sem desviar a sessão.")),
    },
}

CLI = {
    "nome": "CLI",
    "quando": "Ativa sozinha quando o Warp ou o Terminal está em foco.",
    "larga": "tela-larga-cli",
    "paginas": [{"nome": "Claude", "teclas": [
        k("falar", "Falar", "Space (modo /voice tap)",
          "Com o prompt vazio, um toque começa a gravar e outro para. Com 3 palavras ou mais, o Claude Code já envia sozinho. É o ditado do próprio Claude Code.",
          confirmar="Ligar uma vez com /voice tap. Se preferir o Ditado do macOS, a tecla usa o mesmo atalho do perfil desktop."),
        k("enviar", "Enviar", "Enter", "Envia o prompt."),
        k("parar", "Parar", "Esc", "Interrompe o Claude e deixa você corrigir o rumo."),
        STATUS,
        k("rewind", "Rewind", "Esc Esc", "Abre o menu para voltar código e conversa a um ponto anterior."),
        k("sim", "Sim", "1", "Aprova o pedido de permissão em foco."),
        k("sim-sempre", "Sim, sempre", "2", "Aprova e não pergunta de novo nesta sessão."),
        k("nao", "Não", "Esc", "Recusa o pedido de permissão."),
        k("modo", "Modo de permissão", "Shift+Tab", "Alterna Manual, Aceitar edições, Plano e Auto a cada toque."),
        k("modelo", "Modelo", "Option+P", "Troca de modelo sem apagar o prompt.", confirmar="Ver se o Warp entrega Option+P ao Claude Code."),
        COMANDOS_RADIAL,
        USO,
        CONTEXTO,
    ]}],
    "dial": {
        "girar": a("Girar", "↓ / ↑", "Anda pelas opções de permissão, pelo menu / e pelo histórico de prompts."),
        "pressionar": a("Pressionar", "Enter", "Confirma a opção ou envia o prompt."),
        "pressionar_girar": a("Pressionar + girar", "Shift+Tab", "Troca o modo de permissão girando."),
        "combo": a("Topo-centro segurado + girar", "livre", "Ainda sem uso no CLI."),
    },
    "botoes": {
        "tl": b(a("Parar", "Esc", "Interrompe o Claude."), a("Rewind", "Esc Esc", "Volta a um ponto anterior.")),
        "tc": b(a("Falar", "Space", "Começa e para a gravação (modo tap)."), a("Transcrição", "Ctrl+O", "Mostra os detalhes de cada ferramenta usada.")),
        "tr": b(a("Modelo", "Option+P", "Troca de modelo."), a("Esforço", "digita /effort", "Ajusta o esforço.")),
        "ls": b(a("Colar imagem", "Ctrl+V", "Cola imagem no prompt."), a("Print de área", "Cmd+Ctrl+Shift+4", "Captura uma área da tela.")),
        "li": b(a("Segundo plano", "Ctrl+B", "Manda a tarefa para o fundo."), a("Editor externo", "Ctrl+G", "Abre o prompt no editor.")),
        "rs": b(a("/compact", "digita /compact", "Compacta o contexto."), a("/clear", "digita /clear", "Começa uma conversa limpa.")),
        "ri": b(a("Guardar prompt", "Ctrl+S", "Guarda o rascunho e limpa; de novo, devolve."), a("Tarefas", "Ctrl+T", "Mostra a lista de tarefas do Claude.")),
    },
}

ESTADOS = [("status-trabalhando", "Trabalhando"), ("status-esperando", "Esperando você"), ("status-pronto", "Pronto"),
           ("status-compactando", "Compactando"), ("status-erro", "Erro"), ("status-ocioso", "Sem sessão")]
