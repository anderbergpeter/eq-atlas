// the fish that lie dry: how far off is the nearest water, and the spot seen from above
import { page } from './lib.mjs';
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go('');
for (const id of ['a-minnow', 'a-pygmy-barracuda']) {
  console.log(id, await P.ev(`(async () => { const m = atlas.mobs, e = m.list.find((x) => x.id === '${id}'); m.go(e); let f; for (let i = 0; i < 80; i++) { await new Promise((s) => setTimeout(s, 250)); f = m.out.get(e); if (f && i > 24) break; } const p = f.pos.clone(), K = atlas.walk; let near = null; for (let r = 4; r <= 240 && !near; r += 4) for (let k = 0; k < 32; k++) { const a = k / 32 * 6.2832, q = p.clone(); q.x += Math.sin(a) * r; q.z += Math.cos(a) * r; K.gather(q.x, q.z, 3); let w = -1e9; for (const dy of [0, -20, -60]) { const s = q.clone(); s.y += dy; w = K.water(s); if (w > -1e8) break; } if (w > -1e8) { near = { r, level: Math.round(w - p.y) }; break; } }
    const c = atlas.cam; atlas.rig.update = () => {}; c.position.set(p.x + 1, p.y + 130, p.z + 70); c.lookAt(p); c.updateMatrixWorld(); await new Promise((s) => setTimeout(s, 2500)); return JSON.stringify({ zone: e.zone, loc: document.body.innerText.match(/loc -?\\d+, -?\\d+/)?.[0], nearest: near }); })()`));
  await P.shot('top-' + id); await P.go('');
}
P.done();
