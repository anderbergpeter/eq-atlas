# What players can make with baking, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/baking.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. baking.txt is the list; what is left out is counted at the end.
# The page it was checked against: Skill Baking, with its lists of ordinary food, of Velious, of the prayer shawl and of other quests.
import sys
from common import *
c=Craft(60,'baking','Baking',['baking','baker','cooking','cook'],'baking.txt','Oven')
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
EGGS=['Alligator Egg','Alligator Eggs','Aviak Eggs','Basilisk Egg','Basilisk Eggs','Cockatrice Egg','Dragon Egg','Drake Egg','Griffon Eggs','Wurm Egg'];EGGS=[c.call(e) for e in EGGS]
NOTES=[{'title':'Another egg','for':['Clump of Dough'],'parts':EGGS,'text':'A snake egg gives one lump of dough, and every other egg gives more: 5 come from Alligator Eggs, Aviak Eggs, Basilisk Eggs or a Cockatrice Egg, 7 from Griffon Eggs, 10 from an Alligator Egg, 12 from a Drake Egg, 14 from a Wurm Egg, 15 from a Basilisk Egg and 20 from a Dragon Egg.'}]
c.write({'with':'in an oven, on a spit or in a mixing bowl','spells':[],'notes':NOTES,'places':c.stand({'Oven':15},'Baking'),**c.where(parts|set(EGGS)),'other':c.elsewhere((parts|set(c.boxes))-made-{'Oven'})})
print(c.left(made))
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for i,r in c.R.items() if i not in c.used and r['min_expansion']<3})))
