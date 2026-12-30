// key E on foot: opens the card of the one in front, E again closes, walking away closes, not through walls. node qa/ekey.mjs from count
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9769/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const key = async (code, k, vk, hold = 60) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: k, windowsVirtualKeyCode: vk }); await sleep(hold); await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: k, windowsVirtualKeyCode: vk }); };
const [from = '0', count = '10'] = process.argv.slice(2);
await send('Runtime.enable');
await ev(`window.__e = { state() { const a = atlas, b = document.querySelector('#ask'), p = document.querySelector('#panel'); return { sign: b.hidden ? '' : b.textContent.trim(), card: p.hidden ? '' : (p.querySelector('h2,h1,h3')?.textContent || '').trim(), foot: !!a.rig.foot }; },
  list() { const A = atlas, all = A.mobs.list.filter((e) => !e.astray && (A.W.zones[e.zone].city || A.Z[e.zone]?.city || A.W.zones[e.zone].kind === 'under')); const step = Math.max(1, Math.floor(all.length / 60)); return all.filter((e, i) => i % step === 1); },
  async visit(i) { const A = atlas, W = A.walk, e = this.list()[i], s = (ms) => new Promise((r) => setTimeout(r, ms)); W.stop(); A.ui.hide(); await s(300); A.rig.setFree(false); A.ground(); A.mobs.go(e); await s(800); for (let t = 0; t < 120 && (A.rig.anim || A.busy || !A.mobs.out.get(e)?.mesh); t++) await s(100); A.ui.bW.click(); for (let t = 0; t < 120 && !(W.on && A.rig.foot && !W.glide && !W.hold); t++) await s(100); A.ui.hide(); await s(1500); this.e = e; return { name: e.name, zone: e.zone, shop: !!e.shop, walking: !!(W.on && A.rig.foot), before: A.mobs.before()?.name || '' }; } }; 1`);
const t0 = Date.now(); let i = +from;
for (; i < +from + +count && Date.now() - t0 < 95000; i++) {
  const v = await ev(`__e.visit(${i})`); if (typeof v !== 'object') { console.log(i, v); continue; }
  const s0 = await ev('__e.state()'); await key('KeyE', 'e', 69); await sleep(900); const s1 = await ev('__e.state()'); await key('KeyE', 'e', 69); await sleep(900); const s2 = await ev('__e.state()');
  await key('KeyE', 'e', 69); await sleep(700); const s3 = await ev('__e.state()'); await key('KeyS', 's', 83, 1500); await sleep(900); const s4 = await ev('__e.state()');
  const dist = await ev(`(() => { const f = atlas.mobs.out.get(__e.e), w = atlas.walk; return [Math.round(Math.hypot((f?.pos.x ?? __e.e.at.x) - w.p.x, (f?.pos.z ?? __e.e.at.z) - w.p.z)), Math.round(45 + __e.e.tall * 1.2), Math.round(w.p.y - (f?.pos.y ?? __e.e.at.y))]; })()`); const line = { distAway: dist, i, ...v, sign: s0.sign, E: s1.card, EE: s2.card, again: s3.card, away: s4.card, signAfter: s4.sign }; fs.appendFileSync('qa/ekey.log', JSON.stringify(line) + '\n'); console.log(JSON.stringify(line));
}
console.log('next', i, 'of', await ev('__e.list().length')); ws.close(); process.exit(0);
