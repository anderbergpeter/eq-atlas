# pictures of the ids in qa/weap.txt from $1 to $2, two views each, on a sheet $3
f=(); for w in $(tr ',' ' ' < qa/weap.txt | cut -d' ' -f$1-$2); do [ -f qa/pics/weap/$w-0.jpg ] && f+=(qa/pics/weap/$w-0.jpg qa/pics/weap/$w-1.jpg); done; timeout 100 pwsh -NoProfile -File qa/grid.ps1 $3 6 300 300 "${f[@]}"
