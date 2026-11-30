# Plugin claude-status

Teclas ao vivo do Claude Code no Ulanzi D200H: **Status**, **Uso do plano** e **Contexto**.

- Instalação e teste no Mac: **[INSTALAR-MAC.md](INSTALAR-MAC.md)**.
- Pacote instalável: `dist/com.ulanzi.claudestatus.ulanziPlugin.zip` (gerado por `npm run zip`).

## Como funciona

```
Claude Code ──hooks──────────▶ ~/.claude/ulanzi/sessions/<sessão>.json   (estado)
            ──status line────▶ ~/.claude/ulanzi/statusline/<sessão>.json (contexto)
                             ▶ ~/.claude/ulanzi/limits.json             (limites 5h / semana)
                                         │
                       plugin (lê a cada 1 s) ──SVG──▶ Ulanzi Studio ──▶ teclas
```

- Os estados usam os mesmos nomes do monitor de agentes nativo do Studio (`idle`, `thinking`, `working`, `attention`, `notification`, `sweeping`), para um dia trocar a fonte sem mudar o visual. Hoje esse monitor só é liberado com um AU05 conectado.
- Com várias sessões, a tecla Status mostra a mais urgente: permissão pendente > pronto > trabalhando > compactando > ociosa. O número no canto é quantas esperam você.
- O desenho é o mesmo dos ícones em [icones/claude-code](../../icones/claude-code/ESTILO.md), feito em SVG e enviado com `setBaseDataIcon`. Só manda imagem quando ela muda (e a cada 1 s nos estados que piscam).

## Estrutura

| Caminho | O quê |
| --- | --- |
| `com.ulanzi.claudestatus.ulanziPlugin/` | o pacote que vai para a pasta `Plugins` do Studio |
| `…/plugin/app.js` | serviço principal **gerado** pelo build (SDK e `ws` embutidos, sem `node_modules`) |
| `…/hooks/` | hook, status line e instalador (`node instalar.mjs [--remover / --status]`) |
| `…/property-inspector/status/` | configuração da tecla Status: app ao tocar, conectar e desconectar |
| `…/libs/` | [plugin-common-html](https://github.com/UlanziTechnology/plugin-common-html) (Apache-2.0) |
| `src/` | fonte do serviço principal; `src/sdk/` é o [plugin-common-node](https://github.com/UlanziTechnology/plugin-common-node) (Apache-2.0) |
| `testes/` | testes de ponta a ponta com um Studio falso (WebSocket) |

## Desenvolvimento

```bash
cd plugins/claude-status
npm install
npm run build   # gera com.ulanzi.claudestatus.ulanziPlugin/plugin/app.js
npm test        # Studio falso + hooks em HOME temporário
npm run zip     # build + dist/com.ulanzi.claudestatus.ulanziPlugin.zip
python3 ../../.claude/skills/ulanzi-plugin/scripts/validate_plugin.py com.ulanzi.claudestatus.ulanziPlugin --strict-icons
```

Depois de mudar `src/`, rode o build: o Studio executa `plugin/app.js`.

## Identidade

| Campo | Valor |
| --- | --- |
| Pasta | `com.ulanzi.claudestatus.ulanziPlugin` |
| UUID | `com.evandrobm.ulanzi.claudestatus` |
| Ações | `.status`, `.uso`, `.contexto` |
| Studio mínimo | 3.3.0 |

## Limitações da v1

- Trazer o app para a frente e digitar `/compact` só funcionam no macOS por enquanto.
- O estado **erro** existe no desenho, mas nenhum hook confiável o dispara ainda.
- Para publicar no Marketplace ainda faltam o banner e a descrição final (o validador com `--marketplace` cobra o `Banner`).
- O perfil do Claude Code ainda não vem junto (`Profiles`): primeiro precisamos do perfil exportado do seu Studio.
