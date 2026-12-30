import fs from 'node:fs';
const f = 'qa/testlogg.md'; let t = fs.readFileSync(f, 'utf8'); const nl = t.includes('\r\n') ? '\r\n' : '\n'; const L = t.split(nl);
const ver = '| 0.1.113 | 12-30, night to about 09:00 | Walked out of (and mostly back into) the places where people stand in Halas, Grobb, Butcherblock, Erudin and North, West and East Freeport, with the game\'s own walking code; the guard towers of North Qeynos; 207 figures visited, part of the pictures looked at; QA-097 to QA-101 retested | computer (headless), published site | Halas: walked out and back in at 23 of 36 places, QA-102 to QA-104. Elsewhere walking out mostly works once the path is planned anew; the way back was not proven everywhere. East Freeport: QA-105. Towers: from the street floors up to 36 were reached, floors at 40 to 58 are there too but no way to them was found (whether the game has one is not known). 205 of 207 figures drawn, a greater spirit on Erud\'s Crossing and Gren Frikniller not in the list; QA-106. Deathfist card read on screen, the other texts of QA-101 in the data |';
const i = L.findIndex((l) => l.startsWith('Not tested: 0.1.1')); L.splice(i - 1, 0, ver);
for (const id of ['097', '098', '099', '100', '101']) { const k = L.findIndex((l) => l.startsWith(`| QA-${id} `)); const c = L[k].split('|'); c[c.length - 4] = ' fixed '; c[c.length - 3] = ' 0.1.113 '; L[k] = c.join('|'); }
const rows = [
 '| QA-102 | Halas: Dargon, Rose McDowell, Waltor Felligan and Dargon McPherson stand outside on the snow. There is no floor at their height (0); the land is 10 to 23 above it | 0.1.113 | open | |',
 '| QA-103 | Halas: the upper floors of Elona McMahon (-184, 26, -212 in the zone) and Ysanna MacGibbon (-155, 26, -183) can be left by dropping down, but no way up was found: from the ground the floor reaches 12, not 26 | 0.1.113 | open | |',
 '| QA-104 | Halas: at Boraskor (floor -24) and Scon McDaniel (floor 0) a floor is there but the land lies over it (-4 and 24), and one who is set on the floor is lifted onto the land | 0.1.113 | open | |',
 '| QA-105 | East Freeport: no floor at the height of several people of the lists (Banor Raglesin, Gord Smith, Ainla Yurimar, Gren Frikniller, Olunea Miltin among those probed). Some are not shown at all | 0.1.113 | open, minor | |',
 '| QA-106 | A visit to the orc weaponsmith (East Commonlands, 1019, 2680) shows only the cloth of a tent, not the orc | 0.1.113 | open, minor | |'];
let k = 0; L.forEach((l, j) => { if (l.startsWith('| QA-')) k = j; }); L.splice(k + 1, 0, ...rows);
fs.writeFileSync(f, L.join(nl));
