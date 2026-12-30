// a try at a cure, laid over the running page (nothing in atlas/ is changed):
//  1. turning round someone who stands below the land, the camera is not lifted up to the land
//  2. a double tap or double click does not send the camera away while one stands in front of someone
(() => {
  const a = atlas, rig = a.rig, cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  rig._orbit = function (dt) {
    const at = this.at, o = this.hold, q = 1 - Math.exp(-dt * 10), C = o.pos(), T = this.T;
    at.yaw += (at.gYaw - at.yaw) * q; at.el += (at.gEl - at.el) * q; at.on *= 1 - q;
    const to = Math.min(at.gD, Math.max(o.clear?.(at.yaw) ?? 1e9, at.min)); at.D += (to - at.D) * q;
    const s = Math.sin(at.yaw), k = Math.cos(at.yaw), D = at.D, w = Math.cos(at.el) * D;
    T.set(C.x + k * at.side * D + s * at.on, C.y + o.h * .52 - at.low * D, C.z - s * at.side * D + k * at.on); this.aimY = T.y;
    const c = this.cam; c.position.set(T.x + s * w, T.y + Math.sin(at.el) * D, T.z + k * w);
    const under = this.bounds || C.y < this.base(C.x, C.z) - 2;
    c.position.y = under ? Math.max(c.position.y, C.y + .8) : Math.max(c.position.y, Math.min(this.base(c.position.x, c.position.z) + 1.5, T.y + D));
    c.up.set(0, 1, 0); c.lookAt(T); c.updateMatrixWorld(); this.gT.copy(T); this.D = this.gD = D; this.yaw = this.gYaw = at.yaw;
  };
  addEventListener('dblclick', (e) => { if (rig.hold) e.stopPropagation(); }, true);
  return 'cure on';
})()
