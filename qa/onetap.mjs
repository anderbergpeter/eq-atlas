// one tap, nothing else: how far does the camera move, at the big ones under a roof
const fs = await import('node:fs');
const { ev, send, go, tap, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const move = (a, b) => Math.round(Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1], a.cam[2] - b.cam[2]));
const shot = async (n) => fs.writeFileSync(new URL(`./pics/${n}.jpg`, import.meta.url), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).result.data, 'base64'));
for (const mob of (process.env.NAMED || 'cekenar,lendiniara-the-keeper,sevalak,lord-nagafen,king-tormax,venril-sathir,lord-gorelik,bjrakor-the-cold').split(',')) {
  await go(mob); const a = await state(); if (a.goal !== mob) { console.log(JSON.stringify({ mob, missing: true })); continue; }
  if (mob === 'cekenar') await shot('tap-before'); await tap(195, 260); await sleep(1800); const b = await state(); if (mob === 'cekenar') await shot('tap-after');
  console.log(JSON.stringify({ mob, before: a.dist, after: b.dist, moved: move(a, b) }));
}
process.exit(0);
