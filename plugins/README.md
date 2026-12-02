# Plugins

Cada plugin tem uma pasta `plugins/<nome>/` com a fonte, os testes e o pacote `com.ulanzi.<nome>.ulanziPlugin/` (o que vai para o Studio), seguindo o SDK oficial e a skill em `.claude/skills/ulanzi-plugin/`.

| Plugin | Ações | Perfis incluídos | Status |
| --- | --- | --- | --- |
| [`claude-status`](claude-status/README.md) | Status, Uso do plano, Contexto; Sessões no dial (fase 2) | Claude Code (desktop e CLI), via `Profiles` com `AutoInstall` (quando tivermos o perfil exportado) | v0.1.0 em teste no Mac ([como instalar](claude-status/INSTALAR-MAC.md)) |
| [`impressora-3d`](impressora-3d/README.md) | Impressora (ao vivo, SDCP: Elegoo Centauri Carbon) | Orca Slicer (quando publicarmos) | v0.1.0 para testar |
