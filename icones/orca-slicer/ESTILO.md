# Estilo de ícones: Orca Slicer

Mesma gramática do pacote [Claude Code](../claude-code/ESTILO.md): glifo de traço grande e uma palavra curta em JetBrains Mono, em minúsculas. Cores do Orca Slicer, **sem o logo** (a orca) do app.

## Paleta

| Uso | Cor |
| --- | --- |
| Fundo | `#1B1E1E` (grafite frio) |
| Verde-azulado do Orca (passos do fluxo, pastas, destaques) | `#009688` |
| Verde-azulado claro (faces e detalhes) | `#4DB6AC` |
| Gelo (glifo e texto) | `#EEF3F2` |
| Cinza (secundário) | `#7E8B89` |
| Âmbar (corte, calor, pausa) | `#F2A33A` |
| Vermelho (erro, offline) | `#E0584B` |

## Tipos de tecla

| Tipo | Visual | Exemplos |
| --- | --- | --- |
| Passo do fluxo | fundo verde-azulado sólido | Importar, Fatiar, Imprimir |
| Ferramenta | fundo escuro, glifo gelo | Girar, Escala, Suportes |
| Vista | cubo isométrico com a face olhada pintada; faces escondidas com seta | Cima, Frente, Trás |
| Pasta | cartões empilhados com borda verde-azulada | Ferramentas, Vista |
| Navegação | contorno verde-azulado | Voltar |
| Ao vivo (plugin) | desenhada pelo plugin `impressora-3d` | Impressora |

## Técnica

`python3 gerar.py` escreve os SVG (viewBox 144) em `svg/`; `node renderizar.js` exporta PNG 196×196 (458×196 para a tela larga) em `png/` e as prévias por página em `previas/`.
