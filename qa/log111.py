p='qa/testlogg.md'; raw=open(p,'rb').read(); nl='\r\n' if b'\r\n' in raw else '\n'; L=raw.decode('utf-8').split(nl)
i=next(k for k,l in enumerate(L) if l.startswith('Not tested: 0.1.1'))-1
L[i:i]=['| 0.1.110 and 0.1.111 | 12-29 about 22:10 to 22:40 | The new quest cards: the lit step with Next and Back in three quests, item windows, names that fly, on a computer and a simulated phone; the 63 new people and monsters of the quests visited one by one; QA-098 again | computer (headless), published site; simulated phone 375 x 812 | cards work as described; all 63 drawn; QA-099. QA-098 mostly met by 0.1.111, some still without a figure (Puab Closk, the banished kerran). Not tried: quest texts against the wiki, loot and facts on the new cards |']
j=max(k for k,l in enumerate(L) if l.startswith('| QA-'))+1
L[j:j]=['| QA-099 | A visit to Kalatrina Plossen (North Freeport, 185, -45) puts the view up under a roof: only walls and ceiling are seen, she is not. On foot she is fine | 0.1.111 | open, minor | |']
open(p,'w',encoding='utf-8',newline='').write(nl.join(L))
