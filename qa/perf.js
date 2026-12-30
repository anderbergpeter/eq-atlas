// what a frame costs: the world with and without the named, and with very many of them moving. No arguments.
const a = window.atlas, r = a.r, gl = r.getContext(), px = new Uint8Array(4), M = a.mobs;
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
const measure = async (n = 60) => {
  r.setAnimationLoop(null); r.info.autoReset = false;
  for (let i = 0; i < 10; i++) a.frame(); sync();
  let cpu = 0; const t0 = performance.now();
  for (let i = 0; i < n; i++) { r.info.reset(); const s = performance.now(); a.frame(); cpu += performance.now() - s; sync(); }
  const full = (performance.now() - t0) / n;
  const out = { ms: +full.toFixed(2), cpuMs: +(cpu / n).toFixed(2), calls: r.info.render.calls, ktri: Math.round(r.info.render.triangles / 1000), figures: M.N.figures.length, moving: M.N.moving };
  r.info.autoReset = true; r.setAnimationLoop(() => a.frame()); return out;
};
const mobsOnly = () => { const n = 200, s = performance.now(); for (let i = 0; i < n; i++) M.N.update(a.cam, i / 30, 1 / 30, innerHeight); return +((performance.now() - s) / n).toFixed(3); };
const settle = async (ms = 7000) => { await sleep(ms); for (let i = 0; i < 100 && a.busy; i++) await sleep(100); };
a.locked = true; const rep = [];
const view = async (name) => { M.toggle(true); await settle(); const on = await measure(); const upd = mobsOnly(); M.toggle(false); await sleep(600); const off = await measure(); M.toggle(true); await sleep(1500); rep.push({ name, on, off, mobsUpdateMs: upd }); };
const info = gl.getExtension('WEBGL_debug_renderer_info');
rep.push({ quality: a.quality, gpu: gl.getParameter(info.UNMASKED_RENDERER_WEBGL), size: [r.domElement.width, r.domElement.height], ratio: r.getPixelRatio(), named: M.list.length });
if (a.mode !== 'world') { await a.leave(); await settle(2000); }
a.ground(); a.rig.setFree(false); a.rig.fly(0, 0, 60000, { dur: 0, tilt: 1.3 }); await view('whole world from high up');
a.rig.fly(19000, -26160, 1000, { dur: 0, tilt: .9 }); await view('Crushbone from above, no named in sight');
const vox = M.find('gorenaire') || M.list.find((e) => e.open);
await M.go(vox); await view('in front of one dragon out of doors: ' + vox.id);
const hall = M.list.filter((e) => e.zone === 'templeveeshan')[0];
await M.go(hall); await settle(6000); await view('Temple of Veeshan, in front of ' + hall.id);
// many at once: copies of the dragons set out in rows before the camera
await M.go(vox); await settle();
const eye = a.cam.position.clone(), to = vox.at.clone(), f = to.clone().sub(eye).setY(0).normalize(), side = f.clone().set(-f.z, 0, f.x), D = eye.distanceTo(to);
const made = [];
for (const count of [25, 100, 300]) {
  while (made.length < count) { const i = made.length, e = M.list[i % M.list.length], col = (i % 12) - 5.5, row = Math.floor(i / 12);
    const p = vox.at.clone().addScaledVector(f, row * 28 - D * .25).addScaledVector(side, col * 26);
    const g = await M.N.spawn(e, p, vox.yaw); made.push(g); }
  await sleep(2500); const on = await measure(30); const upd = mobsOnly(); rep.push({ name: count + ' extra figures before the camera', on, mobsUpdateMs: upd });
}
for (const g of made) M.N.remove(g);
return rep.map((x) => JSON.stringify(x)).join('\n');
