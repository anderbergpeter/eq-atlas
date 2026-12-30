// are the two cameras of a pair on opposite sides of the line? (cosine near -1: yes, near 1: same side)
const cams = await (await fetch('/qa/cams.json?v=' + Date.now())).json(); const out = [];
for (const p of 'kithicor-commons kithicor-highpass highpass-eastkarana innothule-sro feerrott-innothule nektulos-lavastorm kithicor-rivervale innothule-grobb feerrott-oggok qeytoqrg-qrg everfrost-halas lakerathe-southkarana beholder-eastkarana feerrott-cazicthule'.split(' ')) {
  const [A, B] = p.split('-'); const c = cams.find((x) => x.key === p), d = cams.find((x) => x.key === B + '-' + A); if (!c || !d) { out.push(p + ' no cam'); continue; }
  const a = Q.world(A, c.eye), la = Q.world(A, c.at), lb = Q.world(B, d.at), b = Q.world(B, d.eye); const m = [(la[0] + lb[0]) / 2, (la[2] + lb[2]) / 2];
  const u = [a[0] - m[0], a[2] - m[1]], v = [b[0] - m[0], b[2] - m[1]]; const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
  out.push(`${p}: lines ${Math.round(Math.hypot(la[0] - lb[0], la[2] - lb[2]))} apart, eyes ${Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]))} apart, cos ${cos.toFixed(2)}`);
}
return out.join('\n');
