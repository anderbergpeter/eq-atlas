// The yellow line over open land. Under ground every way is found beforehand (tools/ways.mjs); out here there are too many places for that, so the page looks for
// the way itself when somebody asks, from where he stands: js/fieldworker.js, over the spots in data/field/<zone>.bin. Nothing of it is fetched before.
// data/field/index.json, from tools/fieldwalk.mjs, says for each zone which neighbours one can walk to and who cannot be reached: { zone: { to: [zone, …], no: [id, …] } }
/* where a line to a neighbour ends, when that is not at the zone line itself: Kedge Keep lies at the bottom of a lake, and the line goes on the water above its gate */
const AT = { cauldron: { kedge: [1040, -12, 1020] } };
const near2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export class Field {
  constructor(app) { this.app = app; this.kept = new Map(); this.wait = new Map(); this.n = 0; }
  index() { return this.ask_ ||= fetch(`./data/field/index.json?v=${window.V?.data || ''}`).then((r) => { if (!r.ok) throw new Error('field ' + r.status); return r.json(); }).then((j) => this.I = j).catch((e) => { console.error('field', e); this.ask_ = null; return {}; }); }
  async has(s) { return !!(await this.index())[s]; }
  /** is there a way to this one? Without fetching the spots of the zone */
  async knows(e) { const z = (await this.index())[e.zone]; return !!z && !z.no.includes(e.id) && !e.astray; }
  async zones(s) { return (await this.index())[s]?.to || []; }
  _ask(q) { if (!this.w) { this.w = new Worker(new URL('./fieldworker.js' + new URL(import.meta.url).search, import.meta.url)); this.w.onmessage = ({ data: d }) => { const p = this.wait.get(d.id); this.wait.delete(d.id); if (d.e) p?.no(new Error(d.e)); else p?.yes(d.r); }; this.w.onerror = (e) => { e.preventDefault?.(); const l = [...this.wait.values()]; this.wait.clear(); this.w.terminate(); this.w = null; for (const p of l) p.no(new Error(e.message || 'worker')); }; } return new Promise((yes, no) => { const id = ++this.n; this.wait.set(id, { yes, no }); this.w.postMessage({ id, v: window.V?.data || '', ...q }); }); }
  /** the zone lines of s one can walk over. To an island in the ocean one comes by boat: then it is where the boats come in */
  ends(s) { const l = this.app.exits.filter((e) => e.a === s && e.k !== 'pad'), w = l.filter((e) => e.k !== 'boat'); return w.length ? w : l; }
  /** is it a zone one can only come to by boat? */
  isle(s) { return this.ends(s)[0]?.k === 'boat'; }
  /** where the zone lines of s towards b lie, in the measure of the zone. By a gate one stands right before it, not in it */
  lines(s, b) { const o = this.app.W.zones[s], l = [], at = AT[s]?.[b]; if (at) return [at]; for (const e of this.ends(s)) if (e.b === b) { const g = (e.gates || []).map((g) => g.in || g.at).filter(Boolean); for (const p of g.length ? g : [[e.x, e.y, e.z]]) l.push([p[0] - o.off[0], p[1] - o.y, p[2] - o.off[1]]); } /* between two open zones the line may lie a little way out on our own land, past the last ground of the game */ return l; }
  goal(s, k) { const a = this.app, o = a.W.zones[s]; if (k.startsWith('zone ')) return { at: this.lines(s, k.slice(5)), reach: 420, flat: true }; const e = a.mobs.find(k.slice(4)); if (!e?.at) return null; const y = a.mobs.feet(e), sea = a.walk.water({ x: e.at.x, y, z: e.at.z }); /* to those who live under water the line goes on the top of it, until one is right above them */ return { at: [[e.at.x - o.off[0], (sea > y + 8 && sea < 1e5 ? sea - 4 : y) - o.y, e.at.z - o.off[1]]], reach: 40, touch: true }; }
  /** the way from p to the goal ('zone b' or 'mob id'): { w: [x, y, z, how, …], d: how far, off }, or null */
  async find(s, k, p) { const goal = this.goal(s, k); if (!goal?.at.length) return null; const r = await this._ask({ zone: s, from: p, goal }); return r && r.w.length > 4 ? { ...r, at: r.w.slice(0, 3) } : null; }
  /** the same from the zone line towards a */
  async from(s, a, k) { const id = `${s} ${a} ${k}`; if (!this.kept.has(id)) { const goal = this.goal(s, k); let b = null; for (const p of this.lines(s, a)) { const r = goal?.at.length ? await this._ask({ zone: s, from: p, far: 420, flat: true, goal }) : null; if (r && r.w.length > 4 && (!b || r.d < b.d)) b = r; } this.kept.set(id, b); } return this.kept.get(id); }
  /** what is left of a line that lies there, from the place on it that is nearest to p */
  static rest(w, p) { let d = 1e9, at = null, k = 0; for (let o = 4; o < w.length; o += 4) { const v = [w[o] - w[o - 4], w[o + 1] - w[o - 3], w[o + 2] - w[o - 2]], l = v[0] ** 2 + v[2] ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - w[o - 4]) * v[0] + (p[2] - w[o - 2]) * v[2]) / l)) : 0, q = [w[o - 4] + v[0] * t, w[o - 3] + v[1] * t, w[o - 2] + v[2] * t], m = near2(q, p) + Math.max(0, Math.abs(q[1] - p[1]) - 8); if (m < d) { d = m; at = q; k = o; } } const r = d > 1 ? [...p, 0, ...at, w[k + 3]] : [...at, 0]; r.push(...w.slice(k)); let s = 0; for (let o = 4; o < r.length; o += 4) s += Math.hypot(r[o] - r[o - 4], r[o + 1] - r[o - 3], r[o + 2] - r[o - 2]); return { w: r, d: s, off: 0, at, from: d }; }
}
