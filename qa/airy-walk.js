// walk through each passable thing and back again: does one fall, or get stuck behind it?
window.__airy = async (list, budget = 90000) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)), out = []; const g0 = W._gate; W._gate = () => {}; const t0 = performance.now(); let at = null;
  for (const it of list) { if (performance.now() - t0 > budget) break; const Z = A.W.zones[it.z]; const L = () => Q.local(it.z, [W.p.x, W.p.y, W.p.z]).map(Math.round);
    const [cx, , cz] = it.c, [dx, dz] = it.d, r = it.depth / 2 + 7; if (!at || at[0] !== it.z || Math.hypot(at[1] - cx, at[2] - cz) > 90) { await Q.stand(it.z, [cx + dx * r, it.y[0] + 3, cz + dz * r], { wait: 2000 }); at = [it.z, cx, cz]; }
    for (let i = 0; i < 40 && !W.gather(Z.off[0] + cx, Z.off[1] + cz, 50); i++) await s(100);
    const h = it.y[1] - it.y[0];
    const side = (k) => { const x = cx + dx * r * k, z = cz + dz * r * k; for (const top of [Math.min(10, h / 2 + 2), h / 2, h * .8]) { const f = W.floor(Z.off[0] + x, Z.off[1] + z, Z.y + it.y[0] + top); if (f > -1e8 && f - Z.y > it.y[0] - 20 && f - Z.y < it.y[1] - 4) return [x, f - Z.y, z]; } return null; };
    let a = side(1), b = side(-1), swim = false;
    const wet = (k, y) => { const p = W.p.clone(); p.set(Z.off[0] + cx + dx * r * k, Z.y + y, Z.off[1] + cz + dz * r * k); return W.water(p) > p.y + 1; };
    if (!a || !b) { for (const y of [it.y[0] + h / 2, it.y[0] + 8, it.y[1] - 8]) if (wet(1, y) && wet(-1, y)) { a = [cx + dx * r, y, cz + dz * r]; b = [cx - dx * r, y, cz - dz * r]; swim = true; break; } }
    if (!a || !b) { out.push([it.n, it.c.map(Math.round).join(' '), 'no floor or water ' + (a ? 'far side' : b ? 'near side' : 'either side')]); continue; }
    const go = async (from, to, jump) => { W.p.set(Z.off[0] + from[0], Z.y + from[1] + .5, Z.off[1] + from[2]); W.v.set(0, 0, 0); W.swim = swim; W.wet = -100; W.rung = null; W.ground = false; W.from = null; W.hold = null; W.safe = W.p.clone(); W.pitch = 0; await Q.frames(10); const y0 = L()[1]; let low = y0, got = false, best = 1e9;
      for (let i = 0; i < 150; i++) { const ux = Z.off[0] + to[0] - W.p.x, uz = Z.off[1] + to[2] - W.p.z, d = Math.hypot(ux, uz); best = Math.min(best, d); if (d < 3) { got = true; break; } W.yaw = Math.atan2(-ux, -uz); const keys = ['KeyW']; if (swim) { const dy = Z.y + to[1] - W.p.y; if (dy > 3) keys.push('Space'); if (dy < -3) keys.push('KeyQ'); } else if (jump && i > 40 && i % 20 < 5) keys.push('Space'); await Q.frames(1, keys); low = Math.min(low, L()[1]); }
      return { got, fell: y0 - low > 25 ? y0 - low : 0, end: L().join(' '), left: Math.round(best) }; };
    const one = await go(a, b, false), two = await go(b, a, false); const res = [it.n + (swim ? ' (swim)' : ''), it.c.map(Math.round).join(' '), 'from ' + a.map(Math.round).join(' ') + ' to ' + b.map(Math.round).join(' ') + ' ends ' + one.end + ' / ' + two.end];
    res.push(one.got ? (one.fell ? 'through, fell ' + one.fell : 'through') : 'stop ' + one.left + ' at ' + one.end, two.got ? (two.fell ? 'back, fell ' + two.fell : 'back') : 'no way back ' + two.left + ' at ' + two.end);
    if (!one.got || !two.got) { const j1 = await go(a, b, true), j2 = await go(b, a, true); res.push('jumping: ' + (j1.got ? 'through' : 'stop') + (j1.fell ? ' fell ' + j1.fell : '') + ', ' + (j2.got ? 'back' : 'no way back') + (j2.fell ? ' fell ' + j2.fell : '')); }
    out.push(res); }
  W._gate = g0; return out; };
