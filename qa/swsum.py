import json,sys
rows=[json.loads(l) for l in open('qa/sweep-0136.jsonl',encoding='utf-8') if l.strip()]
last={r['id']:r for r in rows}; rows=list(last.values())
def lost(s): return not s or not s['z'] or s['x']<0 or s['x']>390 or s['y']<80 or s['y']>470
none=[r['id'] for r in rows if not r['a'] or not r['b'] or not r['c']]
ok=[r for r in rows if r['a'] and r['b'] and r['c']]
near=[r for r in ok if min(r['b']['d'],r['c']['d'])<r['a']['d']*0.8]
far=[r for r in ok if max(r['b']['d'],r['c']['d'])>r['a']['d']*1.25]
gone=[r for r in ok if lost(r['b']) or lost(r['c'])]
arr=[r for r in ok if lost(r['a'])]
big=[r for r in ok if r['a']['d']<r['a']['h']*1.2]
print('versions',sorted({r.get('v') for r in rows}),'named',len(rows),'no figure',len(none),none[:20])
f=lambda r:f"{r['id']} {r['a']['d']}>{r['b']['d']}>{r['c']['d']}"
print('comes closer',len(near),'; '.join(map(f,near[:40])))
print('goes farther',len(far),'; '.join(map(f,far[:40])))
print('middle of figure out of view after a drag',len(gone),'; '.join(f(r)+f" y{r['c']['y']}" for r in gone[:30]))
print('out of view on arrival',len(arr),[r['id'] for r in arr][:30])
print('closer than 1.2 heights',len(big),'; '.join(f"{r['id']} d{r['a']['d']} h{r['a']['h']}" for r in big[:30]))
