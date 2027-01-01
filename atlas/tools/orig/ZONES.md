# Zones in the original look: how to run `zones.mjs`

One command takes a list of zones from the client on this computer to a table that says which of them are ready, with three pictures of each. It goes on after a zone that fails,
and it can be stopped and started again at any time: what is done is kept.

**Nothing of the client, and nothing made out of it, ever goes into git or is uploaded by the one who builds.** A run folder holds such files from the first to the last. Call it
`atlas/orig-<name>` (ignored by git), or keep it outside the repository. The client's own folder is only read. We have no permission from Daybreak, so never write that we do.

## Run it

```
cd atlas
node tools/orig/zones.mjs orig-antonica antonica          a whole lot, without the zones that are out already
node tools/orig/zones.mjs orig-antonica qeynos befallen   or some zones
```

Lots: `antonica`, `kunark`, `velious`, `odus`, `ocean`, `planes`. Three zones take about two and a half minutes, 50 of those seconds for the last test, which costs the same however many
zones there are. Run a lot in the background.

| Setting | What it is | If not given |
|---|---|---|
| `PORT` | the pages; `PORT`+1 makes the webp files | 8141 |
| `CDP` | the browser; `CDP`+1 for stand.mjs | 9951 |
| `JOBS` | processes at a time | 3 |
| `NORRATH_TMP` | what the zones are built from: a `world/_tmp` in which they lie where `open/world.json` has them | `atlas/world/_tmp` of this worktree |
| `FROM` | the `atlas/orig` with the finished zones | the one in the main checkout |

Two sessions beside each other need a run folder each, and `PORT` and `CDP` at least 10 apart, for instance `PORT=8161 CDP=9971`. Give them two jobs each: the computer is to run four
processes at the most, and one browser each.

A new worktree has no `atlas/world`: give `NORRATH_TMP` the folder of one that has it. Nothing is changed there; the tools only leave small files of their own (`*.foot`, `core.*`) to be faster the next time. The script stops at once if a zone lies elsewhere there than in the atlas, and says
which: after a zone has been moved only the one who moved it has the right folder.

## What it does

1. **houses**: `tools/eq/structs.mjs`, `houses.mjs`, `glow.mjs`. 2. **pairs**: `pairs.mjs`. 3. **ground**: `ground.mjs`, twice, since the seams look at the neighbours, then `flicker.mjs`.
4. **trees**: `trees.mjs`. It reads the finished ground: a tree with nothing under its trunk is left out (`HUNG=1` tells which), so it comes after the ground of the zone and of its neighbours. The people and skies of the whole world once in each run. 5. **check**: `floors.mjs`, `torn.mjs` and `steps.mjs`, for the table only.
6. **look**: the page with these files laid over the finished ones. Three pictures (from above; on foot near the first way in; where the most people stand), three seconds of walking, and all errors of the page.
7. **stand**: `stand.mjs` over the lot in the original look, and over the whole world as the site will have it, where a finished zone meets one that is not.

In the run folder: `table.md`, `sheet-1.jpg` and on (five zones each), `pics/`, `stand.json`, `log/<tool>.txt` with every word the tools said, `state.json`, and `orig/`, the files.

```
node tools/orig/zones.mjs orig-antonica table                          the table and the sheets once more
node tools/orig/zones.mjs orig-antonica again ground,look commons      forget these steps for these zones; then start the run again with the same zones
node tools/orig/zones.mjs orig-antonica serve                          the page alone, with this lot in it, to walk about in
node tools/orig/zones.mjs orig-antonica merge <an atlas/orig>          put those that are ready among the finished ones
```

By hand the order is the same: after `houses.mjs` always `glow.mjs` and `pairs.mjs`, or the order of the faces is lost. `again houses` also forgets what was built on it. After a change in `ground.mjs`: `again ground`, which forgets the trees too. After one in `structs.mjs`: `again houses,ground`, since the ground is what the houses leave. After one in `js/`: `again look,stand`.

`merge` is for the one who publishes. It copies only zones that are ready, writes the lists anew with the others left as they are, and gives a picture another name where the folder has another
one under the same. It prints the line for `data/original.json`. The zones of the lot are added there in the pull request.

## The table: what a failure means, and how it was mended before

Look at the sheets, not at every picture. Mend only what a visitor would notice at once: flicker, holes one sees the sky or falls through, wrong or missing textures, people in the air or in
the floor, pages that stop. If a zone resists for half an hour leave it out: it keeps our own look. What is not ready is never merged.

- **Pairs left** (20 at most). Faces of houses that share a plane, so that now one is seen and now the other. `pairs.mjs` gives each a place in an order and `js/structs.js` holds the later
  ones a hair further off. If some are left, see `log/pairs.txt`.
- **Flicker sq ft** (20 at most, 0 is usual). The same in the ground. `N=10 NORRATH_ORIG=<run>/orig node tools/orig/flicker.mjs <zone>` tells where and which textures. Ground and seam get their
  order in `ground.mjs` ("two faces in one plane"). A ground file older than 0.1.208 has no such order: it has to be built anew, which the run does.
- **Water twice**. Dark jagged patches that flicker in a harbour or moat. Three causes: our sea lies under the client's (`_sea` and `_moats` in `js/oldground.js`); the water is in the houses and in
  the ground (let `gather()` in `structs.mjs` skip it, as it does in the zones of `LEVEL`); or the client's own sheet lies twice.
- **Torn, widest ft**. Corners that are one in the client and lie apart here, so that one sees through the ground. A few along the edge are the walls `ground.mjs` hangs there itself. Many, or wide ones
  in the middle, come from ground that was lifted in one place and not in the next: put the zone in `LEVEL` in `structs.mjs`, then nothing is lifted.
- **A step of … ft up to …**. An upright wall of sand or grass where two zones meet: the game has them at different heights, and the atlas lays them side by side. Only a hint, and the numbers are world
  feet, x and z. Go there on foot: mend it if one meets it on the way from the one zone into the other, leave it if it is a hill or a cliff.
  **First see whether the two overlap**: zones of the game go on for some hundred feet behind their own line, and the wall is the end of the one on top of the other. Then find the line on which both are equally
  high, and write it in `EDGE` in `edge.mjs`: each gives up what lies beyond it, and nothing is bent. All of the Karanas, and Oasis and South Ro, were mended so, in minutes. Then `again ground,trees` for both.
  Only where they do not overlap is the way `RAMP` in `tools/eq/structs.mjs`, `zone: [z from, z to,
  height at the far end]` in the zone's own feet: the empty end of one zone leans down with all that stands on it. It knows the z axis only, and `trees.mjs` does not know it at all: add what the place needs.
  East Freeport was the first. **Every `RAMP` needs an `UNDER` for the neighbour** (in `structs.mjs` too, from 0.1.216): its own lids, rims and walls under the slope stand up through it otherwise, seen as
  V-shaped edges in the sand and a wall standing twice. Then `again houses,ground,trees` for **both** zones, and look at the slope from both sides and at both ends of the wall. If it takes more than half
  an hour leave the step as it is, and write it in the list of what is left. Only steps between two zones that are both in the original look are told of.
- **A wall or a strip in the open sea**. Many zones shut their sea in with a high bank that nobody in the game comes near; here it stands in the middle of the ocean (Erudin), or the bed comes up to the
  surface along the edge (Erud's Crossing). Write its picture and where it stands in `BANK` in `edge.mjs`. Then `again ground`.
- **A thin line in the open sea**. The water of an ocean zone ends in squares of six hundred feet, a little before that of the coast begins, and the bottom shows between the two. `node gaps.mjs` finds the
  places; `ground.mjs` carries the sea of the zones in `OPEN` on under the water of the coast. After a change to a coast: `again ground` for its ocean zone as well.
- **A square of another sea**. The water of a harbour may have another colour than the ocean round it (Qeynos is green). Write the edges that lie in the open sea in `BLEND` in `edge.mjs`, and how wide the
  passage is: there one picture goes over into the other. Look at it from 1,000, 6,000 and 14,000 ft, and run `flicker.mjs`.
- **A shelf high over the next zone's open ground**, flat, bare of trees, or upright slabs left of one. Both neighbours have the passage between them in their files, and here the far half of one lies over the country of
  the other. `shelf()` in `ground.mjs` leaves it out by itself where it is wider than 130 ft and our land says that the neighbour is right; it looks at the neighbour's ground as it was made last, so run twice. A hill over a trail
  of ours opens with `LANES`, a neighbour's hill inside the walls of a town with `HULL`, both in `ground.mjs` too. Seen all over Kunark.
- **A wall hundreds of feet high along the back of a zone**, where the other side of the mountain is another zone's valley (Great Divide over Wakening Land, both in Velious). Write the zone in `RIM` in `ground.mjs`, 1 where
  its back stands too high and -1 where it lies too low: from its outer edge inwards it gives way to our land, until the two are of one height. Then `again ground`, and look at the cliffs inside it too.
- **Houses hang over the ground, or stand in it**. The atlas lifts some land by a few feet, and the original ground does not follow: `LEVEL`, as above. Seen in the Freeports.
- **Mist, ice or glass that is solid**. What the client draws see-through stands as `clear` in `s/index.json`, from `glow.mjs`, with how solid it is in quarters; `_clear` in `js/structs.js` draws it.
  Zones made before this came have none: `again houses` gives it. Water and lava keep the atlas's own look, and so does a picture that the client uses for solid walls too.
- **Off the floor**. How many stand more than .3 ft from a floor of the houses. Only a hint: the ground is not in it. What counts is the next one.
- **people: … a floor goes through the body / no ground under its feet**. From `stand.mjs`. First ask whether the floor is right: two floors a few feet apart mean a house that is drawn twice, by this zone
  and its neighbour. If the floor is right, the figure needs a `stand` in `named/named.json`. Wrong only where two looks meet (listed under the table) is someone in the wall of a neighbour: a few
  feet to the side is enough, in the same way.
  A floor of the houses a foot or two under the feet is followed by `feet()` in `js/mobs.js`. Somebody in a hut with a bare floor, or under an awning, belongs in `named/tools/stand-seen.json`.
- **A plant that is a flat board of one colour**. Its leaves are drawn in a way that `trees.mjs` does not take for one with holes (0x07, told by the name of the picture).
- **fell … ft on foot and never landed / sank … ft through the floor where it began**. A hole. Mostly the mask of `ground.mjs`, which says where our land is left out, or a sewer that is only solid
  for who is in it (`DRAINS` in `js/hollow.js`).
- **came down … ft on foot and landed**. Not a failure: the walker goes straight on for a second and a half and may step off a ledge, as in West Cabilis. Walk there once if the picture shows no ledge.
- **walked into something at once**. The walker began close to a wall. Look at the picture; nothing else is wrong as a rule.
- **A wall across a passage, or a house twice**. Two zones have the same passage in their files. One gives its copy up: `joints.mjs` for our look, `DRAINS … cut` in `js/hollow.js` for a single corner.
- **it is not shown in the original look**. No ground for an outdoor zone, or the houses failed: see the column before.
- **houses: … other textures now**. `glow.mjs` met a file made by other code: `again houses`.
- **page error**. The words are in the table. Try the zone alone with `again look`; a second time at the same place is a fault of `js/`.
- **STOPPED: it took more than 30 minutes**, or a process that ran out of memory: run that zone alone with `JOBS=1`.
- **More than 17 ms a picture**: 17 is as fast as the browser shows them. Over 33 on this computer is too slow: mostly a zone with very many small pieces.

Shared code (`js/`, `ground.mjs`, `structs.mjs`) also draws what is out already. After a change there look at Greater Faydark and West Freeport as well, and say in the pull request which files changed.

After a merge that brings new ground, or after a zone has been moved, run `node atlas/tools/orig/far.mjs`: it makes `orig/far.webp`, the colours of the game's ground seen from above, which our land wears until the ground itself is put up. A line `no picture …` from ground.mjs means that faces were left out: the picture may lie in a neighbour's file (`LENT`).
