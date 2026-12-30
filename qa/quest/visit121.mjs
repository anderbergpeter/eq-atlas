import { page } from './lib.mjs';
const P = await page(), U = 'https://eq-atlas.abacs.workers.dev/atlas/?test', at = () => new Date().toISOString().slice(11, 19);
const req = new Map();
P.ws.addEventListener('message', (m) => { const d = JSON.parse(m.data), p = d.params; if (!d.method?.startsWith('Network.')) return;
  if (d.method === 'Network.requestWillBeSent' && p.request.url.includes('/api/')) req.set(p.requestId, { t: at(), url: p.request.url.replace(/^https:\/\/[^/]+/, ''), type: p.type, body: p.request.postData, status: null });
  const r = req.get(p.requestId); if (!r) return;
  if (d.method === 'Network.responseReceived') r.status = p.response.status; else if (d.method === 'Network.responseReceivedExtraInfo') r.status ??= p.statusCode; else if (d.method === 'Network.loadingFailed') r.failed = p.errorText; });
await P.size(1280, 720); await P.send('Page.navigate', { url: 'about:blank' }); await P.send('Storage.clearDataForOrigin', { origin: 'https://eq-atlas.abacs.workers.dev', storageTypes: 'local_storage,cookies' }); await P.send('Network.enable', { maxPostDataSize: 20000 });
console.log('start UTC', new Date().toISOString()); await P.send('Page.navigate', { url: U }); await P.ready(); const t0 = Date.now(); console.log(at(), 'ready', await P.ev('document.visibilityState + " testing=" + atlas.testing + " v=" + window.V.version'));
const click = async (sel) => { const c = await P.ev(`(() => { const e = ${sel}; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!Array.isArray(c)) { console.log('missing', sel, c); return false; } for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await P.send('Input.dispatchMouseEvent', { type, x: c[0], y: c[1], button: 'left', clickCount: 1 }); return true; };
const seek = async (text) => { await click(`document.querySelector('#q')`); await P.ev(`(() => { const q = document.querySelector('#q'); q.focus(); q.select(); })()`); await P.send('Input.insertText', { text }); await P.sleep(1800); const first = await P.ev(`document.querySelector('#hits > *')?.innerText.replace(/\\s+/g, ' ')`); console.log(at(), 'search', text, '->', first); await click(`document.querySelector('#hits > *')`); await P.sleep(7000); };
const where = () => P.ev(`(() => { const A = atlas, r = A.rig, p = r.foot ? A.cam.position : r.T; return JSON.stringify({ mode: A.mode, zone: A.mode === 'world' ? A.zoneHere(p.x, p.z) : A.zoneIn, D: Math.round(r.D), foot: !!r.foot, card: document.querySelector('#panel:not([hidden]) h2')?.textContent }); })()`);
await seek('Lake Rathetear'); console.log(at(), 'there', await where());
if (JSON.parse(await where()).D >= 5000) { for (let i = 0; i < 12 && JSON.parse(await where()).D >= 3000; i++) { await P.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 800, y: 380, deltaX: 0, deltaY: -240 }); await P.sleep(500); } console.log(at(), 'zoomed in', await where()); }
await P.sleep(15000); console.log(at(), 'stayed', await where()); await P.shot('v121-zone');
await seek('Library Book'); console.log(at(), 'quest', await where());
await seek('Geoard Bluehawk'); console.log(at(), 'shop', await where(), await P.ev(`!!atlas.mobs.list.find((e) => e.name === 'Geoard Bluehawk')?.shop`)); await P.shot('v121-shop');
console.log(at(), 'fault'); await P.ev(`void setTimeout(()=>{throw new Error('QA test fault')},10)`); await P.sleep(3000);
await click(`document.querySelector('#b-say')`); await P.sleep(800); await click(`document.querySelector('#saytext')`); await P.send('Input.insertText', { text: 'QA test 0.1.121' }); await P.sleep(500);
console.log(at(), 'form', await P.ev(`JSON.stringify({ text: document.querySelector('#saytext').value, where: document.querySelector('#saywhere').textContent })`)); await P.shot('v121-say');
console.log(at(), 'send'); await click(`document.querySelector('#say [type=submit]')`); await P.sleep(2500);
console.log(at(), 'after send', await P.ev(`JSON.stringify({ formHidden: document.querySelector('#say').hidden, note: [...document.querySelectorAll('body *')].filter((e) => !e.children.length && /feedback is sent|could not be sent|a lot at once/i.test(e.textContent)).map((e) => e.textContent.trim()) })`)); await P.shot('v121-sent');
while (Date.now() - t0 < 150000) await P.sleep(5000);
console.log(at(), 'kept', await P.ev(`JSON.stringify({ local: Object.keys(localStorage), session: Object.keys(sessionStorage), cookie: document.cookie, state: document.visibilityState })`), 'cookies', JSON.stringify(((await P.send('Network.getCookies')).result.cookies || []).map((c) => c.name)));
console.log(at(), 'leaving; seconds since ready', Math.round((Date.now() - t0) / 1000)); await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(6000); console.log('end UTC', new Date().toISOString());
for (const r of req.values()) { let b = r.body; try { const j = JSON.parse(b); b = j.e ? j.e.map((e) => e.filter((x) => x !== '' && x !== 0).join(' ')).join(' | ') + ` [kit ${j.kit}, light ${j.light}, test ${j.test}, v ${j.v}]` : JSON.stringify(j); } catch {} console.log(r.t, r.type, r.url, r.status ?? 'NO STATUS SEEN', r.failed || '', String(b).slice(0, 300)); }
P.done();
