// trial cure: from a named under a roof or under the land, pinching or scrolling out stops at the room, it does not let go
(() => {
  const a = atlas, rig = a.rig, zoom = rig.zoom.bind(rig);
  rig.zoom = (k, x, y) => {
    const at = rig.at, e = a.mobs.goal;
    if (rig.hold && at && e && k > 0) {
      const land = a.terrain.height(e.at.x, e.at.z), inside = !e.open || e.low || e.at.y < land - 2 || (e.roof < 60 && (e.built || land - e.at.y < 6));
      if (inside) { const c = rig.hold.clear?.(at.yaw) ?? 1e9, room = c < 1e8 ? c : Math.max(24, (e.tall || 0) * 2.4); at.gD = Math.min(at.gD * Math.exp(k), Math.max(at.near, Math.min(at.out - 1, room))); return; }
    }
    return zoom(k, x, y);
  };
  return 'pinch cure on';
})()
