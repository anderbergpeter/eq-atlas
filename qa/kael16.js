// the four Kael spots of QA-016 again: walk/jump the same way, then put oneself in the old spot and all round it, and try to get out
const W = atlas.walk; const Z = 'kael';
await Q.stand(Z, [504, 123, 137]); await Q.frames(30);
const put = async (l, yaw = 0) => { const w = Q.world(Z, l); W.rung = null; W.p.set(w[0], w[1] + .3, w[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; W.yaw = yaw; await Q.gather(w[0], w[2], 60); await Q.frames(20); };
const loc = () => Q.local(Z, [W.p.x, W.p.y, W.p.z]).map(Math.round);
const escape = async () => { const p0 = W.p.clone(); let far = 0; for (let k = 0; k < 16 && far < 40; k++) { W.p.copy(p0); W.v.set(0, 0, 0); W.safe = p0.clone(); W.yaw = k * Math.PI / 8; for (let n = 0; n < 60 && far < 40; n++) { await Q.frames(1, ['KeyW', ...(n % 20 < 5 ? ['Space'] : [])]); far = Math.max(far, Math.hypot(W.p.x - p0.x, W.p.z - p0.z)); } } W.p.copy(p0); W.v.set(0, 0, 0); return Math.round(far); };
const out = [];
for (const [name, start, deg, jump] of [['east walk', [504, 123, 137], 225, false], ['east jump', [504, 123, 137], 225, true], ['road pit', [-1711, -180, 953], 225, true]]) {
  for (const at of jump ? [0, 5, 10] : [-1]) { await put(start, deg * Math.PI / 180); for (let n = 0; n < 90; n++) await Q.frames(1, n === at ? ['KeyW', 'Space'] : ['KeyW']); await Q.frames(20); const e = loc(); const far = await escape(); out.push(`${name} j${at}: ends ${e} escape ${far}${far < 40 ? ' STUCK' : ''}`); }
}
for (const [name, s] of [['spot1', [550, 116, 187]], ['spot2', [-1668, -220, 1005]], ['spot3', [508, 134, 136]], ['spot4', [-1723, -184, 887]]]) {
  await put(s); const e = loc(); const far = await escape(); out.push(`${name} ${s}: settles ${e} escape ${far}${far < 40 ? ' STUCK' : ''}`);
  const stuck = []; let n = 0; for (let dx = -24; dx <= 24; dx += 12) for (let dz = -24; dz <= 24; dz += 12) { await put([s[0] + dx, s[1] + 4, s[2] + dz]); const q = loc(); if (Math.abs(q[1] - s[1]) > 40) continue; n++; if (await escape() < 40) stuck.push(q.join(',')); }
  out.push(`  around ${name}: ${stuck.length} of ${n} stuck ${stuck.slice(0, 4).join(' | ')}`);
}
return out.join('\n');
