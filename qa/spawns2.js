const [z, D] = ARG, a = atlas; Q.hideUI(false); a.go(z); await Q.draw(9000);
if (D) { const w = a.W.zones[z], S = await (await fetch('data/spawns.json')).json(), e = S[z][0]; a.rig.fly(e[1] + w.off[0], e[2] + w.off[1], +D, { dur: 0 }); await Q.draw(4000); }
const btn = document.querySelector('#b-spawns'); if (btn.getAttribute('aria-pressed') !== 'true') btn.click();
await Q.draw(3000);
const lb = [...document.querySelectorAll('#labels .lb')].filter((e) => e.style.display !== 'none');
return { on: a.labels.on, spawnsOn: a.labels.spawnsOn, items: a.labels.items.filter((i) => i.spawn).length, cam: a.rig.cam.position.toArray().map(Math.round), aim: a.rig.T.toArray().map(Math.round), labels: lb.length, spawnLabels: lb.filter((e) => e.classList.contains('spawn')).length, rootShown: getComputedStyle(document.querySelector('#labels')).visibility + ' ' + getComputedStyle(document.querySelector('#labels')).display, inZone: (await (await fetch("data/spawns.json")).json())[z]?.length, sample: lb.slice(0, 8).map((e) => e.className + ':' + e.textContent) };
