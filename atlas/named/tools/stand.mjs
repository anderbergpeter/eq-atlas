// Nobody may stand under the world. Every figure is put where the atlas itself puts it, and what is drawn under its feet, over its head and round about is measured.
//   node atlas/named/tools/stand.mjs <address of the atlas> [browsers, 6] [only zone,zone]
// Exit code 0: all stand right. 1: somebody does not, and nothing may be published. 2: it could not look at everybody, which counts the same.
// The atlas has to be served from this machine. PORT=9760 is the first port of the browsers, RAW=file writes all that was measured,
// PLACES=file takes the places from a new data/named.json that is not in the atlas yet,
// SINK=6 lowers every figure by that much first: a test of the test, which then has to find nearly all of them.
import fs from 'node:fs'; import path from 'node:path'; import { launch } from '../../tools/cdp.mjs';
const [,, A = 'http://127.0.0.1:8143/atlas/', parts = '6', only] = process.argv, N = +parts, PORT = +(process.env.PORT || 9760), SINK = +(process.env.SINK || 0), HERE = import.meta.dirname;
// looked at by eye and found right, though the numbers say otherwise: id -> [height it was seen at, why]. When the height changes, it has to be looked at again
const SEEN = JSON.parse(fs.readFileSync(path.join(HERE, 'stand-seen.json')));

// runs in the page: everything that is drawn at the spot of one figure, as heights over its feet
const page = `window.stand = async (id) => { const a = atlas, e = a.mobs.find(id), { x, z } = e.at, wait = (ms) => new Promise((r) => setTimeout(r, ms)), st = await a.structs.load(e.zone).catch(() => null);
  let y = e.at.y, land = null, fine = true; if (e.open) { a.rig.fly(x, z, 160, { dur: 0, tilt: .5 }); for (let i = 0, ok = 0; i < 200 && ok < 3; i++) { await wait(40); const t = a.terrain.find(x, z); ok = t && (t.l === a.terrain.W.leaf || !a.terrain.pending.size) ? ok + 1 : 0; fine = ok > 0; } land = a.terrain.height(x, z); if (!e.built && Math.abs(land - y) < 40) y = land; /* as js/mobs.js does it */ } y -= ${SINK};
  const near = async (r, f) => { for (let i = 0; i < 400; i++) { const was = a.only; if (!e.open) a.only = new Set([e.zone]); const ok = a.walk.gather(x, z, r); if (ok) f(a.walk); a.only = was; if (ok) return true; await wait(10); } return false; };
  let top = null; const l = [], all = await near(1.5, (w) => { for (let i = 0; i < w.n; i++) { if (w.K[i] === 1 || Math.abs(w.T[i * 12 + 10]) < .2) continue; const h = w._y(i * 12, x, z); if (h === h) { l.push(+(h - y).toFixed(2)); if (h - y > 1 && (!top || h - y < top[0])) top = [+(h - y).toFixed(2), +w.T[i * 12 + 10].toFixed(2)]; } } });
  let beside = 0; await near(26, (w) => { for (let i = 0; i < w.n; i++) { if (w.K[i] === 1 || Math.abs(w.T[i * 12 + 10]) < .8) continue; for (const o of [1, 4, 7]) if (Math.abs(w.T[i * 12 + o] - e.at.y) < 1.5) { beside++; break; } } });
  const p = { x, y: y + 1, z }, hole = e.open && a.terrain.holesAt(x, z).some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && y < (b[4] ?? 1e9)), cellar = e.open && !!a.hollow.cell(x, y + 2, z), wet = e.open ? Math.max(a.hollow.wet(p) || 0, a.walk.drowned?.(p) || 0) : 0;
  return { id, zone: e.zone, open: e.open, built: !!e.built, tall: e.tall, y: +(y - a.W.zones[e.zone].y).toFixed(2), game: +(e.at.y - y).toFixed(2), land: land === null ? null : +(land - y).toFixed(2), top, hole, cellar, wet: +wet.toFixed(1), beside, ok: !!st?.ready && all && fine, l: l.sort((p, q) => p - q) }; }; 0`;

/** what is wrong with where it stands, or nothing */
export const wrong = (r) => { const land = r.land !== null && !r.hole ? r.land : null, on = [...r.l, ...(land === null ? [] : [land])], up = r.l.filter((h) => h > 1), feet = Math.min(99, ...on.map(Math.abs)), step = Math.max(1, r.tall * .06);
  if (feet > step && !(r.wet > r.tall * .5)) return up.length ? `under the floor: no ground under its feet, and a floor ${up[0].toFixed(1)} above them` : `no ground under its feet, the nearest is ${feet > 98 ? 'nowhere' : feet.toFixed(1) + ' off'}`;
  const cut = r.l.find((h) => h > step && h < r.tall * .9); if (cut) return `a floor goes through the body, ${cut.toFixed(1)} over its feet`;
  if (land !== null && land > .6 && land < r.tall && !r.cellar) return `the ground reaches ${land.toFixed(1)} over its feet`;
  if (!r.built && r.open && r.top && r.top[1] > .7 && r.top[0] < 60) return `under the floor: it stands on the land, and the first thing over its head is the upper side of a floor, ${r.top[0].toFixed(1)} up`;
  if (!r.built && r.open && r.game > 1.5 && r.beside) return `in a pit: it stands ${r.game.toFixed(1)} lower than in the game, and the floors beside it are up there`;
  return null; };

let queue; const tries = new Map(), work = async (k) => { const c = await launch(480, 320, PORT + k); try { await c.go(A + '?q=1&open&shot'); let up = false; for (let i = 0; i < 400 && !up; i++) { up = (await c.ev('!!window.atlas?.ready && !!atlas.mobs?.ready')) === true; if (!up) await c.wait(200); } if (!up) throw new Error('the atlas never started ' + c.logs.slice(0, 3)); await c.ev(page); if (process.env.PLACES) await c.ev(`{ const P = ${fs.readFileSync(process.env.PLACES)}; for (const e of atlas.mobs.list) { const p = P[e.id], w = atlas.W.zones[e.zone]; if (!p) continue; const same = Math.hypot(e.at.x - p[0] - w.off[0], e.at.y - p[1] - w.y, e.at.z - p[2] - w.off[1]) < .02; e.at.set(p[0] + w.off[0], p[1] + w.y, p[2] + w.off[1]); e.tall = p[5]; if (!same) e.built = !!p[7] || e.open && !!atlas.hollow.cell(e.at.x, e.at.y + 2, e.at.z); } }; 0`); const ids = JSON.parse(await c.ev(`JSON.stringify(atlas.mobs.list.map((e) => [e.id, e.zone, e.at.x]))`)).filter((e) => !only || only.split(',').includes(e[1]));
  // whoever is done takes the next piece of a zone
  queue ||= (() => { const m = new Map(); for (const [id, z] of ids.sort((p, q) => p[2] - q[2])) (m.get(z) || m.set(z, []).get(z)).push(id); return [...m.values()].flatMap((l) => Array.from({ length: Math.ceil(l.length / 25) }, (_, i) => l.slice(i * 25, i * 25 + 25))).sort((p, q) => q.length - p.length); })();
  const out = []; for (let l; (l = queue.shift());) for (const id of l) { const r = await c.ev(`stand(${JSON.stringify(id)})`); const n = tries.get(id) || 0; if (!r?.ok && n < 3) { /* not all of it had come: once more, later */ tries.set(id, n + 1); queue.push([id]); continue; } out.push(r?.id ? r : { id, ok: false, err: String(r) }); } return out; } finally { c.close(); } };

const t0 = Date.now(), R = (await Promise.all(Array.from({ length: N }, (_, k) => work(k)))).flat(); if (process.env.RAW) fs.writeFileSync(process.env.RAW, JSON.stringify(R));
// everyone in the lists has to be on the map, too: one without a place is one that nobody has looked at
const D = path.join(HERE, '..'), lists = [...JSON.parse(fs.readFileSync(path.join(D, 'named.json'))).named, ...JSON.parse(fs.readFileSync(path.join(D, 'vendors.json'))).vendors].filter((e) => e.model && (e.loc || e.stand) && (!only || only.split(',').includes(e.zone))), have = new Set(R.map((r) => r.id)), gone = lists.filter((e) => !have.has(e.id)), blind = R.filter((r) => !r.ok);
const bad = R.filter((r) => r.ok).map((r) => [r, wrong(r)]).filter(([r, w]) => w && !(SEEN[r.id] && Math.abs(SEEN[r.id][0] - r.y) < .3)).sort(([p], [q]) => p.zone < q.zone ? -1 : p.zone > q.zone ? 1 : 0);
for (const [r, w] of bad.slice(0, SINK ? 5 : 1e3)) console.log(`WRONG  ${r.zone.padEnd(14)} ${r.id.padEnd(28)} y ${String(r.y).padStart(8)}  ${w}`); for (const r of blind) console.log('NOT SEEN', r.id, r.err || ''); if (gone.length) console.log('NO PLACE', gone.map((e) => e.id).join(' '));
console.log(`${R.length} figures looked at in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${bad.length} stand wrong, ${blind.length} could not be seen, ${gone.length} have no place`); process.exitCode = blind.length || !R.length ? 2 : bad.length || gone.length ? 1 : 0;
