# all the named under the land, 8 calls at the most
from=16
for i in 1 2 3 4 5 6 7 8 9; do
  r=$(timeout 115 node qa/ev.mjs "(async()=>JSON.stringify(await __un(80000,$from)))()" 2>/dev/null)
  echo "$r"
  n=$(echo "$r" | grep -oE 'next\\?":[0-9]+' | grep -oE '[0-9]+' | head -1)
  [ -z "$n" ] && break
  from=$n
  [ "$from" -ge 112 ] && break
done
date +%H:%M
