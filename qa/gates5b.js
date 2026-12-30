// does the line zone when one is in it, and is there floor to stand on there?
const W = atlas.walk, a = atlas, out = [];
for (const [A, B] of [['cauldron', 'kedge'], ['kedge', 'cauldron'], ['chardok', 'burningwood'], ['wakening', 'skyshrine'], ['qeynos', 'qcat']]) {
  const e = a.exits.find((x) => x.a === A && x.b === B);
  const boxes = (e.gates || []).filter((g) => g.box).map((g) => [(g.box[0] + g.box[3]) / 2, g.box[1], (g.box[2] + g.box[5]) / 2, g.box[4]]); if (!boxes.length) boxes.push([e.x, e.y, e.z, e.y]);
  for (const b of boxes.slice(0, 4)) {
    await Q.stand(A, [b[0], b[1], b[2]], { world: true, wait: 2000 }); W.from = null; const fl = W.floor(b[0], b[2], b[3] + 4), land = W.land(b[0], b[2], b[3]), wet = W.water(W.p.clone().set(b[0], b[1] + 2, b[2]));
    W.rung = null; W.p.set(b[0], Math.max(b[1], Math.min(fl, b[3])) + .5, b[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.from = null;
    for (let n = 0; n < 30 && !W.hold && !a.busy; n++) await Q.frames(1); await Q.frames(60); await Q.idle?.();
    const q = Q.pos(); out.push(`${A}>${B} box ${Q.local(A, b.slice(0, 3)).map(Math.round)} floor=${Math.round(fl - b[1])} land=${Math.round(land - b[1])} water=${Math.round(wet - b[1])} -> ${q.zone} ${q.local.map(Math.round)}`);
  }
}
return out.join('\n');
