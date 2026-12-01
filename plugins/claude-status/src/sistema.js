// Ações no sistema operacional: trazer um app para a frente e digitar /compact.
// macOS: open -a e AppleScript. Windows: PowerShell com funções do user32.
import { execFile, spawn } from "node:child_process";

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
// soCode: o atalho só existe na aba Code do app.
export const MENUS = {
  modelo: { mods: ["cmd", "shift"], tecla: "i" },
  esforco: { mods: ["cmd", "shift"], tecla: "e", soCode: true },
  modo: { mods: ["cmd", "shift"], tecla: "m", soCode: true },
};

/**
 * Abre um menu do Claude e escolhe a opção pelo número, só com o Claude na frente.
 * jaAberto: o menu já está aberto (a pasta abriu). Mandar só o número não funciona (teste do Evandro em
 * 01/12/2026) e o atalho de novo fecha o menu, então fecha com Esc e refaz atalho + número.
 * @param {"modelo"|"esforco"|"modo"} menu  @param {number} opcao 1 a 9, ou 0 para só abrir o menu
 * @returns {Promise<"ok"|"outro-app"|"sem-suporte"|"erro"|"invalido">}
 */
export async function escolherNoMenu(menu, opcao, { jaAberto = false } = {}) {
  const m = MENUS[menu];
  const n = Number(opcao);
  if (!m || !Number.isInteger(n) || n < 0 || n > 9) return "invalido";
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const mod = m.mods.map((x) => ({ cmd: "^", ctrl: "^", shift: "+", alt: "%" })[x]).join("");
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
${jaAberto ? "[System.Windows.Forms.SendKeys]::SendWait('{ESC}'); Start-Sleep -Milliseconds 200" : ""}
[System.Windows.Forms.SendKeys]::SendWait('${mod}${m.tecla}')
${n ? `Start-Sleep -Milliseconds 350; [System.Windows.Forms.SendKeys]::SendWait('${n}')` : ""}
'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const usando = m.mods.map((x) => ({ cmd: "command down", ctrl: "control down", shift: "shift down", alt: "option down" })[x]).join(", ");
  const r = await osascript(`tell application "System Events"
${jaAberto ? "  key code 53\n  delay 0.2\n" : ""}  keystroke "${m.tecla}" using {${usando}}${n ? `
  delay 0.35
  keystroke "${n}"` : ""}
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}

/**
 * Anda dentro de um menu já aberto do Claude: "subir" (seta para cima), "descer" (seta para baixo)
 * ou "escolher" (Enter). Só com o Claude na frente. O menu de esforço é circular (Baixo ... Máx, Ultracode).
 */
export async function navegarNoMenu(tipo) {
  const WINK = { subir: "{UP}", descer: "{DOWN}", escolher: "{ENTER}", fechar: "{ESC}" };
  const MACK = { subir: 126, descer: 125, escolher: 36, fechar: 53 };
  if (!WINK[tipo]) return "invalido";
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('${WINK[tipo]}'); 'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const r = await osascript(`tell application "System Events" to key code ${MACK[tipo]}
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}

// ---------- aba ativa do app (Chat, Cowork ou Code) ----------
// No Windows o app expõe os botões das abas pela automação de interface (UI Automation): o botão
// "Code" é um RadioButton marcado quando a aba Code está aberta (teste do Evandro em 01/12/2026).
// O Chromium do app só monta essa árvore depois da primeira consulta, por isso as primeiras leituras
// podem não achar o botão. Um único PowerShell fica rodando e só escreve quando o estado muda:
// "code", "outra" ou "?" (não deu para saber). No Mac ainda não há leitura: fica sempre "?".
const VIGIA_WIN = (pai) => `Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$cond = New-Object System.Windows.Automation.AndCondition (
  (New-Object System.Windows.Automation.PropertyCondition ($A::NameProperty, 'Code')),
  (New-Object System.Windows.Automation.PropertyCondition ($A::ControlTypeProperty, [System.Windows.Automation.ControlType]::RadioButton)))
$sel = [System.Windows.Automation.SelectionItemPattern]::Pattern
$el = $null; $h = 0; $ultimo = ''; $voltas = 0
while ($true) {
  if (-not (Get-Process -Id ${pai} -ErrorAction SilentlyContinue)) { exit }
  $s = '?'; $espera = 800
  try {
    $p = Get-Process claude -ErrorAction SilentlyContinue | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1
    if ($p) {
      if ($p.MainWindowHandle -ne $h -or $voltas -ge 40) { $el = $null; $h = $p.MainWindowHandle; $voltas = 0 }
      if (-not $el) { $el = $A::FromHandle($h).FindFirst([System.Windows.Automation.TreeScope]::Descendants, $cond) }
      if ($el) { $s = if ($el.GetCurrentPattern($sel).Current.IsSelected) { 'code' } else { 'outra' } }
      else { $espera = 3000 }
    } else { $el = $null; $espera = 3000 }
  } catch { $el = $null }
  $voltas++
  if ($s -ne $ultimo) { [Console]::Out.WriteLine($s); [Console]::Out.Flush(); $ultimo = $s }
  Start-Sleep -Milliseconds $espera
}`;

/**
 * Avisa quando muda a aba ativa do app do Claude. Chama aoMudar("code" | "outra" | null).
 * CLAUDE_STATUS_ABA fixa o valor (testes).
 */
export function vigiarAba(aoMudar) {
  const fixo = process.env.CLAUDE_STATUS_ABA;
  if (fixo) { setImmediate(() => aoMudar(fixo === "code" || fixo === "outra" ? fixo : null)); return () => {}; }
  if (!WIN) return () => {};
  let proc = null, parado = false, falhas = 0;
  const iniciar = () => {
    if (parado) return;
    proc = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", VIGIA_WIN(process.pid)],
      { windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
    let resto = "";
    proc.stdout.on("data", (d) => {
      falhas = 0;
      const linhas = (resto + d).split(/\r?\n/);
      resto = linhas.pop();
      for (const l of linhas) aoMudar(l.trim() === "code" || l.trim() === "outra" ? l.trim() : null);
    });
    proc.on("error", () => {});
    proc.on("exit", () => {
      aoMudar(null);
      if (!parado && falhas++ < 5) setTimeout(iniciar, 5000 * falhas);
    });
  };
  iniciar();
  const parar = () => { parado = true; try { proc?.kill(); } catch {} };
  process.on("exit", parar);
  return parar;
}
