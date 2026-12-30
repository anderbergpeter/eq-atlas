# EQ Atlas QA report

Tester: QA explorer session. Public edition served from the QA worktree (`http://localhost:8141/atlas/`).
Coordinates are zone-local (x, y up, z) unless marked "world". Pictures are in `qa/pics/`.
Severity: **blocks** (blocks the way) / **ugly** / **minor**. Status: **confirmed** / **suspected**.
Coverage: `qa/COVERAGE.md`.

---

## Round 10: the phone (0.1.21)

Headless Chrome as a phone (320x568, 390x844, 667x375, 844x390, touch). Not tried on a real iPhone or in Safari.
Pictures: `pics/phone/sheet-*.jpg`. Tests: `phone-tour.mjs`, `phone-sweep.mjs`, `phone-touch.mjs`.

**Fine:** all 121 zone cards and 807 named cards keep their text inside (only the boat sign is 4 px wide of its column);
search; one finger moves, two zoom and turn; a tap on a name opens its card; the stick walks while the other finger looks;
swimming up and down by looking.

### QA-026 Text runs out of the item window (the user's complaint)
- A long effect line cannot break and is cut at the edge: "Shock of Swords (Must Equip, Casting Time: 17.0) at Level 40".
  33 of 555 items at 320 wide, 18 at 390, 10 at 844x390. `.nf-win span { white-space: nowrap }` in `named/facts.css`.
- **Fix tried in the page:** `.nf-win span { display: inline-block; max-width: 100%; white-space: normal; }` -> 0 of 555 at all three.
- **Status:** confirmed.

### QA-027 A phone held sideways gets the desktop layout (844x390 is over the 820 px limit)
- The row of buttons starts 228 px left of the screen (time of day and trees cannot be reached), Help reaches 546 px above
  the top, Feedback 25 px, "EQ Atlas" breaks into two lines.
- **Fix tried in the page:** every `@media (max-width: 820px)` in atlas.css also matching `(max-height: 480px)`, plus
  `@media (max-height: 480px) { #help, #say { max-height: calc(100dvh - 140px); overflow: auto; } }` -> nothing sticks out.
- **Status:** confirmed.

### QA-028 Upright, the row of buttons is 509 px wider than the screen
- It ends in "Feedba"; Help, compass, time of day, trees and graphics are off screen with no sign that one can swipe.
- **Suggestion:** two rows, or a button for the rest. **Status:** confirmed.

### QA-029 Text on top of text
- Walking, then a zone card: the hint "Steer with the stick..." lies over the card's text, and the card covers the stick.
  Suggested (not measured alone): `body:has(#panel:not([hidden])) #note { display: none; }` in the phone rules.
- At 320 px the position line "loc 9, 1312" runs into "About - v0.1.21".
- A scrolled card: its floating cross lies over the text ("Sees invisible").
- **Status:** confirmed.

### QA-030 Things a finger cannot do
- **Jump:** only the Space key (`walk.js`), there is no button. **Tilt the map:** two fingers only zoom and turn.
- Help lists mouse and keyboard only. **Status:** confirmed.

### QA-031 The named gallery (`named/`) on a phone
- 667x375: the model is almost hidden behind the list and the card. 844x390: the tool bar lies over the list and the card.
- Upright, the list of named is one strip to swipe sideways, about 91,000 px long. **Status:** confirmed.

### Suspected: an iPhone may enlarge the text itself
- No `-webkit-text-size-adjust: 100%` anywhere; Safari can blow up text in landscape so that it leaves its box.

## Round 9: retest on 0.1.18

**Retest, all good:** the eleven passages walk both ways; Cazic Thule from the Feerrott and back; lakerathe-southkarana and
beholder-eastkarana (both still open land, without the game's corridor walls); Skyshrine from Wakening zones (QA-021 closed);
the Qeynos pocket of QA-022 is still there but lets one out after 8 s. Level rays at the zone lines now match at 180 of 307
(172 before).

### QA-024 Cave cities and buildings are filled by the land
- Seen at the floors of rooms in the client: the atlas terrain stands above eye height where the game has a wall. Share of the
  game's near walls with terrain in the way (14 spots a zone): Oggok 61%, Surefall Glade 50%, Rivervale 48%, Halas 45%, Grobb
  17% (and 28% open). For comparison West Freeport 8%, Neriak 0%.
- Walking from Oggok's way in toward the room at local (257, 1, -784) one ends up at y 95, on the land above the city. Grobb:
  21 above the floor at (489, 11, -85), and from its Innothule line local (-8, 2, -16) looking in there is open forest instead
  of the city. Rivervale: the walled lane after the tunnel is grass.
- **Severity:** blocks (the city cannot be visited). **Status:** confirmed for Oggok and Grobb, suspected for the other three.
  Grobb looked the same on 0.1.16; the others not compared with an earlier version.
- **Pictures:** `cities.jpg`, `z.jpg`. **Test:** `qa/cities.mjs`.

### QA-025 A flat strip of water over the ground at Beholder's Maze - East Karana
- Beholder local (362, 26, 1185) looking to (330, 1060): a white-blue sheet with straight edges lies above the grass.
- **Severity:** cosmetic. **Status:** confirmed. **Picture:** `w-sliver.jpg`

### QA-018 follow-up: two measured joins are not moved
- Lake Rathetear - Rathe Mountains is still 1608 off (x 494, z 1530), Misty Thicket - Rivervale about 2700 off
  (x 1686, z -2155), against the client's shared corridors.

## Round 8: every entrance walked (0.1.16), retest on 0.1.17

All 246 entrance signs walked. Apart from QA-021 and QA-022 every line could be walked or passed through; the autopilot's other
flags turned out to be its own fault when checked by hand (both sides of the long open stretches included).

### QA-022 Four more places one walks into and cannot walk out of (rescued on 0.1.17)
- World coordinates: Crystal Caverns (-11583, 193, 31520) by the Eastern Wastes line; Mines of Nurga (51488, 831, -16621) by
  Frontier Mountains; Solusek's Eye (-19176, 60, -31631) by Lavastorm; Qeynos (-70309, 36, -22284) at the Qeynos Hills passage
  (see also QA-020).
- **On 0.1.17:** holding forward and jumping now and then gets one out of all four (2 to 10 s), and also out of the two Kael
  pockets left from QA-016. The pockets themselves are still there; Solusek's Eye takes longest (10 s).
- **Severity:** cosmetic since 0.1.17. **Status:** confirmed. **Picture:** `traps.jpg`

### QA-019 retest on 0.1.17
- Changed as asked: Zlandicar, Tukaarak, Jorlleag, Ventani, Zlexak, Ikatiar, Gozzrem, Aaryonar, Klandicar. **Lady Vox** looks as
  before (the wiki picture shows a lilac tone). Not compared with the wiki pictures again. Pictures `col1.jpg`, `col2.jpg`.

### QA-023 Zone signs high above the ground (low)
- The sign point is far above where one stands: Frontier Mountains to the Overthere (277), to Lake of Ill Omen (162), Burning
  Wood to Skyfire (93), Swamp of No Hope to Firiona (74). Inside Chardok the Burning Wood sign is 100 below and 90 aside of the
  real way out (local -860, 100, -180). Not checked how the signs look on screen.

## Round 7: overnight review of zone lines, placement and boss models (0.1.15)

### QA-021 Wakening Land: the way into Skyshrine does not zone
- **Where:** Wakening, the game's zone line at local x -4786..-4773, y -66..-36, z -1562..-1530. The box in `atlas/data/gates.json`
  (`wakening,skyshrine`) sits at local y 374..404, 440 above it, up in the open air over the hill.
- **What happens:** walking down the tunnel one passes the line to local (-4808, -64, -1545) and nothing happens. A line with a
  box ignores its sign, so there is no other way in on foot.
- **Severity:** blocks. **Status:** confirmed. **Seen on:** 0.1.16; gates.json is the same in 0.1.17.
- **Hint:** 116 of 119 boxes sit on a zone line of the client (`qa/boxcheck.mjs`). The other two off are `cauldron,kedge` and
  `kedge,cauldron`, which the page does not use. So this one looks like a stale entry from another zone height.

### QA-020 At the zone lines the game's corridor is gone or filled
**blocks** (the passages do not look or walk as in the game), **confirmed**. At 47 of 312 zone lines the corridor's floor and
walls are missing and open land lies there instead; at a few more something sticks into the passage (Qeynos, Felwithe,
Halas, Blackburrow entrance, Cabilis). Lists and pictures: `qa-020-passages.md` in the shared notes folder;
`qa/pics/cmp/<line>-game.png` / `-atlas.jpg`. Follows largely from QA-018.

### QA-019 Boss models with wrong colour or pattern
**ugly**, **confirmed** for six (Zlandicar, Tukaarak, Jorlleag, Ventani, Zlexak, Ikatiar), **suspected** for Vox, Gozzrem, Aaryonar, Klandicar.
Details, small differences and pictures: `qa-019-boss-models.md` in the sessions' shared notes folder; our renders `qa/pics/mod1-4.jpg`.

### QA-018 Most zone joins are misplaced; the game files give the exact places
**blocks** (look and walk of the passages), **confirmed** on overlays. Of 38 joins that could be measured from the zones' shared
corridors, 6 are right. Antonica closes completely with the Freeport chain kept; the only loop left over is The Feerrott -
Rathe Mountains (where the user wants the long stretch). Table and ready-made places.json values: `qa-018-zone-placement.md`
and `qa-018-proposed-places.json` in the shared notes folder; overlays `qa/pics/fit1.jpg`, `fit2.jpg`, `fitw1.jpg`.

## Round 6: Highpass Hold against East Karana and Kithicor (0.1.15)

### QA-017 Highpass Hold is in the wrong place; both passages are open meadow instead of a gorge
- **Zones:** eastkarana, highpass, kithicor. **Severity:** blocks the way it should look (user: completely wrong). **Confirmed** (client files, walk pictures, the user's videos).
- **Expected:** the three files draw the same S-shaped corridor at each zone line and match to the unit: EK = Highpass + (8443, 690, 3945), Kithicor = Highpass + (-4802, 690, -1545). No invented land between them.
- **Happened:** Highpass - EK is (8832, 683, 4304) and Highpass - Kithicor is (-5616, 695.5, -1936), so about 550 and 1000 units of green meadow and hills lie between.
- **With Highpass kept:** eastkarana off (-42979,-26049) y 107.9; kithicor off (-29734,-20559) y 107.9. Seams at Highpass z -846.5 and 987.
- **Pictures:** pics/C-ek-hp.png, pics/C-kith-hp.png (game files overlaid), pics/tour-hpek1.jpg, tour-hpek2.jpg, tour-hpkith.jpg (atlas).
- Sent to the building session with the full note (shared notes folder, qa-017-highpass-placement.md).

## Round 5: stuck inside the world, and the zone entrances (asked for by the user)

### QA-016: Kael Drakkel: places one cannot get out of
Found by jumping along the roads into Kael on 0.1.14 (walker driven through `walk.update`). World coordinates.
- **In from Eastern Wastes:** kael local (550, 116, 187), world (-20626, 93, 35211). Walking alone is enough: from local (504, 123, 137), yaw 225 deg, down the snow slope and in under a slab (head room 4). No way back, walking or jumping in 16 directions.
- **Road from the Wakening tunnel:** a pit at local (-1668, -220, 1005), world (-22844, -243, 36029). Fell in jumping from local (-1711, -180, 953), yaw 225 deg. No way out.
- **Two more, same test:** under the ice at local (508, 134, 136), world (-20668, 110, 35160), also by the Eastern Wastes entrance; under a floor on the tunnel road at local (-1723, -184, 887), world (-22899, -208, 35911).
- **Severity:** blocks. **Status:** confirmed. **Pictures:** `T-spots.jpg`, `T-spots2.jpg`
- **Retest on 0.1.16:** the two spots by the Eastern Wastes entrance: one is free now (550, 116, 187), the one under the ice
  (508, 128, 136) is still a trap (also from 496, 129, 124 and 508, 129, 124). The road pit (-1668, -220, 1005) is still a trap
  and one still falls in jumping from (-1711, -180, 953). (-1723, -184, 887) is free now. Picture `k16.jpg`.
- **Jump height (user's remark):** JUMP 23 and G 62 give 4.3, less than the 5.6 one climbs walking. About 28 gives 6.3.

## Round 4: retest on 0.1.13 and every ladder

**Fixed**
- QA-001 Kael <-> Wakening: walked from the forest (wakening (4600, -190, 600)) through the tunnel to King Tormax's hall (kael (-1700, -197, 1518)) and back to the tunnel.
- The valley before Kael, Eastern Wastes side: dry (90 spots); walked from eastwastes (-5800, -305, 6249) into kael (220, 119, 1) and back.
- Arena <-> Lake Rathetear: walked both ways, about 800 units (arena (498, 2, 45) to lakerathe (-2312, 20, -2355)); the tunnel is closed all round.
- QA-010 Crushbone: all five ladders can be climbed, one gets off at the top, Back goes down to the water, Space lets go.
- QA-004 Skyshrine pool: got out toward all six sides again.
- Frames: 30 a second at rest, 60 at once when something is touched, 20 without focus (counted on a 60 Hz headless screen).

**Still there:** QA-012 (the way to Kedge Keep is dry and open to the world), checked at the same five spots and pictured again (`R3-kedge-tunnel.jpg`).

### QA-015: 17 ladders cannot be climbed to a floor with Forward held
- **Ladders** (zone and number in `atlas/data/ladders.json`; your known ones left out):
  - hang under the tower floor, about 7-15 below the ladder's top: lakerathe 0, 1, 5; lfaydark 0; misty 0, 1, 2, 3, 4; rathemtn 0, 1; permafrost 0
  - stops 41 below the top: oasis 0 (holding the climber nearer the ladder does not help here)
  - stops 5 below the top: akanon 4
  - reaches the top and hangs there: blackburrow 0, permafrost 1, permafrost 2
- **Did:** walked at each from eight sides at two distances with Forward held, and at the stuck point turned to seven other headings. Driven through `walk.update`, not a real keyboard.
- **Happened:** one stays on the ladder. In the towers the head meets the floor beside the hatch. From the top, Space usually drops one all the way down.
- **Expected:** up through the hatch and onto the floor.
- **Severity:** blocks. **Status:** confirmed. **Pictures:** `L-outdoor.jpg` (stuck under the floor in lakerathe, lfaydark, misty), `L-towers.jpg`, `L-blackburrow0.jpg`
- **Likely cause (`walk.js`, `_rungs`):** going up adds a push of 9 the way one faces and a pull of 2 x the distance back to the ladder, so the climber settles about 4.5 beside it (measured 3-4.5). The hatch is narrower than that: held 0-3 from the ladder line the climber does pass in lakerathe 0, 1, 5, lfaydark 0, misty 1-4 and rathemtn 0, 1. At the top, one only steps off onto a floor as high as the feet (ladder top + 2), but the tower floors lie 3-10 below the ladder's top, and 4.5 is just inside the 4.6 at which the ladder lets go. So a pull that keeps one near the ladder, and stepping onto a floor somewhat below the feet at the top, would probably cure most. Not tried.
- The other 86 of the 111 ladders take one up (akanon 2 only after turning at the top); your known ones stuck here too, except unrest 1 and cabeast 2, which worked.

## Round 3: retest on 0.1.11 and the named

**Fixed (walked with the game's walking code)**
- QA-002 ice bridge: from Iceclad's ground (-9300, 120, 4500) to eastwastes (3011, 221, 4499) and back, about 4600-5100 units.
- QA-003 Tower of Frozen Shadow: walked in from 260 units away and straight at the door; out works.
- QA-004 Skyshrine pool: walked into the water and got out again toward all six sides tried.
- QA-006 Velketor's ledge: in without hopping on z 6756, 6762, 6768, 6774; out works.
- Butcherblock <-> Dagnor's Cauldron: about 780 units each way, level.
- Lake Rathetear <-> Rathe Mountains: about 2000 units each way (from lakerathe (2050, 175, -2450) to rathemtn (-2809, 186, -3302)).
- Dagnor's Cauldron <-> Unrest still walks both ways after the zones moved.
- Dagnor's Cauldron <-> Kedge Keep: in from the surface and out again to the surface (see QA-012 for how it looks).

**Not fixed:** QA-010, Crushbone's ladders, tried again after the higher-edge change: none can be climbed.

**The named:** all 41 were searched by name through the page's search box, at 1280x720 and at 390x844. Each came up first in the list and the figure was put out and shown. Floor under the figure is within 0.1 except the cases below.

### QA-012: Dagnor's Cauldron: the way to Kedge Keep is dry under the lake, and one sees the world through it
- **Zone / coords:** cauldron, tunnel from about (1045, -334, 1095) to the door at (1013, -334, 1179); water surface at -8.
- **Did:** dived north of the tower, swam in, went on to Kedge, came back out, swam up.
- **Happened:** from about z 1100 inwards there is no water: one walks on the floor. The game's own data says water at every spot tried (z 1050 to 1180). Standing in the tunnel looking out, the sky, the horizon, the lake surface from below and floating trees show where walls and water should be.
- **Expected:** a flooded tunnel and room, closed by rock or water.
- **Severity:** ugly (very visible). **Status:** confirmed.
- **Pictures:** `R2-kedge-walk-out.jpg`, `R2-kedge-mouth.jpg`, `R2-cauldron-air.jpg` (the tower from above)
- The way itself works: the only route found is the narrow tunnel from the north.

### QA-013: Narrow window: the card covers the lower part of every named
- **Zone / coords:** any; window 390x844.
- **Did:** searched all 41.
- **Happened:** the figure is framed in the middle of the whole window, and the card starts at 411-461 px from the top, so the feet, often the whole body of a dragon, are behind it (41 of 41). The floor buttons also cover the upper right. At 1280x720 Trakanon's head is partly behind the card.
- **Expected:** the figure framed in the part of the window that the card leaves free.
- **Severity:** ugly. **Status:** confirmed.
- **Pictures:** `named-n.jpg`, `named/n-*.jpg`, `named/w-trakanon.jpg`

### QA-014: Veeshan's Peak: Silverwing's feet are under the floor
- **Zone / coords:** veeshan, about (258, 440, -319).
- **Happened:** there is a floor 4 units above where the figure stands (the purple floor); the legs end in it and no feet show.
- **Severity:** minor. **Status:** confirmed. **Pictures:** `named/w-silverwing.jpg`
- King Tormax measured 3 units low too, but stands on the slanting slab before the throne and looks right.

### QA-011: Velketor's ledge: the outer edge still throws one up the mountain
- **Zone / coords:** greatdivide, z 6778-6782, x -3000..-3350.
- **Happened:** walking straight along the outer edge one slips off into the slot (y -210) and, walking on, is lifted about 226 up onto the mountain.
- **Severity:** minor. **Status:** confirmed (two lines). **Pictures:** none.

## Round 2: Crushbone (asked for by the building session)

Tested on **0.1.8**. `atlas/js/walk.js` is unchanged in 0.1.10.

**Works**
- Greater Faydark <-> Crushbone: walked both ways, about 525 units, level all the way (from gfaydark (52, 17, -2350) to crushbone (-300, 0, 470) and back).
- The four log bridges, about (-2, 16), (159, -100), (-373, 63) and (-486, 489): crossed both ways down the middle. There is no rail; near the edge one can fall in.

### QA-010: Crushbone: none of the five ladders in the stream can be climbed
- **Zone / coords:** crushbone, ladders at (73, 16), (-170, -296), (-335, 32), (-464, 269), (-575, 372); water at y -12, stream bed -24, banks at 0.
- **Did:** swam at every ladder from four spots, with Forward, Forward + Space and Shift + Space; searched the whole stream for a way up and walked it.
- **Happened:** one gets within 2 units of each ladder and never leaves swimming height (y -16.7). The ladders are only scenery. The one way up found is a long way round: swim to about (-291, -50), walk west through the dry passage under the ground to about (-488, -120), and go up the shore at about (-468, -148). From the water at ladder (73, 16) that is about 750 units, from ladder (-575, 372) about 1200.
- **Expected:** walk into a ladder in the water and climb to the bank, as in the game.
- **Severity:** blocks (one seems stuck in the moat). **Status:** confirmed.
- **Pictures:** `CB-ladders.jpg`, `CB-dry.jpg`, `CB-air.jpg`
- Note: at the mouth of the dry passage the water ends as an upright edge (`CB-water-edge.jpg`). The game's own data calls the passage dry, so this is not counted as a fault.

## Performance with the named in the world (0.1.10)

Measured in headless Chrome at 2560x1440, graphics level "medium" (the default), on the user's laptop. Times are milliseconds per frame, give or take 10 ms on the Intel part. Scripts: `qa/perf.js`, `qa/perf2.js`.

| view | RTX 5070 Ti Laptop | Intel Arc 140T (built in) |
|---|---|---|
| whole world from high up, no named | 5-6 | 45-52 |
| one dragon out of doors, with / without it | 8.3 / 8.3 | 37-39 / 34-38 |
| Temple of Veeshan, 19 put out, 4 moving | 2.4 / 2.1 | 15 / 12 |
| 100 extra figures before the camera (83 moving) | 12 | 55 |
| 300 extra figures before the camera (278 moving) | 13 | 53 |

- The named are cheap. They move only when in view, more than 48 px tall and within 900 units (`LEVELS` in `atlas/named/figures.js`); 41 are placed in the world. Animating 300 takes 1.7 ms of processor time.
- The cost is the world itself, drawn anew every frame also when nothing changes (`setAnimationLoop` in `atlas/js/main.js`). The user's screens run at 60 Hz.
- Suggestions, most useful first: (1) draw at 30 frames a second when the camera has stood still and no key has been pressed for a few seconds, and less when the window is not focused; (2) on the built-in graphics, graphics level "low" about halves the frame time (50-58 ms -> 23-33 ms); (3) let Windows give Chrome the RTX card when plugged in. Nothing needs doing to the named.
- Not measured: named that walk about (they only idle now), a real visible window, battery use.

## Round 1: Velious

Found on 0.1.7. QA-001 to QA-006 were run again on **0.1.8** and are all still there.
**On 0.1.11:** QA-002, QA-003, QA-004 and QA-006 are fixed. QA-001 is known and being repaired (not tested). QA-005, QA-007, QA-008 and QA-009 not checked again.

| id | where | what | severity |
|---|---|---|---|
| QA-002 | Iceclad <-> Eastern Wastes | ice bridge ends over the sea; no way from Iceclad to EW | blocks |
| QA-003 | Iceclad -> Tower of Frozen Shadow | door cannot be reached | blocks |
| QA-001 | Kael <-> Wakening Lands | gate is a closed stone box; only way is over the hills | blocks |
| QA-005 | Plane of Growth -> Wakening | return sign hangs 274 units up | blocks |
| QA-006 | Great Divide -> Velketor | broken ledge; walker is thrown up the mountain | blocks |
| QA-004 | Skyshrine | pool round the Cobalt Scar portal has no way out | blocks |
| QA-007 | Cobalt Scar sea | straight seam across the water | minor |
| QA-008 | Eastern Wastes <-> Great Divide | passage about 6000 units long | minor |
| QA-009 | Kael | dark boxes and open shells on the ground | ugly, suspected |

### QA-002: Iceclad Ocean <-> Eastern Wastes: the ice bridge ends over the sea
- **Zone / coords:** eastwastes, bridge at z 4513 running east from about x 5900; it ends at about eastwastes (7450, 320, 4513) = world (-3650, 360, 31913). Iceclad's shore starts at about world x -2900.
- **Did:** walked from EW towards Iceclad, and from Iceclad (-9300, 115, 4500) towards EW, also with a long search for any way round.
- **Happened:** the bridge stops in mid-air about 750 units short of the Iceclad cliff, about 360 above the sea. From EW one gets to Iceclad only by falling into the sea and coming ashore. From Iceclad there is no way to EW: one swims to the foot of the EW cliff, under the bridge, at eastwastes (5000, -45, 4510). Iceclad's own horned arch stands on the cliff top across the gap, leading nowhere.
- **Expected:** the bridge reaches Iceclad and can be walked both ways.
- **Severity:** blocks. **Status:** confirmed (0.1.7, 0.1.8).
- **Pictures:** `QA-002-bridge-ends-over-sea.jpg`, `QA-002-from-bridge-end.jpg`, `QA-002-air.jpg`

### QA-003: Iceclad Ocean -> Tower of Frozen Shadow cannot be entered on foot
- **Zone / coords:** iceclad, door at (-2861, 117, -1717) = world (3715, 157, 26267).
- **Did:** walked at the door from the snow, from eight sides and on a 25-point fan in front of it.
- **Happened:** from outside the walk stops about 20 units short of the door (the line needs 11). The ground is cut open in front of the door (terrain holes, world x 3696..3776, z 26248..26332) with nothing below in part of it, so it works as an invisible wall. A walker put down there (world (3740, 155, 26292)) falls out of the world. Coming OUT of Frozen Shadow works.
- **Expected:** walk up to the tower door and be zoned in.
- **Severity:** blocks. **Status:** confirmed (0.1.7, 0.1.8).
- **Pictures:** `QA-003-tower-from-outside.jpg`, `QA-003-stopped-before-door.jpg`

### QA-001: Kael Drakkel <-> Wakening Lands: the gate is a closed stone box
- **Zone / coords:** wakening, zone line about (5000, -198, 560); the box spans x 4793..5173, z 521..717.
- **Did:** walked from Kael to the Wakening forest and back, several routes and approaches.
- **Happened:** the zone-line tunnel stands on open ground as a closed, roofed stone box. From the Kael (east) side it is a blank wall. From the forest (west) side one walks through the great wall into the box and ends in a dead end at (5163, -195, 535). The only way between the zones is a long climb over the hills round the south end of the wall (from (4700, -195, 650) south to z 1770, up to y 279): 3900 units to Kael, 4900 back, against about 2500 straight.
- **Expected:** walk through the gate; tunnel buried in the hill or open at its far end.
- **Severity:** blocks (the gate). **Status:** confirmed (0.1.7, 0.1.8).
- **Pictures:** `QA-001-box-from-kael-side.jpg`, `QA-001-box-from-south.jpg`, `QA-001-air.jpg`, `QA-001-dead-end-inside.jpg`, `QA-001-still-in-018.jpg`

### QA-005: Plane of Growth: the way back to Wakening Lands hangs 274 units in the air
- **Zone / coords:** growthplane, return sign (13, 274, -8); one arrives at (13, 0, -8), straight under it.
- **Did:** went in by Wakening's portal, walked back to the spot, listed all floors over and under it.
- **Happened:** there is nothing to stand on above the ground there, so the line can never be reached. One can leave only with the map.
- **Expected:** a return portal one can walk into, or no return sign if the game has none.
- **Severity:** blocks. **Status:** confirmed (0.1.7, 0.1.8); whether the game has a way back at all is not checked.
- **Pictures:** `QA-005-nothing-above.jpg`

### QA-006: Great Divide -> Velketor's Labyrinth: broken ledge before the door
- **Zone / coords:** greatdivide, ledge at y -40, z 6750..6785, x -3150..-3000; door at (-3330, -40, 6774).
- **Did:** walked from the ravine floor up the ramp and along the ledge to the door, on five lines (z 6752..6782).
- **Happened:** on z 6752..6766 one drops through the ledge into the slot below (y -210) and, going on, is thrown about 224 units up onto the mountain above the door. On z 6774..6782 one stops dead at x about -3110. Only hopping along z 6774 gets one in. Walking out from Velketor works.
- **Expected:** an unbroken ledge up to the door.
- **Severity:** blocks. **Status:** confirmed (0.1.7, 0.1.8).
- **Pictures:** `QA-006-ledge-and-door.jpg`, `QA-006-from-above.jpg`

### QA-004: Skyshrine: the pool round the Cobalt Scar portal is a trap
- **Zone / coords:** skyshrine, portal platform about (318, 45, -582); pool x 301..354, z -643..-520, water surface 40.
- **Did:** arrived from Cobalt Scar and walked forward; swam to seven places round the pool and tried to get up with Space and Forward.
- **Happened:** one arrives facing the pool; walking forward drops into the water, and there is no way up (swim height 35, edges 45). Only a running jump (Shift + Space) from the platform clears the water, and one from the floor gets back onto it. Plain walking from the Wakening side drops into the same water.
- **Expected:** a way out of the water, or the platform joined to the floor as in the game.
- **Severity:** blocks (stuck until one leaves with the map). **Status:** confirmed (0.1.7, 0.1.8).
- **Pictures:** `QA-004-pool-and-platform.jpg`, `QA-004-in-the-water.jpg`

### QA-007: Cobalt Scar: a straight seam across the sea
- **Zone / coords:** the bay, seen from the air about world (-35700, 22500).
- **Happened:** a ruler-straight diagonal edge between two shades of water, from the headland to the east shore.
- **Severity:** minor. **Status:** confirmed on 0.1.7.
- **Pictures:** `QA-007-seam-in-sea.jpg`

### QA-008: Eastern Wastes <-> Great Divide: a long passage
- **Zone / coords:** eastwastes (-6675, 188, 1769) <-> greatdivide (4880, 304, 1809).
- **Happened:** works both ways. Walked 5974 units one way and 5724 back (the two zone lines lie 4800 apart and 670 in height). In the game it is one zone line.
- **Severity:** minor. **Status:** confirmed on 0.1.7.

### QA-009: Kael Drakkel: dark boxes and open shells on the ground
- **Zone / coords:** kael, seen from the air about world (-20900, 420, 34600).
- **Happened:** the city's rooms stand as open ice-blue shells on the slope, with dark square boxes sticking out between and south of them.
- **Severity:** ugly. **Status:** suspected (may be how the zone is meant to show from outside).
- **Pictures:** `QA-009-kael-from-air.jpg`

## QA-032: one falls through the world in the entrance of Karnor's Castle (0.1.21) — user report, 2026-12-28

Severity: critical (the only way in).

Where: the passage where the outer hall (Dreadlands) meets Karnor's own floor, karnor local x -284.5 to about -272, z -50.9 to 14, floor y 0.
A slanted slot crosses the whole floor; land and rock show through it. Picture: `qa/pics/qa-032-karnor-entrance.jpg`.

Reproduced by walking east from x -296: at z -14, 0 and 8 the walker drops to y -80; at z -40 and -28 it dips 4 to 6 and climbs out.

Cause: `atlas/tools/eq/castle.mjs`, `karnor()`: `if (x1 <= -272) return null;` throws away every face that ends before x -272, also
those that reach well past the hall's end at -284.5 (the clip on the next line is made for them). Lost there: `kurfloor3` floor faces,
`kurwal3a` walls at x -280 and at z -56 and z 14 (the slit in the left corner).

Fix, floor part (tested with `node qa/karnor-floor-test.mjs` on the client mesh: 988 of 2079 points without floor -> 0):

    if (x1 <= -272 && !(n[1] > .9 && y1 < 1 && x1 > -284.5)) return null;

Walls (not tested): let faces with `Math.abs(n[2]) > .9` and `kurwal3a` at x -280 through in the same way, then check the left
corner by picture, rebuild the karnor tile and walk in and out across the whole width of the passage.

## Round 11: performance (live site, 0.1.21 and 0.1.22, 2026-12-28)

Measured with `qa/perf-visit.mjs`, `qa/perf-phone.mjs`, `qa/perf-idle.mjs`: headless Chrome, empty cache, Intel Arc integrated
graphics, Core Ultra 9. Phone = emulated coarse pointer on the same computer: its memory and data are a guide, not a real phone.

### Data over the net

| | desktop 1920x1080 | phone |
|---|---|---|
| first load | 14.4 MB, 73 files | 14.5 MB, 74 files |
| of which textures | 9.9 MB | 9.9 MB |
| fly to Qeynos | +26 MB | +26 MB |
| walk the Commonlands | +21 MB | |
| visit of about ten zones, total | about 150 MB | |

Land tiles and buildings are already gzip inside; the named models would shrink to half (49%) but are sent as they are.
Ready after 4.1 s on a fast line. A second visit fetched 0 MB but took 11.7 s: not explained, to be measured again.

### Memory (all Chrome processes together)

| | desktop | phone |
|---|---|---|
| first view | 1.8 GB | 1.3 GB |
| in a city | 2.7 GB | 2.2 GB |
| after a long visit | 3.7 GB | 2.4 GB |

The page's script heap is only 35-57 MB; the rest is pictures and models, on the graphics side.
Largest items found in the code: building textures (116 layers of 512x512, held twice while loading), ground and relief textures,
tree impostor pictures (two of 5120x3840 on desktop), shadow maps. Geometry grows from 10 to 222 MB (phone 64 MB) as one travels.
Risk, not tested on a device: an older iPhone may reload the tab at these sizes.

### QA-033: a window without focus lowers its own graphics and saves it

Severity: medium. `atlas/js/main.js`: `awake()` draws every 46 ms or more when idle and unfocused; line 101 lowers quality when the
frame time `ft` exceeds 48 ms. In the test (`document.hasFocus` faked to false) Medium fell to Low within 45 s and to Very low
within 75 s, and `norrath-gfx` kept 0 for the next visit. With focus it stayed at Medium.
Fix: leave frames held back by the idle throttle out of `ft`, or skip the quality check while resting.

### Ideas, largest gain for least harm to the look

1. Fix QA-033.
2. Half-size texture files for phones and low quality: they now fetch 1024/512 pictures and shrink them. Saves an estimated 6-7 MB
   of the 14.5 MB first load.
3. Fetch the building textures (about 3.5 MB) after the first picture.
4. On phones let go of far zones and tiles sooner; make the impostor pictures smaller.
5. Check whether a flight fetches the land along the whole way (246 tiles to Qeynos on the phone); if so, fetch the goal only.

### Stutter on slow computers: not measured yet

The building and models sessions were running, so frame times would be wrong. To do on a quiet computer: long pauses while
flying and walking, processor slowed 4x and 6x, frame cost at each quality level, the second-visit time.

## Round 12: retest on 0.1.22 (asked for by the building session, 2026-12-28)

**QA-032 (Karnor's entrance) is not fixed in 0.1.22**: the line in `castle.mjs` is unchanged.

### Passed
- East Karana to Highpass Hold: walked from EK local (7700, 3079) to Highpass z -559 and back; a gorge the whole way.
- Caves: nine places each in Oggok, Grobb and Rivervale reached on foot (some by way of a nearer place; the upper weapons shop
  in Rivervale, (178, 38, 53), only by the route planner).
- Low flight in Rivervale: never got under a floor (450 checks).
- Spawns button (P): opens, labels come up, every one of the 1318 lies inside its zone's map. Not tried on a phone.

### QA-034: in Oggok a low flight ends under the city
Severity: looks broken. Free flight (F), pressed down with Q from the streets; 4 of 567 checks ended with nothing below and a
floor just above. Local (58, 9, -355): the underside of a floor with sky under it, `pics/qa-034-oggok-under.jpg`.
Others: (6, -27, -87), (212, 4, -542) (inside rock), (385, 4, -241). Script: `qa/flylow.js`.

### QA-035: spawn labels hang in the air where the land is below height 0
Severity: the labels cannot be seen when one is near. `atlas/js/labels.js`, `update()`: `const h = Math.max(0, this.height(it.x, it.z))`
puts the label at height 10 although the ground is far below. 130 of 782 spawns in the open: The Wakening Land 60 (ground down
to -475), Kael 30 (-366), Dagnor's Cauldron 13 (-796), Estate of Unrest 8 (-367), and a few in nine more zones.
Seen: "Yew Leaf" in The Wakening Land does not show from 300 above its spot (ground -246). Clamp only over sea.

### QA-036 (cosmetic): the gorge's walls
A saw-toothed strip of grass sticks out of the cliff at Highpass local (-372, 1, -857); grey rock cuts through the tan rock in
slanting stripes at the East Karana end.

### To check against the wiki (two sources disagree, neither verified)
21 of 511 names that are both a spawn and an atlas named lie more than 150 apart. Largest: Glati (6740, Western Wastes),
Honvar (2606, Western Wastes), Narandi the Wretched (2515, Great Divide), sebilite guardian (1404, Sebilis),
Myga (1273, Western Wastes). List: `python qa/spawns_check.py`.

## Standing in front of a named, the camera jumps or flies off (0.1.24) — user report, 2026-12-28, phone and computer

Reproduced with real touch and mouse events: `node qa/taps.mjs id,id` (`DESK=1` for the mouse, `CURE=1` with the trial cure
`qa/cure.js` laid over the page).

### QA-037: the first touch or click lifts the camera out of the room
`atlas/js/camera.js`, `_orbit()`: `c.position.y = Math.max(c.position.y, Math.min(this.base(...) + 1.5, T.y + D))` keeps the camera
above the land, also when the named stands below it (under a roof, in a cave). `apply()` does not do this within D 60, so the
view is right until it is touched. Lord Gorelik and the Lich of Miragul: 18-22 up, through the ceiling. 232 of 808 named stand
more than 6 below the land, so many of them can be hit.
Cure: where the figure is below the land (`C.y < this.base(C.x, C.z) - 2`), only keep `c.position.y >= C.y + .8`, as with `bounds`.

### QA-038: two quick taps or clicks send the camera far away
`atlas/js/main.js`, the `dblclick` handler flies to `rig.pick()` also while one stands in front of someone (`rig.hold`). Level
view indoors gives a far hit or a wrong one: moved 99 to 524 on the phone, up to 18301 with the mouse, and the named is let go.
Cure: ignore `dblclick` while `rig.hold` is set.

With both cures laid over the page: no jump on tap, drag or double tap at 8 named on the phone and 5 with the mouse.

## Round 13 (0.1.24): zone joins and clicking a named

- Side-by-side straight walks across all 72 surface-to-surface joins (`node qa/q.mjs -f slots.js @first @count`): falls only at
  cabeast-cabwest, local (-289,1,78) and (-286,0,61). That is the moat beside a narrow bridge, not a fault. The detector has not
  been tried against a known slot.
- A click or tap opens a named's facts when the figure is seen and not through walls (`node qa/clicks.mjs`, `DESK=1` for the
  mouse; `node qa/upper.mjs`): no fault found. Flagged cases were a dark robe on a dark wall (Najena), a click on the edge of a
  parapet (Emperor Crush; 8 px higher opens) and a tap on another named's label (skeletal caretaker). On foot: not tested.

## Round 14 (0.1.25): camera retest

- QA-037 and QA-038 pass: no jump on tap, drag or double tap at 10 named on the phone and 5 with the mouse.
- Touch, drag or pinch while the camera is still flying there: no fault (4 named).

### QA-039: pinching right out from a named indoors throws the camera to the surface (phone and wheel)
`atlas/js/camera.js`, `zoom()`: past `a.out` it calls `release()` and the same gesture goes on as a map zoom. One pinch
(fingers 300 -> 60 px): Lord Gorelik 23 -> 264 away (262 up), Lich of Miragul 22 -> 585 (582 up), Venril Sathir 35 -> 306.
Cure tried over the page (`qa/cure-pinch.js`, `CURE2=1 node qa/pinchout.mjs`): under a roof or under the land, stop at the
room's distance and keep the named. In the open air release as now.
Note for testing: after a hard pinch the headless Chrome takes no more touch events; restart it between runs.

Other news in 0.1.25, phone: the zone name button opens and closes the zone card, nothing outside the screen (4 zones);
"Also here" flies to the other one; Cekenar, Lendiniara and Hangnail are seen free of walls. Low flight pressed down:
Grobb 0 of 600, Rivervale 0 of 450, Oggok 1 of 589 (0.6 under a floor at local 7,-27,-87; marginal, not looked at further).

## Round 15 (live 0.1.27)

QA-037, QA-038 and QA-039 pass on the live site: tap, drag and double tap (phone and mouse) and hard pinch out (phone) at named
indoors. In the open air a hard pinch still releases to the map (Harla Dar), as intended.
`SITE=https://anderbergpeter.github.io/eq-atlas/atlas/` aims `qa/taps.mjs` at the live site.

## Round 16 (live 0.1.27): the note, closing the card, dungeons of their own

QA-039 confirmed: Venril Sathir and Wuoshi stay, closing the card then lets go, Gorenaire releases, Temple of Veeshan shows
the whole dungeon after two hard pinches.

### QA-040: at Cekenar the first tap moves the camera 77 closer (phone)
Arrives at 168, one tap (`qa/onetap.mjs`) and it goes to 92, then 62, and the dragon is cut off by the screen. `_orbit()`
holds the distance to the ring's `clear(yaw)`, which is shorter than the arrival distance of the (turned) view.
10 other big ones indoors did not move. Cure idea: count the arrival yaw as clear up to the arrived distance.

### QA-041: the note "Close the card to zoom out to the map" is never seen on a phone
`atlas/css/atlas.css`, `@media (max-width: 820px), (max-height: 480px)`: `#note { display: none; }`. The element gets the
text but has no size (`qa/note.mjs`).

## Round 17 (live 0.1.28)

QA-040 passes: one tap moves 0 at Cekenar and 7 other named indoors. QA-041 passes: the note shows on a phone.

## Round 18: stalls on slow computers (live 0.1.30)

`node qa/stutter.mjs <url> <rate> [phone]`, `qa/levels.mjs`, `qa/prof.mjs`, `qa/walkcure.mjs`. Headless Chrome, Intel Arc
integrated graphics, empty cache; a slow processor is faked with Chrome's throttling (main thread only). Freeze = over 100 ms.

| | normal | 4x slower | 6x slower | phone size, 4x |
|---|---|---|---|---|
| ready after | 3.8 s | 8.3 s | 10.6 s | 4.6 s |
| turning, whole world | 60 fps | 60 | 55 | 60 |
| flying to Qeynos (longest) | 816 ms | 784 ms, 11 freezes | 1168 ms, 21 | 784 ms, 5 |
| walking the Commonlands | 55 fps, 0 freezes | 31 fps, 37 | 37 fps, 0 (level fell to Very low) | 27 fps, 39 |
| flying to Kael (longest) | 83 ms | 634 ms | 1134 ms | 667 ms |

Frame rate while turning, normal processor, levels Very low to Ultra: whole world 60/60/60/60/37, Qeynos 60/60/42/47/28,
Kael 58/52/27/27/19. Second visit ready in 2.2 and 1.6 s (the 11.7 s of round 11 did not come back).

### QA-042: walking stalls on a slow computer (desktop and phone)
The grass at the feet is rebuilt in one go every 10 units (`plants.js`, `update()`); 4x slower this freezes for 130-230 ms
again and again. A profile gives 28% of all time to `Hollow.level()` (`hollow.js`), which the grass calls for every blade and
which goes through all 254 entries although one of them has a `level`.
Cure tried over the page (`qa/walkcure.mjs`), 4x slower: 30 fps and 29-31 freezes -> 50-56 fps and none.
    const L = this.l.filter(g => g.level).map(g => g.level);   // once
    level(x, z) { for (const g of L) if (x > g[0] && x < g[2] && z > g[1] && z < g[3]) return g[4]; return -1e9; }

Levels and second visit measured again (another test ran during the first try): the same within a few frames; whole world at
High 53-60 and Ultra 33-37; second visit 1.6 to 4.2 s. A second run of the phone column landed on 0.1.31, published meanwhile:
walking 33 fps, no freeze, longest 67 ms (0.1.30: 27 fps, 39 freezes, 216 ms), so QA-042 looks cured at phone size. Not yet
checked at computer size.

## Round 19 (0.1.31 and 0.1.32): phone faults, giants, moved named

Fixed, retested: QA-026 (0 of 558 item windows stick out at 320, 390 and 844x390), QA-027, QA-028, QA-030 (jump rises, two
fingers tilt, help lists touch), QA-033 (90 s without focus stays Medium, nothing saved), QA-042 (computer, 4x slower: 55-56 fps,
no freeze; an earlier run with another test browser up gave 29 fps and one 834 ms freeze). QA-029 rest: see the log.
0.1.29: giants 22-24 ft, Eldak 29.8, camera fine at Eldak; no visible difference from 0.1.28 at High with halved textures.
0.1.30: the 25 moved named all show and stand on a phone; Glati, Narandi, Gullerback, Kindle, Broon match the wiki's loc.
0.1.31: `autocorrect="off" autocapitalize="off"` present. 0.1.32: version list with date and time, scrolls on a phone.

### QA-043: Warden Bruke is hidden behind a wall on a phone (new in 0.1.29)
`qa/one.mjs warden-bruke`: 0.1.28 h 15.7, camera 50 away, the whole giant seen; now h 24, camera 77 away (-10656, 55, 27101),
outside the ruin wall, only wall seen. Computer (45 away) is fine. The other 54 giants show. Picture `pics/phone/n31-warden-bruke.jpg`.

### QA-044: at 320 px wide the More button is half off the screen
Footer 8..312, More 295..344 (`qa/bar.mjs`, `qa/overlap.mjs`). 390 and 844x390 fit.

### QA-045: at Cekenar the first drag pulls the camera in (phone)
Arrives 168 away, whole dragon seen; one sideways drag: 77 away, head and wings cut (`qa/cek.mjs`). A tap moves 0 (QA-040).
The ring's clear(yaw) (63-91) is shorter than the arrival distance. 4 other named: drag keeps the distance.

Seen, not filed: at Slyder the Ancient on a phone the snake's head is above the screen's top, behind the title.

About list (live 0.1.32): 32 of 32 entries have date and time, shifted right in Stockholm, New York and Tokyo, nothing outside.

### QA-046: a red ledge cuts across Emperor Ganak (live 0.1.32)
`qa/ganak.mjs`, loc -3333, 2648: a red band lies over the chest from the arrival view, phone and computer (seen first by the
building session). Picture `pics/phone/ganak-phone.jpg`.

## Round 20 (live 0.1.33)

32 placed see-through named (the 33rd, Jairnel Marfury, has no loc and is not on the map): whole and even on arrival and during
a finger drag (`qa/ghost.mjs`), phone and computer. 0.1.33 is paler than 0.1.32, as intended. The iPhone blinking cannot be
reproduced here. Cyclopes yellow, hill and forest giants natural, fire giants and Cazel unchanged; 8 solid named look as in 0.1.32.
Camera at Nagafen, Tormax, Chottal, Torklar: tap and drag keep the distance. No page errors. No land or route data changed.

### QA-047: the first drag at Neh`Ashiir hides the figure (phone; 0.1.32 and 0.1.33)
`SITE= qa/jai.mjs neh-ashiir x`: arrives 22 away, one sideways drag: 12 away, only a dark block and the wall. Same family as
QA-045. Pictures `pics/neh3sheet.jpg`.

## Round 21 (0.1.34 to 0.1.36)

The three new walled passages walk both ways (heights 65-74, 7-11 and 10-54; floor 56-160 wide). Six moved zones: 20 entrance walks
pass apart from ecommons-nektulos and nektulos-lavastorm, where `qa/entr.mjs` stops 13 and 7 units short of the goal (height 28
and 19 off): not yet looked at. soldunga-lavastorm has 1 trap spot, as before the move. Nektulos and Lavastorm from above: lava
pools, river and outdoor named where they were (`qa/moved6.mjs`; ground heights differ at the edges, where the land was rebuilt).

### QA-048: the walls of the passages can be climbed (0.1.34; partly fixed in 0.1.36)
0.1.34: holding forward is enough (East Commons, 188 up in 200 frames; the terrain had no slope stop). 0.1.36 stops walking on the
ravine triangles steeper than about 57 degrees. Still (`qa/wallbreak.mjs`, starts 120 or more from the mouths, more than 30 up):

| passage | walking | jumping |
|---|---|---|
| ecommons-nektulos | 0/60 | 37/60 |
| butcher-cauldron (short, all near a mouth) | 2/16 | 14/16 |
| butcher-gfaydark | 79/96 | 80/96 |
| kithicor-commons (short, all near a mouth) | 1/12 | 8/12 |
| innothule-sro (partly grass hillsides) | 19/60 | 33/60 |
| feerrott-innothule | 2/20 | 4/20 |
| nektulos-lavastorm | 4/40 | 22/40 |
| gfaydark-lfaydark | 2/16 | 4/16 |
| lfaydark-steamfont | 5/36 | 18/36 |

Points: (-18068,73,-22554) yaw 0 jumping 200 up; (15683,31,-21272) yaw 0.32 walking 129; (20054,51,-20365) yaw 1.57 walking 134;
(-15240,-9,-278) yaw -0.32 walking 72. All nine walk through both ways; 245 drops from above: 243 came down, 2 stayed up but free.
The butcher-gfaydark middle stretch is hills made by `passes.mjs`, which the new stop does not reach.

Retests (simulated phone): QA-043 fixed, QA-044 fixed (320 px: all 15 buttons on screen), QA-045 fixed (92 to 92), QA-046 fixed
(phone and computer), QA-047 fixed (22 to 22). Vraptin and Gafala keep 138. Warden Bruke is still drawn in 77 to 55 (open air,
said to be intended); his head then lies behind the top buttons.

### 0.1.37: QA-048 retest
`qa/wallbreak.mjs` (log `qa/wallbreak-0137.log`): no climbing in ecommons-nektulos, butcher-cauldron, butcher-gfaydark,
kithicor-commons (mouth 1), nektulos-lavastorm, gfaydark-lfaydark. Left, all grass banks: innothule-sro 15 walking and 14 jumping of
30 starts (up to 73), feerrott-innothule 1 askew of 10 (39-51), lfaydark-steamfont 2 walking 1 jumping of 18 (57 at
(20936,62,-19332) yaw 3.14). All nine walk both ways (at the Faydark end of butcher-gfaydark the test tool stops by a wall piece; the
walker moves freely from there). `qa/pits.mjs`: with walk.js sheer, every 3-unit cell of the nine boxes can still reach the box edge.
245 drops: none held fast.

### 0.1.38: entrances of the moved zones
24 directed walks (`qa/entr-0138.jsonl`). 19 pass. innothule-feerrott, feerrott-oggok, oggok-feerrott, rathemtn-feerrott and
sro-innothule stopped short (planner goal or start on another level or across a wall). Checked: Feerrott to Oggok walks from 16
units inside (the tool's start lay on the floor's edge and put the walker on the land above); rathemtn-feerrott walks the reversed
route; innothule-feerrott walks both ways from 500 units deep (`qa/passage.mjs`); innothule-sro and feerrott-innothule canyon floors
walk both ways (`qa/wallbreak.mjs`). No fault filed.

## Round 22 (0.1.36 to 0.1.40): all named with a roof, deserts

`qa/sweep2.mjs` (`qa/sweep-0136.jsonl`): 548 named on a phone, one short drag and one long drag back, distance before and after.
All figures loaded. No distance changed at the short drag. After the long drag 10 came closer (0.1.36-0.1.39).

### QA-049: the camera moved in after a long drag (fixed in 0.1.40)
Derakor 71>28, Retlon 32>18, orc warlord 22>8, Kyenka 71>42, Tuuak 71>50, Gleed 77>52, Felia 49>36, Brahhm 34>18, Bouncer Fug
31>15, Forpar Fizfla 22>14. On 0.1.40 (`qa/vis.mjs`) none of them comes closer.

### QA-050: after a long drag the camera moves out and the figure is hidden (0.1.40)
`IDS=bouncer-fug,brahhm qa/vis.mjs`: Bouncer Fug 31>40, only a beam or trunk and grass are seen; Brahhm 35>49, the lower half is
behind a slope. Pictures `pics/v3-sheet.jpg`. An automatic measure of "does the figure show" did not work (no redraw in time,
materials cannot be repainted); judged by eye only.

### Deserts, 0.1.39/0.1.40 (`qa/desert.mjs`, `qa/water.mjs`, `qa/coast.mjs`)
Water: the sea along the east side and the Oasis pool (surface -36, bed -211), none found elsewhere in South Ro; the walker was
moved 600-770 units away from, or swam in, each of 15 deepest hollows. 6 named there, none off the ground. Beach seen at three
spots and from above: no strips or steps. East Commons to North Ro through the tunnel: there and back (5293 and 5255 units).

## Round 23 (0.1.40 to 0.1.42): every named on arrival, QA-050, Cabilis square

`qa/arr.mjs`: 548 arrival pictures on a phone, live (`pics/arr/`, sheets made by `qa/sheets.ps1` in `pics/arrs/`), all looked at.
Doubtful ones taken again on 0.1.42 with and without the card (`qa/arr2.mjs`, `pics/arr2-sheet.jpg`).

### QA-051: Hand of the Maestro, camera inside the figure
Arrival: plain dark red, with or without the card (D 9-11, figure height 6.2). After a long drag a huge pink shape and the
Maestro of Rancor behind it are seen.
### QA-052: Marl Kastane under the ground
`qa/under.mjs`: feet at y 30.1, ground there 35.2 (31.8 to 38.7 within 3 units). Kerra Isle, loc 565, 63.
### QA-053: Omat Vastsea's head in the ceiling
Timorous Deep, loc -11600, -2226: figure 6.6 tall, the head is above the ceiling of the room.

Retlon Brenclog and Felodius Sworddancer showed no figure in the first run (site changing under the run) and were fine on 0.1.42.
QA-050: `qa/vis.mjs` with eleven IDs (`qa/vis-0142.jsonl`), no distance changes after the long drag, figures seen.

### West Cabilis to Warsliks Woods (0.1.42)
`PAIRS="cabwest:warslikswood,warslikswood:cabwest" qa/entr.mjs` (1959 and 1698 units, no falls, no traps), then the same tracks on
a phone with the touch stick (`qa/phonewalk.mjs`): through both ways, land never above the walker. At loc -2326, -983 a loose aim
runs into a corner of the wall (`qa/stop209.mjs`); with a tight aim it passes. Not logged as a fault.

