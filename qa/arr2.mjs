// arrive at some named on a phone, picture with the card and without, note where the figure and camera are. IDS=a,b node qa/arr2.mjs
import fs from 'node:fs';
import { phone } from './phone.mjs';
const DIR = 'qa/pics/arr2'; fs.mkdirSync(DIR, { recursive: true });
const p = await phone('https://anderbergpeter.github.io/eq-atlas/atlas/?q=0&open', 'mid'); await p.sleep(3000);
for (const id of process.env.IDS.split(',')) {
  const info = await p.ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); await M.go(e); await s(500); const t0=performance.now(); let f; while(performance.now()-t0<20000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(150) } await s(1500); return { pos: f&&f.pos&&[f.pos.x,f.pos.y,f.pos.z].map(Math.round), h: f&&f.h&&+f.h.toFixed(1), D: Math.round(atlas.rig.D), ver: document.body.innerText.match(/0\\.1\\.\\d+/)?.[0] } })()`);
  let s = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`${DIR}/${id}.jpg`, Buffer.from(s.result.data, 'base64'));
  await p.ev(`(async()=>{ atlas.ui.hide(); await new Promise(r=>setTimeout(r,900)); return 1 })()`);
  s = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`${DIR}/${id}-nocard.jpg`, Buffer.from(s.result.data, 'base64'));
  console.log(id, JSON.stringify(info));
}
await p.close(); process.exit(0);
