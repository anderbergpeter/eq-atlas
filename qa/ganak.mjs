// Emperor Ganak on the live site, computer and phone, from the arrival view and turned
import { phone } from './phone.mjs';
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=2&open';
const p = await phone(url, 'mid'); const { ev, sleep, send, shot } = p;
for (const dev of ['phone', 'desk']) {
  if (dev === 'desk') { await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await p.go(url + '&d=1', "!!window.atlas?.ready && !!window.atlas.mobs?.ready"); }
  console.log(dev, await ev(`(async()=>{ const M=atlas.mobs, e=M.list.find(x=>/emperor ganak/i.test(x.name)), s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(!e) return 'not in data'; await M.go(e); await s(800); const t0=performance.now(); let f; while(performance.now()-t0<30000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(200) } await s(3000); f=M.out.get(e); const c=atlas.cam.position; return f&&JSON.stringify({id:e.id, v:document.querySelector('#about summary').textContent.trim(), h:+f.h.toFixed(1), at:[f.pos.x,f.pos.y,f.pos.z].map(Math.round), dist:Math.round(c.distanceTo(f.pos))}) })()`));
  await shot(`ganak-${dev}`);
  for (const [i, turn] of [1.2, 2.4].entries()) { await ev(`atlas.rig.yaw += ${turn}; atlas.rig.gYaw = atlas.rig.yaw`); await sleep(1500); await shot(`ganak-${dev}-${i + 1}`); }
}
await p.close(); process.exit(0);
