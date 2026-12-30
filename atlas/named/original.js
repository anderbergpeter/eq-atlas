// The people and monsters as the game itself draws them: its own bodies, textures and movements. The files come from tools/orig/people.mjs and lie in orig/people/, which git never holds.
// Named asks spawn() first; it gives null for whoever keeps our own look, and then nothing here is fetched or built.
//   index.json { who: { id: [body, dress, head, face, size, right hand, left hand] }, bodies: { ELF: { h, hover, looks: { 'dress,head,face': [a picture for each surface] }, clear: [...] } }, fine }
import * as THREE from 'three';
import { VS } from './figures.js';

const FS = /* glsl */`
uniform highp sampler2DArray uT; uniform float uFine; varying vec3 vP,vR,vN,vW,vC,vQ; varying vec2 vU; varying float vA; flat varying float vS;
void main(){ vec4 t=texture(uT,vec3(vU,vS)); if(t.a<.45) discard; vec3 N=normalize(vN),V=normalize(uCam-vW); if(!gl_FrontFacing) N=-N; vec3 a=toLin(t.rgb)*1.55,G=N; float sp=0.;
  if(uFine>.5){ /* the finer pictures have some relief */ float h=dot(t.rgb,vec3(.33)),d=distance(uCam,vW); G=bump(vQ,N,h,.05*(1.-smoothstep(40.,160.,d))); sp=pow(sat(dot(G,normalize(V+uSun))),30.)*.12*(.4+h); }
  float sh=shadowAt(vW,N)*cloudShade(vW); vec3 c=lit(a,G,vW,.86,sh)+(uIndoor>.5?0.:1.)*uSunC*sp*sh*sat(dot(N,uSun)*4.); gl_FragColor=vec4(aerial(c,vW),1.); }`;
const DEPTH = 'uniform highp sampler2DArray uT; varying vec2 vU; flat varying float vS; void main(){ if(texture(uT,vec3(vU,vS)).a<.45) discard; gl_FragColor=vec4(1.); }';
const MAXB = 42, mul = (o, a, b) => { const [x, y, z, w] = a, [e, f, g, h] = b; o[0] = w * e + x * h + y * g - z * f; o[1] = w * f - x * g + y * h + z * e; o[2] = w * g + x * f - y * e + z * h; o[3] = w * h - x * e - y * f - z * g; return o; };

/** moves a body as the client does: each bone has a turn, a place and a size in every picture of a movement, and between two pictures it goes evenly */
class Clip {
  constructor(M) { this.M = M; const n = M.bones.length; this.n = n; this.k = 1; this.u = Array.from({ length: MAXB * 3 }, (_, i) => new THREE.Vector4(i % 3 === 0 ? 1 : 0, i % 3 === 1 ? 1 : 0, i % 3 === 2 ? 1 : 0, 0)); this.now = new Float32Array(n * 8); this.b = Array.from({ length: n }, () => ({ q: [0, 0, 0, 1], t: [0, 0, 0], s: 1 })); this.rest = M.rest ||= (this.frame(0, 0, 1, true), this.chain(), this.b.map((x) => ({ q: [-x.q[0], -x.q[1], -x.q[2], x.q[3]], t: [...x.t], s: x.s }))); }
  /** the movement c at t seconds, laid over what is there with weight w */
  frame(c, t, w, whole) { const C = this.M.clips[c], N = C.n, f = (t * 1000 / C.ms % N + N) % N, i = f | 0, j = (i + 1) % N, g = f - i, K = C.k, o = this.now; for (let b = 0; b < this.n; b++) { const A = (b * N + i) * 8, B = (b * N + j) * 8, O = b * 8, d = K[A] * K[B] + K[A + 1] * K[B + 1] + K[A + 2] * K[B + 2] + K[A + 3] * K[B + 3] < 0 ? -g : g; let e = 0; const v = []; for (let k = 0; k < 8; k++) { v[k] = K[A + k] * (1 - g) + K[B + k] * (k < 4 ? d : g); if (k < 4) e += v[k] * o[O + k]; } for (let k = 0; k < 8; k++) o[O + k] = whole ? v[k] : o[O + k] * (1 - w) + v[k] * (k < 4 && e < 0 ? -w : w); } }
  /** from the hips outwards */
  chain() { const o = this.now, B = this.M.bones; for (let i = 0; i < this.n; i++) { const O = i * 8, l = Math.hypot(o[O], o[O + 1], o[O + 2], o[O + 3]) || 1, q = [o[O] / l, o[O + 1] / l, o[O + 2] / l, o[O + 3] / l], P = B[i].p < 0 ? null : this.b[B[i].p], x = this.b[i]; if (!P) { x.q = q; x.t = [o[O + 4], o[O + 5], o[O + 6]]; x.s = o[O + 7]; continue; } const [a, b, c, w] = P.q, X = o[O + 4], Y = o[O + 5], Z = o[O + 6], tx = 2 * (b * Z - c * Y), ty = 2 * (c * X - a * Z), tz = 2 * (a * Y - b * X); mul(x.q, P.q, q); x.t[0] = P.t[0] + P.s * (X + w * tx + b * tz - c * ty); x.t[1] = P.t[1] + P.s * (Y + w * ty + c * tx - a * tz); x.t[2] = P.t[2] + P.s * (Z + w * tz + a * ty - b * tx); x.s = P.s * o[O + 7]; } }
  zero() { this.frame(0, 0, 1, true); }
  carry() {}
  /** it stands and breathes; now and then it stirs, as in the game */
  play(t, seed) { const w = this.k, o = 24 + seed % 17, C = this.M.clips; t += seed * 1.37; this.frame(0, 0, 1, true); this.frame(0, t, w); if (C[1]) { const long = C[1].n * C[1].ms / 1000, at = t % o, e = Math.min(1, at / .3, (long - at) / .3); if (e > 0) this.frame(1, at, w * e); } }
  solve() { this.chain(); const F = this.M.foot, u = this.u, q = [0, 0, 0, 1], m = [0, 0, 0, 0, 0, 0, 0, 0, 0], T = [0, 0, 0]; for (let i = 0; i < this.n; i++) { const P = this.b[i], R = this.rest[i], s = P.s / R.s; mul(q, P.q, R.q); const [x, y, z, w] = q; m[0] = s * (1 - 2 * (y * y + z * z)); m[1] = s * 2 * (x * y - z * w); m[2] = s * 2 * (x * z + y * w); m[3] = s * 2 * (x * y + z * w); m[4] = s * (1 - 2 * (x * x + z * z)); m[5] = s * 2 * (y * z - x * w); m[6] = s * 2 * (x * z - y * w); m[7] = s * 2 * (y * z + x * w); m[8] = s * (1 - 2 * (x * x + y * y)); for (let r = 0; r < 3; r++) T[r] = P.t[r] - (m[r * 3] * R.t[0] + m[r * 3 + 1] * R.t[1] + m[r * 3 + 2] * R.t[2]);
      // the client: x ahead, y to the left, z up. Here: x to the left, y up, z ahead, and the floor at 0
      for (let r = 0; r < 3; r++) { const a = (r + 1) % 3 * 3; u[i * 3 + r].set(m[a + 1], m[a + 2], m[a], T[a / 3] + F * m[a + 2] - (r === 1 ? F : 0)); } } }
}

export class Original {
  /** how(e) says how somebody is to be drawn: 'raw' or 'fine', or null for our own look */
  constructor(named, how, base = './orig/people/') { this.N = named; this.how = how; this.base = base; this.sheets = new Map(); }
  file(n) { return n.startsWith('orig:') ? this.base + n.slice(5) + '.bin' : null; }
  index() { return this.I ||= fetch(this.base + 'index.json' + this.N.query).then((r) => { if (!r.ok) throw new Error('orig/people: ' + r.status); return r.json(); }).catch((e) => { console.warn(e.message); return { who: {}, bodies: {} }; }); }
  /** all pictures of one look, one above the other, in the order of its surfaces. Shared by all who are dressed alike */
  sheet(code, key, how) { const id = [code, key, how].join(); let s = this.sheets.get(id); if (!s) { s = { id, n: 0 }; s.p = (async () => { const I = await this.I, L = I.bodies[code].looks[key], ext = how === 'fine' ? I.fine : 'png', im = await Promise.all(L.map((n) => n && fetch(`${this.base}${how}/${n}.${ext}${this.N.query}`).then((r) => { if (!r.ok) throw new Error(n + ': ' + r.status); return r.blob(); }).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })))), S = Math.min(this.N.lean ? 256 : 512, Math.max(8, ...im.filter(Boolean).map((i) => Math.max(i.width, i.height)))), px = new Uint8Array(S * S * 4 * L.length); im.forEach((i, l) => { if (!i) { px.fill(255, l * S * S * 4, (l + 1) * S * S * 4); return; } px.set(stretch(i, S), l * S * S * 4); i.close(); });
      const t = new THREE.DataArrayTexture(px, S, S, L.length); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return s.t = t; })(); s.p.catch(() => this.sheets.delete(id)); this.sheets.set(id, s); } s.n++; return s; }
  drop(s) { if (--s.n > 0) return; this.sheets.delete(s.id); s.p.then((t) => t.dispose()).catch(() => {}); }
  /** for another stage with the same figures, as the small one in the search */
  on(named) { return new Original(named, this.how, this.base); }
  surfaces() { const { mat, depthMat } = this.N.g, o = { vertexShader: VS, side: THREE.DoubleSide, uniforms: { uT: { value: null } } }; return [mat({ ...o, fragmentShader: FS }), depthMat({ ...o, fragmentShader: DEPTH })]; }
  /** what somebody would be drawn with now: 'raw', 'fine' or null */
  async as(e) { const how = this.how(e); if (!how) return null; const I = await this.index(); return I.bodies[I.who[e.id]?.[0]] ? how === 'fine' && !I.fine ? 'raw' : how : null; }
  async spawn(e, pos, yaw) {
    const how = await this.as(e); if (!how) return null; const I = await this.I, c = I.who[e.id], N = this.N, [code, dress, head, face, size, right, left] = c, B = I.bodies[code], s = this.sheet(code, [dress, head, face].join(), how); let M, t; try { [M, t] = await Promise.all([N.model('orig:' + code), s.p]); } catch (x) { this.drop(s); console.warn(e.id, x.message); return null; }
    M.id = 'orig:' + code; const rig = new Clip(M), k = size / 5, P = M.lods[0].parts, he = 'he0' + head, geo = N.geometry(M, 0, [P[he] ? he : 'he00', right && 'r' + right, left && 'l' + left].filter(Boolean)), u = { uB: { value: rig.u }, uQ: { value: M.scale }, uT: { value: t }, uFine: { value: how === 'fine' ? 1 : 0 } }, { mat, depthMat } = N.g, o = { vertexShader: VS, uniforms: u, side: THREE.DoubleSide }, mesh = new THREE.Mesh(geo, mat({ ...o, fragmentShader: FS })), sh = new THREE.Mesh(geo, depthMat({ ...o, fragmentShader: DEPTH }));
    for (const q of [mesh, sh]) { q.position.copy(pos); q.rotation.y = yaw; q.scale.setScalar(k); q.frustumCulled = false; q.updateMatrixWorld(); q.matrixAutoUpdate = false; } N.group.add(mesh); N.shade.add(sh);
    const f = { e, M, rig, mesh, sh, pre: null, geo: [geo, geo, geo], pos: pos.clone(), yaw, h: M.height * k, r: M.scale * k, k: 0, lod: -1, seed: e.id.split('').reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 997, 7), uniforms: u, how, gone: () => this.drop(s) }; rig.zero(); rig.solve(); N.figures.push(f); return f;
  }
}
/** a picture made square, evenly between its points and round its edges, for all of them repeat */
function stretch(im, S) { const w = im.width, h = im.height, cv = new OffscreenCanvas(w, h), g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data; if (w === S && h === S) return d; const o = new Uint8Array(S * S * 4); for (let y = 0; y < S; y++) { const v = (y + .5) * h / S - .5, y0 = Math.floor(v), b = v - y0, r0 = (y0 + h) % h * w, r1 = (y0 + 1) % h * w; for (let x = 0; x < S; x++) { const q = (x + .5) * w / S - .5, x0 = Math.floor(q), a = q - x0, c0 = (x0 + w) % w, c1 = (x0 + 1) % w, W = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b], A = [r0 + c0, r0 + c1, r1 + c0, r1 + c1]; let al = 0, R = 0, G = 0, B = 0; for (let k = 0; k < 4; k++) { const p = A[k] * 4, m = W[k] * (d[p + 3] / 255); al += m; R += d[p] * m; G += d[p + 1] * m; B += d[p + 2] * m; } const p = (y * S + x) * 4; if (al > 0) { o[p] = R / al; o[p + 1] = G / al; o[p + 2] = B / al; } o[p + 3] = al * 255; } } return o; }
