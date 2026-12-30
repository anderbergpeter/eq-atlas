// does the figure itself show? each named: arrive, picture with and without the figure; long drag round, the same again. node qa/vis.mjs
// env: IDS=a,b  OUT=file  (default: every named with a roof, then the rest)
import fs from 'node:fs';
import { phone } from './phone.mjs';
const OUT = process.env.OUT || 'qa/vis-0140.jsonl'; const done = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id) : []);
const url = 'https://anderbergpeter.github.io/eq-atlas/atlas/?q=0&open'; fs.mkdirSync('qa/pics/vis', { recursive: true });
let p, ids, n = 0;
const open = async () => { p = await phone(url, 'mid'); await p.sleep(3000); };
await open();
ids = process.env.IDS ? process.env.IDS.split(',') : (await p.ev(`[...atlas.mobs.list].sort((a,b)=>((!a.open||a.low||a.roof<60)?0:1)-((!b.open||b.low||b.roof<60)?0:1)).map((e)=>e.id)`));
ids = ids.filter((i) => !done.has(i));
console.log('to do', ids.length);
for (const id of ids) {
  if (++n % 120 === 0) { await p.close(); await open(); }
  const { ev, sleep, send } = p;
  const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
  const st = () => ev(`(()=>{const e=atlas.mobs.find(${JSON.stringify(id)}), f=atlas.mobs.out.get(e); if(!f) return null; return {d:Math.round(atlas.cam.position.distanceTo(f.pos)), h:+f.h.toFixed(1)}})()`);
  const snap = async () => (await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).result.data;
  // paint the figure bright pink for a moment and count the pink that appears above the card
  const paint = (on) => ev(`(()=>{const f=atlas.mobs.out.get(atlas.mobs.find(${JSON.stringify(id)})); f?.mesh?.traverse((o)=>{ for(const m of [].concat(o.material||[])){ if(${on}){ if(!m.__qa) m.__qa={c:m.color?.clone(), e:m.emissive?.clone(), map:m.map, em:m.emissiveMap, ei:m.emissiveIntensity, vc:m.vertexColors}; m.color?.set('#ff00ff'); m.emissive?.set('#ff00ff'); m.emissiveIntensity=1; m.map=null; m.emissiveMap=null; m.vertexColors=false } else if(m.__qa){ const q=m.__qa; if(q.c) m.color.copy(q.c); if(q.e) m.emissive.copy(q.e); m.map=q.map; m.emissiveMap=q.em; m.emissiveIntensity=q.ei; m.vertexColors=q.vc; delete m.__qa } m.needsUpdate=true } }); return 1})()`);
  const pink = (d) => ev(`(async()=>{ const I=await new Promise(r=>{const i=new Image(); i.onload=()=>r(i); i.src='data:image/jpeg;base64,'+${JSON.stringify(d)}}); const w=195,h=205, c=document.createElement('canvas'); c.width=w;c.height=h; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(I,0,0,I.width,I.height*410/844,0,0,w,h); const x=g.getImageData(0,0,w,h).data; let n=0; for(let k=0;k<x.length;k+=4) if(x[k]-x[k+1]>50&&x[k+2]-x[k+1]>50) n++; return +(100*n/(w*h)).toFixed(2) })()`);
  const seen = async () => {
    const a = await snap(); await paint(true); await sleep(900); const b = await snap(); await paint(false); await sleep(300);
    return { share: +((await pink(b)) - (await pink(a))).toFixed(2), pic: a };
  };
  await ev(`(async()=>{ const M=atlas.mobs, e=M.find(${JSON.stringify(id)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); atlas.ui.hide(); await M.go(e); await s(500); const t0=performance.now(); let f; while(performance.now()-t0<20000){ f=M.out.get(e); if(f&&f.mesh&&!atlas.busy&&!atlas.rig.anim) break; await s(150) } await s(900); return 1 })()`);
  const a = await st(); const va = await seen();
  await touch('touchStart', [[330, 260]]); for (let i = 1; i <= 16; i++) { await touch('touchMove', [[330 - i * 17, 260]]); await sleep(30); } await touch('touchEnd', []); await sleep(1500);
  const c = await st(); const vc = await seen();
  if (va.share < 1) fs.writeFileSync(`qa/pics/vis/${id}-a.jpg`, Buffer.from(va.pic, 'base64'));
  if (vc.share < 1) fs.writeFileSync(`qa/pics/vis/${id}-c.jpg`, Buffer.from(vc.pic, 'base64'));
  const v = await ev(`fetch('../atlas/version.json?'+Date.now()).then(r=>r.json()).then(j=>j.version)`);
  fs.appendFileSync(OUT, JSON.stringify({ id, v, a, c, seenA: va.share, seenC: vc.share }) + '\n');
}
await p.close(); console.log('done'); process.exit(0);
