# EQ Atlas test log

Kept by the QA explorer session. Only what has actually been tested is written here.

- **computer**: Chrome without a window (headless) on a Windows laptop, mouse and keyboard simulated. Most walking tests drive the
  page's own walking code, not a keyboard.
- **simulated phone**: the same browser with a phone's screen size and touch. **No test has been made on a real phone**, and none
  in a visible browser window by hand.
- Times are local, approximate (when the result was written down, or the testing span). "local copy" means the same code served
  on the test machine, "live" the published site.

## Tests

| Version | Date and time | What was tested | Device | Result |
|---|---|---|---|---|
| 0.1.7 | 12-27 about 20:15 | Velious: passages between zones | computer, local copy | QA-001 to QA-009 found |
| 0.1.8 | 12-27 about 20:50 to 21:55 | QA-001 to QA-006 again; Crushbone | computer, local copy | QA-001 to QA-006 still there; QA-010 found |
| 0.1.10 | 12-27 about 21:20 | Frame times with the monsters in the world | computer, local copy | Monsters are cheap; the cost is the world drawn every frame |
| 0.1.11 | 12-27 about 21:25 to 22:20 | Retest of passages; 41 named searched in a wide and a narrow window | computer, local copy | QA-002, 003, 004, 006 fixed; QA-011 to QA-014 found |
| 0.1.13 | 12-27 about 22:00 to 22:30 | Retest; every ladder | computer, local copy | QA-001, 004, 010 fixed; QA-012 still there; QA-015 found |
| 0.1.14 | 12-27 about 22:20 to 22:35 | Places in Kael Drakkel one cannot leave | computer, local copy | QA-016 found |
| 0.1.15 | 12-27 about 22:35 to 12-28 00:10 | Highpass Hold; zone lines, placement, boss colours | computer, local copy | QA-017 to QA-021 found |
| 0.1.16 | 12-28 about 00:10 to 01:35 | All 246 entrance signs walked; Kael traps again | computer, local copy | QA-022, QA-023 found; some Kael traps left |
| 0.1.17 | 12-28 about 01:35 | Retest of traps and boss colours | computer, local copy | One can get out of the traps; most colours changed, Lady Vox not |
| 0.1.18 | 12-28 about 02:50 to 03:50 | Eleven rebuilt passages both ways; level views at the zone lines | computer, local copy | Passages pass; QA-021 fixed; QA-024, QA-025 found; two joins of QA-018 not moved |
| 0.1.21 | 12-28 about 08:45 to 08:55 | The whole interface on phone sizes | simulated phone, local copy | QA-026 to QA-031 found |
| 0.1.21 | 12-28 about 09:35 | Karnor's Castle entrance | computer, local copy | QA-032 found |
| 0.1.21, 0.1.22 | 12-28 about 09:45 | Data over the net, memory, idle behaviour | computer and simulated phone, live | QA-033 found; stutter not measured |
| 0.1.22 | 12-28 about 10:05 | Highpass ravine, cave cities, low flight, spawn layer | computer, local copy | QA-024 fixed (Oggok, Grobb, Rivervale); QA-034 to QA-036 found |
| 0.1.24 | 12-28 about 10:05 to 10:45 | Karnor entrance again; camera at a named; 72 zone joins; clicking a named | computer and simulated phone, local copy | QA-032 fixed (32 of 32 walks); QA-037, QA-038 found; no fault in joins or clicking |
| 0.1.25 | 12-28 about 11:00 to 11:15 | Camera at a named; zone name button, "Also here", views past walls, low flight | computer and simulated phone, local copy | QA-037, QA-038 fixed; QA-039 found; one marginal spot of QA-034 left |
| 0.1.27 | 12-28 about 11:20 to 11:30 | Camera at a named: tap, drag, double tap, pinch, mouse wheel | computer and simulated phone, live | QA-037 to QA-039 fixed; QA-040, QA-041 found |
| 0.1.28 | 12-28 about 11:35 | QA-040 and QA-041 again | simulated phone, live | Both fixed |
| 0.1.30 | 12-28 about 12:46 | Stalls: flights and walking at normal, 4 and 6 times slower processor; phone size at 4 times; frame rate per graphics level; second visit | computer and simulated phone, live | QA-042 found (walking freezes on slow processors); short freezes while new zones load; no slow second visit |
| 0.1.31 (phone interface), 0.1.32 (giants, named, idle, walking) | 12-28 about 12:55 to 13:37 | Phone interface, button row, jump, tilt, help; all 55 giants and the 25 moved named pictured; 5 of the moved compared with the P99 wiki; standing idle; walking at 4 times slower processor | simulated phone and computer, local copy and live | QA-026, 027, 028, 030, 033, 042 fixed; QA-043, 044, 045 found; the 25 named are visible and the 5 compared match the wiki; search box has auto-correction off (not tried on a real iPhone) |
| 0.1.32 | 12-28 about 13:37 | Version list under About (scrolls, shows date and time); camera at 5 named; 22 zone entrance walks | simulated phone and computer, local copy | Pass, apart from the two known Overthere and Frontier Mountains walks (QA-023) and one walk the test tool could not finish (Dreadlands to Firiona Vie) |
| 0.1.32 | 12-28 about 13:40 | Version list under About in three time zones; Emperor Ganak from three sides | computer and simulated phone, live | All 32 versions dated in the reader's own time zone, nothing outside the box; QA-046 found |
| 0.1.33 | 12-28 about 14:00 | All see-through named that are placed, while the camera moves; cyclopes, hill, forest, fire and sand giants and other solid figures side by side with 0.1.32; camera at 4 named | simulated phone and computer, live | See-through figures whole and even, colours as announced, solid figures unchanged. The blinking seen on a real iPhone cannot be reproduced here, so it is not confirmed fixed. QA-047 found (older) |
| 0.1.34 | 12-28 about 14:15 to 14:35 | The three new walled passages walked both ways; 20 entrance walks of the six moved zones; Nektulos and Lavastorm compared from above with 0.1.33; narrow phone button row; camera at 5 named | computer and simulated phone, local copy | The passages walk both ways. Entrances of the moved zones pass, apart from two walks that stopped a few units short of the goal (test tool, not confirmed as faults); lava pools, river and the 3 outdoor named unmoved. QA-044 fixed; QA-048 found |
| 0.1.36 | 12-28 about 14:35 to 14:45 | Walls of the nine walled passages: walked through both ways, walked and jumped into both walls, 245 drops from above onto walls and brims | computer, local copy | All nine can be walked through and nobody was held fast; the walls can still be climbed (QA-048) |
| 0.1.36 | 12-28 about 14:45 | Camera at 7 named: arrival and one drag; Emperor Ganak | simulated phone, live; Ganak also on a computer | QA-043, 045, 046, 047 fixed. Warden Bruke, in the open, is still drawn in from 77 to 55 at the first drag, so that his head lies behind the top buttons |
| 0.1.37 | 12-28 about 15:10 to 15:20 | The nine walled passages again: walked both ways, walked and jumped into both walls, 245 drops from above; search for pits one cannot walk out of inside the nine walled areas (computed from the land with the walker's own rule) | computer, local copy | QA-048 fixed for the rock walls; grass banks gentler than about 50 degrees can still be walked up in 3 passages (Innothule to South Ro, Feerrott to Innothule, Lesser Faydark to Steamfont). Nobody held fast, no pit found |
| 0.1.38 | 12-28 about 15:30 to 16:10 | Entrance walks between North Ro, Oasis, South Ro, Innothule, Feerrott, Grobb, Oggok, Cazic-Thule, Guk and their neighbours (24 directions, with Guk's entrances and Feerrott to Rathe Mountains) | computer, local copy | No fault: where the test tool's own route stopped short, walking the passage floor or the route that worked before went through |
| 0.1.36 to 0.1.40 | 12-28 about 14:50 to 16:30, with pauses | All 548 named with a roof over them: flown to on a phone, a short and a long drag, camera distance recorded | simulated phone, live (the site changed version during the run) | All figures loaded; 10 were drawn closer after the long drag (QA-049) |
| 0.1.40 | 12-28 about 16:30 | Those 10 and 8 more named again: camera distance after a long drag, pictures | simulated phone, live | QA-049 fixed; QA-050 found |
| 0.1.39, 0.1.40 | 12-28 about 16:40 | North Ro, Oasis and South Ro: water, 15 deep hollows on foot, named on the sand, beach from above; East Commons tunnel to North Ro walked both ways | computer, local copy | No fault found: water only as the sea along the coast and the pool of the oasis; one gets out of or swims in every hollow tried; the tunnel walks both ways |
| 0.1.40 to 0.1.42 | 12-28 about 16:40 to 17:10 | All 548 named with a roof over them: the picture on arrival, looked at one by one; the doubtful ones taken again | simulated phone, live (the site changed version during the run) | Three figures not properly shown (QA-051, QA-052, QA-053); two blank pictures did not come again on 0.1.42 |
| 0.1.42 | 12-28 about 17:20 | QA-050 again: long drag round Bouncer Fug, Brahhm and the other nine from QA-049 and the list above | simulated phone, live | QA-050 fixed |
| 0.1.42 | 12-28 about 17:21 | West Cabilis to Warsliks Woods over the square before the city wall, both ways | computer (walk tool), local copy; simulated phone with the touch stick | Gets through both ways, never under the ground; QA-054 fixed. One sharp corner by the wall needs steering round |
| 0.1.43 | 12-28 about 17:20 to 17:55 | The winding tunnel between the Burning Wood and the Frontier Mountains: walked by path finding and along its middle line | computer (walk tool), local copy | The walker is thrown up onto the mountain near the Frontier end (QA-056) |
| 0.1.43 | 12-28 about 18:00 to 18:30 | The way to the Plane of Fear portal in the Feerrott, from both sides, with pictures; hidden walls there and in Guk walked with and without the rule that holds ravine walls. Earlier entrance walks had left out every portal, so this way had never been walked | computer (walk tool), local copy | Walk-through walls hold the walker (QA-057) |
| 0.1.43 | 12-28 about 18:30 to 19:00 | Every portal: walked at from up to eight sides; one hidden wall in each of 45 zones, from both sides, with and without the ravine rule | computer (walk tool), local copy | QA-057 to QA-061. Freeport to the Plane of Sky is left out by the code and was not expected to work |
| 0.1.45 | 12-28 about 19:00 | The whole way to the Plane of Fear on foot, from the Feerrott to the portal and out again | computer (walk tool), live | Gets through both ways, without going over the hill |
| 0.1.45 | 12-28 about 19:10 to 19:25 | One hidden wall in each of 45 zones again, from both sides | computer (walk tool), local copy | 39 let one through, none holds by the ravine rule (QA-057 fixed); in 6 zones the test could not decide either way |
| 0.1.51 | 12-28 about 19:30 | What the figures cost the graphics card: Lord Nagafen and Derakor the Vindicator, with and without the figure | computer (headless, the weaker graphics card), local copy | The figure is a small part: about 0.2 to 4 ms of each picture; the surroundings and the sharpness cost far more |
| 0.1.51 | 12-28 about 19:40 | Walk mode at full speed on the new graphics step Lowest against Very low, 20 s in three places, twice | computer (headless, the weaker graphics card), live | Lowest 60 pictures a second in all three in the calm round, Very low 47 to 60; the first round was disturbed and is not counted |
| 0.1.53 | 12-28 about 19:50 | The sharp picture before a named (Lord Nagafen, Derakor the Vindicator, Gorenaire) on the three lowest steps: coming, going at a drag, and while walking | computer (headless, the weaker graphics card), local copy | Sharp about half a second after the camera rests, low again at the first movement, never sharp while walking. In Kael it goes only part of the way, with a short stall of 0.1 to 0.5 s at the change |
| 0.1.54 | 12-28 about 20:00 | The four repaired portals, walked at from eight sides | computer (walk tool), live | All can be walked into; one side of the Plane of Hate portal still stops short (QA-058, QA-059, QA-060 fixed) |
| 0.1.54 | 12-28 about 20:05 | The sharp picture before a named: small nudges of the view, and named standing behind a wall | computer (headless), local copy | Each nudge followed by a pause turns the sharpness off and on again; named behind a wall turn the picture sharp too (QA-063) |
| 0.1.54 | 12-28 about 20:05 | The tunnel between the Burning Wood and the Frontier Mountains along its middle line, both ways; the four Cabilis gates through their passages; from the arrival in the Plane of Hate back to the portal | computer (walk tool), local copy | No leap and all gates pass (QA-055, QA-056 fixed). The test follower catches at some bends of the tunnel, path search passes them |
| 0.1.55 | 12-28 about 20:10 | The figures of QA-051 to QA-053 and Rumbleroot on arrival | simulated phone, live | All seen properly and standing on their floor |
| 0.1.55 | 12-28 about 20:10 | A link to a place and view, the same link through the old address, and what the feedback button opens (nothing sent) | computer (headless), live | Both links open the same view; the report page is filled in with place, view and graphics step. Share preview: QA-065 |
| 0.1.55 | 12-28 about 20:20 | 53 outdoor entrances on the graphics step Lowest, 24 of them beside Very low | computer (headless), local copy | No opening covered by the coarser land. Without shadows the walls in narrow passages stand in full sun |
| 0.1.55 | 12-28 about 20:55 | The search for what monsters drop: three words on a wide and a narrow window, and 80 of the spots in open zones | computer and simulated phone, local copy | The lists fit. Nine doubtful spots looked at: marks on roofs over indoor rooms, on a dock or in water. No fault |
| 0.1.56 | 12-28 about 20:45 | Short walks from where named stand in Kael, Mistmoore and Lower Guk, eight ways each, before and after the update | computer (walk tool), local copy | Same as on 0.1.55; the small differences are as large between two runs of one version. The lighter drawing of Kael was not measured |
| 0.1.57 | 12-28 about 20:40 | Huts in Rivervale, Qeynos Hills and Misty Thicket, four each, and the hut of Marl Kastane | computer (headless), local copy | No tufts under the roofs looked at and no bare patches in open grass; in the hut of Marl Kastane tufts remain along the walls (QA-064) |
| 0.1.57 | 12-28 about 20:50 | The sharp picture with a named out of sight behind a wall, and small nudges of the view | computer (headless), local copy | Stays soft where the named cannot be seen (QA-063 fixed); nudges no longer switch it |
| 0.1.57 | 12-28 about 20:40 | The preview of a shared link | computer, live (page tags and the picture file) | New address and a picture of Trakanon (QA-065 fixed) |
| 0.1.58 | 12-28 about 21:00 | Weapons in the hand: one named for each of 29 kinds of figure and weapon, two views each | computer (headless), local copy | No weapon goes through a body, floor or wall |
| 0.1.58 | 12-28 about 21:10 | Kerafyrm from all round, near and further off | computer (headless), local copy | Whole and inside its room, no fault seen |
| 0.1.59 | 12-28 about 21:20 | The front page with a view in the link, and the note about counting visits | computer, live (the page as fetched, not opened in a browser) | The view is passed on to the atlas and the note is there. That visits are counted was not tested |
| 0.1.60 | 12-28 about 21:30 | Ground on Very high in a low evening and morning sun, nine places, side by side with the version before | computer (headless), local copy | The dark strips are gone (QA-066, QA-067 fixed); sunlit places and cast shadows as before |
| 0.1.61 | 12-28 about 22:25 | Cavern under Lake Rathetear: tower of Lord Bergurgle seen from inside all round, swimming down both ways; hut of Marl Kastane from outside and inside | computer (headless), local copy | Tower window shows water only (QA-062 fixed), hut stands on the ground (QA-064 fixed). A swimmer can get out of the way down and fall under the world (QA-068) |
| 0.1.61 | 12-28 about 23:05 | Four places at or near sea level, looking level, at four graphics steps | computer (headless), local copy | No pale line at eye level |
| 0.1.64 | 12-28 about 23:10 | 39 remade people and beasts, two sides each (some side views were hidden by walls) | computer (headless), local copy | No broken parts, no weapon through a body. Dinner stands with the feet under the floor (QA-069) |
| 0.1.64 | 12-28 about 23:21 | The 41 passage lines with a set landing place: the walker put into the line, taken through, then walked straight on | computer (headless), local copy | Kurn's Tower: one comes out facing back in (QA-070, also walked out on foot). The others stay in the zone one came to |
| 0.1.64 | 12-28 about 23:22 | Swim from the surface of Dagnor's Cauldron down into Kedge Keep | computer (headless), local copy | Taken in, facing into the keep, stays there |
| 0.1.64 | 12-28 about 23:39 | Kedge Keep: swimming from the surface of Dagnor's Cauldron in and out again, the view checked every picture frame on the way down; facing after swimming in from three angles; zooming in on the way in and the exit | computer (headless), local copy | In and out works, one faces into the zone and is not taken back; the view never turns dry on the way down |
| 0.1.64 | 12-28 about 23:39 | Upper and Lower Guk: standing in three pools in each | computer (headless), local copy | The water shows and one swims in it |
| 0.1.65 | 12-29 about 00:19 | All 40 ways out of dungeons to the open world, each from a freshly loaded page straight in the dungeon; Kurn's Tower also walked out on foot | computer (headless), local copy | All stay outside when walking straight on. Kurn's Tower faces out (QA-070 fixed) |
| 0.1.65 | 12-29 about 00:19 | Flying between far places and walking in two of them, compared with 0.1.64 | simulated phone in a computer browser (headless), local copy | Ground, grass and houses look the same; memory of the page about 15 % lower. One picture on foot in Qeynos was black once, not seen again in a second round or looking round in eight directions |
| 0.1.66 | 12-29 about 00:29 | Both ways down to the cavern under Lake Rathetear, the same key presses as before | computer (headless), local copy | Loc 2815, -878: wet all the way. Loc 2614, 1386: the swimmer still gets out and falls under the world (QA-068 stays open) |
| 0.1.66 | 12-29 about 00:48 | Diving and swimming along the bottom, eight directions each, in 71 places of lakes, rivers and drowned passages, then up and out | computer (headless), local copy | No one falls under the world. 15 places are too shallow to swim in. A waterfall in Eastern Karana lands in the water below. In a small shaft in North Qeynos (loc 186, 342), swimming sideways while diving goes through its side and one ends on the grass beside it; straight down leads to the Catacombs. Two visual faults in water (QA-071, QA-072) |
| 0.1.69 | 12-29 about 00:57 | Both ways down under Lake Rathetear: the same key presses as before, then 90 random dives along each way | computer (headless), local copy | No one falls under the world (QA-068 fixed). Left over, rarer and milder: see QA-073 |
| 0.1.70 | 12-29 about 01:20 to 03:10 | All 128 ways in on foot: jumping about each entrance for traps, then walking through; 13 that stopped short also on 0.1.64 | computer (headless), local copy | The 13 behave as in 0.1.64. One of them led to QA-074: walking in from Misty Thicket takes one under the streets of Rivervale |
| 0.1.72 | 12-29 about 03:20 to 04:10 | Rivervale after the repair: the ground mapped round the spot of QA-074, both ways between Misty Thicket and Rivervale walked, walking into spots that hold nothing | computer (headless), local copy | QA-074 fixed: nowhere left in the mapped square does one walk on land under a low street. Both directions get through. No fall in 135 tries at places where the land was taken away, but those tries missed two holes by the lane that the building session found afterwards (closed in 0.1.73). From the stream one gets up on a bank, but only here and there |
| 0.1.73 | 12-29 about 04:55 to 06:05 | Walls that should not be there after the new under-street rule: in the seven towns, from a grid of spots on the streets, eight ways, with the rule and with it switched off | computer (headless), local copy | No new wall found in Rivervale, Oggok, Crushbone, Cazic-Thule and East Cabilis; one spot in Grobb is reached another way. Three ramps in West Cabilis are stopped by the rule (QA-075) |
| 0.1.76 | 12-29 about 06:10 to 06:40 | The three ramps of QA-075 again; the two Rivervale holes walked at from the square; the walk from Misty Thicket taken backwards; the places of QA-023, 025, 071 and 072 looked at | computer (headless), local copy | QA-075 still there. No fall at the two holes in 20 walks, and Rivervale to Misty Thicket gets through. QA-023, 025 and 072 fixed; QA-071 partly |
| 0.1.77 | 12-29 about 06:40 to 06:48 | The tunnel between Oggok and the Feerrott, the tunnels from Toxxulia Forest to Erudin and Paineel, the ways between Paineel, the Hole, the Warrens and Stonebrunt, the two plates under Erudin, the main entrance of Cazic-Thule | computer (headless), local copy | All can be walked or zoned through. The plates carry up and down as described. The entrance of Cazic-Thule is open with the forward key both ways (QA-076) |
| 0.1.77 | 12-29 about 06:48 to 06:50 | Under Lake Rathetear: the throws and dry spots of QA-073 again, then 90 random dives along each way down | computer (headless), local copy | The earlier spots are repaired. One dive in 180 is still thrown up out of the water (QA-073). No one falls under the world |
| 0.1.77 | 12-29 about 06:50 to 06:52 | Water inside 30 dungeons with a water map: from up to four points each, diving and swimming along the bottom eight ways, then up (the dives themselves on 0.1.69, the hits looked at again on 0.1.77) | computer (headless), local copy | A swimmer can turn dry at the bottom in Guk (both) and Kaladim (QA-077). Jumps seen in five places began in water with no floor under it anywhere, so they are not counted |
| 0.1.77 | 12-29 about 06:53 to 06:56 | The 14 named in Paineel, the Warrens and the Hole after the move, each visited; Gerot Kastane also on 0.1.64 | computer (headless), local copy | 13 stand on a floor. Gerot Kastane floats in the air under the ground, as in 0.1.64 (QA-078) |

Not tested: 0.1.1 to 0.1.6, 0.1.9, 0.1.12, 0.1.19, 0.1.20, 0.1.23, 0.1.26.

## Faults

"Fixed" means this session has tested it again and seen it gone. A fix that is only reported by the building session stays
"open" here, with a note. "Fixed in" is the version that carries the fix.

| Id | Fault | Found in | Status | Fixed in | Takes it |
|---|---|---|---|---|---|
| QA-001 | Kael Drakkel to Wakening Lands: the gate is a closed stone box | 0.1.7 | fixed | 0.1.13 | building session |
| QA-002 | Ice bridge Iceclad to Eastern Wastes ends over the sea | 0.1.7 | fixed | 0.1.11 | building session |
| QA-003 | Tower of Frozen Shadow cannot be entered on foot | 0.1.7 | fixed | 0.1.11 | building session |
| QA-004 | Skyshrine: the pool at the portal is a trap | 0.1.7 | fixed | 0.1.11 | building session |
| QA-005 | Plane of Growth: the way back hangs 274 units in the air (same as QA-058) | 0.1.7 | fixed | 0.1.54 | building session |
| QA-006 | Ledge before Velketor's door is broken | 0.1.7 | fixed | 0.1.11 | building session |
| QA-007 | Cobalt Scar: a straight seam across the sea | 0.1.7 | open (not checked since) | | building session |
| QA-008 | Eastern Wastes to Great Divide: a very long passage | 0.1.7 | open (not checked since) | | building session |
| QA-009 | Kael: dark boxes and open shells on the ground (suspected) | 0.1.7 | open (not checked since) | | building session |
| QA-010 | Crushbone: the ladders in the stream cannot be climbed | 0.1.8 | fixed | 0.1.13 | building session |
| QA-011 | Velketor's ledge: the outer edge throws one up the mountain | 0.1.11 | open (not checked since) | | building session |
| QA-012 | Way to Kedge Keep is dry and open to the world | 0.1.11 | open (last checked in 0.1.13) | | building session |
| QA-013 | Narrow window: the card covers the lower part of a named | 0.1.11 | open (not retested as a whole; some still reach behind the card in 0.1.25) | | building session |
| QA-014 | Veeshan's Peak: Silverwing's feet are under the floor | 0.1.11 | open (not checked since) | | Modelbuilder |
| QA-015 | 17 ladders do not take one up to a floor | 0.1.13 | open (not checked since) | | building session |
| QA-016 | Kael: places one cannot get out of | 0.1.14 | open, minor (one can get out by jumping since 0.1.17) | | building session |
| QA-017 | Highpass Hold in the wrong place, meadow instead of gorges | 0.1.15 | fixed | 0.1.18 | building session |
| QA-018 | Zone joins misplaced | 0.1.15 | cannot be fixed (at their exact places Misty Thicket would lie over Highpass and Rathe Mountains over South Karana, and no zone may lie over another) | | building session |
| QA-019 | Boss models with wrong colour or pattern | 0.1.15 | open (most changed in 0.1.17; Lady Vox not; not compared with references again) | | Modelbuilder |
| QA-020 | At zone lines the game's corridor is gone or filled | 0.1.15 | open (partly better in 0.1.18) | | building session |
| QA-021 | Wakening Land: the way into Skyshrine does not zone | 0.1.15 | fixed | 0.1.18 | building session |
| QA-022 | Four pockets one walks into | 0.1.16 | open, minor (one can get out since 0.1.17) | | building session |
| QA-023 | Zone signs high above the ground | 0.1.16 | fixed | 0.1.76 | building session |
| QA-024 | Cave cities filled by the land | 0.1.18 | fixed (Oggok, Grobb, Rivervale; Surefall Glade and Halas were only suspected and not rechecked) | 0.1.22 | building session |
| QA-025 | A flat strip of water over the ground, Beholder's Maze to East Karana | 0.1.18 | fixed | 0.1.76 | building session |
| QA-026 | Phone: text runs out of the item window | 0.1.21 | fixed | 0.1.22 | building session |
| QA-027 | Phone held sideways gets the desktop layout | 0.1.21 | fixed | 0.1.22 | building session |
| QA-028 | Phone: the row of buttons is wider than the screen | 0.1.21 | fixed (at 320 px width see QA-044) | 0.1.29 | building session |
| QA-029 | Phone: text on top of text | 0.1.21 | open (rest: on a 320 px phone the walking hint lies over a zone card; the cross of a scrolled card lies over its text; held sideways the zone name lies over Help) | | building session |
| QA-030 | Phone: no jump, no tilt, help lists mouse and keys only | 0.1.21 | fixed | 0.1.29 | building session |
| QA-031 | The named gallery on a phone | 0.1.21 | open (not retested) | | Modelbuilder |
| (no id) | An iPhone may enlarge the text (suspected) | 0.1.21 | open (reported fixed in 0.1.22, not tested on an iPhone) | | building session |
| QA-032 | One falls through the floor in Karnor's Castle entrance | 0.1.21 | fixed | 0.1.23 | building session |
| QA-033 | A window without focus lowers its own graphics and saves it | 0.1.21 | fixed | 0.1.24 | building session |
| QA-034 | Oggok: a low flight ends under the city | 0.1.22 | open, marginal (1 spot of 589 checks left in 0.1.25) | | building session |
| QA-035 | Spawn labels hang in the air where the land is below height 0 | 0.1.22 | open (not retested) | | building session |
| QA-036 | Gorge walls before Highpass Hold, cosmetic | 0.1.22 | open (not retested) | | building session |
| QA-037 | First touch or click at a named lifts the camera out of the room | 0.1.24 | fixed | 0.1.25 | building session |
| QA-038 | Two quick taps or clicks at a named send the camera far away | 0.1.24 | fixed | 0.1.25 | building session |
| QA-039 | Pinching or scrolling out from a named indoors throws the camera to the surface | 0.1.25 | fixed | 0.1.27 | building session |
| QA-040 | Cekenar: the first tap moves the camera closer | 0.1.27 | fixed | 0.1.28 | building session |
| QA-041 | Phone: the note on closing the card is never shown | 0.1.27 | fixed | 0.1.28 | building session |
| QA-042 | Walking freezes again and again on a slow computer or phone | 0.1.30 | fixed | 0.1.31 | building session |
| QA-043 | Phone: Warden Bruke is hidden behind a ruin wall on arrival (the giant grew, the camera steps back past the wall) | 0.1.32 (not in 0.1.28) | fixed | 0.1.34 | building session |
| QA-044 | Phone 320 px wide: the More button is half off the screen | 0.1.31 | fixed | 0.1.34 | building session |
| QA-045 | Phone: the first drag at Cekenar pulls the camera from 168 to 77, so the dragon suddenly fills the screen | 0.1.32 | fixed | 0.1.35 | building session |
| QA-046 | A red ledge cuts across Emperor Ganak's chest (Trakanon's Teeth), on computer and phone | 0.1.32 | fixed | 0.1.34 | building session |
| QA-047 | Phone: the first drag at Neh`Ashiir pulls the camera from 22 to 12 and the figure is no longer in view | 0.1.33, also in 0.1.32 | fixed | 0.1.35 | building session |
| QA-048 | The rock walls of the passages between zones can be climbed: in 0.1.34 by walking straight into them; in 0.1.36 mostly by jumping (all nine passages), and between Butcherblock and Greater Faydark also by plain walking | 0.1.34 | fixed (the rock walls; some grass banks can still be walked up) | 0.1.37 | building session |
| QA-049 | Phone: after a long drag round a named the camera has moved in until only a part of the figure is seen (10 of 548, worst Derakor the Vindicator and the orc warlord) | 0.1.36 | fixed | 0.1.40 | building session |
| QA-050 | Phone: after a long drag the camera moves farther out: Bouncer Fug (31 to 40) is no longer in view at all, Brahhm (35 to 49) is half behind a slope | 0.1.40 | fixed | 0.1.41 | building session |
| QA-051 | Phone: flying to Hand of the Maestro (Plane of Hate) shows only dark red: the camera is inside the hand | 0.1.42 | fixed | 0.1.55 | building session |
| QA-052 | Marl Kastane (Kerra Isle) stands about 5 ft under the ground of a slope; only head and shoulders stick out | 0.1.42 | fixed | 0.1.55 | building session |
| QA-053 | Omat Vastsea (Timorous Deep) has the head up in the ceiling; only the body is seen | 0.1.42 | fixed | 0.1.55 | building session |
| QA-054 | West Cabilis to Warsliks Woods: the way ran in a tunnel under the paved square before the city wall instead of over it | 0.1.40 (reported by the building session) | fixed | 0.1.42 | building session |
| QA-055 | Cabilis: from inside the city one could not walk out through any of the four gates; the passage behind each was closed all round. Earlier walks had started outside the wall | 0.1.43 and earlier (reported by the building session) | fixed | 0.1.54 | building session |
| QA-056 | Burning Wood to Frontier Mountains tunnel: near the Frontier end the walker was moved about 310 units up, out onto the mountain | 0.1.43 | fixed | 0.1.54 | building session |
| QA-057 | Walls one should walk through hold the walker. Way to the Plane of Fear: the outer false rock holds one coming from the Feerrott, the inner one holds one coming from the portal, so the tunnel cannot be walked. Same in hidden walls in 27 of 39 zones tried (one wall per zone), among them Guk, Befallen, Najena and North Freeport. Since 0.1.36, when the walls of the ravines were made to hold | 0.1.36 to 0.1.43 (found by the user) | fixed | 0.1.45 | building session |
| QA-058 | Plane of Growth to the Wakening Land: the portal hangs about 270 units above the ground and cannot be walked into | 0.1.43 | fixed | 0.1.54 | building session |
| QA-059 | Lavastorm to the Plane of Hate: the portal hangs about 33 units above the ground; walking under it does nothing | 0.1.43 | fixed | 0.1.54 | building session |
| QA-060 | Erudin to the Erudin palace: the portal only takes one from some sides (2 of 7 tried); from the others one walks under it | 0.1.43 | fixed | 0.1.54 | building session |
| QA-061 | Plane of Fear: the hill round the portal can be climbed, so the tunnel can be passed by, and the walking tool goes over the top instead of through | 0.1.43 | open (minor) | | building session |
| QA-062 | Lake Rathetear, the tower of Lord Bergurgle: through the window one sees the sky and the lake from below, where there should be water or rock | 0.1.46 (reported by the building session) | fixed | 0.1.61 | building session |
| QA-063 | The sharp picture comes on for one of the named that stands behind a wall and cannot be seen (tried: Derakor, King Tormax, Lady Vox) | 0.1.54 | fixed | 0.1.57 | building session |
| QA-064 | Kerra Isle, the hut of Marl Kastane: grass grows up inside it; since 0.1.57 the floor is clear but tufts remain along the walls | 0.1.55 | fixed | 0.1.61 | building session |
| QA-065 | A shared link gets a preview that names the old address, and it has no preview picture | 0.1.55 | fixed | 0.1.57 | building session |
| QA-066 | Dreadlands, the snow hill behind Gorenaire: a thin straight dark line runs across it, from about loc 846, 3786 to 899, 3736 (seen on Very high) | 0.1.55 | fixed | 0.1.60 | building session |
| QA-067 | Skyfire Mountains near Talendor: flat black strips lie on the ground (seen on Very high) | 0.1.55 | fixed | 0.1.60 | building session |
| QA-068 | Lake Rathetear, the ways down to the cavern (about loc 2614, 1386 and 2815, -878): a swimmer who dives to the bottom of the way and swims on gets out through its side, is under the world, falls and is set back at the surface (second way) or is dry for a long fall before the water comes back (first way). Seen again in 0.1.64. In 0.1.66 the way at loc 2815, -878 holds; the way at loc 2614, 1386 still lets one out | 0.1.61 | fixed | 0.1.69 | building session |
| QA-069 | Plane of Mischief, Dinner (about loc 243, 76): the figure stands about 1 unit under the floor, the feet are not seen | 0.1.64 | open (minor) | | named-models session |
| QA-070 | Kurn's Tower, the east way out: one comes out in Field of Bone facing back into the tower, and holding forward takes one in again after 0.2 s. The measured landing place lies 15 units above the floor and is not used | 0.1.64 | fixed | 0.1.65 | building session |
| QA-071 | Stonebrunt Mountains, the sand hill above the water at about loc -3972, -2564: water shows through the sand in patches with straight edges, and from high above it looks like a square hole in the hill. The ground itself holds when walked over. In 0.1.76 the steep part of the brook is drawn and the square hole is gone, but sand still lies across it in two places, so it shows as separate pieces and starts abruptly half way up | 0.1.68 | open (minor) | | building session |
| QA-072 | Field of Bone, about loc 124, -844: a flat sheet of water with straight edges lies up a grassy slope and sticks out of the hillside, with grass showing through it | 0.1.68 | fixed | 0.1.76 | building session |
| QA-073 | Lake Rathetear, inside the ways down to the cavern: a swimmer can turn dry for up to a second and drop up to about 35 units before swimming again. At one spot of the way at loc 2614, 1386 (about 150 down) swimming on sideways throws one up onto the lake bed above. In 0.1.77 the earlier spots are repaired, but at about loc 2591, 1321 (about 170 down) a swimmer can still be thrown some 260 units up, then falls back into the water | 0.1.69 | open (minor) | | building session |
| QA-074 | Rivervale: the land stood over the sunken lane in the south-west, so walking in from Misty Thicket with the forward key took one in under the streets, seen from below with grass underfoot (about loc 44, -74) | 0.1.70 (also in 0.1.64) | fixed | 0.1.72 | building session |
| QA-075 | West Cabilis: the rule against getting under a street stops one on three ramps (about loc 398, 981; 504, 223; 281, 154). The first cannot be walked up from below, nor down from above | 0.1.73 | open | | building session |
| QA-076 | Cazic-Thule: the main entrance of the temple was closed by two walls standing back to back (Feerrott, zone x 70, z 1509) | 0.1.64 | fixed | 0.1.77 | building session |
| QA-077 | Upper Guk (loc 200, -485), Lower Guk (loc 834, 517) and Kaladim (loc 755, 370): a diver can stop swimming at the bottom and walk or stand under water. Space starts the swimming again | 0.1.69 (still 0.1.77) | open (minor) | | building session |
| QA-078 | Gerot Kastane (Paineel, loc 798, 670) stands in mid-air about 90 under the ground, with no floor below | 0.1.64 (still 0.1.77) | open | | named-models session |

Not yet a fault: 21 monsters lay more than 150 units apart between the spawn layer and the named (0.1.22). 0.1.30 moves 25 named
to the wiki's places; in 0.1.32 all 25 are visible and the 5 compared match the wiki.
