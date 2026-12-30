// one climb from each passage of qa/wallbreak-0137.log: pictured from the foot (looking at the wall) and after it
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/up-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
let k = 0;
for (const line of fs.readFileSync('qa/wallbreak-0137.log', 'utf8').split('\n')) {
  const name = line.split(' ')[0]; const j = line.slice(name.length + 1, line.lastIndexOf('}') + 1); if (!j) continue; const r = JSON.parse(j); if (!r.upInner?.length) continue;
  const u = r.upInner.find((x) => x.mode === 'walk') || r.upInner[0]; const zone = name.split('-')[0]; const jump = u.mode.startsWith('jump') || u.mode === 'slide';
  // the log keeps the facing at the end of the run, which on straight walking is the facing at its start
  await ev(`(async()=>{ const W=atlas.walk; W._gate=()=>{}; await Q.stand(${JSON.stringify(zone)},${JSON.stringify(u.from)},{world:true,wait:2000}); await Q.gather(${u.from[0]},${u.from[2]},150); W.p.set(${u.from[0]},${u.from[1]}+.3,${u.from[2]}); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; W.yaw=${u.yaw}; W.pitch=.1; await Q.frames(8); await Q.draw(1500); return 1 })()`);
  await shot(`${k}-${name}-a`);
  const res = await ev(`(async()=>{ const W=atlas.walk; let top=W.p.y; for(let i=0;i<150;i++){ await Q.frames(1,['KeyW',...(${jump}&&i%22<5?['Space']:[])]); if(W.ground&&W.p.y>top) top=W.p.y } for(let i=0;i<20;i++) await Q.frames(1); await Q.draw(1500); return JSON.stringify({up:Math.round(top-(${u.from[1]})), now:[W.p.x,W.p.y,W.p.z].map(Math.round)}) })()`);
  await shot(`${k}-${name}-b`); console.log(name, u.mode, 'logged', u.up, 'again', res, 'from', JSON.stringify(u.from), 'yaw', u.yaw); k++;
}
ws.close(); process.exit(0);
