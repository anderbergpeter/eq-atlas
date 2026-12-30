// every ladder of the given zones with the real walker: walk at it holding Forward from eight sides, climb down with Back, let go with Space.
const W = atlas.walk, K = atlas.rig.keys; const all = await fetch('../atlas/data/ladders.json?' + Date.now()).then((r) => r.json()); const out = [];
const KNOWN = { unrest: [1, 2], innothule: [0], akanon: [0, 1], skyshrine: [0], guktop: [5, 7], gukbottom: [7], cabeast: [2] };
for (const spec of ARG) {
  const [s, only] = spec.split(':'); const o = atlas.W.zones[s];
  for (let i = 0; i < all[s].length; i++) {
    if (only && !only.split(',').map(Number).includes(i)) continue;
    const l = all[s][i], A = [l[0] + o.off[0], l[1] + o.y, l[2] + o.off[1]], B = [l[3] + o.off[0], l[4] + o.y, l[5] + o.off[1]];
    const known = KNOWN[s]?.includes(i) ? ' (known)' : '';
    try {
      await Q.stand(s, [l[0] + 6, l[1], l[2]]);
      const put = async (k, R) => { const th = k * Math.PI / 4, x = A[0] + Math.cos(th) * R, z = A[2] + Math.sin(th) * R; await W.app.walk._ready?.(x, z); await Q.gather(x, z, 20); let fl = W.floor(x, z, A[1] + 8); if (atlas.mode === 'world') fl = Math.max(fl, W.land(x, z, A[1])); const y = Math.abs(fl - A[1]) < 10 ? fl : A[1]; W.rung = null; W.p.set(x, y + .3, z); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = Math.atan2(-(A[0] - x), -(A[2] - z)); W.pitch = 0; await Q.frames(10); };
      const climb = async (upTo) => { let on = false, top = -1e9, lost = 0; const m0 = atlas.mode + atlas.zoneIn; for (let n = 0; n < 420; n++) { if (atlas.mode + atlas.zoneIn !== m0 || W.hold) return { zoned: true, on, top }; await Q.frames(1, ['KeyW']); if (W.rung) on = true; else if (on) lost++; top = Math.max(top, W.p.y); if (upTo != null && W.rung && W.p.y >= upTo) break; if (on && !W.rung && W.ground && W.p.y >= B[1] - 3) break; if (!on && n > 90) break; if (on && lost > 60) break; } return { on, top, up: W.ground && !W.rung && W.p.y >= B[1] - 3 }; };
      const H = B[1] - A[1], K2 = atlas.rig.keys; let res = null, high = -1e9, got = false;
      const run = (n, keys) => { for (let i = 0; i < n; i++) { K2.clear(); for (const k of keys) K2.add(k); W.update(1 / 30); K2.clear(); if (W.rung) got = true; } };
      const up = () => W.ground && !W.rung && W.p.y - A[1] > H * .6;
      for (const R of [5, 8, 2.5]) { for (let k = 0; k < 8 && !res; k++) { await put(k, R); got = false; const g0 = W._gate; W._gate = () => {}; run(300, ['KeyW']); if (!got) { W._gate = g0; continue; } high = Math.max(high, W.p.y - A[1]); const at = W.p.clone(), y0 = W.yaw;
          if (up()) res = { how: 'holding forward', k, R };
          for (let t = 0; t < 8 && !res; t++) { W.p.copy(at); W.rung = null; W.v.set(0, 0, 0); W.yaw = y0 + t * Math.PI / 4; run(60, ['KeyW']); if (up()) { res = { how: 'after turning ' + t * 45, k, R }; break; } high = Math.max(high, got ? W.p.y - A[1] : -1e9);
            W.p.copy(at); W.v.set(0, 0, 0); run(2, ['KeyW']); run(1, ['Space']); run(45, ['KeyW']); if (up()) res = { how: 'Space then forward, turned ' + t * 45, k, R }; }
          W._gate = g0; } if (res) break; }
      out.push(s + ' ' + i + ' height ' + Math.round(H) + ': ' + (res ? 'UP ' + res.how + ' (side ' + res.k * 45 + ', from ' + res.R + '), ' + Math.round(W.p.y - B[1]) + ' from top' : 'NOT UP, highest ' + Math.round(high - H) + ' from top'));
    } catch (e) { out.push(s + ' ' + i + ': error ' + e.message); }
  }
}
return out.join('\n');
