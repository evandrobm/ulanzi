# Descobre se dá para saber qual aba do app Claude está aberta (Chat, Cowork ou Code).
# Só lê: mostra o título da janela e o estado dos botões Chat/Cowork/Code. Não mexe em nada.
# Uso: abra o PowerShell, rode o script e, durante 30 segundos, troque de aba no app Claude.
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$nomes = 'Chat','Cowork','Code'
$cond = New-Object System.Windows.Automation.OrCondition (
  $nomes | ForEach-Object { New-Object System.Windows.Automation.PropertyCondition ($A::NameProperty, $_) })
for ($i = 1; $i -le 15; $i++) {
  $p = Get-Process claude -ErrorAction SilentlyContinue | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1
  if (-not $p) { Write-Host "App Claude não encontrado"; Start-Sleep 2; continue }
  $linha = "[$i] titulo='$($p.MainWindowTitle)'"
  try {
    $raiz = $A::FromHandle($p.MainWindowHandle)
    $achados = $raiz.FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
    foreach ($e in $achados) {
      $c = $e.Current
      $info = "$($c.Name):$($c.ControlType.ProgrammaticName -replace 'ControlType\.','')"
      $o = $null
      if ($e.TryGetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern, [ref]$o)) { $info += " sel=$($o.Current.IsSelected)" }
      if ($e.TryGetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern, [ref]$o)) { $info += " tog=$($o.Current.ToggleState)" }
      if ($c.ItemStatus) { $info += " st=$($c.ItemStatus)" }
      $linha += " | $info"
    }
    if ($achados.Count -eq 0) { $linha += " | (botões não visíveis para automação)" }
  } catch { $linha += " | erro: $($_.Exception.Message)" }
  Write-Host $linha
  Start-Sleep 2
}
