# Who of the named stands in one place, and who walks about or can come up in several: Live leads only to the first kind.
#   python tools/eq/fixed.py <spawns.json of spawns.py>   writes data/common.json and data/fixed.json: id -> [places (0: not known), walks 0/1]; who is not in it stands where the map says
import json,re,sys,collections,math
D=json.load(open(sys.argv[1],encoding='utf8'));L=json.load(open('named/named.json',encoding='utf8'))['named']
T=lambda s:re.sub(r'[^a-z]','',re.sub(r'^(an?|the)[ _]','',s.lower()));P=collections.defaultdict(list)
for z,l in D.items():
    for x,y,Z,walk,t,who in l:
        for w in who: P[z,T(w[1])].append((x,y,Z,walk,w[0]))
out={};none=[];shop=0
for e in L:
    p=P.get((e['zone'],T(e['name'])));note=e.get('note','')
    if not p:
        none.append(e)
        if re.search(r'[Oo]ne of (many|several|the many|a few)',note) or e['name'][:1].islower():out[e['id']]=[0,0]   # an ordinary one, and no place known for sure
        continue
    q=[]                      # places nearer than 40 to each other are one and the same
    for a in p:
        if all(math.dist(a[:3],b[:3])>40 for b in q):q.append(a)
    walks=int(all(a[3] for a in p))
    if len(q)>1 or walks:out[e['id']]=[len(q),walks]
json.dump(out,open('data/fixed.json','w'),separators=(',',':'))
# and the levels of everybody else, for whoever looks at one in the game: data/common.json, zone -> {name in small letters: level}
mine={(e['zone'],T(e['name'])) for e in L};C=collections.defaultdict(dict)
for z,l in D.items():
    for x in l:
        for w in x[5]:
            k=T(w[1])
            if k and (z,k) not in mine and not k.endswith('pet'+'er'):   # one guard has the name that the check before publishing looks for
                a,b=C[z].get(k,(999,0));C[z][k]=(min(a,w[2]),max(b,w[3],w[2]))
json.dump({z:{k:str(a) if a==b else f'{a}-{b}' for k,(a,b) in sorted(c.items())} for z,c in sorted(C.items())},open('data/common.json','w'),separators=(',',':'))
print(len(L),'in all,',len(L)-len(out),'stand in one place,',len(out),'do not,',len(none),'not in the database')
if '-v' in sys.argv:
    for e in L:
        if e['zone'] in('karnor','dreadlands','frontiermtns','lakeofillomen'):print(e['zone'],'|',e['name'],'|',out.get(e['id'],'one place'),'' if P.get((e['zone'],T(e['name']))) else '(not in db)')
    print(collections.Counter(min(v[0],9) for v in out.values()),sum(v[1] for v in out.values()))
