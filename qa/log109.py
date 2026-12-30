p='qa/testlogg.md'; raw=open(p,'rb').read(); nl='\r\n' if b'\r\n' in raw else '\n'; L=raw.decode('utf-8').split(nl)
i=next(k for k,l in enumerate(L) if l.startswith('Not tested: 0.1.1'))-1
L[i:i]=['| 0.1.108 and 0.1.109 | 12-29 about 21:45 to 22:40 | Walls round 1006 shopkeepers of the big towns, suspects looked at by picture; a shop card and search on a simulated phone; ten of the new Qeynos and Freeport quests step by step on a simulated phone; 20 of the 85 new people of the epics looked at; QA-093 to QA-096 retested; 40 zone texts of cities and Kunark read from memory; running and jumping at the walls of the West Karana ravine | computer (headless), published site; simulated phone 375 x 812 | no serious fault; QA-093 to QA-096 fixed; QA-097 and QA-098; no clear error seen in the zone texts (not compared page by page with the wiki); the ravine walls held. Not tried: Blackburrow on foot, QA-029 |']
fx={'QA-093':'0.1.107','QA-094':'0.1.105','QA-095':'0.1.106','QA-096':'0.1.106'}
for k,l in enumerate(L):
    for f,v in fx.items():
        if l.startswith('| %s |'%f):
            c=l.rstrip(' |').rsplit(' | ',2) if False else l.split(' | ')
            # id | text | version | status | fixed in |  by
            head=l[:l.rindex('| 0.1.10')]; ver=l[l.rindex('| 0.1.10'):].split('|')[1].strip()
            L[k]=head+'| %s | fixed | %s | |'%(ver,v)
j=max(k for k,l in enumerate(L) if l.startswith('| QA-'))+1
L[j:j]=['| QA-097 | A visit to Nadia Starfeast (Firiona Vie) puts the view outside her room: she is half hidden behind a wall in a 1280 x 720 window and not seen in a 640 x 400 one. On foot she is fine | 0.1.109 | open, minor | |',
 '| QA-098 | Most people in the new Qeynos and Freeport quests have no figure (Puab Closk, Wolten Grafe, Menkes Tabolet, Guard Valon and others): in ten quests walked, only 7 of 49 steps showed one | 0.1.109 | open | |']
open(p,'w',encoding='utf-8',newline='').write(nl.join(L))
