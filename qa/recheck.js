// the worst findings again, one after another
const W = atlas.walk; const out = {};
const go = async (t, o = {}) => { const r = await Q.go(t, { D: 8, max: 90000, tries: 3, tol: 12, ytol: 30, drop: 14, ...o }); return r.r + ' ' + (atlas.zoneIn || Q.pos().local.join(',')); };
await Q.stand('wakening', [4700, -195, 650]); out.k1 = 'wakening>kael: ' + await go(Q.world('kael', [-2900, -383, 130]));
await Q.stand('kael', [-2900, -383, 130]); out.k2 = 'kael>wakening: ' + await go(Q.world('wakening', [4500, -182, 560]));
await Q.stand('iceclad', [-9300, 115, 4500]); out.ice = 'iceclad>eastwastes: ' + await go(Q.world('eastwastes', [5000, 473, 4513]));
await Q.stand('iceclad', [-2841, 100.7, -1707]); await Q.stand('iceclad', [-2830.9, 113, -1713.4]); out.fs = 'iceclad>frozenshadow: ' + await go([3715, 154, 26267], { D: 3, tol: 3 });
await Q.stand('velketor', [106, -156, -577]); await Q.stand('greatdivide', [-2600, -230, 6634]);
for (const [x, z] of [[-2700, 6684], [-2750, 6784], [-2800, 6804], [-2900, 6774], [-3000, 6774], [-3100, 6764], [-3150, 6774], [-3250, 6774], [-3310, 6800]]) { const t = Q.world('greatdivide', [x, 0, z]); for (let n = 0; n < 150; n++) { if (W.hold || atlas.busy || atlas.mode !== 'world' || Math.hypot(t[0] - W.p.x, t[2] - W.p.z) < 6) break; W.yaw = Math.atan2(-(t[0] - W.p.x), -(t[2] - W.p.z)); await Q.frames(1, ['KeyW']); } await Q.idle(); }
out.velk = 'greatdivide>velketor without jumping: ' + (atlas.zoneIn || Q.pos().local.join(','));
await Q.stand('growthplane', [13, 0.3, -8]); const w = Q.world('growthplane', [13, 0, -8]); await Q.gather(w[0], w[2], 10); out.growth = 'floors under the return sign, top: ' + Math.round(W.floor(w[0], w[2], 1e5) - atlas.W.zones.growthplane.y);
await Q.stand('skyshrine', [318, 45, -582]); for (let n = 0; n < 40; n++) { W.yaw = 0; await Q.frames(1, ['KeyW']); } for (let n = 0; n < 150; n++) { W.yaw = 0; W.pitch = .8; await Q.frames(1, ['KeyW', 'Space']); } out.sky = 'skyshrine pool after swimming up: ' + Q.pos().local.join(',') + (W.swim ? ' swim' : ' out');
return out;
