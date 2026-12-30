// every named with a roof over it, on a phone: fly there, one sideways drag, does the camera come in or lose the figure?
// two drags and a picture: node sweep2.mjs     results: qa/sweep-0136.jsonl (skips ids already there)
import fs from 'node:fs';
import { phone } from './phone.mjs';
const OUT = 'qa/sweep-0136.jsonl'; const done = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id) : []);
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=0&open';
let p, ids, n = 0;
const open = async () => { p = await phone(url, 'mid'); await p.sleep(3000); };
await open();
ids = (await p.ev(`atlas.mobs.list.filter((e)=>!e.open || e.low || e.roof<60).map((e)=>e.id)`)).filter((i) => !done.has(i));
console.log('with a roof', ids.length + done.size, 'to do', ids.length);
for (const id of ids) {
  if (++n % 120 === 0) { await p.close(); await open(); }
  const { ev, sleep, send } = p;
  const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
  const st = () => ev(`(()=>{const e=atlas.mobs.find(${JSON.stringify(id)}), f=atlas.mobs.out.get(e); if(!f) return null; const c=atlas.cam; c.updateMatrixWorld(); const v=f.pos.clone(); v.y+=f.h*.5; const d=c.position.distanceTo(f.pos); v.project(c); return {d:Math.round(d), h:+f.h.toFixed(1), x:Math.round((v.x+1)*innerWidth/2), y:Math.round((1-v.y)*innerHeight/2), z:v.z<1, hold:!!atlas.rig.hold}})()`);
  await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); atlas.ui.hide(); await M.go(e); await s(500); const t0=performance.now(); let f; while(performance.now()-t0<20000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(150) } await s(900); return 1 })()`);
  const a = await st();
  await touch('touchStart', [[140, 260]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[140 + i * 8, 260]]); await sleep(30); } await touch('touchEnd', []); await sleep(1200);
  const b = await st();
  // a long drag back the other way: more than half a turn round the figure
  await touch('touchStart', [[330, 260]]); for (let i = 1; i <= 16; i++) { await touch('touchMove', [[330 - i * 17, 260]]); await sleep(30); } await touch('touchEnd', []); await sleep(1500);
  const c = await st();
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/sweep/${id}.jpg`, Buffer.from(shot.result.data, 'base64'));
  const v = await ev(`fetch('../atlas/version.json?'+Date.now()).then(r=>r.json()).then(j=>j.version)`);
  fs.appendFileSync(OUT, JSON.stringify({ id, v, a, b, c }) + '\n');
}
await p.close(); console.log('done'); process.exit(0);
