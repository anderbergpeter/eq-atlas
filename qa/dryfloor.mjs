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
    const seen=new Set(), hit=[]; let cand=0, t0=performance.now(), cut=false; const step=Math.max(1,Math.floor(edge.length/2500));
    for(let i=0;i<edge.length;i+=step){ const [x,h,zz]=edge[i]; if(performance.now()-t0>40000){ cut=true; break } for(const d of [2,4]) for(const [a,c] of [[d,0],[-d,0],[0,d],[0,-d]]){ const px=x+a, pz=zz+c, k=Math.round(px/3)+','+Math.round(pz/3)+','+Math.round(h/3); if(seen.has(k)) continue; seen.add(k); if(W._wet(px,h-1,pz)&&W._wet(px,h-4,pz)) continue; for(let n=0;n<50&&!W.gather(px,pz,8);n++) await s(10); const f=W.floor(px,pz,h-4.6); if(f<-1e8||h-f>40) continue; if(W._wet(px,f+.4,pz)||W._wet(px,f+3,pz)||W._wet(px,f+5.2,pz)) continue; if(W.over(px,pz,f+.3)[0]-f<4) continue; cand++;
          W.p.set(px,f,pz); W.swim=false; W.ground=true; W.t=100; W.wet=-100; const n1=W.water(W.p), o1=W.__old(W.p); if(n1-f>4.55 && !(o1-f>4.55)) hit.push([Math.round(px),Math.round(f),Math.round(pz),Math.round(h-f)]) } }
    // which of them are open dry floor, not a narrow dry strip between water and a wall? stand on those
    const D=[[1,0],[-1,0],[0,1],[0,-1]]; const open=[]; for(const q of hit){ const [px,f,pz,dep]=q; // level floor all round, and dry for 3 units on every side
      const flat=D.every(([a,c])=>[3,5].every(d=>Math.abs(W.floor(px+a*d,pz+c*d,f+2.5)-f)<=2)); if(!flat) continue; if(D.some(([a,c])=>W._wet(px+a*2.5,f+3,pz+c*2.5)||W._wet(px+a*2.5,f+.5,pz+c*2.5))) continue; open.push(q) }
    const sw=[]; for(const q of open.slice(0,80)){ W.p.set(q[0],W.floor(q[0],q[2],q[1]+2),q[2]); W.v.set(0,0,0); W.swim=false; W.ground=true; W.t=100; W.wet=-100; W._gate=()=>{}; for(let f=0;f<6;f++){ A.rig.keys.clear(); W.update(1/30) } if(W.swim && !W._wet(q[0],q[1]+3,q[2])) sw.push([q[0],q[1],q[2],q[3]]) }
    const loc=(q)=>[Math.round((o.turn?1:-1)*(q[2]-o.off[1])), Math.round((o.turn?1:-1)*(q[0]-o.off[0]))];
    return { surf:surf.length, edge:edge.length, cand, cut, newly:hit.length, open:open.length, swim:sw.length, ex:sw.slice(0,6).map(q=>({at:q, loc:loc(q)})) } })()`);
  console.log(z, JSON.stringify(r));
}
ws.close(); process.exit(0);
