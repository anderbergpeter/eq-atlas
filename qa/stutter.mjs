// how much the atlas stalls: node stutter.mjs <url> <rate> [phone]   rate = how many times slower the processor
import { ev, send, sleep, start, stop, out } from './perf.mjs';
const rate = +process.argv[3] || 1, phone = process.argv[4] === 'phone';
if (phone) { await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); }
await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Emulation.setCPUThrottlingRate', { rate });
const ready = await start(); await sleep(4000);
out({ rate, phone, readySeconds: ready, level: await ev('atlas.quality'), version: await ev("fetch('version.json').then(r=>r.json()).then(j=>j.version)") });
await ev(`window.__t=[]; {let l; const f=(t)=>{ if(l) __t.push(t-l); l=t; requestAnimationFrame(f)}; requestAnimationFrame(f)}`);
const run = async (name, act, secs) => {
  await ev('__t.length=0'); if (act) await ev(`{${act}}`); await sleep(secs * 1000); await ev('clearInterval(window.__i)');
  out({ name, ...(await ev(`(()=>{const t=__t.slice(), s=t.slice().sort((a,b)=>a-b), all=t.reduce((a,b)=>a+b,0), slow=t.filter(x=>x>100); return { fps: Math.round(t.length/all*1000), typicalMs: Math.round(s[s.length>>1]), worst5pctMs: Math.round(s[s.length*.95|0]), freezesOver100ms: slow.length, over500ms: t.filter(x=>x>500).length, longestMs: Math.round(s[s.length-1]), frozenShare: Math.round(slow.reduce((a,b)=>a+b,0)/all*100) + ' %', level: atlas.quality }})()`)) });
};
const turn = 'window.__i=setInterval(()=>{atlas.rig.gYaw+=.03; atlas.rig.rest; dispatchEvent(new Event("pointermove"))},30)';
await run('turning, whole world', turn, 6);
await run('flying to Qeynos', "atlas.go('qeynos')", 12);
await run('turning, over Qeynos', turn, 6);
await ev("atlas.go('commons')"); await sleep(10000); await ev("atlas.ui.hide(); document.querySelector('#b-walk').click()"); await sleep(4000);
await run('walking the Commonlands', 'atlas.walk.stick=[0,-1]; window.__i=setInterval(()=>dispatchEvent(new Event("pointermove")),200)', 10);
await ev("atlas.walk.stick=[0,0]; document.querySelector('#b-walk').click()"); await sleep(1000);
await run('flying to Lord Nagafen', "atlas.mobs.go(atlas.mobs.find('lord-nagafen'))", 12);
await run('flying to Kael', "atlas.ui.hide(); atlas.go('kael')", 14);
await stop(); process.exit(0);
