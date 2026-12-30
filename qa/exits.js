// what the page knows of the ways between zones that lie in the open
const a = atlas, W = a.W.zones, out = a.exits.filter((e) => W[e.a]?.kind === 'surface' || W[e.b]?.kind === 'surface');
return { n: a.exits.length, surface: out.length, keys: Object.keys(a.exits[0]), both: out.filter((e) => W[e.a]?.kind === 'surface' && W[e.b]?.kind === 'surface').length, sample: out.slice(0, 3).map((e) => ({ a: e.a, b: e.b, k: e.k, x: Math.round(e.x), y: Math.round(e.y), z: Math.round(e.z), gates: e.gates?.length })) };
