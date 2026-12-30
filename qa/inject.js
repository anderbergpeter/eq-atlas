(() => {
  const a = window.atlas, W = a.walk, K = a.rig.keys, NONE = -1e9, LOW = 4, FLOAT = 4.6, CLIMB = 5.6;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const Q = (window.Q = {});
  const Zw = (s) => a.W.zones[s];
  const r1 = (v) => Math.round(v * 10) / 10;
  Q.world = (s, [x, y, z]) => [x + Zw(s).off[0], y + Zw(s).y, z + Zw(s).off[1]];
  Q.local = (s, [x, y, z]) => [r1(x - Zw(s).off[0]), r1(y - Zw(s).y), r1(z - Zw(s).off[1])];
  Q.zoneHere = () => a.mode === 'world' ? a.zoneAt(W.p.x, W.p.z) : a.zoneIn;
  Q.pos = () => { const s = Q.zoneHere(); return { mode: a.mode, zone: s, local: s ? Q.local(s, [W.p.x, W.p.y, W.p.z]) : null, world: [W.p.x, W.p.y, W.p.z].map(r1), swim: !!W.swim, ground: !!W.ground }; };
  Q.draw = async (ms = 1200) => { await sleep(ms); for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); return 1; };
  Q.hideUI = (v = true) => { let e = document.getElementById('qahide'); if (!v) return e?.remove(); if (!e) { e = document.createElement('style'); e.id = 'qahide'; e.textContent = 'body>*:not(#view):not(canvas):not(.qam){visibility:hidden}'; document.head.append(e); } };
  Q.idle = async () => { for (let i = 0; i < 600 && (W.hold || a.busy); i++) await sleep(50); await sleep(80); };
  const gather = async (x, z, r) => { for (let i = 0; i < 4000; i++) { if (W.gather(x, z, r)) return true; if (i % 20 === 19) await sleep(0); } return false; };
  Q.gather = gather;
  // ---- get to a starting point (the only place where the position is set)
  Q.stand = async (s, local, opt = {}) => {
    const k = Zw(s).kind, under = k === 'under' || (k === 'plane' && s !== 'airplane');
    const [X, Y, Z] = opt.world ? local : Q.world(s, local);
    W.stop(); await Q.idle(); K.clear();
    if (under) { if (a.zoneIn !== s) { if (a.mode !== 'world') await a.leave(); await a.enter(s); await Q.idle(); } }
    else { if (a.mode !== 'world') { await a.leave(); await Q.idle(); } a.ground(); a.rig.setFree(false); a.rig.fly(X, Z, 120, { dur: 0 }); await sleep(opt.wait || 2500); await a.walk._ready(X, Z); }
    await W.start(); for (let i = 0; i < 80 && (!a.rig.foot || W.glide); i++) await sleep(60);
    W.glide = null; await gather(X, Z, 20);
    const floor = Math.max(W.floor(X, Z, Y + 6), W.land(X, Z, Y));
    let y = Math.abs(floor - Y) < 30 ? floor : Y;
    W.p.set(X, y + .3, Z); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.ground = false; W.from = null;
    const near = W._exits().find((e) => Math.hypot(e.x - X, e.z - Z) < 40 || (e.gates || []).some((g) => g.box && X > g.box[0] - 8 && X < g.box[3] + 8 && Z > g.box[2] - 8 && Z < g.box[5] + 8));
    if (near) W.from = near;
    await Q.frames(20);
    return Q.pos();
  };
  Q.frames = async (n, keys = []) => { for (let i = 0; i < n; i++) { if (W.hold || a.busy) break; K.clear(); for (const c of keys) K.add(c); W.update(1 / 30); K.clear(); if (i % 10 === 9) await sleep(0); } };
  // ---- the way over the floor, found with the walker's own tests
  Q.plan = async (goal, o = {}) => {
    const D = o.D || 6, max = o.max || 60000, [gx, gy, gz] = goal, start = [W.p.x, W.p.y, W.p.z];
    const key = (i, j, y) => i + ',' + j + ',' + Math.round(y / 7);
    const heap = []; const push = (n) => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
    const pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; const L = heap.length; for (;;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
    const h = (x, y, z) => Math.hypot(x - gx, z - gz) + (gy == null ? 0 : Math.abs(y - gy) * .7);
    const best = new Map(); const s0 = { x: start[0], y: start[1], z: start[2], i: 0, j: 0, g: 0, p: null }; s0.f = h(s0.x, s0.y, s0.z); push(s0); best.set(key(0, 0, s0.y), 0);
    let near = s0, nh = s0.f, count = 0; const tol = o.tol || D * 1.3, v = W.p.clone();
    const blocked = o.blocked || [];
    while (heap.length && count < max) {
      const n = pop(); count++;
      const hn = h(n.x, n.y, n.z); if (hn < nh) { nh = hn; near = n; }
      if (Math.hypot(n.x - gx, n.z - gz) <= tol && (gy == null || Math.abs(n.y - gy) < (o.ytol || 9))) { near = n; nh = 0; break; }
      if (count % 1500 === 0) await sleep(0);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const i = n.i + di, j = n.j + dj, x = start[0] + i * D, z = start[2] + j * D;
        if (blocked.some((b) => Math.hypot(b[0] - x, b[1] - z) < b[2] && Math.abs(b[3] - n.y) < 12)) continue;
        const dist = D * (di && dj ? 1.414 : 1);
        await gather((n.x + x) / 2, (n.z + z) / 2, D + 3);
        let f = Math.max(W.floor(x, z, n.y + CLIMB + (a.mode === 'world' ? D * .5 : 0)), W.land(x, z, n.y));
        v.set(x, Math.max(f, n.y - 3), z); let L = W.water(v); let wet = false;
        if (L > NONE && L - f > FLOAT) { f = Math.min(L - FLOAT, n.y + 6); wet = true; }
        if (f <= NONE) continue;
        const up = f - n.y; if (up > Math.max(8, D * 1.8) || up < -(o.drop || 30)) continue;
        const kk = key(i, j, f); const m = Math.max(n.y, f);
        const slope = Math.abs(up) / dist; let cost = dist * (1 + (slope > .7 ? slope * 4 : slope * .3) + (wet ? .4 : 0));
        const g = n.g + cost; if (best.has(kk) && best.get(kk) <= g) continue;
        if (W.cross(n.x, n.z, x, z, m + 3.95) || (!wet && W.cross(n.x, n.z, x, z, m + 5.1))) continue;
        if (!wet && W.over(x, z, f + .4)[0] < f + LOW) continue;
        if (W.empty(x, z, f + 2.8)) continue;
        if (o.cap != null && f > o.cap) { if (o.edge) o.edge(n, x, f, z, wet); continue; } best.set(kk, g); push({ x, y: f, z, i, j, g, p: n, f: g + h(x, f, z) * (o.greed || 1.15) });
      }
    }
    Q.reached = [...best.keys()].map((k) => { const [i, j, y] = k.split(',').map(Number); return [start[0] + i * D, start[2] + j * D, y * 7]; });
    const path = []; for (let n = near; n; n = n.p) path.push([n.x, n.y, n.z]); path.reverse();
    return { ok: nh === 0, path, count, short: Math.round(Math.hypot(near.x - gx, near.z - gz)), end: [near.x, near.y, near.z] };
  };
  // ---- walk a path with the real walking code
  Q.follow = async (path, o = {}) => {
    const m0 = a.mode + a.zoneIn; let i = 1, best = 1e9, still = 0, walked = 0, tries = 0, last = W.p.clone(), minY = W.p.y; const ev = [];
    for (let n = 0; n < (o.frames || 30000); n++) {
      if (W.hold || a.busy || a.mode + a.zoneIn !== m0) { await Q.idle(); return { r: 'zoned', walked: Math.round(walked), ev }; }
      while (i < path.length - 1 && Math.hypot(path[i][0] - W.p.x, path[i][2] - W.p.z) < 4.5) { i++; best = 1e9; still = 0; }
      const t = path[Math.min(i, path.length - 1)], dx = t[0] - W.p.x, dz = t[2] - W.p.z, d = Math.hypot(dx, dz);
      if (i >= path.length - 1 && d < 3) return { r: 'there', walked: Math.round(walked), ev };
      if (d < best - .25) { best = d; still = 0; } else still++;
      let turn = 0; const keys = ['KeyW'];
      if (still > 25) { const ph = (still - 25) % 60; turn = [.7, -.7, 1.4, -1.4][tries % 4]; if (ph < 3) keys.push('Space'); if (ph === 59) tries++; }
      if (still > 240) return { r: 'stuck', walked: Math.round(walked), i, of: path.length, at: Q.pos(), to: t, ev };
      W.yaw = Math.atan2(-dx, -dz) + turn; W.pitch = W.swim ? Math.max(-.6, Math.min(.6, Math.atan2(t[1] - W.p.y, d + 4))) : 0;
      const before = W.p.clone(); K.clear(); for (const c of keys) K.add(c); W.update(1 / 30); K.clear();
      o.step?.(); const step = Math.hypot(W.p.x - before.x, W.p.z - before.z), dy = W.p.y - before.y;
      if (step > 25 || dy > 25 || dy < -25) { if (!W.hold && a.mode + a.zoneIn === m0) ev.push({ jump: [r1(step), r1(dy)], from: [before.x, before.y, before.z].map(Math.round), to: Q.pos() }); } else walked += step;
      if (W.ground) { if (minY - W.p.y > 35) ev.push({ fell: Math.round(minY - W.p.y), at: Q.pos() }); minY = W.p.y; }
      if (o.trace && n % 60 === 0) ev.push(Q.pos().local);
      if (n % 12 === 11) await sleep(a.mode === 'world' && n % 120 === 119 ? 25 : 0);
    }
    return { r: 'timeout', walked: Math.round(walked), at: Q.pos(), ev };
  };
  // plan and walk, planning anew round whatever stops the walker
  Q.go = async (goal, o = {}) => {
    const blocked = [], log = []; let total = 0, D = o.D || 6;
    for (let t = 0; t < (o.tries || 4); t++) {
      const p = await Q.plan(goal, { ...o, D, blocked });
      if (!p.ok && p.path.length < 3) { log.push({ noPath: p.short, count: p.count }); if (D > 3) { D = Math.max(3, D / 2); continue; } break; }
      const f = await Q.follow(p.path, o); total += f.walked;
      log.push({ plan: p.ok ? 'full' : 'partial, ' + p.short + ' short', nodes: p.count, ...f });
      if (f.r === 'zoned') return { r: 'zoned', total, log };
      if (Math.hypot(goal[0] - W.p.x, goal[2] - W.p.z) < (o.tol || D * 1.8) + 3 && (goal[1] == null || Math.abs(goal[1] - W.p.y) < 14)) return { r: 'there', total, log };
      if (f.r === 'stuck') blocked.push([f.to[0], f.to[2], 5, f.to[1]]);
      else if (!p.ok) { D = Math.max(3, D * .66); }
    }
    return { r: 'failed', total, at: Q.pos(), left: Math.round(Math.hypot(goal[0] - W.p.x, goal[2] - W.p.z)), dy: goal[1] == null ? null : Math.round(goal[1] - W.p.y), log };
  };
  // compact account of a go()
  Q.tell = (g) => ({ r: g.r, total: g.total, left: g.left, dy: g.dy, at: g.at && { zone: g.at.zone, local: g.at.local }, log: g.log.map((l) => ({ plan: l.plan, noPath: l.noPath, nodes: l.nodes, r: l.r, at: l.at && l.at.local, ev: l.ev?.length ? l.ev.slice(0, 5) : undefined })) });
  Q.exits = (s, t) => a.exits.filter((e) => e.a === s && (!t || e.b === t) && e.k !== 'boat').map((e) => ({ a: e.a, b: e.b, k: e.k, at: [e.x, e.y, e.z].map(r1), local: Q.local(e.a, [e.x, e.y, e.z]), gates: e.gates }));
  // ---- looking
  Q.look = async (yawDeg, pitchDeg = 0) => { if (yawDeg != null) W.yaw = yawDeg * Math.PI / 180; W.pitch = pitchDeg * Math.PI / 180; W._look(0); await Q.draw(1500); return Q.pos(); };
  Q.lookAt = async (world) => { const dx = world[0] - W.p.x, dz = world[2] - W.p.z; W.yaw = Math.atan2(-dx, -dz); W.pitch = Math.max(-1, Math.min(1, Math.atan2(world[1] - W.eye + 4, Math.hypot(dx, dz)))); W._look(0); await Q.draw(1500); return Q.pos(); };
  // from above: world x, z, distance, tilt (1 = straight down-ish), yaw
  Q.air = async (x, z, D, tilt = .9, yaw = 0, wait = 4000) => { W.stop(); await Q.idle(); if (a.mode !== 'world') { await a.leave(); await Q.idle(); } a.ground(); a.rig.setFree(false); a.rig.fly(x, z, D, { dur: 0, tilt, yaw }); await Q.draw(wait); return 1; };
  // a free camera: eye and what it looks at, world
  Q.cam = async (eye, to, wait = 3000) => { W.stop(); await Q.idle(); a.rig.setFree(false); if (a.mode === 'world') { a.rig.fly(eye[0], eye[2], 300, { dur: 0 }); await sleep(500); } a.rig.setFree(true); a.cam.position.set(...eye); const f = a.rig.free, d = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]]; f.yaw = Math.atan2(-d[0], -d[2]); f.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); f.v.set(0, 0, 0); await Q.draw(wait); return 1; };
  // coloured dots with names on the picture, at world points
  Q.mark = (list = []) => { document.querySelectorAll('.qam').forEach((e) => e.remove()); const c = a.cam, v = W.p.clone(); c.updateMatrixWorld(); for (const [p, name, col] of list) { v.set(p[0], p[1], p[2]).project(c); if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue; const d = document.createElement('div'); d.className = 'qam'; d.style.cssText = `position:fixed;left:${(v.x + 1) * innerWidth / 2 - 4}px;top:${(1 - v.y) * innerHeight / 2 - 4}px;width:8px;height:8px;border-radius:4px;background:${col || 'red'};visibility:visible;z-index:99999;color:#fff;font:bold 12px sans-serif;white-space:nowrap;text-shadow:0 0 3px #000;text-indent:10px;line-height:8px`; d.textContent = name || ''; document.body.append(d); } return 1; };
  Q.unmark = () => (document.querySelectorAll('.qam').forEach((e) => e.remove()), 1);
  if (a.r.domElement) a.r.domElement.requestPointerLock = () => {};
  Q.trees = (v) => { a.plants.group.visible = v; return v; };
  // free camera inside the zone that is shown, zone-local eye and aim
  Q.eye = async (s, eye, to, ms = 2500) => { W.stop(); await Q.idle(); const E = Q.world(s, eye), T = Q.world(s, to); a.rig.setFree(true); const f = a.rig.free, d = [T[0] - E[0], T[1] - E[1], T[2] - E[2]]; a.cam.position.set(...E); f.yaw = Math.atan2(-d[0], -d[2]); f.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); f.v.set(0, 0, 0); await Q.draw(ms); return 1; };
  Q.hideUI();
  return 1;
})();
