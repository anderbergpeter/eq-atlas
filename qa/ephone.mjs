// simulated phone: visit, tap Walk, tap the sign with the name, the card opens, its cross closes it, the sign comes back
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9769/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tap = async (at) => { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] }); await sleep(60); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(1500); };
const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/shot/${name}.jpg`, Buffer.from(s.result.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&p=' + Date.now() }); await sleep(3000); for (let i = 0; i < 200 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300);
const state = `(() => { const b = document.querySelector('#ask'), p = document.querySelector('#panel'), r = b.getBoundingClientRect(), at = [r.x + r.width / 2, r.y + r.height / 2], top = b.hidden ? null : document.elementFromPoint(...at); const x = [...p.querySelectorAll('button')].find((n) => /^(×|✕|✖|close)$/i.test(n.textContent.trim()) || /close/i.test(n.getAttribute('aria-label') || '')); const xr = x?.getBoundingClientRect(); const c = p.getBoundingClientRect(); return JSON.stringify({ walking: atlas.walk.on && !!atlas.rig.foot, sign: b.hidden ? '' : b.textContent.trim(), box: b.hidden ? null : [r.x, r.y, r.width, r.height].map(Math.round), tappable: b.hidden ? null : !!top && b.contains(top), card: p.hidden ? '' : (p.querySelector('h2,h1,h3')?.textContent || '').trim(), cross: p.hidden || !xr ? null : [xr.x + xr.width / 2, xr.y + xr.height / 2], cardTop: p.hidden ? null : Math.round(c.y), at }); })()`;
const find = `(() => { const x = document.querySelector('#b-walk'); const r = x.getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]); })()`;
for (const name of ['Barthal', 'Lady Shae', 'Vessel Drozlin', 'orc warlord']) {
  await ev(`(async () => { atlas.walk.stop(); atlas.ui.hide(); await new Promise((r) => setTimeout(r, 800)); const e = atlas.mobs.list.find((x) => x.name === '${name}'); atlas.rig.setFree(false); atlas.ground(); atlas.mobs.go(e); await new Promise((r) => setTimeout(r, 7000)); return 1 })()`);
  await tap(JSON.parse(await ev(find))); await sleep(4000);
  const s0 = JSON.parse(await ev(state)); if (name === 'Barthal') await shot('e-phone-sign');
  if (!s0.sign) { console.log(name, 'no sign', JSON.stringify(s0)); continue; }
  await tap(s0.at); const s1 = JSON.parse(await ev(state)); if (name === 'Barthal') await shot('e-phone-card');
  let s2 = null; if (s1.cross) { await tap(s1.cross); s2 = JSON.parse(await ev(state)); }
  console.log(name, JSON.stringify({ sign: s0.sign, box: s0.box, tappable: s0.tappable, card: s1.card, signWhileOpen: s1.sign, cross: !!s1.cross, walkingWhileOpen: s1.walking, cardTop: s1.cardTop, afterCross: s2 && { card: s2.card, sign: s2.sign, walking: s2.walking } }));
}
ws.close(); process.exit(0);
