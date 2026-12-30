// The one the mouse points at in the search, small and alive, on a stage of its own in the preview.
// It is drawn by the engine of the map, into a corner of the map's own picture just before the map is drawn over it, and copied from there into the
// preview: so it needs no second 3D window, and it is always the figure that stands in the world.
import * as THREE from 'three';
import { U, mat, depthMat, setTime, Post } from './gfx.js';
import { Named } from '../named/figures.js';

const KEEP = ['uCam', 'uSun', 'uSunC', 'uSkyC', 'uHorC', 'uGndC', 'uHaze', 'uIndoor', 'uClip', 'uNight', 'uShOn', 'uUltra', 'uBare', 'uSight', 'uWet', 'uFoot', 'uPx'];
const copy = (v) => v?.clone ? v.clone() : v, put = (k, v) => { if (U[k].value?.copy) U[k].value.copy(v); else U[k].value = v; };

export class Mini {
  constructor(app) { this.app = app; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; }
  _make() { const N = this.app.mobs.N, n = this.N = new Named({ U, mat, depthMat }, N.base, N.query); n.models = N.models; n.first = N.first; // the same bodies, not fetched twice
    this.post = new Post(this.app.r); this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, .1, 4000);
    // a floor that is lit where the figure stands and fades into the dark
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), mat({ transparent: true, depthWrite: false, uniforms: { uR: { value: 1 }, uIn: { value: 1 } }, vertexShader: 'varying vec2 q; varying vec4 s; uniform float uR; void main(){ q=position.xz; s=gl_Position=projectionMatrix*viewMatrix*vec4(position*uR,1.); }', fragmentShader: 'varying vec2 q; varying vec4 s; uniform float uIn,uR; void main(){ float d=length(q); vec2 e=s.xy/s.w; e=sat(1.-dot(e*vec2(1.04,0.),e))*vec2(1.,smoothstep(-1.,-.8,e.y)); gl_FragColor=vec4(vec3(.105,.098,.088)*mix(.22,1.,smoothstep(0.,uIn*1.25,d*uR)),pow(1.-sat(d),1.6)*e.x*e.x*e.y); }' })); this.floor.frustumCulled = false; this.floor.renderOrder = -1; 
    // and a soft light behind it, or whoever wears black would not be seen
    this.back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat({ depthWrite: false, depthTest: false, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: 'varying vec2 q; void main(){ float g=sat(1.-dot(q,q)*1.06); gl_FragColor=vec4(vec3(.085,.096,.110)*g*g*g,1.); /* gone before the picture ends: no edge is to be seen */ }' })); this.back.frustumCulled = false; this.back.renderOrder = -2; this.scene.add(this.back, this.floor, n.group);
    const was = KEEP.map((k) => copy(U[k].value)); setTime(15.2); U.uSun.value.set(.42, .60, .68).normalize(); U.uSkyC.value.multiplyScalar(1.7); U.uHorC.value.multiplyScalar(1.9); this.day = Object.fromEntries(['uSun', 'uSunC', 'uSkyC', 'uHorC', 'uGndC'].map((k) => [k, copy(U[k].value)])); KEEP.forEach((k, i) => put(k, was[i])); }
  /** e on this canvas, until the canvas is taken away */
  async show(e, canvas) { this.hide(); const mine = this.of = canvas; await new Promise((r) => setTimeout(r, 90)); /* the mouse may only be passing */ if (this.of !== mine || !canvas.isConnected) return; if (!this.N) this._make(); let f; try { f = await this.N.spawn(e); } catch (x) { console.warn(e.id, x.message); if (canvas.isConnected) canvas.hidden = true; return; } if (this.of !== mine || !canvas.isConnected) return this.N.remove(f);
    const b = canvas.getBoundingClientRect(), k = Math.min(2, Math.max(1, devicePixelRatio)), w = canvas.width = Math.round(b.width * k), h = canvas.height = Math.round(b.height * k); if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.post.resize(w, h, 4); } f.still = this.still; this.f = f; this.c = canvas.getContext('2d'); this.t = 0;
    const s = e.look?.size || 1, wide = Math.max((f.M.wide || f.M.scale * .6) * s, f.h * .3), nose = this.N.nose(f), broad = this.broad = wide > f.h * .62 /* wings, or a long body: more from the front, where it is not so wide */, half = Math.tan(this.cam.fov * Math.PI / 360), D = Math.max(f.h * .56, wide * (this.broad ? .92 : 1.1) / (w / h)) / half + Math.min(nose, wide) * .55; this.D = D; this.cam.aspect = w / h; this.cam.near = D * .02; this.cam.far = D * 6; this.cam.updateProjectionMatrix(); this.floor.material.uniforms.uR.value = Math.max(wide, f.h * .5) * 1.7; this.floor.material.uniforms.uIn.value = Math.max(wide * .8, f.h * .28); }
  hide() { this.of = null; if (this.f) { this.N.remove(this.f); this.f = null; } }
  /** before the map is drawn */
  draw(dt) { const f = this.f; if (!f) return; if (!this.of?.isConnected) return this.hide(); const r = this.app.r, cv = r.domElement, p = this.cam.position, was = KEEP.map((k) => copy(U[k].value)); if (cv.width < this.w || cv.height < this.h) return; this.t += dt;
    const a = (this.broad ? .38 : .42) + (this.still ? 0 : (this.broad ? .40 : .62) * Math.sin(this.t * .55)); p.set(Math.sin(a), .10, Math.cos(a)).normalize().multiplyScalar(this.D); p.y += f.h * .49; this.cam.lookAt(0, f.h * .49, 0); this.cam.updateMatrixWorld();
    for (const k in this.day) put(k, this.day[k]); put('uCam', p); Object.assign(U.uHaze, { value: 0 }); for (const [k, v] of [['uIndoor', 0], ['uClip', 1e6], ['uNight', 0], ['uShOn', 0], ['uUltra', 0], ['uBare', 0], ['uSight', 0], ['uWet', 0], ['uFoot', 0], ['uPx', this.h / (2 * Math.tan(this.cam.fov * Math.PI / 360))]]) U[k].value = v;
    const vp = r.getViewport(new THREE.Vector4()), k = r.getPixelRatio(); try { this.N.update(this.cam, U.uTime.value, dt, this.h); r.setRenderTarget(this.post.rt); r.setClearColor(0, 1); r.clear(); r.render(this.scene, this.cam); r.setRenderTarget(null); r.setViewport(0, 0, this.w / k, this.h / k); this.post.finish(); this.c.drawImage(cv, 0, cv.height - this.h, this.w, this.h, 0, 0, this.w, this.h); this.of.classList.add('on'); } finally { r.setRenderTarget(null); r.setViewport(vp); KEEP.forEach((q, i) => put(q, was[i])); } }
}
