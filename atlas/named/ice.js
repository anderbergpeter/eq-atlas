// Blocks of clear ice with somebody frozen in them, as three lie in Permafrost: a king of the goblins caught in the middle of a leap, a barbarian whose
// block reaches only to his chest, and a woman of the same people whose block has broken in two. They are no monsters: nobody can click on them, and they
// have no label. The bodies are those of the named, held still in a pose. The ice is drawn in two rounds, its far sides first and its near sides after,
// each side once: two surfaces in the same place take turns to be seen when one moves, and flicker.
import * as THREE from 'three';

/** at, turn, size: where the block stands in the zone, as the game counts it (its x, y and height, degrees). ice: the blocks, each with the four corners of its
 *  foot and its height at each of them, in the block's own measure before size. body: where the figure's feet are, how it is turned (yaw, or lying on its side), and its bones */
export const FROZEN = [
  { zone: 'permafrost', at: [188.4, -607, 0], turn: 64, size: 2, ice: [[[-2.5, -2.3, 6.6], [3.1, -2.3, 6.5], [3.1, 1.9, 6.6], [-2.5, 1.9, 6.45]]],
    model: 'goblin', look: { size: 2.12, gear: ['crown'], colors: { skin: '#225a44', cloth: '#141a16', nail: '#16241f', eye: '#a8c090', gold: '#d8b83c' } }, at0: [.10, -.05, .55], lean: .12,
    pose: { spine: [.10, 0, 0], head: [-.12, .25, 0], thighR: [-.55, 0, 0], shinR: [.55, 0, 0], footR: [.15, 0, 0], thighL: [.85, 0, 0], shinL: [.55, 0, 0], footL: [.6, 0, 0], uarmR: [-2.3, 0, -.15], farmR: [-1.3, 0, 0], uarmL: [.55, 0, -.6], farmL: [-.9, 0, 0] } },
  { zone: 'permafrost', at: [839.7, -338.3, 0], turn: 244.7, size: 1.8, ice: [[[-1.75, -2.3, 4.35], [2.15, -2.3, 4.2], [2.15, 1.9, 4.3], [-1.75, 1.9, 4.15]]],
    model: 'barbarian', look: { size: 1.82, gear: ['vest', 'kilt', 'coif', 'shield'], colors: { leather: '#33281c', kilt: '#2c2822', dark: '#241d16', skin: '#8a7466', hair: '#2a2018', wood: '#4c626c', steel: '#74868e', brass: '#78868c' }, kinds: { steel: 'mail', wood: 'metal', brass: 'metal' } }, at0: [-.1, -.1, -.25], lean: .10,
    pose: { spine: [.05, 0, 0], head: [-.25, 0, 0], thighL: [-.95, 0, 0], shinL: [1.05, 0, 0], thighR: [.10, 0, 0], shinR: [.75, 0, 0], footR: [.25, 0, 0], uarmL: [.10, 0, .12], farmL: [-.75, 0, 0], uarmR: [-.15, 0, -.05], farmR: [-.35, 0, 0] } },
  { zone: 'permafrost', at: [986.1, -253.7, 0], turn: 0, size: 1.8, ice: [[[-3.9, -2.2, 4.2], [-1.05, -2.4, 4.4], [-.8, 1.8, 4.5], [-3.7, 2.1, 4.2]], [[.55, -2.6, 4.1], [3.05, -2, 3.3], [2.4, 2.2, 3.4], [-.05, 1.6, 4.1]]],
    model: 'barbarian-lady', look: { size: 1.75, gear: ['top', 'edge', 'skirt', 'belt', 'trews', 'boots', 'long'], colors: { skin: '#9a8478', hair: '#2c1c16', top: '#5c7c90', skirt: '#5c7c90', shoe: '#5a1810', belt: '#1a1a20' } }, at0: [-3.75, .05, 2.35], side: true,
    pose: { head: [-.35, .2, 0], spine: [-.12, 0, 0], thighL: [.30, 0, .10], shinL: [.45, 0, 0], thighR: [-.10, 0, -.35], shinR: [.35, 0, 0], footL: [.6, 0, 0], footR: [.6, 0, 0], uarmL: [-.7, 0, .5], farmL: [-.7, 0, 0], uarmR: [-.4, 0, -1.2], farmR: [-1.0, 0, 0] } },
];

const VS = `attribute vec3 aQ,aN; varying vec3 vQ,vN,vP,vR; varying vec3 vE; uniform vec3 uHalf; void main(){ vQ=aQ; vP=position; vN=normalize(mat3(modelMatrix)*aN); vec3 r=mat3(modelMatrix)*position+(modelMatrix[3].xyz-cameraPosition); vR=r; vE=(transpose(mat3(modelMatrix))*r); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*r,1.); }`;
// vQ: where in the block, from -1 to 1 each way; vP: the same in feet; vR: from the eye, in the world; vE: from the eye, in the block's own directions
const FS = (near) => `uniform vec3 uHalf,uMid; varying vec3 vQ,vN,vP,vR,vE;
float n3(vec3 p){ p.z*=7.; float k=floor(p.z),f=p.z-k; f=f*f*(3.-2.*f); return mix(textureLod(uNoise,p.xy+k*vec2(.371,.137),0.).r,textureLod(uNoise,p.xy+(k+1.)*vec2(.371,.137),0.).r,f); }
float tri(vec3 p,vec3 w,float s){ p*=s; return texture2D(uNoise,p.zy).g*w.x+texture2D(uNoise,p.xz+.3).g*w.y+texture2D(uNoise,p.xy+.6).g*w.z; }
void main(){ vec3 W=uCam+vR; if(W.y>uClip) discard; vec3 V=-normalize(vR),N=normalize(vN),e=normalize(vE),w=pow(abs(vQ),vec3(12.)); w/=w.x+w.y+w.z;
  vec3 a=abs(vQ); float mx=max(a.x,max(a.y,a.z)),mn=min(a.x,min(a.y,a.z)),md=a.x+a.y+a.z-mx-mn; float r1=tri(vP,w,.13),r2=tri(vP,w,.61);
  float edge=smoothstep(.86,1.02,md+.10*(r2-.5)+.05*(r1-.5)); /* where two sides meet the ice is chipped and white */
  float foot=smoothstep(-.62,-1.05,vQ.y+.5*(r1-.5)),rime=smoothstep(.54,.74,r1*.7+r2*.3+.10*smoothstep(.3,1.,vQ.y)); /* snow has blown up against it, and rime lies on its sides in patches */
${near ? `  vec3 Nb=bump(vR,N,r2*.7+r1*.6,.05); float nv=sat(dot(Nb,V)),fr=pow(1.-nv,4.); vec3 d=normalize(refract(e,normalize(sign(vQ)*w),.86));
  vec3 t3=(uHalf*sign(d)-vP)/(d+sign(d)*1e-4); float thick=clamp(min(t3.x,min(t3.y,t3.z)),0.,14.); /* how much ice lies behind this spot */
  float milk=0.; for(int i=0;i<4;i++){ float s=(float(i)+.5)/4.; vec3 p=vP+d*thick*s*.72; milk+=smoothstep(.50,.72,n3(p*.043+.4+uMid*.013)*.6+n3(p*.017+uMid*.01)*.4)*(1.-.6*s); } milk=sat(milk*.30);
  /* the splits inside it: slanting sheets, each with a torn edge that catches the light. Where the sight meets a sheet is reckoned out, so they lie still in the ice when one walks round */
  float crack=0.,beam=0.; for(int i=0;i<4;i++){ float k=float(i),g=fract(uMid.x*.137+k*.618); vec3 q=normalize(vec3(cos(g*6.283+k)*.8,.55*(mod(k,2.)*2.-1.),sin(g*6.283+k)*.8)); float dn=dot(d,q),t=((g-.5)*1.1*dot(abs(q),uHalf)-dot(vP,q))/(abs(dn)<.02?.02:dn); if(t<=0.||t>=thick) continue; vec3 p=vP+d*t; vec3 u=normalize(cross(q,vec3(.3,1.,.2))),v=cross(q,u); vec2 x=vec2(dot(p,u),dot(p,v)); float m=textureLod(uNoise,x*.021+g,0.).r*.7+textureLod(uNoise,x*.083+g*3.,0.).g*.3-.50+.10*sin(k*2.+uMid.y); float in1=smoothstep(.0,.05,m),line=smoothstep(.022,.0,abs(m-.012)),vein=smoothstep(.035,.0,abs(textureLod(uNoise,x*.11+.3,0.).b-.5)); float soft=smoothstep(.02,.16,abs(dn))*smoothstep(0.,.5,t)*smoothstep(0.,.5,thick-t)*(1.-.5*t/14.); beam+=in1*(.45+.55*vein)*soft; crack+=line*soft; }
  crack=sat(crack*.75); beam=sat(beam*.42); float haze=1.-exp(-min(thick,6.)*.085);
  vec3 deep=vec3(.020,.185,.235),pale=vec3(.24,.62,.74),white=vec3(.62,.86,1.02); vec3 A=mix(deep,pale,sat(milk*.9+.25*r1)); float al=sat(.17+.60*haze+.30*milk);
  float sf=sat(max(max(edge*.85,foot*.95),rime*.42)+.10*r2); A=mix(A,white,sat(max(sf,max(crack*.85,beam*.55)))); al=sat(max(al,max(sf*.88,max(crack*.70,beam*.50)))); al=mix(al,1.,fr*.55);
  vec3 c=lit(A,Nb,W,1.,1.); c=mix(c,A*1.15,.30); /* light goes about inside it: the sides in the shade are not dark */
  vec3 L=uIndoor>.5?normalize(uLamp-W):uSun,H=normalize(L+V); vec3 R=reflect(-V,Nb); float sp=pow(sat(dot(Nb,H)),70.)*.9+pow(sat(dot(Nb,H)),14.)*.10; vec3 env=uIndoor>.5?mix(vec3(.10,.13,.15),vec3(.55,.66,.70),smoothstep(-.3,.8,R.y))*(.6+.8*r1):skyCol(vec3(R.x,max(R.y,.02),R.z)); vec3 add=env*(.05+.55*fr)*(1.-.7*sf)+vec3(1.,.97,.9)*sp*(1.-.6*sf);
  gl_FragColor=vec4(aerial(c,W)*al+add*(1.-al*.3),al); }`
: `  float al=sat(.22+.30*r1+.62*max(edge,foot)+.25*rime); vec3 A=mix(vec3(.05,.34,.42),vec3(.58,.82,.96),sat(max(edge,foot)+.4*rime+.25*r2)); vec3 c=mix(lit(A,-N,W,1.,1.),A,.45); gl_FragColor=vec4(aerial(c,W)*al,al); }`}`;

/** one block: a cube with rounded edges and sides that are not quite level, drawn out to its eight corners */
function block(foot, seed) {
  const n = 18, P = [], Q = [], N = [], I = [], at = (u, h, v) => { const f = (k) => (foot[0][k] * (1 - u) + foot[1][k] * u) * (1 - v) + (foot[3][k] * (1 - u) + foot[2][k] * u) * v; return [f(0), f(1), f(2) * h - .12 * (1 - h)]; };
  const spot = (q) => { const r = .055, c = q.map((x) => Math.max(-1 + r, Math.min(1 - r, x))), d = q.map((x, i) => x - c[i]), l = Math.hypot(...d) || 1, k = l > r ? r / l : 1, p = c.map((x, i) => x + d[i] * k), w = .012 * (Math.sin(p[0] * 3.1 + seed) * Math.sin(p[1] * 2.3 + seed * 2) + Math.sin(p[2] * 4.1 + seed * 3) * Math.cos(p[1] * 3.7)); return p.map((x) => x * (1 + w)); };
  const M = [0, 0, 0]; for (const f of foot) { M[0] += f[0] / 4; M[1] += f[1] / 4; M[2] += f[2] / 8; }
  const put = (q) => { const p = spot(q); return at((p[0] + 1) / 2, (p[1] + 1) / 2, (p[2] + 1) / 2); };
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { if (ax === 1 && s < 0) continue; /* it stands on the floor: an underside would lie in the same place as that */ const o = P.length / 3, e = (g) => { const x = g / n * 2 - 1; return Math.sign(x) * (1 - (1 - Math.abs(x)) ** 1.35); }; /* closer together by the edges */
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const q = [0, 0, 0]; q[ax] = s; q[(ax + 1) % 3] = e(i); q[(ax + 2) % 3] = e(j); const p = put(q); P.push(p[0] - M[0], p[1] - M[1], p[2] - M[2]); Q.push(...q);
      /* the way out: from the middle of the rounding */ const c = q.map((x) => Math.max(-.945, Math.min(.945, x))), m = q.map((x, k) => x - c[k]); N.push(m[0], m[2], m[1]); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(...(s > 0 ? [a, d, b, a, c, d] : [a, b, d, a, d, c])); } }
  return { P, Q, N, I, M };
}

export class Ice {
  constructor(N, app) { this.N = N; this.app = app; this.g = N.g; this.live = new Map(); this.mats = null; }
  /** what it is drawn with, for whoever wants it built ahead of time */
  surfaces() { const o = (near) => this.g.mat({ vertexShader: VS, fragmentShader: FS(near), uniforms: { uHalf: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector3() } }, transparent: true, depthWrite: false, premultipliedAlpha: true, side: near ? THREE.FrontSide : THREE.BackSide }); return [o(false), o(true)]; }
  /** put up what belongs to the zones that are shown, in our own look; the original look has the game's own */
  update(cam, H = innerHeight) { const S = this.app.structs.live; for (const z of new Set(FROZEN.map((f) => f.zone))) { const e = S.get(z), on = !!e?.ready && !e.how, l = this.live.get(z); if (l && (!on || l.e !== e)) this.drop(z); else if (!l && on) this.put(z, e); if (this.live.has(z)) { const k = H / (2 * Math.tan(cam.fov * Math.PI / 360)); for (const b of this.live.get(z).b) { b.g.visible = e.group.visible; if (!b.f) continue; const f = b.f, px = f.h * k / Math.max(1, f.pos.distanceTo(cam.position)), i = px > 260 ? 0 : px > 90 ? 1 : 2; f.mesh.visible = b.g.visible && px > 5; if (f.lod !== i) { f.lod = i; f.mesh.geometry = f.geo[i]; } } } } }
  drop(z) { const l = this.live.get(z); this.live.delete(z); for (const b of l.b) { this.N.group.remove(b.g); for (const m of b.g.children) { m.geometry.dispose(); m.material.dispose(); } if (b.f) this.N.remove(b.f); b.gone = true; } }
  put(z, e) { const w = this.app.W.zones[z], l = { e, b: [] }, sP = [], sI = [], sM = []; this.live.set(z, l);
    for (const f of FROZEN) { if (f.zone !== z) continue; const c = Math.cos(f.turn * Math.PI / 180), s = Math.sin(f.turn * Math.PI / 180), O = [-f.at[1] + w.off[0], f.at[2] + w.y, -f.at[0] + w.off[1]], X = (a, b, h) => [-(a * s + b * c) * f.size, h * f.size, -(a * c - b * s) * f.size]; const g = new THREE.Group(), b = { g }; l.b.push(b);
      f.ice.forEach((foot, i) => { const B = block(foot, f.at[0] + i * 7), n = B.P.length / 3, p = new Float32Array(n * 3), q = new Float32Array(B.Q), nn = new Float32Array(n * 3), mid = X(B.M[0], B.M[1], B.M[2]), o = sP.length / 3; let hx = 0, hy = 0, hz = 0;
        /* kept in the block's own directions, so that the ice inside does not turn with it: x along its first side, z along the second */ for (let k = 0; k < n; k++) { const v = [B.P[k * 3] * f.size, B.P[k * 3 + 2] * f.size, -B.P[k * 3 + 1] * f.size]; p.set(v, k * 3); q.set([B.Q[k * 3], B.Q[k * 3 + 1], -B.Q[k * 3 + 2]], k * 3); const m = [B.N[k * 3], B.N[k * 3 + 2], -B.N[k * 3 + 1]], L = Math.hypot(...m) || 1; nn.set(m.map((x) => x / L), k * 3); hx = Math.max(hx, Math.abs(v[0])); hy = Math.max(hy, Math.abs(v[1])); hz = Math.max(hz, Math.abs(v[2])); const y = X(B.P[k * 3] + B.M[0], B.P[k * 3 + 1] + B.M[1], B.P[k * 3 + 2] + B.M[2]); sP.push(O[0] + y[0], O[1] + y[1], O[2] + y[2]); sM.push(0, 4, 0, 0); }
        for (const k of B.I) sI.push(o + k);
        const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('aQ', new THREE.BufferAttribute(q, 3)); G.setAttribute('aN', new THREE.BufferAttribute(nn, 3)); G.setIndex(B.I);
        this.surfaces().forEach((m, k) => { m.uniforms.uHalf.value.set(hx, hy, hz); m.uniforms.uMid.value.set(f.at[0] % 97 + i * 31, i * 11, f.at[1] % 89); const h = new THREE.Mesh(k ? G : G.clone(), m); h.position.set(O[0] + mid[0], O[1] + mid[1], O[2] + mid[2]); h.rotation.y = (f.turn + 90) * Math.PI / 180; h.renderOrder = 7; h.position.y += k * 1e-3; h.updateMatrixWorld(); h.matrixAutoUpdate = false; g.add(h); }); });
      /* nobody walks through the crack either: she lies across it */ if (f.ice.length > 1) for (const [p, q] of [[f.ice[0][2], f.ice[1][3]], [f.ice[1][0], f.ice[0][1]]]) { const o = sP.length / 3; for (const [v, h] of [[p, 0], [q, 0], [q, q[2]], [p, p[2]]]) { const y = X(v[0], v[1], h); sP.push(O[0] + y[0], O[1] + y[1], O[2] + y[2]); sM.push(0, 4, 0, 0); } sI.push(o, o + 1, o + 2, o, o + 2, o + 3); }
      this.N.group.add(g); const at = X(...f.at0), pos = new THREE.Vector3(O[0] + at[0], O[1] + at[1], O[2] + at[2]);
      this.N.spawn({ model: f.model, look: f.look }, pos, 0).then((q) => { this.N.figures = this.N.figures.filter((x) => x !== q); this.N.shade.remove(q.sh); if (b.gone) return this.N.remove(q); q.rig.zero(); q.rig.k = 1; for (const n in f.pose) q.rig.r(n, ...f.pose[n]); q.rig.solve(); q.still = true; const m = q.mesh; if (f.side) m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(-s, 0, -c), new THREE.Vector3(c, 0, -s))); else m.quaternion.setFromEuler(new THREE.Euler(f.lean || 0, (f.turn + 180) * Math.PI / 180, 0, 'YXZ')); m.updateMatrix(); m.updateMatrixWorld(true); b.f = q; }).catch((x) => console.warn('ice', x.message)); }
    /* and one walks round it, not through it */ const G = new THREE.BufferGeometry(); G.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(sP), 3)); G.setAttribute('aM', new THREE.BufferAttribute(new Uint8Array(sM), 4)); G.setIndex(sI); e.solid = { geometry: G }; }
}
