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
# what one gets back when a brew fails, and only then
SAVED=['Armadillo Husk','Bottle','Cask','Large Leather Boots','Shotglass'];assert set(SAVED)<=parts
c.write({'with':'in a brew barrel','saved':SAVED,**c.where(parts),'spells':[],'places':{'Brew Barrel':{'page':'Brewing','at':[[z,'',[y,x]] for z,y,x in barrels]}},'other':c.elsewhere((parts|set(c.boxes))-made-{'Brew Barrel'})})
left=[r for i,r in c.R.items() if i not in c.used];later=[r for r in left if r['min_expansion']>2];same=[r for r in left if r not in later and low(r['name']) in map(low,made)]
print(len(c.R),'recipes in the database;',len(left),'left out:',len(same),'there twice,',len(later),'marked as later than Velious,',len(left)-len(later)-len(same),'others that the wiki does not have for Project 1999;',len(barrels),'barrels in',len({b[0] for b in barrels}),'zones')
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for r in left if r not in later})))
