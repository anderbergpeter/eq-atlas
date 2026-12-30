// the wall in the passage: push at it, walk in from outside, and look around. node qa/fear2.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/fear-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
const IN = [-20961, 24.4, 1058], GATE = [-20962, 29, 1074];
await ev('Q.hideUI()');
await ev(`(async()=>{ await Q.stand('feerrott', ${JSON.stringify(IN)}, {world:true, wait:3000}); atlas.walk._gate=()=>{}; return 1 })()`);
// go straight out until the wall, then picture it and push at it every which way
console.log('to the wall', await ev(`(async()=>{ const W=atlas.walk; for(let i=0;i<260;i++){ W.yaw=0; await Q.frames(1,['KeyW']) } W.yaw=0; W.pitch=0; await Q.draw(1500); window.__wall=W.p.clone(); return JSON.stringify([W.p.x,W.p.y,W.p.z].map(Math.round)) })()`));
await shot('wall');
console.log('push', await ev(`(async()=>{ const W=atlas.walk, s=window.__wall.clone(), out=[]; for(const yaw of [-1.4,-1,-.7,-.4,-.2,0,.2,.4,.7,1,1.4]){ W.p.copy(s); W.v.set(0,0,0); W.safe=s.clone(); for(let i=0;i<120;i++){ W.yaw=yaw; await Q.frames(1, i%30>24?['KeyW','Space']:['KeyW']) } out.push([yaw, Math.round(s.z-W.p.z), Math.round(W.p.x-s.x), Math.round(W.p.y-s.y)]) } return 'yaw, further out, sideways, up: '+JSON.stringify(out) })()`));
// look straight along the passage from a few steps back, at eye height
console.log('look', await ev(`(async()=>{ const W=atlas.walk, s=window.__wall.clone(); W.p.set(s.x, s.y+.3, s.z+45); W.v.set(0,0,0); W.safe=W.p.clone(); await Q.frames(20); W.yaw=0; W.pitch=0; await Q.frames(3); await Q.draw(1500); return JSON.stringify([W.p.x,W.p.y,W.p.z].map(Math.round)) })()`));
await shot('look');
// from outside in: the walker's own way finding, from the open country to before the portal
for (const [n, from] of [['west', [-21463, 87, 140]], ['east', [-20452, 19, 127]], ['north', [-20950, 10, 300]]]) {
  console.log('in from', n, await ev(`(async()=>{ const W=atlas.walk; const p=await Q.stand('feerrott', ${JSON.stringify(from)}, {world:true, wait:2500}); W._gate=()=>{}; const trail=[], up=W.update.bind(W); let k=0; W.update=(d)=>{ up(d); if(k++%20===0) trail.push([Math.round(W.p.x),Math.round(W.p.z)]) }; const r=await Q.go(${JSON.stringify(IN)}, {D:6, max:60000}); W.update=up; return JSON.stringify({ start:p.world, r:r.r, total:r.total, left:r.left, at:Q.pos().world, throughPassage: trail.filter(q=>Math.abs(q[0]+20950)<45 && q[1]>700 && q[1]<900).length }) })()`));
}
// the passage from above, the camera low behind the portal as in the report
await ev(`(async()=>{ const A=atlas; A.walk.stop(); await Q.idle(); A.ground(); A.rig.setFree(false); A.rig.fly(${IN[0]} - 30, ${IN[2] - 220}, 240, {dur:0, tilt:0.55, yaw:0}); await new Promise(r=>setTimeout(r,6000)); return 1 })()`); await shot('low');
await ev(`(async()=>{ const A=atlas; A.rig.fly(${IN[0]}, ${IN[2] - 330}, 620, {dur:0, tilt:1.5, yaw:0}); await new Promise(r=>setTimeout(r,6000)); return 1 })()`); await shot('plan');
ws.close(); process.exit(0);
