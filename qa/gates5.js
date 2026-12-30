const a = atlas, out = [];
for (const [A, B] of [['chardok', 'burningwood'], ['cauldron', 'kedge'], ['kedge', 'cauldron'], ['qeynos', 'qcat'], ['wakening', 'skyshrine']]) {
  for (const e of a.exits.filter((x) => x.a === A && x.b === B)) {
    const L = (p) => Q.local(A, p).map(Math.round).join(',');
    out.push(`${A}>${B} sign ${L([e.x, e.y, e.z])} gates ${(e.gates || []).map((g) => JSON.stringify({ lo: g.box && L(g.box.slice(0, 3)), hi: g.box && L(g.box.slice(3, 6)), in: g.in && L(g.in.slice(0, 3)), k: g.k, keys: Object.keys(g) })).join(' ')}`);
  }
}
return out.join('\n');
