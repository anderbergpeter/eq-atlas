// twelve small creatures on the public site: visit, size, what is under them, the water over the fish, and whether the card hides them
import { page } from './lib.mjs';
const ids = ['shadowpincer', 'grink', 'queen-klaknak', 'a-minnow', 'a-piranha-qrg', 'a-bat', 'a-royal-fish', 'rogue-clockwork', 'a-giant-rat', 'a-giant-scarab', 'terrorantula', 'a-large-piranha'];
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true });
for (const [W, H, tag] of [[1280, 720, 'pc'], [375, 812, 'ph']]) {
  await P.size(W, H); await P.go(''); console.log(tag, 'version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
  for (const id of ids) {
    const r = await P.ev(`(async () => { const T = await import('three'), m = atlas.mobs, e = m.list.find((x) => x.id === '${id}'); if (!e) return 'not listed'; m.go(e); let f; for (let i = 0; i < 80; i++) { await new Promise((s) => setTimeout(s, 250)); f = m.out.get(e); if (f && i > 24) break; } if (!f) return 'no figure';
      const p = f.pos, K = atlas.walk; K.gather?.(p.x, p.z, 3); const fl = K.floor(p.x, p.z, p.y + 2), land = K.land ? K.land(p.x, p.z) : -1e9, w = K.water(p);
      const sc = (y) => { const v = new T.Vector3(p.x, y, p.z).project(atlas.cam); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; };
      const card = [...document.querySelectorAll('div,aside,section')].filter((d) => /P99 wiki/.test(d.textContent) && d.offsetWidth < innerWidth + 1 && d.offsetHeight > 120 && getComputedStyle(d).position !== 'static').map((d) => d.getBoundingClientRect()).sort((a, b) => a.width * a.height - b.width * b.height)[0];
      const foot = sc(p.y), top = sc(p.y + f.h), mid = sc(p.y + f.h / 2), hid = (q) => card && q[0] >= card.left && q[0] <= card.right && q[1] >= card.top && q[1] <= card.bottom;
      return { h: +f.h.toFixed(1), overFloor: fl > -1e8 ? +(p.y - fl).toFixed(1) : null, overLand: land > -1e8 ? +(p.y - land).toFixed(1) : null, water: w > -1e8 ? (w > 1e5 ? 'all' : +(w - p.y - f.h).toFixed(1)) : 'dry', foot, top, far: Math.round(atlas.cam.position.distanceTo(p)), hidden: [hid(foot), hid(mid), hid(top)].filter(Boolean).length }; })()`);
    console.log(tag, id, JSON.stringify(r)); await P.shot(`b-${tag}-${id}`);
  }
}
P.done();
