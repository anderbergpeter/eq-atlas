// floor levels from the pool hall to where the wiki map has the bank, and pictures sliced from above
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('skyshrine', [751, 40, -290]); await Q.frames(120); const at = (x, z) => { const [X, , Z] = Q.world('skyshrine', [x, 0, z]); while (!W.gather(X, Z, 4)); const out = []; let top = Q.world('skyshrine', [0, 260, 0])[1]; for (let i = 0; i < 6; i++) { const f = W.floor(X, Z, top); if (f < -1e8) break; out.push(Math.round(f - 141)); top = f - 6; } return out.join('/') || '-'; };
  const rows = []; for (let z = -700; z <= -300; z += 40) rows.push(z + ': ' + [250, 330, 410, 450, 500, 560, 620, 680, 740, 800, 860].map((x) => x + '=' + at(x, z)).join(' ')); return rows.join('\\n'); })()`));
P.done();
