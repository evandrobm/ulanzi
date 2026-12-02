# Ulanzi Deck: perfis, plugins e ícones

Material para o **Ulanzi D200H** (13 teclas com tela + tela larga) e o **Ulanzi D100H** (dial + 7 botões), usados juntos no Ulanzi Studio.

- Foco inicial: **macOS**. Depois, port para **Windows**.
- Todo perfil cobre os dois aparelhos.

## Os três tipos de entrega (como no Marketplace da Ulanzi)

| Tipo | O que é | Onde fica aqui | Formato |
| --- | --- | --- | --- |
| **Plugin** | Adiciona **ações novas** à lista do Studio (como "Spotify Enhanced > Silenciar volume"). Tem código (Node.js ou HTML), ícones das ações e uma tela de configuração. | `plugins/<nome>/` | pasta `.ulanziPlugin`, zipada para a loja |
| **Perfil** | Um **layout pronto**: que ação vai em cada tecla, botão e gesto do dial, com ícones e páginas. Pode usar ações nativas e ações de plugins. | `perfis/<app>/` | perfil exportado pelo Studio (`macos/`, `windows/`) |
| **Ícones** | Um **pacote de imagens** para usar em qualquer tecla, sem lógica nenhuma. | `icones/<tema>/` | PNG 196×196 (teclas) e 458×196 (tela larga) |

### Perfil que depende de plugin

Nem o SDK nem a skill oficial documentam um jeito de um **perfil** declarar ou forçar a instalação de plugins. O caminho documentado é o contrário: o **plugin** pode trazer perfis junto. O `manifest.json` do plugin tem um campo `Profiles`, com `AutoInstall: true`, que instala o perfil quando o plugin é instalado:

```json
"Profiles": [
  { "Name": "Claude Code", "DeviceType": 0, "Readonly": false,
    "DontAutoSwitchWhenInstalled": false, "AutoInstall": true }
]
```

Regra que adotamos: **quando um perfil usar ações de um plugin nosso, o perfil vai dentro do plugin**. Assim, quem instala o plugin já recebe o perfil e nunca fica com teclas quebradas. O perfil também é publicado sozinho, para quem só quer o layout com ações nativas, e o pacote de ícones é publicado à parte. Falta testar o que o Studio faz ao importar um perfil avulso cujo plugin não está instalado.

## Estrutura

```
docs/                     notas da plataforma Ulanzi (aparelhos, Studio, SDK, skill)
plugins/<nome>/           plugins próprios
perfis/<app>/             plano, simulador e perfis exportados (macos/, windows/)
icones/<tema>/            pacotes de ícones (gerador SVG → PNG, prévias)
icones/fontes/            fontes usadas nos ícones (JetBrains Mono, OFL)
.claude/skills/           skill oficial da Ulanzi para gerar plugins (carrega no Claude Code)
```

## Projetos

| Projeto | Plugin | Perfil | Ícones | Status |
| --- | --- | --- | --- | --- |
| Claude Code | [`claude-status`](plugins/claude-status/README.md) em teste | [perfis/claude-code](perfis/claude-code/README.md) | [icones/claude-code](icones/claude-code/ESTILO.md) | Plano v6, [simulador](https://claude.ai/artifact/11UbYbkxsSvF8JxHWhGtom) |
| Orca Slicer | [`impressora-3d`](plugins/impressora-3d/README.md) v0.1.0 | [perfis/orca-slicer](perfis/orca-slicer/README.md) | [icones/orca-slicer](icones/orca-slicer/ESTILO.md) | v1 para testar |
