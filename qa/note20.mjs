import fs from 'node:fs';
const L = fs.readFileSync('qa/walls.jsonl', 'utf8').trim().split('\n').map(JSON.parse), sum = Object.fromEntries(JSON.parse(fs.readFileSync('qa/wallsum.json')).map((c) => [c.key, c])), gates = JSON.parse(fs.readFileSync('atlas/data/gates.json'));
const gated = (a, b) => Object.keys(gates).some((k) => k.startsWith(a + ',' + b + ',') || k.startsWith(b + ',' + a + ','));
const gone = []; for (const v of L) { const s = v.spots.filter((x) => x.atlas); const c = sum[v.key]; if (!c) continue; const f = s.map((x) => (x.floor === null ? null : Math.round(x.floor + 5.5))); if (f.length && f.every((x) => x === null || Math.abs(x) > 3) && c.land >= .4) gone.push({ key: v.key, gated: gated(v.a, v.b) }); }
const list = (l) => l.map((g) => g.key).join(', ');
fs.writeFileSync(process.argv[2], `# QA-020: at the zone lines the game's corridor is gone or filled (Atlas 0.1.15)

Priority 1 of the user tonight: every passage must look like the game, work like it and be walkable.
Method: at all 312 zone lines, two spots on the way in; 24 level rays in the game's own mesh and in the atlas, same spots;
pictures of both (qa-020-examples.jpg, left = game mesh, right = atlas). In the game almost every outdoor zone line is a
narrow walled corridor or tunnel.

## A. The corridor's floor and walls are not there at all: open land instead (${gone.length}), **confirmed**
Open (seamless) lines: ${list(gone.filter((g) => !g.gated))}
Lines with a gate: ${list(gone.filter((g) => g.gated))}

## B. Something sticks into the passage, **confirmed** on pictures
- qeynos - qeynos2 (both lines): a mound of land in the stone street / in the covered passage
- felwithea - felwitheb (both ways): hedge and terrain fill the passage
- halas - everfrost: a rock mass across the corridor
- qeytoqrg - blackburrow: the hill lies over the way into Blackburrow
- swampofnohope - cabeast (second line): a grassy bank inside the city gate passage
- warslikswood - dalnir: open water and sky inside the cave (suspected)

## C. Floor there, walls missing (suspected, check each)
mistmoore-lfaydark, kithicor-commons, frontiermtns-lakeofillomen, frontiermtns-overthere, fieldofbone-swampofnohope,
highpass-eastkarana (QA-017), dreadlands-burningwood, emeraldjungle-fieldofbone

## What to do
Most of A follows from QA-018: the zones lie too far apart or askew, so the two copies of a corridor could not be one.
With the zones placed as measured, keep the corridor (each zone its own side of the zone line) and open the land for it
(walls and roof standing, no terrain inside). For gated lines, keep the corridor up to the gate.
`);
console.log(gone.length, gone.filter((g) => g.gated).length);
