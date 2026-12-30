// put the walker down where the named stands and see where it comes to rest, by the page's own walking rules
window.__un3 = async (budget = 85000, from = 0) => { const A = atlas, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)), names = await (await fetch('/qa/un-names.json')).json(); const g0 = W._gate; W._gate = () => {}; const out = []; const t0 = performance.now(); let i = from;
  for (; i < names.length && performance.now() - t0 < budget; i++) { const e = A.mobs.list.find((m) => m.name === names[i]), x = e.at.x, y = e.at.y, z = e.at.z, Z = A.W.zones[e.zone];
    await Q.stand(e.zone, [x - Z.off[0], y - Z.y, z - Z.off[1]], { wait: 1500 }); for (let k = 0; k < 40 && !W.gather(x, z, 60); k++) await s(100);
    W.p.set(x, y + .5, z); W.v.set(0, 0, 0); W.swim = false; W.wet = -100; W.rung = null; W.ground = false; W.from = null; W.hold = null; W.safe = W.p.clone(); await Q.frames(45);
    out.push([names[i], e.zone, Math.round(-(z - Z.off[1])), Math.round(-(x - Z.off[0])), Math.round(W.p.y - y), Math.round(Math.hypot(W.p.x - x, W.p.z - z)), W.land(x, z, y) > -1e8 ? Math.round(W.land(x, z, y) - y) : null, W.swim ? 1 : 0]); }
  W._gate = g0; return { total: names.length, next: i, out }; };
