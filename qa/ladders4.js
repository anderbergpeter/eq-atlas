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
      let best = null, at = null;
      for (const R of [5, 8]) { for (let k = 0; k < 8 && !at; k++) { await put(k, R); const c = await climb(); if (c.up) at = [k, R]; if (!best || (c.on && !best.on) || (c.on === best.on && c.top > best.top)) best = { ...c, k, R }; } if (at) break; }
      let line = s + ' ' + i + known + ' [' + l.slice(0, 3).map(Math.round) + ' -> y ' + Math.round(l[4]) + ']: ';
      if (!at && best.on) { for (let turn = 1; turn < 8 && !at; turn++) { await put(best.k, best.R); await climb(B[1] - .5); if (!W.rung) continue; W.yaw += turn * Math.PI / 4; const c = await climb(); if (c.up) { at = [best.k, best.R]; line += '(only after turning ' + turn * 45 + ' deg at the top) '; } } }
      if (!at) { line += 'NOT UP, ' + (best.on ? 'got on, highest ' + Math.round(best.top - B[1]) + ' from the top' : 'never got on') + (best.zoned ? ' (zoned)' : ''); out.push(line); continue; }
      // on from the top
      const p0 = W.p.clone(); let far = 0; const y0 = W.yaw; for (const turn of [0, 1.57, -1.57]) { W.p.copy(p0); W.v.set(0, 0, 0); W.yaw = y0 + turn; await Q.frames(20, ['KeyW']); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); if (far > 6) break; }
      line += 'up (side ' + at[0]*45 + ', R ' + at[1] + ', at ' + Math.round(p0.y - B[1]) + '), then ' + Math.round(far) + ' on';
      // down with Back from half way, and Space
      const mid = (A[1] + B[1]) / 2; await put(at[0], at[1]); let c = await climb(mid);
      if (W.rung) { for (let n = 0; n < 420 && W.rung; n++) await Q.frames(1, ['KeyS']); const d = W.p.y - A[1]; const wet = W.water(W.p) - W.p.y; line += d < 6 ? ', down' : wet > 4 ? ', down to the water' : ', DOWN stops ' + Math.round(d) + ' over the foot (dry, ground ' + W.ground + ')'; } else line += ', (too short to try down)';
      await put(at[0], at[1]); c = await climb(mid); if (W.rung) { const y1 = W.p.y; await Q.frames(1, ['Space']); await Q.frames(30); line += !W.rung && W.p.y < y1 - 1 ? ', lets go' : !W.rung ? ', lets go (stays at y ' + Math.round(W.p.y - A[1]) + ')' : ', SPACE holds'; }
      out.push(line);
    } catch (e) { out.push(s + ' ' + i + ': error ' + e.message); }
  }
}
return out.join('\n');
