# Butcherblock - Greater Faydark: parked on 2027-01-01

The user wants the original graphics in all zones first and the ways between the zones later. This branch (`claude/butcher-place`, pull request 160, a draft) is **not to be merged until somebody takes it up again**. Master 0.1.216 is merged into it.

## Settled, with the user's yes
- "Ja, flytta" (2027-01-01, in the World builder session), to the drawing `butcher-gfaydark-forslag.png`, way A: Butcherblock, Kaladim (both), Dagnor's Cauldron, Unrest and Kedge Keep move sideways. With it goes that the way to the Cauldron is bent (same length, climb and loops) and that the back of Butcherblock's south-eastern mountain gives way to Lesser Faydark.
- "Ja, sänk dem" (2027-01-01, told by the steering session, which had asked them): Greater Faydark, Lesser Faydark, Mistmoore, Steamfont, both Felwithes, Crushbone and Ak'Anon lie 40.5 ft lower, all together, none of them sideways. Butcherblock stays at sea level for its docks. They were told that hollows under the sea are to be kept dry.

| Zone | Place (x, z, height) |
|---|---|
| butcher | 13216, -22672, 13 |
| kaladima, kaladimb | 13438.69, -25843.67, 9 |
| cauldron / unrest / kedge | 12488, -17176, -456.3 / 12792, -15032, -366.3 / 13528, -15904, -1116 |
| gfaydark / lfaydark / mistmoore | 18984, -23000, 13 / 18896, -18192, 13 / 15408, -16592, 195 |

The rest is in `places.json`. Anything else that has to change in the plan: ask the user first.

## Done
- The zones moved, land, houses, trees, doors, names, figures and the Levels squares of Kedge Keep with them. One gorge, 1240 ft on foot (1180 in the game), level; it was 1330 ft apart.
- `walls.mjs` -> `data/walls.json`: the game's unseen walls for butcher, cauldron, gfaydark, lfaydark and steamfont, and the walker holds to them. `closed.mjs`: nobody came over the hills. `treks.mjs lines`: walks every passage named.
- Passed on this version: `passages.mjs`, `arrive.mjs` for the 14 zones, `clear.mjs` twice, `stand.mjs` (4534 right), `treks.mjs`, `flicker.mjs` for the ten outdoor zones and Felwithe. The numbers are in the pull request.

## Left, in this order
1. Merge master. These will clash or have to be made anew: `data/hollow.json` (one long line: take master's file, then run `open.mjs` for the moved zones, `inside.mjs`), `data/named.json` (take master's, then `named.mjs butcher`), `data/gates.json`, `data/under/`, `open/` (built files and tiles), `stand-passed.json`.
2. The edge of Dagnor's Cauldron, **not looked at yet**. The user saw at loc 889, -723 and 355, -2122, towards Lesser Faydark and Mistmoore: a flat green-brown wall, a striped dark blue wall of our seam, a gap with sky, and sand with a tan hill over the cliffs. Nothing of the neighbours or of our own land may rise over the Cauldron's cliffs, and there may be no gap. Walk round the inside of the edge in both looks and compare with the client.
3. Places under the sea, **not looked at yet**: list them, and look at each on foot and from the air. No water inside, no sea through the coast. Steamfont's and Lesser Faydark's shores first.
4. `inside.mjs` on the 14 zones names 1844 sq ft of land inside rooms, all in Unrest, **not looked into**, nor whether master has the same. Look at a picture before cutting.
5. A side view for the user, before and after: Butcherblock with its docks, the way to Greater Faydark, and the lowered zones against the sea. They were told that it is coming.
6. All checks again (see Done), then `pairs.mjs` for the houses. Tell the steering session which zones got new ground or moved houses: all 14 of Faydwer. They build the original look of them anew; the commands are in the pull request.
7. Once it is live, `land_next.bin` becomes `land.bin`.

Known and left: in the original look one cannot walk from the Cauldron to Unrest (the same on the live site); Mistmoore and Unrest have no unseen walls in the client, so one gets round from Lesser Faydark to the Cauldron over Mistmoore's hills; a strip of our paving lies across the mouth of the gorge in Greater Faydark, in our own look.

**Before other work in this worktree:** `world/_tmp` (`layout.json`, `h16.bin`, `land_next.bin`) and `orig/` hold the moved world. `layout.before-butcher.json` is the layout of before, and `land.bin` is still the land of before.

## Other passages that are open (qa/testlogg.md)
| No. | What |
|---|---|
| QA-213, 214 | Northern - Southern Felwithe: shut at the first turn; no floor on the ledge by the guild building |
| QA-217 | Lesser Faydark - Mistmoore: 868 ft off, 41 ft too low at the line, bare land past it |
| QA-218, 219, 220 | Butcherblock - Greater Faydark and its hills: mended here, to be tried again once live |
| QA-221 | East Commonlands - North Ro: the narrow pass is missing, land 176 and 324 ft too high |
| QA-226 | Misty Thicket - Rivervale: about 3000 ft against 810 |
| QA-224 | North Ro - Oasis: 1980 ft against 440 to 860 |
| QA-223 | The Karanas: 100 to 400 ft too long; the road between Qeynos Hills and West Karana is missing |
| QA-222 | Qeynos Hills - North Qeynos: 1310 ft against 870 to 1000, and 67 ft of climb where the game is level |
| QA-225 | West - North Freeport: 470 ft and straight against 740 to 800 with seven turns |
| QA-227 | North - East Karana: grass through the deck of the bridge |

From 221 on they stand in the order they were asked for. Compare with both client files first; if a zone has to move, the user sees a drawing and says yes.
