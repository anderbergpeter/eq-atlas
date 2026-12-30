// the outer side of the passage: walk at it from outside, and picture it. node qa/fear3.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/fear-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
const IN = [-20961, 24.4, 1058], GATE = [-20962, 29, 1074];
await ev('Q.hideUI()');
await ev(`(async()=>{ await Q.stand('feerrott', [-20950,8,900], {world:true, wait:3000}); atlas.walk._gate=()=>{}; atlas.walk.stop(); while(!atlas.walk.gather(-20950,780,220)) await new Promise(r=>setTimeout(r,200)); return 1 })()`);
// what stands across the passage: the first solid face met going north (-z) from z 900, at chest height
console.log('faces across', await ev(`(()=>{ const W=atlas.walk; W.gather(-20950,780,220); const T=W.T, K=W.K, rows=[]; const hit=(ox,oy,oz,dz,max)=>{ let best=1e9, bk=null; for(let i=0,o=0;i<W.n;i++,o+=12){ const nx=T[o+9],ny=T[o+10],nz=T[o+11]; const q=nz*dz; if(Math.abs(q)<1e-5) continue; const t=(nx*(T[o]-ox)+ny*(T[o+1]-oy)+nz*(T[o+2]-oz))/q; if(t<0||t>max||t>best) continue; const px=ox,py=oy,pz=oz+dz*t; const a=[T[o],T[o+1],T[o+2]], b=[T[o+3],T[o+4],T[o+5]], c=[T[o+6],T[o+7],T[o+8]]; const e=(u,v)=>{ const d=[v[0]-u[0],v[1]-u[1],v[2]-u[2]], p=[px-u[0],py-u[1],pz-u[2]]; return (d[1]*p[2]-d[2]*p[1])*nx+(d[2]*p[0]-d[0]*p[2])*ny+(d[0]*p[1]-d[1]*p[0])*nz }; if(e(a,b)>=-.01&&e(b,c)>=-.01&&e(c,a)>=-.01){ best=t; bk={z:Math.round(pz),K:K[i],n:[+nx.toFixed(1),+ny.toFixed(1),+nz.toFixed(1)]} } } return bk }; for(let x=-20990;x<=-20900;x+=10){ const h=hit(x,11,900,-1,300); rows.push(x+': '+(h?'z '+h.z+' K'+h.K+' n '+h.n:'open')) } return rows.join(' | ') })()`));
for (const x of [-20980, -20970, -20960, -20950, -20940, -20930, -20920]) {
  console.log('north from inside, x', x, await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', [${x},8,850], {world:true, wait:400}); W._gate=()=>{}; for(let i=0;i<200;i++){ W.yaw=0; await Q.frames(1,['KeyW']) } return JSON.stringify([W.p.x,W.p.y,W.p.z].map(Math.round)) })()`), ' south from outside', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', [${x},8,715], {world:true, wait:400}); W._gate=()=>{}; const s=[W.p.x,W.p.y,W.p.z].map(Math.round); for(let i=0;i<120;i++){ W.yaw=Math.PI; await Q.frames(1,['KeyW']) } return JSON.stringify({from:s, to:[W.p.x,W.p.y,W.p.z].map(Math.round)}) })()`));
}
ws.close(); process.exit(0);
