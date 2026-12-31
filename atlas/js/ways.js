// The way on foot from the zone line to somebody who lives deep in a dungeon: a yellow line in the air. One is put on one's feet where it begins and walks it oneself.
// The ways are found beforehand by tools/ways.mjs with the walker's own steps, so whatever the line shows can be walked.
// data/ways/<zone>.json: { from: the zone one comes from, ways: { id: [x, y, z, how, …] } } in the measure of the zone, feet on the floor; how: 0 walk, 1 drop down to here, 2 jump, 3 swim, 4 through a wall that is none
import * as THREE from 'three';
import { mat, U } from './gfx.js';
const HAVE = new Set(['sebilis', 'guktop', 'gukbottom', 'befallen', 'blackburrow', 'charasis', 'dalnir', 'kaesora', 'kurn', 'najena', 'permafrost', 'runnyeye', 'soldunga', 'soldungb']), UP = 3.4, cl = (x, a, b) => Math.max(a, Math.min(b, x));
/** zones with more than one zone line one may come in by: what each is called. The first lies in data/ways/<zone>.json, the others in <zone>.2.json and so on */
const DOORS = { blackburrow: ['Everfrost Peaks', 'Qeynos Hills'] };
export class Ways {
  constructor(app) { this.app = app; this.got = {}; this.on = null; }
  has(e) { return HAVE.has(e?.zone) && !e.shop && !e.astray; }
  async _load(s) { return this.got[s] ||= await fetch(`./data/ways/${s}.json?v=${window.V?.data || ''}`).then((r) => { if (!r.ok) throw new Error('ways ' + r.status); return r.json(); }); }
  async find(e) { return !!(await this._load(e.zone)).ways[e.id]; }
  /** the zone lines from which there is a way to e: [[number, name]] */
  async doors(e) { const l = DOORS[e.zone]; if (!l) return [[0, '']]; const J = await Promise.all(l.map((_, i) => this._load(i ? `${e.zone}.${i + 1}` : e.zone).catch((x) => (console.error('ways', x), null)))); return l.map((n, i) => [i, n]).filter(([i]) => J[i]?.ways[e.id]); }
  /** draw the line to e and stand where it begins, looking along it. Nobody is moved along: one walks it oneself. False when there is none */
  async show(e, door = 0) { const a = this.app; if (a.busy) return false; const J = await this._load(door ? `${e.zone}.${door + 1}` : e.zone), w = J.ways[e.id]; if (!w) return false; a.walk.stop(); this._line(e, w); a.mobs.goal = null; const l = this.on.path, p = l[0], q = l.find((r) => Math.hypot(r[0] - p[0], r[2] - p[2]) > 14) || l.at(-1), at = { x: p[0], y: p[1], z: p[2], yaw: Math.atan2(p[0] - q[0], p[2] - q[2]) }; if (a.zoneIn === e.zone) a.walk.start(at); else await a.enter(e.zone, a.exits.find((x) => x.a === J.from && x.b === e.zone), () => a.walk.start(at)); return true; }
  /** only where the way is: through the rock it would show from other places too */
  tick() { const o = this.on, a = this.app; if (o) o.g.visible = a.mode !== 'world' && (a.zoneIn === o.e.zone || !!a.only?.has(o.e.zone)); }
  hide() { if (this.on) { const g = this.on.g; this.app.scene.remove(g); g.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); } this.on = null; const L = this.app.labels; if (L) L.items = L.items.filter((i) => !i.way); }
  // ---- the line
  _line(e, w) { this.hide(); const a = this.app, z = a.W.zones[e.zone], P = []; for (let i = 0; i < w.length; i += 4) P.push({ x: w[i] + z.off[0], y: w[i + 1] + z.y, z: w[i + 2] + z.off[1], k: w[i + 3] });
    const l = [], drops = []; let s = 0; const put = (x, y, zz, k) => { const q = l.at(-1); if (q) { const d = Math.hypot(x - q.x, y - q.y, zz - q.z); if (d < .05) return; s += d; } l.push({ x, y, z: zz, k, s }); };
    P.forEach((p, i) => { const q = P[i - 1]; if (q && p.k === 1) { /* out over the edge first, then straight down */ put(p.x, q.y, p.z, 0); if (q.y - p.y > 9) drops.push([p, q.y]); } put(p.x, p.y, p.z, p.k); });
    // laid out evenly and with its corners rounded
    const n = Math.ceil(s / 2), E = []; for (let i = 0, j = 0; i <= n; i++) { const t = s * i / n; while (j < l.length - 2 && l[j + 1].s < t) j++; const p = l[j], q = l[j + 1], u = cl((t - p.s) / (q.s - p.s || 1), 0, 1); E.push([p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, p.z + (q.z - p.z) * u, q.k]); }
    const soft = (r) => E.map((p, i) => { const m = Math.min(r, i, n - i), o = [0, 0, 0]; for (let j = i - m; j <= i + m; j++) for (let k = 0; k < 3; k++) o[k] += E[j][k]; return [...o.map((v) => v / (2 * m + 1)), p[3]]; });
    const T = soft(1), g = new THREE.Group(), R = .2, S = 6, pos = [], col = [], idx = [], d = new THREE.Vector3(), u = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3();
    T.forEach((p, i) => { const q = T[Math.min(n, i + 1)], o = T[Math.max(0, i - 1)]; d.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(); u.addScaledVector(d, -u.dot(d)); if (u.lengthSq() < 1e-3) u.set(0, 1, 0).addScaledVector(d, -d.y); u.normalize(); v.crossVectors(d, u); for (let k = 0; k < S; k++) { const c = Math.cos(k / S * 6.2832) * R, f = Math.sin(k / S * 6.2832) * R; pos.push(p[0] + u.x * c + v.x * f, p[1] + UP + u.y * c + v.y * f, p[2] + u.z * c + v.z * f); col.push(i * 2, p[3] === 1 ? 1 : 0); if (i < n) { const A = i * S + k, B = i * S + (k + 1) % S; idx.push(A, A + S, B, B, A + S, B + S); } } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aL', new THREE.Float32BufferAttribute(col, 2)); geo.setIndex(idx);
    for (const back of [true, false]) { /* faintly through the rock too, or one loses it behind the next corner */ const m = new THREE.Mesh(geo, mat({ transparent: true, depthWrite: false, depthTest: !back, side: THREE.DoubleSide, uniforms: { uBack: { value: back ? 1 : 0 } }, vertexShader: 'attribute vec2 aL; varying vec2 vL; varying float vD; void main(){ vL=aL; vec4 p=modelViewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float uBack; varying vec2 vL; varying float vD; void main(){ float t=fract((vL.x-uTime*26.)/34.); float p=smoothstep(.72,.97,t)*(1.-smoothstep(.97,1.,t)); vec3 c=mix(vec3(1.,.66,.06),vec3(1.,.26,.03),vL.y); c=c*(.9+p*2.2); gl_FragColor=vec4(c,uBack>.5?.065*smoothstep(400.,60.,vD):.92); }' })); m.frustumCulled = false; m.renderOrder = back ? 40 : 41; g.add(m); }
    a.scene.add(g); this.on = { e, g, s, drops, path: T };
    const L = a.labels, lab = (t, x, y, zz, hi) => L.items.push({ t, way: true, cls: 'way', in: e.zone, x, y, z: zz, lo: 0, hi, pr: 70 }); lab('Start', P[0].x, P[0].y + UP + 3, P[0].z, 260); for (const [p, y] of drops) lab('Drop down here', p.x, y + UP + 3, p.z, 190); P.forEach((p, i) => { const q = P[i - 1]; if (p.k === 2 && Math.hypot(p.x - q.x, p.z - q.z) > 9) lab('Run and jump across', q.x, q.y + UP + 3, q.z, 190); }); for (const p of P) if (p.k === 4) lab('Straight through here', p.x, p.y + UP + 3, p.z, 190); }
  /** how long the way is and how often one drops, for the card */
  tell() { const o = this.on; return !o ? '' : `${Math.round(o.s / 10) * 10} steps from the zone line${o.drops.length ? `, ${o.drops.length} ${o.drops.length > 1 ? 'drops' : 'drop'}` : ''}`; }
}
