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
// the hit lists with the interface shown, and pictures of where some doubtful choices land
const snapF = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/find-${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
await ev('window.Q?.hideUI(false)');
for (const word of ['mosscovered twig', 'iron ration']) console.log(word, await ev(`(async()=>{ const q=document.querySelector('#q'), s=(ms)=>new Promise(r=>setTimeout(r,ms)); q.focus(); q.value=${JSON.stringify(word)}; q.dispatchEvent(new Event('input',{bubbles:true})); await s(2500); return JSON.stringify([...document.querySelectorAll('#hits button')].slice(0,4).map(x=>x.textContent.replace(/\\s+/g,' '))) })()`)), await snapF('list-' + word.replace(/ /g, '-'));
await ev(`(async()=>{ const A=atlas; const q=document.querySelector('#q'); q.value=''; q.blur(); document.querySelector('#hits').innerHTML=''; await A.ui._drops(); const seen=new Set(); window.__S=A.ui.loot.map(x=>x.loot).filter(l=>l.loc&&!l.e&&!['under','plane'].includes(A.W.zones[l.zone].kind)).filter(l=>{ const k=l.zone+l.loc; if(seen.has(k)) return false; seen.add(k); return true }); return 1 })()`);
for (const i of (process.env.SHOW || '1,8,16,49,50,23,0,76,12').split(',').map(Number)) { const name = await ev(`(async()=>{ const A=atlas, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const l=window.__S[${i}]; A.goLoc(l); await s(300); for(let k=0;k<100 && (A.busy||A.rig.anim||A.terrain.pending.size>4);k++) await s(100); await s(3000); return l.name+' / '+l.zone+' '+l.loc })()`); console.log(i, name); await snapF('spot-' + i); }
ws.close(); process.exit(0);
