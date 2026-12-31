# What players can make with jewelcraft, into data/crafts.json (the recipes) and data/craft-items.json (their item windows):
#   python atlas/tools/crafts/jewelry.py <folder with the unpacked .sql of EQMacEmu>
# The recipes are those of the database of EQMacEmu (https://github.com/SecretsOTheP/EQMacEmu, the game up to Planes of Power). A recipe is taken only when the Project 1999 wiki has it too:
# jewelry.txt beside this file is what the wiki says, names and trivials, and the wiki decides. What is left out is counted and named at the end.
# The numbers of every item were compared with its page on the wiki; WIKI below has the two in which they differ.
import re,sys,json,os,collections
HERE=os.path.dirname(os.path.abspath(__file__));DATA=os.path.join(HERE,'../../data')
# the reader of the .sql is the one of eq/spawns.py: all above the line with "ok="
src=open(os.path.join(HERE,'../eq/spawns.py'),encoding='utf8').read();exec(src[:src.index('\nok=')])
CRAFT={'id':'jewelcraft','name':'Jewelcraft','tool':"Jeweler's Kit"}
M=['Silver','Electrum','Gold','Platinum','Velium']
WIKI={'Velium Hematite Ring':{'fr':9},'Imbued Silver Diamond Ring':{'icon':1041}}
# spells that make a part: [who can cast it, level], the reagent it uses up, and the god one has to follow. Every line from the page of the spell on the wiki
ENCHANT={'Silver':8,'Electrum':16,'Gold':24,'Platinum':34,'Velium':44}
IMBUE={'Plains Pebble':('Plains Pebble',['Cleric','Druid'],'Karana'),'Ivory':('Ivory',['Shaman'],'The Tribunal'),'Rose Quartz':('Star Rose Quartz',['Cleric'],'Erollisi Marr'),'Amber':('Amber',['Cleric','Shaman'],'Cazic-Thule'),
 'Jade':('Jade',['Shaman'],'Rallos Zek'),'Topaz':('Topaz',['Cleric'],'Quellious'),'Peridot':('Peridot',['Cleric'],'Bristlebane'),'Emerald':('Emerald',['Cleric','Druid'],'Tunare'),'Opal':('Opal',['Cleric'],'Rodcet Nife'),
 'Black Pearl':('Black Pearl',['Cleric'],'Prexus'),'Fire Opal':('Fire Opal',['Wizard'],'Solusek Ro'),'Sapphire':('Sapphire',['Cleric','Shaman'],'Innoruuk'),'Ruby':('Ruby',['Cleric'],'Brell Serilis'),
 'Black Sapphire':('Black Sapphire',['Cleric'],'Bertoxxulous'),'Diamond':('Diamond',['Cleric','Shaman'],'Mithaniel Marr')}
GOD={2:'Bertoxxulous',4:'Brell Serilis',8:'Cazic-Thule',16:'Erollisi Marr',32:'Bristlebane',64:'Innoruuk',128:'Karana',256:'Mithaniel Marr',512:'Prexus',1024:'Quellious',2048:'Rallos Zek',4096:'Rodcet Nife',8192:'Solusek Ro',16384:'The Tribunal',32768:'Tunare'}
# parts that nobody sells or drops, or that somebody gives: from their pages on the wiki. [who, zone, how]
FOUND={'Plains Pebble':[['',z,'Foraged here'] for z in('eastkarana','northkarana','southkarana','qey2hh1')],'Fire Opal':[['Genni','soltemple','Gives one for 550 gold pieces']]}
# and the two recipes that are no jewelry, for the Coldain prayer shawl: item, trivial, parts. The database spells the names in small letters
SHAWL=[('Rune Casing',152,{'Platinum Bar':2,'Rune Casing Pattern':1,'Small Piece of Velium':1}),('Encased Velium Etched Rune',162,{'Rune Casing':1,'Velium Etched Rune':1})]

I={r['id']:r for r in table('items')};R=[r for r in table('tradeskill_recipe') if r['tradeskill']==68 and r['enabled']];ids={r['id'] for r in R};by=collections.defaultdict(list)
for e in table('tradeskill_recipe_entries'):
    if e['recipe_id'] in ids:by[e['recipe_id']].append(e)
key=lambda parts:tuple(sorted((n.lower(),c) for n,c in parts.items()));DB={}
for r in R:
    b=by[r['id']];parts=collections.Counter()
    for e in b:
        if e['componentcount']:parts[I[e['item_id']]['Name'] if e['item_id'] in I else str(e['item_id'])]+=e['componentcount']
    k=key(parts);assert k not in DB,r['name'];DB[k]=(r,[e['item_id'] for e in b if e['successcount']])
SLOT={2:'EAR',18:'EAR',4:'HEAD',8:'FACE',32:'NECK',1536:'WRIST',98304:'FINGER'}
STATS=[[('AC','ac')],[('STR','astr'),('DEX','adex'),('STA','asta'),('CHA','acha'),('WIS','awis'),('INT','aint'),('AGI','aagi'),('HP','hp'),('MANA','mana')],[('SV FIRE','fr'),('SV DISEASE','dr'),('SV COLD','cr'),('SV MAGIC','mr'),('SV POISON','pr')]]
bare=lambda i:not any(i[c] for l in STATS for _,c in l)
def window(i):
    L=['MAGIC ITEM'] if i['magic'] else [];L.append('Slot: '+SLOT[i['slots']])
    for l in STATS:
        s='  '.join(k+': '+(str(i[c]) if k=='AC' else '%+d'%i[c]) for k,c in l if i[c])
        if s:L.append(s)
    L.append('WT: %.1f  Size: TINY'%(i['weight']/10))
    if i['deity']==8192:L+=['Class: BRD WIZ','Race: HUM ERU ELF HIE DEF HEF GNM'] # the only ones that not everybody can wear
    else:
        if i['classes']!=32767 or i['races']!=16383:print('not for everybody in the database, but on the wiki:',i['Name'],i['classes'],i['races'])
        L+=['Class: ALL','Race: ALL']
    if i['deity']:L.append('Deity: '+GOD[i['deity']])
    return {'kind':'ring' if i['slots']==98304 else 'jewel','pic':i['icon'],'lines':L}
have={}
for f in('data/quest-items.json','named/drop-items.json','named/goods.json','named/facts.json'):have.update(json.load(open(os.path.join(HERE,'../..',f),encoding='utf8'))['items'])
recipes=[];items={};used=set();no=0;differ=[]
def take(name,parts,trivial,plain=False,db=None):
    k=key(db or parts);assert k in DB,(name,parts);used.add(k);r,out=DB[k];assert len(out)==1
    e={'item':name,'parts':parts}
    if trivial:e['trivial']=trivial
    if plain:e['plain']=True
    recipes.append(e);return r,I[out[0]]
for l in open(os.path.join(HERE,'jewelry.txt'),encoding='utf8'):
    if l[0]=='#' or not l.strip():continue
    gem,rest=l.rstrip('\n').split(': ')
    for m,cell in zip(M,rest.split(' | ')):
        name,t=cell.rsplit(' ',1);t=0 if t=='?' else int(t);no+=not t
        r,i=take(name,{'Enchanted %s Bar'%m:1,gem:1},t);i={**i,**WIKI.get(name,{})};assert not bare(i),name;items[name]=window(i)
        if t and t!=r['trivial']:differ.append('%s %d (%d)'%(name,t,r['trivial']))
        if not gem.startswith('Imbued '):r,p=take(name,{m+' Bar':1,gem:1},t,True);assert bare(p) and p['slots']==i['slots'],name
for name,t,parts in SHAWL:take(name,parts,t)
spells=[{'item':'Enchanted %s Bar'%m,'spell':'Spell: Enchant '+m,'who':['Enchanter'],'level':ENCHANT[m],'parts':{m+' Bar':1}} for m in M]+[{'item':'Imbued '+g,'spell':'Spell: Imbue '+g,'who':w,'level':29,'god':d,'parts':{p:1}} for g,(p,w,d) in IMBUE.items()]
for s in spells:
    n=s['item'];p,=s['parts'];assert s['spell'] in have and p in have,n
    if n not in have:items[n]={**have[p],'lines':[x for x in have[p]['lines'] if x!='QUEST ITEM']}
    if n in items:assert items[n]['pic']==next(i for i in I.values() if i['Name']==n)['icon'] or print('picture',n,items[n]['pic'])
items={n:v for n,v in sorted(items.items()) if n not in have}
for r in recipes:
    for p in [r['item'],CRAFT['tool'],*r['parts']]:assert p in have or p in items,p
# one line for each recipe, so that a change shows which one
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(os.path.join(DATA,'crafts.json'),'w',encoding='utf8',newline='\n').write('{"version":1,"from":["https://github.com/SecretsOTheP/EQMacEmu","https://wiki.project1999.com"],"checked":"2026-12-31","crafts":[{'+J(CRAFT)[1:-1]+',"recipes":[\n'+',\n'.join(map(J,recipes))+'\n]}],"spells":[\n'+',\n'.join(map(J,spells))+'\n],"found":'+J(FOUND)+'}\n')
open(os.path.join(DATA,'craft-items.json'),'w',encoding='utf8',newline='\n').write('{"version":1,"from":"https://wiki.project1999.com","checked":"2026-12-31","items":{\n'+',\n'.join(J(n)+':'+J(v) for n,v in items.items())+'\n}}\n')
magic=[r for r in recipes if not r.get('plain')]
print(len(R),'rows in the database,',len(recipes),'recipes taken for',len({r['item'] for r in recipes}),'items:',len(magic)-2,'magical,',len(recipes)-len(magic),'plain, 2 for the shawl;',no,'without a trivial on the wiki;',len(items),'item windows')
print('trivial of the wiki, not that of the database:',', '.join(differ))
print('left out:',', '.join(sorted(r['name'] for k,(r,_) in DB.items() if k not in used)))
