// landings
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
await ev('Q.hideUI()');
// every passage that has a measured landing: go through it, then walk straight on as the face is turned. node qa/landing.mjs  (FROM, TO = slice)
fs.mkdirSync('qa/pics/land', { recursive: true });
const G = JSON.parse(fs.readFileSync('atlas/data/gates.json', 'utf8'));
const list = Object.entries(G).flatMap(([k, v]) => v.map((g, i) => ({ k, i, g }))).filter((q) => q.g.to && q.g.box).slice(+process.env.FROM || 0, +process.env.TO || 99);
// Kurn's Tower: walk out through the line on foot from several sides, then walk straight on
console.log(await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const T=[69270, 141.3, -31194], res=[];
  const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn, at=()=>[W.p.x,W.p.y,W.p.z].map(v=>Math.round(v));
  for(const [dx,dz] of [[-24,0],[-14,0],[0,18],[0,-18],[-18,14],[24,0]]){ await Q.stand('kurn', [T[0]+dx, T[1]+1, T[2]+dz], {world:true, wait:200}); W.from=null; if(!W.ground && Math.abs(W.p.y-T[1])>20){ res.push('no floor '+dx+','+dz); continue } const before=where(); let out=false;
    for(let f=0;f<120 && !out;f++){ W.yaw=Math.atan2(-(T[0]-W.p.x), -(T[2]-W.p.z)); await Q.frames(1,['KeyW']); if(A.busy||W.hold||where()!==before){ await Q.idle(); for(let k=0;k<60&&W.hold;k++) await s(100); out=true } }
    if(!out){ res.push('not taken from '+dx+','+dz); continue }
    await s(800); const land=at(), yaw=+W.yaw.toFixed(2), z=where(); let n=0, back=null; for(;n<150;n++){ await Q.frames(1,['KeyW']); if(A.busy||W.hold||where()!==z){ await Q.idle(); for(let k=0;k<60&&W.hold;k++) await s(100); back=where(); break } }
    res.push('from '+dx+','+dz+': out at '+land.join(' ')+' yaw '+yaw+' in '+z+'; walking straight on: '+(back?'taken back to '+back+' after '+(n/30).toFixed(1)+' s':'stays in '+where())); break; }
  return res.join(' | ') })()`));
ws.close(); process.exit(0);
