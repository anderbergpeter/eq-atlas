// the same named in 0.1.32 (left, local copy) and 0.1.33 (right, live): node pair.mjs <phone|desk> id...
import { phone } from './phone.mjs';
const [dev, ...ids] = process.argv.slice(2);
const sites = { 32: 'http://localhost:8141/qa/old/atlas/', 33: 'https://anderbergpeter.github.io/eq-atlas/atlas/' };
const p = await phone('http://localhost:8141/atlas/?q=0', 'mid'); const { ev, sleep, send, shot } = p;
if (dev === 'desk') { await send('Emulation.setTouchEmulationEnabled', { enabled: false }); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false }); }
for (const [v, url] of Object.entries(sites)) {
  await p.go(url + '?q=3&open&v=' + v + dev, "!!window.atlas?.ready && !!window.atlas.mobs?.ready && !!document.querySelector('#intro')?.classList.contains('gone')"); await sleep(2500);
  console.log(await ev(`document.querySelector('#about summary').textContent.trim()`));
  for (const id of ids) {
    await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); atlas.ui.hide(); await M.go(e); await s(800); const t0=performance.now(); let f; while(performance.now()-t0<30000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(200) } await s(2500); return 1 })()`);
    await shot(`pr-${dev}-${id}-${v}`);
  }
}
if (p.errors.length) console.log('page errors: ' + p.errors.slice(0, 5).join(' | ').slice(0, 500));
await p.close(); process.exit(0);
