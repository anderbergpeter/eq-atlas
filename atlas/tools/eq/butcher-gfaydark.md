# Butcherblock - Greater Faydark

Mended in pull request 160, 2027-01-01. What was settled, what holds it together, and the passages that are still open.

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

## What holds it together
- One gorge, 1240 ft on foot (1180 in the game), level; it was 1330 ft apart. The walls of both copies of the gorge are drawn face by face (`joints.mjs`).
- `walls.mjs` -> `data/walls.json`: the game's unseen walls for butcher, cauldron, gfaydark, lfaydark and steamfont, and the walker holds to them. `closed.mjs`: nobody comes over the hills.
- **Dagnor's Cauldron is a hole between cliffs**, and the country round it lay a hundred feet higher: meadows, woods and sky showed over them. `brim.mjs` raises a rim of rock round its edge, 80 ft high with a back of 260, and takes away our trees whose crowns would look over it. In the original look the seam (`CLIFFS` in `orig/edge.mjs`) goes up to the top of that rim in the cliffs' own rock, and a neighbour's seam that faces the hole wears the same. After every change to the land there: `brim.mjs`, `tiles.mjs`, `brim.mjs` once more (`tiles.mjs` writes the trees anew), `clear.mjs`.
- **Under the sea, and dry**: 106 hollows in the lowered zones lie below sea level. None of them is joined to the sea; only Butcherblock's own shore is. Only the pool in Unrest holds water, as in the game.
- The open sea off Butcherblock belongs to Ocean of Tears: after a move of the coast its ground is built anew as well.

Known and left: in the original look one cannot walk from the Cauldron to Unrest (the same on the live site); Mistmoore and Unrest have no unseen walls in the client, so one gets round from Lesser Faydark to the Cauldron over Mistmoore's hills; a strip of our paving lies across the mouth of the gorge in Greater Faydark, in our own look; over the Cauldron's cliffs one still sees the highest tops of Butcherblock's mountains and some of Lesser Faydark's own big trees, which are the game's.

In the worktree that built it `world/_tmp` holds the moved world. Once it is live, `land_next.bin` becomes `land.bin`.

## Other passages that are open (qa/testlogg.md)
| No. | What |
|---|---|
| QA-213, 214 | Northern - Southern Felwithe: shut at the first turn; no floor on the ledge by the guild building |
| QA-217 | Lesser Faydark - Mistmoore: 868 ft off, 41 ft too low at the line, bare land past it |
| QA-218, 219, 220 | Butcherblock - Greater Faydark and its hills: mended, to be tried again once live |
| QA-221 | East Commonlands - North Ro: the narrow pass is missing, land 176 and 324 ft too high |
| QA-226 | Misty Thicket - Rivervale: about 3000 ft against 810 |
| QA-224 | North Ro - Oasis: 1980 ft against 440 to 860 |
| QA-223 | The Karanas: 100 to 400 ft too long; the road between Qeynos Hills and West Karana is missing |
| QA-222 | Qeynos Hills - North Qeynos: 1310 ft against 870 to 1000, and 67 ft of climb where the game is level |
| QA-225 | West - North Freeport: 470 ft and straight against 740 to 800 with seven turns |
| QA-227 | North - East Karana: grass through the deck of the bridge |

From 221 on they stand in the order they were asked for. Compare with both client files first; if a zone has to move, the user sees a drawing and says yes.
