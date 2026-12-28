// The pictures in the item window: our own, sculpted by tools/icons.mjs after the look of the game, not those of the game.
//   icon('Lambent Helm', item) gives a <span>. `pic` in facts.json is the number that the game gives the picture of the item; things that
// look the same in the game share one. An item without a number, or with one that is not painted yet, gets a picture of its sort.
const ORDER = [
  501, 503, 505, 506, 507, 508, 510, 511, 514, 516, 517, 518, 519, 520, 521, 522, 523, 525, 528, 529, 530, 531, 534, 538,
  540, 542, 543, 544, 545, 546, 549, 551, 558, 560, 563, 564, 567, 569, 572, 574, 575, 577, 578, 581, 582, 584, 588, 590,
  592, 593, 595, 596, 597, 601, 602, 604, 606, 614, 616, 619, 620, 621, 622, 624, 625, 628, 630, 631, 632, 633, 634, 635,
  636, 638, 641, 657, 658, 659, 661, 662, 665, 666, 668, 670, 671, 678, 691, 706, 718, 722, 734, 738, 740, 741, 742, 746,
  749, 752, 753, 754, 756, 758, 762, 764, 767, 769, 770, 771, 772, 776, 777, 778, 779, 782, 789, 798, 800, 801, 805, 807,
  810, 811, 817, 821, 822, 830, 838, 840, 841, 842, 844, 847, 853, 859, 860, 861, 865, 872, 879, 880, 885, 887, 890, 891,
  895, 903, 907, 918, 920, 927, 928, 931, 938, 940, 951, 953, 954, 956, 957, 958, 960, 961, 962, 963, 964, 965, 966, 971,
  972, 973, 974, 975, 980, 990, 999, 1002, 1003, 1040, 1044, 1049, 1056, 1058, 1063, 1064, 1077, 1081, 1083, 1088, 1089, 1104, 1118, 1124,
  1126, 1129, 1130, 1136, 1138, 1144, 1148, 1152, 1163, 1164, 1165, 1166, 1168, 1169, 1170, 1171, 1173, 1174, 1175, 1178, 1179, 1181, 1183, 1190,
  1193, 1194, 1205, 1206, 1211, 1214, 1231, 1232, 1233, 1244, 1249,
];
const COLS = 16, ROWS = Math.ceil(ORDER.length / COLS), AT = new Map(ORDER.map((n, i) => [n, i])), SHEET = new URL('item-icons.webp' + new URL(import.meta.url).search, import.meta.url).href;
const SLOT = { HEAD: 628, FACE: 772, CHEST: 624, ARMS: 622, WRIST: 521, HANDS: 636, LEGS: 540, FEET: 633, WAIST: 564, BACK: 662, SHOULDERS: 668, FINGER: 879, EAR: 756, NECK: 1056 };
const KIND = { blade: 590, blunt: 578, bow: 1104, shield: 606, horn: 593, bag: 582, book: 789, spell: 860, key: 1081, jewel: 1056, helm: 628, armor: 624, cloak: 662, ring: 879 };

/** the number of the picture that an item gets */
export function pic(name, item) {
  if (AT.has(item.pic)) return item.pic; if (/^(spell|key|book|bag|bow|shield|blade|blunt|horn)$/.test(item.kind)) return KIND[item.kind];
  return SLOT[(item.lines.find((l) => l.startsWith('Slot: ')) || '').slice(6).split(' ')[0]] || KIND[item.kind] || 582;
}
export function icon(name, item) {
  const i = AT.get(pic(name, item)), at = (n, of) => (n / (of - 1) * 100).toFixed(3) + '%';
  return `<span class="nf-icon" aria-hidden="true" style="background:url('${SHEET}') ${at(i % COLS, COLS)} ${at(Math.floor(i / COLS), ROWS)} / ${COLS * 100}% ${ROWS * 100}%"></span>`;
}
