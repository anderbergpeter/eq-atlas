p='qa/testlogg.md'; raw=open(p,'rb').read(); nl='\r\n' if b'\r\n' in raw else '\n'; L=raw.decode('utf-8').split(nl)
i=next(k for k,l in enumerate(L) if l.startswith('Not tested: 0.1.1'))-1
L[i:i]=['| 0.1.112 | 12-29 about 22:45 to 23:00 | Five of the Halas and Everfrost quests step by step (Langseax, Ivan McMannus, Magic Elixir, polar bears, Gnoll Fur); the choices and skippable steps of these and of three earlier quests read | computer (headless), published site; simulated phone 375 x 812 | every step lit and in view at both sizes; long cards fit; QA-100, QA-101. The other 17 quests not tried |']
j=max(k for k,l in enumerate(L) if l.startswith('| QA-'))+1
L[j:j]=['| QA-100 | Deathfist Slashed Belts: both ways of handing in (Cain Darkmoore, Captain Hazran) are marked "Optional", which reads as if both may be skipped; nothing says to choose one of the two | 0.1.112 | open, minor | |',
 '| QA-101 | Small wording in cards: Langseax step 6 shows "You get: Frostbite leads the way" as if it were an item; Gnoll Fur step 6 begins two sentences in a row with "You also" | 0.1.112 | open, minor | |']
open(p,'w',encoding='utf-8',newline='').write(nl.join(L))
