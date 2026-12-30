// places inside the WALLED boxes one cannot walk out of, by the walker's own rule (walk.js sheer): node qa/pits.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const src = fs.readFileSync('atlas/js/walk.js', 'utf8'); const WALLED = Function('return ' + src.match(/WALLED = (\{.*?\});/)[1])();
for (const [zone, boxes] of Object.entries(WALLED)) for (let n = 0; n < boxes.length; n++) {
  const r = await ev(`(async()=>{ const a=atlas, W=a.walk, o=a.W.zones[${JSON.stringify(zone)}].off, b=${JSON.stringify(boxes[n])}; W._gate=()=>{};
    const x0=o[0]+b[0]-30, x1=o[0]+b[1]+30, z0=o[1]+b[2]-30, z1=o[1]+b[3]+30, S=3, nx=Math.ceil((x1-x0)/S)+1, nz=Math.ceil((z1-z0)/S)+1, N=nx*nz;
    a.ground(); a.rig.setFree(false); a.rig.fly((x0+x1)/2,(z0+z1)/2,500,{dur:0}); await new Promise(r=>setTimeout(r,2500)); await W._ready((x0+x1)/2,(z0+z1)/2);
    await Q.stand(${JSON.stringify(zone)},[(x0+x1)/2, a.land((x0+x1)/2,(z0+z1)/2)+2, (z0+z1)/2],{world:true,wait:800});
    const H=new Float32Array(N), wet=new Uint8Array(N); const v=W.p.clone(); for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const x=x0+i*S, z=z0+j*S, k=j*nx+i; H[k]=a.land(x,z); v.set(x,H[k],z); wet[k] = W.water(v) - H[k] > 4.6 ? 1 : 0 }
    const keep={soil:W.soil,swim:W.swim,ground:W.ground,wet:W.wet,t:W.t,y:W.p.y}; W.soil=true; W.swim=false; W.ground=true; W.wet=-1e9; W.t=0;
    const DIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]; const into=Array.from({length:N},()=>[]); let sheerCells=0, cut=0;
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const k=j*nx+i, x=x0+i*S, z=z0+j*S; W.p.y=H[k]; for(const [di,dj] of DIR){ const I=i+di, J=j+dj; if(I<0||J<0||I>=nx||J>=nz) continue; const m=J*nx+I; let ok=true; if(!wet[k]){ const [mx,mz]=W.sheer(x,z,di*S,dj*S); ok = (mx*di+mz*dj)*S > 0.5*S*S*(di*di+dj*dj) } if(ok) into[m].push(k); else cut++ } }
    Object.assign(W,{soil:keep.soil,swim:keep.swim,ground:keep.ground,wet:keep.wet,t:keep.t}); W.p.y=keep.y;
    const out=new Uint8Array(N), q=[]; for(let j=0;j<nz;j++) for(let i=0;i<nx;i++) if(!i||!j||i===nx-1||j===nz-1){ out[j*nx+i]=1; q.push(j*nx+i) } for(let h=0;h<q.length;h++) for(const k of into[q[h]]) if(!out[k]){ out[k]=1; q.push(k) }
    const seen=new Uint8Array(N), pits=[]; for(let s=0;s<N;s++){ if(out[s]||seen[s]) continue; const c=[s]; seen[s]=1; for(let h=0;h<c.length;h++){ const i=c[h]%nx, j=c[h]/nx|0; for(const [di,dj] of DIR){ const I=i+di,J=j+dj; if(I<0||J<0||I>=nx||J>=nz) continue; const m=J*nx+I; if(!out[m]&&!seen[m]){ seen[m]=1; c.push(m) } } } let lo=c[0]; for(const k of c) if(H[k]<H[lo]) lo=k; pits.push({cells:c.length, x:Math.round(x0+(lo%nx)*S), y:Math.round(H[lo]), z:Math.round(z0+(lo/nx|0)*S), local:[Math.round(x0+(lo%nx)*S-o[0]), Math.round(z0+(lo/nx|0)*S-o[1])]}) }
    pits.sort((p,q)=>q.cells-p.cells);
    // try the biggest ones for real: sixteen ways, walking and jumping
    for(const p of pits.slice(0,8)){ let far=0, rise=0; for(let d=0;d<16&&far<60;d++) for(const jump of [false,true]){ await Q.gather(p.x,p.z,150); W.p.set(p.x, Math.max(W.floor(p.x,p.z,p.y+6), a.land(p.x,p.z))+0.3, p.z); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; await Q.frames(10); const s=W.p.clone(); W.yaw=d*Math.PI/8; for(let k=0;k<150;k++){ await Q.frames(1,['KeyW',...(jump&&k%22<5?['Space']:[])]); const dist=Math.hypot(W.p.x-s.x,W.p.z-s.z); if(dist>far){ far=dist } rise=Math.max(rise,W.p.y-s.y) } if(far>=60) break } p.real={far:Math.round(far), rise:Math.round(rise)} }
    return { cells:N, cut, pits:pits.length, list:pits.slice(0,8) } })()`);
  console.log(zone, n, JSON.stringify(r));
}
ws.close(); process.exit(0);
