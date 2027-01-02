# which things of Gear are lore (only one to carry): the database says it with a star before the lore text. Run it after wiki.mjs:  python lore.py <folder with the unpacked .sql> write
# Written into items.json as lo:1 or lo:0 on those whose item window we have no text of
import sys,os,json,re
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'../../orig/dress')
src=open(HERE+'/../eq/spawns.py',encoding='utf8').read();sys.argv=['x',sys.argv[1],'x']+sys.argv[2:];exec(src[:src.index('\nok=')])
T=table('items');print(len(T),[k for k in T[0] if 'lore' in k.lower() or 'drop' in k.lower()])
low=lambda n:re.sub(r'[^a-z0-9]','',n.lower());by={}
for r in T: by.setdefault(low(r.get('name') or r.get('Name')),[]).append(r)
A=json.load(open(D+'/items.json',encoding='utf8'));ok=bad=0;n={0:0,1:0,None:0};tell=[];mis=[]
for e in A['items']:
    l=by.get(low(e['n']));flag=None
    if l:
        v={int(str(r.get('lore') or '').startswith('*')) for r in l};flag=max(v) if len(v)==1 else None
        if flag is None:
            w=[r for r in l if int(r.get('ac') or 0)==e.get('ac',0)];v={int(str(r.get('lore') or '').startswith('*')) for r in w};flag=v.pop() if len(v)==1 else None
    if e.get('L'):
        if flag is not None:
            t=int(any('LORE' in x for x in e['L']));ok+=t==flag;bad+=t!=flag
            if t!=flag:mis.append((e['n'],t,flag))
    else:
        n[flag]+=1
        if flag is None:tell.append(e['n'])
        elif 'write' in sys.argv:e['lo']=flag
print('against the text on the item windows: same',ok,'other',bad,mis[:14]);print('without text:',n,tell[:30])
for x in('Singing Steel Bracer','Batskull Earring',"Crystasia's Crystal Ring"):print(x,[(r['lore'],r.get('nodrop')) for r in by[low(x)]])
if 'write' in sys.argv:open(D+'/items.json','w',encoding='utf8',newline='\n').write(json.dumps(A,ensure_ascii=False,separators=(',',':')))
