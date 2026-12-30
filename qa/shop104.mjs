// a spread of the shopkeepers: fly to each, then land on foot beside them
import fs from 'node:fs';
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go();
const settle = async () => { await P.sleep(900); for (let i = 0; i < 100 && (await P.ev('!!(atlas.rig.anim || atlas.busy || atlas.structs.busy || atlas.terrain.pending.size)')) === true; i++) await P.sleep(150); await P.sleep(900); };
const total = await P.ev(`atlas.mobs.list.filter((e) => e.shop).length`); const ids = JSON.parse(await P.ev(`JSON.stringify(atlas.mobs.list.filter((e) => e.shop).sort((a, b) => a.zone.localeCompare(b.zone) || a.id.localeCompare(b.id)).map((e) => e.id))`));
const pick = []; for (let i = 3; i < ids.length && pick.length < 40; i += Math.floor(ids.length / 40)) pick.push(ids[i]);
console.log('shopkeepers', total, 'sample', pick.length); fs.writeFileSync('qa/shop104.jsonl', '');
for (const id of pick) {
  await P.ev(`atlas.walk.on && atlas.walk.stop(); atlas.mobs.go(atlas.mobs.list.find((e) => e.id === ${JSON.stringify(id)}))`); await settle();
  const a = await P.ev(`(async () => { const A = atlas, e = A.mobs.list.find((x) => x.id === ${JSON.stringify(id)}), f = A.mobs.out.get(e), c = A.cam.position, V = c.constructor; const r = { id: e.id, zone: e.zone, mode: A.mode, drawn: !!f?.mesh }; if (f?.mesh) { let s = ''; for (const h of [.9, .6, .3]) { const to = new V(f.pos.x, f.pos.y + f.h * h, f.pos.z), d = to.distanceTo(c); s += await A.walk.sees({ origin: c.clone(), direction: to.clone().sub(c).normalize() }, d - Math.min(4, f.h * .4)) ? 1 : 0; } r.seen = s; r.y = f.pos.y; } return r; })()`);
  await P.ev(`atlas.ui.bW.click()`); await settle();
  const b = await P.ev(`(() => { const A = atlas, W = A.walk, e = A.mobs.list.find((x) => x.id === ${JSON.stringify(id)}), f = A.mobs.out.get(e); if (!W.on) return { walk: false }; const r = { walk: true, away: f ? Math.round(Math.hypot(W.p.x - f.pos.x, W.p.z - f.pos.z)) : null, dy: f ? Math.round(W.p.y - f.pos.y) : null, sign: document.querySelector('#ask')?.hidden ? '' : document.querySelector('#ask')?.textContent }; if (f) { const fl = W.floor(f.pos.x, f.pos.z, f.pos.y + 3); r.under = fl < -1e8 ? (A.mode === 'world' ? Math.round(f.pos.y - A.terrain.height(f.pos.x, f.pos.z)) : 'nofloor') : Math.round(f.pos.y - fl); } return r; })()`);
  const rec = { ...a, ...b }; fs.appendFileSync('qa/shop104.jsonl', JSON.stringify(rec) + '\n');
  if (!rec.drawn || /0.*0/.test(rec.seen || '') || rec.under === 'nofloor' || Math.abs(rec.under) > 4 || Math.abs(rec.dy) > 8 || rec.away > 40 || !rec.walk) { console.log('LOOK', JSON.stringify(rec)); await P.shot('shop-' + id); }
}
console.log('done');
P.done();
