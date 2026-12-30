import json,sys
def load(p): return {(d['a'],d['b'],d.get('nth',0)):d for d in map(json.loads,open(p,encoding='utf-8')) }
new=load('qa/entr-0165.jsonl'); old=load('qa/entr.jsonl.0128')
def verdict(d):
    w=d.get('walk') or {}
    if d.get('err') or w.get('err'): return 'ERR '+str(d.get('err') or w.get('err'))[:80]
    if d.get('gated'):
        return f"zoned={w.get('zoned')} in={w.get('in')} to={w.get('arrivedZone')} free={w.get('freeAfter')} walked={w.get('walked')}"
    return f"r={w.get('r')} end={w.get('end')} left={w.get('left')} dy={w.get('dy')} at={w.get('at')} fell={w.get('fell')}"
def bad(d):
    w=d.get('walk') or {}
    if d.get('err') or w.get('err') or d.get('traps'): return True
    if d.get('gated'): return not w.get('zoned') or (w.get('freeAfter') or 0)<10 or (w.get('walked') or 0)<5
    return w.get('r')!='there' or bool(w.get('fell'))
nb=0
for k,d in sorted(new.items()):
    if bad(d):
        nb+=1
        o=old.get(k)
        print(k, 'i=',d['i'], 'NEW', verdict(d), 'traps=',json.dumps(d.get('traps'))[:400])
        print('     OLD', (verdict(o)+(' traps=%d'%len(o.get('traps') or [])) ) if o else 'none')
print(len(new),'walked,',nb,'flagged')
