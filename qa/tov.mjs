// pinch out in a dungeon of its own, with both fingers clear of the floor buttons
const fs = await import('node:fs');
const { ev, send, go, pinch, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const mob of ['cekenar', 'lendiniara-the-keeper']) {
  await go(mob); const s = [await state()];
  for (let n = 0; n < 2; n++) { await pinch(140, 300, 240, 45); await sleep(2000); s.push(await state()); }
  fs.writeFileSync(new URL(`./pics/tov-${mob}.jpg`, import.meta.url), Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).result.data, 'base64'));
  console.log(JSON.stringify({ mob, dists: s.map((x) => x.dist), above: s.map((x) => x.above), hold: s.map((x) => x.hold) }));
}
process.exit(0);
