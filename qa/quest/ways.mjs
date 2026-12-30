// hold forward straight down the middle at both ends of the ways, without planning round anything
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(640, 360); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const pairs = [['eastwastes', 'kael'], ['skyshrine', 'westwastes'], ['skyshrine', 'wakening'], ['cabwest', 'warslikswood'], ['cabwest', 'lakeofillomen'], ['cabeast', 'swampofnohope'], ['cabeast', 'fieldofbone'], ['butcher', 'gfaydark']];
console.log(await P.ev(`JSON.stringify(atlas.exits.filter((e) => ${JSON.stringify(pairs)}.some(([a, b]) => (e.a === a && e.b === b) || (e.a === b && e.b === a)) || /^cab/.test(e.a) || /^cab/.test(e.b)).map((e) => ({ a: e.a, b: e.b, k: e.k || '', at: [e.x, e.y, e.z].map(Math.round), box: (e.gates || []).map((g) => g.box && g.box.map(Math.round)).filter(Boolean)[0] || null })))`));
P.done();
