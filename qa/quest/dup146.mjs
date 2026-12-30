// does any item stand twice in the search, whatever the row under it says
import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go();
const type = async (t) => { await P.ev(`document.querySelector('#q').blur()`); await P.sleep(300); await P.ev(`(() => { const q = document.querySelector('#q'); q.focus(); q.value = ${JSON.stringify(t)}; q.dispatchEvent(new Event('input')); })()`); await P.sleep(900); };
const rows = () => P.ev(`[...document.querySelectorAll('#hits button')].map((b) => [b.querySelector('span').textContent, b.querySelector('small').textContent])`);
await type('sword'); await P.sleep(7000);
for (const t of ['hymn of', 'spell: sacrifice', 'spider silk', 'bone', 'spider', 'sword', 'velium', 'spell: ice', 'water', 'ration', 'ruby', 'words of', 'cloak of', 'head of', 'key', 'song', 'pelt', 'belt', 'fine steel', 'mithril', 'rune', 'ring', 'potion', 'bracer']) {
  await type(t); const l = await rows(), c = {};
  for (const r of l) { if (/^(Named|Shopkeeper|Dragon|Antonica|Odus|Faydwer|Kunark|Velious|The Planes)\b/.test(r[1])) continue; (c[r[0].toLowerCase().replace(/^(spell|song): /, '')] ||= []).push(r[0] + ' || ' + r[1].slice(0, 70)); }
  const twice = Object.values(c).filter((v) => v.length > 1); if (twice.length) console.log(t, twice.length, JSON.stringify(twice.slice(0, 4)));
}
// the first item of the run again, now that everything is loaded
await type('spider silk'); const l = await rows(); console.log(JSON.stringify(l.slice(0, 3)));
const i = l.findIndex((r) => r[0] === 'Spider Silk'); const p = await P.ev(`(() => { const b = document.querySelectorAll('#hits button')[${i}]; const r = b.getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2]; })()`);
for (const type_ of ['mouseMoved', 'mousePressed', 'mouseReleased']) await P.send('Input.dispatchMouseEvent', { type: type_, x: p[0], y: p[1], button: 'left', clickCount: 1 });
await P.sleep(900); console.log('after click', JSON.stringify((await rows()).slice(0, 4)));
P.done();
