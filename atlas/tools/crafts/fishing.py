# What players can make in a tackle box, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/fishing.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. fishing.txt is the list; what is left out is counted at the end.
# The page it was checked against: Skill Fishing.
import sys
from common import *
c=Craft(55,'fishing','Fishing',['fishing','fishing tackle','lure','tackle box'],'fishing.txt','Tackle Box')
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
c.write({'with':'in a tackle box','spells':[],**c.where(parts|made),'other':c.elsewhere((parts|set(c.boxes))-made)})
print(c.left(made))
