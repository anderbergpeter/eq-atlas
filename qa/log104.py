p='qa/testlogg.md'; L=open(p,encoding='utf-8',newline='').read().split('\r\n' if b'\r\n' in open(p,'rb').read() else '\n'); nl='\r\n' if b'\r\n' in open(p,'rb').read() else '\n'
i=next(k for k,l in enumerate(L) if l.startswith('Not tested: 0.1.1'))-1
how='computer (headless), local copy'
rows=[f'| 0.1.103 | 12-29 about 20:45 to 21:20 | The class epics (tested in the pull request before publishing): every step of four of them with Next, one of them also on a simulated phone; search, cards, Copy, ticks, addresses, on foot | {how} and simulated phone 375 x 812 | every step lit and every figure in view; faults QA-094 to QA-096 |',
      f'| 0.1.104 | 12-29 about 21:20 to 21:40 | A spread of 40 of the 1239 shopkeepers in 34 zones visited and walked up to; search order; QA-090 and QA-092 retested; on foot both ways between West Karana, Qeynos Hills, South Qeynos and Surefall Glade (moved in 0.1.102); fast clicks and the Back button again | {how} and simulated phone 375 x 812 | shopkeepers looked at more closely were in order; all six walks arrived; QA-090 and QA-092 fixed; QA-093 and QA-094 open; Back now leaves a quest in one press |']
L[i:i]=rows
for k,l in enumerate(L):
    if l.startswith('| QA-090 |'): L[k]=l.replace('| 0.1.98 | open | |','| 0.1.98 | fixed | 0.1.104 |')
    if l.startswith('| QA-092 |'): L[k]=l.replace('| 0.1.101 | open, minor | |','| 0.1.101 | fixed | 0.1.102 |')
j=max(k for k,l in enumerate(L) if l.startswith('| QA-'))+1
L[j:j]=['| QA-093 | The card of the Plane of Fear begins with wiki markup: "600px\\|right\\|Map of the Plane of FearThe god of fear himself" | 0.1.104 | open, minor | |',
 '| QA-094 | Quests: a step chosen within about a second of one that enters a dungeon is ignored. The card shows the new step, the view stays in the dungeon (bard epic, from step 7 press Next, then pick step 10) | 0.1.104 | open | |',
 '| QA-095 | No Quests button on phones, a phone on its side or a tablet held upright (375 x 812, 812 x 375, 820 x 1180): the quests are found only by searching. At 375 the text of the search field is cut off | 0.1.103 | open | |',
 '| QA-096 | Quest wording: the monk epic says it starts with Tomekeeper Danl but step 1 is elsewhere; magician step 42 gives a line to say under the Master of Elements though it is said to Kihun Solstin; ranger step 31 does not say where Spell: Resurrection is bought; bard step 6 calls the Proof of Speed a ring | 0.1.103 | open, minor | |']
open(p,'w',encoding='utf-8',newline='').write(nl.join(L))
