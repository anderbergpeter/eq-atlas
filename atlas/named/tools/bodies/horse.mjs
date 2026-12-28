// A plain horse, as the white stallion of the Plane of Mischief: the unicorn without its horn.
import unicorn from './unicorn.mjs';
export default () => { const B = unicorn(); B.name = 'horse'; B.pieces = B.pieces.filter((p) => p.name !== 'horn'); delete B.slots.horn; B.slots.coat = { ...B.slots.coat, c: '#8f8c86' }; B.slots.mane = { ...B.slots.mane, c: '#4a4846' }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i])); return B; };
