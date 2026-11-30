// Ações no sistema operacional: trazer um app para a frente e digitar /compact.
// v1: macOS. No Windows as funções devolvem false e o plugin avisa na tela do Studio.
import { execFile } from "node:child_process";

const MAC = process.platform === "darwin";

function osascript(script) {
  return new Promise((ok) => {
    execFile("osascript", ["-e", script], { timeout: 5000 }, (err, stdout) => ok(err ? null : String(stdout).trim()));
  });
}

// Nomes de processo aceitos como "um lugar onde o Claude está".
const APPS_CLAUDE = ["Claude", "Warp", "stable", "Terminal", "iTerm2", "Code", "Visual Studio Code"];

/** Traz o app para a frente. Devolve true se conseguiu. */
export async function ativarApp(nome) {
  if (!MAC || !nome) return false;
  return new Promise((ok) => execFile("open", ["-a", nome], { timeout: 5000 }, (err) => ok(!err)));
}

/** Nome do processo em primeiro plano (macOS). */
export async function appNaFrente() {
  if (!MAC) return null;
  return osascript('tell application "System Events" to get name of first application process whose frontmost is true');
}

/**
 * Digita um comando no prompt do Claude e aperta Enter, só se o app da frente for o Claude,
 * o Warp ou o Terminal. Assim um toque sem querer não digita em outro programa.
 * @returns {Promise<"ok"|"outro-app"|"sem-suporte"|"erro">}
 */
export async function digitarComando(comando) {
  if (!MAC) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (!APPS_CLAUDE.includes(frente)) return "outro-app";
  const txt = comando.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const r = await osascript(`tell application "System Events"
  keystroke "${txt}"
  delay 0.35
  key code 36
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}
