import { page } from './lib.mjs';
const P = await page(); await P.go();
// Grizzleknot and Warlord Geot: the zone name after the flight
for (const [id, n] of [['totemic-armor', 2]]) console.log(id, n, await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas, U = A.ui.quests; const q = await U.quest('${id}'); await U.open('${id}'); U.at(q, ${n}); for (let k = 0; k < 100 && (A.busy || A.rig.anim); k++) await s(100); await s(3000); const [who, zone, loc] = q.steps[${n} - 1].at[0], f = U.figure(who, zone); return JSON.stringify({ who, zone, loc, shown: A.mode === 'world' ? A.zoneHere(A.rig.T.x, A.rig.T.z) : A.zoneIn, out: !!(f && A.mobs.out.get(f)), dist: f && A.mobs.out.get(f) && Math.round(A.cam.position.distanceTo(A.mobs.out.get(f).pos)) }); })()`));
await P.shot('grizzleknot');
// phone: a name in a step, wait for the flight, shut the card
await P.size(375, 812); await P.go();
await P.ev(`atlas.ui.quests.open('taxes')`); await P.sleep(2500);
const c = await P.ev(`(() => { const e = document.querySelector('#panel [data-at]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c[0], y: c[1], button: 'left', clickCount: 1 }); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c[0], y: c[1], button: 'left', clickCount: 1 });
await P.sleep(9000); await P.shot('beside-375b');
await P.ev(`[...document.querySelectorAll('aside:not(#panel) [data-shut], aside:not(#panel) .x')].find((x) => x.getClientRects().length)?.click()`); await P.sleep(2000); await P.shot('beside-375c');
P.done();
