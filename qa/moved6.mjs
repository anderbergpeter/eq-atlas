// the six moved zones, 0.1.33 against 0.1.34: ground heights at the same local points, named in the same place, a view from above
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false });
const out = {};
for (const [tag, url] of [['33', 'http://localhost:8141/qa/old/atlas/'], ['34', 'http://localhost:8141/atlas/']]) {
  await send('Page.navigate', { url: url + '?q=1&open&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready && !!atlas.mobs?.ready && !!document.querySelector("#intro")?.classList.contains("gone")')) !== true; i++) await sleep(300);
  await ev(fs.readFileSync('qa/inject.js', 'utf8'));
  out[tag] = {};
  for (const z of ['nektulos', 'lavastorm']) {
    const r = await ev(`(async()=>{ const a=atlas, W=a.walk, o=a.W.zones.${z}.off, y=a.W.zones.${z}.y; const pts=a.mobs.list.filter(e=>e.zone==='${z}').map(e=>[e.at.x-o[0], e.at.z-o[1], e.id, e.at.y-y]); const ex=a.exits.filter(e=>e.a==='${z}').map(e=>[e.x-o[0], e.z-o[1]]);
      const all=[...pts,...ex]; const xs=all.map(p=>p[0]), zs=all.map(p=>p[1]); const x0=Math.min(...xs)-200, x1=Math.max(...xs)+200, z0=Math.min(...zs)-200, z1=Math.max(...zs)+200;
      const cx=o[0]+(x0+x1)/2, cz=o[1]+(z0+z1)/2; a.ground(); a.rig.setFree(false); a.rig.fly(cx,cz,Math.max(x1-x0,z1-z0)*1.25,{dur:0, tilt:1.55, yaw:0}); await new Promise(r=>setTimeout(r,6000));
      await a.walk._ready(cx,cz);
      const H=[], n=50; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const x=o[0]+x0+(x1-x0)*i/(n-1), zz=o[1]+z0+(z1-z0)*j/(n-1); H.push(+(a.land(x,zz)-y).toFixed(1)) }
      atlas.ui.hide(); return { box:[x0,x1,z0,z1].map(Math.round), H, named: pts.map(p=>[p[2], Math.round(p[0]), Math.round(p[1]), Math.round(p[3]), +(a.land(o[0]+p[0], o[1]+p[1])-y).toFixed(1)]) } })()`);
    out[tag][z] = r; await sleep(1500);
    const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(`qa/pics/phone/six-${z}-${tag}.jpg`, Buffer.from(s.result.data, 'base64'));
  }
}
for (const z of ['nektulos', 'lavastorm']) {
  const a = out['33'][z], b = out['34'][z]; if (typeof a !== 'object' || typeof b !== 'object') { console.log(z, a, b); continue; }
  const d = a.H.map((h, i) => Math.abs(h - b.H[i])); const big = d.map((v, i) => [v, i % 50, (i / 50) | 0]).filter((x) => x[0] > 6);
  console.log(z, 'box', a.box.join(), b.box.join(), '| points differing over 6:', big.length, 'of', d.length, 'max', Math.max(...d).toFixed(1), JSON.stringify(big.slice(0, 6)));
  const nm = a.named.filter((n) => { const m = b.named.find((q) => q[0] === n[0]); return !m || Math.hypot(m[1] - n[1], m[2] - n[2]) > 3 || Math.abs(m[3] - n[3]) > 4; }); console.log(z, 'named', a.named.length, 'moved within zone:', JSON.stringify(nm.map((n) => [n, b.named.find((q) => q[0] === n[0])])).slice(0, 600));
}
ws.close(); process.exit(0);
