# What players can make with alchemy, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/alchemy.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. alchemy.txt is the list; what is left out is counted at the end.
# The page it was checked against: Skill Alchemy. A potion is mixed with one dose; five or ten of them go together in a Bearskin Potion Bag.
import sys
from common import *
c=Craft(59,'alchemy','Alchemy',['alchemy','alchemist','potion'],'alchemy.txt','Medicine Bag')
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes};one={r['item'] for r in c.recipes if r.get('in')!='Bearskin Potion Bag'}
c.write({'with':'in a medicine bag','only':{'Medicine Bag':'shamans from level 25 on'},'saved':['Empty Vial'],'spells':[],**c.where(parts),'other':c.elsewhere((parts|set(c.boxes))-made)},windows={"Serpent's Drink":{'kind':'thing','pic':c.I[c.out["Serpent's Drink"]]['icon'],'lines':['EXPENDABLE Charges: 1','Effect: Scale Skin (Any Slot, Casting Time: 2.5)','WT: 0.5  Size: SMALL','Class: ALL','Race: ALL']}},pages={})
print(c.left(made))
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for i,r in c.R.items() if i not in c.used and r['min_expansion']<3})))
