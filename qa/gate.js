// one way through a passage on foot: @a @b [@here|start] [@which exit] [@D]
const [A, B, mode, nth, D] = ARG; const W = atlas.walk, K = atlas.rig.keys;
const exits = atlas.exits.filter((e) => e.a === A && e.b === B && e.k !== 'boat'); if (!exits.length) return 'no exit ' + A + '>' + B;
let e = exits[+nth || 0];
if (mode === 'here' && nth == null) e = exits.slice().sort((p, q) => Math.hypot(p.x - W.p.x, p.z - W.p.z) - Math.hypot(q.x - W.p.x, q.z - W.p.z))[0];
const gates = (e.gates || []).filter((g) => g.box || g.at);
const zoneOf = () => atlas.mode === 'world' ? 'world' : atlas.zoneIn;
const out = { way: A + '>' + B, kind: e.k, exits: exits.length, gates: gates.length };
const want = atlas.W.zones[B].kind === 'under' || (atlas.W.zones[B].kind === 'plane' && B !== 'airplane') ? B : 'world';
if (mode !== 'here') {
  const g = gates.find((x) => x.in) || null; const p = g ? g.in.slice(0, 3) : [e.x, e.y, e.z];
  const st = await Q.stand(A, p, { world: true }); out.start = st.local;
  if (!g) W.from = e; // no arrival point known: walk off first
  if (!g) { await Q.frames(45, ['KeyS']); }
}
out.from = Q.pos().local; const from = Q.zoneHere(); const m0 = atlas.mode + atlas.zoneIn;
const targets = gates.length ? gates.map((g) => { const b = g.box; if (!b) return [e.x, e.y, e.z]; return [(b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2]; }) : [[e.x, e.y, e.z]];
targets.sort((p, q) => Math.hypot(p[0] - W.p.x, p[2] - W.p.z) - Math.hypot(q[0] - W.p.x, q[2] - W.p.z));
let r = null;
for (const t of targets.slice(0, 2)) {
  r = await Q.go(t, { D: +D || 4, max: 60000, tries: 4, tol: 3, ytol: 18, drop: 14 });
  if (r.r === 'zoned' || atlas.mode + atlas.zoneIn !== m0) break;
  // the last bit: straight at the sign
  for (let n = 0; n < 90 && atlas.mode + atlas.zoneIn === m0 && !W.hold && !atlas.busy; n++) { W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, n % 30 < 3 ? ['KeyW', 'Space'] : ['KeyW']); }
  if (W.hold || atlas.busy || atlas.mode + atlas.zoneIn !== m0) break;
  out.miss = { target: Q.local(A, t), at: Q.pos().local, left: Math.round(Math.hypot(t[0] - W.p.x, t[2] - W.p.z)), dy: Math.round(t[1] - W.p.y), go: Q.tell(r) };
}
await Q.idle(); await Q.draw(600);
const now = zoneOf(); out.zoned = atlas.mode + atlas.zoneIn !== m0 || (want === 'world' && atlas.mode === 'world' && m0 !== 'worldnull');
out.in = now; out.arrived = Q.pos(); out.walked = r?.total;
if (now === want && out.zoned) {
  delete out.miss;
  // can one go on from there?
  const p0 = W.p.clone(); const yaw = W.yaw; let far = 0;
  for (const turn of [0, 1.2, -1.2]) { if (far >= 20) break; const q = W.p.clone(), m1 = atlas.mode + atlas.zoneIn; for (let n = 0; n < 20; n++) { W.yaw = yaw + turn; await Q.frames(1, ['KeyW']); if (atlas.mode + atlas.zoneIn !== m1 || W.hold) break; } await Q.idle(); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); }
  out.freeAfter = Math.round(far); out.after = Q.pos(); W.yaw = yaw; W.pitch = -.04;
}
return out;
