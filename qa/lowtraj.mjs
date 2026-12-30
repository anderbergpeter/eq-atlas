// along the walked paths of the entrance run: where is there less head room than a man needs, with the land underfoot? node qa/lowtraj.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const runs = fs.readFileSync('qa/entr-0165.jsonl', 'utf8').split('\n').filter((l) => l.trim()).map(JSON.parse).filter((d) => d.walk?.traj);
await ev("(async()=>{ const W=atlas.walk; W.stop(); await Q.idle(); await W.start(); for(let k=0;k<60&&(!atlas.rig.foot||W.glide);k++) await new Promise(r=>setTimeout(r,100)); return 1 })()");
for (const d of runs) {
  const r = await ev(`(async(t,a)=>{ const A=atlas,W=A.walk,Z=A.W.zones[a]; const out=[]; let gx=1e9,gz=1e9, run=null;
    for(let i=0;i<t.length;i++){ const x=t[i][0]+Z.off[0], y=t[i][1]+Z.y, z=t[i][2]+Z.off[1]; if(Math.hypot(x-gx,z-gz)>150){ gx=x; gz=z; await Q.stand(a,[x,y,z],{world:true,wait:900}); }
      if(i%8===0){ W.p.set(x,y,z); W.v.set(0,0,0); W.gather(x,z,100); }
      const c=W.over(x,z,y+.6)[0]-y, low=c>0.5&&c<5.3;
      if(low){ if(!run){ run={i,n:0,at:[x,y,z].map(Math.round),zone:A.zoneAt(x,z),ceil:Math.round(c*10)/10}; out.push(run);} run.n++; } else run=null; }
    return out.filter(r=>r.n>6).map(r=>[r.i,r.n,r.zone,r.at.join(' '),r.ceil]); })(${JSON.stringify(d.walk.traj)}, ${JSON.stringify(d.a)})`);
  if (typeof r === 'string' || r.length) console.log(d.a, d.b, JSON.stringify(r).slice(0, 300));
}
console.log('paths', runs.length);
ws.close(); process.exit(0);
