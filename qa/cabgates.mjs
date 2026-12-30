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
// from well inside Cabilis out through each gate to the other zone's end of the way, and back in. node qa/cabgates.mjs
const IN0 = [65330, 97, -25443];
const G = [['Field of Bone', 'cabeast', [66226, 95, -26677], 'fieldofbone', [66295, 183, -27759]],
  ['Swamp of No Hope', 'cabeast', [66257, 95, -25438], 'swampofnohope', [66465, 103, -24495]],
  ['Lake of Ill Omen', 'cabwest', [64849, 95, -24729], 'lakeofillomen', [67884, 242, -24079]],
  ['Warsliks Woods', 'cabwest', [64305, 95, -26179], 'warslikswood', [63159, 479, -26886]]];
const only = process.argv[2];
for (const [name, city, gate, other, far] of G) {
  if (only && !name.startsWith(only)) continue;
  for (const [dir, zf, from, to] of [['out', city, IN0, far], ['in', other, far, IN0]]) {
    console.log(name, dir, await ev(`(async()=>{ const W=atlas.walk, gate=${JSON.stringify(gate)}; await Q.stand('${zf}', ${JSON.stringify(from)}, {world:true, wait:3000}); const p=Q.pos().world.map(Math.round); let near=1e9, ny=0, top=-1e9, lo=1e9; const t=[]; const up=W.update.bind(W); let k=0; W.update=(d)=>{ up(d); const g=Math.hypot(W.p.x-gate[0], W.p.z-gate[2]); if(g<near){ near=g; ny=W.p.y } top=Math.max(top,W.p.y); lo=Math.min(lo,W.p.y); if(k++%90===0) t.push([Math.round(W.p.x),Math.round(W.p.y),Math.round(W.p.z)]) }; W._gate=()=>{}; const goal=${JSON.stringify(to)}, legs=[]; let r={r:'',total:0}; for(const q of [gate, goal]){ const g=await Q.go(q, {D:4, max:250000, tries:14}); r={ r:g.r, total:r.total+g.total, left:g.left }; legs.push(g.r+(g.left?' '+g.left+' short':'')) } delete W.update; const step=Math.max(1,Math.floor(t.length/10)); return JSON.stringify({ legs, start:p, r:r.r, total:r.total, left:r.left, end:Q.pos().world.map(Math.round), atGate:[Math.round(near),Math.round(ny)], lowHigh:[Math.round(lo),Math.round(top)], trail:t.filter((q,i)=>i%step===0) }) })()`));
    await shot(`cab-${name.slice(0, 4)}-${dir}`);
  }
}
ws.close(); process.exit(0);
