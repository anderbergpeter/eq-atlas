// fingers on the phone, low screens, the keyboard's room, the gallery of the named; and the proposed CSS tried in the page only
import { phone, PHONES } from './phone.mjs';
const p = await phone('http://localhost:8141/atlas/?q=0', 'mid'); const { ev, shot, sleep, send } = p;
const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
const drag = async (from, to, steps = 12) => { await touch('touchStart', from); for (let s = 1; s <= steps; s++) { await touch('touchMove', from.map((f, i) => [f[0] + (to[i][0] - f[0]) * s / steps, f[1] + (to[i][1] - f[1]) * s / steps])); await sleep(30); } await touch('touchEnd', []); await sleep(900); };
const tap = async (x, y) => { await touch('touchStart', [[x, y]]); await sleep(60); await touch('touchEnd', []); await sleep(900); };
const rig = () => ev(`[atlas.rig.T.x, atlas.rig.T.z, atlas.rig.D, atlas.rig.yaw, atlas.rig.tilt].map((v) => +v.toFixed(2))`);
// one finger, two fingers
await ev(`atlas.go('commons')`); await sleep(3500); await ev(`atlas.ui.hide()`);
let a = await rig(); await drag([[200, 400]], [[200, 250]]); let b = await rig(); console.log('one finger drag moves the map:', Math.hypot(b[0] - a[0], b[1] - a[1]) > 1, JSON.stringify([a, b]));
a = await rig(); await drag([[150, 400], [240, 400]], [[60, 400], [330, 400]]); b = await rig(); console.log('two fingers apart zoom in:', b[2] < a[2] * .9, a[2], b[2]);
a = await rig(); await drag([[195, 300], [195, 480]], [[285, 390], [105, 390]]); b = await rig(); console.log('two fingers twisting turn the view:', Math.abs(b[3] - a[3]) > .1, a[3], b[3]);
a = await rig(); await drag([[150, 450], [240, 450]], [[150, 300], [240, 300]]); b = await rig(); console.log('two fingers up and down tilt:', Math.abs(b[4] - a[4]) > .05, a[4], b[4]);
// tap a name on the map
await ev(`atlas.ui.hide(); atlas.go('qeytoqrg')`); await sleep(3500); await ev(`atlas.ui.hide()`); await sleep(800);
const lb = await ev(`(()=>{const l=[...document.querySelectorAll('.lb.hot')].map(e=>{const r=e.querySelector('b').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, e.textContent]}).filter(x=>x[0]>20&&x[0]<370&&x[1]>90&&x[1]<700); return l[0]||null})()`);
if (lb) { const at = await rig(); await tap(lb[0], lb[1]); console.log('tap on the name', JSON.stringify(lb[2]), '-> card:', await ev(`document.querySelector('#panel').hidden ? 'no card' : document.querySelector('#panel h2').textContent`), 'moved', JSON.stringify([at, await rig()])); await shot('touch-label'); }
// sizes of the things to press
console.log('small targets:', JSON.stringify(await ev(`(()=>{ atlas.ui.zone('qeynos'); return [...document.querySelectorAll('footer button, footer input, #about summary, #panel .x, #panel .links button, #panel .pill')].map((e)=>{const r=e.getBoundingClientRect(); return [e.id||e.className||e.tagName, Math.round(r.width), Math.round(r.height)]}).filter((x,i,l)=>x[2]>0&&x[2]<32&&l.findIndex(y=>y[0]===x[0])===i)})()`)));
// walking with the stick
await ev(`atlas.ui.hide(); atlas.go('commons')`); await sleep(3000); await ev(`document.querySelector('#b-walk').click()`); await sleep(3500);
const s = await ev(`(()=>{const r=document.querySelector('#stick').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]})()`);
const where = () => ev(`[atlas.cam.position.x, atlas.cam.position.z, atlas.rig.yaw].map((v) => +v.toFixed(2))`);
a = await where(); await touch('touchStart', [s]); await touch('touchMove', [[s[0], s[1] - 44]]); await sleep(1500);
// a second finger looks around while the first steers
await touch('touchStart', [[s[0], s[1] - 44], [300, 300]]); for (let i = 1; i <= 10; i++) { await touch('touchMove', [[s[0], s[1] - 44], [300 - i * 12, 300]]); await sleep(40); } await sleep(500); await touch('touchEnd', []); b = await where();
console.log('stick walks:', Math.hypot(b[0] - a[0], b[1] - a[1]) > 3, 'looking with the other finger turns:', Math.abs(b[2] - a[2]) > .1, JSON.stringify([a, b]));
a = await where(); await sleep(1200); b = await where(); console.log('stands still after letting go:', Math.hypot(b[0] - a[0], b[1] - a[1]) < 1);
console.log('ways to jump, swim up or dive on the screen:', await ev(`[...document.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().height && /jump|swim|dive|rise|up|down/i.test(e.textContent + e.title + e.id)).map((e) => e.id || e.textContent).join() || 'none'`));
await ev(`document.querySelector('#b-walk').click()`); await sleep(1500);
// low screens and the room left over the keyboard
const ALL = 'header, #panel, #here, #about, #storeys, #help, #say, #note, #hits, .nf-tip';
const look = async (name) => { await sleep(900); await shot(name); const r = await ev(`__probe(${JSON.stringify(ALL)}).filter((x) => !/#panel span|footer/.test(x.el)).map((x) => x.kind + ': ' + x.el + ' ' + x.px + 'px')`); const o = await ev(`[['header','#panel'],['header','#help'],['header','#say'],['#panel','#storeys'],['#here','footer']].map(([a,b]) => [a,b,__over(a,b)]).filter(x => x[2])`); console.log(name, JSON.stringify(r), 'overlap', JSON.stringify(o)); };
await p.size('landsmall'); await ev(`atlas.ui.zone('qeynos')`); await look('landsmall-zone'); await ev(`atlas.ui.mob(atlas.mobs.find('lord-nagafen'))`); await look('landsmall-named'); await ev(`atlas.ui.hide(); document.querySelector('#b-help').click()`); await look('landsmall-help'); await ev(`document.querySelector('#b-help').click(); document.querySelector('#b-say').click()`); await look('landsmall-say'); await ev(`document.querySelector('#sayno').click()`);
// 390 x 500: about what is left above a phone's keyboard
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 460, deviceScaleFactor: 2, mobile: true }); await sleep(600);
await ev(`(()=>{const q=document.querySelector('#q'); q.focus(); q.value='the'; q.dispatchEvent(new Event('input')); return 1})()`); await look('keyboard-search'); await ev(`(()=>{const q=document.querySelector('#q'); q.value=''; q.dispatchEvent(new Event('input')); q.blur(); document.querySelector('#b-say').click(); return 1})()`); await look('keyboard-say'); await ev(`document.querySelector('#sayno').click()`);
// the proposed rules, only in this page
await p.size('se');
const css = `.nf-win span { display: inline-block; max-width: 100%; white-space: normal; } @media (max-height: 480px), (max-width: 820px) { #help, #say { max-height: calc(100dvh - 130px); overflow: auto; } } @media (max-width: 820px), (max-height: 480px) { footer { left: 8px; right: 8px; overflow-x: auto; } body:has(#panel:not([hidden])) #note { display: none; } }`;
await ev(`document.head.insertAdjacentHTML('beforeend', '<style id="qa-fix">' + ${JSON.stringify(css)} + '</style>')`);
for (const size of ['se', 'mid', 'land']) {
  await p.size(size);
  console.log('with the rules, ' + size + ': item windows sticking out', await ev(`(async()=>{ const { Facts } = await import('/atlas/named/facts.js?qa'); const F = window.__F ??= new Facts('/atlas/named/', ''); await F.load(); const a = document.createElement('a'); a.href='https://example.invalid/'; a.style.cssText='position:fixed;left:20px;top:50%'; document.body.append(a); let bad = 0, tall = 0, n = 0; for (const name of Object.keys(F.items)) { a.dataset.nfItem = name; F.show(a, true); const w = F.tip.querySelector('.nf-win'); if (w.scrollWidth > w.clientWidth + 1) bad++; if (F.tip.getBoundingClientRect().height > innerHeight - 16) tall++; F.hide(); if (++n % 200 === 0) await new Promise((r) => setTimeout(r, 0)); } a.remove(); return bad + ' of ' + n + ', taller than the screen ' + tall; })()`));
  await ev(`document.querySelector('#b-help').click()`); await look('fix-' + size + '-help'); await ev(`document.querySelector('#b-help').click()`);
}
// the gallery of the named
await p.size('mid'); await p.go('http://localhost:8141/atlas/named/', "!!window.gallery && !!document.querySelector('#card h2')");
for (const size of ['se', 'mid', 'land', 'landsmall']) {
  await p.size(size); await sleep(2500);
  const probe = () => ev(`__probe('#side, #card, #tools').map((x) => x.kind + ': ' + x.el + ' ' + x.px + 'px')`);
  const over = () => ev(`[['#side','#card'],['#side','#tools'],['#card','#tools']].map(([a,b]) => [a,b,__over(a,b)]).filter(x => x[2])`);
  await shot(`gallery-${size}`); console.log('gallery', size, JSON.stringify(await probe()), JSON.stringify(await over()));
  if (await ev(`getComputedStyle(document.querySelector('#more')).display !== 'none'`)) { await ev(`document.querySelector('#more').click()`); await sleep(800); await shot(`gallery-${size}-open`); console.log('gallery', size, 'facts open', JSON.stringify(await probe()), JSON.stringify(await over())); await ev(`document.querySelector('#more').click()`); }
}
if (p.errors.length) console.log('page errors: ' + p.errors.slice(0, 5).join(' | ').slice(0, 600));
await p.close(); process.exit(0);
