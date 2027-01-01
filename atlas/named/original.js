// The people and monsters as the game itself draws them: its own bodies, textures and movements. The files come from tools/orig/people.mjs and lie in orig/people/, which git never holds.
// Named asks spawn() first; it gives null for whoever keeps our own look, and then nothing here is fetched or built.
//   index.json { who: { id: [body, dress, head, look, size, right hand, left hand, colours] }, bodies: { ELF: { h, hover, looks: { look: [a picture for each surface] }, at: 'CH,LG,…' which piece each surface is, clear: [...] } }, fine }
import * as THREE from 'three';
import { VS } from './figures.js'; import { paint } from '../js/paint.js';

const FS = /* glsl */`
uniform highp sampler2DArray uT; uniform float uFine,uSunny; varying vec3 vP,vR,vN,vW,vC,vQ; varying vec2 vU; varying float vA; flat varying float vS;
void main(){ vec4 t=texture(uT,vec3(vU,vS)); if(t.a<.45) discard; vec3 N=normalize(vN),V=normalize(uCam-vW); if(!gl_FrontFacing) N=-N; vec3 a=toLin(t.rgb)*1.55,G=N; float sp=0.;
  if(uFine>.5){ /* the finer pictures have some relief */ float h=dot(t.rgb,vec3(.33)),d=distance(uCam,vW); G=bump(vQ,N,h,.05*(1.-smoothstep(40.,160.,d))); sp=pow(sat(dot(G,normalize(V+uSun))),30.)*.12*(.4+h); }
  float sh=shadowAt(vW,N)*cloudShade(vW)*uSunny; vec3 c=lit(a,G,vW,.86,sh)+(uIndoor>.5?0.:1.)*uSunC*sp*sh*sat(dot(N,uSun)*4.); gl_FragColor=vec4(aerial(c,vW),1.); }`;
// what only adds its light to what is behind it: ghosts, wisps, the wings of the fairies
const GLOW = /* glsl */`
uniform highp sampler2DArray uT; varying vec3 vP,vR,vN,vW,vC,vQ; varying vec2 vU; varying float vA; flat varying float vS;
void main(){ vec3 t=texture(uT,vec3(vU,vS)).rgb; float a=min(max(t.r,max(t.g,t.b))*.95,.8); /* black is nothing at all. The light covers a little of what is behind it, or a ghost would be lost against a bright sky */ gl_FragColor=vec4(aerial(toLin(t)*1.7/max(a,.02),vW)*a,a); }`;
// the greatest dragons have over a hundred bones, more than fit among the settings of a surface: theirs come in a small picture, three points for each bone
const VT = VS.replace(/uniform vec4 uB\[\d+\];/, 'uniform highp sampler2D uB;').replace(/uB\[(k(?:\+\d)?)\]/g, 'texelFetch(uB,ivec2($1,0),0)');
const DEPTH = 'uniform highp sampler2DArray uT; varying vec2 vU; flat varying float vS; void main(){ if(texture(uT,vec3(vU,vS)).a<.45) discard; gl_FragColor=vec4(1.); }';
const MAXB = 42, mul = (o, a, b) => { const [x, y, z, w] = a, [e, f, g, h] = b; o[0] = w * e + x * h + y * g - z * f; o[1] = w * f - x * g + y * h + z * e; o[2] = w * g + x * f - y * e + z * h; o[3] = w * h - x * e - y * f - z * g; return o; };

/** moves a body as the client does: each bone has a turn, a place and a size in every picture of a movement, and between two pictures it goes evenly */
class Clip {
  constructor(M) { this.M = M; const n = M.bones.length; this.n = n; this.k = 1; this.many = n > MAXB; this.u = Array.from({ length: Math.max(n, MAXB) * 3 }, (_, i) => new THREE.Vector4(i % 3 === 0 ? 1 : 0, i % 3 === 1 ? 1 : 0, i % 3 === 2 ? 1 : 0, 0)); if (this.many) { this.tex = new THREE.DataTexture(new Float32Array(n * 12), n * 3, 1, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; } this.now = new Float32Array(n * 8); this.b = Array.from({ length: n }, () => ({ q: [0, 0, 0, 1], t: [0, 0, 0], s: 1 })); this.rest = M.rest ||= (this.frame(0, 0, 1, true), this.chain(), this.b.map((x) => ({ q: [-x.q[0], -x.q[1], -x.q[2], x.q[3]], t: [...x.t], s: x.s }))); }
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
      for (let r = 0; r < 3; r++) { const a = (r + 1) % 3 * 3; u[i * 3 + r].set(m[a + 1], m[a + 2], m[a], T[a / 3] + F * m[a + 2] - (r === 1 ? F : 0)); } } if (this.tex) { const d = this.tex.image.data; for (let i = 0; i < this.n * 3; i++) u[i].toArray(d, i * 4); this.tex.needsUpdate = true; } }
}

const DYED = ['HE', 'CH', 'UA', 'FA', 'HN', 'LG', 'FT'];
const LIGHT = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

export class Original {
  /** how(e) says how somebody is to be drawn: 'raw' or 'fine', or null for our own look */
  constructor(named, how, base = './orig/people/') { this.N = named; this.how = how; this.base = base; this.sheets = new Map(); }
  file(n) { return n.startsWith('orig:') ? this.base + n.slice(5) + '.bin' : null; }
  index() { return this.I ||= fetch(this.base + 'index.json' + this.N.query).then((r) => { if (!r.ok) throw new Error('orig/people: ' + r.status); return r.json(); }).catch((e) => { console.warn(e.message); return { who: {}, bodies: {} }; }); }
  /** all pictures of one look, one above the other, in the order of its surfaces. Shared by all who are dressed alike */
  sheet(code, key, how, dye = '') { const id = [code, key, how, dye].join(); let s = this.sheets.get(id); if (!s) { s = { id, n: 0 }; s.p = (async () => { const I = await this.I, L = I.bodies[code].looks[key], ext = how === 'fine' ? I.fine : 'png', at = I.bodies[code].at.split(','), /* cloth that was dyed: a robe is white, and each magician has a colour of their own */ dyes = dye ? L.map((_, l) => { const k = at[l] ? DYED.indexOf(at[l]) * 6 : -1; return k >= 0 ? parseInt(dye.slice(k, k + 6), 16) : 0xffffff; }) : [], { d: px, size: S } = await paint('squares', { l: await Promise.all(L.map((n) => n && fetch(`${this.base}${how}/${n}.${ext}${this.N.query}`).then((r) => { if (!r.ok) throw new Error(n + ': ' + r.status); return r.blob(); }))), most: this.N.lean ? 256 : 512, least: 8, dye: dyes });
      const t = new THREE.DataArrayTexture(px, S, S, L.length); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return s.t = t; })(); s.p.catch(() => this.sheets.delete(id)); this.sheets.set(id, s); } s.n++; return s; }
  drop(s) { if (--s.n > 0) return; this.sheets.delete(s.id); s.p.then((t) => t.dispose()).catch(() => {}); }
  /** for another stage with the same figures, as the small one in the search */
  on(named) { return new Original(named, this.how, this.base); }
  surfaces() { const { mat, depthMat } = this.N.g, o = { vertexShader: VS, side: THREE.DoubleSide, uniforms: { uT: { value: null } } }; return [VS, VT].flatMap((v) => { const q = { ...o, vertexShader: v }; return [mat({ ...q, fragmentShader: FS }), mat({ ...q, ...LIGHT, fragmentShader: GLOW }), depthMat({ ...q, fragmentShader: DEPTH })]; }); }
  /** what somebody would be drawn with now: 'raw', 'fine' or null */
  async as(e) { const how = this.how(e); if (!how) return null; const I = await this.index(); return I.bodies[I.who[e.id]?.[0]] ? how === 'fine' && !I.fine ? 'raw' : how : null; }
  async spawn(e, pos, yaw) {
    const how = await this.as(e); if (!how) return null; const I = await this.I, c = I.who[e.id], N = this.N, [code, dress, head, look, size, right, left, dye] = c, s = this.sheet(code, look, how, dye || ''); let M, t; try { [M, t] = await Promise.all([N.model('orig:' + code), s.p]); } catch (x) { this.drop(s); console.warn(e.id, x.message); return null; }
    M.id = 'orig:' + code; const rig = new Clip(M), k = size / 5, P = M.lods[0].parts, he = 'he0' + head, robe = dress >= 10 && dress <= 16 && P.robe, on = [robe ? 'robe' : 'body', ...Object.keys(P).filter((k) => k.startsWith('more')), P[he] || P['light:' + he] ? he : 'he00', right && 'r' + right, left && 'l' + left].filter(Boolean), geo = N.geometry(M, 0, [...on, ...robe ? ['-body'] : []]), light = on.some((k) => P['light:' + k]) && N.geometry(M, 0, ['-body', ...on.map((k) => 'light:' + k)]), u = { uB: { value: rig.tex || rig.u }, uQ: { value: M.scale }, uT: { value: t }, uFine: { value: how === 'fine' ? 1 : 0 }, uSunny: { value: 1 } }, { mat, depthMat } = N.g, o = { vertexShader: rig.many ? VT : VS, uniforms: u, side: THREE.DoubleSide }, mesh = new THREE.Mesh(geo, mat({ ...o, fragmentShader: FS })), sh = new THREE.Mesh(geo, depthMat({ ...o, fragmentShader: DEPTH })), pre = light ? new THREE.Mesh(light, mat({ ...o, ...LIGHT, fragmentShader: GLOW })) : null; if (pre) { pre.renderOrder = 6; N.group.add(pre); }
    for (const q of [mesh, sh, pre]) if (q) { q.position.copy(pos); q.rotation.y = yaw; q.scale.setScalar(k); q.frustumCulled = false; q.updateMatrixWorld(); q.matrixAutoUpdate = false; } N.group.add(mesh); N.shade.add(sh);
    const f = { e, M, rig, mesh, sh, pre, geo: [geo, geo, geo], light, pos: pos.clone(), yaw, h: M.height * k, r: M.scale * k, k: 0, lod: -1, seed: e.id.split('').reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 997, 7), uniforms: u, how, gone: () => { this.drop(s); rig.tex?.dispose(); } }; rig.zero(); rig.solve(); N.figures.push(f); return f;
  }
}
