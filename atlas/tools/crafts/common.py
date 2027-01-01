# What the crafts after the first share (smithing.py and the ones to come): the reader of the database, the item windows, and the writing of the three files of a craft:
#   data/crafts/<craft>.json        the recipes, fetched when one of their cards is opened
#   data/crafts/<craft>-items.json  what the item windows say, fetched with them
#   data/crafts/index.json          only the names, for the search: every craft has its own line there
# How a list of recipes is written (smithing.txt): "== group | what it is combined in", and under it one recipe a line: the number of the recipe in the database, the trivial on the wiki (? when it gives none), and the name.
# After an = stand the parts as the wiki has them, where the database has others; a + for the number: the database has no such recipe.
import re,sys,json,os,collections
HERE=os.path.dirname(os.path.abspath(__file__));DATA=os.path.join(HERE,'../../data')
src=open(os.path.join(HERE,'../eq/spawns.py'),encoding='utf8').read();exec(src[:src.index('\nok=')]) # the reader of the .sql: all above the line with "ok="
CLASSES='WAR CLR PAL RNG SHD DRU MNK BRD ROG SHM NEC WIZ MAG ENC'.split();RACES='HUM BAR ERU ELF HIE DEF HEF DWF TRL OGR HFL GNM IKS'.split()
SLOTS=[(1,'CHARM'),(2,'EAR'),(4,'HEAD'),(8,'FACE'),(32,'NECK'),(64,'SHOULDERS'),(128,'ARMS'),(256,'BACK'),(512,'WRIST'),(2048,'RANGE'),(4096,'HANDS'),(8192,'PRIMARY'),(16384,'SECONDARY'),(32768,'FINGER'),(131072,'CHEST'),(262144,'LEGS'),(524288,'FEET'),(1048576,'WAIST'),(2097152,'AMMO')]
SIZES=['TINY','SMALL','MEDIUM','LARGE','GIANT'];SKILLS={0:'1H Slashing',1:'2H Slashing',2:'Piercing',3:'1H Blunt',4:'2H Blunt',5:'Archery',7:'Throwing',19:'Throwingv2',35:'2H Piercing',45:'Hand to Hand'}
GODS={2:'Bertoxxulous',4:'Brell Serilis',8:'Cazic-Thule',16:'Erollisi Marr',32:'Bristlebane',64:'Innoruuk',128:'Karana',256:'Mithaniel Marr',512:'Prexus',1024:'Quellious',2048:'Rallos Zek',4096:'Rodcet Nife',8192:'Solusek Ro',16384:'The Tribunal',32768:'Tunare'}
STATS=[[('STR','astr'),('DEX','adex'),('STA','asta'),('CHA','acha'),('WIS','awis'),('INT','aint'),('AGI','aagi'),('HP','hp'),('MANA','mana')],[('SV FIRE','fr'),('SV DISEASE','dr'),('SV COLD','cr'),('SV MAGIC','mr'),('SV POISON','pr')]]
low=lambda s:re.sub(r'\s+',' ',s.lower().replace('`',"'")).strip()
def who(bits,all):
    n=[x for k,x in enumerate(all) if bits>>k&1];o=[x for x in all if x not in n]
    return 'ALL' if not o else 'NONE' if not n else 'ALL except '+' '.join(o) if len(o)<len(n) else ' '.join(n)
SPELL={} # the names of the spells, read when the first item with an effect is met
def effects(i):
    """what an item casts. Spell, slot and casting time are those of the windows on the site; the level is often another, and so it is only told of poisons, where it is right"""
    c,p,w=i['clickeffect'],i['proceffect'],i['worneffect']
    if max(c,p,w)<=0:return []
    if not SPELL:SPELL.update({s['id']:s['name'] for s in table('spells_new')})
    L=[]
    if c in SPELL and c>0:L.append('Effect: %s (%s, Casting Time: %s)'%(SPELL[c],{4:'Must Equip',5:'Any Slot/Can Equip'}.get(i['clicktype'],'Any Slot'),'Instant' if i['casttime']<=0 else '%.1f'%(i['casttime']/1000)))
    if p in SPELL and p>0 and p!=w:L.append('Effect: %s (Combat)'%SPELL[p]+(' at Level %d'%i['proclevel'] if i['itemtype']==42 and i['proclevel']>1 else ''))
    if w in SPELL and w>0 and SPELL[w]!='Haste':L.append('Effect: %s (Worn)'%SPELL[w])
    return L
def meal(i):
    """how long food and drink last, in the words of the game"""
    t=i['casttime'];F,D=((5,'snack'),(20,'meal'),(30,'hearty meal'),(40,'banquet size meal'),(59,'feast'),(999,'enduring meal')),((20,'drink'),(30,'refreshing drink'),(45,'flowing drink'),(999,'enduring drink'));return 'This is a %s!'%next(w for k,w in(F if i['itemtype']==14 else D) if t<=k)
def window(i):
    """an item of the database as the game shows it. Of the 7800 windows on the site that were made from the wiki, all but a few dozen have the same numbers"""
    f=[t for c,t in((i['magic'],'MAGIC ITEM'),(i['lore'][:1]=='*','LORE ITEM'),(i['nodrop']==0,'NO DROP')) if c];L=[' '.join(f)] if f else [];s=[n for b,n in SLOTS if i['slots']&b]
    if s:L.append('Slot: '+' '.join(s))
    if i['damage'] and i['itemtype'] in SKILLS:L+=['Skill: %s Atk Delay: %d'%(SKILLS[i['itemtype']],i['delay']),'DMG: %d'%i['damage']]
    if i['damage'] and i['itemtype']==27:L.append('DMG: %d'%i['damage']) # arrows
    if i['ac']:L.append('AC: %d'%i['ac'])
    for l in STATS:
        t='  '.join('%s: %+d'%(k,i[c]) for k,c in l if i[c])
        if t:L.append(t)
    e=effects(i)
    if i['itemtype'] in(14,15):L.append(meal(i))
    elif i['maxcharges']>0 and e and not e[0].endswith('(Worn)'):L.append(('EXPENDABLE ' if i['itemtype']==21 or i['clicktype']==3 else '')+'Charges: %d'%i['maxcharges'])
    L+=e
    wt='WT: %.1f'%(i['weight']/10)
    if i['bagslots']:L+=[wt+'  Weight Reduction: %d%%'%i['bagwr'],'Capacity: %d  Size Capacity: %s'%(i['bagslots'],SIZES[i['bagsize']])]
    else:L+=[wt+(' Range: %d'%i['range'] if i['range'] else '')+'  Size: '+SIZES[i['size']],'Class: '+who(i['classes'],CLASSES),'Race: '+who(i['races'],RACES)]
    if i['deity']:L.append('Deity: '+' '.join(n for b,n in GODS.items() if i['deity']&b))
    t=i['itemtype'];s=i['slots']
    return {'kind':'bag' if i['bagslots'] else 'blade' if i['damage'] and t in(0,1,2,7,19,35) else 'blunt' if i['damage'] and t in(3,4) else 'shield' if t==8 else 'helm' if s==4 else 'cloak' if s==256 else 'armor' if s and i['ac'] else 'thing','pic':i['icon'],'lines':L}
have={} # the windows the site has already; craft-items.json are those of the jewelry
for f in('data/quest-items.json','named/drop-items.json','named/goods.json','named/facts.json','data/craft-items.json'):have.update(json.load(open(os.path.join(HERE,'../..',f),encoding='utf8'))['items'])
spelt={low(n):n for n in have};spelt['a snake venom sac']='Snake Venom Sac' # as the site has it
class Craft:
    KITS=[] # the containers of this craft that are in the game so far, for a group whose container is *: those of them the database names
    def __init__(self,skill,id,name,also,text,tool,kits=(),more=()): # more: recipes that the database keeps under no craft, or under another
        self.tool=tool;self.KITS=list(kits);self.boxes=[];self.id,self.name,self.also=id,name,also;self.I={r['id']:r for r in table('items')};self.R={r['id']:r for r in table('tradeskill_recipe') if (r['tradeskill']==skill or r['id'] in more) and r['enabled']};self.by=collections.defaultdict(list);self.skills={r['id']:r['tradeskill'] for r in table('tradeskill_recipe') if r['enabled']};self.entries=table('tradeskill_recipe_entries')
        for e in self.entries:self.by[e['recipe_id']].append(e)
        self.ids=collections.defaultdict(list)
        for i in self.I.values():self.ids[low(i['Name'])].append(i)
        self.groups=[];self.recipes=[];self.out={};self.back=collections.Counter();self.differ=[];self.used=set();self.own=[]
        for l in open(os.path.join(HERE,text),encoding='utf8'):
            l=l.rstrip('\n')
            if not l.strip() or l[0]=='#':continue
            if l.startswith('== '):g,box=l[3:].split(' | ');self.groups.append(g);continue
            self.take(box,*re.match(r'(\d+|\+) (\d+|\?) ([^=]+?)(?: = (.*))?$',l).groups())
    def call(self,n):return spelt.get(low(n),re.sub(r'\s+',' ',n)) # one spelling for a thing, that of the site
    def take(self,box,no,trivial,name,parts):
        e={'item':name,'parts':{}};b=self.by[int(no)] if no!='+' else [];out=collections.Counter()
        for x in b:
            if x['successcount']:out[x['item_id']]+=x['successcount']
        want={self.call(self.I[x['item_id']]['Name']):x['componentcount'] for x in b if x['componentcount']}
        if parts:want={self.call(re.sub(r'^\d+ ','',p)):int((re.match(r'\d+ ',p) or [1])[0]) for p in parts.split(', ')};self.own.append(name)
        for p in want:
            if p in {self.call(self.I[i]['Name']) for i in out if i in self.I}:self.back[p]+=1
            elif b and not parts:e.setdefault('lost',[]).append(p)
        made=[i for i in out if self.call(self.I[i]['Name']) not in want];e['parts']=want
        if no!='+':
            assert int(no) not in self.used,name;self.used.add(int(no));assert len(made)==1 or re.sub(r' \(.*','',low(name)) in map(lambda i:low(self.I[i]['Name']),made),(name,made)
            m=next((i for i in made if low(self.I[i]['Name'])==low(re.sub(r' \((?!x).*\)$','',name))),made[0]);self.out.setdefault(name,m);assert self.out[name]==m or name.startswith('Spell: '),('two items of one name',name) # a scroll that several classes write is there once for each
            if out[m]>1:e['makes']=out[m]
            more={self.call(self.I[i]['Name']):k for i,k in out.items() if i!=m and i in made}
            if more:e['plus']=more # what comes out besides, such as the empty bottles of a mix
            t=self.R[int(no)]['trivial']
            if trivial!='?' and int(trivial)!=t:self.differ.append('%s %s (%d)'%(name,trivial,t))
        elif len(self.ids[low(name)])>=1:self.out.setdefault(name,self.ids[low(name)][0]['id'])
        if trivial!='?':e['trivial']=int(trivial)
        if trivial=='0':e.pop('trivial');e['sure']=1 # it cannot fail, and teaches nothing
        l=box.split(', ') if box!='*' else [k for k in self.KITS if k==self.tool and any(x['iscontainer'] and x['item_id']<1000 for x in b) or any(x['iscontainer'] and x['item_id'] in self.I and low(self.I[x['item_id']]['Name'])==low(k) for x in b)]
        n=sum(want.values());l=[k for k in l if not self.ids[low(k)] or self.ids[low(k)][0]['bagslots']>=n];assert l,(name,'fits nowhere') # a part lies in every slot, and a small kit has only two
        for k in l:
            if k not in self.boxes:self.boxes.append(k)
        if l!=[self.tool]:e['in']=l[0] if len(l)==1 else l
        e['group']=len(self.groups)-1;self.recipes.append(e)
    def elsewhere(self,names):
        """what another craft makes, by its name"""
        N={59:'alchemy',56:'poison making',57:'tinkering',58:'spell research',60:'baking',61:'tailoring',63:'blacksmithing',64:'fletching',65:'brewing',68:'jewelcraft',69:'pottery'};o={};want={i['id']:n for n in names for i in self.ids[low(n)]}
        for e in self.entries:
            if e['successcount'] and not e['componentcount'] and e['item_id'] in want and e['recipe_id'] in self.skills and N.get(self.skills[e['recipe_id']],self.name.lower())!=self.name.lower():o.setdefault(want[e['item_id']],set()).add(N[self.skills[e['recipe_id']]])
        return {n:sorted(s) for n,s in sorted(o.items())}
    def stand(self,kinds,page):
        """where the ovens, wheels and kilns stand, by the kind of the object"""
        ids={z['zoneidnumber']:z['short_name'] for z in table('zone')};Z=json.load(open(os.path.join(DATA,'zones.json'),encoding='utf8'))['zones'];Z=set(Z) if isinstance(Z,dict) else {z['short'] for z in Z};O=table('object')
        o={n:{'page':page,'at':[[z,'',[y,x]] for z,y,x in sorted({(ids[o['zoneid']],round(o['ypos']),round(o['xpos'])) for o in O if o['type']==k and ids.get(o['zoneid']) in Z})]} for n,k in kinds.items()};assert all(p['at'] for p in o.values());print({n:len(p['at']) for n,p in o.items()});return o
    def where(self,parts):
        """what nobody sells or drops, and where it is (places.json), for these parts"""
        P=json.load(open(os.path.join(HERE,'places.json'),encoding='utf8'));l={low(p):p for p in parts};return {'wild':{l[low(n)]:'Foraged in every zone' for n in P['wild'] if low(n) in l},'found':{**{l[low(n)]:[['',z,h] for z,h in o.items()] for n,o in P['found'].items() if low(n) in l},**{l[low(n)]:[[who,z,'Sold here'] for z,who in o.items()] for n,o in P['sold'].items() if low(n) in l}}}
    def left(self,made):
        left=[r for i,r in self.R.items() if i not in self.used];later=[r for r in left if r['min_expansion']>2];m={low(n) for n in made};same=[r for r in left if r not in later and low(r['name']) in m];return '%d recipes in the database; %d left out: %d there in another way, %d marked as later than Velious, %d others that the wiki does not have for Project 1999'%(len(self.R),len(left),len(same),len(later),len(left)-len(same)-len(later))
    def write(self,extra,wiki={},pages={},windows={}):
        made=list(dict.fromkeys(r['item'] for r in self.recipes));uses=list(dict.fromkeys([p for r in self.recipes for p in r['parts']]+[p for t in extra.get('notes',[]) for p in t['parts']]+[x for s in extra['spells'] for x in[s['item'],s['spell'],*s['parts']]]+[k for k in self.boxes if k not in extra.get('places',{})]));items={}
        for n in made+uses:
            i=self.I.get(self.out.get(n)) or (self.ids[low(n)] or [None])[0]
            if n in have or n in items:continue
            if n in windows:items[n]=windows[n];continue
            if not i:print('no window:',n);continue
            items[n]=window({**i,**wiki.get(n,{})});p=pages.get(n) or re.sub(r' \((Fire Emerald|Star Ruby)\)$','',n)
            if p!=n:items[n]['page']=p
        keeps=sorted(self.back)
        for r in self.recipes: # a tool that comes back from most, but not from this one
            l=[p for p in r.pop('lost',[]) if p in self.back]
            if l:r['lost']=l;print('not given back:',r['item'],l)
        J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'));d=os.path.join(DATA,'crafts');os.makedirs(d,exist_ok=True);save=lambda f,s:open(os.path.join(d,f),'w',encoding='utf8',newline='\n').write(s);CHECKED='2027-01-01'
        head={'version':1,'from':['https://github.com/SecretsOTheP/EQMacEmu','https://wiki.project1999.com'],'checked':CHECKED,'groups':self.groups,'keeps':keeps,**{k:v for k,v in extra.items() if k not in('spells','with')}}
        save(self.id+'.json',J(head)[:-1]+',"spells":[\n'+',\n'.join(map(J,extra['spells']))+'\n],"recipes":[\n'+',\n'.join(map(J,self.recipes))+'\n]}\n')
        save(self.id+'-items.json','{"version":1,"checked":"'+CHECKED+'","items":{\n'+',\n'.join(J(n)+':'+J(items[n]) for n in sorted(items))+'\n}}\n')
        f=os.path.join(d,'index.json');old=json.load(open(f,encoding='utf8'))['crafts'] if os.path.exists(f) else [];new={'id':self.id,'name':self.name,'also':self.also,'tool':self.tool,'with':extra['with'],'things':len(made),'boxes':sorted({*self.boxes,*extra.get('places',{})}),'makes':made,'uses':[u for u in uses if u not in made]+[],'both':[u for u in uses if u in made]};l=[c for c in old if c['id']!=self.id]+[new];l.sort(key=lambda c:c['id'])
        save('index.json','{"version":1,"crafts":[\n'+',\n'.join(map(J,l))+'\n]}\n')
        print(len(self.recipes),'recipes for',len(made),'items,',sum('trivial' not in r for r in self.recipes),'without a trivial on the wiki,',len(self.own),'with the parts of the wiki and not of the database;',len(items),'item windows');print('given back:',dict(self.back));print('another trivial than the database:',len(self.differ))
        return made,uses,items
