// a height map from above of each new passage, as the walker feels the floor
import fs from 'node:fs';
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
// boxes in the first zone's own x and z
const WAYS = { 'ecommons-nektulos': ['ecommons', [-1150, -400, -2050, -1150]], 'butcher-cauldron': ['butcher', [80, 620, 2700, 3130]], 'butcher-gfaydark': ['butcher', null] };
const ENDS = { 'ecommons-nektulos': [[0.5, 0.1], [0.5, 0.9]], 'butcher-cauldron': [[0.45, 0.2], [0.38, 0.8]], 'butcher-gfaydark': 'via' };
async function walkWay(name, zone, r) {
  const { H, S, nx, nz, x0, z0 } = r, N = nx * nz, at = (i, j) => H[j * nx + i];
  const steep = new Uint8Array(N); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const h = at(i, j); const sx = (at(Math.min(nx - 1, i + 1), j) - at(Math.max(0, i - 1), j)) / (2 * S), sz = (at(i, Math.min(nz - 1, j + 1)) - at(i, Math.max(0, j - 1))) / (2 * S); steep[j * nx + i] = Math.hypot(sx, sz) > 0.8 ? 1 : 0; }
  const wd = new Int32Array(N).fill(1e6); const q = []; for (let c = 0; c < N; c++) if (steep[c]) { wd[c] = 0; q.push(c); }
  const nb = (c) => { const i = c % nx, j = (c / nx) | 0, o = []; if (i) o.push(c - 1); if (i < nx - 1) o.push(c + 1); if (j) o.push(c - nx); if (j < nz - 1) o.push(c + nx); return o; };
  for (let k = 0; k < q.length; k++) for (const d of nb(q[k])) if (wd[d] > wd[q[k]] + 1) { wd[d] = wd[q[k]] + 1; q.push(d); }
  const near = (ci, cj) => { let best = null; for (let j = Math.max(0, cj - 14); j < Math.min(nz, cj + 15); j++) for (let i = Math.max(0, ci - 20); i < Math.min(nx, ci + 21); i++) { const c = j * nx + i; if (steep[c]) continue; const v = H[c] + Math.hypot(i - ci, j - cj) * 0.3 - Math.min(wd[c], 12) * 0.6; if (!best || v < best.v) best = { c, v }; } return best.c; };
  const E = ENDS[name] === 'via' ? [[r.va[0] / S, r.va[1] / S], [r.vb[0] / S, r.vb[1] / S]] : ENDS[name].map(([u, v]) => [u * nx, v * nz]);
  const [s0, s1] = E.map(([i, j]) => near(Math.round(i), Math.round(j)));
  const dist = new Float64Array(N).fill(1e18), prev = new Int32Array(N).fill(-1); dist[s0] = 0; const open = new Set([s0]);
  while (open.size) { let c = -1; for (const o of open) if (c < 0 || dist[o] < dist[c]) c = o; open.delete(c); if (c === s1) break; for (const d of nb(c)) { if (steep[d] || Math.abs(H[d] - H[c]) > S * 0.8) continue; const v = dist[c] + 1 + 14 / (1 + wd[d]); if (v < dist[d]) { dist[d] = v; prev[d] = c; open.add(d); } } }
  if (prev[s1] < 0) return { error: 'no way along the floor', from: [s0 % nx, (s0 / nx) | 0], to: [s1 % nx, (s1 / nx) | 0] };
  const path = []; for (let c = s1; c >= 0; c = prev[c]) path.push(c); path.reverse();
  const heights = path.map((c) => H[c]), widths = path.filter((_, i) => i % 4 === 0).map((c) => 2 * wd[c] * S).sort((a, b) => a - b);
  // can one climb out: flood the floor with the walker's slopes, away from the two ends
  const ends = [s0, s1].map((c) => [c % nx, (c / nx) | 0]); const seen = new Set(), f = path.slice(path.length / 8 | 0, path.length * 7 / 8 | 0); f.forEach((c) => seen.add(c)); const out = [];
  for (let k = 0; k < f.length; k++) for (const d of nb(f[k])) { if (seen.has(d) || H[d] - H[f[k]] > S * 1.6 || H[f[k]] - H[d] > 30) continue; const i = d % nx, j = (d / nx) | 0; if (ends.some(([a, b]) => Math.hypot(i - a, j - b) * S < 130)) continue; seen.add(d); f.push(d); if (H[d] > Math.max(...heights) + 60) out.push([Math.round(x0 + i * S), Math.round(H[d]), Math.round(z0 + j * S)]); }
  const world = path.filter((_, i) => i % 2 === 0 || i === path.length - 1).map((c) => [x0 + (c % nx) * S, H[c], z0 + (c / nx | 0) * S]);
  const walk = await ev(`(async()=>{ const W=atlas.walk; W._gate=()=>{}; const P=${JSON.stringify(world)}; const out={}; for(const [k,p] of [['go',P],['back',P.slice().reverse()]]){ await Q.stand(${JSON.stringify(zone)},p[0],{world:true,wait:2500}); const w=await Q.follow(p,{}); const l=p[p.length-1]; out[k]={ r: w.r??w.ok, walked: Math.round(w.walked||0), short: Math.round(Math.hypot(W.p.x-l[0],W.p.z-l[2])), ev:(w.ev||[]).slice(0,3) } } window.__P=P; return out })()`);
  const climb = await ev(`(async()=>{ const W=atlas.walk; W._gate=()=>{}; const P=window.__P, res={}; await Q.stand(${JSON.stringify(zone)},P[0],{world:true,wait:1500});
    const step=Math.max(1,Math.round(60/${2 * S}));
    for(const jump of [false,true]){ const got=[]; let tried=0; for(let i=3;i<P.length-3;i+=step){ const p=P[i], n=P[i+3], h=Math.atan2(-(n[0]-p[0]),-(n[2]-p[2])); for(const turn of [1.5708,-1.5708,.8,-.8]){ await Q.gather(p[0],p[2],120); W.rung=null; W.p.set(p[0],p[1]+.3,p[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; W.yaw=h+turn; await Q.frames(8); tried++; let top=W.p.y; for(let k=0;k<200;k++){ await Q.frames(1,['KeyW',...(jump&&k%22<5?['Space']:[])]); if(W.ground) top=Math.max(top,W.p.y) } if(top-p[1]>30) got.push({up:Math.round(top-p[1]), at:[p[0],p[1],p[2]].map(Math.round), end:[W.p.x,W.p.y,W.p.z].map(Math.round), turn}) } }
    res[jump?'jumping':'walking']={ tried, over30: got.length, most: got.reduce((m,g)=>Math.max(m,g.up),0), list: got.filter((_,i)=>i%Math.ceil(got.length/3||1)===0).slice(0,3) } } return res })()`);
  if (process.env.CLIMBONLY) return { climb };
  for (let k = 0; k < 6; k++) { await ev(`(async()=>{ const P=window.__P, i=Math.floor(P.length*(${k}+.4)/6), p=P[i], n=P[Math.min(P.length-1,i+5)], W=atlas.walk; W._gate=()=>{}; await Q.stand(${JSON.stringify(zone)},p,{world:true,wait:500}); W.yaw=Math.atan2(-(n[0]-p[0]),-(n[2]-p[2])); W.pitch=.12; await Q.frames(6); await Q.draw(1500); return 1 })()`); const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/way-${name}-${k}.jpg`, Buffer.from(s.result.data, 'base64')); }
  return { length: path.length * S, floor: [Math.min(...heights), Math.max(...heights)], width: { min: widths[0], mid: widths[widths.length >> 1], max: widths[widths.length - 1] }, walk, climb };
}
for (const [name, [zone, box]] of Object.entries(WAYS)) {
  const r = await ev(`(async()=>{ const a=atlas, W=a.walk, o=a.W.zones[${JSON.stringify(zone)}].off, g=a.W.zones.gfaydark.off, b=a.W.zones.butcher.off;
    const box=${JSON.stringify(box)} || [2900, g[0]-2600-b[0], Math.min(1204, g[1]+1448-b[1])-350, Math.max(1204, g[1]+1448-b[1])+350];
    const x0=o[0]+box[0], x1=o[0]+box[1], z0=o[1]+box[2], z1=o[1]+box[3]; W._gate=()=>{};
    const S=Math.max(5, Math.ceil(Math.max(x1-x0, z1-z0)/240)), nx=Math.ceil((x1-x0)/S), nz=Math.ceil((z1-z0)/S), H=[];
    a.ground(); a.rig.setFree(false); a.rig.fly((x0+x1)/2,(z0+z1)/2,500,{dur:0}); await new Promise(r=>setTimeout(r,3000)); await a.walk._ready((x0+x1)/2,(z0+z1)/2);
    for(let j=0;j<nz;j++){ for(let i=0;i<nx;i++){ const x=x0+i*S, z=z0+j*S; if(i%12===0) await Q.gather(x+6*S,z,8*S); H.push(Math.max(W.floor(x,z,600),W.land(x,z,600))) } }
    const c=document.createElement('canvas'), k=4; c.width=nx*k; c.height=nz*k; const d=c.getContext('2d'); const ok=H.filter(h=>h>-1e8), lo=ok.reduce((m,h)=>Math.min(m,h),1e9), hi=ok.reduce((m,h)=>Math.max(m,h),-1e9);
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const h=H[j*nx+i]; if(h<-1e8){d.fillStyle='#f0f'} else { const sx=(H[j*nx+Math.min(nx-1,i+1)]-h)/S, sz=(H[Math.min(nz-1,j+1)*nx+i]-h)/S, steep=Math.hypot(sx,sz); const v=Math.round(40+200*(h-lo)/(hi-lo||1)); d.fillStyle = steep>1.1 ? 'rgb('+Math.min(255,v+60)+','+(v>>1)+','+(v>>2)+')' : 'rgb('+(v>>1)+','+v+','+(v>>1)+')' } d.fillRect(i*k,j*k,k,k) }
    d.fillStyle='#fff'; d.font='14px sans-serif'; d.fillText(${JSON.stringify(name)}+'  '+S+' units per cell, height '+Math.round(lo)+'..'+Math.round(hi), 6, 16);
    return { H: H.map(h=>Math.round(h*10)/10), x0, z0, va:[b[0]+3150-x0, b[1]+1204-z0], vb:[g[0]-2760-x0, g[1]+1448-z0], url:c.toDataURL('image/png'), S, nx, nz, lo:Math.round(lo), hi:Math.round(hi), holes:H.length-ok.length } })()`);
  if (typeof r !== 'object') { console.log(name, r); continue; }
  const way = await walkWay(name, zone, r); delete r.H;
  fs.writeFileSync(`qa/pics/hm-${name}.png`, Buffer.from(r.url.split(',')[1], 'base64')); delete r.url; console.log(name, JSON.stringify(r)); console.log(name, JSON.stringify(way));
}
ws.close(); process.exit(0);
