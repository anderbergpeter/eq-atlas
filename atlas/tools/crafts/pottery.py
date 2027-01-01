# What players can make with pottery, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/pottery.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. pottery.txt is the list; what is left out is counted at the end.
# The page it was checked against: Skill Pottery. Its table gives each idol one trivial, which is that of the wheel in the database; for the kiln it has only a range, and so none is told.
import sys
from common import *
c=Craft(69,'pottery','Pottery',['pottery','potter'],'pottery.txt','Pottery Wheel')
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
SKINS=[c.call(n) for n in("Crow's Special Brew",'Low Quality Bear Skin','Low Quality Cat Pelt','Low Quality Wolf Skin','Medium Quality Bear Skin','Medium Quality Cat Pelt','Medium Quality Wolf Skin','Mist Wolf Pelt','Black Wolf Skin','Thick Grizzly Bear Skin','White Wolf Skin','Zombie Skin')]
NOTES=[{'title':'Another skin','for':['Unfired Poison Vial','Unfired Lined Poison Vial','Unfired Sealed Poison Vial'],'parts':SKINS,'text':'Any one of these does as well as the zombie skin, which has the advantage that it stacks. On the Green server the low quality cat pelt and the black wolf skin do not work.'}]
SPELLS=[{'item':'Large Block of Magic Clay','spell':'Spell: Enchant Clay','who':['Enchanter'],'level':8,'parts':{'Large Block of Clay':1}}]
c.write({'with':'on a pottery wheel or in a kiln','spells':SPELLS,'notes':NOTES,'places':c.stand({'Pottery Wheel':21,'Kiln':22},'Pottery'),**c.where(parts|set(SKINS)),'other':c.elsewhere((parts|set(c.boxes))-made-{'Pottery Wheel','Kiln'})},pages={n:re.sub(r' \([A-Za-z -]+\)$','',n) for n in made})
print(c.left(made))
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for i,r in c.R.items() if i not in c.used and r['min_expansion']<3})))
