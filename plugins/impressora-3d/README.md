# Plugin `impressora-3d`

Tecla **Impressora** ao vivo para o Ulanzi D200H: progresso, camada, tempo restante e temperaturas de uma impressora 3D da rede. v0.1.0 fala **SDCP V3** (Elegoo Centauri Carbon, Saturn e Mars novas).

- Pacote: `com.ulanzi.impressora3d.ulanziPlugin`, UUID `com.evandrobm.ulanzi.impressora3d`, ação `.status`.
- **Só leitura.** O plugin pede status (`Cmd 0`), atributos (`Cmd 1`) e o envio automático de status (`Cmd 512`). Nunca pausa, para, aquece ou mexe na impressora.
- **Acha a impressora sozinho:** endereço da configuração da tecla, depois o `print_host` dos perfis de impressora do Orca Slicer (o perfil selecionado primeiro), depois broadcast UDP `M99999` na porta 3000. Conecta em `ws://<ip>:3030/websocket`. Offline por mais de 1 minuto: procura de novo (o IP pode ter mudado no DHCP).
- **Toque:** mostra as temperaturas por 8 s. Offline: procura de novo.
- **Diagnóstico:** `~/.ulanzi/impressora-3d/log.txt` e `diagnostico.json` (última mensagem da impressora como veio, o que foi achado na rede e no Orca).

| Estado | Tecla |
| --- | --- |
| imprimindo | camada atual/total, %, barra, tempo restante |
| aquecendo / nivelando / preparando | temperatura do bico (e alvo) e da mesa |
| pausada | igual a imprimindo, em âmbar |
| pronta | fundo verde-azulado com ✓ |
| livre | bico apagado e a temperatura do bico |
| procurando / offline | bico cinza / riscado |
| erro | vermelho |

## Desenvolvimento

```bash
cd plugins/impressora-3d
npm install
npm run build     # gera com.ulanzi.impressora3d.ulanziPlugin/plugin/app.js (SDK e ws embutidos)
npm test          # Studio falso + impressora falsa (UDP 3000 e WebSocket 3030 em 127.0.0.1)
npm run zip       # dist/com.ulanzi.impressora3d.ulanziPlugin.zip
python3 ../../.claude/skills/ulanzi-plugin/scripts/validate_plugin.py com.ulanzi.impressora3d.ulanziPlugin --strict-icons
```

Fonte em `src/`: `app.js` (teclas e conexão com o Studio), `sdcp.js` (descoberta, conexão e normalização do status), `orca.js` (endereços que o Orca conhece), `render.js` (desenho SVG nas cores de [icones/orca-slicer](../../icones/orca-slicer/ESTILO.md)).

**A confirmar com a impressora real:** os códigos de `PrintInfo.Status` da Centauri Carbon (o mapa em `sdcp.js` segue o SDCP V3 e as integrações da comunidade) e se `CurrentTicks/TotalTicks` vêm em segundos (assumido) ou milissegundos.
