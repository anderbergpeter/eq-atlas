# pairs Lowest | Very low, eight spots to a sheet
i=0; n=0; files=()
while read -r k; do files+=("qa/pics/low/$k-2.jpg" "qa/pics/low/$k-1.jpg"); i=$((i+1)); if [ $((i%8)) = 0 ]; then n=$((n+1)); timeout 100 pwsh -NoProfile -File qa/grid.ps1 qa/pics/low-sheet$n.jpg 4 400 250 "${files[@]}" >/dev/null; files=(); fi; done < <(node -e "const c=require('./qa/cams.json').filter(c=>c.outdoors).filter((c,i)=>i%3===0).slice(+process.argv[1],+process.argv[2]); console.log(c.map(c=>c.key).join('\n'))" "$1" "$2")
if [ ${#files[@]} -gt 0 ]; then n=$((n+1)); timeout 100 pwsh -NoProfile -File qa/grid.ps1 qa/pics/low-sheet$n.jpg 4 400 250 "${files[@]}" >/dev/null; fi
ls qa/pics/low-sheet*.jpg
