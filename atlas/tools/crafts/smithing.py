# What players can make with blacksmithing, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/smithing.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. smithing.txt is the list; what is left out is counted at the end.
# The pages it was checked against: Blacksmithing, and Cultural Tradeskills of the barbarians, dark elves, dwarves, halflings, high elves, humans, iksar, ogres and wood elves. What is made for a quest was checked against the quest on the site.
import sys,re,collections
from common import *
c=Craft(63,'smithing','Blacksmithing',['smithing','smith'],'smithing.txt','Forge',more=range(10874,10891))
# where the forges stand: the objects of the database, and where the wiki gives a place it is the same. kind of object there, page on the wiki
FORGES={'Forge':(17,'Blacksmithing'),'Koada`dal Forge':(31,'Cultural Tradeskills: High Elf'),'Teir`dal Forge':(32,'Cultural Tradeskills: Dark Elf'),'Oggok Forge':(33,'Cultural Tradeskills: Ogre'),'Stormguard Forge':(34,'Cultural Tradeskills: Dwarf'),'Northman Forge':(36,'Cultural Tradeskills: Barbarian'),'Cabilis Forge':(38,'Cultural Tradeskills: Iksar'),'Antonican Forge':(39,'Cultural Tradeskills: Human'),'Royal Qeynos Forge':(40,'Cultural Tradeskills: Human'),'Fier`dal Forge':(48,'Cultural Tradeskills: Wood Elf'),'Vale Forge':(49,'Cultural Tradeskills: Halfling')}
NEAR={'Antonican Forge':'Behind the warriors, on the wooden platform','Royal Qeynos Forge':'Near the clock','Cabilis Forge':'At the top of Fortress Talishan','Stormguard Forge':"By Redfist's Metals"}
RACE={'Koada`dal Forge':'high elves','Teir`dal Forge':'dark elves','Oggok Forge':'ogres','Stormguard Forge':'dwarves','Northman Forge':'barbarians','Cabilis Forge':'iksar','Antonican Forge':'humans','Royal Qeynos Forge':'humans','Fier`dal Forge':'wood elves','Vale Forge':'halflings'} # a people's own recipes are for that people only
ids={z['zoneidnumber']:z['short_name'] for z in table('zone')};zones=json.load(open(os.path.join(DATA,'zones.json'),encoding='utf8'))['zones'];zones=set(zones) if isinstance(zones,dict) else {z['short'] for z in zones};places={}
for n,(t,page) in FORGES.items():
    l=sorted({(ids[o['zoneid']],round(o['ypos']),round(o['xpos'])) for o in table('object') if o['type']==t and ids.get(o['zoneid']) in zones});assert l,n
    places[n]={'page':page,'at':[[z,NEAR.get(n,''),[y,x]] for z,y,x in l]}
places['Grand Forge']={'page':'Long Iron Rod Quest','at':[['dalnir','Deep in the crypt']]}
next(r for r in c.recipes if r['item']=='Long Iron Rod')['in']='Grand Forge'
for n,k in (('Metal Bits',2),('Folded Sheet of Brellium',1),('Silvered Throwing Knife',1)): # how many at a time, where the wiki says another number
    r=next(r for r in c.recipes if r['item']==n);r.pop('makes',0)
    if k>1:r['makes']=k
c.out['Imbued Dwarven Battle Shield']=23383 # has the name of the plain one in the database
# three the database has not, with the numbers of their item windows on the wiki
WINDOWS={'Tarnished Halberd':{'kind':'blade','pic':c.ids['rusty halberd'][0]['icon'],'lines':['Slot: PRIMARY','Skill: 2H Slashing Atk Delay: 55','DMG: 11','WT: 14.0  Size: GIANT','Class: WAR PAL RNG SHD','Race: ALL except IKS']},
 'Platinum Full Plate Collar':{'kind':'armor','pic':c.I[c.out['Gold Full Plate Collar']]['icon'],'lines':['Slot: NECK','AC: 9','WT: 4.5  Size: SMALL','Class: WAR CLR PAL SHD BRD','Race: HUM BAR ERU HEF']},
 'Platinum Full Splinted Cloak':{'kind':'cloak','pic':c.I[c.out['Gold Full Splinted Cloak']]['icon'],'lines':['Slot: BACK','AC: 14','WT: 6.5  Size: LARGE','Class: WAR CLR PAL SHD BRD','Race: HUM BAR ERU HEF']}}
WIKI={'Enchanted Block of Brellium':{'weight':180},'Antonian Javelin':{'slots':2048|2097152}} # where the wiki shows other numbers
# an enchanter makes the magical metal out of the plain one
spells=[{'item':i,'spell':'Spell: Enchant '+s,'who':['Enchanter'],'level':49,'parts':{p:1}} for s,i,p in(('Steel','Large Brick of Enchanted Ore','Large Brick of High Quality Ore'),('Brellium','Enchanted Lrg. Brick of Brellium','Large Brick of Brellium'),('Mithril','Enchanted Lrg. Brick of Mithril','Large Brick of Mithril'),('Adamantite','Enchanted Lrg. Brick of Adamantite','Large Brick of Adamantite'))]
for s in spells:assert s['spell'] in have and 'level 49' in have[s['spell']]['lines'][0]
# fine plate can be dyed: 21 pieces in 17 colors would be 357 recipes that all say the same
fine=[r['item'] for r in c.recipes if c.groups[r['group']]=='Fine plate armor' and re.search('Helm|Breastplate|Vambraces|Bracer|Gauntlets|Greaves|Boots',r['item'])];assert len(fine)==21,fine
dyes=sorted({c.I[e['item_id']]['Name'] for r in c.R for e in c.by[r] if e['componentcount'] and e['item_id'] in c.I and c.I[e['item_id']]['Name'].endswith(' Dye') and 'Fine' in c.R[r]['name']});assert len(dyes)==17
notes=[{'for':fine,'title':'In another color','text':'Put the finished piece back in a forge with one dye, a Jar of Acid and a Jar of Lacquer. The numbers stay the same, and the color does not come off again. When it fails you keep the armor and lose the rest. The dye itself is mixed in a Medium Clay Jar, which is used up, from an extract and resin: one resin for a dark color, two for a medium one, three for a pale one.','parts':['Jar of Acid','Jar of Lacquer']+dyes}]
# no shop of the site has them: who sells them in the database
FOUND={**{'%s Blade Mold'%n:[['Smithy Krikt','cabeast','Sells it']] for n in('Fer`Esh','Shan`Tok','Sheer')},'A Mancatcher Crown':[['Weaponsmith Grugl','cabeast','Sells it']]}
parts={p for r in c.recipes for p in r['parts']}|{'Jar of Acid','Jar of Lacquer',*dyes};made={r['item'] for r in c.recipes}|{s['item'] for s in spells}
made,uses,items=c.write({'with':'in a forge','only':RACE,'spells':spells,'places':places,'notes':notes,'found':FOUND,'other':c.elsewhere(parts-made)},wiki=WIKI,pages={'Fier`Dal Sewing Kit':"Feir'Dal Sewing Kit"},windows=WINDOWS)
left=[r for i,r in c.R.items() if i not in c.used];dyed=[r for r in left if any(c.I[e['item_id']]['Name'] in dyes for e in c.by[r['id']] if e['componentcount'] and e['item_id'] in c.I)];later=[r for r in left if r['min_expansion']>=3]
print(len(c.R),'recipes in the database;',len(left),'left out:',len(dyed),'of them dyed fine plate, told in a note,',len(later),'marked as later than Velious,',len(left)-len(dyed)-len(later),'others that the wiki does not have for Project 1999')
if '-v' in sys.argv:print('; '.join(sorted(r['name'] for r in left if r not in dyed and r not in later)))
