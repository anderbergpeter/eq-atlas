# Puts everything a player can make, find, buy or be given, and wear or wield, into the list of Gear (atlas/orig/dress/items.json, which is not in git). Run it again when a craft has got more recipes:
#   python atlas/tools/crafts/gear.py <folder with the unpacked .sql of EQMacEmu> <folder orig/dress> [folder to write to]
# and after it, in orig/dress: node wiki.mjs, node sources.mjs, and node build.mjs when it says that a model for the hand is missing.
# What is in the list already stays as it is and where it is, for the links people share hold the names. New things come last.
# The numbers are those of the item windows of the site, as in the recipes. From the database comes only what no window says: the look, the color, the picture and the kind of weapon.
import sys,shutil
from common import *
D=sys.argv[2];OUT=sys.argv[3] if len(sys.argv)>3 else D
A=json.load(open(os.path.join(D,'items.json'),encoding='utf8'));there={low(e['n']) for e in A['items']}
W=dict(have);made={}
for c in json.load(open(os.path.join(DATA,'crafts.json'),encoding='utf8'))['crafts']:
    for r in c['recipes']:made[r['item']]='jewelcraft'
for c in json.load(open(os.path.join(DATA,'crafts/index.json'),encoding='utf8'))['crafts']:
    W.update(json.load(open(os.path.join(DATA,'crafts',c['id']+'-items.json'),encoding='utf8'))['items'])
    for n in c['makes']:made.setdefault(n,c['id'])
for n in W:made.setdefault(n,'known') # and everything else one can wear that the site has the window of: what is dropped, sold or given for a quest
near={low(n):n for n in W}
PLACES=sum(b for b,n in SLOTS if n not in('CHARM','AMMO'))|16|1024|65536 # the places of Gear; both ears, wrists and fingers have a bit of their own
NUM={'STR':'astr','STA':'asta','AGI':'aagi','DEX':'adex','WIS':'awis','INT':'aint','CHA':'acha','HP':'hp','MANA':'mana','SV FIRE':'fr','SV COLD':'cr','SV MAGIC':'mr','SV DISEASE':'dr','SV POISON':'pr','AC':'ac','Atk Delay':'delay','DMG':'damage','Haste':'haste'}
def bits(t,all,full):
    t=t.replace(',',' ').split();L=lambda l:sum(1<<all.index(x) for x in l if x in all)
    return 0 if not t or t[0]=='NONE' else L(t) if t[0]!='ALL' else full-L(t[1:])
ids=collections.defaultdict(list)
for i in table('items'):ids[low(i['Name'])].append(i)
new=[];bare=[];other=[];count=collections.Counter()
for n,craft in made.items():
    if low(n) in there:count['there']+=1;continue
    w=W.get(n) or W.get(near.get(low(n)))
    if not w:print('no window:',n);continue
    L=w['lines'];t='\n'.join(L);get=lambda k:(re.search(r'^%s: ?(.*)$'%k,t,re.M) or [0,''])[1]
    slot=sum(b for b,s in SLOTS if s in get('Slot').split())
    if not slot&PLACES or re.search(r'^Class: ?NONE',t,re.M):continue
    if slot&2:slot|=16
    if slot&512:slot|=1024
    if slot&32768:slot|=65536
    e={}
    for k,a in NUM.items():
        m=re.search(r'(?<![A-Za-z])%s ?:? ?([+-]?\d+)'%k,t,re.I)
        if m and int(m[1]):e[a]=int(m[1])
    c,r=bits(get('Class'),CLASSES,32767),bits(get('Race'),RACES,16383)
    # several things of one name: the one with these numbers
    l=sorted(ids.get(low(n)) or ids.get(low(re.sub(r' \(.*\)$','',n)),[]),key=lambda i:-sum([i['ac']==e.get('ac',0),i['damage']==e.get('damage',0),i['slots']&PLACES==slot&PLACES,i['classes']&32767==c,i['icon']==w.get('pic')]))
    if not l: # not in the database: all that is known is the window, and the look of its brother in gold, or with rust on it
        bare.append(n);b=(ids.get(low(n.replace('Platinum','Gold').replace('Tarnished','Rusty'))) or [{}])[0];l=[{'idfile':b.get('idfile','IT63'),'itemtype':b.get('itemtype',8 if w['kind']=='shield' else 29 if slot&(2|32|32768) else 10),'material':b.get('material',0),'color':b.get('color',0),'weight':round(float(re.search(r'WT: ([\d.]+)',t)[1])*10),'icon':w['pic'],'classes':c,'races':r,'ac':e.get('ac',0),'damage':e.get('damage',0),'range':0}]
    i=l[0]
    if (i['classes']^c)&16383 or i['races']&8191!=r&8191 or i['ac']!=e.get('ac',0):other.append(n)
    o={'n':n,'id':int(re.sub(r'\D','',i['idfile']) or 63) or 63,**e,'itemtype':i['itemtype'],'material':i['material'],'color':i['color'] if i['color']>255 else 0,'slots':slot,'classes':c,'races':r,'weight':i['weight'],'icon':w.get('pic') or i['icon'],'nd':int('NO DROP' in t),'range':i['range'] if i['damage'] and i['itemtype']==5 else 0}
    o={k:v for k,v in o.items() if v or k in('n','id','slots','icon')};o['L']=L;o['k']=w['kind']
    if i.get('bardtype') and i['bardtype']>0 and i['bardvalue']>10:o['song']=[i['bardtype'],i['bardvalue']]
    new.append(o);count[craft]+=1
A['items']+=new
if OUT==D:shutil.copyfile(os.path.join(D,'items.json'),os.path.join(D,'items-before-crafts.json'))
open(os.path.join(OUT,'items.json'),'w',encoding='utf8',newline='\n').write(json.dumps(A,ensure_ascii=False,separators=(',',':')))
hand=[o['id'] for o in new if o['slots']&(1<<13|1<<14|1<<11) and o['id']!=63];miss=sorted({h for h in hand if not os.path.exists(os.path.join(D,'hand/%d.json'%h))})
print(len(new),'new,',len(A['items']),'in all;',dict(count));print('not in the database:',bare);print('the window says another class, race or armor than the database:',len(other),other[:12])
print('no model for the hand:',miss,[o['n'] for o in new if o['id'] in miss][:30]);print('looks',collections.Counter(o.get('material',0) for o in new if 'ac' in o),'pictures up to',max(o['icon'] for o in new),'haste',[o['n'] for o in new if 'haste' in o],'songs',[o['n'] for o in new if 'song' in o])
