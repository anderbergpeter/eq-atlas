// The pictures in the item window: our own, sculpted by tools/icons.mjs after the look of the game, not those of the game.
//   icon('Lambent Helm', item) gives a <span>. `pic` in facts.json is the number that the game gives the picture of the item; things that
// look the same in the game share one. An item without a number, or with one that is not painted yet, gets a picture of its sort.
const ORDER = [
  501, 503, 504, 505, 506, 507, 508, 509, 510, 511, 514, 516, 517, 518, 519, 520, 521, 522, 523, 524, 525, 526, 528, 529,
  530, 531, 534, 535, 538, 540, 542, 543, 544, 545, 546, 549, 551, 552, 553, 554, 555, 556, 558, 560, 563, 564, 566, 567,
  569, 572, 574, 575, 577, 578, 580, 581, 582, 584, 585, 586, 588, 590, 591, 592, 593, 595, 596, 597, 598, 600, 601, 602,
  603, 604, 606, 614, 616, 618, 619, 620, 621, 622, 624, 625, 628, 630, 631, 632, 633, 634, 635, 636, 637, 638, 640, 641,
  643, 649, 650, 651, 653, 654, 657, 658, 659, 661, 662, 663, 665, 666, 668, 670, 671, 678, 682, 691, 696, 698, 701, 702,
  704, 706, 707, 708, 709, 710, 712, 718, 722, 734, 736, 737, 738, 740, 741, 742, 743, 744, 746, 749, 751, 752, 753, 754,
  756, 758, 762, 764, 767, 769, 770, 771, 772, 776, 777, 778, 779, 782, 788, 789, 794, 798, 800, 801, 804, 805, 807, 809,
  810, 811, 813, 817, 821, 822, 826, 827, 828, 830, 833, 834, 835, 838, 839, 840, 841, 842, 844, 846, 847, 853, 854, 859,
  860, 861, 862, 863, 864, 865, 866, 867, 869, 870, 872, 879, 880, 885, 887, 890, 891, 893, 894, 895, 896, 903, 907, 918,
  920, 926, 927, 928, 929, 930, 931, 938, 940, 941, 942, 944, 945, 946, 947, 949, 950, 951, 952, 953, 954, 955, 956, 957,
  958, 959, 960, 961, 962, 963, 964, 965, 966, 967, 971, 972, 973, 974, 975, 980, 990, 999, 1002, 1003, 1004, 1005, 1040, 1044,
  1049, 1056, 1058, 1063, 1064, 1070, 1077, 1081, 1083, 1088, 1089, 1091, 1092, 1093, 1094, 1104, 1118, 1121, 1124, 1126, 1129, 1130, 1135, 1136,
  1137, 1138, 1144, 1148, 1152, 1156, 1157, 1159, 1163, 1164, 1165, 1166, 1168, 1169, 1170, 1171, 1173, 1174, 1175, 1178, 1179, 1181, 1183, 1190,
  1193, 1194, 1200, 1205, 1206, 1211, 1214, 1231, 1232, 1233, 1244, 1249,
];
const COLS = 16, ROWS = Math.ceil(ORDER.length / COLS), AT = new Map(ORDER.map((n, i) => [n, i])), SHEET = new URL('item-icons.webp' + new URL(import.meta.url).search, import.meta.url).href;
const SLOT = { HEAD: 628, FACE: 772, CHEST: 624, ARMS: 622, WRIST: 521, HANDS: 636, LEGS: 540, FEET: 633, WAIST: 564, BACK: 662, SHOULDERS: 668, FINGER: 879, EAR: 756, NECK: 1056 };
const KIND = { blade: 590, blunt: 578, bow: 1104, shield: 606, horn: 593, bag: 582, book: 789, spell: 860, key: 1081, jewel: 1056, helm: 628, armor: 624, cloak: 662, ring: 879 };

// not painted yet: the picture that comes nearest. An entry goes when its own picture is painted
const NEAR = new Map(Object.entries({ 552: [680], 582: [561, 689, 1082], 585: [599, 699, 836], 598: [909, 1146], 698: [818], 701: [823], 722: [539, 884], 743: [1067], 801: [1098, 1122], 804: [905], 813: [998, 1234], 838: [1149], 859: [820, 886], 862: [1095], 893: [646], 920: [916, 982, 985, 986, 992, 996, 1208], 951: [1069], 952: [1015], 955: [1074], 975: [583], 1003: [797, 1222], 1081: [1079], 1092: [732], 1138: [1031, 1033], 1144: [608, 609], 1156: [1006, 1018], 1157: [1075], 1200: [911, 1073, 1085, 1196, 1197] }).flatMap(([to, l]) => l.map((n) => [n, +to])));
/** the number of the picture that an item gets */
export function pic(name, item) {
  if (AT.has(item.pic)) return item.pic; if (NEAR.has(item.pic)) return NEAR.get(item.pic); if (/^(spell|key|book|bag|bow|shield|blade|blunt|horn)$/.test(item.kind)) return KIND[item.kind];
  return SLOT[(item.lines.find((l) => l.startsWith('Slot: ')) || '').slice(6).split(' ')[0]] || KIND[item.kind] || 582;
}
export function icon(name, item) {
  const i = AT.get(pic(name, item)), at = (n, of) => (n / (of - 1) * 100).toFixed(3) + '%';
  return `<span class="nf-icon" aria-hidden="true" style="background:url('${SHEET}') ${at(i % COLS, COLS)} ${at(Math.floor(i / COLS), ROWS)} / ${COLS * 100}% ${ROWS * 100}%"></span>`;
}
