// one passage from deep in one zone to deep in the other, both ways: walk it with the real walking code, measure floor and walls, picture it
// node passage.mjs a b [reach]
import fs from 'node:fs';
const [A, B, reach = '500'] = process.argv.slice(2);
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const r = await ev(`(async()=>{ const a=atlas, W=a.walk, Z=a.W.zones;
  const e=a.exits.find(x=>x.a===${JSON.stringify(A)}&&x.b===${JSON.stringify(B)}&&x.k!=='boat'), f=a.exits.find(x=>x.a===${JSON.stringify(B)}&&x.b===${JSON.stringify(A)}&&x.k!=='boat'); if(!e||!f) return 'no signs';
  W._gate=()=>{};
  const deep=async(sg,zone,away)=>{ await Q.stand(zone,[sg.x,sg.y,sg.z],{world:true,wait:2000}); let ux=sg.x-away.x, uz=sg.z-away.z; if(Math.hypot(ux,uz)<20){ux=Z[zone].off[0]-Z[zone===e.a?e.b:e.a].off[0]; uz=Z[zone].off[1]-Z[zone===e.a?e.b:e.a].off[1]} const l=Math.hypot(ux,uz); ux/=l; uz/=l; let best=null; for(const t of [0,.7,-.7,1.4,-1.4]){ const vx=ux*Math.cos(t)-uz*Math.sin(t), vz=ux*Math.sin(t)+uz*Math.cos(t); const q=await Q.plan([sg.x+vx*${+reach},null,sg.z+vz*${+reach}],{D:8,max:9000,tol:20,drop:14}); const end=q.path[q.path.length-1]; const d=Math.hypot(end[0]-sg.x,end[2]-sg.z); if(!best||d>best.d) best={d,end,path:q.path}; if(d>${+reach}*.9) break } return best };
  const pa=await deep(e,e.a,f), pb=await deep(f,f.a,e);
  await Q.stand(e.a,pa.end,{world:true,wait:2000});
  const q=await Q.plan(pb.end,{D:8,max:60000,tol:16,ytol:20,drop:14});
  window.__path=q.path;
  // every 3 units along the way
  const pts=[]; for(let i=1;i<q.path.length;i++){ const p=q.path[i-1], n=q.path[i], L=Math.hypot(n[0]-p[0],n[2]-p[2]), k=Math.max(1,Math.round(L/3)); for(let s=0;s<k;s++) pts.push([p[0]+(n[0]-p[0])*s/k, p[1]+(n[1]-p[1])*s/k, p[2]+(n[2]-p[2])*s/k]) }
  const floorAt=(x,z,y)=>Math.max(W.floor(x,z,y),W.land(x,z,y));
  let y=pts[0][1]; const floor=[], steps=[], sides=[];
  for(let i=0;i<pts.length;i++){ const [x,,z]=pts[i]; await Q.gather(x,z,30); const nf=floorAt(x,z,y+6); if(i && Math.abs(nf-y)>3.2) steps.push({at:Math.round(i*3), dy:+(nf-y).toFixed(1), loc:Q.local(Math.hypot(x-e.x,z-e.z)<Math.hypot(x-f.x,z-f.z)?e.a:e.b,[x,nf,z]).map(Math.round)}); y=nf; floor.push(nf);
    if(i%5===0){ const j=Math.min(pts.length-1,i+4), h=Math.max(0,i-4); let dx=pts[j][0]-pts[h][0], dz=pts[j][2]-pts[h][2]; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; const side=[]; for(const s of [1,-1]){ const nx=-dz*s, nz=dx*s; let found=null, px=x, pz=z; await Q.gather(x+nx*120,z+nz*120,130); for(let o=4;o<=240;o+=4){ const sx=x+nx*o, sz=z+nz*o; if(W.cross(px,pz,sx,sz,y+4)&&W.cross(px,pz,sx,sz,y+9)){found={o,by:'wall'};break} const sf=floorAt(sx,sz,y+40); if(sf-y>18){found={o,by:'rise'};break} px=sx; pz=sz } side.push(found) } sides.push({at:i*3, l:side[0], r:side[1], loc:[Math.round(x),Math.round(y),Math.round(z)]}) } }
  // walk it with the real code, both ways
  const run=async(path,from,z)=>{ await Q.stand(z,from,{world:true,wait:2000}); const w=await Q.follow(path,{}); const p=Q.pos(); const last=path[path.length-1]; return {result:w.r??w.ok??w, walked:w.walked, short:Math.round(Math.hypot(W.p.x-last[0],W.p.z-last[2])), ev:(w.ev||[]).slice(0,4)} };
  const go=await run(q.path,pa.end,e.a); const back=await run(q.path.slice().reverse(),pb.end,f.a);
  const open=sides.filter(s=>!s.l||!s.r), w=sides.filter(s=>s.l&&s.r).map(s=>s.l.o+s.r.o).sort((a,b)=>a-b);
  window.__shots=[]; for(let k=0;k<6;k++){ const i=Math.floor(q.path.length*(k+.5)/6); window.__shots.push([q.path[i], q.path[Math.min(q.path.length-1,i+4)], Math.hypot(q.path[i][0]-e.x,q.path[i][2]-e.z)<Math.hypot(q.path[i][0]-f.x,q.path[i][2]-f.z)?e.a:f.a]) }
  return { found:q.ok, shortOfGoal:q.short, deepA:Math.round(pa.d), deepB:Math.round(pb.d), length:pts.length*3, go, back, climb:[Math.round(Math.min(...floor)),Math.round(Math.max(...floor))], steps:steps.length, stepList:steps.slice(0,8), samples:sides.length, openSides:open.length, openAt:open.slice(0,10).map(s=>[s.at,s.l?s.l.o:null,s.r?s.r.o:null,s.loc]), width: w.length?{min:w[0],mid:w[w.length>>1],max:w[w.length-1]}:null };
})()`);
console.log(A, B, JSON.stringify(r));
if (typeof r === 'object') for (let k = 0; k < 6; k++) {
  await ev(`(async()=>{ const [p,n,z]=window.__shots[${k}]; const W=atlas.walk; W._gate=()=>{}; await Q.stand(z,p,{world:true,wait:600}); W.yaw=Math.atan2(-(n[0]-p[0]),-(n[2]-p[2])); W.pitch=.05; await Q.frames(6); await Q.draw(1500); return 1 })()`);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/way-${A}-${B}-${k}.jpg`, Buffer.from(s.result.data, 'base64'));
}
ws.close(); process.exit(0);
