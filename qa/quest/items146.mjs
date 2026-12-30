// every item is one row; a row with several sources opens a list, and each source leads where it says
import { page } from './lib.mjs';
const phone = process.argv[2] === 'phone';
const P = await page();
const [w, h] = phone ? [375, 812] : [1280, 720];
await P.size(w, h); await P.go();
const click = async (x, y) => {
  if (phone) { await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return; }
  await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
};
const type = async (t) => { await P.ev(`document.querySelector('#q').blur()`); await P.sleep(400); await P.ev(`(() => { const q = document.querySelector('#q'); q.focus(); q.value = ${JSON.stringify(t)}; q.dispatchEvent(new Event('input')); })()`); await P.sleep(1400); };
const rows = () => P.ev(`[...document.querySelectorAll('#hits button')].map((b) => [b.querySelector('span').textContent, b.querySelector('small').textContent, b.classList.contains('loot'), b.classList.contains('back')])`);
const tap = async (i) => { const p = await P.ev(`(() => { const b = document.querySelectorAll('#hits button')[${i}]; if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2]; })()`); if (p) await click(p[0], p[1]); await P.sleep(700); return !!p; };
const arrive = async () => {
  await P.ev(`(async () => { const A = atlas, s = (ms) => new Promise((r) => setTimeout(r, ms)); let q = null, still = 0; for (let k = 0; k < 120 && still < 6; k++) { await s(200); const c = A.cam.position; still = !A.busy && !A.rig.anim && q && c.distanceTo(q) < 1 ? still + 1 : 0; q = c.clone(); } })()`); await P.sleep(900);
  return P.ev(`(() => { const p = document.querySelector('#panel'), t = !p || p.hidden ? '' : (p.querySelector('h2')?.textContent || p.innerText.split('\\n')[0]); return { zone: document.querySelector('#herename')?.textContent || '', card: t.trim() }; })()`);
};
const close = () => P.ev(`(() => { document.querySelector('#panel')?.setAttribute('hidden', ''); document.querySelector('.nf-tip')?.remove(); })()`);
const bare = (n) => n.toLowerCase().replace(/^(spell|song): /, '');
await type('sword'); await P.sleep(7000);
// ten items: one source leads straight, several open a list
const TEN = [['bone chips', /^bone chips$/i], ['fine steel', /long sword/i], ['water', /^water flask$/i], ['silk', /^spider silk$/i], ['spell: sacrifice', /sacrifice/i], ['hymn of', /^hymn of restoration/i], ['words of', /words of acquisition/i], ['cloak of', /fire storm/i], ['ration', /ration/i], ['mithril', /mithril/i], ['ruby', /^ruby$/i]];
for (const [t, re] of TEN) {
  await close(); await type(t);
  let l = await rows(); const i = l.findIndex((r) => r[2] && re.test(r[0])); if (i < 0) { console.log(t, '| no item row'); continue; }
  const [name, small] = l[i]; await tap(i); l = await rows();
  if (l.length && l[0][3]) {
    const src = l.slice(1); console.log(`${name} | ${src.length} sources: ${src.slice(0, 4).map((r) => r[0] + ' / ' + r[1]).join('; ')}`);
    await tap(0); const back = await rows(); if (!back.some((r) => r[0] === name && !r[3])) console.log('   BACK does not lead back', JSON.stringify(back.slice(0, 3)));
    // the last and the first source
    for (const k of [src.length, 1].filter((v, n, a) => a.indexOf(v) === n)) {
      await close(); await type(t); l = await rows(); await tap(l.findIndex((r) => r[2] && r[0] === name)); l = await rows(); const want = l[k]; if (!want) { console.log('   no row', k); continue; }
      await tap(k); const a = await arrive(); console.log(`   -> ${want[0]} / ${want[1]} => zone ${a.zone}, card ${a.card}`); await P.shot(`it-${w}-${bare(name).replace(/[^a-z]+/g, '-')}-${k}`);
    }
  } else { const a = await arrive(); console.log(`${name} | one: ${small.slice(0, 260)} [${small.length} chars] => zone ${a.zone}, card ${a.card}`); await P.shot(`it-${w}-${bare(name).replace(/[^a-z]+/g, '-')}`); }
}
P.done();
