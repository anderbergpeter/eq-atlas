# EQ Atlas QA coverage

"yes" = done, "-" = not done, "n/a" = does not apply. QA-nnn: see `REPORT.md`.
"Walked" means with the game's own walking code, driven by an autopilot, in walk mode.

## Velious passages (round 1, 0.1.7; blockers re-run on 0.1.8)

| from <-> to | walked there | walked back | note |
|---|---|---|---|
| Eastern Wastes <-> Great Divide | yes | yes | works, long (QA-008) |
| Eastern Wastes <-> Iceclad | yes (only by falling into the sea) | no way | QA-002 |
| Eastern Wastes <-> Kael | yes | yes | works |
| Kael <-> Wakening | yes (round the hills) | yes (round the hills) | QA-001 |
| Eastern Wastes <-> Crystal Caverns | yes | yes | works |
| Eastern Wastes <-> Sleeper's Tomb | yes | yes | works |
| Iceclad <-> Frozen Shadow | no way in | yes (out) | QA-003 |
| Great Divide <-> Thurgadin | yes | yes | works |
| Great Divide <-> Velketor | only by hopping | yes (out) | QA-006 |
| Thurgadin <-> Icewell Keep, way 1 | yes | yes | works |
| Thurgadin <-> Icewell Keep, way 2 | yes | yes | works |
| Wakening <-> Skyshrine | yes | yes | works |
| Cobalt Scar <-> Skyshrine (portal) | yes | yes | QA-004 (pool) |
| Cobalt Scar <-> Siren's Grotto | yes | yes | works |
| Western Wastes <-> Siren's Grotto | yes | yes | works |
| Western Wastes <-> Dragon Necropolis | yes | yes | works |
| Western Wastes <-> Temple of Veeshan | yes | yes | works; the two other boxes of the way out not tried |
| Wakening <-> Plane of Growth | yes | no way | QA-005 |
| Temple of Veeshan <-> Plane of Mischief | yes | yes | works |
| Plane of Mischief -> Cobalt Scar | yes | n/a | works |
| Iceclad <-> North Ro (boat) | - | - | Antonica round |

## Round 4 (0.1.13)

| what | walked there | walked back | result |
|---|---|---|---|
| Wakening <-> Kael (to the throne hall) | yes | yes | fixed (QA-001) |
| Eastern Wastes <-> Kael, the valley | yes | yes | works, dry |
| Arena <-> Lake Rathetear | yes | yes | works |
| Skyshrine pool | n/a | n/a | still fixed |
| Kedge tunnel | looked | looked | still QA-012 |
| all 111 ladders | up | down where long enough | QA-015 |

Seen, not reported: climbing down sometimes ends on a floor beside the ladder partway (gukbottom, guktop, oggok); it depends on the side one came from. Snow cones stand in front of the gate towers in the valley before Kael; could not tell whether they are the game's own.

## Round 3 (0.1.11)

| what | walked there | walked back | result |
|---|---|---|---|
| Iceclad <-> Eastern Wastes (bridge) | yes | yes | works |
| Iceclad <-> Frozen Shadow | yes | yes | works |
| Great Divide <-> Velketor | yes | yes | works; edge QA-011 |
| Butcherblock <-> Dagnor's Cauldron | yes | yes | works |
| Lake Rathetear <-> Rathe Mountains | yes | yes | works |
| Dagnor's Cauldron <-> Unrest | yes | yes | works |
| Dagnor's Cauldron <-> Kedge Keep | swum in | swum out | works; QA-012 |
| Skyshrine pool | n/a | n/a | fixed |
| Crushbone ladders | n/a | n/a | still QA-010 |
| 41 named, by search | wide and narrow | | all found and shown; QA-013, QA-014 |

Not tried: the insides of Kedge Keep, the named button (B) beyond the search, the named on the map from a distance.

## Crushbone (round 2, 0.1.8)

| what | tried | result |
|---|---|---|
| Greater Faydark <-> Crushbone | walked there and back | works |
| four log bridges | crossed both ways, middle and near each edge | works; one can fall off the edge |
| stream (moat) | swum; every way up searched for | one way up, through the dry passage (QA-010) |
| five ladders | each, from four spots | none can be climbed (QA-010) |
| seen from the air | yes | |
| camp buildings, caves and the pool in the north-west corner | - | not explored |

## Velious zones

| zone | walked inside | swum | seen from the air |
|---|---|---|---|
| Iceclad Ocean | arrival and passages only | sea under the bridge | yes |
| Eastern Wastes | between passages | canyon water at Kael | yes |
| Great Divide | between all three passages | - | yes |
| Kael Drakkel | passages only, rooms not explored | - | yes (QA-009) |
| Wakening Lands | passages only | the lake | yes |
| Cobalt Scar | arrivals only | - | yes (QA-007) |
| Western Wastes | arrivals only | - | yes |
| Skyshrine | Wakening door to the portal | the portal pool | - |
| Thurgadin, Icewell, Velketor, Crystal, Frozen Shadow, Sirens, Sleeper, Necropolis, Temple of Veeshan | a few steps at each entrance | - | - |
| Plane of Growth, Plane of Mischief | a few steps at each entrance | - | - |

Not yet done in Velious: the insides of the dungeons and planes, flooded caves, lakes and rivers other than
Wakening's, zooming and flicker, and a dark strip lying on the snow bank in Cobalt Scar (about world
(-34300, 230, 22150), seen from the air, not examined).

## Round 7 (night of 27-28 December, 0.1.15, changed zones again on 0.1.16)
| what | how much |
|---|---|
| Zone lines: game mesh against atlas (pictures from the same spot and level rays) | all 312 |
| Zone joins measured from the game's shared corridors | 38 of the open ones; open plains without shape come from the zone table |
| Entrance walk (stand, look for traps, walk through) | all 246 signs (see entr.jsonl) |
| Boss models against the P99 wiki pictures | the 45 dragons and giants with a model (the Unrest skeleton not compared) |

Not done: the insides of dungeons; placed objects (bridges, gates) are not in the game-mesh pictures; flooded passages were not swum.

## Round 8 (28 December, 0.1.16 and 0.1.17)
| what | how much |
|---|---|
| Entrance walk: traps and walking through | all 246 signs; every flag checked again by hand |
| Gate boxes against the game's zone lines | all 119 |
| Retest on 0.1.17 | the 6 known pockets, 10 recoloured dragons |

Not done on 0.1.17: the whole entrance walk again with the higher jump; the 48 new named monsters.

## Round 9 (28 December, 0.1.18)
| what | how much |
|---|---|
| Changed passages, both ways on foot | all 11, plus Cazic Thule and the two plain-land lines |
| Level rays and pictures at zone lines | rays at all 312; pictures of the 26 listed views looked at |
| City rooms | Oggok, Grobb, Rivervale, Halas, Surefall Glade (14 spots each) |

Not done on 0.1.18: the walk through all 246 entrances; the named monsters; zones outside Antonica.
