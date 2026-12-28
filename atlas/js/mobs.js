// The named of Norrath in the world: each stands where it stands in the game. A model is fetched when one comes near it or looks it up.
import * as THREE from 'three';
import { U, mat, depthMat } from './gfx.js';
import { Named } from '../named/figures.js';
const NEAR = 3600, FAR = 4600; // out in the open: how close the camera comes before one is put out, and how far off it is taken in again
const OWN = new Set(['kael', 'unrest', 'karnor']); // here one stands on a floor, not on the land
export const plain = (s) => String(s ?? '').toLowerCase().replace(/[`'´’]/g, '');
export class Mobs {
  constructor(app) { this.app = app; this.list = []; this.out = new Map(); this.on = true; this.t = 0; try { this.on = localStorage.getItem('norrath-mobs') !== '0'; } catch {} }
  async load() { const a = this.app, v = '?v=' + (window.V?.js || ''); this.N = new Named({ U, mat, depthMat }, './named/', v); const [l, at] = await Promise.all([this.N.load(), fetch('./data/named.json?v=' + (window.V?.js || '') + (window.V?.data || '')).then((r) => r.json())]);
    for (const e of l) { const p = at[e.id], w = a.W.zones[e.zone]; if (!p || !w) continue; const open = w.kind === 'surface' || w.kind === 'ocean'; this.list.push(Object.assign(e, { at: new THREE.Vector3(p[0] + w.off[0], p[1] + w.y, p[2] + w.off[1]), yaw: p[3], room: p[4], tall: p[5], roof: p[6] || 1e3, ring: p[8], built: !!p[7] || OWN.has(e.zone), open })); }
    a.scene.add(this.N.group); a.shadows.scene.add(this.N.shade); a.labels.mobs(this.list); this.ready = true; }
  find(id) { return this.list.find((e) => e.id === id); }
  toggle(v) { this.on = v; try { localStorage.setItem('norrath-mobs', v ? 1 : 0); } catch {} if (!v) for (const e of [...this.out.keys()]) this.drop(e); this.app.labels.noMobs = !v; }
  drop(e) { const f = this.out.get(e); this.out.delete(e); if (f?.mesh) this.N.remove(f); }
  /** put one out where it stands; gives the figure */
  async put(e) { const o = this.out.get(e); if (o) return o; const p = this.N.spawn(e, e.at, e.yaw); this.out.set(e, p); try { const f = await p; if (this.out.get(e) === p) this.out.set(e, f); else if (this.out.get(e) !== f) this.N.remove(f); return f; } catch (x) { if (this.out.get(e) === p) this.out.delete(e); throw x; } }
  here(e) { const a = this.app; if (e.open) e.low = e.at.y < a.terrain.height(e.at.x, e.at.z) - (!e.built ? 40 : e.roof < 60 ? 2 : 14); /* in a cellar or a cave */ return e.open ? a.mode === 'world' && (!a.deep || e.low) : a.mode !== 'world' && (a.only?.has(e.zone) || a.zoneIn === e.zone); }
  sync(cam) { for (const e of this.list) { const d = e.open ? e.at.distanceTo(cam.position) : 0, f = this.out.get(e); if (f && (!this.here(e) || d > FAR && !(e === this.goal && this.app.rig.anim))) this.drop(e); else if (!f && this.on && this.here(e) && d < NEAR) this.put(e).catch(() => {});
    // out in the open the feet follow the land, which is a little smoother than the game's
    if (f?.mesh && e.open && !e.built) { const g = this.app.terrain.height(e.at.x, e.at.z), y = Math.abs(g - e.at.y) < 40 ? g : e.at.y; if (Math.abs(y - f.pos.y) > .05) { f.pos.y = y; for (const m of [f.mesh, f.sh, f.pre]) if (m) { m.position.y = y; m.updateMatrix(); m.updateMatrixWorld(true); } } } } }
  /** which of the named is seen at this point of the picture? Not through a wall or a hill */
  async at(x, y) { if (!this.on || !this.ready) return null; const ray = this.app.rig.ray(x, y).clone(), m = this.N.pick(ray, matchMedia('(pointer: coarse)').matches ? 16 : 8); return m && await this.app.walk.sees(ray, m.d - Math.min(4, m.f.h * .4)) ? m.e : null; }
  update(cam, dt) { if (!this.ready) return; this.t -= dt; if (this.t <= 0) { this.t = .3; this.sync(cam); } this.N.update(cam, U.uTime.value, dt, U.uPx.value || innerHeight, (f) => f.pos.y < U.uClip.value); }
  /** go and stand in front of one */
  async go(e) { const a = this.app; if (a.busy) return; if (!this.on) a.ui.bM.click(); a.walk.stop(); this.goal = e; a.ui.mob(e); location.hash = e.id; const look = async (dur) => { const f = await this.put(e).catch(() => null); if (!f) return; const { eye, target } = this.N.front(f, a.cam.fov, a.cam.aspect, Math.max(30, e.room - 8)), far = eye.distanceTo(target), roofed = !e.open || e.low || e.roof < 60 && (e.built || a.terrain.height(e.at.x, e.at.z) - e.at.y < 6), D = Math.min(roofed ? e.room > 38 ? e.room - 8 : Math.max(9, e.room - 2) : e.room < 22 ? Math.max(9, e.room - 1) : 1e3, Math.max(22, innerWidth > 820 ? far : Math.max(far, f.h / (.72 * Math.tan(a.cam.fov * Math.PI / 360))))) /* under a roof never back through the wall behind */, yaw = e.yaw + .38; if (innerWidth > 820) { /* clear of the card on the left */ const s = D * Math.tan(a.cam.fov * Math.PI / 360) * a.cam.aspect * 250 / innerWidth; target.x -= Math.cos(yaw) * s; target.z += Math.sin(yaw) * s; }
      const low = innerWidth > 820 ? 0 : .46 * Math.tan(a.cam.fov * Math.PI / 360), dip = Math.atan(low); /* on a phone the card lies below: look down past the feet, so that the figure stands above it */
      const hold = { pos: () => (this.out.get(e) || f).pos, h: f.h, shut: e.open && roofed && (() => { if (hold.told) return; hold.told = true; a.ui.brief('Close the card to zoom out to the map', 4000); }), clear: (yaw) => { const r = e.ring; if (!r) return 1e9; const n = r.length, q = ((yaw / (Math.PI * 2) % 1) + 1) % 1 * n, i = q | 0, v = (k) => parseInt(r[k % n], 36), a = v(i), b = v(i + 1); return a === 35 && b === 35 ? 1e9 : (a + (b - a) * (q - i)) / 35 * Math.max(24, e.tall * 2.4) - 1; } };
      if (e.open && roofed) return a.rig.fly(target.x, target.z, D, { yaw, tilt: .06 + dip, dur, hold, look: target.y - D * low, eye: target.y + .4 }); if (e.open) return a.rig.fly(target.x, target.z, D, { yaw, tilt: .3 + dip, dur, hold, lift: () => (this.out.get(e)?.pos || f.pos).y + f.h * .52 - Math.min(6, a.rig.D * .12) - D * low }); a.rig.floorY = a.rig.T.y = target.y - D * low; a.rig.fly(target.x, target.z, D, { yaw, tilt: .05 + dip, dur: dur ?? 1.2, hold }); };
    if (e.open) return a.world(() => look()); if (a.mode !== 'world' && a.zoneIn === e.zone) return look(); if (a.mode !== 'world') await a.leave(); return a.enter(e.zone, null, () => look(0)); }
}
