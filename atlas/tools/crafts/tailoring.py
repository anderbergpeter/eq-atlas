# What players can make with tailoring, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/tailoring.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. tailoring.txt is the list; what is left out is counted at the end.
# The Deluxe Sewing Kit the wiki's lists name is left out: its own page says that Project 1999 does not have it.
# The pages it was checked against: Tailoring, and Cultural Tradeskills of the Erudites, halflings and wood elves.
import sys
from common import *
c=Craft(61,'tailoring','Tailoring',['tailoring','tailor','sewing'],'tailoring.txt','Loom',['Small Sewing Kit','Large Sewing Kit','Coldain Tanners Kit','Loom'],more=[8799])
ids={z['zoneidnumber']:z['short_name'] for z in table('zone')};zones=json.load(open(os.path.join(DATA,'zones.json'),encoding='utf8'))['zones'];zones=set(zones) if isinstance(zones,dict) else {z['short'] for z in zones}
looms=sorted({(ids[o['zoneid']],round(o['ypos']),round(o['xpos'])) for o in table('object') if o['type']==16 and ids.get(o['zoneid']) in zones});assert looms
# a people's own recipes are for that people only
RACE={'Erudite Sewing Kit':'Erudites','Fier`Dal Sewing Kit':'wood elves','Vale Sewing Kit':'halflings'}
# an enchanter makes the vials of mana out of a gem and an empty vial. What the spell uses up is from the database, its level from the wiki
spells=[{'item':'Vial of %s Mana'%i,'spell':'Spell: %s Mana'%s,'who':['Enchanter'],'level':l,'parts':{g:n,'Poison Vial':1}} for i,s,l,g,n in(('Viscous','Thicken',12,'Pearl',1),('Clear','Clarify',29,'Emerald',1),('Distilled','Distill',39,'Sapphire',2),('Purified','Purify',49,'Ruby',4))]
for s in spells:assert 'level %d'%s['level'] in have[s['spell']]['lines'][0]
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
c.write({'with':'with a sewing kit or on a loom','only':RACE,'spells':spells,'places':{'Loom':{'page':'Tailoring','at':[[z,'',[y,x]] for z,y,x in looms]}},'other':c.elsewhere(parts-made)},pages={'Fier`Dal Sewing Kit':"Feir'Dal Sewing Kit"})
left=[r for i,r in c.R.items() if i not in c.used];later=[r for r in left if r['min_expansion']>2]
print(len(c.R),'recipes in the database;',len(left),'left out:',len(later),'marked as later than Velious,',len(left)-len(later),'others that the wiki does not have for Project 1999')
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for r in left if r not in later})))
