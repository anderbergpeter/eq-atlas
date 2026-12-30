// on a phone: pinch at a named, and touch the screen while the camera is still on its way
const { ev, go, tap, drag, pinch, state } = await import('./taps.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const brief = (s) => ({ dist: s.dist, above: s.above, hold: s.hold });
const settle = async () => { for (let i = 0; i < 80; i++) { await sleep(200); if ((await ev('!atlas.busy && !atlas.rig.anim')) === true) break; } await sleep(1500); };
const P = [195, 260];
for (const mob of (process.env.NAMED || 'lord-gorelik,harla-dar,emperor-crush,venril-sathir').split(',')) {
  await go(mob); const s0 = await state(); const out = { mob, arrived: brief(s0) };
  await pinch(...P, 90, 180); await sleep(1500); out.pinchApart = brief(await state());
  await pinch(...P, 180, 130); await sleep(1500); out.pinchALittleTogether = brief(await state());
  await pinch(...P, 300, 60); await sleep(2000); out.pinchHardTogether = brief(await state());
  for (const [name, act] of [['tapInFlight', () => tap(...P)], ['dragInFlight', () => drag(120, 260, 60, 0)], ['pinchInFlight', () => pinch(...P, 120, 170)]]) {
    await go(mob === 'harla-dar' ? 'myga' : 'harla-dar');
    await ev(`{atlas.mobs.go(atlas.mobs.find(${JSON.stringify(mob)}))}`);
    let flying = false; for (let i = 0; i < 100 && !flying; i++) { await sleep(60); flying = (await ev(`!!atlas.rig.anim && atlas.mobs.goal.id === ${JSON.stringify(mob)} && !!atlas.rig.hold`)) === true; }
    await sleep(250); await act(); await settle(); const a = await state(); await drag(120, 260, 60, 0); await sleep(1200); const b = await state();
    out[name] = { flying, ...brief(a), thenDrag: brief(b) };
  }
  console.log(JSON.stringify(out));
}
process.exit(0);
