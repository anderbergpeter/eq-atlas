// walk a recorded way on a phone, pushing the touch stick; only the heading is turned from here. node qa/phonewalk.mjs log
import fs from 'node:fs';
import { phone } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=0&open&r=' + Date.now(), 'mid'); await p.sleep(2000);
await p.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const touch = (type, pts) => p.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
for (const row of fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse)) {
  const tag = row.a + '-' + row.b;
  const n = await p.ev(`(async()=>{ const Z=atlas.W.zones, a=${JSON.stringify(row.a)}; const P=${JSON.stringify(row.walk.traj)}.map(q=>[q[0]+Z[a].off[0], q[1]+Z[a].y, q[2]+Z[a].off[1]]); await Q.stand(a, P[0], {world:true, wait:2500}); Q.hideUI(false); await new Promise(r=>setTimeout(r,300)); window.__P=P; window.__k=0; window.__log=[]; return P.length })()`);
  const s = await p.ev(`(()=>{ const r=document.querySelector('#stick').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.width, getComputedStyle(document.querySelector('#stick')).display] })()`);
  await p.ev(`(()=>{ let tick=0; const W=atlas.walk, P=window.__P; const step=()=>{ let k=window.__k; const q=W.p; for(let j=k;j<Math.min(P.length,k+25);j++) if(Math.hypot(P[j][0]-q.x,P[j][2]-q.z)<7 && Math.abs(P[j][1]-q.y)<12) k=j+1; window.__k=k; if(k<P.length){ const t=P[k]; W.yaw=Math.atan2(-(t[0]-q.x),-(t[2]-q.z)); if(tick++%30===0){ const o=W.over(q.x,q.z,q.y+1)[0]; window.__log.push([k, Math.round(q.y), o<1e7?Math.round(o-q.y):null, Math.round(W.land(q.x,q.z,q.y)-q.y)]) } window.__raf=requestAnimationFrame(step) } }; window.__raf=requestAnimationFrame(step) })()`);
  console.log('stick top element', await p.ev(`(()=>{const e=document.elementFromPoint(${s[0]},${s[1]}); return e await touch('touchStart', [[s[0], s[1]]]);await touch('touchStart', [[s[0], s[1]]]); (e.id||e.parentElement?.id||e.tagName)})()`), 'walking', await p.ev('atlas.walk.on')); await touch('touchStart', [[s[0], s[1]]]); await touch('touchMove', [[s[0], s[1] - 50]]);
  let last = -1, still = 0, shots = 0, jumps = 0; const t0 = Date.now();
  while (Date.now() - t0 < 150000) {
    await p.sleep(2500); const k = await p.ev('window.__k'); await p.shot(`walk-${tag}-${String(shots++).padStart(2, '0')}`);
    if (k >= n) break;
    if (k === last) { if (++still > 4) break; const j = await p.ev(`(()=>{ const r=document.querySelector('#jump').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2] })()`); await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: s[0], y: s[1] - 50, id: 1 }, { x: j[0], y: j[1], id: 2 }] }); await p.sleep(250); await touch('touchMove', [[s[0], s[1] - 50]]); jumps++; } else still = 0;
    last = k;
  }
  await touch('touchEnd', []); await p.ev('cancelAnimationFrame(window.__raf)');
  const end = await p.ev(`(()=>({k:window.__k, pos:Q.pos(), swim:atlas.walk.swim}))()`);
  console.log(tag, JSON.stringify({ stick: s, points: n, ...end, jumps, secs: Math.round((Date.now() - t0) / 1000), shots }));
  console.log(tag, 'k/y/ceiling/land', JSON.stringify(await p.ev('window.__log.filter((_,i)=>i%2===0)')));
}
await p.close(); process.exit(0);
