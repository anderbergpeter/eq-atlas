// walking with a slow processor, as it is and with hollow.level() looking only at the entries that have a level
import { ev, send, sleep, start, stop, out } from './perf.mjs';
await start(); await sleep(3000); await ev("atlas.go('commons')"); await sleep(10000); await ev("atlas.ui.hide(); document.querySelector('#b-walk').click()"); await sleep(5000);
out({ entries: await ev('atlas.hollow.l.length'), withLevel: await ev('atlas.hollow.l.filter(g=>g.level).length') });
await ev(`window.__t=[]; {let l; const f=(t)=>{ if(l) __t.push(t-l); l=t; requestAnimationFrame(f)}; requestAnimationFrame(f)}`);
await send('Emulation.setCPUThrottlingRate', { rate: +process.argv[3] || 4 });
const home = await ev('[atlas.walk.pos.x, atlas.walk.pos.y, atlas.walk.pos.z, atlas.rig.yaw]');
for (const cure of [false, true, false, true]) {
  await ev(`{const h=atlas.hollow; if(!h.__orig) h.__orig=h.level; const L=h.l.filter(g=>g.level).map(g=>g.level); h.level=${cure} ? (x,z)=>{for(const g of L) if(x>g[0]&&x<g[2]&&z>g[1]&&z<g[3]) return g[4]; return -1e9} : h.__orig; atlas.quality!==2&&atlas.setQuality(2)}`);
  await ev(`atlas.walk.pos.set(${home[0]},${home[1]},${home[2]})`); await sleep(2500);
  await ev('__t.length=0; atlas.walk.stick=[0,-1]; window.__i=setInterval(()=>dispatchEvent(new Event("pointermove")),200)'); await sleep(9000); await ev('atlas.walk.stick=[0,0]; clearInterval(__i)');
  out({ cure, ...(await ev(`(()=>{const s=__t.slice().sort((a,b)=>a-b), all=__t.reduce((a,b)=>a+b,0); return { fps: Math.round(__t.length/all*1000), worst5pctMs: Math.round(s[s.length*.95|0]), freezesOver100ms: __t.filter(x=>x>100).length, longestMs: Math.round(s[s.length-1]), level: atlas.quality }})()`)) });
}
await stop(); process.exit(0);
