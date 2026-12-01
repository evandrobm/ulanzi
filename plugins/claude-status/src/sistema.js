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

// Tecla de número "de verdade": o SendKeys manda o número sem o código físico da tecla (scan code), e o
// menu do app ignora (teste do Evandro em 01/12/2026: o 2 do teclado funciona, o do SendKeys não).
// Por isso o número vai pelo keybd_event com o scan code da fileira de cima (1 = 0x02 ... 9 = 0x0A).
const numeroWin = (n) => `[U.W]::keybd_event(${0x30 + n}, ${n + 1}, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 30; [U.W]::keybd_event(${0x30 + n}, ${n + 1}, 2, [UIntPtr]::Zero)`;
const NUMERO_MAC = [29, 18, 19, 20, 21, 23, 22, 26, 28, 25]; // key codes de 0 a 9

/**
 * Abre um menu do Claude e escolhe a opção pelo número, só com o Claude na frente.
 * jaAberto: o menu já está aberto (a pasta abriu), então só aperta o número.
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
    const passos = [];
    if (!jaAberto) passos.push(`[System.Windows.Forms.SendKeys]::SendWait('${mod}${m.tecla}')`);
    if (n) passos.push(`${jaAberto ? "" : "Start-Sleep -Milliseconds 350; "}${numeroWin(n)}`);
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
${USER32}
${passos.join("\n")}
'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const usando = m.mods.map((x) => ({ cmd: "command down", ctrl: "control down", shift: "shift down", alt: "option down" })[x]).join(", ");
  const passos = [];
  if (!jaAberto) passos.push(`  keystroke "${m.tecla}" using {${usando}}`);
  if (n) passos.push(`${jaAberto ? "" : "  delay 0.35\n"}  key code ${NUMERO_MAC[n]}`);
  const r = await osascript(`tell application "System Events"
${passos.join("\n")}
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}

/**
 * Anda dentro de um menu do Claude: "subir"/"descer" (seta) ou "escolher" (Enter), e "fechar" (Esc).
 * Com escolher=true, a seta já vem com Enter (um toque muda o esforço um nível; o destaque começa no atual).
 * Se o menu não estiver aberto (abrirAntes), abre pelo atalho do menu primeiro.
 * O menu de esforço é circular: Baixo, Médio, Alto, Extra, Máx, Ultracode.
 */
export async function navegarNoMenu(tipo, { escolher = false, abrirAntes = null } = {}) {
  const WINK = { subir: "{UP}", descer: "{DOWN}", escolher: "{ENTER}", fechar: "{ESC}" };
  const MACK = { subir: 126, descer: 125, escolher: 36, fechar: 53 };
  if (!WINK[tipo]) return "invalido";
  if (!MAC && !WIN) return "sem-suporte";
  const m = abrirAntes ? MENUS[abrirAntes] : null;
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const passos = [];
    if (m) passos.push(`[System.Windows.Forms.SendKeys]::SendWait('${m.mods.map((x) => ({ cmd: "^", ctrl: "^", shift: "+", alt: "%" })[x]).join("")}${m.tecla}'); Start-Sleep -Milliseconds 350`);
    passos.push(`[System.Windows.Forms.SendKeys]::SendWait('${WINK[tipo]}')`);
    if (escolher) passos.push("Start-Sleep -Milliseconds 150; [System.Windows.Forms.SendKeys]::SendWait('{ENTER}')");
    const r = await powershell(`Add-Type -AssemblyName System.Windows.Forms
${passos.join("\n")}
'ok'`);
    return r === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const passos = [];
  if (m) passos.push(`  keystroke "${m.tecla}" using {${m.mods.map((x) => ({ cmd: "command down", ctrl: "control down", shift: "shift down", alt: "option down" })[x]).join(", ")}}\n  delay 0.35`);
  passos.push(`  key code ${MACK[tipo]}`);
  if (escolher) passos.push("  delay 0.15\n  key code 36");
  const r = await osascript(`tell application "System Events"
${passos.join("\n")}
end tell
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
$ultimo = ''
while ($true) {
  if (-not (Get-Process -Id ${pai} -ErrorAction SilentlyContinue)) { exit }
  $s = '?'; $espera = 1500
  try {
    $p = Get-Process claude -ErrorAction SilentlyContinue | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1
    if ($p) {
      $todos = $A::FromHandle($p.MainWindowHandle).FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
      if ($todos.Count -gt 0) {
        $s = 'outra'
        foreach ($e in $todos) { if ($e.GetCurrentPattern($sel).Current.IsSelected) { $s = 'code' } }
      } else { $espera = 3000 }
    } else { $espera = 3000 }
  } catch { }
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
