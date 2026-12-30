const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import fs from 'node:fs'; const shot = async (n) => { await ev('atlas.frame(); 1'); const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`qa/pics/shot/${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
const key = async (code, k, vk) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k, windowsVirtualKeyCode: vk }); await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k, windowsVirtualKeyCode: vk }); };
const size = async (w, h, mobile) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }); await send('Emulation.setTouchEmulationEnabled', { enabled: mobile }); };
await send('Runtime.enable'); await send('Page.enable');
await ev(`document.getElementById('qahide')?.remove(); atlas.walk.stop(); atlas.rig.setFree(false); 1`);
for (const [tag, w, h, mob] of [['wide', 1280, 720, false], ['phone', 375, 812, true]]) {
  await size(w, h, mob); if (mob) { await send('Page.reload'); await sleep(3000); for (let i = 0; i < 150 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/slow.js', 'utf8')); } else await sleep(1500);
  console.log(tag, 'buttons', await ev(`JSON.stringify([...document.querySelectorAll('#b-shops')].map((b) => ({ shown: b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== 'hidden', pressed: b.getAttribute('aria-pressed'), parent: b.parentElement.id })))`));
  for (const q of ['backpack', 'Barthal']) {
    console.log(tag, 'search', q, await ev(`(async () => { const i = document.querySelector('#q'); i.focus(); i.value = '${q}'; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 3500)); return [...document.querySelectorAll('#hits > *')].slice(0, 7).map((e) => e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 70)).join(' | ') + '  [' + document.querySelectorAll('#hits > *').length + ']'; })()`));
    await shot(`s-${tag}-${q}`);
  }
  console.log(tag, 'card', await ev(`(async () => { const i = document.querySelector('#q'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); const e = atlas.mobs.list.find((x) => x.shop && x.name === 'Barthal') || atlas.mobs.list.find((x) => x.shop); atlas.mobs.go(e); await new Promise((r) => setTimeout(r, 4000)); atlas.ui.mob(e); await new Promise((r) => setTimeout(r, 4000)); const c = [...document.querySelectorAll('[data-facts]')].pop()?.closest('div[id]') || document.querySelector('#card'); const b = c?.getBoundingClientRect(); const over = [...(c?.querySelectorAll('*') || [])].filter((n) => { const r = n.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length; return JSON.stringify({ id: c?.id, text: c?.textContent.replace(/\\s+/g, ' ').slice(0, 420), box: b && [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], win: [innerWidth, innerHeight], outside: over }); })()`));
  await shot(`s-${tag}-card`);
  const count = `atlas.mobs.out ? [...atlas.mobs.out.keys()].filter((e) => e.shop).length + ' keepers drawn, pressed=' + document.querySelector('#b-shops').getAttribute('aria-pressed') : 0`;
  if (!mob) { console.log(tag, 'before O', await ev(count)); await key('KeyO', 'o', 79); await sleep(3000); console.log(tag, 'after O', await ev(count)); await key('KeyO', 'o', 79); await sleep(4000); console.log(tag, 'O again', await ev(count)); }
}
await send('Emulation.clearDeviceMetricsOverride'); await send('Emulation.setTouchEmulationEnabled', { enabled: false });
ws.close(); process.exit(0);
