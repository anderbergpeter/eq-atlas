import json
R=[json.loads(l) for l in open('qa/face.jsonl',encoding='utf-8')]
nof=[r for r in R if r.get('nofig')]
F=[r for r in R if not r.get('nofig')]
wall=[r for r in F if r['front']<=1.2]
near=[r for r in F if r['front']==2.5 and r['back']>=6]
boxed=[r for r in F if sum(1 for d in r['round'] if d<=1.2)>=5]
print('measured',len(F),'nofig',len(nof),'front<=1.2',len(wall),'front 2.5 & back open',len(near),'boxed',len(boxed))
from collections import Counter
print(Counter(r['zone'] for r in wall), Counter(r['zone'] for r in boxed))
for r in wall+boxed: print(r['zone'],r['id'],r['loc'][:2],r['round'])
print('NEAR',[r['id'] for r in near][:30])
print('NOFIG',[r['id'] for r in nof][:20])
