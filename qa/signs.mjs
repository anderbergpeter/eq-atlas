// the zone signs that hung high up (QA-023): picture them from the ground and from the air
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&r=' + Date.now() }); await sleep(2500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI(false)');
fs.mkdirSync('qa/pics/signs', { recursive: true });
for (const [a, b] of [['frontiermtns', 'overthere'], ['frontiermtns', 'lakeofillomen'], ['burningwood', 'skyfire'], ['swampofnohope', 'firiona']]) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const e0=A.exits.find(e=>e.a==='${a}'&&e.b==='${b}'&&e.k!=='boat'); if(!e0) return 'no sign'; const e=e0.at?{x:e0.at[0],y:e0.y,z:e0.at[1]}:e0; A.walk.stop(); await Q.idle(); if(A.mode!=='world') await A.leave(); A.ground(); A.rig.setFree(false); A.rig.fly(e.x,e.z,420,{dur:0,tilt:.5}); await s(1500); await W._ready(e.x,e.z); await s(3000); const V=A.cam.position.constructor; const pt=(y)=>{ const v=new V(e.x,y,e.z).project(A.cam); return [Math.round((v.x+1)*400), Math.round((1-v.y)*260)]; }; window.__pts={ground:pt(A.land(e.x,e.z)), at26:pt(A.land(e.x,e.z)+26), old:pt(e0.y)}; const lab=[...document.querySelectorAll('*')].filter(n=>n.children.length<3 && /exit/.test(n.className+'') && getComputedStyle(n).display!=='none').map(n=>{const r=n.getBoundingClientRect(); return [n.textContent.trim().slice(0,30),Math.round(r.x),Math.round(r.y),getComputedStyle(n).opacity]}).filter(l=>l[1]>0&&l[1]<800&&l[2]>0&&l[2]<520); return { pts:window.__pts, lab:lab.slice(0,4) } })()`);
  console.log(a, b, JSON.stringify(r));
  const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`qa/pics/signs/${a}-${b}.jpg`, Buffer.from(sh.result.data, 'base64'));
}
ws.close(); process.exit(0);
