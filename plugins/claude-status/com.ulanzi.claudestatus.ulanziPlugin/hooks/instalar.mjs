#!/usr/bin/env node
// Instalador de linha de comando da integração claude-status <-> Claude Code.
//   node instalar.mjs            instala ou atualiza
//   node instalar.mjs --remover  desfaz tudo (devolve a sua status line anterior)
//   node instalar.mjs --status   mostra a situação
// Também dá para instalar pela configuração da tecla Status, no Ulanzi Studio.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { instalar, remover, verificar } from "./integracao.mjs";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const arg = process.argv[2] || "";

try {
  if (arg === "--remover") {
    const r = remover();
    console.log("Integração removida.");
    if (r.backup) console.log(`Backup do settings.json: ${r.backup}`);
  } else if (arg === "--status") {
    console.log(JSON.stringify(verificar(), null, 2));
  } else {
    const r = instalar(aqui);
    console.log("Integração instalada.");
    console.log(`Hooks e status line gravados em ${r.settings}`);
    if (r.backup) console.log(`Backup do settings.json anterior: ${r.backup}`);
    console.log(`Node usado pelos hooks: ${r.node}`);
    console.log("Abra uma sessão nova do Claude Code para os hooks valerem.");
  }
} catch (e) {
  console.error(`Não deu certo: ${e.message}`);
  console.error("Nada foi alterado no settings.json.");
  process.exit(1);
}
