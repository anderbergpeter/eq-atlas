// some ghosts again, after the loading screen is gone, with the figure's place on screen during a drag
import { phone } from './phone.mjs';
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=2&open';
const p = await phone(url, 'mid'); const { ev, sleep, send, shot } = p; await sleep(3000);
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
const where = (id) => ev(`(()=>{const e=atlas.mobs.find(${JSON.stringify(id)}), f=atlas.mobs.out.get(e); const c=atlas.cam; c.updateMatrixWorld(); const v=f.pos.clone(); v.y+=f.h*.5; const d=c.position.distanceTo(f.pos); v.project(c); return {screen:[Math.round((v.x+1)*innerWidth/2), Math.round((1-v.y)*innerHeight/2)], dist:Math.round(d), shown:f.mesh.visible}})()`);
for (const id of process.argv.slice(2)) {
  await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); atlas.ui.hide(); await M.go(e); await s(800); const t0=performance.now(); let f; while(performance.now()-t0<30000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(200) } await s(3000); return 1 })()`);
  console.log(id, 'arrived', JSON.stringify(await where(id))); await shot(`g33-r-${id}-a`);
  await touch('touchStart', [[140, 260]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[140 + i * 14, 260]]); await sleep(30); } await sleep(300); console.log(id, 'dragged', JSON.stringify(await where(id))); await shot(`g33-r-${id}-b`); await touch('touchEnd', []); await sleep(1500);
}
await p.close(); process.exit(0);
