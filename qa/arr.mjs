// arrival only, on a phone: fly to each named with a roof and keep the picture. node qa/arr.mjs
import fs from 'node:fs';
import { phone } from './phone.mjs';
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=0&open'; const DIR = 'qa/pics/arr'; fs.mkdirSync(DIR, { recursive: true });
let p, n = 0; const open = async () => { p = await phone(url, 'mid'); await p.sleep(3000); };
await open();
const all = await p.ev(`atlas.mobs.list.filter((e)=>!e.open || e.low || e.roof<60).map((e)=>e.id)`);
const ids = all.filter((i) => !fs.existsSync(`${DIR}/${i}.jpg`));
console.log('with a roof', all.length, 'to do', ids.length);
for (const id of ids) {
  if (++n % 120 === 0) { await p.close(); await open(); }
  await p.ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); atlas.ui.hide(); await M.go(e); await s(500); const t0=performance.now(); let f; while(performance.now()-t0<20000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(150) } await s(1200); return 1 })()`);
  const s = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 65 }); fs.writeFileSync(`${DIR}/${id}.jpg`, Buffer.from(s.result.data, 'base64'));
}
await p.close(); console.log('done'); process.exit(0);
