// every zone card, named card and item window on a phone: node phone-sweep.mjs <size>...
import fs from 'node:fs'; import path from 'node:path';
import { phone, HERE, PHONES } from './phone.mjs';
const sizes = process.argv.slice(2); const p = await phone('http://localhost:8141/atlas/?q=0', sizes[0] || 'mid');
for (const size of sizes) {
  await p.size(size);
  const cards = await p.ev(`(async()=>{
    const found = {}, note = (k, who) => { (found[k] ??= []).push(who); };
    const look = (who) => { for (const x of __probe('#panel')) note(x.kind + ' | ' + x.el.replace(/\\[.*?\\]/g,''), who + ' (' + x.px + 'px "' + x.text.slice(0, 40) + '")'); };
    const zs = Object.keys(atlas.Z).filter((s) => atlas.W.zones[s]); for (const s of zs) { atlas.ui.zone(s); look('zone ' + s); }
    atlas.ui.mob(atlas.mobs.list[0]); await new Promise((r) => setTimeout(r, 1500));
    let n = 0; for (const e of atlas.mobs.list) { atlas.ui.mob(e); await 0; await 0; look(e.id); if (++n % 100 === 0) await new Promise((r) => setTimeout(r, 0)); }
    atlas.ui.hide(); return { zones: zs.length, named: n, found }; })()`);
  const tips = await p.ev(`(async()=>{
    const { Facts } = await import('/atlas/named/facts.js?qa'); const F = new Facts('/atlas/named/', ''); await F.load();
    const a = document.createElement('a'); a.href = 'https://example.invalid/'; a.style.cssText = 'position:fixed;left:20px;top:50%'; document.body.append(a);
    const tall = [], wide = [], bar = []; let n = 0;
    for (const name of Object.keys(F.items)) { a.dataset.nfItem = name; F.show(a, true); const t = F.tip; if (!t) continue; n++; const r = t.getBoundingClientRect();
      if (r.bottom > innerHeight + 1 || r.top < -1) tall.push([Math.round(r.height), name]);
      const w = t.querySelector('.nf-win'); if (r.right > innerWidth + 1 || r.left < -1 || w.scrollWidth > w.clientWidth + 1) wide.push([w.scrollWidth - w.clientWidth, name]);
      F.hide(); if (n % 200 === 0) await new Promise((r) => setTimeout(r, 0)); }
    a.remove(); tall.sort((x, y) => y[0] - x[0]); return { items: n, screen: innerHeight, tall: tall.length, tallest: tall.slice(0, 6), wide: wide.length, widest: wide.slice(0, 6) }; })()`);
  fs.writeFileSync(path.join(HERE, `phone-sweep-${size}.json`), JSON.stringify({ cards, tips }, null, 1));
  console.log(`######## ${size} ${PHONES[size].join('x')}`);
  if (typeof cards === 'string') console.log(cards); else { console.log(`zone cards ${cards.zones}, named cards ${cards.named}`); for (const [k, v] of Object.entries(cards.found)) console.log(`  ${k}: ${v.length} cards, e.g. ${v.slice(0, 3).join('; ')}`); }
  console.log('item windows ' + JSON.stringify(tips));
}
if (p.errors.length) console.log('page errors: ' + p.errors.slice(0, 5).join(' | ').slice(0, 600));
await p.close(); process.exit(0);
