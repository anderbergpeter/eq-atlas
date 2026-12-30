// frame rate while turning at each graphics level, and the time to a second visit
import { ev, send, sleep, start, stop, out } from './perf.mjs';
out({ firstVisitSeconds: await start() }); await sleep(3000);
await ev(`window.__t=[]; {let l; const f=(t)=>{ if(l) __t.push(t-l); l=t; requestAnimationFrame(f)}; requestAnimationFrame(f)}`);
for (const [view, act] of [['whole world', ''], ['Qeynos', "atlas.go('qeynos')"], ['Kael', "atlas.go('kael')"]]) {
  if (act) { await ev(act); await sleep(12000); }
  const fps = [];
  for (let q = 0; q <= 4; q++) {
    await ev(`atlas.setQuality(${q})`); await sleep(5000);
    await ev('__t.length=0; window.__i=setInterval(()=>{atlas.rig.gYaw+=.03; dispatchEvent(new Event("pointermove"))},30)'); await sleep(4000); await ev('clearInterval(__i)');
    fps.push(await ev(`(()=>{const s=__t.slice().sort((a,b)=>a-b); return { level: ${q}, now: atlas.quality, fps: Math.round(1000*__t.length/__t.reduce((a,b)=>a+b,0)), worst5pctMs: Math.round(s[s.length*.95|0]) }})()`));
  }
  out({ view, fps });
}
await ev('atlas.setQuality(2)'); await ev('atlas.home()'); await sleep(3000);
for (let n = 1; n <= 2; n++) { await send('Page.navigate', { url: 'about:blank' }); await sleep(2000); out({ repeatVisit: n, readySeconds: await start() }); await sleep(3000); }
await stop(); process.exit(0);
