// the way between West Commonlands and Kithicor on the public site: walk it both ways, then drop into the hollows along it and try to get out
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
console.log(await P.ev(`JSON.stringify((atlas.exits || []).filter((e) => [e.a, e.b].includes('kithicor') && [e.a, e.b].includes('commons')).map((e) => ({ a: e.a, b: e.b, x: Math.round(e.x), y: Math.round(e.y), z: Math.round(e.z), keys: Object.keys(e).join() })))`));

const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, T = await import('three'); const ex = [-28254, 45, -21866];
  const v = atlas.mobs.list.find((x) => x.zone === 'commons'); await Q.stand('commons', [0, 0, 0]).catch(() => 0); W.p.set(ex[0], 300, ex[2]); await Q.frames(200); Q.hideUI();
  const low = []; for (let dx = -400; dx <= 400; dx += 8) for (let dz = -400; dz <= 400; dz += 8) { const x = ex[0] + dx, z = ex[2] + dz; W.gather(x, z, 4); const land = W.land(x, z), f = W.floor(x, z, land + 1); if (f > -1e8 && land - f > 6) low.push({ x, z, f: +f.toFixed(1), deep: +(land - f).toFixed(1) }); }
  low.sort((a, b) => b.deep - a.deep); const pick = []; for (const q of low) if (pick.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 50)) { pick.push(q); if (pick.length === 8) break; }
  const out = [];
  const put = async (x, y, z) => { W.p.set(x, y, z); W.v?.set(0, 0, 0); await Q.frames(90); };
  for (const s of [-1, 1]) { await put(ex[0] - s * 100, 80, ex[2] + s * 200); const from = [W.p.x, W.p.y, W.p.z].map(Math.round); const g = await Q.go([ex[0] + s * 100, null, ex[2] - s * 200], { D: 5, max: 20000, tries: 4 }); out.push('passage from ' + from + ': ' + g.r + (g.r === 'there' ? '' : ' at ' + [W.p.x, W.p.y, W.p.z].map(Math.round))); }
  for (const q of pick) { await put(q.x, q.f + 1, q.z); const sunk = +(W.p.y - q.f).toFixed(1), at = [W.p.x, W.p.y, W.p.z].map(Math.round); const g = await Q.go([ex[0], null, ex[2]], { D: 4, max: 20000, tries: 3 }); out.push('hollow ' + at + ', ' + q.deep + ' under the land (feet ' + sunk + ' from its floor): ' + g.r + (g.r === 'there' ? '' : ' at ' + [W.p.x, W.p.y, W.p.z].map(Math.round))); }
  return low.length + ' low spots\\n' + out.join('\\n'); })()`);
console.log(r);
P.done();
