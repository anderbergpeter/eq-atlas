// the winding tunnel along its own middle line (atlas/tools/eq/zones.mjs): as shipped, stopping at the first leap; then with the leap switched off. node qa/wind.mjs
import fs from 'node:fs';
const src = fs.readFileSync('atlas/tools/eq/zones.mjs', 'utf8'); const WIND = JSON.parse(src.match(/const WIND = (\[\[.*?\]\])[,;]/s)[1]);
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('points on the line', WIND.length);
const shot = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/tun-${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
for (const [dir, leap] of [['down', true], ['up', true]]) {
  const tag = dir + (leap ? '-asis' : '-noleap');
  await ev(`(async()=>{ const A=atlas, W=A.walk, Z=A.W.zones, L=${JSON.stringify(WIND)}, down=${dir === 'down'}, leap=${leap};
    // the line is in the Burning Wood's coordinates; downhill the two zones' halves now lie as one, on a slope from one to the other
    const P=L.slice(); if(!down) P.reverse(); const near=Z.burningwood, far=Z.frontiermtns;
    const zs=down?'burningwood':'frontiermtns', x0=P[0][0]+near.off[0], z0=P[0][1]+near.off[1], y0=near.y+(down?-34:-333);
    await Q.stand(zs, [x0,y0,z0], {world:true, wait:3000}); W._gate=()=>{};
    window.__T={P, k:1, near, leap, log:[], cur:zs, since:0, total:0}; return 1 })()`);
  console.log(tag, 'set up', JSON.stringify(await ev('({k:window.__T.k, pos:Q.pos()})')));
  let res, rounds = 0;
  for (;;) {
    res = await ev(`(async()=>{ const T=window.__T, A=atlas, W=A.walk, P=T.P; const to=(p)=>[p[0]+T.near.off[0], p[1]+T.near.off[1]];
      let prev=W.p.clone(), n=0; let since=T.since;
      for(;n<150 && T.k<P.length;){ let [tx,tz]=to(P[T.k]); if(Math.hypot(tx-W.p.x,tz-W.p.z)<5){ T.k++; since=0; T.since=0; continue }
        let yaw=Math.atan2(-(tx-W.p.x),-(tz-W.p.z)); if(since>45) yaw+=[.7,-.7,1.4,-1.4,0][Math.floor(since/25)%5]; W.yaw=yaw; await Q.frames(1, since>60&&since%30<3?['KeyW','Space']:['KeyW']); since++; n++; T.since=since; T.total++; if(T.total>9000) return { r:'gave up', k:T.k, of:P.length, at:[W.p.x,W.p.y,W.p.z].map(Math.round) };
        const step=Math.hypot(W.p.x-prev.x,W.p.z-prev.z), dy=W.p.y-prev.y; const o=W.over(W.p.x,W.p.z,W.p.y+1)[0];
        if(step>12||Math.abs(dy)>12) return { r:'leap', k:T.k, of:P.length, from:[prev.x,prev.y,prev.z].map(Math.round), to:[W.p.x,W.p.y,W.p.z].map(Math.round), step:Math.round(step), dy:Math.round(dy), ceilingAfter:o<1e7?Math.round(o-W.p.y):null, landAfter:Math.round(A.land(W.p.x,W.p.z)) };
        if(n%10===0) T.log.push([T.k, Math.round(W.p.y), o<1e7?Math.round(o-W.p.y):null]);
        if(since>260) return { r:'stuck', k:T.k, of:P.length, at:[W.p.x,W.p.y,W.p.z].map(Math.round), line:P[T.k] };
        prev.copy(W.p); }
      return T.k>=P.length ? { r:'end', k:T.k, pos:Q.pos() } : { r:'more', k:T.k } })()`);
    if (++rounds % 4 === 0) console.log(tag, 'at k', res.k);
    if (res?.r === 'stuck') { const h = await ev(`(async()=>{ const T=window.__T, W=atlas.walk, P=T.P, k=Math.min(P.length-1, T.k+4); const goal=[P[k][0]+T.near.off[0], W.p.y, P[k][1]+T.near.off[1]]; const g=await Q.go([goal[0], null, goal[2]], {D:2, max:30000, tries:6, tol:5}); const left=Math.round(Math.hypot(goal[0]-W.p.x, goal[2]-W.p.z)); if(left<16){ T.k=k+1; T.since=0 } return { r:g.r, left, at:[W.p.x,W.p.y,W.p.z].map(Math.round) } })()`); console.log(tag, 'caught at k', res.k, 'path search on:', JSON.stringify(h)); if (h.left < 16) continue; break; }
    if (typeof res === 'string' || res.r !== 'more') break;
  }
  console.log(tag, JSON.stringify(res));
  console.log(tag, 'k/y/ceiling', JSON.stringify(await ev('window.__T.log.filter((_,i)=>i%6===0)')), 'no ceiling at k', JSON.stringify(await ev('[...new Set(window.__T.log.filter(v=>v[2]===null).map(v=>v[0]))]')));
  await ev('Q.draw(1800)'); await shot(tag);
}
ws.close(); process.exit(0);
