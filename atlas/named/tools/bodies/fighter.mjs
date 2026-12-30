// Men of the towns who go armed, after what the game shows on them. gear:
// `cuirass` (tooled leather, golden brown, with ribs down the short sleeves) and `banded` (dark leather trousers, sewn across): thieves, bards and hunters;
// `hauberk` (a long coat of rings with a leather hem and two gold studs at the neck) and `mailhose`: the men of the north;
// `chain` (a shirt of rings with short sleeves), `trousers` (dark and plain), `greaves`: the sturdier ones; `belt`, `bracers`, `shoes`, `boots`;
// `gi` (wide hose to below the knee and bands of the same cloth round the arms) and `harness` (straps over the bare breast): the monks.
// Hair: `short`, `mane`, `bowl`; `beard`, `tache`, `goatee`; `elf` ears.
import { add, sub, mul, norm, lerp, clamp, smooth, egg, limb, tube } from '../sculpt.mjs';
import { townsman } from './townsman.mjs';
import { X, both } from './folkkit.mjs';
import { wear, front, boots, cuff } from './wearkit.mjs';
import { kit, cloth, layers, bands, stroke, strip } from './dresskit.mjs';
export default () => {
  const B = strip(townsman('fighter', { body: { rear: .5, slope: .18, m: .30, w: .70 }, J: { sh: [.555, 5.09, -.03] } }), ['short', 'mane', 'bowl', 'beard', 'tache', 'goatee', 'elf'], {
    leather: { c: '#6a4218', kind: 'leather', grain: 1.7 }, dark: { c: '#17161a', kind: 'leather', grain: 1.7 }, mail: { c: '#4e5658', kind: 'scale', grain: 3.2 }, trousers: { c: '#1a1b1e', kind: 'cloth', grain: 1.8 }, belt: { c: '#2e1c10', kind: 'leather', grain: 3 }, brass: { c: '#a8843c', kind: 'metal', rough: .36 }, steel: { c: '#7c8084', kind: 'metal', rough: .38 }, shoe: { c: '#100e0e', kind: 'leather', grain: 3 } });
  const K = kit(B), S = B.S, J = B.J, col = (x, z) => 5.52 - (z > 0 ? .06 : 0);
  // ---------- tooled leather: the lines of the breast, the belly and the ribs, as they are pressed into it ----------
  const tool = (p) => { const back = p[2] < 0, s = Math.max(stroke([[0, 4.62], [.10, 4.55], [.26, 4.56], [.38, 4.74]], .036)(p), stroke([[0, 5.3], [0, 3.7]], .030)(p), stroke([[0, 4.30], [.17, 4.28]], .032)(p), stroke([[0, 4.06], [.17, 4.04]], .032)(p), stroke([[.19, 4.48], [.20, 4.1], [.13, 3.75]], .034)(p), stroke([[.24, 4.40], [.40, 4.30]], .026)(p), stroke([[.24, 4.22], [.40, 4.12]], .026)(p), stroke([[.06, 5.24], [.20, 5.02], [.34, 5.12]], .030)(p)); const a = Math.abs(p[0]), arm = smooth(.54, .60, a), u = p[1] / .135, e = Math.abs(u - Math.floor(u) - .5), r = back && !arm ? .4 * smooth(.30, .44, e) : 0; return 1 - .62 * Math.max(s * (1 - arm), r, arm * smooth(.20, .42, e)); };
  const Cu = K.top('cuirass', 'leather', 'cuirass', { g: .046, y0: 3.60, sleeve: 1.12, neck: col, loose: false, puff: [.168, .160], tris: [11000, 2000], paint: layers(cloth(.84, .46, 3), tool) });
  const Bs = K.piece('studs', 'brass', 'cuirass', { cell: .012, tris: [1600, 300], k: 0, paint: wear(6, .8, .5) }); for (const q of [-1, 1]) for (const [x, y] of [[.10, 4.17], [.10, 3.93], [.30, 4.88], [.13, 4.78], [.07, 5.10]]) Bs.add(egg([q * x, y, front(Cu, q * x, y)], [.026, .026, .016]), y > 4.3 ? 'chest' : 'spine');
  K.legs('banded', 'dark', 'banded', { y0: .30, wide: [.255, .195, .130], g: .030, crease: .018, tris: [7600, 1400], paint: layers(cloth(.86, .56, 4), (p) => { const u = p[1] / .23 + .5 * Math.abs(Math.abs(p[0]) - .34), e = Math.abs(u - Math.floor(u) - .5); return 1 + 1.7 * smooth(.20, .06, e); }) });
  // ---------- mail ----------
  const Ch = K.top('chain', 'mail', 'chain', { g: .050, y0: 3.42, sleeve: .82, neck: (x, z) => 5.44 - (z > 0 ? .26 * Math.max(0, 1 - Math.abs(x) / .18) : 0), puff: [.190, .205], crease: .014, tris: [7000, 1300], paint: cloth(.76, .44) }); void Ch;
  const Ha = K.top('hauberk', 'mail', 'hauberk', { g: .056, y0: 3.50, sleeve: 1.72, neck: (x, z) => 5.54 - (z > 0 ? .04 : 0), puff: [.190, .195], crease: .012, tris: [8200, 1500], paint: layers(cloth(.76, .44), (p) => p[1] > 5.10 && Math.abs(p[0]) < .62 ? .5 : 1) });
  const Hs = K.skirt('hauberk-skirt', 'mail', 'hauberk', { y1: 3.74, y0: 2.42, w: [.58, .72], d: [.45, .60], folds: .014, tris: [4200, 820], paint: (p) => { const v = .76 + .4 * Math.sin(p[1] * 3) * .1, e = smooth(2.56, 2.50, p[1]); return [v * (1 - .55 * e), v * (1 - .74 * e), v * (1 - .84 * e)]; } });
  Hs.uv = undefined; Hs.add((x, y, z) => Math.max(S.d(x, y, z) - .085, y - 3.74, 2.42 - y, K.arm(x, y, z)), K.thighs, .05);
  const Hb = K.piece('neck-studs', 'brass', 'hauberk', { cell: .014, tris: [700, 140], k: 0, paint: wear(6, .9, .5) }); for (const q of [-1, 1]) Hb.add(egg([q * .25, 5.02, front(Ha, q * .25, 5.02) + .002], [.092, .066, .034]), 'chest');
  K.legs('mailhose', 'mail', 'mailhose', { y0: .32, wide: [.250, .190, .130], g: .032, crease: .010, tris: [5600, 1040], paint: layers(cloth(.72, .44), (p) => 1 - .5 * smooth(.05, .03, Math.abs(p[1] - 1.72))) });
  K.legs('trousers', 'trousers', 'trousers', { y0: .40, wide: [.285, .225, .160], g: .032, crease: .046, tris: [5000, 940], paint: cloth(.70, .56) });
  const Gr = K.piece('greaves', 'steel', 'greaves', { cell: .019, tris: [3400, 640], k: .02, paint: layers(cloth(.70, .5, 5), bands(.16, .10, .45, .01)) }); both((q, z) => { const k = X(q, J.knee), a = X(q, J.ankle); cuff(Gr, k, a, .46, .98, .215, .185, 'shin' + z); });
  // ---------- the monks: bare to the waist, with straps over the breast, wide hose to below the knee and bands round the arms ----------
  const Gi = K.legs('gi', 'trousers', 'gi', { y0: 1.12, wide: [.290, .245, .205], g: .034, crease: .046, tris: [5200, 980], paint: layers(cloth(.70, .52), (p) => 1 + .22 * smooth(1.52, 1.46, p[1]) - .4 * smooth(.03, .012, Math.abs(p[1] - 1.50))) });
  const Hr = K.piece('harness', 'belt', 'harness', { cell: .013, tris: [2600, 480], k: .01, paint: wear(5, .7, .6) }); K.on(Hr, S, .020, (x, y, z) => Math.max(Math.abs(Math.abs(x) - .235) - .036, 4.54 - y, K.arm(x, y, z))); K.girdle(Hr, [S], .014, .020, 4.52, 4.61, 'chest'); K.girdle(Hr, [Gi, S], .016, .024, 3.66, 3.80); K.ring(Hr, 'arm', .52, .055, .016);
  const Wr = K.piece('armwraps', 'trousers', 'gi', { cell: .014, tris: [3000, 560], k: 0, paint: layers(cloth(.80, .4, 5), bands(.075, .16, .45, .01)) }); K.ring(Wr, 'arm', 1.62, .24, .024);
  const Be = K.piece('belt', 'belt', 'belt', { cell: .017, tris: [2200, 420], k: 0, paint: wear(5, .66, .6) }); K.girdle(Be, [Cu, Ch, Ha, Hs, S], .028, .028, 3.62, 3.82); const Bu = K.piece('buckle', 'brass', 'belt', { cell: .012, tris: [1700, 320], k: 0, paint: wear(6, .8, .5) }); K.buckle(Bu, Be, 3.72, .085, .080, .020); for (const x of [.18, .28, .38]) for (const q of [-1, 1]) Bu.add(egg([q * x, 3.72, front(Be, q * x, 3.72)], [.028, .028, .018]), 'root');
  const Br = K.piece('bracers', 'belt', 'bracers', { cell: .015, tris: [2800, 520], k: 0, paint: layers(cloth(.7, .6, 5), bands(.10, .16, .45, 0)) }); K.ring(Br, 'arm', 1.58, .24, .030);
  const Sh = K.piece('lowshoes', 'shoe', 'shoes', { cell: .018, tris: [2400, 460], k: .03, paint: wear(5, .7, .7) }); boots(Sh, B, { top: .90, r: [.150, .135], L: .96, toe: [.135, .080, .20], fit: .040 });
  const Bo = K.piece('boots', 'belt', 'boots', { cell: .020, tris: [3400, 660], k: .04, paint: layers(cloth(.62, .66, 4), (p) => p[1] < .06 ? .5 : 1) }); boots(Bo, B, { top: .36, r: [.225, .150], L: .97, toe: [.138, .085, .21] }); both((q, z) => cuff(Bo, X(q, J.knee), X(q, J.ankle), .34, .43, .240, .232, 'shin' + z, .01));
  return B;
};
