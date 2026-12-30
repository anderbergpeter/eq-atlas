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
      let res = null, best = null; const H = B[1] - A[1];
      for (const R of [5, 8]) { for (let k = 0; k < 8 && !res; k++) { await put(k, R); let on = false; for (let n = 0; n < 300; n++) { await Q.frames(1, ['KeyW']); if (W.rung) on = true; if (on && !W.rung && W.ground && W.p.y > A[1] + H * .6) break; if (!on && n > 90) break; } if (!on) continue; await Q.frames(20); let turned = 0;
          if (W.rung) { const p1 = W.p.clone(), y1 = W.yaw; for (let t = 1; t < 8 && W.rung; t++) { W.p.copy(p1); W.rung = 'x' && W.rung; W.yaw = y1 + t * Math.PI / 4; await Q.frames(45, ['KeyW']); if (!W.rung && W.ground && W.p.y > A[1] + H * .6) { turned = t * 45; break; } if (!W.rung) break; } }
          const rise = W.p.y - A[1], stands = W.ground && !W.rung; if (stands && rise > H * .6) res = 'UP (side ' + k * 45 + (turned ? ', after turning ' + turned : '') + '), stands ' + Math.round(W.p.y - B[1]) + ' from the ladder top'; else if (!best || rise > best.rise) best = { rise: Math.round(rise), hanging: !!W.rung }; } if (res) break; }
      out.push(s + ' ' + i + ' height ' + Math.round(H) + ': ' + (res || 'NOT UP ' + JSON.stringify(best || 'never on')));
    } catch (e) { out.push(s + ' ' + i + ': error ' + e.message); }
  }
}
return out.join('\n');
