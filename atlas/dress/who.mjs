// The thirteen races and fourteen classes: what they begin with, how health, mana and armor class are reckoned, and what counts for them. Known formulas, not yet compared with Project 1999.
const KEYS = ['astr', 'asta', 'aagi', 'adex', 'awis', 'aint', 'acha'], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CAP = 255; /* what the wiki of Project 1999 gives: every stat counts up to 255, and above 200 wisdom and intelligence give half as much mana */
export const soft = (x) => { const v = clamp(x, 0, CAP); return Math.min(v, 200) + Math.max(0, v - 200) / 2; };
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
// [name, bit, size (the bodies of the client are all about as tall, and are drawn by this), strength to charisma, resists that are not the common ones, body, classes]
const P = {
  HUM: ['Human', 1, 6, [75, 75, 75, 75, 75, 75, 75], {}, 'HU', 'WAR CLR PAL RNG SHD DRU MNK BRD ROG NEC WIZ MAG ENC'],
  BAR: ['Barbarian', 2, 7, [103, 95, 82, 70, 70, 60, 55], { cr: 35 }, 'BA', 'WAR ROG SHM'],
  ERU: ['Erudite', 4, 6, [60, 70, 70, 70, 83, 107, 70], { mr: 30, dr: 10 }, 'ER', 'CLR PAL SHD NEC WIZ MAG ENC'],
  ELF: ['Wood Elf', 8, 5, [65, 65, 95, 80, 80, 75, 75], {}, 'EL', 'WAR RNG DRU BRD ROG'],
  HIE: ['High Elf', 16, 6, [55, 65, 85, 70, 95, 92, 80], {}, 'HI', 'CLR PAL WIZ MAG ENC'],
  DEF: ['Dark Elf', 32, 5, [60, 65, 90, 75, 83, 99, 60], {}, 'DA', 'WAR CLR SHD ROG NEC WIZ MAG ENC'],
  HEF: ['Half Elf', 64, 5.5, [70, 70, 90, 85, 60, 75, 75], {}, 'HA', 'WAR PAL RNG DRU BRD ROG'],
  DWF: ['Dwarf', 128, 4, [90, 90, 70, 90, 83, 60, 45], { mr: 30, pr: 20 }, 'DW', 'WAR CLR PAL ROG'],
  TRL: ['Troll', 256, 8, [108, 109, 83, 75, 60, 52, 40], { fr: 5 }, 'TR', 'WAR SHD SHM'],
  OGR: ['Ogre', 512, 9, [130, 122, 70, 70, 67, 60, 37], {}, 'OG', 'WAR SHD SHM'],
  HFL: ['Halfling', 1024, 3.5, [70, 75, 95, 90, 80, 67, 50], { pr: 20, dr: 20 }, 'HO', 'WAR CLR DRU ROG'],
  GNM: ['Gnome', 2048, 3, [60, 70, 85, 85, 67, 98, 60], {}, 'GN', 'WAR CLR ROG NEC WIZ MAG ENC'],
  IKS: ['Iksar', 4096, 6, [70, 70, 90, 85, 80, 75, 55], { fr: 30, cr: 15 }, 'IK', 'WAR SHD MNK SHM NEC'] };
export const RACE = Object.fromEntries(Object.entries(P).map(([id, [name, bit, size, st, res, b, can]]) => [id, { id, name, bit, tall: size / 6, base: Object.fromEntries(KEYS.map((k, i) => [k, st[i]])), res: { mr: 25, fr: 25, cr: 25, dr: 15, pr: 15, ...res }, body: { M: b + 'M', F: b + 'F' }, can: can.split(' ') }]));
export const CLASS = Object.fromEntries(Object.entries(T).map(([id, [name, bit, more, [on, pts], hp, mind, def, two, twice, kind]]) => [id, { id, name, bit, more, on, pts, hp, mind, def, two, twice, kind, first: id === 'SHM' ? 'BAR' : 'HUM' }]));
/** one of a class and a race */
export function one(id, race) { const c = CLASS[id], p = RACE[RACE[race]?.can.includes(id) ? race : c.first], base = { ...p.base }; for (const k in c.more) base[k] += c.more[k]; base[c.on] += c.pts; return { ...c, base, folk: p.id, race: p.bit, people: p.name, body: p.body, tall: p.tall, res: p.res }; }
/** more than this on a monk's back, and the hard skin is gone */
export const LIGHT = (lv) => step([15, 14], [30, 15], [45, 16], [51, 17], [55, 18], [60, 19], [99, 20])(lv);
export function sum(W, lv, c) { const t = { ac: 0, hp: 0, mana: 0, haste: 0, weight: 0, ...c.base, ...c.res }; if (c.id === 'WAR') t.mr += lv >> 1; for (const e of W) if (e) { for (const k of ['ac', 'hp', 'mana', 'weight', ...Object.keys(c.base), ...Object.keys(c.res)]) t[k] += e[k] || 0; t.haste = Math.max(t.haste, e.haste || 0); } t.weight /= 10; const s = (k) => clamp(t[k], 0, CAP), b = lv * c.hp(lv), mage = c.kind === 'mage', skill = lv <= 50 ? Math.min(c.def[0], lv * 5 + 5) : Math.round(c.def[0] + (c.def[1] - c.def[0]) * (lv - 50) / 10), wear = lv < 50 ? Math.min(t.ac, lv * 6 + 25) : t.ac;
  t.item = t.ac; t.health = Math.floor(5 + b + b * s('asta') / 300) + t.hp; t.pool = c.mind && !(lv < 9 && /PAL|RNG|SHD/.test(c.id)) ? Math.floor(80 * lv * soft(t[c.mind]) / 425) + t.mana : 0; t.heavy = c.id === 'MNK' && t.weight > LIGHT(lv);
  const skin = mage ? Math.floor(skill / 4) + wear - 3 : Math.floor(wear * 4 / 3) + Math.floor(skill / 3) + (c.id === 'MNK' && !t.heavy ? Math.floor(lv * 13 / 10) : 0) + (c.folk === 'IKS' ? clamp(lv, 10, 35) : 0) /* the scales of an iksar */; t.armor = Math.floor((skin + (s('aagi') > 70 ? Math.floor(s('aagi') / 20) : 0) + Math.floor(skill * 400 / 225) + Math.floor(8000 * (s('aagi') - 40) / 36000)) * 1000 / 847) - (s('aagi') < 75 ? (lv < 7 ? 9 : lv < 20 ? 23 : lv < 40 ? 33 : 39) + Math.round((75 - s('aagi')) / 3) : 0); /* below 75 agility much of it is gone: the wiki has an ogre of level 60 who gets 45 AC from 66 to 75 agility and 3 from 76 to 85 */ return t; }
