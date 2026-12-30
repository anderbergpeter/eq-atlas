cd "$(dirname "$0")/../.."
for q in $@; do n=1; t=""; [ "${W:-1280}" -lt 500 ] && t="-phone"; : > qa/quest/$q$t.jsonl; while true; do out=$(timeout 160 node qa/quest/walk.mjs $q $n 2>&1 | tail -1); echo "$out"; case "$out" in *"next "*) n=${out##* };; *) break;; esac; done; done
echo DONE
