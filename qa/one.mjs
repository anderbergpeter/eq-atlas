// one named, phone and computer, in the current build and an older one
import { phone } from './phone.mjs';
const id = process.argv[2];
const p = await phone('http://localhost:8141/atlas/?q=1&open', 'mid'); const { ev, sleep, shot } = p;
for (const [tag, url] of [['now', 'http://localhost:8141/atlas/'], ['old', 'http://localhost:8141/qa/old/atlas/']]) for (const dev of ['phone', 'desk']) {
  if (dev === 'phone') await p.size('mid'); else { await p.send('Emulation.setTouchEmulationEnabled', { enabled: false }); await p.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' }); await p.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); }
  await p.go(url + '?q=1&open&x=' + tag + dev, "!!window.atlas?.ready && !!window.atlas.mobs?.ready");
  const r = await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); await M.go(e); await s(800); const t0=performance.now(); let f; while(performance.now()-t0<30000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(200) } await s(3000); f=M.out.get(e); const c=atlas.cam.position; return f&&{version: document.querySelector('#about summary').textContent, h:+f.h.toFixed(1), at:[f.pos.x,f.pos.y,f.pos.z].map(v=>Math.round(v)), cam:[c.x,c.y,c.z].map(v=>Math.round(v)), dist: Math.round(c.distanceTo(f.pos))} })()`);
  await shot(`one-${id}-${tag}-${dev}`); console.log(tag, dev, JSON.stringify(r));
}
await p.close(); process.exit(0);
