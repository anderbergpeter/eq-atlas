// one named fresh on the live site: arrive, wait, one drag; what the card, the camera and the figure do
import { phone } from './phone.mjs';
const id = process.argv[2], tag = process.argv[3] || 'x';
const url = (process.env.SITE || 'https://anderbergpeter.github.io/eq-atlas/atlas/') + '?q=2&open';
const p = await phone(url, 'mid'); const { ev, sleep, send, shot } = p; await sleep(3000);
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
const st = () => ev(`(()=>{const e=atlas.mobs.find(${JSON.stringify(id)}), f=atlas.mobs.out.get(e), c=atlas.cam.position; return {card: document.querySelector('#panel').hidden ? null : document.querySelector('#panel h2')?.textContent, goal: atlas.mobs.goal?.id, hold: !!atlas.rig.hold, out: !!f, dist: f && Math.round(c.distanceTo(f.pos)), cam:[c.x,c.y,c.z].map(Math.round), zoneIn: atlas.zoneIn, D: Math.round(atlas.rig.D)}})()`);
console.log('in data', await ev(`!!atlas.mobs.find(${JSON.stringify(id)})`), await ev(`document.querySelector('#about summary').textContent.trim()`));
await ev(`atlas.mobs.go(atlas.mobs.find(${JSON.stringify(id)}))`);
for (const t of [2, 4, 8]) { await sleep(t === 2 ? 3000 : (t / 2) * 1000); console.log('after ~', t, JSON.stringify(await st())); } await shot(`${tag}-a`);
await touch('touchStart', [[140, 260]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[140 + i * 14, 260]]); await sleep(30); } await touch('touchEnd', []); await sleep(2000);
console.log('after drag', JSON.stringify(await st())); await shot(`${tag}-b`);
await p.close(); process.exit(0);
