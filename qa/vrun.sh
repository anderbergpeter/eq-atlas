: > qa/vland.log
for z in qeynos qeynos2 freportw freporte freportn halas rivervale grobb oggok erudnext felwithea felwitheb cabeast cabwest paineel highpass; do
  timeout 115 node qa/ev.mjs "__vland('$z', 8)" 2>/dev/null >> qa/vland.log || echo "timeout $z" >> qa/vland.log
done
echo DONE >> qa/vland.log
