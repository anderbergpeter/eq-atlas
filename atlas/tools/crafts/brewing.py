# What players can make with brewing, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/brewing.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. brewing.txt is the list; what is left out is counted at the end.
# The page it was checked against: Skill Brewing. How many one brew gives is from the database: the list of the wiki mostly leaves it out, but on all nine pages of single drinks that were read it is the same.
# The pages of single drinks decide for the Boot Beer (trivial) and the Grayish Liquid, which the list does not have. The Coldain Velium Temper is sold on Project 1999 and not brewed.
import sys
from common import *
c=Craft(65,'brewing','Brewing',['brewing','brewer'],'brewing.txt','Brew Barrel')
ids={z['zoneidnumber']:z['short_name'] for z in table('zone')};zones=json.load(open(os.path.join(DATA,'zones.json'),encoding='utf8'))['zones'];zones=set(zones) if isinstance(zones,dict) else {z['short'] for z in zones}
barrels=sorted({(ids[o['zoneid']],round(o['ypos']),round(o['xpos'])) for o in table('object') if o['type']==19 and ids.get(o['zoneid']) in zones});assert barrels
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
# what nobody sells or drops, and where it is: the pages Skill Forage and Skill Brewing of the wiki, and those of the single things
WILD={n:'Foraged in every zone' for n in('Berries','Fruit','Pod of Water','Roots','Vegetables')}
F,G,H='Foraged here','Lies on the ground here','Fished here'
FOUND={'Arctic Mussels':{z:F for z in('cobaltscar','greatdivide','iceclad','skyshrine','thurgadina')},'Aviak Eggs':{'butcher':F},'Bag of Caynar Nuts':{'tox':F},'Brackish Water':{'cobaltscar':F},'Cobalt Cod':{'cobaltscar':H},'Deadbone Barley':{'fieldofbone':F},'Dragon Bay Snapper':{'cobaltscar':H},
 'Drake Egg':{z:F for z in('skyshrine','templeveeshan','westwastes')},'Emerald Orange':{'emeraldjungle':F,'trakanon':F},'Hopeless Willow Moss':{'swampofnohope':F},'Misty Acorn':{'misty':F+', and lies on the ground'},'Morning Dew':{'gfaydark':F,'lfaydark':F+', and lies on the ground'},'Oak Bark':{'butcher':G,'kithicor':F,'warslikswood':F},
 'Rathe Berries':{'lakerathe':F},'Saltwater Seaweed':{'oot':H},'Steamfont Spring Water':{'steamfont':F},'Swamp Vegetables':{'innothule':G},'Sylvan Berries':{'lfaydark':F},'Tea Leaves':{'eastkarana':F},'Yew Leaf':{'wakening':G}}
low_={low(p):p for p in parts};assert all(low(n) in low_ for n in[*FOUND,*WILD]);assert all(z in zones for o in FOUND.values() for z in o)
# what one gets back when a brew fails, and only then
SAVED=['Armadillo Husk','Bottle','Cask','Large Leather Boots','Shotglass'];assert set(SAVED)<=parts
c.write({'with':'in a brew barrel','saved':SAVED,'wild':{low_[low(n)]:t for n,t in WILD.items()},'found':{low_[low(n)]:[['',z,h] for z,h in o.items()] for n,o in FOUND.items()},'spells':[],'places':{'Brew Barrel':{'page':'Brewing','at':[[z,'',[y,x]] for z,y,x in barrels]}},'other':c.elsewhere((parts|set(c.boxes))-made-{'Brew Barrel'})})
left=[r for i,r in c.R.items() if i not in c.used];later=[r for r in left if r['min_expansion']>2];same=[r for r in left if r not in later and low(r['name']) in map(low,made)]
print(len(c.R),'recipes in the database;',len(left),'left out:',len(same),'there twice,',len(later),'marked as later than Velious,',len(left)-len(later)-len(same),'others that the wiki does not have for Project 1999;',len(barrels),'barrels in',len({b[0] for b in barrels}),'zones')
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for r in left if r not in later})))
