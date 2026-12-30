import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/', z = 'velketor', a = openS3D(EQ + z + '.s3d');
console.log(a.names.filter((n) => /wld$/.test(n)).join(' '));
if (a.has('objects.wld')) { const w = parseWLD(a.get('objects.wld')); const I = w.instances(); console.log('instances', I.length, JSON.stringify(I.slice(0, 1))); for (const i of I) { const p = [-i.y, i.z, -i.x]; for (const [n, q] of [['griffan', [-138, -55, -215]]]) if (Math.hypot(p[0] - q[0], p[2] - q[2]) < 30 && Math.abs(p[1] - q[1]) < 40) console.log(n, i.name, p.map(Math.round), i.rot.map(Math.round), i.scale); } }
