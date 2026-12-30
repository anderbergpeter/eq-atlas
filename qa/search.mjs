// the outer side of the passage: walk at it from outside, and picture it. node qa/fear3.mjs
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
// the search for what monsters drop: the lists for three words, then where the camera and the mark end up for every spot in an open zone (FROM, TO)
const snapF = async (n) => { const p = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 }); fs.writeFileSync(`qa/pics/find-${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
for (const [w, h, tag] of process.env.FROM ? [] : [[1280, 720, 'wide'], [390, 844, 'phone']]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: tag === 'phone' });
  for (const word of ['mosscovered twig', 'bronze', 'iron ration']) {
    const r = await ev(`(async()=>{ const q=document.querySelector('#q'), s=(ms)=>new Promise(r=>setTimeout(r,ms)); q.focus(); q.value=${JSON.stringify(word)}; q.dispatchEvent(new Event('input',{bubbles:true})); await s(2500); const h=document.querySelector('#hits'), b=[...h.querySelectorAll('button')]; return JSON.stringify({ hits:b.length, first:b.slice(0,3).map(x=>x.innerText.replace(/\\s+/g,' ')), wider:h.scrollWidth>h.clientWidth+1, out:h.getBoundingClientRect().right>innerWidth+1 }) })()`);
    console.log(tag, word, r); await snapF(`${tag}-${word.replace(/ /g, '-')}`);
  }
}
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await ev(`(async()=>{ const A=atlas; document.querySelector('#q').value=''; document.querySelector('#hits').innerHTML=''; await A.ui._drops(); const seen=new Set(); window.__S=A.ui.loot.map(x=>x.loot).filter(l=>l.loc&&!l.e&&!['under','plane'].includes(A.W.zones[l.zone].kind)).filter(l=>{ const k=l.zone+l.loc; if(seen.has(k)) return false; seen.add(k); return true }); return 1 })()`);
console.log('spots in open zones', await ev('window.__S.length'));
const from = +process.env.FROM || 0, to = +process.env.TO || 80, bad = [];
for (let i = from; i < to; i += 10) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)), res=[]; for(const l of window.__S.slice(${i},${Math.min(i + 10, to)})){ A.goLoc(l); await s(150); for(let k=0;k<80 && (A.busy||A.rig.anim);k++) await s(100); await s(900); const w=A.W.zones[l.zone], t=w.turn?1:-1, x=t*l.loc[1]+w.off[0], z=t*l.loc[0]+w.off[1]; const h=A.terrain.height(x,z); while(!W.gather(x,z,20)) await s(50); const fl=W.floor(x,z,h+400), top=fl>-1e6?Math.max(fl,h):h; const c=A.cam.position, at=A.rig.T.clone(); at.set(x, top+4, z); const d=at.clone().sub(c), len=d.length(); const clear=await W.sees({origin:c.clone(), direction:d.normalize()}, len-6); const slope=Math.max(Math.abs(A.terrain.height(x+6,z)-A.terrain.height(x-6,z)), Math.abs(A.terrain.height(x,z+6)-A.terrain.height(x,z-6)))/12; res.push({ name:l.name, zone:l.zone, loc:l.loc, clear, land:Math.round(h), floorAbove:Math.round(top-h), slope:+slope.toFixed(1), camUnder:c.y<A.terrain.height(c.x,c.z) }) } return JSON.stringify(res) })()`);
  let list; try { list = JSON.parse(r); } catch { console.log(i, String(r).slice(0, 300)); continue; }
  for (const k of list) if (!k.clear || k.camUnder || (k.land < -3 && k.floorAbove < 2) || k.slope > 2.5 || k.floorAbove > 40) bad.push({ i: i + list.indexOf(k), ...k });
}
console.log('looked at', from, 'to', to, 'doubtful', bad.length); for (const k of bad) console.log(JSON.stringify(k));
fs.writeFileSync(`qa/find-bad-${from}.json`, JSON.stringify(bad));
ws.close(); process.exit(0);
