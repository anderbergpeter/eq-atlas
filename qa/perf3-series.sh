# each run notes how many other headless browsers were up before and after it
others() { pwsh -NoProfile -Command '@(Get-CimInstance Win32_Process -Filter "name=''chrome.exe''" | Where-Object { $_.CommandLine -match "headless" -and $_.CommandLine -notmatch "--type=" -and $_.CommandLine -notmatch "9760" }).Count'; }
: > qa/perf3-series.log
for r in 1 2; do for v in as-is no-zones-load no-geterror short-view no-named; do for m in fly run; do
  for i in $(seq 1 20); do n=$(others | tr -d '\r'); [ "$n" = "0" ] && break; sleep 15; done
  echo "== round $r $m $v othersBefore=$n $(date +%H:%M)" >> qa/perf3-series.log
  HIT=1 COLD=1 timeout 110 node qa/perf3.mjs $m $v 2>&1 | grep -v "busy ms" >> qa/perf3-series.log
  echo "othersAfter=$(others | tr -d '\r')" >> qa/perf3-series.log
done; done; done
echo DONE >> qa/perf3-series.log
