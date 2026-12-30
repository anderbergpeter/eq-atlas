const W = atlas.walk, a = atlas; const out = [];
// Skyshrine from Wakening
await Q.stand('wakening', [-4750, -64, -1545], { wait: 2000 }); W.from = null; W.yaw = Math.PI / 2;
for (let n = 0; n < 120 && !W.hold && !a.busy; n++) await Q.frames(1, ['KeyW']); for (let i = 0; i < 100 && (W.hold || a.busy); i++) await new Promise((r) => setTimeout(r, 100)); await Q.frames(20);
out.push(`skyshrine: after walking to the line mode=${a.mode} zone=${a.zoneIn}`);
return out.join('\n');
