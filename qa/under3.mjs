// towns: land one can walk on that lies under a floor (seen from below), and can one walk in there from beside it? TOWNS=a,b node qa/under2.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(2000); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await ev('window.V.version'));
fs.mkdirSync('qa/pics/voids', { recursive: true });
for (const town of process.env.TOWNS.split(',')) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, I=A.SI['${town}'], s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(!I) return 'no such zone'; const S=8, B=240, NONE=-1e8; const found=[], seen=[]; let cand=0, checked=0;
    const g=async(x,z,r)=>{ for(let k=0;k<200&&!W.gather(x,z,r);k++) await s(5); };
    const roofed=(x,z,h)=>{ let up=1e9, down=1e9; for(let i=0,o=0;i<W.n;i++,o+=12){ const n=W.T[o+10]; if(W.K[i]||Math.abs(n)<.55) continue; const y=W._y(o,x,z); if(!(y>h+2.4)||y>h+18) continue; if(n>0) up=Math.min(up,y); else down=Math.min(down,y); } return up<down-.01&&up<1e9 ? up : 0; };
    for(let bx=I.min[0]; bx<I.max[0]; bx+=B) for(let bz=I.min[2]; bz<I.max[2]; bz+=B){
      A.walk.stop(); await Q.idle(); if(A.mode!=='world') await A.leave(); A.ground(); A.rig.setFree(false); A.rig.fly(bx+B/2,bz+B/2,120,{dur:0}); await s(700); await W._ready(bx+B/2,bz+B/2); await s(200);
      const list=[];
      for(let x=bx+S/2;x<bx+B&&x<I.max[0];x+=S) for(let z=bz+S/2;z<bz+B&&z<I.max[2];z+=S){ const h=A.land(x,z); if(!(h>NONE)) continue; await g(x,z,1); if(!(W.land(x,z,h)>NONE)) continue; const up=roofed(x,z,h); if(!up) continue; if(W.floor(x,z,h+2.4)>h-3) continue; cand++;
        if(seen.some(q=>Math.hypot(q[0]-x,q[1]-z)<60)||list.some(q=>Math.hypot(q.x-x,q.z-z)<60)) continue;
        for(const [dx,dz] of [[S,0],[-S,0],[0,S],[0,-S]]){ const nx=x+dx, nz=z+dz; await g(nx,nz,1); const nh=A.land(nx,nz); if(!(W.land(nx,nz,nh)>NONE)||roofed(nx,nz,nh)||Math.abs(nh-h)>4||W.floor(nx,nz,nh+2.4)>nh+.6) continue; list.push({x,z,h,up,from:[nx,nh,nz]}); break; } }
      for(const c of list){ if(checked>=60) break; checked++; seen.push([c.x,c.z]);
        const [nx,ny,nz]=c.from; W.stop(); await Q.idle(); await W.start(); for(let i=0;i<60&&(!A.rig.foot||W.glide);i++) await s(100); const g0=W._gate; W._gate=()=>{}; W.rung=null; W.p.set(nx,ny+.3,nz); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; await Q.frames(10); if(!W.ground||Math.abs(W.p.y-ny)>3){ W._gate=g0; continue; } const s0=W.p.clone(); W.yaw=Math.atan2(-(c.x-W.p.x),-(c.z-W.p.z)); let hit=null;
        for(let f=0;f<60;f++){ await Q.frames(1,['KeyW']); const p=W.p; if(W.ground && Math.abs(p.y-A.land(p.x,p.z))<.6 && Math.hypot(p.x-s0.x,p.z-s0.z)>6){ await g(p.x,p.z,3); const u=roofed(p.x,p.z,p.y); if(u && !(W.floor(p.x,p.z,p.y+.6)>p.y-3)){ hit={at:[p.x,p.y,p.z].map(Math.round), room:Math.round((u-p.y)*10)/10}; break; } } if(s0.y-p.y>40){ hit={fell:true, at:[p.x,p.y,p.z].map(Math.round)}; break; } }
        W._gate=g0; if(hit){ const o=A.W.zones['${town}'], k=o.turn?1:-1; hit.from=[s0.x,s0.y,s0.z].map(Math.round); hit.loc=[Math.round(k*(hit.at[2]-o.off[1])), Math.round(k*(hit.at[0]-o.off[0]))]; found.push(hit); } }
    }
    W.stop(); window.__f=found.filter(h=>!h.fell).concat(found.filter(h=>h.fell)); return {cand, checked, walkedIn:found.length, found:found.slice(0,6)} })()`);
  console.log(town, JSON.stringify(r));
  for (let n = 0; n < Math.min(2, r?.walkedIn || 0); n++) { await ev(`(async()=>{ const A=atlas,W=A.walk,h=window.__f[${n}], s=(ms)=>new Promise(r=>setTimeout(r,ms)); await Q.stand('${town}',h.at,{world:true,wait:1500}); const g0=W._gate; W._gate=()=>{}; W.p.set(h.at[0],h.at[1]+.3,h.at[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.yaw=Math.atan2(-(h.at[0]-h.from[0]),-(h.at[2]-h.from[2])); W.pitch=.25; await Q.frames(20); await Q.draw(1500); W._gate=g0; return 1 })()`); const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); if (sh.result) fs.writeFileSync(`qa/pics/voids/${town}-${n}.jpg`, Buffer.from(sh.result.data, 'base64')); }
}
ws.close(); process.exit(0);
