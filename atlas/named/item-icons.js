// The pictures in the item window: our own drawings, one for each sort of item, not those of the game.
//   icon('Lambent Helm', item) gives an svg. The sort is read out of the name, the skill and the slot; the colour out of the name.
// A drawing is [colour, parts…]; the first letter of a part says how it is filled: m the colour of the item, l light on it, d shade on it,
// g gold, w wood or leather, k black, p parchment, S a thick line in the colour, G a gold line, T a thin pale line.
const ART = {
  sword: ['steel', 'mM11 25 31 5l6-2-2 6-20 20z', 'lM11 25 31 5l6-2L13 27z', 'wM11 27l2 2-6 7-3-3z', 'gM6 22l3-2 11 11-2 3zM5.500 32a2.700 2.700 0 1 0 .01 0z'],
  dagger: ['steel', 'mM14 22 27 9l6-3-3 6-13 13z', 'lM14 22 27 9l6-3-17 18z', 'wM13 25l2 2-6 7-3-3z', 'gM9 20l3-2 10 10-2 3zM7 30a2.500 2.500 0 1 0 .01 0z'],
  axe: ['steel', 'wM5 35 27 9l3 3L8 38z', 'mM19 12c-2-4-1-8 2-11 3 3 8 5 14 4-1 5 0 10 3 14-3 2-6 3-10 2z', 'lM21 1c3 3 8 5 14 4-1 5 0 10 3 14l-3 1.500c-2-3-3-7-3-12-4 0-9-2-12-5z'],
  spear: ['steel', 'wM4 38l-2-2L26 11l3 3z', 'mM23 9 38 2 31 17l-5-3z', 'lM23 9 38 2 26 14z', 'gM21 14l3-3 5 5-3 3z'],
  claw: ['ivory', 'mM8 35C5 20 14 7 33 3c-6 6-9 12-10 20-1 8-7 13-15 12z', 'lM9 32C7 20 15 9 28 6 18 12 13 21 12 32z', 'dM8 35c8 1 14-4 15-12 0 0-3 9-15 12z'],
  whip: ['leather', 'SM8 32l8-8c6-6 14-1 17-9 3-9-9-13-13-6-3 5 2 8 6 5', 'wM3 35l9-9 3 3-9 9z', 'gM11 25l5 5-2 2-5-5z'],
  mace: ['steel', 'wM4 35 21 18l3 3L7 38z', 'mM28 1l2 4 5-2-1 5 5 2-4 3 3 5h-5l-1 5-4-4-5 3 1-5-5-2 4-3-3-5 5 1z', 'lM27 6a4.500 4.500 0 1 0 .01 0z', 'gM18 17l5 5-2 2-5-5z'],
  hammer: ['steel', 'wM4 35 22 16l3 3L7 38z', 'mM14 11 23 2l15 15-9 9z', 'lM14 11 23 2l3 3-9 9z', 'dM26 23l9-9 3 3-9 9z'],
  staff: ['blue', 'wM5 38 2 36 27 9l3 3z', 'gM23 10l3-3 7 7-3 3z', 'mM31 2a6 6 0 1 0 .01 0z', 'lM29.500 4a2 2 0 1 0 .01 0z'],
  bow: ['wood', 'SM8 4c17 1 27 11 28 28', 'TM8 4 36 32', 'wM6 33 27 12l1.500 1.500L8 35z', 'gM25 10l7-2-2 7zM5 31l4 4-4 2-2-2z'],
  helm: ['steel', 'mM8 17C8 9 13 4 20 2c7 2 12 7 12 15v15c-3 4-7 6-12 6s-9-2-12-6z', 'lM10 17c0-6 3-11 8-13-2 4-3 8-3 13v18c-2-1-4-2-5-4z', 'gM8 16h24v5H8zM18 11h4v25h-4z', 'kM10 17.700h7v1.700h-7zM23 17.700h7v1.700h-7z'],
  mask: ['ivory', 'mM6 11c8-5 20-5 28 0-1 13-6 21-14 26C12 32 7 24 6 11z', 'lM8 12c3-2 7-3 11-3-5 3-7 10-6 19-3-4-5-9-5-16z', 'kM10 17c3-2 6-1 8 1-2 3-6 3-8-1zM30 17c-3-2-6-1-8 1 2 3 6 3 8-1zM15 28c3-1 7-1 10 0-3 3-7 3-10 0z'],
  chest: ['steel', 'mM12 4 4 9 3 18l6 2-1 15c8 3 16 3 24 0l-1-15 6-2-1-9-8-5c-4 5-12 5-16 0z', 'lM12 4 4 9l-1 9 6 2c0-6 1-11 3-16zM12 14c2 1 4 2 6 2v8c-3 0-5-1-7-2z', 'dM19.200 11h1.600v26h-1.600zM9 25c7 3 15 3 22 0v2c-7 3-15 3-22 0z', 'gM12 4c4 5 12 5 16 0l2 1c-5 7-15 7-20 0z'],
  robe: ['cloth', 'mM14 3 8 6 2 24l6 2 3-8-4 19c8 3 18 3 26 0l-4-19 3 8 6-2-6-18-6-3c-3 3-9 3-12 0z', 'lM14 3 8 6 2 24l3 1 6-16-2 28H7l4-19z', 'dM18 17l-2 21h2l2-21zM24 21l3 17-2 .4-3-17z', 'gM14 3c3 3 9 3 12 0l1.500.800C23 9 17 9 12.500 3.800zM11 17c6 2 12 2 18 0l.5 3c-6 2-13 2-19 0z'],
  circlet: ['silver', 'mM3 13c4 5 8 6 11 5l6-10 6 10c3 1 7 0 11-5l-3 17c-9 4-19 4-28 0z', 'lM3 13c2 2.500 4 4 6 4.700L10 31l-4-1z', 'gM6.300 26c9 4 18 4 27.400 0l-.7 4c-9 4-17 4-26 0z', 'pM20 17a3 3 0 1 0 .01 0z'],
  sleeves: ['steel', 'mM7 4l10 2-1 15-3 15H6L3 20zM33 4 23 6l1 15 3 15h7l3-16z', 'lM7 4l3 .6L8 20l1 16H6L3 20zM23 6l3-.6.5 15L29 36h-2l-3-15z', 'gM5.500 31h8.500l-.8 5H6zM34.500 31H26l.8 5H34z'],
  bracer: ['steel', 'mM8 7c8-3 16-3 24 0l-4 27c-5 2-11 2-16 0z', 'lM11 6l4-1 1 30-4-1z', 'gM8 7c8-3 16-3 24 0l-.7 5c-7-3-15-3-22.600 0zM11.300 29c6 2 12 2 17.400 0l-.7 5c-5 2-11 2-16 0z'],
  gloves: ['leather', 'mM10 37V25L4 18c-1-3 2-4 4-3l5 5V8c0-3 3.700-3 3.700 0V5c0-3 3.800-3 3.800 0v2c0-3 3.800-3 3.800 0v3c0-3 3.700-3 3.700 0v14l-2 13z', 'dM16.400 8h.8v11h-.8zM20.200 7h.8v12h-.8zM24 10h.8v9H24z', 'gM9 31h18.500l-.8 6H10z'],
  legs: ['steel', 'mM9 4h22l3 33h-9L20 15l-5 22H6z', 'lM9 4h5l-4 33H6zM22 15l2-1 4 23h-3z', 'gM9 4h22l.4 5H8.600zM7.500 20h7l-.8 3H7.200zM25.500 20h7l.3 3h-6.700z'],
  boots: ['leather', 'mM10 3h11v21c3 3 10 3 14 8v4H9c-1-11 1-21 1-33z', 'lM10 3h4v30H9C8.500 23 10 13 10 3z', 'dM9 33h26v3.500H9z', 'gM10 3h11v4H10zM10 20h11v2.500H10z'],
  belt: ['leather', 'mM2 14c12 6 24 6 36 0v10c-12 6-24 6-36 0z', 'lM2 14c12 6 24 6 36 0v2c-12 6-24 6-36 0z', 'gM13 14h14v15H13zM17 18v7h6v-7z'],
  cloak: ['cloth', 'mM14 4h12l10 31c-10 4-22 4-32 0z', 'lM14 4h3L11 37l-7-2z', 'dM18 12l-2 26h3l1-26zM25 10l6 27-3 .7-5-27z', 'gM13 2h14v5H13z'],
  mantle: ['cloth', 'mM2 25C3 12 11 6 20 6s17 6 18 19c-4 4-9 5-14 2 0-4-8-4-8 0-5 3-10 2-14-2z', 'lM4 24C5 14 11 8 18 8c-5 3-8 9-9 19-2 0-4-1-5-3z', 'gM14 6c4 3 8 3 12 0l2 1c-5 5-11 5-16 0z'],
  ring: ['gem', 'gM20 11a13 13 0 1 0 .01 0zM20 16a8 8 0 1 1-.01 0z', 'mM13 8l3-6h8l3 6-7 8z', 'lM13 8l3-6h4v14z'],
  earring: ['gem', 'GM17 12C10 8 16 1 21 3c6 2 5 9-1 11', 'gM16 13h8v4h-8z', 'mM20 16l8 9-8 13-8-13z', 'lM20 16l-8 9 8 3z'],
  necklace: ['gem', 'GM5 4c1 15 8 21 15 21S34 19 35 4', 'gM14 22h12l3 6H11z', 'mM20 23l7 6-7 10-7-10z', 'lM20 23l-7 6 7 2z'],
  shield: ['steel', 'gM20 1c6 3 11 4 17 4 0 17-5 28-17 34C8 33 3 22 3 5c6 0 11-1 17-4z', 'mM20 5c4 2 9 3 13.500 3.200C33 21 29 30 20 35 11 30 7 21 6.500 8.200 11 8 16 7 20 5z', 'lM20 5v30C11 30 7 21 6.500 8.200 11 8 16 7 20 5z', 'gM20 14a5 5 0 1 0 .01 0z'],
  horn: ['ivory', 'mM3 26c14 0 21-8 22-23l12 5c-2 19-15 29-33 27z', 'lM3 26c14 0 21-8 22-23l4 2C27 21 18 29 3 29z', 'gM25 3l12 5-.6 4-12-5zM9 25.500l3-.7 2 9-3 .7z'],
  lute: ['wood', 'wM20 19 34 3l3 3-14 16z', 'mM21 17c7 6 4 13-3 18S2 37 4 27s11-15 17-10z', 'kM15 23a3.500 3.500 0 1 0 .01 0z', 'TM10 32 34 6M12 34 36 7', 'gM32 2l3-1 4 4-1 3z'],
  drum: ['wood', 'mM5 11h30l-3 22c-7 4-17 4-24 0z', 'TM7 14l6 21 5-20 5 20 5-20 4 18', 'pM20 5c9 0 16 3 16 6.500S29 18 20 18 4 15 4 11.500 11 5 20 5z'],
  bag: ['leather', 'mM13 13C6 18 3 25 3 30c0 6 7 8 17 8s17-2 17-8c0-5-3-12-10-17z', 'lM13 13C6 18 3 25 3 30c0 3 2 5 5 6-1-8 2-16 8-23z', 'mM14 10 10 3c7 2 13 2 20 0l-4 7z', 'gM12 9.500h16V14H12z'],
  book: ['leather', 'pM9 7h26v29H9z', 'mM5 4h26v29H5z', 'lM5 4h5v29H5z', 'gM14 10h13v2H14zM14 25h13v2H14zM20.500 14l4 4.500-4 4.500-4-4.500z'],
  scroll: ['parchment', 'mM9 6h24v27H9z', 'lM9 6h5v27H9z', 'mM5 3h28c4 0 4 6 0 6H5C1 9 1 3 5 3zM9 31h26c4 0 4 6 0 6H9c-4 0-4-6 0-6z', 'kM15 13h13v1.200H15zM15 17h13v1.200H15zM15 21h13v1.200H15zM15 25h8v1.200h-8z'],
  key: ['gold', 'mM11 17a9 9 0 1 0 .01 0zM11 21.500a4.500 4.500 0 1 1-.01 0z', 'mM16 21 32 5l3 3-16 16zM27 10l3-3 6 6-3 3zM22 15l3-3 5 5-3 3z', 'lM16 21 32 5l1 1-16 16z'],
  gem: ['gem', 'mM10 7h20l8 10-18 20L2 17z', 'lM10 7h10l-7 10H2zM13 17h7v20z', 'dM30 7l8 10H27zM27 17h11L20 37z'],
  tear: ['gem', 'mM20 2c8 11 12 17 12 23a12 12 0 0 1-24 0C8 19 12 13 20 2z', 'lM19 8c-5 8-8 13-8 18 0 3 1 5 3 7-1-8 0-16 5-25z', 'dM32 25a12 12 0 0 1-17 11c9 0 14-5 17-11z'],
  scale: ['green', 'mM11 3h18v13c0 5-4 8-9 10-5-2-9-5-9-10z', 'mM2 15h18v12c0 5-4 8-9 10-5-2-9-5-9-10z', 'mM20 15h18v12c0 5-4 8-9 10-5-2-9-5-9-10z', 'lM11 3h5v20c-3-2-5-4-5-7zM2 15h5v19c-3-2-5-4-5-7zM20 15h5v19c-3-2-5-4-5-7z', 'dM19.200 15h1.600v13h-1.600z'],
  meat: ['meat', 'mM5 23C4 11 14 4 24 7c10 3 13 13 7 20S6 36 5 23z', 'lM8 22C8 13 16 8 23 10c-7 2-11 8-11 17-2-1-4-3-4-5z', 'pM24 17a4.500 4.500 0 1 0 .01 0z'],
  skull: ['ivory', 'mM20 3c10 0 16 6 16 14 0 5-2 8-6 10v8H10v-8c-4-2-6-5-6-10C4 9 10 3 20 3z', 'lM18 4C10 6 7 12 9 21l1 6c-4-2-6-5-6-10C4 10 9 4 18 4z', 'kM13 15a4.200 4.200 0 1 0 .01 0zM27 15a4.200 4.200 0 1 0 .01 0zM20 23l2 5h-4zM15 30h1.300v5H15zM19.300 30h1.300v5h-1.300zM23.600 30h1.300v5h-1.300z'],
  flask: ['water', 'wM16 2h8v5h-8z', 'pM15 7h10v7c6 3 9 8 9 13 0 7-6 11-14 11S6 34 6 27c0-5 3-10 9-13z', 'mM8 24h24c2 8-4 12-12 12S6 32 8 24z', 'lM9 25h4c-1 4 0 7 2 10-5-2-7-5-6-10z'],
  herb: ['green', 'mM20 37C6 30 6 14 20 3c14 11 14 27 0 34z', 'lM19 6C9 15 9 27 19 35z', 'dM19.300 8h1.400v31h-1.400z'],
  heart: ['red', 'mM20 36C8 27 3 21 3 14 3 5 15 3 20 11 25 3 37 5 37 14c0 7-5 13-17 22z', 'lM6 14c0-5 5-7 9-5-4 4-4 10-1 17-5-4-8-8-8-12z', 'dM37 14c0 7-5 13-17 22 8-9 12-15 17-22z'],
  eye: ['gold', 'pM1 20C9 6 31 6 39 20 31 34 9 34 1 20z', 'mM20 11a9 9 0 1 0 .01 0z', 'kM20 12c3 4 3 12 0 16-3-4-3-12 0-16z', 'lM16 14a2 2 0 1 0 .01 0z'],
  orb: ['blue', 'mM20 4a16 16 0 1 0 .01 0z', 'lM14 8c5-1 7 2 4 5s-8 5-9 2 2-6 5-7z', 'dM36 20a16 16 0 0 1-27 11c12 3 22-1 27-11z'],
  stone: ['stone', 'mM8 12 18 4l13 4 6 13-7 12-16 3L3 27z', 'lM8 12 18 4l2 10-9 8-8 5z', 'dM20 14l11-6 6 13-7 12zM11 22l9-8 10 19-16 3z']
};
const TINT = { steel: '#a9b1ba', ivory: '#ded3b4', leather: '#8a5a34', wood: '#96643a', cloth: '#5a6390', gem: '#6aa7dc', gold: '#dcae4c', parchment: '#d8c493', meat: '#a8463c', water: '#4c93b8', stone: '#87847c', red: '#c23a2c', blue: '#3d6fd0', green: '#3f9148', black: '#3b3b46', white: '#e9ecef', yellow: '#dfc23e', purple: '#8c50b4', orange: '#e07a2c', silver: '#c9d2da', velium: '#86c1dd' };
const HUE = [[/\bhide\b|leather|suede|\bskin\b/, 'leather'], [/velium|ice|frost|frozen/, 'velium'], [/crimson|\bred\b|ruby|blood|flame|fire/, 'red'], [/lava|ember|smolder|topaz/, 'orange'], [/emerald|green|jade|poison|glade/, 'green'], [/cobalt|blue|sapphire|water|\bsea\b/, 'blue'], [/black|onyx|night|shadow/, 'black'], [/white|diamond|pearl/, 'white'], [/platinum|silver|mithril/, 'silver'], [/gold/, 'gold'], [/jaundice|yellow|chrysolite/, 'yellow'], [/amethyst|violet|purple|runed/, 'purple']];
// what the name says comes first, then the skill, then the slot
const NAME = [[/ tear$/, 'tear'], [/scales?$|carapace/, 'scale'], [/\bmeat\b/, 'meat'], [/'s head$/, 'skull'], [/heart$/, 'heart'], [/\beye\b/, 'eye'], [/canteen|pod of/, 'flask'], [/powder|sack/, 'bag'], [/hops|phalloide/, 'herb'], [/strings|\bwhip\b/, 'whip'], [/^prayers|^writ/, 'scroll'], [/scarab legs|\bteeth\b|\btooth$|\bfang\b|\bclaw\b(?! main)|\bdragonclaw\b|\bspine\b(?! staff)|stinger|'s horn$|horn of hsagra/, 'claw'], [/\blute\b/, 'lute'], [/drums?\b/, 'drum'], [/\borb\b|sphere|pulsating/, 'orb'], [/marble|diamond|sapphire|chrysolite|emerald$|opal$|ruby$|topaz$|jaundice gem|coral/, 'gem']];
const HELD = [[/\baxe\b/, 'axe'], [/spear|lance|trident/, 'spear'], [/hammer|maul|sledge|rock\b|facesmasher|skullcrusher|rocksmasher/, 'hammer'], [/staff|\brod\b|cane|crook|\bwand\b|stick|shovel/, 'staff'], [/fist/, 'gloves']];
const SLOT = { HEAD: 'helm', FACE: 'mask', CHEST: 'chest', ARMS: 'sleeves', WRIST: 'bracer', HANDS: 'gloves', LEGS: 'legs', FEET: 'boots', WAIST: 'belt', BACK: 'cloak', SHOULDERS: 'mantle', FINGER: 'ring', EAR: 'earring', NECK: 'necklace' };
const KIND = { blade: 'sword', blunt: 'mace', bow: 'bow', shield: 'shield', horn: 'horn', bag: 'bag', book: 'book', spell: 'scroll', key: 'key' };

/** the sort of an item: the name of a drawing */
export function sort(name, item) {
  const n = name.toLowerCase(), of = (l) => l.find(([r]) => r.test(n))?.[1], line = (w) => (item.lines.find((l) => l.startsWith(w)) || '').slice(w.length), slot = line('Slot: ').split(' ')[0];
  if (/^(spell|key|book|bag|bow)$/.test(item.kind)) return KIND[item.kind];
  if (/\brobes?\b|\btunic\b/.test(n)) return 'robe'; if (/circlet|crown|headband|diadem|tiara/.test(n)) return 'circlet';
  if (SLOT[slot] && item.kind !== 'shield') return SLOT[slot];
  return of(NAME) || (/^bl/.test(item.kind) && (of(HELD) || (/Piercing/.test(line('Skill: ')) && 'dagger'))) || KIND[item.kind] || 'stone';
}
const mix = (c, to, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
export function icon(name, item) {
  const s = sort(name, item), [own, ...parts] = ART[s], n = name.toLowerCase(), c = TINT[(!/^(scroll|key|meat)$/.test(s) && HUE.find(([r]) => r.test(n))?.[1]) || own];
  const fill = { m: 'url(#nf-m)', l: `${mix(c, 255, .6)}" fill-opacity=".5" stroke="none`, d: `${mix(c, 0, .7)}" fill-opacity=".5" stroke="none`, g: 'url(#nf-g)', w: '#7a4f2c', k: '#0c0a08', p: '#dfd2ae' }, line = { S: `${c}" stroke-width="3.4`, G: '#d8ab4a" stroke-width="2.4', T: '#d9d2bd" stroke-width=".8' };
  const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  return `<svg class="nf-icon" viewBox="-1 -1 42 42" aria-hidden="true">${grad('nf-m', mix(c, 255, .28), mix(c, 0, .48))}${grad('nf-g', '#f3d68a', '#8a5c1c')}<g fill-rule="evenodd" stroke="#120e0a" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round">${parts.map((p) => line[p[0]] ? `<path d="${p.slice(1)}" fill="none" stroke="${line[p[0]]}"/>` : `<path d="${p.slice(1)}" fill="${fill[p[0]]}"/>`).join('')}</g></svg>`;
}
