# What players can make with fletching, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/fletching.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. fletching.txt is the list; what is left out is counted at the end.
# The wiki (Skill Fletching) has no list of arrows one by one but tables of what each part adds to damage, range, delay and trivial. Every arrow and bow of the database was reckoned after them: all
# are the same but two pairs, where the database has the results the wrong way round. Three items each have one name, and differ by the nock or the string: that stands in brackets here.
# Left out is the Shadewood Bow Staff with its 27 bows: its own page says that it is probably not on Project 1999.
import sys
from common import *
c=Craft(64,'fletching','Fletching',['fletching','fletcher','bow maker'],'fletching.txt','Fletching Kit')
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes}
bows=[r['item'] for r in c.recipes if r['item'].endswith(('(hemp)','(linen)','(silk)'))]
c.back.update(['Planing Tool','Whittling Blade']) # the wiki: a tool always comes back. The database has that for two bows only
for r in c.recipes:r.pop('lost',None)
NOTES=[{'title':'Another string','for':bows,'parts':['Hemp Twine','Linen String','Silk String'],'text':'A finished bow and a new string in the fletching kit give the same bow with that string. It does not fail, and the old string is lost.'}]
c.write({'with':'in a fletching kit','spells':[],'notes':NOTES,'other':c.elsewhere((parts|set(c.boxes))-made)},pages={n:re.sub(r' \([a-z ]+\)$','',n) for n in made})
left=[r for i,r in c.R.items() if i not in c.used];later=[r for r in left if r['min_expansion']>2];shade=[r for r in left if r not in later and 'Shadewood' in r['name']]
print(len(c.R),'recipes in the database;',len(left),'left out:',len(shade),'of Shadewood,',len(later),'marked as later than Velious,',len(left)-len(later)-len(shade),'others that the wiki does not have for Project 1999')
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for r in left if r not in later+shade})))
