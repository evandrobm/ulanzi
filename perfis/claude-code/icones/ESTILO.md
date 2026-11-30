# Estilo de ícones: Claude Code

Proposta para revisão. Inspirado no visual do Claude Code (terminal escuro, laranja terracota, texto mono), **sem usar o logo** da Anthropic/Claude.

## Princípios

- **Lê em 1 segundo** numa tecla pequena: um glifo grande, no máximo uma palavra curta.
- **Cor diz o tipo de ação**, o glifo diz qual ação.
- Motivo visual próprio: o **prompt `>` com cursor `▌`** do terminal, usado no ícone de status e nas teclas de navegação.

## Paleta

| Uso | Cor |
| --- | --- |
| Fundo | `#1F1E1C` (grafite quente) |
| Terracota (ação principal) | `#D97757` |
| Terracota escuro (pressionado / fundo de destaque) | `#B4532F` |
| Creme (glifo e texto) | `#F0EEE6` |
| Cinza quente (secundário, inativo) | `#8A8578` |
| Verde-oliva (aprovar) | `#8FA66B` |
| Tijolo (parar / negar) | `#C8553D` |

## Tipos de tecla

| Tipo | Visual | Exemplos |
| --- | --- | --- |
| Controle | fundo terracota sólido, glifo creme | Parar, Modo, Plano |
| Resposta | fundo escuro, glifo verde ou tijolo | Sim, Sim sempre, Não |
| Comando `/` | fundo escuro, comando em mono creme com `/` terracota | `/compact`, `/diff` |
| Ferramenta | fundo escuro, glifo creme de traço | Editor, Colar imagem, Transcrição |
| Navegação | fundo escuro, contorno terracota, seta | ▶ Comandos, ◀ Controle |
| Status | fundo muda com o estado (plugin) | Trabalhando, Esperando você, Pronto |

## Técnica

- Fonte de verdade em **SVG**, 144×144 de área útil com cantos arredondados de 24.
- Exporta PNG **196×196** para o Ulanzi Studio (tamanho recomendado pela skill oficial da Ulanzi).
- Glifos de traço com 9 px, pontas arredondadas, sem preenchimento.
- Texto em **JetBrains Mono** (livre, OFL), convertido em contorno no SVG final.
- Estados animados do status como GIF curto (8 a 12 quadros).

## Amostras

Em [amostras/](amostras/). A prévia `previa.png` mostra as 8 amostras lado a lado.
