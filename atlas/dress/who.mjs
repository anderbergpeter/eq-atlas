// The fourteen classes: what they begin with, how health, mana and armor class are reckoned, and what counts for them. Known formulas, not yet compared with Project 1999.
const HUMAN = { astr: 75, asta: 75, aagi: 75, adex: 75, awis: 75, aint: 75, acha: 75 }, BARB = { astr: 103, asta: 95, aagi: 82, adex: 70, awis: 70, aint: 60, acha: 55 }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CAP = 200;
const step = (...l) => (lv) => l.find(([to]) => lv < to)?.[1] ?? l.at(-1)[1];
// [name, bit, what it adds at birth, where the free points go, health a level, what mana comes from, defense at 50 and 60, two weapons from level, two strokes from level, kind]
const T = {
  WAR: ['Warrior', 1, { astr: 10, asta: 10, aagi: 5 }, ['asta', 25], step([20, 22], [30, 23], [40, 25], [53, 27], [57, 28], [60, 29], [99, 30]), '', [210, 252], 13, 15, 'tank'],
  CLR: ['Cleric', 2, { astr: 5, asta: 5, awis: 10 }, ['awis', 25], () => 15, 'awis', [200, 200], 0, 0, 'priest'],
  PAL: ['Paladin', 4, { astr: 10, asta: 5, awis: 5, acha: 10 }, ['asta', 20], step([35, 21], [45, 22], [51, 23], [56, 24], [60, 25], [99, 26]), 'awis', [210, 252], 0, 20, 'tank'],
  RNG: ['Ranger', 8, { astr: 5, asta: 10, aagi: 10, awis: 5 }, ['astr', 20], step([58, 20], [99, 21]), 'awis', [200, 200], 17, 20, 'fighter'],
  SHD: ['Shadow Knight', 16, { astr: 10, asta: 5, aint: 10, acha: 5 }, ['asta', 20], step([35, 21], [45, 22], [51, 23], [56, 24], [60, 25], [99, 26]), 'aint', [210, 252], 0, 20, 'tank'],
  DRU: ['Druid', 32, { asta: 10, awis: 10 }, ['awis', 25], () => 15, 'awis', [200, 200], 0, 0, 'priest'],
  MNK: ['Monk', 64, { astr: 5, asta: 5, aagi: 10, adex: 10 }, ['asta', 20], step([51, 18], [58, 19], [99, 20]), '', [230, 252], 1, 15, 'fighter'],
  BRD: ['Bard', 128, { astr: 5, adex: 10, acha: 10 }, ['asta', 25], step([51, 18], [58, 19], [99, 20]), 'aint', [200, 252], 17, 0, 'fighter'],
  ROG: ['Rogue', 256, { adex: 10, aagi: 10 }, ['astr', 25], step([51, 18], [58, 19], [99, 20]), '', [200, 252], 13, 16, 'fighter'],
  SHM: ['Shaman', 512, { asta: 5, awis: 10, acha: 5 }, ['awis', 25], () => 15, 'awis', [200, 200], 0, 0, 'priest'],
  NEC: ['Necromancer', 1024, { adex: 10, aint: 10 }, ['aint', 25], () => 12, 'aint', [145, 145], 0, 0, 'mage'],
  WIZ: ['Wizard', 2048, { asta: 10, aint: 10 }, ['aint', 25], () => 12, 'aint', [145, 145], 0, 0, 'mage'],
  MAG: ['Magician', 4096, { asta: 10, aint: 10 }, ['aint', 25], () => 12, 'aint', [145, 145], 0, 0, 'mage'],
  ENC: ['Enchanter', 8192, { aint: 10, acha: 10 }, ['aint', 25], () => 12, 'aint', [145, 145], 0, 0, 'mage'] };
export const CLASS = Object.fromEntries(Object.entries(T).map(([id, [name, bit, more, [on, pts], hp, mind, def, two, twice, kind]]) => { const barb = id === 'SHM', base = { ...(barb ? BARB : HUMAN) }; for (const k in more) base[k] += more[k]; base[on] += pts; return [id, { id, name, bit, base, on, pts, hp, mind, def, two, twice, kind, race: barb ? 2 : 1, people: barb ? 'Barbarian' : 'Human', body: { M: barb ? 'BAM' : 'HUM', F: barb ? 'BAF' : 'HUF' }, tall: barb ? 7 / 6 : 1, res: { mr: 25, fr: 25, cr: barb ? 35 : 25, dr: 15, pr: 15 } }]; }));
/** more than this on a monk's back, and the hard skin is gone */
export const LIGHT = (lv) => step([15, 14], [30, 15], [45, 16], [51, 17], [55, 18], [60, 19], [99, 20])(lv);
export function sum(W, lv, c) { const t = { ac: 0, hp: 0, mana: 0, haste: 0, weight: 0, ...c.base, ...c.res }; if (c.id === 'WAR') t.mr += lv >> 1; for (const e of W) if (e) { for (const k of ['ac', 'hp', 'mana', 'weight', ...Object.keys(c.base), ...Object.keys(c.res)]) t[k] += e[k] || 0; t.haste = Math.max(t.haste, e.haste || 0); } t.weight /= 10; const s = (k) => clamp(t[k], 0, CAP), b = lv * c.hp(lv), mage = c.kind === 'mage', skill = lv <= 50 ? Math.min(c.def[0], lv * 5 + 5) : Math.round(c.def[0] + (c.def[1] - c.def[0]) * (lv - 50) / 10), wear = lv < 50 ? Math.min(t.ac, lv * 6 + 25) : t.ac;
  t.item = t.ac; t.health = Math.floor(5 + b + b * s('asta') / 300) + t.hp; t.pool = c.mind && !(lv < 9 && /PAL|RNG|SHD/.test(c.id)) ? Math.floor(80 * lv * s(c.mind) / 425) + t.mana : 0; t.heavy = c.id === 'MNK' && t.weight > LIGHT(lv);
  const skin = mage ? Math.floor(skill / 4) + wear - 3 : Math.floor(wear * 4 / 3) + Math.floor(skill / 3) + (c.id === 'MNK' && !t.heavy ? Math.floor(lv * 13 / 10) : 0); t.armor = Math.floor((skin + (s('aagi') > 70 ? Math.floor(s('aagi') / 20) : 0) + Math.floor(skill * 400 / 225) + Math.floor(8000 * (s('aagi') - 40) / 36000)) * 1000 / 847); return t; }
