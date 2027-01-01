// Some bodies of the client have corners without a direction: the two sides of a thin spike share them, and their directions cancel out. The light of such a corner is not a
// number, and the glow spread it as a white spot (the spikes on the backs of the sarnaks). Each gets the direction of the first face it belongs to.
//   P, N: four numbers a corner, I: three corners a face
export function mend(P, N, I) { let n = 0; for (let t = 0; t + 2 < I.length; t += 3) { let v = null; for (let e = 0; e < 3; e++) { const i = I[t + e] * 4; if (N[i] || N[i + 1] || N[i + 2]) continue;
  if (!v) { const [a, b, c] = [I[t] * 4, I[t + 1] * 4, I[t + 2] * 4], [x, y, z] = [0, 1, 2].map((k) => P[b + k] - P[a + k]), [p, q, r] = [0, 1, 2].map((k) => P[c + k] - P[a + k]); v = [y * r - z * q, z * p - x * r, x * q - y * p]; const l = Math.hypot(...v); if (!l) break; /* no face at all: perhaps the next one */ v = v.map((d) => Math.round(d / l * 127)); }
  N[i] = v[0]; N[i + 1] = v[1]; N[i + 2] = v[2]; n++; } }
  for (const c of I) { const i = c * 4; if (!N[i] && !N[i + 1] && !N[i + 2]) { N[i + 1] = 127; n++; } } /* only in faces without any size */ return n; }
