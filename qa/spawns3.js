// some spawns that are not also a named mob: fly there and see that the label comes up
const a = atlas; Q.hideUI(false); const btn = document.querySelector('#b-spawns'); if (btn.getAttribute('aria-pressed') !== 'true') btn.click();
const free = a.labels.items.filter((i) => i.spawn && !i.dup && i.world), pick = []; for (let k = 0; k < 8; k++) pick.push(free[Math.floor((k + .5) * free.length / 8)]);
const out = [];
for (const it of pick) {
  a.rig.fly(it.x, it.z, 450, { dur: 0 }); await Q.draw(3500);
  const lb = [...document.querySelectorAll('#labels .spawn')].filter((e) => e.style.display !== 'none');
  out.push({ t: it.t.slice(0, 24), seen: lb.some((e) => e.textContent.startsWith(it.t)), others: lb.length, low: it.low != null });
}
return { free: free.length, all: a.labels.items.filter((i) => i.spawn).length, out };
