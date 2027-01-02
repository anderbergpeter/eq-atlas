// Shared look: one set of uniforms and one chunk of GLSL give every surface the same sun, sky, haze and shadows.
import * as THREE from 'three';
import { noise, waves } from './paint.js';

/** a phone or a tablet: its browser closes the page when it takes more than about a gigabyte, so everything is kept smaller there */
export const LEAN = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** The simplest graphics phones have, by the name of the card. They lose the picture already while the map is laid up on medium, before anything can be measured, and then the browser blocks 3D for a while. */
const POOR = /PowerVR (SGX|Rogue (?!GM9)|B-Series BXE)|Mali-(4\d\d|T[67]\d\d|T8[236]0|G31|G51)|Adreno \(TM\) (3\d\d|405|50[4-8])\b|Vivante|VideoCore|SwiftShader|llvmpipe/i; export const poor = (name) => POOR.test(name || '');
/** is this such a phone? Asked of a picture of one point before anything is loaded, and only on Android, where they are: it goes away again at once */
export const WEAK = LEAN && /Android/.test(navigator.userAgent) && (() => { let n = ''; try { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('webgl', { antialias: false, depth: false, stencil: false }); if (g) { n = g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? g.RENDERER) || ''; g.getExtension('WEBGL_lose_context')?.loseContext(); } } catch {} if (!n) try { n = JSON.parse(localStorage.getItem('norrath-gfx-auto'))?.card || ''; } catch {} return poor(n); })();
/** Cards built into the processor by Intel, and those that do not say what they are: Windows starts a card again that is busy with one and the same thing for two seconds, and then the map is gone.
 *  They, and phones, get the work in small pieces, and the next one only when the last is done. on: set when the card has told its name (main.js).
 *  Firefox never gives the true name but that of a card of the same kind, "or similar": a GTX 980 stands for every newer card of NVIDIA. It may be measured like any other, and still gets its work in small pieces */
export const care = { on: LEAN, hid: (n) => /or similar/i.test(n), slow: (n) => !n || /or similar/i.test(n) && !/GTX 980/.test(n) || /Intel/i.test(n) && !/Arc.{0,8} [AB]\d{3}/.test(n) };
/** Did the phone close the page last time? While the page is open it leaves a mark, and takes it away when it is closed as it should be. A mark still there means that it was shut down:
 *  then everything is kept smaller for a week, one step at a time. LIGHT: 0, 1 or 2 */
export const SHUT = LEAN ? (() => { try { const m = localStorage.getItem('norrath-open'); localStorage.removeItem('norrath-open'); const q = m && JSON.parse(m); return q && Date.now() - q.at < 864e5 ? q : null; } catch { return null; } })() : null;
/** what closed the page before 0.1.89 is mended: nobody need go on in a lighter form for it */
const old = (v) => !v || v.split('.').reduce((a, b) => a * 1000 + +b, 0) < 1089;
export const LIGHT = WEAK ? 2 : LEAN ? (() => { try { localStorage.removeItem('norrath-shut'); /* kept for the About box before 0.1.136 */ const o = JSON.parse(localStorage.getItem('norrath-light') || 'null'); let n = o && !old(o.v) && Date.now() - o.at < 6048e5 ? o.n : 0; if (SHUT && !old(SHUT.v)) { n = Math.min(2, n + 1); localStorage.setItem('norrath-light', JSON.stringify({ n, at: Date.now(), v: SHUT.v })); } return n; } catch { return 0; } })() : 0;
const SH = LEAN ? [1280, 1024, 768][LIGHT] : 2048; // the side of a shadow picture: three of them took fifty megabytes
/** lets go of the memory of arrays nobody needs any more, now and not when the browser gets round to it: a phone closes the page before that */
export function free(...l) { for (const a of l) { const b = a?.buffer ?? a; try { if (!b) continue; if (b.transfer) b.transfer(0); else structuredClone(b, { transfer: [b] }); } catch {} } }
/** a phone's net drops out for a second now and then: whatever is asked for is asked for again, or the named, their loot or a city would be missing until the page is opened anew */
if (typeof window !== 'undefined' && !window.fetch.again) { const F = window.fetch.bind(window), G = async (u, o) => { for (let k = 0; ; k++) { let r, e; try { r = await F(u, o); } catch (x) { e = x; } if (r && r.status < 500 && r.status !== 429 || k > 4 || o?.signal?.aborted || o?.method && o.method !== 'GET') { if (e) throw e; return r; } await new Promise((q) => setTimeout(q, 300 * 2 ** k)); } }; G.again = true; window.fetch = G; }
/** the browser gets a turn: whoever taps now is answered before the next piece of work */
export const turn = () => new Promise((k) => setTimeout(k));
/** waits until the graphics card has done what it was given, without holding the page up meanwhile. Firefox on Windows tells of it only after 1.1 seconds as long as no pictures are being shown, and the start asks over thirty times: half a minute of waiting for nothing. It answers at once when it is told to finish, so until the first picture (settled.live) it is */
export async function settled(gl, quick, most = 2000) { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); if (!s) return; gl.flush(); let told = !FOX || settled.live; while (performance.now() - t < most && !gl.isContextLost() && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED) { if (!told && performance.now() - t > 5) { told = true; gl.finish(); } await (quick ? soon() : turn()); } gl.deleteSync(s); }
/** as turn, but without the four milliseconds a browser adds to a timer that is set again and again */
const soon = (() => { let c = null; const l = []; return () => new Promise((k) => { if (!c) { c = new MessageChannel(); c.port1.onmessage = () => l.shift()?.(); } l.push(k); c.port2.postMessage(0); }); })(); export { soon };
/** the first word with the graphics card takes half a second on a slow computer, and all that time the page would be deaf. So a worker says it first, already while the programs are on their way (index.html), and then the page asks for one thing at a time. The same wishes as three.js has.
 *  On a phone there is no worker: a second context is memory it may not have */
export async function contact(canvas, keep) { const at = { alpha: true, depth: true, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: keep, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }; await window.hello?.();
  let gl = null; for (const how of ['high-performance', 'default']) try { if (gl ||= canvas.getContext('webgl2', { ...at, powerPreference: how })) break; } catch {} if (!gl || gl.isContextLost()) return null; await turn(); for (const e of ['EXT_color_buffer_float', 'WEBGL_clip_cull_distance', 'OES_texture_float_linear', 'EXT_color_buffer_half_float', 'WEBGL_multisampled_render_to_texture', 'EXT_texture_filter_anisotropic', 'KHR_parallel_shader_compile', 'WEBGL_provoking_vertex']) { gl.getExtension(e); await soon(); } return gl; }
/** Firefox first fills the whole room with nothing when it is given only a part of it: there the pile goes up in one go */
export const FOX = typeof navigator !== 'undefined' && /firefox/i.test(navigator.userAgent);
/** a pile of pictures goes up to the graphics card one at a time: all at once they hold the page up for a quarter of a second. three.js makes room for them and does the rest */
export async function lay(r, t) { const gl = r.getContext(), { data: d, width: w, height: h, depth: n } = t.image, own = [gl.texSubImage3D, gl.generateMipmap]; if (!d) return r.initTexture(t); gl.texSubImage3D = gl.generateMipmap = () => {}; try { r.initTexture(t); } finally { delete gl.texSubImage3D; delete gl.generateMipmap; if (gl.texSubImage3D !== own[0]) gl.texSubImage3D = own[0]; if (gl.generateMipmap !== own[1]) gl.generateMipmap = own[1]; }
  const T = gl.TEXTURE_2D_ARRAY, p = r.properties.get(t), size = w * h * 4; const bind = () => { r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(T, p.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); }; const k = FOX ? n : 1; for (let i = 0; i < n; i += k) { bind(); gl.texSubImage3D(T, 0, 0, 0, i, w, h, k, gl.RGBA, gl.UNSIGNED_BYTE, d, i * size); await (care.on ? settled(gl, !WEAK) : soon()); } bind(); gl.generateMipmap(T); }
/** three.js asks about every program the first time it draws with it, and each question waits for the graphics card: asked beforehand, one at a time */
export async function known(r) { for (const p of [...r.info.programs]) { try { p.getUniforms(); p.getAttributes(); } catch {} await soon(); } }
export const U = {
  uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.4, 0.7, 0.3).normalize() }, uSunC: { value: new THREE.Color() }, uSkyC: { value: new THREE.Color() }, uHorC: { value: new THREE.Color() }, uGndC: { value: new THREE.Color() },
  uNoise: { value: null }, uShA: { value: null }, uShB: { value: null }, uShC: { value: null }, uShM: { value: [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()] }, uShR: { value: new THREE.Vector3() }, uShOn: { value: 1 },
  uHaze: { value: 1 }, uCloud: { value: 0.41 }, uIndoor: { value: 0 }, uClip: { value: 1e6 }, uLamp: { value: new THREE.Vector3() }, uLampR: { value: 600 }, uNight: { value: 0 }, uPx: { value: 1000 }, uClear: { value: 0 }, uUltra: { value: 0 }, uBare: { value: 0 }, uShowV: { value: 0 }, uSight: { value: 0 }, uWet: { value: 0 }, uFoot: { value: 0 }, uDep: { value: null }, uDepR: { value: new THREE.Vector4(0, 0, 1, 1) }, uAir: { value: new THREE.Vector4(0, 0, 0, 0) }, uAirR: { value: 1200 }, uBeyK: { value: 0 }, uBeyX: { value: 0 }, uBeyT: { value: new THREE.Vector3() }, uBey: { value: new THREE.Vector4() }, uBeyM: { value: new THREE.Matrix4() },
};
export const CLOUD_Y = 6800;

export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow; precision highp sampler3D;
/* what lies past the middle of a way whose ends lie apart is another part of the world, drawn by itself: beyond.js */ uniform float uBeyK; uniform float uBeyX; uniform vec3 uBeyT; uniform vec4 uBey; uniform mat4 uBeyM; bool beyond(vec3 w){ vec2 p=uBeyX>.5?w.zx:w.xz; return uBeyK>1.5?p.y<uBey.w-.4/* the two lie over each other by a hair, or dots of sky show between them */:uBeyK>.5&&(p.y>uBey.w||p.y>uBey.z&&(p.x<uBey.x||p.x>uBey.y)); }
uniform vec3 uCam, uSun, uSunC, uSkyC, uHorC, uGndC, uShR, uLamp; uniform float uTime, uHaze, uCloud, uIndoor, uClip, uLampR, uNight, uShOn, uPx, uClear, uUltra, uBare, uShowV, uWet, uFoot, uSight;
uniform sampler2D uNoise; uniform sampler2DShadow uShA, uShB, uShC; uniform mat4 uShM[3];
uniform sampler2D uDep; uniform vec4 uDepR; uniform vec4 uAir; uniform float uAirR; // the colour of the air in the original look, and how much of it: oldsky.js
// a valley that lies lower than the sea, but that no sea reaches
bool dry(vec2 p){ vec2 q=(p-uDepR.xy)/uDepR.zw; return q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&texture2D(uDep,q).r*255.<1.5; }
float sat(float x){ return clamp(x,0.,1.); }
// the surface of the water seen from below: bright, wrinkled, and dark where it is looked at aslant
vec3 under(vec3 wp){ vec2 p=wp.xz; float a=texture2D(uNoise,p/61.+uTime*.009).r+texture2D(uNoise,p.yx/27.-uTime*.013).g, b=texture2D(uNoise,p/23.-uTime*.017).g+texture2D(uNoise,p.yx/11.+uTime*.021).r, c=.55*sat(1.-abs(a-1.)*3.2)+.6*sat(1.-abs(b-1.)*3.6); float up=abs(normalize(wp-uCam).y); return (vec3(.05,.19,.18)+vec3(.45,.75,.62)*max(c,0.)*max(c,0.)*.55)*mix(.25,1.,smoothstep(.25,.85,up))*dot(uSkyC,vec3(1.1))*mix(.3,1.,sat(uWet*2.5-1.5)); }
vec3 toLin(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 skyCol(vec3 d){
  float h=max(d.y,0.); float s=max(dot(d,uSun),0.);
  vec3 c=mix(uHorC,uSkyC,1.-exp(-h*4.2)); c=mix(c,uSkyC*.62,sat(h*h*.9));
  float low=1.-sat(uSun.y*2.4);
  c+=uSunC*(pow(s,6.)*.035*(.4+low)+pow(s,48.)*.10+pow(s,420.)*.35);
  c+=uSunC*vec3(1.,.55,.25)*low*pow(s,3.)*exp(-h*7.)*.16;
  return mix(c,uAir.rgb,uAir.w);
}
// optical depth through an atmosphere that thins with height, so the view from above stays clear
vec3 aerial(vec3 c, vec3 wp){
  if(uIndoor>.5&&uWet<.01) return c;
  if(uWet>.01){ float q=distance(wp,uCam); vec3 A=exp(-q*vec3(.050,.021,.023)*(uWet>1.5?.24:1.)); vec3 f=mix(vec3(.006,.030,.030),vec3(.030,.120,.115),sat(uWet*2.-1.))*(.35+dot(uSkyC,vec3(.9))); return c*A+f*(1.-A); }
  vec3 v=wp-uCam; float d=length(v); const float H=5200.; float a=exp(-max(uCam.y,0.)/H), b=exp(-max(wp.y,0.)/H); float m=(min(uCam.y,0.)-min(wp.y,0.))/H; /* below the sea's level, as in Dagnor's Cauldron, the air is as thick as at it */ float dy=(wp.y-uCam.y)/H;
  float k=abs(dy)>.001 ? (a-b-m)/dy : a; float od=d*abs(k)*2.05e-5*uHaze;
  vec3 dir=v/d; float dn=sat(-dir.y); vec3 sc=mix(skyCol(normalize(vec3(dir.x,max(dir.y,.02),dir.z))),uSkyC*.27+uHorC*.03,smoothstep(.03,.55,dn));
  vec3 T=exp(-od*vec3(.75,1.,1.42)); c=c*T+sc*(1.-T);
  if(uSight>0.) /* on foot: a haze closes the view where nothing more is loaded. The clouds stay above it */ c=mix(c,skyCol(normalize(vec3(dir.x,max(dir.y,0.),dir.z))),smoothstep(.45,.95,length(v.xz)/uSight)*(1.-smoothstep(5600.,6400.,wp.y)));
  if(uAir.w>0.) c=mix(c,uAir.rgb,uAir.w*(1.-exp(-d*d/(uAirR*uAirR))));
  return c;
}
float cloudN(vec2 p){ vec2 w=vec2(uTime*14.,uTime*5.); p+=w; const mat2 A=mat2(.799,.602,-.602,.799),B=mat2(.36,.933,-.933,.36); vec2 q=(texture2D(uNoise,A*p/31000.+.2).ab-.5)*7000.; return texture2D(uNoise,(p+q)/83000.).r*.60+texture2D(uNoise,A*(p+q*.6)/21000.+.37).g*.25+texture2D(uNoise,B*(p+w*.3)/5600.+.71).b*.15; }
float cloudAt(vec2 p){ return smoothstep(1.-uCloud,1.-uCloud+.13,cloudN(p)); }
float cloudShade(vec3 wp){ if(uBare>.5) return .7; /* no shadows there: a softer sun instead */ vec2 p=wp.xz+uSun.xz/max(uSun.y,.15)*(${CLOUD_Y.toFixed(1)}-wp.y); return 1.-.62*cloudAt(p)*sat(uCloud*3.); }
#ifdef FRAG
float shTap(int i, vec3 q){ return i==0?texture(uShA,q):i==1?texture(uShB,q):texture(uShC,q); }
float shadowAt(vec3 wp, vec3 n){
  if(uIndoor>.5||uShOn<.5) return 1.;
  for(int i=0;i<3;i++){ float r=i==0?uShR.x:i==1?uShR.y:uShR.z; vec3 p=wp+n*r*.0022+uSun*r*.0016; vec4 q=uShM[i]*vec4(p,1.); vec3 e=abs(q.xyz-.5); if(max(e.x,e.y)<.485&&e.z<.5){ float o=1./${SH}.; float a=hash12(gl_FragCoord.xy)*6.283; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); float s=0.;
    if(uUltra>.5){ for(int k=0;k<14;k++){ float t=sqrt((float(k)+.5)/14.)*(i==0?2.6:1.9),g=float(k)*2.39996; s+=shTap(i,q.xyz+vec3(R*vec2(cos(g),sin(g))*t*o,0.)); } s/=14.; } else {
    s+=shTap(i,q.xyz+vec3(R*vec2(.0,.6)*o,0.)); s+=shTap(i,q.xyz+vec3(R*vec2(1.2,-.5)*o,0.)); s+=shTap(i,q.xyz+vec3(R*vec2(-1.1,-.9)*o,0.)); s+=shTap(i,q.xyz+vec3(R*vec2(.3,-1.7)*o,0.)); s+=shTap(i,q.xyz+vec3(R*vec2(-1.6,.9)*o,0.)); s*=.2; }
    float f=i==2?smoothstep(.40,.485,max(e.x,e.y)):0.; return mix(s,1.,f); } }
  return 1.;
}
// relief from a height that is only known per pixel
vec3 bump(vec3 p, vec3 n, float h, float k){ vec3 a=dFdx(p),b=dFdy(p); vec3 r=cross(b,n),s=cross(n,a); float D=dot(a,r); vec3 g=sign(D)*(dFdx(h)*r+dFdy(h)*s); vec3 o=abs(D)*n-g*k; float l=dot(o,o); return l>0.&&l<1e30?o*inversesqrt(l):n; }
#endif
vec3 ambient(vec3 n, float ao){ vec3 s=mix(uSkyC,vec3(dot(uSkyC,vec3(.3,.5,.2))),.62)*1.12+uHorC*.24; vec3 g=uGndC*1.25+uSunC*vec3(.030,.028,.020)*max(uSun.y,0.); return mix(g,s,n.y*.5+.5)*ao*mix(1.42,1.30,uUltra); }
vec3 lamp(vec3 wp, vec3 n){ vec3 v=uLamp-wp; float d=length(v); float a=1./(1.+d*d/(uLampR*uLampR*.16)); return vec3(1.,.83,.62)*a*(.35+.65*sat(dot(n,v/d))); }
vec3 lit(vec3 alb, vec3 n, vec3 wp, float ao, float sh){
  if(uIndoor>.5) return alb*(vec3(.30,.32,.38)*(.55+.45*n.y)*ao*2.0+lamp(wp,n)*2.5);
  return alb*(uSunC*sat(dot(n,uSun))*sh+ambient(n,ao));
}
vec3 leafLit(vec3 alb, vec3 n, vec3 wp, float ao, float sh, vec3 v){
  if(uIndoor>.5) return alb*(vec3(.42,.44,.46)*ao+lamp(wp,n)*1.8);
  float w=sat(dot(n,uSun)*.62+.38); float back=pow(sat(dot(v,-uSun)*.5+.5),4.); vec3 tr=alb*vec3(1.25,1.2,.5)*back*.5;
  return (alb*w*w*1.02+tr*.8)*uSunC*sh+alb*ambient(n,ao);
}
`;

/** Every surface is drawn by a program of its own, and a graphics card needs from a tenth of a second up to two seconds to build one. Built when
 * the first thing with that surface came into view, it held everything up: a tap was answered seconds later. So each is asked for ahead of time,
 * all at once and beside the rest, and whoever is about to draw waits for them behind the loading bar */
let made = [], asked = null;
export async function warm(r, more) { if (more) { made ||= []; more(); } if (!made) return; asked ||= new THREE.Scene(); const s = new THREE.Scene(); const l = made; made = more ? null : []; for (const m of l) { const q = new THREE.Mesh(new THREE.BufferGeometry(), m); q.frustumCulled = false; s.add(q); } if (!s.children.length) return; asked.children.push(...s.children); /* kept: a program nobody uses is thrown away */ warm.rt ||= new THREE.WebGLRenderTarget(4, 4); const make = (s) => { const old = r.getRenderTarget(); r.setRenderTarget(warm.rt); const done = r.compileAsync(s, new THREE.Camera()); r.setRenderTarget(old); return Promise.race([done, new Promise((k) => setTimeout(k, 12000))]); }; if (!WEAK) return make(s); for (const q of [...s.children]) { /* one program at a time */ const one = new THREE.Scene(); one.children.push(q); await make(one); if (r.getContext().isContextLost()) return; } }
/** the same for what is asked for when the world is already there. Firefox shows no new picture while a program is being built: there one at a time, and only while nobody moves the map */
let hand = 0, line_ = Promise.resolve(); if (FOX) for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove']) addEventListener(e, (x) => { if (e !== 'pointermove' || x.buttons) hand = performance.now(); }, { passive: true, capture: true });
export function later(r, more) { if (!FOX) return warm(r, more); const had = made; made = []; more(); const l = made; made = had; return line_ = line_.then(async () => { for (const m of l) { const t = performance.now(); do await new Promise((k) => setTimeout(k, 60)); while (performance.now() - hand < 500 && performance.now() - t < 8000); if (r.getContext().isContextLost()) return; await warm(r, () => made.push(m)); await settled(r.getContext(), false, 4000); /* it says that it is done long before it is */ } }); }
/** from now on only what is named by warm(r, more) */
warm.done = () => { made = null; };
/** part: what it draws belongs to the land, and is left out where that is another part of the world just now. Shadows are told by where they lie in their picture; a phone draws them whole, it would pay for it in every picture */
const parts = (o, test) => { const s = o.fragmentShader, t = s.replace(/void main\(\)\s*\{/, (m) => m + ` if(uBeyK>.5&&beyond(${test})) discard; `); if (s === t) throw new Error('no main to leave parts out of'); return t; };
export const mat = ({ part, ...o }) => { if (part) o = { ...o, fragmentShader: parts(o, 'vW') }; const m = new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: COMMON + o.vertexShader, fragmentShader: '#define FRAG\n' + COMMON + o.fragmentShader }); m.toneMapped = false; if (made) made.push(m); return m; };
export const depthMat = ({ part, ...o }) => { o = { ...o, fragmentShader: o.fragmentShader || 'void main(){ gl_FragColor=vec4(1.); }' }; if (part && !LEAN) o.fragmentShader = parts(o, `(uBeyM*vec4(gl_FragCoord.xy/${SH}.*2.-1.,gl_FragCoord.z*2.-1.,1.)).xyz`); return mat(o); };

// ---------- tiling noise + water normals ----------
export function makeNoise(size = 512, d = noise(size)) { // tiling gradient noise, four independent channels: worked out in paint.js
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function makeWaves(size = 256, d = waves(size)) {
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// ---------- sun and sky for a time of day (hours) ----------
export function setTime(h) {
  const a = (h - 6) / 12 * Math.PI, el = Math.sin(a), az = Math.cos(a), S = THREE.MathUtils.smoothstep; const night = el < -0.10; const s = U.uSun.value; if (!night) s.set(az * 0.9, Math.max(el * 0.95, 0.045), 0.42).normalize(); else s.set(-0.45, 0.72, 0.35).normalize();
  const mix = (c, x, y, t) => c.setRGB(...x.map((v, i) => v + (y[i] - v) * t)); const gold = 1 - S(el, 0.04, 0.42), dusk = 1 - S(el, -0.10, 0.10);
  if (night) { const k = S(-el, 0.10, 0.2); U.uSunC.value.setRGB(0.30, 0.40, 0.62).multiplyScalar(k); U.uSkyC.value.setRGB(0.020, 0.036, 0.085); U.uHorC.value.setRGB(0.052, 0.078, 0.140); U.uGndC.value.setRGB(0.014, 0.017, 0.026); U.uNight.value = 1; return; }
  mix(U.uSunC.value, [4.3, 3.95, 3.35], [4.6, 1.95, 0.62], gold); U.uSunC.value.multiplyScalar(1 - 0.94 * S(dusk, 0.25, 1)); mix(U.uSkyC.value, [0.17, 0.39, 0.92], [0.17, 0.25, 0.52], gold); U.uSkyC.value.lerp(new THREE.Color(0.035, 0.055, 0.125), S(dusk, 0.2, 1)); mix(U.uHorC.value, [0.58, 0.84, 1.20], [1.15, 0.70, 0.44], gold * 0.85); U.uHorC.value.lerp(new THREE.Color(0.22, 0.13, 0.15), S(dusk, 0.2, 1)); mix(U.uGndC.value, [0.13, 0.125, 0.10], [0.10, 0.075, 0.065], gold); U.uGndC.value.multiplyScalar(1 - 0.75 * dusk);
  U.uNight.value = S(dusk, 0.55, 1);
}

// ---------- cascaded shadows ----------
export class Shadows {
  constructor(renderer) { this.r = renderer; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true; this.cams = [0, 1, 2].map(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); this.rts = [0, 1, 2].map(() => { const rt = new THREE.WebGLRenderTarget(SH, SH, { format: THREE.RedFormat, depthBuffer: true, generateMipmaps: false }); const d = new THREE.DepthTexture(SH, SH, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; rt.depthTexture = d; return rt; }); U.uShA.value = this.rts[0].depthTexture; U.uShB.value = this.rts[1].depthTexture; U.uShC.value = this.rts[2].depthTexture; this.frame = 0; }
  /** easy: on the low settings one cascade a frame at most, the near one every other frame; at once if the view has jumped */
  update(focus, dist, onCascade, easy) {
    const sun = U.uSun.value; const base = THREE.MathUtils.clamp(dist * 0.85, 110, 9000); const R = [base, base * 3.6, base * 13]; this.frame++; const old = this.r.getRenderTarget(); const b = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    for (let i = 0; i < 3; i++) { const c = this.cams[i], r = R[i], w = c.last; if (this.ready && w && easy) { const f = this.frame & 7, turn = f & 1 ? (f === 3 ? 2 : f === 7 ? -1 : 1) : 0; if (turn !== i && w.r / r < 1.35 && r / w.r < 1.35 && w.p.distanceTo(focus) < r * .3) continue; } else if (i > 0 && this.ready && (this.frame + i) % (i === 1 ? 2 : 4) !== 0) continue; c.last = { r, p: focus.clone() }; const D = r * 2.2 + 5000; c.left = c.bottom = -r; c.right = c.top = r; c.near = 0; c.far = D * 2; c.position.copy(focus).addScaledVector(sun, D); c.up.set(0, 0, -1); c.lookAt(focus); c.updateMatrixWorld(); const t = r * 2 / SH; const p = c.position.clone().applyMatrix4(new THREE.Matrix4().extractRotation(c.matrixWorldInverse)); const dx = p.x - Math.round(p.x / t) * t, dy = p.y - Math.round(p.y / t) * t; const e = c.matrixWorld.elements; c.position.x -= e[0] * dx + e[4] * dy; c.position.y -= e[1] * dx + e[5] * dy; c.position.z -= e[2] * dx + e[6] * dy; c.updateMatrixWorld(); c.updateProjectionMatrix();
      U.uShM.value[i].copy(b).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); U.uShR.value.setComponent(i, r); U.uBeyM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).invert(); onCascade?.(i, r, focus); this.r.setRenderTarget(this.rts[i]); this.r.clear(); this.r.render(this.scene, c); this.more?.(c, i, r, focus, onCascade); }
    this.ready = true; this.r.setRenderTarget(old);
  }
}

// ---------- HDR frame: MSAA target, bloom, filmic grade ----------
export class Post {
  constructor(renderer) { this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const V = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }'; const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.down = M('varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(24.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.1,3.2,l);} return c; } void main(){ vec3 c=s(vec2(0.))*.25; c+=(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.125; c+=(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625; gl_FragColor=vec4(c,1.); }', { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.up = M('varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?1.:-1.,i%2==0?1.:-1.); c+=texture2D(t,vUv+o*px).rgb*2.; } c+=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb); gl_FragColor=vec4(c/16.,1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } }); this.up.blending = THREE.AdditiveBlending; this.up.transparent = true;
    this.fin = M(`varying vec2 vUv; uniform sampler2D t,b; uniform float ex,fade,ul; uniform vec2 px;
      vec3 agx(vec3 v){ const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); v=A*v; v=clamp(log2(max(v,1e-6)),-12.47393,4.026069); v=(v+12.47393)/16.5; vec3 x2=v*v,x4=x2*x2; return 15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232; }
      vec3 agxE(vec3 v){ const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return B*v; }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; vec3 n=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*.25; c=max(c+clamp(min(c,vec3(4.))-min(n,vec3(4.)),-.25,.25)*mix(.14,.30,ul),0.); c+=texture2D(b,vUv).rgb*mix(.055,.075,ul); c*=ex; c=agx(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(mix(1.22,1.34,ul))); c=mix(vec3(mix(l,pow(max(l,0.),1.34),ul)),c,mix(1.36,1.16,ul)); c*=mix(vec3(1.),mix(vec3(.96,.99,1.05),vec3(1.05,1.02,.97),smoothstep(.15,.75,l))*1.06,ul); c=agxE(c); vec2 q=vUv-.5; c*=1.-dot(q,q)*.32; c+=(h(gl_FragCoord.xy)-.5)/255.; gl_FragColor=vec4(clamp(c,0.,1.)*fade,1.); }`, { t: { value: null }, b: { value: null }, ex: { value: 1.12 }, fade: { value: 1 }, ul: { value: 0 }, px: { value: new THREE.Vector2() } }); }
  resize(w, h, samples, depth) { this.rt?.depthTexture?.dispose(); this.rt?.dispose(); this.bl?.forEach((b) => b.dispose()); this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); if (depth) { const d = this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; } this.bl = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < 5; i++) { this.bl.push(new THREE.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { type: THREE.HalfFloatType, depthBuffer: false })); a >>= 1; b >>= 1; } this.w = w; this.h = h; }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  finish(from) { const pic = from || this.rt.texture; const ac = this.r.autoClear; this.r.autoClear = false; let src = pic, w = this.w, h = this.h; this.bl.forEach((b, i) => { this.down.uniforms.t.value = src; this.down.uniforms.px.value.set(1 / w, 1 / h); this.down.uniforms.first.value = i ? 0 : 1; this.pass(this.down, b); src = b.texture; w = b.width; h = b.height; }); for (let i = this.bl.length - 1; i > 0; i--) { this.up.uniforms.t.value = this.bl[i].texture; this.up.uniforms.px.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); this.pass(this.up, this.bl[i - 1]); } this.fin.uniforms.t.value = pic; this.fin.uniforms.ul.value = from ? 1 : 0; this.fin.uniforms.b.value = this.bl[0].texture; this.fin.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.fin, null); this.r.autoClear = ac; }
}
