# The places everybody asks the way to, for Live: the bank, the druid ring, the wizard spires, the docks.
#   python tools/eq/spots.py <spawns.json of spawns.py>   writes data/spots.json: zone -> [[key, name, y, x, z as in /loc, a word more], ...]
import json,sys,math,collections
D=json.load(open(sys.argv[1],encoding='utf8'));L=json.load(open('open/labels.json',encoding='utf8'));W=json.load(open('open/world.json',encoding='utf8'))['zones'];O=collections.defaultdict(list)
def put(z,key,name,l,more=None):
    if z not in W or any(k.split('.')[0]==key and math.dist(l,q)<300 for k,_,*q in (e[:5] for e in O[z])):return   # two bankers behind one counter are one bank
    n=sum(k.split('.')[0]==key for k,*_ in O[z]);O[z].append([key+(f'.{n+1}' if n else ''),name,*[round(v,1) for v in l],*([more] if more else [])])
for z,l in D.items():
    for x in l:
        if any(w[4]==40 for w in x[5]):put(z,'bank','Bank',(x[1],x[0],x[2]-3))   # class 40: a banker
RING={'Druid Ring','Druid Portal','Druid Port','Abandoned Druid Ring'};SPIRE={'Minor Spires','Minor Spire','Wizard Spires','Wizard Spire','Wizard port','Wizard Portal','Great Spires','Great Divide Spire'};DRAGON={'Dragon Circle','Skyfire Mountains Dragon Circle'}
for n,x,y,q,kind,_,z,*r in L['places']:
    w=W.get(z)
    if not w:continue
    k=1 if w.get('turn') else -1;l=((q-w['off'][1])/k,(x-w['off'][0])/k,y-w['y'])
    if n in RING:put(z,'ring','Druid ring',l)
    elif n in SPIRE:put(z,'spires','Wizard spires',l)
    elif n in DRAGON:put(z,'circle','Dragon circle',l)
# the piers, as they lie in the client's own ground seen from above, and where their boats go. Northern Ro has none to see, and Timorous Deep and the Ocean of Tears have several islands: nothing is guessed there
for z,y,x,h,to in [('firiona',-4260,1420,-107,'Timorous Deep'),('overthere',3420,2730,-162,'Timorous Deep'),('oasis',884,-830,-4,'Timorous Deep'),('butcher',1360,3220,8,'Ocean of Tears and Timorous Deep'),('qeynos',12,200,2,"Erud's Crossing"),('freporte',-20,-1000,-56,'Ocean of Tears'),('erudnext',105,-340,20,"Erud's Crossing"),('erudsxing',-1775,700,0,'Erudin and Qeynos'),('iceclad',5320,360,-20,'the Icebreaker')]:put(z,'docks','Docks',(y,x,h),to if to.startswith('the ') else 'boat to '+to)
# known by every player, and shown by them on the map: [zone, key, name, y, x, z, a word more]
for z,key,n,y,x,h,more in [('overthere','wall','The wall',2641,3879,19,'where groups sit and bring their monsters')]:put(z,key,n,(y,x,h),more)
for l in O.values():l.sort(key=lambda e:['bank','docks','wall','ring','spires','circle'].index(e[0].split('.')[0]))
json.dump({z:l for z,l in sorted(O.items()) if l},open('data/spots.json','w'),separators=(',',':'))
print(sum(map(len,O.values())),'places in',sum(bool(l) for l in O.values()),'zones')
