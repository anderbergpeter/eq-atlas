// does scrolling the wheel right out from a named indoors stay in the room?
const { ev, send, go, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const mob of ['lord-gorelik', 'lich-of-miragul', 'venril-sathir', 'hangnail']) {
  await go(mob); const a = await state();
  for (let i = 0; i < 20; i++) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 300, deltaX: 0, deltaY: 240 }); await sleep(80); }
  await sleep(2000); const b = await state();
  console.log(JSON.stringify({ mob, before: a.dist, after: b.dist, above: [a.above, b.above], hold: b.hold }));
}
process.exit(0);
