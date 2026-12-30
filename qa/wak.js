const W = atlas.walk, a = atlas; await Q.stand('wakening', [-4760, -64, -1546], { wait: 2000 }); W.from = null; const out = []; const at = () => a.walk.p && Q.local(atlas.zoneIn === 'skyshrine' && atlas.mode !== 'world' ? 'skyshrine' : 'wakening', [W.p.x, W.p.y, W.p.z]).map(Math.round) + ' zone=' + atlas.zoneIn + ' mode=' + atlas.mode;
W.yaw = Math.PI / 2; // toward -x, the line
out.push('start ' + at());
for (let n = 0; n < 80 && !W.hold && !a.busy; n++) await Q.frames(1, ['KeyW']); await Q.frames(40);
out.push('walked into the tunnel: ' + at());
W.yaw = Math.PI / 2; for (let n = 0; n < 40; n++) await Q.frames(1, ['KeyW']);
await Q.draw(1800); return out.join('\n') + '\nthen ' + at();
