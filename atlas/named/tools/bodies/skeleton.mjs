import { Body } from '../sculpt.mjs';
import { bones, personRig } from './parts.mjs';
export default function () {
  const B = new Body('skeleton', personRig(), { bone: { c: '#b9ab8c', kind: 'bone', stain: ['#4a3a26', .55] } }); B.reach = 6.2; B.far = .085; B.farTris = 700; B.aoR = .35;
  const o = { slot: 'bone', k: .012, soft: .02 }; const skull = B.piece('skull', { ...o, cell: .0115, tris: [2300, 520] }), jaw = B.piece('jaw', { ...o, cell: .0105, tris: [650, 130] }), trunk = B.piece('trunk', { ...o, cell: .016, tris: [3900, 1100] }), legs = B.piece('legs', { ...o, cell: .0145, tris: [2300, 640] }), arms = B.piece('arms', { ...o, cell: .0105, tris: [2300, 560] });
  bones({ skull, jaw, trunk, legs, arms }); return B;
}
