import fs from 'node:fs'; import { execSync } from 'node:child_process';
import { page } from './quest/lib.mjs';
const at = (r) => JSON.parse(execSync(`git show ${r}:atlas/named/named.json`, { maxBuffer: 1e8 })); const list = (x) => Array.isArray(x) ? x : x.named || x.mobs || Object.values(x).flat();
const old = new Set(list(at('252d3ff6')).map((e) => e.zone + e.name)); const X = ['Nadia Starfeast','Kalatrina Plossen','Wyle Bimlin','Slyder the Ancient','Squallslither']; const all = list(at('HEAD')); const N = [...X.map((n) => all.find((e) => e.name === n)).filter(Boolean), ...all.filter((e) => !old.has(e.zone + e.name))].map((e) => [e.zone, e.name]); console.log('N', N.length);
const P = await page(); await P.size(640, 400); await P.go(); await P.sleep(4000); const t0 = Date.now();
const done = fs.existsSync('qa/all113.jsonl') ? fs.readFileSync('qa/all113.jsonl', 'utf8').split('\n').filter(Boolean).length : 0;
for (let k = done; k < N.length && Date.now() - t0 < 500000; k++) {
  const [zone, name] = N[k];
  const r = await P.ev(`(async () => { const A = atlas, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = A.mobs.list.find((x) => x.zone === '${zone}' && x.name === ${JSON.stringify(name)}); if (!e) return JSON.stringify({ missing: 1 }); A.ui.hide?.(); A.mobs.go(e); await s(1200); for (let i = 0; i < 100 && (A.rig.anim || A.busy || A.structs.busy || A.terrain.pending.size); i++) await s(150); await s(1500); const f = A.mobs.out.get(e); const o = { id: e.id, hidden: !!e.hidden, drawn: !!f?.mesh, level: e.level, card: (document.querySelector('#panel')?.innerText || '').replace(/\\n+/g, ' | ').slice(0, 260) }; if (f?.mesh) { const c = A.cam.position, V = c.constructor; let seen = ''; for (const h of [.9, .6, .3]) { const to = new V(f.pos.x, f.pos.y + f.h * h, f.pos.z), d = to.distanceTo(c); seen += (await A.walk.sees({ origin: c.clone(), direction: to.clone().sub(c).normalize() }, d - Math.min(4, f.h * .4))) ? 1 : 0; } const q = new V(f.pos.x, f.pos.y + f.h * .6, f.pos.z).project(A.cam); o.seen = seen; o.scr = [q.x.toFixed(2), q.y.toFixed(2)]; } return JSON.stringify(o); })()`);
  let o; try { o = JSON.parse(r); } catch { o = { err: r }; } fs.appendFileSync('qa/all113.jsonl', JSON.stringify({ zone, name, ...o }) + '\n');
  if (o.drawn) await P.shot(`f-${String(k).padStart(2, '0')}-${zone}-${name.replace(/\W+/g, '_')}`);
}
console.log('done', fs.readFileSync('qa/all113.jsonl', 'utf8').split('\n').filter(Boolean).length, 'of', N.length);
P.done();
