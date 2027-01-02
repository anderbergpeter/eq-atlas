// The view through a way in the open whose two ends lie far apart in our world, as the wooded ravine from the Dreadlands to the Burning Woods and the pass from Eastern Wastes to the Great Divide. In the game both zones hold the
// whole way, each its own copy; here one walks over from the one to the other halfway, unseen (LINKS in walk.js). What lies past the middle is not the copy, which hangs over
// other land: it is the next zone itself, drawn in the same picture by a second eye that stands in the other copy where one stands in this one. So both sides of the middle are
// the same picture before the step and after it, in both looks, with their trees and shadows. Whoever is not in the ravine, or on foot before it, sees the world as it lies.
import * as THREE from 'three';
import { U } from './gfx.js';

/** a, b: the two zones; d: the first one's place less the second's [x, z, height]; in the first one's own feet, at: the middle (a lies north of it), x: how wide the ravine is, side: where a's own ground
 *  begins (between that and the middle only the ravine is a's, what lies beside it belongs to others), hall: how far south and between which heights one is in the ravine, mid: the middle of the way. ax 0: the way runs east and west instead. Then a lies west of the middle, x is how wide it is from north to south, and
 *  at, side and hall go eastwards. from: where the ravine itself begins, when that is not where a's ground begins */
export const WAYS = [{ a: 'burningwood', b: 'dreadlands', d: [0, 8454.5, 1], at: 5114.5, x: [240, 1328], side: 3975, hall: [6150, 130, 520], mid: 800 },
  { a: 'greatdivide', b: 'eastwastes', d: [11810.2, 0, 0], at: 5110, x: [1450, 2160], side: 5110 /* nobody else has land beside it */, from: 4560, hall: [6200, 60, 430], mid: 1800, ax: 0 },
  { a: 'lakeofillomen', b: 'firiona', d: [7982.6, 0, 0], at: 4512, x: [-1960, -620], side: 4000, from: 3930, hall: [5500, 150, 520], mid: -1290, ax: 0 }];
const FAR = 2950;
export class Beyond {
  constructor(app) { this.app = app; this.eye = null; this.cam = new THREE.PerspectiveCamera(); this.fr = new THREE.Frustum(); this.m = new THREE.Matrix4(); this.T = new THREE.Vector3(); this.f = new THREE.Vector3(); this.sc = new THREE.OrthographicCamera(); app.shadows.more = (c, i, r, f, cast) => this._shade(c, i, r, f, cast); }
  /** on which side of which way does one stand, and is there anything of it to see? */
  _at(p) { const a = this.app, Z = a.W.zones; if (a.mode !== 'world' || a.only) return null; for (const w of WAYS) { const A = Z[w.a], B = Z[w.b]; if (!A || !B) continue; for (const back of [false, true]) { const o = back ? B : A, d = back ? w.d : [0, 0, 0], q = [p.x - o.off[0] + d[0], p.z - o.off[1] + d[1]], [x, z] = w.ax === 0 ? [q[1], q[0]] : q, y = p.y - o.y + d[2]; if (back ? z < w.at - 12 : z > w.at + 12) continue;
      const hall = x > w.x[0] && x < w.x[1] && z > (w.from ?? w.side) && z < w.hall[0] && y > w.hall[1] && y < w.hall[2]; if (!hall && !(a.rig.foot && Math.hypot(x - w.mid, z - w.at) < FAR && a.zoneAt(p.x, p.z) === (back ? w.b : w.a))) continue; return { w, back }; } } return null; }
  /** before anything is asked for: c, the eye. Sets where the second one stands (eye), or null */
  update(c) { const p = c.position, h = this._at(p), was = this.here; this.here = h; U.uBeyK.value = 0; if (!h) { this.eye = null; return; } const { w, back } = h, Z = this.app.W.zones, A = Z[w.a], B = Z[w.b], s = back ? -1 : 1;
    if (was && was.w === w && was.back !== back) this._over(this.T); this.T.set(B.off[0] - A.off[0] - w.d[0], B.y - A.y - w.d[2], B.off[1] - A.off[1] - w.d[1]).multiplyScalar(s);
    this.cam.copy(c); this.cam.position.add(this.T); this.cam.updateMatrixWorld(); this.cam.updateProjectionMatrix(); this.fr.setFromProjectionMatrix(this.m.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse)); this.eye = this.cam.position; this.part = back; }
  /** everything that is asked for is there: now the drawing begins */
  begin() { if (this.eye) this._part(this.here.back); }
  /** which part of the world is drawn now: the first zone's, or the second's */
  _part(b) { this.sow(b); this.part = b; this._guests(!b); }
  sow(b) { const { w } = this.here, Z = this.app.W.zones, A = Z[w.a], B = Z[w.b], l = w.ax ?? 1, c = 1 - l; U.uBeyK.value = b ? 2 : 1; U.uBeyX.value = c; U.uBeyT.value.set(A.off[0] + w.d[0] - B.off[0], A.off[1] + w.d[1] - B.off[1], A.y + w.d[2] - B.y); if (b) U.uBey.value.set(0, 0, 0, B.off[l] + w.at - w.d[l]); else U.uBey.value.set(A.off[c] + w.x[0], A.off[c] + w.x[1], A.off[l] + w.side, A.off[l] + w.at); }
  /** the second zone's own hills reach into the walls of the first one's copy */
  _guests(hide) { const a = this.app, z = this.here.w.b; for (const e of [a.oldground?.live.get(z), a.plants.old?.live.get(z), a.structs.live.get(z)]) for (const g of [e?.group, e?.sg]) if (g) { if (hide) { if (g.visible) { g.visible = false; (this.hid ||= []).push(g); } } } if (!hide) this._back(); }
  _back() { for (const g of this.hid || []) g.visible = true; this.hid = null; }
  /** is this spot left out of the part that is drawn there? For grass, which is sown where one stands */
  out(x, z) { if (U.uBeyX.value) [x, z] = [z, x]; const k = U.uBeyK.value, q = U.uBey.value; return k > 1.5 ? z < q.w : k > .5 && (z > q.w || z > q.z && (x < q.x || x > q.y)); }
  /** one has just stepped over: the shadows that were drawn lie as they did, only elsewhere */
  _over(T) { const t = new THREE.Matrix4().makeTranslation(-T.x, -T.y, -T.z); for (const m of U.uShM.value) m.multiply(t); for (const c of this.app.shadows.cams) c.last?.p.add(T); }
  /** the other part into the same shadow picture */
  _shade(c, i, r, f, cast) { if (!this.eye) return; const R = this.app.r, was = R.autoClear, b = this.part, s = this.sc; s.copy(c); s.position.add(this.T); s.updateMatrixWorld(); U.uBeyM.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse).invert(); this._part(!b); cast?.(i, r, this.f.copy(f).add(this.T)); R.autoClear = false; R.render(this.app.shadows.scene, s); R.autoClear = was; this._part(b); }
  /** the picture: first what lies on this side, then the rest by the second eye, with the same shadows and the same air */
  draw(c) { const a = this.app, R = a.r, rt = a.post.rt; if (!this.eye) return R.render(a.scene, c); const n = rt.samples; rt.samples = 0; /* not put together until both are there: the card may forget the first one */ try { R.render(a.scene, c); } finally { rt.samples = n; }
    const keep = new Set([a.oldground?.group, a.plants.group, ...[...a.structs.live.values()].map((e) => e.group)]), off = a.scene.children.filter((o) => o.visible && !keep.has(o) && !o.userData.land), M = U.uShM.value, was = M.map((m) => m.clone()), t = this.m.makeTranslation(-this.T.x, -this.T.y, -this.T.z), b = this.part, ac = R.autoClear; for (const o of off) o.visible = false; for (const m of M) m.multiply(t); U.uCam.value.copy(this.eye); U.uLamp.value.add(this.T); this._part(!b); R.autoClear = false;
    try { R.render(a.scene, this.cam); } finally { R.autoClear = ac; for (const o of off) o.visible = true; M.forEach((m, i) => m.copy(was[i])); U.uCam.value.copy(c.position); U.uLamp.value.sub(this.T); this._part(b); this._back(); U.uBeyK.value = 0; } }
}
