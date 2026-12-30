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
// the same view in turns with and without the one dragon, then at two quality levels
a.locked = true; if (a.mode !== 'world') { await a.leave(); await settle(2000); }
const vox = M.find('gorenaire') || M.list.find((e) => e.open); M.toggle(true); await M.go(vox); await settle(12000);
const rows = [];

M.toggle(true); await settle(2500);
for (const q of [2, 1, 0, 2, 1, 0]) { a.setQuality(q); await settle(14000); const m = await measure(40); rows.push('quality ' + q + ': ' + m.ms + ' ms (cpu ' + m.cpuMs + '), drawn at ' + r.domElement.width + 'x' + r.domElement.height + ', ' + m.ktri + ' ktri'); }
a.setQuality(2);
return rows.join('\n');
