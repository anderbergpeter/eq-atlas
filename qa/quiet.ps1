# prints "<other headless Chromes> <processor load>"; QA's own (profile eqatlas-) do not count
$h = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction Stop | Where-Object { $_.CommandLine -match 'headless' -and $_.CommandLine -notmatch '--type=' -and $_.CommandLine -notmatch 'eqatlas-' }).Count
"$h $((Get-CimInstance Win32_Processor).LoadPercentage)"
