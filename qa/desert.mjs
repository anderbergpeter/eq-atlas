// the deserts after 0.1.39: water, steps, named on the sand, climbing out of the hollows. node qa/desert.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 700, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready && !!atlas.mobs?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(`qa/pics/phone/des-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
for (const zone of ['nro', 'oasis', 'sro']) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, z=A.W.zones.${zone}, o=z.off; const S=12, pts=[];
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(let X=o[0]-6000;X<o[0]+6000;X+=40) for(let Z=o[1]-6000;Z<o[1]+6000;Z+=40) if(A.zoneAt(X,Z)==='${zone}'){ if(X<x0)x0=X; if(X>x1)x1=X; if(Z<z0)z0=Z; if(Z>z1)z1=Z }
    const cx=(x0+x1)/2, cz=(z0+z1)/2; A.ui.hide(); A.ground(); A.rig.setFree(false); A.rig.fly(cx,cz,Math.max(x1-x0,z1-z0)*1.15,{dur:0,tilt:1.55,yaw:0}); await new Promise(r=>setTimeout(r,6000)); await W._ready(cx,cz);
    const nx=Math.ceil((x1-x0)/S)+1, nz=Math.ceil((z1-z0)/S)+1, H=new Float32Array(nx*nz).fill(NaN), D=new Float32Array(nx*nz); const v=W.p.clone();
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const X=x0+i*S, Z=z0+j*S; if(A.zoneAt(X,Z)!=='${zone}') continue; const k=j*nx+i; H[k]=A.land(X,Z); v.set(X,H[k],Z); D[k]=W.water(v)-H[k] }
    const group=(test)=>{ const seen=new Uint8Array(nx*nz), out=[]; for(let s=0;s<nx*nz;s++){ if(seen[s]||!test(s)) continue; const c=[s]; seen[s]=1; for(let h=0;h<c.length;h++){ const i=c[h]%nx, j=c[h]/nx|0; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const I=i+a,J=j+b; if(I<0||J<0||I>=nx||J>=nz) continue; const m=J*nx+I; if(!seen[m]&&test(m)){ seen[m]=1; c.push(m) } } } const mid=c[c.length>>1]; let lo=c[0], deep=c[0]; for(const k of c){ if(H[k]<H[lo]) lo=k; if(D[k]>D[deep]) deep=k } const at=(k)=>[Math.round(x0+(k%nx)*S), Math.round(H[k]), Math.round(z0+(k/nx|0)*S)]; out.push({cells:c.length, mid:at(mid), low:at(lo), depth:Math.round(D[deep])}) } return out.sort((p,q)=>q.cells-p.cells) };
    const water=group(k=>H[k]===H[k]&&D[k]>1);
    const steps=group(k=>{ const i=k%nx, j=k/nx|0; if(H[k]!==H[k]||i>=nx-1||j>=nz-1) return false; return Math.abs(H[k+1]-H[k])>S*1.4||Math.abs(H[k+nx]-H[k])>S*1.4 });
    const hol=group(k=>H[k]<-20);
    const all=H.filter(h=>h===h); const lo=all.reduce((a,b)=>Math.min(a,b),1e9), hi=all.reduce((a,b)=>Math.max(a,b),-1e9);
    const named=A.mobs.list.filter(e=>e.zone==='${zone}').map(e=>({id:e.id, off:Math.round(e.at.y-A.land(e.at.x,e.at.z)), depth:Math.round(W.water(v.set(e.at.x,e.at.y,e.at.z))-e.at.y)})).filter(n=>Math.abs(n.off)>3||n.depth>1);
    return { box:[x0,x1,z0,z1].map(Math.round), off:o, y:z.y, heights:[Math.round(lo),Math.round(hi)], water:water.slice(0,8), waterGroups:water.length, steps:steps.slice(0,6), stepGroups:steps.length, hollows:hol.slice(0,6), named, namedAll:A.mobs.list.filter(e=>e.zone==='${zone}').length } })()`);
  console.log(zone, JSON.stringify(r)); if (typeof r !== 'object') continue;
  await sleep(1500); await shot(`${zone}-top`);
  // out of the hollows on foot: eight ways, walking and jumping
  for (let k = 0; k < Math.min(5, r.hollows.length); k++) {
    const p = r.hollows[k].low;
    const w = await ev(`(async()=>{ const W=atlas.walk; W._gate=()=>{}; const p=${JSON.stringify(p)}; await Q.stand('${zone}',[p[0],p[1]+2,p[2]],{world:true,wait:1500}); const res=[]; let best=null;
      for(let d=0;d<8;d++){ await Q.gather(p[0],p[2],120); W.p.set(p[0],atlas.land(p[0],p[2])+0.3,p[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; await Q.frames(10); const y0=W.p.y; W.yaw=d*Math.PI/4; let top=y0; for(let i=0;i<420;i++){ await Q.frames(1,['KeyW',...(i%30<4?['Space']:[])]); if(W.p.y>top) top=W.p.y } const far=Math.round(Math.hypot(W.p.x-p[0],W.p.z-p[2])); res.push([Math.round(top-y0),far]); }
      W.p.set(p[0],atlas.land(p[0],p[2])+0.3,p[2]); W.v.set(0,0,0); W.yaw=0; W.pitch=.05; await Q.frames(10); await Q.draw(1500); return { swim: !!W.swim, ways: res } })()`);
    console.log(zone, 'hollow', JSON.stringify(p), 'cells', r.hollows[k].cells, JSON.stringify(w)); if (k < 2) await shot(`${zone}-hollow${k}`);
  }
}
ws.close(); process.exit(0);
