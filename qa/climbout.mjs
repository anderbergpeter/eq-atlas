// dry floors beside water in the dungeons: where does the new rule make one swim that the old one let walk? node qa/dryfloor.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(2500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const old = fs.readFileSync('qa/oldfull.txt', 'utf8');
await ev(`atlas.walk.__old = eval(${JSON.stringify('(function(){ const EYE=5.5, NONE=-1e9; return function(p){' + old + '} })()')}); 1`);
const zones = (process.env.ZONES || fs.readdirSync('atlas/data/wet').map((f) => f.replace('.json', '')).join(',')).split(',');
for (const z of zones) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await A.enter('${z}'); for(let i=0;i<80&&(A.busy||A.rig.anim);i++) await s(100); await s(700); if(!A.wetIn?.length) return 'no water map'; A.walk.stop();
    const I=A.SI['${z}']; if(!I) return 'no bounds'; const o=A.W.zones['${z}']; let [x0,y0,z0]=I.min,[x1,y1,z1]=I.max; if(!W._wet) return 'no rule';
    // bounds may be given in the zone's own measure
    if(Math.abs((x0+x1)/2-o.off[0])>20000){ x0+=o.off[0]; x1+=o.off[0]; z0+=o.off[1]; z1+=o.off[1]; y0+=o.y; y1+=o.y; }
    const surf=[]; const S=6; for(let x=x0;x<=x1;x+=S) for(let zz=z0;zz<=z1;zz+=S){ let was=false; for(let y=y0;y<=y1+6;y+=3){ const w=W._wet(x,y,zz); if(was&&!w){ let h=y-3; while(W._wet(x,h+.5,zz)) h+=.5; surf.push([x,h,zz]) } was=w } }
    const edge=surf.filter(([x,h,zz])=>[[S,0],[-S,0],[0,S],[0,-S]].some(([a,c])=>!W._wet(x+a,h-1,zz+c)));
    W._gate=()=>{}; const K=A.rig.keys; const seen=new Set(), ledges=[]; let t0=performance.now();
    for(let i=0;i<edge.length && ledges.length<60;i+=Math.max(1,Math.floor(edge.length/900))){ const [x,h,zz]=edge[i]; if(performance.now()-t0>30000) break; for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){ const px=x+a*5, pz=zz+c*5, k=Math.round(px/12)+','+Math.round(pz/12)+','+Math.round(h/8); if(seen.has(k)) continue; for(let n=0;n<50&&!W.gather(px,pz,14);n++) await s(10); const f=W.floor(px,pz,h+3); if(f<h-4||f>h+2.5) continue; if(W._wet(px,f+5.5,pz)) continue; if(W.over(px,pz,f+.3)[0]-f<6.5) continue; if(Math.abs(W.floor(px+a*3,pz+c*3,f+2.5)-f)>2) continue; const sx=x-a*3, sz=zz-c*3; if(!(W._wet(sx,h-1,sz)&&W._wet(sx,h-5,sz))) continue; if(W.cross(sx,sz,px,pz,Math.max(h,f)+2)) continue; seen.add(k); ledges.push([x,h,zz,a,c,px,f,pz,sx,sz]) } }
    const climb=(q)=>{ const [x,h,zz,a,c,px,f,pz,sx,sz]=q; W.rung=null; W.p.set(sx,h-5.2,sz); W.v.set(0,0,0); W.swim=true; W.ground=false; W.soil=false; W.wet=W.t||0; W.from=null; W.safe=W.p.clone(); W.yaw=Math.atan2(-a,-c); W.pitch=0; let on=0; for(let i=0;i<120;i++){ K.clear(); K.add('KeyW'); if(W.swim) K.add('Space'); W.update(1/30); K.clear(); on = (!W.swim && W.ground && W.p.y>f-1.5 && !W.rung) ? on+1 : 0; if(on>=5) return {ok:true}; } return {ok:false, swim:W.swim, rung:!!W.rung, at:[W.p.x,W.p.y,W.p.z].map(Math.round)} };
    const fails=[]; let okNew=0, okOld=0, worse=0, better=0;
    for(const q of ledges){ delete W._full; const n=climb(q); W._full=W.__old; const o0=climb(q); delete W._full; if(n.ok) okNew++; if(o0.ok) okOld++; if(!n.ok&&o0.ok){ worse++; if(fails.length<4) fails.push({ledge:[q[5],q[6],q[7]].map(Math.round), level:Math.round(q[1]-q[6]), dir:[q[3],q[4]], end:n}) } if(n.ok&&!o0.ok) better++ }
    return { ledges:ledges.length, okNew, okOld, worse, better, fails } })()`);
  console.log(z, JSON.stringify(r));
}
ws.close(); process.exit(0);
