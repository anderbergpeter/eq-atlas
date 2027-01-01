# What players can make with poison making, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/poison.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. poison.txt is the list; what is left out is counted at the end.
# The page it was checked against: Skill Make Poison, with its tables of vials, suspensions and reagents; the pages of single poisons decide where they say otherwise, and tell that the vial comes back from a failure.
import sys
from common import *
c=Craft(56,'poison','Poison making',['poison making','make poison','poison maker'],'poison.txt','Mortar and Pestle')
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
c.write({'with':'in a mortar and pestle','only':{'Mortar and Pestle':'rogues'},'saved':['Poison Vial','Lined Poison Vial','Sealed Poison Vial','Empty Vial'],'spells':[],**c.where(parts),'other':c.elsewhere((parts|set(c.boxes))-made)})
print(c.left(made))
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for i,r in c.R.items() if i not in c.used and r['min_expansion']<3})))
