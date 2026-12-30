const a = atlas; Q.hideUI(false); const btn = document.querySelector('#b-spawns'); if (btn.getAttribute('aria-pressed') !== 'true') btn.click();
const it = a.labels.items.find((i) => i.spawn && !i.dup && i.world && i.t === 'Yew Leaf');
a.rig.fly(it.x, it.z, 300, { dur: 0 }); await Q.draw(8000); const c = a.rig.cam.position;
return { it: { x: Math.round(it.x), z: Math.round(it.z), hy: it.hy, hi: it.hi, lo: it.lo, gy: it.gy, pr: it.pr, keys: Object.keys(it).join() }, cam: c.toArray().map(Math.round), dist: Math.round(c.distanceTo(c.clone().set(it.x, a.terrain.height(it.x, it.z) + 10, it.z))), ground: Math.round(a.terrain.height(it.x, it.z)), land: Math.round(a.walk.land(it.x, it.z, 2000)) };
