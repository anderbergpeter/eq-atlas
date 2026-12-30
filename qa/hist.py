import json,glob,os,time
pairs=[('cazicthule','feerrott'),('innothule','feerrott'),('misty','rivervale'),('rivervale','misty'),('nektulos','lavastorm'),('oggok','feerrott'),('swampofnohope','cabeast'),('trakanon','swampofnohope'),('qcat','qeynos'),('qeynos','qcat'),('firiona','lakeofillomen'),('feerrott','oggok'),('tox','paineel')]
files=sorted(glob.glob('qa/entr*.jsonl*'),key=os.path.getmtime)
for f in files:
    D={(d.get('a'),d.get('b')):d for d in map(json.loads,filter(str.strip,open(f,encoding='utf-8')))}
    hit=[]
    for p in pairs:
        d=D.get(p)
        if not d: continue
        w=d.get('walk') or {}
        v=('Z' if w.get('zoned') else 'nz') if d.get('gated') else str(w.get('r'))+(' L%s'%w.get('left') if w.get('left') is not None else '')
        hit.append(f"{p[0][:6]}>{p[1][:6]}={v}{' T%d'%len(d['traps']) if d.get('traps') else ''}")
    if hit: print(os.path.basename(f), time.strftime('%d %H:%M',time.localtime(os.path.getmtime(f))), '|', '; '.join(hit))
