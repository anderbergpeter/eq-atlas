# What players can make with spell research, into data/crafts/ (see common.py):
#   python atlas/tools/crafts/research.py <folder with the unpacked .sql of EQMacEmu>
# As with the jewelry (jewelry.py) a recipe is taken only when the Project 1999 wiki has it too, and the wiki decides. research.txt is the list; what is left out is counted at the end.
# The page it was checked against: Spell Research, and the pages of the spells where it is not sure of a trivial. Feign Death is left out: the wiki thinks that it cannot be researched.
# The second half of a practice rune takes any weapon or piece of armor of one kind. One of them stands in the recipe, and the others, from the database, in a note.
import sys
from common import *
spelt.update({'a quill':'Quill','a piece of parchment':'Piece of Parchment'}) # the names of the wiki and of the shops
c=Craft(58,'research','Spell research',['spell research','research','researcher','scribing'],'research.txt','Lexicon')
WHO={'Lexicon':'wizards','Elemental Grimoire':'magicians','Tome of Endless Enchantments':'enchanters','Book of Dark Bindings':'necromancers'}
for r in c.recipes: # the quill comes back every time
    r.pop('lost',None)
c.back.update(['Quill'])
parts={p for r in c.recipes for p in r['parts']};made={r['item'] for r in c.recipes};NOTES=[]
ENDS={'Practice':('Another weapon','Any one of these rusty blades does as well.'),'Apprentice':('Another weapon','Any one of these rusty weapons does as well. The rusty shortened spear does not.'),'Training':('Another piece of raw-hide','Any one of these does as well, in any size.'),'Journeyman':('Another piece of raw-hide','Any one of these does as well, in any size.'),'Study':('Another piece of ringmail','Any one of these does as well, in any size.'),'Expert':('Another piece of ringmail','Any one of these does as well, in any size.'),'Master':('Another blade','Any one of these fine steel blades does as well.'),'Magi':('Another weapon, other toes','Any one of these fine steel weapons does as well, and the toes of a fire giant or an ice giant as well as those of a hill giant.')}
for n,(t,w) in ENDS.items():
    item=n+' Rune (Beza)';have_=next(r for r in c.recipes if r['item']==item)['parts'];l=set()
    for i in c.R:
        out={low(c.I[x['item_id']]['Name']) for x in c.by[i] if x['successcount'] and x['item_id'] in c.I}
        if low(item) in out:l|={c.call(c.I[x['item_id']]['Name']) for x in c.by[i] if x['componentcount']}
    l={x for x in l if x not in have_ and low(x) not in('quill','piece of parchment','rusty shortened spear','large iron visor','fine steel jutte')};assert l,n;NOTES.append({'title':t,'for':[item],'parts':sorted(l),'text':w})
# the scrolls that no window of the site tells of yet
SP={low(s['name']):s for s in table('spells_new')};WIN={}
for n in sorted(parts|made):
    if n.startswith('Spell: ') and n not in have:
        s=SP[low(n[7:])];cl=[(CLASSES[k],s['classes%d'%(k+1)]) for k in range(14) if 0<s['classes%d'%(k+1)]<=60];WIN[n]={'kind':'spell','lines':['Class: '+', '.join('%s %d'%x for x in cl),'Mana: %d'%s['mana'],'Casting time: %g seconds'%(s['cast_time']/1000)],'page':n[7:]}
print(len(WIN),'scrolls made here')
c.write({'with':'in the research book of your class','only':WHO,'spells':[],'notes':NOTES,**c.where(parts),'other':c.elsewhere((parts|set(c.boxes))-made)},windows=WIN)
print(c.left(made))
if '-v' in sys.argv:print('; '.join(sorted({r['name'] for i,r in c.R.items() if i not in c.used and r['min_expansion']<3})))
