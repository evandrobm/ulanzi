// Ações no sistema operacional: trazer um app para a frente e digitar /compact.
// macOS: open -a e AppleScript. Windows: PowerShell com funções do user32.
import { execFile } from "node:child_process";

const MAC = process.platform === "darwin";
const WIN = process.platform === "win32";

function osascript(script) {
  return new Promise((ok) => {
    execFile("osascript", ["-e", script], { timeout: 5000 }, (err, stdout) => ok(err ? null : String(stdout).trim()));
  });
}

function powershell(script) {
  return new Promise((ok) => {
    execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
      { timeout: 8000, windowsHide: true }, (err, stdout) => ok(err ? null : String(stdout).trim()));
  });
}

// Nomes de processo aceitos como "um lugar onde o Claude está".
const APPS_CLAUDE = ["Claude", "Warp", "stable", "Terminal", "iTerm2", "Code", "Visual Studio Code"];
const APPS_CLAUDE_WIN = ["claude", "warp", "windowsterminal", "code", "powershell", "pwsh", "cmd"];

// Nome do app (como aparece na configuração da tecla) -> processos no Windows.
const PROCESSOS_WIN = { Claude: ["claude"], Warp: ["warp"], Terminal: ["WindowsTerminal", "pwsh", "powershell"] };

const USER32 = `Add-Type -Namespace U -Name W -MemberDefinition '
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindowAsync(System.IntPtr h, int c);
[DllImport("user32.dll")] public static extern bool IsIconic(System.IntPtr h);
[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow();
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(System.IntPtr h, out uint p);
[DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, System.UIntPtr e);'`;

const nomesPs = (lista) => lista.map((n) => `'${n.replace(/'/g, "")}'`).join(",");

async function ativarWindows(nome) {
  const procs = PROCESSOS_WIN[nome] || [nome];
  const r = await powershell(`${USER32}
$p = Get-Process -Name ${nomesPs(procs)} -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
if (-not $p) { 'nao'; exit }
$h = $p.MainWindowHandle
if ([U.W]::IsIconic($h)) { [U.W]::ShowWindowAsync($h, 9) | Out-Null }
[U.W]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero); [U.W]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
if ([U.W]::SetForegroundWindow($h)) { 'ok' } else { 'nao' }`);
  return r === "ok";
}

/** Traz o app para a frente. Devolve true se conseguiu. */
export async function ativarApp(nome) {
  if (!nome) return false;
  if (WIN) return ativarWindows(nome);
  if (!MAC) return false;
  return new Promise((ok) => execFile("open", ["-a", nome], { timeout: 5000 }, (err) => ok(!err)));
}

/** Nome do processo em primeiro plano. */
export async function appNaFrente() {
  if (MAC) return osascript('tell application "System Events" to get name of first application process whose frontmost is true');
  if (WIN) {
    return powershell(`${USER32}
$id = 0; [U.W]::GetWindowThreadProcessId([U.W]::GetForegroundWindow(), [ref]$id) | Out-Null
(Get-Process -Id $id).ProcessName`);
  }
  return null;
}

/**
 * Digita um comando no prompt do Claude e aperta Enter, só se o app da frente for o Claude,
 * o Warp ou um terminal. Assim um toque sem querer não digita em outro programa.
 * @returns {Promise<"ok"|"outro-app"|"sem-suporte"|"erro">}
 */
export async function digitarComando(comando) {
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (!APPS_CLAUDE_WIN.includes(frente.toLowerCase())) return "outro-app";
    // SendKeys trata + ^ % ~ ( ) { } [ ] como especiais: vão entre chaves.
    const txt = comando.replace(/[+^%~(){}[\]]/g, (c) => `{${c}}`).replace(/'/g, "''");
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('${txt}'); Start-Sleep -Milliseconds 350
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}'); 'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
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

/**
 * Troca de sessão no app do Claude (⌘⇧] / ⌘⇧[ no Mac, Ctrl+Shift+] / [ no Windows),
 * só com o Claude na frente.
 * @param {1|-1} direcao
 */
export async function trocarSessao(direcao) {
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  const tecla = direcao > 0 ? "]" : "[";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('^+{${tecla}}'); 'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const r = await osascript(`tell application "System Events" to keystroke "${tecla}" using {command down, shift down}
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}

// Menus do app do Claude que abrem por atalho e aceitam o número da opção (aba Code).
export const MENUS = {
  modelo: { mods: ["cmd", "shift"], tecla: "i" },
  esforco: { mods: ["cmd", "shift"], tecla: "e" },
  modo: { mods: ["cmd", "shift"], tecla: "m" },
};

/**
 * Abre um menu do Claude e escolhe a opção pelo número, só com o Claude na frente.
 * @param {"modelo"|"esforco"|"modo"} menu  @param {number} opcao 1 a 9
 * @returns {Promise<"ok"|"outro-app"|"sem-suporte"|"erro"|"invalido">}
 */
export async function escolherNoMenu(menu, opcao) {
  const m = MENUS[menu];
  const n = Number(opcao);
  if (!m || !Number.isInteger(n) || n < 1 || n > 9) return "invalido";
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const mod = m.mods.map((x) => ({ cmd: "^", ctrl: "^", shift: "+", alt: "%" })[x]).join("");
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('${mod}${m.tecla}'); Start-Sleep -Milliseconds 350
[System.Windows.Forms.SendKeys]::SendWait('${n}'); 'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const usando = m.mods.map((x) => ({ cmd: "command down", ctrl: "control down", shift: "shift down", alt: "option down" })[x]).join(", ");
  const r = await osascript(`tell application "System Events"
  keystroke "${m.tecla}" using {${usando}}
  delay 0.35
  keystroke "${n}"
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}
