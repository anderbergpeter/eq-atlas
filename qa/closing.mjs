// hard pinch out: the note, closing the card, two outdoor dragons and one in a dungeon of its own
const fs = await import('node:fs');
const { ev, send, go, tap, pinch, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (n) => fs.writeFileSync(new URL(`./pics/${n}.jpg`, import.meta.url), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).result.data, 'base64'));
for (const mob of ['venril-sathir', 'wuoshi', 'gorenaire', 'cekenar']) {
  await go(mob); const a = await state(); await pinch(195, 260, 300, 60); await sleep(700); if (mob === 'venril-sathir') await shot('note'); await sleep(1500); const b = await state();
  const o = { mob, before: a.dist, afterPinch: b.dist, above: [a.above, b.above], hold: b.hold };
  if (mob === 'cekenar') await shot('out-cekenar');
  if (mob === 'venril-sathir') { const x = await ev(`(()=>{const e=[...document.querySelectorAll('#panel button')].find(e=>e.textContent.trim()==='×'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})()`); await tap(x.x, x.y); await sleep(800); await pinch(195, 400, 300, 60); await sleep(2000); const c = await state(); o.afterClosingCard = { dist: c.dist, hold: c.hold }; }
  console.log(JSON.stringify(o));
}
process.exit(0);
