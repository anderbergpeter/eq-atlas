// the two that did not show: where are they?
const a = atlas; Q.hideUI(false); const btn = document.querySelector('#b-spawns'); if (btn.getAttribute('aria-pressed') !== 'true') btn.click();
const out = [];
for (const name of ['A Tizmak Spiritcaller', 'Yew Leaf']) {
  const it = a.labels.items.find((i) => i.spawn && !i.dup && i.world && i.t === name);
  for (const D of [450, 160]) { a.rig.fly(it.x, it.z, D, { dur: 0 }); await Q.draw(5000); const lb = [...document.querySelectorAll('#labels .spawn')].filter((e) => e.style.display !== 'none' && e.textContent.startsWith(name)); const v = a.rig.cam.position.clone(); v.set(it.x, it.low ?? a.terrain.height(it.x, it.z) + 10, it.z).project(a.rig.cam); out.push({ name, D, seen: lb.length > 0, zone: a.zoneAt(it.x, it.z), y: it.y, low: it.low && Math.round(it.low), ground: Math.round(a.terrain.height(it.x, it.z)), onScreen: [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight), +v.z.toFixed(3)] }); }
}
return out;
