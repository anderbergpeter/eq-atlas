// The thirteen races and fourteen classes: what they begin with, how health, mana and armor class are reckoned, and what counts for them. The limits are those the players and the developer of Project 1999 have written down (its wiki: Game Mechanics, Statistics, Haste Guide); what nobody has measured is called a guess. Measured by players, a thousand blows each time (forum of Project 1999, threads 444022 and 438517): below the limit worn AC helps every class as much, a shaman's limit lies between 223 and 235, a shadow knight still gains up to 300, and a shield in the hand lifts it.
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
/** the points one shared out oneself when the character was made, as seven signs for a link. Nothing, when nobody has said how it was */
export const sown = (c, own) => !own || KEYS.every((k) => !own[k]) ? '' : KEYS.map((k) => (own[k] || 0).toString(36)).join(''), reap = (t, c) => { const o = {}; let n = 0; KEYS.forEach((k, i) => { const v = parseInt(t?.[i], 36) || 0; if (v) o[k] = v; n += v; }); return t?.length === 7 && n <= c.pts ? o : null; };
/** one of a class and a race. `own`: how the free points were shared out. None are counted until one has said it: a guess looked like a fault in the numbers */
export function one(id, race, own) { const c = CLASS[id], p = RACE[RACE[race]?.can.includes(id) ? race : c.first], base = { ...p.base }; for (const k in c.more) base[k] += c.more[k]; if (own) for (const k of KEYS) base[k] += own[k] || 0; return { ...c, base, folk: p.id, race: p.bit, people: p.name, body: p.body, tall: p.tall, res: p.res }; }
/** more than this on a monk's back, and the hard skin is gone */
export const LIGHT = (lv) => step([15, 14], [30, 15], [45, 16], [51, 17], [55, 18], [60, 20], [99, 24])(lv);
// ---- the limits
/** worn AC counts in full up to the first number, and above it only the share that comes second: measured for the shaman and roughly for the shadow knight; the others follow from their kind of armor, which is a guess */
const FULL = { WAR: [300, .45], PAL: [300, .33], SHD: [300, .33], CLR: [300, .23], BRD: [300, .23], RNG: [225, .23], ROG: [225, .23], SHM: [225, .23], DRU: [225, .17], MNK: [225, .17] }, CLOTH = [150, .06];
/** at low levels no more worn AC than this counts at all */
export const most = (lv) => lv < 50 ? lv * 6 + 25 : Infinity;
/** where worn AC begins to count for less: a shield lifts it by its own AC. And the share that is left above */
export const full = (c, shield = 0) => { const [a, b] = FULL[c.id] || CLOTH; return { at: a + shield, part: b }; };
/** all haste together, from things, spells and songs, stops here */
export const HASTE = step([31, 50], [51, 74], [55, 84], [60, 94], [99, 100]);
/** the fastest spell others of one's own level can put on one */
export const SPELL = step([16, 0], [24, 30], [39, 40], [49, 50], [53, 60], [58, 64], [99, 70]);
/** a weapon never does more than this at low levels, whatever is written on it */
export const cut = (c, lv) => [[10, 14, 30, 60, 100], [9, 12, 20, 26, 40], [6, 10, 12, 18, 20]][c.kind === 'priest' ? 1 : c.kind === 'mage' ? 2 : 0][Math.min(4, Math.floor(lv / 10))];
/** what agility does to be missed: little by little, but for one great step at 75, and nothing above 200. The game counts in whole steps of five; `even` shares each step out over its points, so that one point of agility is worth its part of the next step and not nothing */
const dodge = (a, lv, even) => { const way = (200 - Math.min(200, a)) / 5, far = even ? way : Math.floor(way); return (even ? (x) => x : Math.trunc)(a < 40 ? 25 * (a - 40) / 40 : a < 60 ? 0 : 2 * ((a < 75 ? 28 : lv < 7 ? 35 : lv < 20 ? 55 : lv < 40 ? 70 : 80) - far) / 3); };
/** the skills that count: `def`ense, `off`ense, and the one with the weapon in hand, by its kind (45: the bare hands). Full for the level, unless one has written down one's own (`c.train`, for the level it was written at). A bard of level 55 on Project 1999 was seen with 235, 229 and 225, so these rise faster past 50 than one had thought; for the other classes it is a guess */
export const ARMS = { 0: '1H Slashing', 1: '2H Slashing', 2: 'Piercing', 3: '1H Blunt', 4: '2H Blunt', 35: 'Piercing', 45: 'Hand to Hand' }, armed = (e, c) => e?.damage && (e.itemtype || 0) in ARMS ? e.itemtype === 35 ? 2 : e.itemtype || 0 : 45;
export function able(c, lv, arm) { const pure = /WAR|MNK|ROG/.test(c.id), fights = /tank|fighter/.test(c.kind), old = Math.min(c.def[0], lv * 5 + 5), def = lv <= 50 ? old : c.def[0] === 200 && c.def[1] === 252 ? Math.min(252, 200 + 7 * (lv - 50)) : Math.round(c.def[0] + (c.def[1] - c.def[0]) * (lv - 50) / 10), hit = fights ? lv <= 50 ? Math.min(200, lv * 5 + 5) : Math.min(pure ? 250 : 225, 200 + 5 * (lv - 50)) : c.kind === 'priest' ? Math.min(c.id === 'SHM' ? 200 : 175, lv * 4 + 4) : Math.min(110, lv * 3), off = fights && lv > 50 ? Math.min(252, 200 + 7 * (lv - 50)) : hit, most = { def, off, arm: arm === 45 && c.id !== 'MNK' ? Math.min(fights ? 100 : 75, hit) : hit }, own = c.train?.lv === lv ? c.train : {}; return { def: own.def ?? def, off: own.off ?? off, arm: own[arm] ?? most.arm, most, sure: own.off != null && own[arm] != null }; }
/** ATK as the window of the game shows it. Right to the point for that bard with bare hands (564) and with a sword (981) */
export const attack = (t, s) => Math.floor((7 + s.off + 2 * s.arm + (t.astr >= 75 ? Math.floor((2 * clamp(t.astr, 0, CAP) - 150) / 3) : 0) + (t.atk || 0)) * 1000 / 744);
/** how hard one hits: skill with the weapon, strength above 75 and attack, and what level and class make of it. `top`: how far above the plain hit it can come, `pull`: how much strength one can use before the hardest hit stops growing */
export function force(t, lv, c) { const pure = /WAR|MNK|ROG/.test(c.id), fights = /tank|fighter/.test(c.kind), skill = able(c, lv, t.arm ?? 0).arm, str = clamp(t.astr, 0, CAP), w = skill + Math.max(0, (2 * str - 150) / 3) + (t.atk || 0), k = lv < 51 ? 0 : lv < 56 ? 1 : lv < 60 ? 2 : 3, top = fights ? [110, 145, 165, pure ? 185 : 170][k] : 110, off = fights ? [80, 80, 70, 65][k] : 80, often = [.51, .65, .72, .77][k], B = Math.max(10, (w - off) / 2), more = w > 115 ? often * (B <= top ? B / 2 : top - top * top / (2 * B)) / 100 : 0, foe = lv < 15 ? lv * 3 : Math.min(200, lv * 4.1 - 15), roll = clamp(10.5 + 4 * Math.log2(w / foe), 2, 19.5) / 10;
  return { hit: roll * (1 + more), pull: Math.ceil(((2 * top + off - skill - (t.atk || 0)) * 3 + 150) / 2) }; }
/** what each blow of the main hand gets on top, for those who fight, from level 28: more with both hands, and most with a slow weapon */
export function bonus(c, lv, e) { if (lv < 28 || !/tank|fighter/.test(c.kind)) return 0; const b = 1 + Math.floor((lv - 28) / 3), d = e?.delay || 0; if (![1, 4, 35].includes(e?.itemtype)) return b; if (d <= 27) return b + 1; const up = lv < 30 ? 0 : Math.floor((lv - 30) / 5) + 1 + (lv > 50 ? 1 + Math.floor((lv - 50 + (lv > 59 ? 4 : lv > 58 ? 3 : lv > 56 ? 2 : lv > 54 ? 1 : 0)) * d / 40) : 0); return b + up + (d < 40 ? 0 : Math.floor((d - 40) / 3) + 1 + (d >= 45 ? 2 : d >= 43 ? 1 : 0)); }
const ATTACK = { 'Belt of Dwarf Slaying': 10, 'Blazing Gauntlets of Fennin Ro': 6 };
/** all that is worn, added up. `armor` is the number the game shows, `guard` what is left of it when the limits are counted in: only that is worth points */
export function sum(W, lv, c) { const t = { ac: 0, hp: 0, mana: 0, haste: 0, weight: 0, atk: 0, shield: 0, ...c.base, ...c.res }; if (c.id === 'WAR') t.mr += lv >> 1;
  for (const e of W) if (e) { for (const k of ['ac', 'hp', 'mana', 'weight', ...Object.keys(c.base), ...Object.keys(c.res)]) t[k] += e[k] || 0; t.haste = Math.max(t.haste, e.haste || 0); t.atk += ATTACK[e.n] || 0; if (e.itemtype === 8) t.shield = Math.max(t.shield, e.ac || 0); }
  t.weight /= 10; t.haste = Math.min(t.haste, HASTE(lv)); const s = (k) => clamp(t[k], 0, CAP), b = lv * c.hp(lv), mage = c.kind === 'mage', skill = able(c, lv, 0).def, F = full(c, t.shield), low = Math.min(t.ac, most(lv)), agi = s('aagi');
  t.item = t.ac; t.counts = low > F.at ? F.at + (low - F.at) * F.part : low; t.health = Math.floor(5 + b + b * s('asta') / 300) + t.hp; t.pool = c.mind && !(lv < 9 && /PAL|RNG|SHD/.test(c.id)) ? Math.floor(80 * lv * soft(t[c.mind]) / 425) + t.mana : 0; t.heavy = c.id === 'MNK' && Math.floor(t.weight) > LIGHT(lv);
  const quick = c.id === 'ROG' && lv >= 30 && agi > 75 ? Math.min(12, Math.floor((lv - 26) * (agi < 80 ? 1 : agi < 85 ? 2 : agi < 90 ? 3 : agi < 100 ? 4 : 5) / 4)) : 0, even = quick && Math.min(12, (lv - 26) * (agi < 90 ? 1 + (agi - 75) / 5 : Math.min(5, 4 + (agi - 90) / 10)) / 4), rest = (mage ? Math.floor(skill / 2) : Math.floor(skill / 3) + (c.id === 'MNK' ? Math.floor((lv + 5) * 4 / 3 * clamp(1 - Math.max(0, Math.floor(t.weight) - LIGHT(lv)) / 15, 0, 1)) : 0)) + (c.folk === 'IKS' ? clamp(lv, 10, 35) : 0) /* the scales of an iksar */ + Math.floor(skill * 400 / 225), shown = (x, nimble) => ((mage ? x : x * 4 / 3) + rest + nimble) * 1000 / 847;
  t.armor = Math.floor(shown(mage ? t.ac : Math.floor(t.ac * 4 / 3) * 3 / 4 + 1e-6, quick + (agi > 70 ? Math.floor(agi / 20) : 0) + dodge(agi, lv))); t.guard = shown(t.counts, even + (agi > 70 ? agi / 20 : 0) + dodge(agi, lv, true)); return t; }
