# What players can make with tinkering, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/tinkering.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. tinkering.txt is the list; what is left out is counted at the end.
# The pages it was checked against: Skill Tinkering and Cultural Tradeskills: Gnome. The mana batteries are left out: the database does not know what they are made of, and the wiki has them from a merchant.
import sys
from common import *
c=Craft(57,'tinkering','Tinkering',['tinkering','tinkerer','tinker'],'tinkering.txt','Toolbox')
for r in c.recipes:
    if r['item']=='Gnomish Firework':r.pop('plus',None) # four kinds of it share one name
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
NOTES=[{'title':'A new battery','for':sorted(r['item'] for r in c.recipes if 'Mana Battery - Class Five' in r['parts']),'parts':['Mana Battery - Class Five'],'text':'When its charges are used up it can be filled again: put it together with a new battery. That does not fail.'}]
c.write({'with':'in a toolbox','only':{'Toolbox':'gnomes','Deluxe Toolbox':'gnomes'},'spells':[],'notes':NOTES,**c.where(parts),'other':c.elsewhere((parts|set(c.boxes))-made)})
print(c.left(made))
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for i,r in c.R.items() if i not in c.used and r['min_expansion']<3})))
