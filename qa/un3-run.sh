from=0
for i in 1 2 3 4 5 6 7 8; do
  r=$(timeout 115 node qa/ev.mjs "(async()=>JSON.stringify(await __un3(80000,$from)))()" 2>/dev/null)
  echo "$r"
  n=$(echo "$r" | grep -oE 'next\\?":[0-9]+' | grep -oE '[0-9]+' | head -1)
  t=$(echo "$r" | grep -oE 'total\\?":[0-9]+' | grep -oE '[0-9]+' | head -1)
  [ -z "$n" ] && break
  from=$n
  [ "$from" -ge "$t" ] && break
done
date +%H:%M
