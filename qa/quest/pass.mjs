// one passage on foot, both ways, then off the way to both sides from places along it: falls, hanging, stuck
// node qa/quest/pass.mjs a,b      or      node qa/quest/pass.mjs zone:x,y,z
import fs from 'node:fs'; import { page } from './lib.mjs';
const arg = process.argv[2], len = +(process.argv[3] || 220);
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`), arg);
await P.ev(`(() => { const Q = window.Q, W = atlas.walk;
  window.S = () => ({ air: 0, run: 0, worst: 0, fall: 0, top: W.p.y, hang: 0, hrun: 0, last: W.p.y });
  window.T = (s) => () => { if (!W.ground && !W.swim) { if (!s.run) s.top = W.p.y; s.run++; s.air = Math.max(s.air, s.run); s.fall = Math.max(s.fall, s.top - W.p.y); if (Math.abs(W.p.y - s.last) < .05) s.hrun++; else s.hrun = 0; s.hang = Math.max(s.hang, s.hrun); } else { s.run = 0; s.hrun = 0; } s.last = W.p.y; };
  window.tell = (s) => 'in the air at most ' + (s.air / 30).toFixed(1) + ' s, fell ' + Math.round(s.fall) + (s.hang > 45 ? ', HUNG in the air ' + (s.hang / 30).toFixed(1) + ' s' : '');
  window.push = async (yaw, n, s) => { const K = atlas.rig.keys; for (let i = 0; i < n; i++) { if (W.hold || atlas.busy) break; W.yaw = yaw; W.pitch = 0; K.clear(); K.add('KeyW'); W.update(1 / 30); K.clear(); window.T(s)(); if (i % 30 === 29) await new Promise((r) => setTimeout(r, 0)); } };
  window.free = async () => { const at = W.p.clone(), out = []; for (let k = 0; k < 8; k++) { W.p.copy(at); W.v.set(0, 0, 0); await window.push(k * Math.PI / 4, 45, window.S()); out.push(Math.round(Math.hypot(W.p.x - at.x, W.p.z - at.z))); } W.p.copy(at); return out; };
})()`);
let mid, d, za;
if (arg.includes(':')) { const [z, c] = arg.split(':'), L = c.split(',').map(Number); za = z; mid = await P.ev(`(async () => { await window.Q.stand('${z}', ${JSON.stringify(L)}); await window.Q.frames(90); const W = atlas.walk; return [W.p.x, W.p.y, W.p.z]; })()`); d = [0, 1]; }
else {
  const [a, b] = arg.split(',');
  const E = await P.ev(`(atlas.exits || []).filter((e) => (e.a === '${a}' && e.b === '${b}') || (e.a === '${b}' && e.b === '${a}')).map((e) => ({ a: e.a, x: e.x, y: e.y, z: e.z }))`);
  console.log('exits', JSON.stringify(E.map((e) => [e.a, Math.round(e.x), Math.round(e.y), Math.round(e.z)])));
  const pa = E.find((e) => e.a === a), pb = E.find((e) => e.a === b); mid = [(pa.x + pb.x) / 2, (pa.y + pb.y) / 2, (pa.z + pb.z) / 2]; const l = Math.hypot(pb.x - pa.x, pb.z - pa.z) || 1; d = [(pb.x - pa.x) / l, (pb.z - pa.z) / l]; za = a;
}
console.log('middle', mid.map(Math.round).join(), 'direction', d.map((v) => v.toFixed(2)).join());
const route = [];
const spot = arg.includes(':'), ways = spot ? [[0, 0, len, 0], [len, 0, 0, 0], [0, 0, 0, len], [0, len, 0, 0], [0, 0, -len, 0], [0, 0, 0, -len]] : [1, -1].map((s) => [-s * d[0] * len, -s * d[1] * len, s * d[0] * len, s * d[1] * len]);
for (const [wi, w] of ways.entries()) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, m = ${JSON.stringify(mid)}, w = ${JSON.stringify(w)}; const from = [m[0] + w[0], m[1], m[2] + w[1]], to = [m[0] + w[2], null, m[2] + w[3]];
    W.stop(); await Q.idle(); if (atlas.mode !== 'world') { await atlas.leave(); await Q.idle(); } atlas.ground(); atlas.rig.setFree(false); atlas.rig.fly(from[0], from[2], 120, { dur: 0 }); await new Promise((r) => setTimeout(r, 2500)); await atlas.walk._ready(from[0], from[2]); await W.start(); for (let i = 0; i < 80 && (!atlas.rig.foot || W.glide); i++) await new Promise((r) => setTimeout(r, 60)); W.glide = null; await Q.gather(from[0], from[2], 20);
    const fy = W.floor(from[0], from[2], m[1] + 40), y = fy > -1e8 && Math.abs(fy - m[1]) < 40 ? fy : Math.max(fy, W.land(from[0], from[2])); W.p.set(from[0], y + .5, from[2]); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.ground = false; W.from = null; await Q.frames(60);
    const at0 = Q.pos(), st = window.S(), trail = []; let n = 0; const g = await Q.go(to, { D: 5, max: 20000, tries: 5, step: () => { window.T(st)(); if (n++ % 45 === 0) trail.push([W.p.x, W.p.y, W.p.z]); } });
    return { from: at0.zone + ' ' + at0.world.map(Math.round), r: g.r, end: Q.pos().zone + ' ' + Q.pos().world.map(Math.round), left: Math.round(Math.hypot(W.p.x - to[0], W.p.z - to[2])), t: window.tell(st), jumps: (g.log || []).flatMap((l) => l.ev || []).length, trail }; })()`);
  if (typeof r === 'string') { console.log(r); continue; }
  console.log('way', spot ? w.join() : wi ? 'back' : 'there', JSON.stringify({ ...r, trail: undefined })); if (spot || !wi) for (const q of r.trail) if (route.every((o) => Math.hypot(o[0] - q[0], o[2] - q[2]) > 70)) route.push(q);
}
if (spot) route.unshift(mid); route.splice(8);
const t0 = Date.now(), bad = []; let walks = 0;
for (const [i, q] of route.entries()) {
  if (Date.now() - t0 > 330000) { console.log('time, edges tried from', i, 'of', route.length, 'places'); break; }
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, q = ${JSON.stringify(q)}, out = []; let n = 0;
    for (let k = 0; k < 8; k++) { W.p.set(q[0], q[1] + .5, q[2]); W.v.set(0, 0, 0); while (!W.gather(q[0], q[2], 20)); await window.push(0, 0, window.S()); await Q.frames(10);
      const st = window.S(); await window.push(k * Math.PI / 4, 120, st); await window.push(k * Math.PI / 4, 0, st); for (let i = 0; i < 60 && !W.ground && !W.swim; i++) { W.update(1 / 30); window.T(st)(); }
      const out1 = [W.p.x, W.p.y, W.p.z], went = Math.hypot(W.p.x - q[0], W.p.z - q[2]); n++; if (went < 8) continue;
      let ok = false; if (Math.abs(W.p.y - q[1]) < 3 && went < 140) { await window.push(Math.atan2(-(q[0] - W.p.x), -(q[2] - W.p.z)), Math.ceil(went * 1.2), st); ok = Math.hypot(W.p.x - q[0], W.p.z - q[2]) < 14; }
      let g = null; if (!ok) { g = await Q.go([q[0], null, q[2]], { D: 4, max: 12000, tries: 2, step: window.T(st) }); ok = g.r === 'there' || g.r === 'zoned'; }
      if (!ok || st.hang > 45 || st.fall > 40) { let f = null; if (!ok) { W.p.set(...out1); W.v.set(0, 0, 0); await Q.frames(20); f = await window.free(); } out.push({ dir: k * 45, out: out1.map(Math.round), back: ok, free: f && f.join(' '), t: window.tell(st), land: Math.round(W.land(out1[0], out1[2]) - out1[1]) }); } }
    return { n, out }; })()`);
  if (typeof r === 'string') { console.log(r.slice(0, 300)); continue; }
  walks += r.n; for (const o of r.out) { bad.push(o); console.log('from', q.map(Math.round).join(), JSON.stringify(o)); }
}
console.log('places', route.length, 'walks off the way', walks, 'doubtful', bad.length);
P.done();
