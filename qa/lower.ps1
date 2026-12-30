# below-normal priority for my own test browser and its children (known by its profile folder)
$p = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -match 'eqatlas-qa-chrome-9760' }
$n = 0; foreach ($x in $p) { try { (Get-Process -Id $x.ProcessId -ErrorAction Stop).PriorityClass = 'BelowNormal'; $n++ } catch {} }
"lowered $n"
