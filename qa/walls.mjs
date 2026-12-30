// paved towns: from spots all over the streets, walk eight ways with and without the new under-street rule. Where the rule stops
// a walk that would have ended on a proper floor in the open, that is a wall that should not be there. node qa/walls.mjs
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
fs.mkdirSync('qa/pics/walls', { recursive: true });
for (const town of (process.env.TOWNS || 'rivervale,grobb,oggok,crushbone,cazicthule,cabeast,cabwest').split(',')) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, I=A.SI['${town}'], s=(ms)=>new Promise(r=>setTimeout(r,ms)); const S=28, B=224, NONE=-1e8; const real=W.below.bind(W); const out=[]; let points=0, walks=0, under=0;
    const g=async(x,z,r)=>{ for(let k=0;k<200&&!W.gather(x,z,r);k++) await s(5); };
    const run=async(p0,d,rule)=>{ W.below=rule?real:()=>0; W.rung=null; W.p.set(p0[0],p0[1]+.3,p0[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.swim=false; W.from=null; W.yaw=d*Math.PI/4; let low=p0[1]; await Q.frames(4); for(let f=0;f<45;f++){ await Q.frames(1,['KeyW',...(f%22<4?['Space']:[])]); low=Math.min(low,W.p.y); if(p0[1]-W.p.y>60) break; } return { e:[W.p.x,W.p.y,W.p.z], ground:W.ground, swim:W.swim, soil:W.soil, low }; };
    for(let bx=I.min[0]; bx<I.max[0]; bx+=B) for(let bz=I.min[2]; bz<I.max[2]; bz+=B){
      A.walk.stop(); await Q.idle(); if(A.mode!=='world') await A.leave(); A.ground(); A.rig.setFree(false); A.rig.fly(bx+B/2,bz+B/2,120,{dur:0}); await s(700); await W._ready(bx+B/2,bz+B/2); for(let k=0;k<100;k++){ const t=A.terrain.find(bx+B/2,bz+B/2); if(t&&t.l>=A.W.leaf) break; await s(100); }
      await W.start(); for(let i=0;i<60&&(!A.rig.foot||W.glide);i++) await s(100); const g0=W._gate; W._gate=()=>{};
      for(let x=bx+S/2;x<bx+B&&x<I.max[0];x+=S) for(let z=bz+S/2;z<bz+B&&z<I.max[2];z+=S){ const h=A.land(x,z); if(!(h>NONE)) continue; await g(x,z,2); const f=W.floor(x,z,h+24); if(!(f>h-30)) continue; if(W.over(x,z,f+.5)[0]<f+8) continue; points++; const p0=[x,f,z];
        for(let d=0;d<8;d++){ const a=await run(p0,d,true); if(Math.hypot(a.e[0]-x,a.e[2]-z)>16) continue; const b=await run(p0,d,false); walks++; const gain=Math.hypot(b.e[0]-x,b.e[2]-z)-Math.hypot(a.e[0]-x,a.e[2]-z); if(gain<8) continue;
          W.below=real; await g(b.e[0],b.e[2],4); const fl=W.floor(b.e[0],b.e[2],b.e[1]+1.5); const good=b.ground && !b.swim && !b.soil && fl>b.e[1]-1.5 && real(b.e[0],b.e[2],b.e[1])===0 && p0[1]-b.low<20;
          if(!good){ under++; continue; }
          if(!out.some(o=>Math.hypot(o.stop[0]-a.e[0],o.stop[2]-a.e[2])<30)) out.push({from:p0.map(Math.round), way:d, stop:a.e.map(v=>Math.round(v*10)/10), goes:b.e.map(Math.round), gain:Math.round(gain)}); } }
      W._gate=g0; W.below=real;
    }
    W.stop(); const o=A.W.zones['${town}'], k=o.turn?1:-1; for(const q of out) q.loc=[Math.round(k*(q.stop[2]-o.off[1])), Math.round(k*(q.stop[0]-o.off[0]))]; window.__w=out; return {points, walks, rightly:under, walls:out.length, found:out.slice(0,8)} })()`);
  console.log(town, JSON.stringify(r));
  for (let n = 0; n < Math.min(3, r?.walls || 0); n++) { await ev(`(async()=>{ const A=atlas,W=A.walk,h=window.__w[${n}]; await Q.stand('${town}',h.stop,{world:true,wait:1500}); const g0=W._gate; W._gate=()=>{}; W.p.set(h.stop[0],h.stop[1]+.3,h.stop[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.yaw=h.way*Math.PI/4; W.pitch=-.25; await Q.frames(12); await Q.draw(1500); W._gate=g0; return 1 })()`); const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); if (sh.result) fs.writeFileSync(`qa/pics/walls/${town}-${n}.jpg`, Buffer.from(sh.result.data, 'base64')); }
}
ws.close(); process.exit(0);
