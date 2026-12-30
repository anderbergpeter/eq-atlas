import { page } from './lib.mjs';
const P = await page();
const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'qrg'; await Q.stand(z, [25, 0, -145], { wait: 1500 }); const p = await Q.plan(Q.world(z, [350, -30, -470]), { D: 4, max: 30000, tol: 8 }); const L = p.path.map((q) => Q.local(z, q).map(Math.round));
  const f = await Q.follow(p.path, { frames: 6000 }); const end = Q.local(z, [W.p.x, W.p.y, W.p.z]).map(Math.round); const back = await Q.follow(p.path.slice().reverse(), { frames: 6000 }); return { ok: p.ok, path: L.filter((x, i) => i % 6 === 0 || i === L.length - 1).map((x) => x.join()), in: f.r, end, back: back.r, at: Q.local(z, [W.p.x, W.p.y, W.p.z]).map(Math.round) }; })()`);
console.log(JSON.stringify(r)); P.done();
