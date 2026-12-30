import { page } from './quest/lib.mjs';
const mobile = process.argv[2] === 'phone', tag = mobile ? 'ph' : 'pc';
const P = await page(); await P.size(...(mobile ? [375, 812] : [1280, 720])); await P.go(); await P.sleep(2500);
const { ev, sleep, send } = P;
const wait = async () => { await sleep(1500); for (let t = 0; t < 60 && await ev('!!(atlas.busy || atlas.rig.anim || atlas.structs.busy)'); t++) await sleep(300); await sleep(800); };
const at = (sel) => ev(`(async () => { const a = document.querySelector('${sel}'); if (!a) return null; a.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 700)); const r = a.getClientRects()[0]; return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2, t: a.textContent }); })()`).then((s) => s && JSON.parse(s));
const touch = async (x, y) => { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const hover = (x, y) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
const click = async (x, y) => { await hover(x, y); for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
const floating = `JSON.stringify([...document.body.querySelectorAll('body > *, body > * > .nf-win, [class*=win]')].filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return (s.position === 'fixed' || s.position === 'absolute') && r.width > 100 && r.height > 60 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .5 && /item|tip|win|loot/i.test(e.className); }).map((e) => { const r = e.getBoundingClientRect(); return { c: e.className, box: [r.left, r.top, r.right, r.bottom].map(Math.round), link: e.querySelector('a')?.href, text: e.innerText.slice(0, 120).replace(/\\n+/g, ' | ') }; }))`;
await ev(`atlas.ui.quests.open('treant-fists', 1)`); await wait();
console.log('things', await ev(`[...document.querySelectorAll('#panel [data-nf-item]')].length + ' links, ' + [...document.querySelectorAll('#panel [data-it]')].map((e) => e.textContent).join() + ' plain'`));
let a = await at('#panel table [data-nf-item]'); console.log('reward', a?.t);
const tabs = async () => (await (await fetch('http://127.0.0.1:9769/json')).json()).filter((t) => t.type === 'page').map((t) => t.url);
if (mobile) await touch(a.x, a.y); else await hover(a.x, a.y);
await sleep(1500); console.log('window', await ev(floating)); await P.shot(tag + '-win');
console.log('tabs after', (await tabs()).map((u) => u.slice(0, 60)));
if (mobile) { await touch(180, 40); await sleep(800); console.log('after tap outside', await ev(floating)); } else { await click(a.x, a.y); await sleep(2500); const t = await tabs(); console.log('tabs after click', t.map((u) => u.slice(0, 70))); for (const p of (await (await fetch('http://127.0.0.1:9769/json')).json()).filter((t) => t.type === 'page' && t.url.includes('wiki'))) await fetch('http://127.0.0.1:9769/json/close/' + p.id); await send('Page.bringToFront'); await hover(900, 300); await sleep(600); console.log('after leaving', await ev(floating)); }
// names in the step text
for (const [quest, step, sel] of [['treant-fists', 1, '#panel li[data-step="2"] .goto'], ['bard-epic', 1, '#panel li[data-step="3"] .goto'], ['fx', 0, '#panel .goto.more']]) {
  if (quest === 'fx') { const found = await ev(`(async () => { for (const id of ['magician-epic', 'ranger-epic', 'gnoll-bounty', 'crushbone-belts', 'bat-fur', 'monk-epic', 'shaman-epic']) { await atlas.ui.quests.open(id, 1); await new Promise((r) => setTimeout(r, 1500)); const b = [...document.querySelectorAll('#panel .goto.more')].find((x) => /spot/.test(x.textContent)); if (b) return id + ': ' + b.closest('p').textContent.slice(0, 150); } return null; })()`); console.log('spot link in', found); if (!found) break; await wait(); }
  else { await ev(`atlas.ui.quests.open('${quest}', ${step})`); await wait(); }
  a = await at(quest === 'fx' ? '#panel .goto.more' : sel); if (!a) { console.log('no', sel); continue; }
  if (!mobile) { await hover(a.x, a.y); await sleep(700); console.log(a.t, 'tip:', await ev(`document.querySelector('.loctip')?.textContent || null`)); await P.shot(tag + '-tip'); }
  const T0 = await ev(`JSON.stringify([atlas.rig.T.x, atlas.rig.T.z].map(Math.round))`);
  if (mobile) await touch(a.x, a.y); else await click(a.x, a.y);
  await wait(); console.log(a.t, '->', await ev(`JSON.stringify({ lit: document.querySelector('#panel li.on')?.dataset.step, mode: atlas.mode, zone: atlas.zoneIn || atlas.zoneAt(atlas.rig.T.x, atlas.rig.T.z), T: [atlas.rig.T.x, atlas.rig.T.z].map(Math.round), tip: document.querySelector('.loctip')?.textContent || null, hash: location.hash })`), 'from', T0); await P.shot(tag + '-fly-' + quest);
}
P.done();
