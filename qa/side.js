// go to a named, then look at its feet from a side: @id @angleDeg @dist @height
const a = atlas, M = a.mobs, e = M.list.find((x) => x.id === ARG[0]); if (!ARG[4]) { await M.go(e); for (let i = 0; i < 200 && !(M.out.get(e)?.mesh && !a.busy && !a.rig.anim); i++) await new Promise((r) => setTimeout(r, 200)); await new Promise((r) => setTimeout(r, 2500)); }
const f = M.out.get(e), an = f.yaw + +ARG[1] * Math.PI / 180, D = +ARG[2], h = +ARG[3];
a.rig.setFree(true); const fr = a.rig.free; const E = [f.pos.x + Math.sin(an) * D, f.pos.y + h, f.pos.z + Math.cos(an) * D], T = [f.pos.x, f.pos.y + 4, f.pos.z], d = [T[0] - E[0], T[1] - E[1], T[2] - E[2]];
a.cam.position.set(...E); fr.yaw = Math.atan2(-d[0], -d[2]); fr.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); fr.v.set(0, 0, 0); await Q.draw(3000);
return JSON.stringify({ pos: [f.pos.x, f.pos.y, f.pos.z].map(Math.round), local: Q.local(e.zone, [f.pos.x, f.pos.y, f.pos.z]) });
