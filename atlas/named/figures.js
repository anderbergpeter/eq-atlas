// The named: loads the sculpted bodies, dresses them after named.json, and lets only those that are near and in
// view move. It takes U, mat and depthMat from the atlas (js/gfx.js) so that they share its sun, sky, haze and shadows.
//   const N = new Named({ U, mat, depthMat }, './named/');  await N.load();
//   const f = await N.spawn(entry, position, yaw);  scene.add(N.group);  shadowScene.add(N.shade);
//   every frame: N.update(camera, seconds, dt, screenHeight)
import * as THREE from 'three';
import { idle } from './idle.js';

const KIND = { skin: 0, bone: 1, cloth: 2, leather: 3, metal: 4, hair: 5, scale: 6, belly: 7, wing: 8, horn: 9, glow: 10, energy: 11, lava: 12, wet: 13, mail: 14 };
const ROUGH = [.62, .7, .95, .6, .34, .7, .56, .55, .78, .38, 1, .5, .55, .22, .4], MAXB = 42, MAXS = 14;
/** how tall on the screen, in pixels, a figure must be to get the full mesh, the middle one, the plain one, and to move */
export const LEVELS = { full: 230, mid: 70, far: 7, move: 48, reach: 900 };

// ---------- one small tiling picture with all fine relief: scales, which scale, wrinkles, weave ----------
let detail; function detailTex() {
  if (detail) return detail; const S = 512, C = 26, d = new Uint8Array(S * S * 4); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; const px = [], py = [], id = []; for (let i = 0; i < C * C; i++) { px.push(.5 + (R() - .5) * .72); py.push(.5 + (R() - .5) * .72); id.push(R()); }
  const wr = new Float32Array(S * S); for (let o = 0; o < 5; o++) { const n = 6 << o, g = []; for (let i = 0; i < n * n; i++) g.push(R()); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, X = u | 0, Y = v | 0, f = (t) => t * t * (3 - 2 * t), a = f(u - X), b = f(v - Y), q = (i, j) => g[(X + i) % n + (Y + j) % n * n]; const h = (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; wr[x + y * S] += (1 - Math.abs(h * 2 - 1)) * Math.pow(.56, o); } }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * C, v = y / S * C, X = u | 0, Y = v | 0; let a = 9, b = 9, k = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = (X + i + C) % C + (Y + j + C) % C * C, e = Math.hypot(X + i + px[c] - u, Y + j + py[c] - v); if (e < a) { b = a; a = e; k = c; } else if (e < b) b = e; } const e = Math.min(1, (b - a) * 2.6), i = (x + y * S) * 4; d[i] = 255 * Math.min(1, Math.sqrt(e) * .78 + .22 * (1 - a)); d[i + 1] = 255 * id[k]; d[i + 2] = Math.min(255, wr[x + y * S] * 120); const wx = Math.sin(x / S * 6.2832 * 64), wy = Math.sin(y / S * 6.2832 * 64); d[i + 3] = 127 + 60 * ((x >> 2 ^ y >> 2) & 1 ? wx * wx : wy * wy) + 50 * R(); }
  detail = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); detail.wrapS = detail.wrapT = THREE.RepeatWrapping; detail.magFilter = THREE.LinearFilter; detail.minFilter = THREE.LinearMipmapLinearFilter; detail.generateMipmaps = true; detail.anisotropy = 4; detail.needsUpdate = true; return detail;
}

const VS = /* glsl */`
attribute vec4 aP,aC,aB,aW; attribute vec3 aN; attribute vec2 aU; uniform vec4 uB[${MAXB * 3}]; uniform float uQ;
varying vec3 vP,vR,vN,vW,vC; varying vec2 vU; varying float vA; flat varying float vS;
void main(){ vec3 p=aP.xyz*uQ; vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.); for(int i=0;i<4;i++){ int k=int(aB[i]+.5)*3; float w=aW[i]; a+=uB[k]*w; b+=uB[k+1]*w; c+=uB[k+2]*w; }
  vec4 q=vec4(p,1.); vec4 w=modelMatrix*vec4(dot(a,q),dot(b,q),dot(c,q),1.); vN=normalize(mat3(modelMatrix)*vec3(dot(a.xyz,aN),dot(b.xyz,aN),dot(c.xyz,aN))); vP=p; vR=aN; vW=w.xyz; vC=aC.rgb*2.; vA=aC.a; vU=aU; vS=floor(aP.w*32767.+.5); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = /* glsl */`
uniform sampler2D uD; uniform vec4 uPal[${MAXS}],uFin[${MAXS}],uStn[${MAXS}]; uniform vec3 uTone; uniform float uGhost,uSelf,uGain;
varying vec3 vP,vR,vN,vW,vC; varying vec2 vU; varying float vA; flat varying float vS;
vec3 wt; vec4 tri(sampler2D t,float s){ vec3 p=vP*s; return texture2D(t,p.zy)*wt.x+texture2D(t,p.xz)*wt.y+texture2D(t,p.xy)*wt.z; }
float ggx(vec3 n,vec3 v,vec3 l,float r){ vec3 h=normalize(v+l); float a=r*r,d=sat(dot(n,h)); d=d*d*(a*a-1.)+1.; return a*a/(3.1416*d*d)*.25/max(.12,sat(dot(l,h))); }
void main(){
  int s=int(vS+.5); vec4 pal=uPal[s],fin=uFin[s],stn=uStn[s]; int k=int(fin.x+.5); float rough=fin.y,g=fin.z,metal=k==4||k==14?(uIndoor>.5?.45:1.):0.; /* a room has little to mirror: there metal shows its own colour too, or it would be black */ vec3 alb=pal.rgb*vC,N=normalize(vN),V=normalize(uCam-vW),em=vec3(0.); float alpha=1.,ao=vA; if((k==8||k==2||fin.w>.5)&&dot(N,V)<0.) N=-N;
  wt=pow(abs(vR),vec3(4.)); wt/=wt.x+wt.y+wt.z; vec4 a=tri(uNoise,.23*g),b=tri(uNoise,1.7*g); float m=a.r*.6+b.g*.4,h=0.,hk=0.,thin=0.;
  if(k==0||k==13){ vec4 d=tri(uD,1.3*g); h=d.b*.5+d.r*.10; hk=.026/g; alb*=.72+.55*m; alb=mix(alb,alb*vec3(1.25,.72,.62),sat(b.b*1.6-.55)*.45); alb*=.75+.3*d.b; }
  else if(k==1){ vec4 d=tri(uD,.9*g); h=b.r*.6+d.b*.5; hk=.022/g; alb*=.70+.55*m; alb*=.82+.25*d.b; }
  else if(k==2){ vec4 d=tri(uD,2.2*g); float w=tri(uD,.35*g).b; h=d.a*.35+w*.9; hk=.026/g; alb*=(.62+.5*m)*(.7+.55*d.a); }
  else if(k==3){ vec4 d=tri(uD,1.6*g); h=d.r*.35+d.b*.4; hk=.022/g; alb*=.60+.7*m; alb=mix(alb,alb*1.7+.02,sat(b.r*1.5-.62)*.5); rough+=.2*(b.g-.5); }
  else if(k==4){ vec4 d=tri(uD,.8*g); h=d.b*.35+b.g*.4; hk=.012/g; rough=sat(rough+.35*(b.r-.5)+.15*(d.b-.5)); alb*=.72+.45*m; }
  else if(k==14){ vec2 q=(wt.x>.5?vP.zy:wt.y>.5?vP.xz:vP.xy)*15.*g; q.x+=.5*mod(floor(q.y*2.),2.); vec2 r=fract(q*vec2(1.,2.))-.5; float o=abs(length(r)-.32); h=1.-smoothstep(.0,.16,o); hk=.010/g; float fa=sat(1.6-fwidth(q.x)*2.2); h=mix(.55,h,fa); alb*=.40+.85*h; ao*=.72+.28*h; }
  else if(k==5){ float w=tri(uNoise,.6*g).r*.35; vec2 q=vec2(vU.x*9.+w*2.,vU.y*.35); float st=texture2D(uNoise,q*vec2(.35,.05)*g).g*.6+texture2D(uNoise,q*vec2(1.1,.09)*g).r*.4; h=st; hk=.10/g; alb*=.45+1.05*st; rough=.6; }
  else if(k==6){ vec4 d=tri(uD,.42*g),e=tri(uD,1.1*g); h=d.r+e.r*.22; hk=.030/g; float c=smoothstep(.12,.70,d.r); alb*=(.34+.72*c)*(.70+.36*d.g+.3*m); alb=mix(alb,alb*1.5,sat(a.g*1.5-.6)*.5); ao*=.55+.45*c; rough+=.45*(1.-c)-.08*d.g;
    if(pal.a>0.) alb=mix(alb,vec3(.42,.68,.74)*(.55+.6*d.g+.25*m)*(.35+.65*vC),pal.a*smoothstep(.52,1.,d.r)); // frost: pale scales with coloured edges
    if(stn.a>0.) alb=mix(alb,stn.rgb*(.45+.9*m)*(.4+.75*c),stn.a*smoothstep(fin.w,fin.w+3.5,vU.x+2.*a.r)); // a neck of another colour
    else if(stn.a<0.) alb=mix(alb,stn.rgb*(.45+.9*m)*(.45+.65*c),-stn.a*smoothstep(fin.w+3.,fin.w+7.,vU.x)*smoothstep(.36,.10,vU.y+.40*(b.r-.5))*smoothstep(.42,.60,a.g*.55+b.g*.45+.10*sin(vU.x*5.))); // raw flesh along the back of the neck
    // the slot after the scales is the belly: broad plates across, where v (0 back, 1 belly) is high
    float be=smoothstep(.66,.73,vU.y+.07*(d.r-.5)+.05*(b.r-.5)); if(be>.001){ vec4 bp=uPal[s+1],bf=uFin[s+1]; float u=vU.x*bf.z,fr=fract(u),w=fwidth(u),bd=smoothstep(0.,.20,fr)*(1.-.80*smoothstep(.78,1.,fr)); bd=mix(bd,.6,sat(w*1.6-.4)); vec4 q=tri(uD,.5*g); vec3 ba=bp.rgb*(.30+.80*bd)*(.55+.75*m)*(.66+.55*q.b)*(.35+.65*vC)*mix(.72,1.,smoothstep(.70,.95,vU.y)); if(bp.a>0.) ba=mix(ba,vec3(.48,.74,.79)*(.7+.4*m)*(.35+.65*vC),bp.a*smoothstep(.55,1.15,bd)); alb=mix(alb,ba,be); h=mix(h,bd*1.3+q.b*.15,be); hk=mix(hk,.05/bf.z,be); rough=mix(rough,.5,be); ao=mix(ao,vA*(.65+.35*bd),be); } }
  else if(k==7){ float u=vU.x*g,f=fract(u),w=fwidth(u),bd=smoothstep(0.,.16,f)*(1.-.75*smoothstep(.80,1.,f)); bd=mix(bd,.62,sat(w*1.6-.4)); vec4 d=tri(uD,1.2); h=bd*1.2+d.b*.18; hk=.10/g; alb*=(.34+.80*bd)*(.75+.4*m)*(.86+.2*d.b); ao*=.6+.4*bd; }
  else if(k==8){ if(fin.w>0.&&a.b*.5+b.r*.35+.15*b.g>1.-fin.w) discard; float w=tri(uNoise,.11*g).g; vec2 q=vec2(vU.x*3.+w*1.6,vU.y*.5+w*.8); float ve=1.-abs(texture2D(uNoise,q*.16).r*2.-1.),v2=1.-abs(texture2D(uNoise,q*.45+.3).g*2.-1.); ve=pow(sat(ve),9.)+.6*pow(sat(v2),10.); vec4 d=tri(uD,.55*g); h=ve*.8+d.b*.4; hk=.035/g; alb*=(.62+.62*m)*(1.-.42*sat(ve))*(.8+.3*d.b); alb=mix(alb,stn.rgb*(.6+.6*m),stn.a*smoothstep(.50,.62,a.b*.55+b.r*.2+.25*w)); alb*=1.+.7*pal.a; thin=1.; }
  else if(k==9){ float w=b.r*.5; float r=.5+.5*sin((vU.x*9.+w)*g*3.1416); h=r*.6+b.g*.4; hk=.05/g; alb*=(.62+.45*m)*(.70+.36*r); alb=mix(alb,stn.rgb,stn.a*sat(vU.y)); }
  else if(k==10){ em=pal.rgb*vC*3.2; }
  else if(k==11){ vec3 p=vP*g; float t=uTime*.05; float r1=1.-abs(tri(uNoise,.10*g).r*2.-1.+.35*(texture2D(uNoise,vP.zy*.06*g+t).g-.5)),r2=1.-abs(tri(uNoise,.27*g).g*2.-1.+.5*(texture2D(uNoise,vP.xy*.13*g-t*1.6).r-.5)),r3=1.-abs(tri(uNoise,.62*g).b*2.-1.); float l=pow(sat(r1),26.)*1.5+pow(sat(r2),20.)*.95+pow(sat(r3),14.)*.30; float fr=pow(1.-sat(dot(N,V)),2.5); em=(pal.rgb*(.16+.55*fr)+mix(pal.rgb,vec3(1.),.55*sat(l))*l*(fin.w>.5?1.1:2.0))*vC; alb*=.10; alpha=fin.w>.5?sat(.05+l*.85+fr*.2):sat(.74+l*.9+fr*.5); rough=.3; }
  else if(k==12){ vec4 d=tri(uD,.22*g); float c=smoothstep(.10,.62,d.r+.35*(b.r-.5)),bu=sat(vU.y); vec3 hot=mix(vec3(1.,.13,.02),vec3(1.,.48,.07),sat(b.r*1.3-.1)); vec4 e=tri(uD,1.1*g); h=mix(e.b*.5,c*1.1,bu); hk=.05/g; float ti=pow(1.-abs(tri(uNoise,.12*g).g*2.-1.),9.); alb*=(.45+.85*m)*(.55+.65*e.b)*(1.-.88*smoothstep(.25,.60,ti)); alb=mix(alb,vec3(.018,.012,.010),bu*c*(1.-stn.a)); if(stn.a>0.) hot=mix(hot,stn.rgb*(.7+.6*b.r),stn.a); /* a stain on lava: cracks of that colour in a crust that keeps its own */ em=hot*bu*(1.-c)*(.75+.25*sin(uTime*1.3+a.r*9.))*1.6; ao=mix(ao,1.,bu*.5*(1.-c)); }
  if(k!=6&&k!=8&&k!=9&&k!=10&&k!=11&&k!=12&&stn.a>0.){ float st=smoothstep(.60-.22*stn.a,.74,a.b*.55+b.a*.35+(1.-ao)*.35); alb=mix(alb,stn.rgb*(.5+.8*m),st*sat(stn.a*1.3)); rough=mix(rough,.8,st*.6); }
  alb=mix(vec3(dot(alb,vec3(.3,.55,.15))),alb,.82); vec3 dp=fwidth(vP); float px=length(dp)*g; hk*=1.-smoothstep(.05,.42,px*(k==6||k==8||k==7?4.5:k==12?3.:12.)); if(hk>0.) N=bump(vW,N,h,hk*uGain*uSelf);
  float sh=shadowAt(vW,normalize(vN)); vec3 L=uSun,lc=uSunC*sh; vec3 col; float nv=sat(dot(N,V)); vec3 F0=mix(vec3(.04),alb,metal),F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-rough*.75);
  if(uIndoor>.5){ vec3 l=uLamp-vW; float d=length(l); L=l/d; lc=vec3(1.,.83,.62)*2.6/(1.+d*d/(uLampR*uLampR*.16)); }
  float nl=dot(N,L),wr=k==0||k==12||k==13?sat((nl+.28)/1.28):sat(nl); vec3 am=uIndoor>.5?vec3(.30,.32,.38)*(.55+.45*N.y)*ao*2.:ambient(N,ao);
  col=alb*(1.-metal)*(lc*wr+am); if(k==0||k==13) col+=alb*vec3(.55,.12,.06)*lc*sat(.45-abs(nl))*.55; if(thin>.5){ float bk=sat(-dot(N,L)); col+=alb*vec3(1.35,.95,.7)*lc*bk*.62; }
  vec3 R=reflect(-V,N); vec3 env=uIndoor>.5?am*.8:mix(uGndC*1.3,skyCol(vec3(R.x,max(R.y,.02),R.z)),smoothstep(-.25,.25,R.y))*mix(1.,.55,rough); float spo=sat(1.35-rough); col+=F*lc*sat(nl)*ggx(N,V,L,max(rough,.12))+F*env*ao*ao*spo*(1.-rough*.55)*(metal>.5?1.:.85); col+=em;
  if(uGhost>0.){ float fr=pow(1.-sat(dot(normalize(vN),V)),1.6); col=mix(col,vec3(dot(col,vec3(.4)))*vec3(.8,.95,1.15),.35*uGhost)+uTone*fr*.5*uGhost; alpha*=mix(1.,mix(.34,.85,fr),uGhost); }
  gl_FragColor=vec4(aerial(col,vW),alpha); }`;
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; };

class Rig {
  constructor(bones, kin) { this.b = bones; this.kin = kin; /* 'dragon-green' moves as 'dragon' */ const n = bones.length; this.ix = new Map(bones.map((b, i) => [b.n, i])); this.R = new Float32Array(n * 3); this.T = new Float32Array(n * 3); this.S = new Float32Array(n * 3).fill(1); this.w = new Float32Array(n * 12); this.u = Array.from({ length: MAXB * 3 }, (_, i) => new THREE.Vector4(i % 3 === 0 ? 1 : 0, i % 3 === 1 ? 1 : 0, i % 3 === 2 ? 1 : 0, 0)); this.k = 1; }
  zero() { this.R.fill(0); this.T.fill(0); this.S.fill(1); }
  /** turn a bone about the axes of the resting body (radians); bones that a body lacks are passed over */
  r(n, x = 0, y = 0, z = 0) { const i = this.ix.get(n); if (i === undefined) return this; this.R[i * 3] += x * this.k; this.R[i * 3 + 1] += y * this.k; this.R[i * 3 + 2] += z * this.k; return this; }
  t(n, x, y, z) { const i = this.ix.get(n); if (i === undefined) return this; this.T[i * 3] += x * this.k; this.T[i * 3 + 1] += y * this.k; this.T[i * 3 + 2] += z * this.k; return this; }
  /** swell a bone without moving what hangs on it */
  s(n, x, y, z) { const i = this.ix.get(n); if (i === undefined) return this; this.S[i * 3] = 1 + x * this.k; this.S[i * 3 + 1] = 1 + y * this.k; this.S[i * 3 + 2] = 1 + z * this.k; return this; }
  solve() { const { b, R, T, S, w, u } = this; for (let i = 0; i < b.length; i++) { const j = i * 3, a = Math.cos(R[j]), A = Math.sin(R[j]), c = Math.cos(R[j + 1]), C = Math.sin(R[j + 1]), e = Math.cos(R[j + 2]), E = Math.sin(R[j + 2]); const m = [c * e, A * C * e - a * E, a * C * e + A * E, c * E, A * C * E + a * e, a * C * E - A * e, -C, A * c, a * c]; const p = b[i].at, tx = p[0] + T[j] - (m[0] * p[0] + m[1] * p[1] + m[2] * p[2]), ty = p[1] + T[j + 1] - (m[3] * p[0] + m[4] * p[1] + m[5] * p[2]), tz = p[2] + T[j + 2] - (m[6] * p[0] + m[7] * p[1] + m[8] * p[2]); const o = i * 12, P = b[i].p; if (P < 0) { w.set([m[0], m[1], m[2], tx, m[3], m[4], m[5], ty, m[6], m[7], m[8], tz], o); } else { const q = P * 12; for (let r = 0; r < 3; r++) { const x = w[q + r * 4], y = w[q + r * 4 + 1], z = w[q + r * 4 + 2]; w[o + r * 4] = x * m[0] + y * m[3] + z * m[6]; w[o + r * 4 + 1] = x * m[1] + y * m[4] + z * m[7]; w[o + r * 4 + 2] = x * m[2] + y * m[5] + z * m[8]; w[o + r * 4 + 3] = x * tx + y * ty + z * tz + w[q + r * 4 + 3]; } }
      const sx = S[j], sy = S[j + 1], sz = S[j + 2], dx = p[0] * (1 - sx), dy = p[1] * (1 - sy), dz = p[2] * (1 - sz); for (let r = 0; r < 3; r++) { const k = o + r * 4; u[j + r].set(w[k] * sx, w[k + 1] * sy, w[k + 2] * sz, w[k + 3] + w[k] * dx + w[k + 1] * dy + w[k + 2] * dz); } } }
}

export class Named {
  constructor(gfx, base = './named/', query = '') { this.g = gfx; this.base = base; this.query = query; this.models = new Map(); this.figures = []; this.group = new THREE.Group(); this.shade = new THREE.Group(); this.moving = 0; this._f = new THREE.Frustum(); this._m = new THREE.Matrix4(); this._s = new THREE.Sphere(); this.depth = null; }
  async load() { const r = await fetch(this.base + 'named.json' + this.query); if (!r.ok) throw new Error('named.json: ' + r.status); return this.list = (await r.json()).named; }
  model(n) { if (!this.models.has(n)) this.models.set(n, (async () => { const r = await fetch(this.base + 'models/' + n + '.bin' + this.query); if (!r.ok) throw new Error(n + '.bin: ' + r.status); const b = await r.arrayBuffer(), l = new DataView(b).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, l))), o = 8 + l; h.lods.forEach((L) => { const A = (T, at, n, s, norm) => new THREE.BufferAttribute(new T(b, o + at, n * s), s, norm); L.at = { aP: A(Int16Array, L.pos, L.n, 4, true), aN: A(Int8Array, L.nor, L.n, 4, true), aC: A(Uint8Array, L.col, L.n, 4, true), aB: A(Uint8Array, L.bi, L.n, 4, false), aW: A(Uint8Array, L.bw, L.n, 4, true), aU: A(Float32Array, L.uv, L.n, 2, false) }; L.ix = new Uint16Array(b, o + L.idx, L.ni); L.geo = new Map(); }); return h; })()); return this.models.get(n); }
  geometry(M, l, gear) { const L = M.lods[l], key = gear.join(); if (!L.geo.has(key)) { const g = new THREE.BufferGeometry(); for (const k in L.at) g.setAttribute(k, L.at[k]); g.setAttribute('position', L.at.aP); const on = Object.entries(L.parts).filter(([k]) => k === 'body' || gear.includes(k)).map(([, [a, n]]) => L.ix.subarray(a, a + n)); const I = new Uint16Array(on.reduce((a, b) => a + b.length, 0)); let o = 0; for (const a of on) { I.set(a, o); o += a.length; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); L.geo.set(key, g); } return L.geo.get(key); }
  /** one named at a place; e is an entry of named.json (or anything with model and look) */
  async spawn(e, pos = new THREE.Vector3(), yaw = 0) {
    const M = await this.model(e.model), look = e.look || {}, rig = new Rig(M.bones, M.name.split('-')[0]), pal = [], fin = [], stn = [], names = Object.keys(M.slots); let clear = !!look.ghost;
    for (let i = 0; i < MAXS; i++) { const n = names[i], s = n ? M.slots[n] : { c: '#888', kind: 'skin' }, c = lin(look.colors?.[n] || s.like && look.colors?.[s.like] || s.c), k = KIND[look.kinds?.[n] || s.kind] ?? 0, st = look.stains?.[n] || s.stain; pal.push(new THREE.Vector4(...c, look.frost && n !== 'wbone' ? look.frost : 0)); fin.push(new THREE.Vector4(k, s.rough ?? ROUGH[k], (look.grain?.[n] ?? s.grain ?? 1), s.thin ? 1 : s.holes || s.from || 0)); stn.push(st ? new THREE.Vector4(...lin(st[0]), st[1]) : new THREE.Vector4(0, 0, 0, 0)); if (k === 11) clear = true; }
    const { mat, depthMat } = this.g, size = look.size || 1, uniforms = { uB: { value: rig.u }, uQ: { value: M.scale }, uD: { value: detailTex() }, uPal: { value: pal }, uFin: { value: fin }, uStn: { value: stn }, uTone: { value: new THREE.Vector3(...lin(look.tone || '#9fc6ff')) }, uGhost: { value: +(look.ghost || 0) }, uSelf: { value: size }, uGain: { value: 1 } };
    const m = mat({ vertexShader: VS, fragmentShader: FS, uniforms, transparent: clear, side: THREE.DoubleSide }); if (clear) m.depthFunc = THREE.LessEqualDepth;
    const gear = [...look.gear || [], ...M.heads && !M.heads.some((h) => look.gear?.includes(h)) ? M.heads.slice(0, 1) : []], geo = M.lods.map((_, l) => this.geometry(M, l, gear)), mesh = new THREE.Mesh(geo[2], m), dm = depthMat({ vertexShader: VS, uniforms, side: THREE.DoubleSide }), sh = new THREE.Mesh(geo[2], dm); let pre = null; if (clear) { const p = depthMat({ vertexShader: VS, uniforms, side: THREE.DoubleSide }); p.colorWrite = false; pre = new THREE.Mesh(geo[2], p); pre.renderOrder = 5; mesh.renderOrder = 6; this.group.add(pre); }
    for (const q of [mesh, sh, pre]) if (q) { q.position.copy(pos); q.rotation.y = yaw; q.scale.setScalar(size); q.frustumCulled = false; q.updateMatrixWorld(); q.matrixAutoUpdate = false; } this.group.add(mesh); this.shade.add(sh);
    const f = { e, M, rig, mesh, sh, pre, geo, pos: pos.clone(), yaw, h: M.height * size, r: M.scale * size, k: 0, lod: -1, seed: (e.id || e.model).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), uniforms }; rig.solve(); this.figures.push(f); return f;
  }
  /** where to put the camera for a good look at one: in front of it, a little to the side, with all of it in the picture.
   *  far shortens the way where a wall is near. Gives { eye, target } in the units of its place */
  front(f, fov = 50, aspect = 1.6, far = Infinity) { const w = (f.M.wide || f.M.scale * .6) * (f.e.look?.size || 1), a = f.yaw + .38, D = Math.min(far, Math.max(f.h * .66, w * .92 / aspect) / Math.tan(fov * Math.PI / 360) + f.h * .25), target = f.pos.clone(); target.y += f.h * .52; return { target, eye: new THREE.Vector3(Math.sin(a), -.06, Math.cos(a)).normalize().multiplyScalar(D).add(target) }; }
  remove(f) { this.figures = this.figures.filter((x) => x !== f); this.group.remove(f.mesh); this.shade.remove(f.sh); if (f.pre) this.group.remove(f.pre); f.mesh.material.dispose(); f.sh.material.dispose(); f.pre?.material.dispose(); }
  /** picks the level of detail, hides what is too small, and moves only what is near AND in view */
  update(cam, t, dt, H = innerHeight, seen) {
    this._m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this._f.setFromProjectionMatrix(this._m); const k = H / (2 * Math.tan(cam.fov * Math.PI / 360)); this.moving = 0;
    for (const f of this.figures) { const d = Math.max(.1, f.pos.distanceTo(cam.position)), px = f.h * k / d; this._s.center.copy(f.pos); this._s.center.y += f.h * .5; this._s.radius = f.r; const inView = this._f.intersectsSphere(this._s) && (!seen || seen(f)), show = px > LEVELS.far && inView; f.mesh.visible = show; if (f.pre) f.pre.visible = show; f.sh.visible = px > LEVELS.mid; f.px = px;
      const l = f.force ?? (px > LEVELS.full ? 0 : px > LEVELS.mid ? 1 : 2); if (l !== f.lod) { f.lod = l; f.mesh.geometry = f.sh.geometry = f.geo[l]; if (f.pre) f.pre.geometry = f.geo[l]; }
      const on = show && px > LEVELS.move && d < LEVELS.reach && !f.still; f.k = Math.max(0, Math.min(1, f.k + (on ? dt : -dt) * 1.4)); if (!on && f.k <= 0) { if (f.set) { f.rig.zero(); f.rig.solve(); f.set = false; } continue; } if (!show) continue; this.moving++; f.set = true; f.rig.zero(); f.rig.k = f.k * f.k * (3 - 2 * f.k); (idle[f.rig.kin] || idle.person)(f.rig, t + f.seed * 7.31, f.seed); f.rig.solve(); }
  }
}
