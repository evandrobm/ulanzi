# Ulanzi Deck: perfis e plugins

Perfis, ícones e plugins para o **Ulanzi D200H** (teclas com tela) e o **Ulanzi D100** (dial + botões), usados juntos no Ulanzi Studio.

- Foco inicial: **macOS**. Depois, port para **Windows**.
- Todo perfil cobre os dois aparelhos (D200H e D100).
- Plugins próprios seguem o SDK oficial da Ulanzi e devem rodar nos dois sistemas.

## Estrutura

```
docs/                     notas sobre a plataforma Ulanzi (Studio, SDK, aparelhos)
perfis/<app>/README.md    o plano do perfil: teclas, dial, origem de cada função
perfis/<app>/macos/       perfil exportado do Ulanzi Studio para macOS
perfis/<app>/windows/     perfil exportado para Windows (port)
perfis/<app>/icones/      ícones do perfil (fonte SVG + PNG exportado)
plugins/                  plugins próprios (com.ulanzi.<nome>.ulanziPlugin)
.claude/skills/           skill oficial da Ulanzi para gerar plugins (carrega no Claude Code)
icones/                   biblioteca de ícones genéricos, compartilhada entre perfis
```

## Perfis

| Perfil | Status |
| --- | --- |
| [Claude Code](perfis/claude-code/README.md) | Plano v3 em revisão (app desktop principal, CLI secundário) |
