// where does one end up after pinching right out from a named under a roof, and what does the next drag do
const fs = await import('node:fs');
const { ev, send, go, drag, pinch, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const move = (a, b) => Math.round(Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1], a.cam[2] - b.cam[2]));
if (process.env.CURE2) console.log(await ev(fs.readFileSync(new URL('./cure-pinch.js', import.meta.url), 'utf8')));
for (const mob of (process.env.NAMED || 'venril-sathir,lord-gorelik,lich-of-miragul').split(',')) {
  await go(mob); const steps = [await state()];
  for (let n = 0; n < 3; n++) { await pinch(195, 260, 300, 60); await sleep(1800); const s = await state(); steps.push(s); if (!s.hold) break; }
  await pinch(195, 260, 90, 180); await sleep(1500); const back = await state(); await pinch(195, 260, 300, 60); await sleep(1500);
  const full = (await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).result.data; fs.writeFileSync(new URL(`./pics/out-${mob}.jpg`, import.meta.url), Buffer.from(full, 'base64'));
  const before = await state(); await drag(195, 300, 80, 40); await sleep(1500); const after = await state();
  console.log(JSON.stringify({ mob, pinches: steps.length - 1, dists: steps.map((s) => s.dist), above: steps.map((s) => s.above), dragAfterMoved: move(before, after), distAfterDrag: after.dist, pinchedInAgain: back.dist }));
}
process.exit(0);
