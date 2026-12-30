: > qa/hw.log; files=""; n=0
run() { n=$((n+1)); echo "== $n $1 $2 $3" >> qa/hw.log; timeout 110 node qa/ev.mjs "__hwprep('$1', $2, $3)" 2>/dev/null >> qa/hw.log || echo timeout >> qa/hw.log
  for v in "1 0" "-1 0" "1 1"; do set -- $v; timeout 60 node qa/shot.mjs hw$n-$1-$2 "__hwcam($1, $2)" >/dev/null 2>&1; files="$files qa/pics/shot/hw$n-$1-$2.jpg"; done; }
run gukbottom "[56,-14,-252]" "[84,0,-252]"
run guktop "[-210,-14,-658]" "[-210,0,-630]"
run charasis "[198,18,18]" "[216,36,18]"
run befallen "[146,-42,350]" "[154,0,355]"
run blackburrow "[295,0,-223]" "[315,15,-223]"
run necropolis "[1040,-262,240]" "[1060,-230,300]"
run kurn "[133,0,-183]" "[147,14,-183]"
run mischiefplane "[-320,175,-440]" "[-260,205,-440]"
run frozenshadow "[-21,303,-574]" "[7,331,-574]"
run qeynos2 "[658,4,112]" "[700,14,154]"
pwsh -NoProfile -File qa/grid.ps1 qa/pics/hw-a.jpg 3 492 315 $(echo $files | cut -d' ' -f1-15) >> qa/hw.log
pwsh -NoProfile -File qa/grid.ps1 qa/pics/hw-b.jpg 3 492 315 $(echo $files | cut -d' ' -f16-30) >> qa/hw.log
echo DONE >> qa/hw.log
