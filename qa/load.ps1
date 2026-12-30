# what the processor is busy with right now, by kind of program
$procs = Get-CimInstance Win32_Process; $cmd = @{}; foreach ($p in $procs) { $cmd[[int]$p.ProcessId] = $p }
function Get-Kind($p) {
  if ($p.Name -eq 'node.exe') { if ($p.CommandLine -match '([\w\-]+\.mjs)') { return "node $($Matches[1])" } return 'node other' }
  if ($p.Name -in 'chrome.exe', 'msedge.exe') { $r = $p; while ($cmd.ContainsKey([int]$r.ParentProcessId) -and $cmd[[int]$r.ParentProcessId].Name -eq $p.Name) { $r = $cmd[[int]$r.ParentProcessId] }; if ($r.CommandLine -match 'headless') { return 'test browsers (headless)' } return "$($p.Name) you see" }
  return $p.Name
}
$t0 = @{}; Get-Process | ForEach-Object { $t0[$_.Id] = $_.CPU }; Start-Sleep 5
$rows = Get-Process | Where-Object { $t0.ContainsKey($_.Id) -and $cmd.ContainsKey($_.Id) -and $_.CPU } | ForEach-Object { [pscustomobject]@{ kind = Get-Kind $cmd[$_.Id]; cores = ($_.CPU - $t0[$_.Id]) / 5 } }
($rows | Group-Object kind | ForEach-Object { [pscustomobject]@{ k = $_.Name; c = [math]::Round(($_.Group | Measure-Object cores -Sum).Sum, 1) } } | Where-Object c -ge 0.2 | Sort-Object c -Descending | Select-Object -First 7 | ForEach-Object { "$($_.k) $($_.c)" }) -join '; '
"cpu load $((Get-CimInstance Win32_Processor).LoadPercentage)%"
