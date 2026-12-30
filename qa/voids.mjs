// in the seven paved towns: places where neither land nor a floor holds one, next to ground one walks on. Then walk into them. node qa/voids.mjs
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
for (const town of (process.env.TOWNS || 'rivervale,grobb,oggok,crushbone,cazicthule,cabeast,cabwest').split(',')) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, I=A.SI['${town}'], s=(ms)=>new Promise(r=>setTimeout(r,ms)); const S=8, B=240, NONE=-1e8; const bad=[], seen=[]; let cand=0, checked=0;
    const g=async(x,z,r)=>{ for(let k=0;k<400&&!W.gather(x,z,r);k++) await s(5); };
    for(let bx=I.min[0]; bx<I.max[0]; bx+=B) for(let bz=I.min[2]; bz<I.max[2]; bz+=B){
      A.walk.stop(); await Q.idle(); if(A.mode!=='world') await A.leave(); A.ground(); A.rig.setFree(false); A.rig.fly(bx+B/2,bz+B/2,120,{dur:0}); await s(1200); await W._ready(bx+B/2,bz+B/2); await s(300);
      const list=[];
      for(let x=bx+S/2;x<bx+B&&x<I.max[0];x+=S) for(let z=bz+S/2;z<bz+B&&z<I.max[2];z+=S){ const h=A.land(x,z); if(!(h>NONE)) continue; await g(x,z,1); if(W.land(x,z,h)>NONE) continue; if(!W.paved(x,z,h)) continue; if(W.floor(x,z,h+.6)>NONE) continue; const up=W.floor(x,z,h+18); if(!(up>h+2.4)) continue; cand++;
        for(const [dx,dz] of [[S,0],[-S,0],[0,S],[0,-S]]){ const nx=x+dx, nz=z+dz; await g(nx,nz,1); const nh=A.land(nx,nz); const l=W.land(nx,nz,nh), f=W.floor(nx,nz,h+2.4); const gy=Math.max(l,f); if(gy>NONE && Math.abs(gy-h)<4){ list.push({x,z,h,from:[nx,gy,nz],up}); break; } } }
      for(const c of list){ if(seen.some(q=>Math.hypot(q[0]-c.x,q[1]-c.z)<40)) continue; if(checked>=90) break; checked++; seen.push([c.x,c.z]);
        const [nx,ny,nz]=c.from; W.stop(); await Q.idle(); await W.start(); for(let i=0;i<60&&(!A.rig.foot||W.glide);i++) await s(100); W._gate=W._gate; const g0=W._gate; W._gate=()=>{}; W.rung=null; W.p.set(nx,ny+.3,nz); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; await Q.frames(12); if(!W.ground||Math.abs(W.p.y-ny)>3){ W._gate=g0; continue; } const s0=W.p.clone(); W.yaw=Math.atan2(-(c.x-W.p.x),-(c.z-W.p.z)); let low=s0.y;
        for(let f=0;f<60;f++){ await Q.frames(1,['KeyW']); low=Math.min(low,W.p.y); if(s0.y-W.p.y>40) break; } W._gate=g0;
        if(s0.y-low>25){ bad.push({d:Math.round(Math.hypot(c.x-s0.x,c.z-s0.z)), stand:[s0.x,s0.y,s0.z].map(Math.round), into:[c.x,c.h,c.z].map(Math.round), fellTo:Math.round(low), street:Math.round(c.up)}); } }
    }
    const o=A.W.zones['${town}'], k=o.turn?1:-1; for(const b of bad) b.loc=[Math.round(k*(b.stand[2]-o.off[1])), Math.round(k*(b.stand[0]-o.off[0]))];
    return {cand, checked, holes:bad.length, bad:bad.slice(0,8)} })()`);
  console.log(town, JSON.stringify(r));
}
ws.close(); process.exit(0);
