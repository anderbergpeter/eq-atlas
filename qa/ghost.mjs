// every see-through named on the live site: arrive, then picture it in the middle of a finger drag (phone) or a turn (computer)
import fs from 'node:fs';
import { phone } from './phone.mjs';
const j = JSON.parse(fs.readFileSync('atlas/named/named.json', 'utf8')); const all = Array.isArray(j) ? j : j.named || j.list;
const ids = all.filter((e) => e.look?.ghost).map((e) => e.id).slice(+process.argv[2], +process.argv[2] + +process.argv[3]);
const desk = process.argv[4] === 'desk';
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=2&open';
const p = await phone(url, 'mid'); const { ev, sleep, send, shot } = p;
if (desk) { await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false }); await p.go(url + '&d=1', "!!window.atlas?.ready && !!window.atlas.mobs?.ready"); }
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
console.log(await ev(`document.querySelector('#about summary').textContent.trim()`), ids.length);
for (const id of ids) {
  const r = await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); atlas.ui.hide(); await M.go(e); await s(800); const t0=performance.now(); let f; while(performance.now()-t0<30000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(200) } await s(2200); return !!(f&&f.mesh) })()`);
  await shot(`g33-${desk ? 'd' : 'p'}-${id}-a`);
  if (desk) { await ev(`atlas.rig.gYaw = atlas.rig.yaw + 1.6`); await sleep(250); await shot(`g33-d-${id}-b`); }
  else { await touch('touchStart', [[140, 260]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[140 + i * 14, 260]]); await sleep(30); } await shot(`g33-p-${id}-b`); await touch('touchEnd', []); }
  if (!r) console.log(id, 'not shown');
}
if (p.errors.length) console.log('page errors: ' + p.errors.slice(0, 5).join(' | ').slice(0, 500));
await p.close(); process.exit(0);
