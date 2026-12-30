import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go();
console.log(await P.ev(`atlas.exits.filter((e) => [['qeynos2','qeytoqrg'],['qrg','qeytoqrg'],['qey2hh1','qeytoqrg']].some(([x, y]) => (e.a === x && e.b === y) || (e.a === y && e.b === x))).map((e) => e.a + '>' + e.b + ' world ' + [e.x, e.y, e.z].map(Math.round) + ' gates ' + JSON.stringify(e.gates?.map((g) => ({ k: g.k, box: g.box?.map(Math.round) })) || [])).join('\\n')`));
console.log(await P.ev(`JSON.stringify(Object.fromEntries(['qeynos2','qeytoqrg','qrg','qey2hh1'].map((z) => [z, atlas.W.zones[z].off.map(Math.round)])))`));
P.done();
