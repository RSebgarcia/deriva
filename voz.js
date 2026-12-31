// Deriva, la garganta. Sintesis por formantes: un zumbido (cuerdas vocales) y un soplo (aire)
// pasan por filtros que imitan la boca. No hay grabaciones: cada muestra se calcula.
(function (root) {
const FS = 22050, PASO = 110; // parametros cada 5 ms
// vocales: tres resonancias de la boca, en Hz
const VOC = { i: [290, 2250, 3000], y: [290, 1800, 2250], e: [430, 2050, 2650], ø: [420, 1500, 2300], ɛ: [580, 1820, 2550], a: [760, 1330, 2500], ə: [500, 1450, 2450], ɔ: [590, 930, 2450], o: [450, 830, 2400], u: [320, 740, 2300] };
const NAS = { ã: 'a', ẽ: 'ɛ', ĩ: 'i', õ: 'ɔ', ũ: 'u' };
// consonantes: f = resonancias, k = cuanto copia de la vocal vecina, av voz, af soplo, r = [centro, ancho] del soplo, d duracion en ms
const CON = {
  p: { t: 'oc', f: [250, 850, 2200], k: .55, b: [900, 1200, 1, 9], h: 12, d: 95 }, b: { t: 'oc', s: 1, f: [230, 850, 2200], k: .55, b: [900, 1000, .5, 7], d: 75 },
  t: { t: 'oc', f: [250, 1750, 2700], k: .3, b: [4200, 2600, .45, 8], h: 6, d: 92 }, d: { t: 'oc', s: 1, f: [230, 1750, 2700], k: .3, b: [3800, 2600, .4, 8], d: 70 },
  k: { t: 'oc', f: [250, 1700, 2200], k: .85, b: [0, 900, 1.1, 20], h: 16, d: 95 }, g: { t: 'oc', s: 1, f: [230, 1700, 2200], k: .85, b: [0, 900, .6, 14], d: 75 },
  ʧ: { t: 'af', f: [270, 1900, 2700], k: .2, r: [3000, 1300], af: 1.4, d: 158 }, ʤ: { t: 'af', s: 1, f: [250, 1900, 2700], k: .2, r: [3000, 1300], af: 1.5, d: 150 }, ʦ: { t: 'af', f: [270, 1750, 2700], k: .2, r: [6200, 3000], af: .8, d: 145 },
  s: { t: 'fr', f: [300, 1700, 2700], k: .25, r: [6000, 2800], af: .72, d: 115 }, z: { t: 'fr', s: 1, f: [270, 1700, 2700], k: .25, r: [6000, 2800], af: .75, av: .3, d: 118 },
  ʃ: { t: 'fr', f: [300, 1900, 2600], k: .2, r: [3000, 1300], af: 1.1, d: 125 }, ʒ: { t: 'fr', s: 1, f: [270, 1900, 2600], k: .2, r: [2800, 1700], af: .4, d: 90 },
  f: { t: 'fr', f: [300, 1000, 2300], k: .5, r: [4500, 7000], af: .15, d: 105 }, v: { t: 'fr', s: 1, f: [270, 1000, 2300], k: .5, r: [4500, 7000], af: .07, av: .5, d: 70 },
  θ: { t: 'fr', f: [300, 1450, 2600], k: .35, r: [6500, 4000], af: .15, d: 110 }, x: { t: 'fr', f: [420, 1500, 2300], k: .9, r: [0, 420], af: 1.3, ah: .05, d: 105 }, h: { t: 'h', f: [450, 1500, 2500], k: 1, d: 70 },
  m: { t: 'na', f: [270, 820, 2050], k: .1, z: 750, d: 90 }, n: { t: 'na', f: [270, 1800, 2750], k: .1, z: 1550, d: 78 }, ɲ: { t: 'na', f: [270, 2050, 2900], k: .05, d: 95 },
  l: { t: 'ap', f: [340, 1350, 2950], k: .15, av: .6, d: 82 }, ʎ: { t: 'ap', f: [290, 2150, 2900], k: .05, av: .5, d: 90 }, ʝ: { t: 'ap', f: [270, 2250, 3000], k: .05, av: .45, r: [3000, 1500], af: .08, d: 85 },
  j: { t: 'gl', f: [280, 2250, 3000], k: .05, av: .75, d: 50 }, w: { t: 'gl', f: [310, 700, 2250], k: .05, av: .75, d: 50 },
  r: { t: 'to', f: [400, 1550, 1700], k: .25, hondo: .02, viaje: 130, d: 36 }, ʁ: { t: 'fr', s: 1, f: [450, 1150, 2350], k: .4, r: [1300, 900], af: .22, av: .55, d: 85 }
};
// rr: golpes de la punta de la lengua. Cada golpe suelta un chasquido (golpe); sin el, suena gutural
const RR = { f: [450, 1400, 1750], d: 100, n: 3, cierre: 15, hondo: 0, abre: .6, golpe: .4 };
const esV = c => c in VOC || c in NAS;
function resuena(w) { // de letras a tramos de tiempo con su posicion de boca
  const larga = w.includes('ː'); w = w.replace(/ː/g, '');
  const l = [...w.toLowerCase()], T = [...w].map(c => c !== c.toLowerCase()), S = [];
  for (let i = 0; i < l.length; i++) {
    const c = l[i], u = S[S.length - 1];
    if (u && u.c === c && !esV(c)) { u.doble = true; continue; }
    if (u && l[i - 1] !== c && 'ʧʤ'.includes(c) && u.c === c) { u.doble = true; continue; }
    S.push({ c, ton: T[i], v: esV(c) });
  }
  S.forEach(s => { if (!s.v) Object.assign(s, CON[s.c]); });
  const n = S.length, ultV = S.map(s => s.v).lastIndexOf(true), nV = S.filter(s => s.v).length;
  S.forEach((s, i) => {
    const a = S[i - 1], b = S[i + 1];
    if (s.v) {
      const o = NAS[s.c] || s.c; s.nas = s.c in NAS ? 1 : 0;
      // el acento se marca de cuatro maneras: duracion, tono, fuerza y nitidez. La vocal debil se acerca al centro de la boca
      const debil = !s.ton && nV > 1; s.fz = !debil ? 1 : s.c === 'ə' ? .55 : .68; s.f = VOC[o].map((x, j) => debil ? x + (VOC.ə[j] - x) * .14 : x);
      s.d = s.ton ? (larga ? 245 : b && b.doble ? 120 : 160) : s.c === 'ə' ? 65 : 92; if (i === ultV) s.d += s.ton ? 45 : 55; if (nV > 3) s.d *= .9; if (b && b.v || a && a.v) s.d *= .9;
      if (s.nas) s.d *= 1.15;
    } else {
      const k = CON[s.c];
      const vv = [b, a].filter(x => x && x.v), ref = vv.length ? vv.map(x => VOC[NAS[x.c] || x.c]) : [VOC.ə], m = j => ref.length > 1 ? ref[0][j] * .7 + ref[1][j] * .3 : ref[0][j];
      s.f = k.f.map((x, j) => j === 0 ? x : x * (1 - k.k) + m(j) * k.k);
      if (s.c === 'k' || s.c === 'g' || s.c === 'x') s.pico = Math.max(900, Math.min(3000, (b && b.v ? VOC[NAS[b.c] || b.c][1] : b && b.t === 'gl' ? b.f[1] : m(1)) * 1.08 + 80)), s.pico0 = s.c === 'x' && a && a.v ? Math.max(900, VOC[NAS[a.c] || a.c][1] * 1.05) : s.pico;
      if (s.c === 'r' && (s.doble || i === 0 || (a && 'nls'.includes(a.c)))) { s.vibra = true; s.d = RR.d; s.f = RR.f; }
      else if (s.doble) s.d *= 2.1;
      // b, d, g entre vocales no cierran del todo, como en "lobo"
      if ('bdg'.includes(s.c) && !s.doble && a && (a.v || a.t === 'gl') && b && (b.v || b.t === 'gl' || b.c === 'r' || b.c === 'l')) { s.t = 'ap'; s.av = .42; s.d = 58; s.f = [330, s.f[1], s.f[2]]; }
      if (i === 0 && s.s && s.t === 'oc') s.d *= .7;
      if (i === n - 1) s.d *= s.t === 'fr' ? .95 : 1.2;
    }
  });
  return S;
}
function voz(w, op = {}) {
  const { f0 = 118, tracto = 1, ritmo = 1.12 } = op, S = resuena(w);
  let sem = 1; for (const c of w) sem = sem * 31 + c.codePointAt(0) | 0; const rnd = () => { sem = Math.imul(sem ^ sem >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((sem ^ sem >>> 13) >>> 0) / 4294967296; };
  // cuadros
  let ms = 25; for (const s of S) { s.ini = ms; s.d /= ritmo; ms += s.d; s.fin = ms; } const total = ms + 90, N = Math.ceil(total / 5), q = Array.from({ length: N }, () => ({ f: [500, 1500, 2500], av: 0, ah: 0, af: 0, rc: 4000, rb: 2000, nas: 0, bw: 0 }));
  const suave = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  for (let i = 0; i < N; i++) {
    const t = i * 5; let k = S.findIndex(s => t < s.fin); if (k < 0) k = S.length - 1; const s = S[k], a = S[k - 1], b = S[k + 1], o = q[i];
    // la boca viaja de una posicion a la otra alrededor de cada limite
    const tr = (x, y) => { const g = z => z && z.t === 'gl'; return g(x) || g(y) ? 55 : 'ɲʎʝ'.includes(x.c) || 'ɲʎʝ'.includes(y.c) ? 85 : x.v && y.v ? 95 : (x.t === 'na' || y.t === 'na') ? 68 : (x.t === 'to' && !x.vibra) || (y.t === 'to' && !y.vibra) ? CON.r.viaje : 62; };
    let f = s.f;
    // la mayor parte del viaje ocurre dentro de la vocal
    const mezcla = (x, y, lim, j) => { const T = tr(x, y) * (j ? 1 : .6), pre = y.v && !x.v ? .15 : x.v && !y.v ? .85 : .5; return suave((t - (lim - T * pre)) / T); };
    if (a) f = f.map((x, j) => { const m = mezcla(a, s, s.ini, j); return a.f[j] * (1 - m) + x * m; });
    if (b) f = f.map((x, j) => { const m = mezcla(s, b, s.fin, j); return x * (1 - m) + b.f[j] * m; });
    o.f = f;
    const p = t - s.ini, r = s.fin - t;
    if (s.v) { o.av = s.fz; if (k === S.length - 1) o.av *= suave(r / 90 + .05); if (k === 0) o.av *= suave(p / 45 + .1); o.nas = s.nas; if (a && a.t === 'na' && p < 35) o.nas = Math.max(o.nas, .5 * (1 - p / 35)); if (b && b.t === 'na' && r < 45) o.nas = Math.max(o.nas, .5 * (1 - r / 45)); }
    else if (s.t === 'oc') {
      const [bc, bb, ba, bd] = s.b, h = s.h || 0; o.rc = bc || s.pico; o.rb = bb;
      if (r <= bd + h && r > h) o.af = ba * (b ? 1 : .6); else if (r <= h) { o.ah = .35; o.av = 0; } else if (s.s) o.av = .13;
    } else if (s.t === 'af') { const cl = s.doble ? .6 : .34; o.rc = s.r[0]; o.rb = s.r[1]; if (p < s.d * cl) o.av = s.s ? .13 : 0; else { o.af = s.af * suave(r / 25 + .2); o.av = s.s ? .3 : 0; } }
    else if (s.t === 'fr') { o.rc = s.r[0] || s.pico0 + (s.pico - s.pico0) * suave(p / s.d); o.rb = s.r[1]; o.af = s.af * suave(p / 28 + .15) * suave(r / 25 + .2); o.av = s.s ? (s.av || .38) : 0; if (s.ah) o.ah = s.ah * suave(p / 25 + .2) * suave(r / 25 + .2); }
    else if (s.t === 'h') { o.ah = .75; }
    else if (s.t === 'na') { o.av = .8; o.nas = 1; o.bw = 1; o.z = s.z || 1900; if (k === S.length - 1) o.av *= suave(r / 60); }
    else if (s.t === 'to') { if (s.vibra) { const T = s.d / RR.n, c = p % T, z = RR.cierre; o.av = c < z ? RR.hondo : RR.abre; if (RR.golpe && c >= z && c < z + 5) { o.af = RR.golpe; o.rc = 3800; o.rb = 2600; } } else o.av = p > 3 && r > 5 ? s.hondo : .5; }
    else { o.av = s.av; if (s.af) { o.af = s.af; o.rc = s.r[0]; o.rb = s.r[1]; } if (k === S.length - 1) o.av *= suave(r / 60); }
    if (t > S[S.length - 1].fin) o.av = o.ah = o.af = 0;
  }
  // melodia: sube en la silaba tonica y cae al final
  const ton = S.find(s => s.ton) || S.find(s => s.v) || S[0], cima = (ton.ini + ton.fin) / 2 - 10;
  const F0 = t => f0 * (1.03 + .2 * Math.exp(-(((t - cima) / (t < cima ? 130 : 110)) ** 2)) - .22 * Math.max(0, (t - cima) / (total - cima)));
  const out = new Float32Array(N * PASO), W = 2 * Math.PI / FS;
  const pol = () => ({ a: 0, b: 0, c: 0, x: 0, y: 0 }), pon = (r, f, bw) => { r.c = -Math.exp(-2 * Math.PI * bw / FS); r.b = 2 * Math.exp(-Math.PI * bw / FS) * Math.cos(W * f); r.a = 1 - r.b - r.c; };
  const pasa = (r, v) => { const o = r.a * v + r.b * r.x + r.c * r.y; r.y = r.x; r.x = o; return o; };
  const anti = (r, v) => { const o = (v - r.b * r.x - r.c * r.y) / r.a; r.y = r.x; r.x = v; return o; };
  const R = [pol(), pol(), pol(), pol(), pol()], np = pol(), nz = pol(), fr = { b0: 0, a1: 0, a2: 0, x1: 0, x2: 0, y1: 0, y2: 0, u1: 0, u2: 0, z1: 0, z2: 0 };
  let av = 0, ah = 0, af = 0, fase = 0, per = 1, tilt = 0, tem = 1, dc = 0, ruA = 0; pon(np, 270, 100);
  for (let i = 0; i < N; i++) {
    const o = q[i], ap = o.ah > .1 ? 1.6 : 1;
    pon(R[0], o.f[0] * tracto, (55 + 45 * o.nas + 10 * o.bw) * (o.ah > .1 && o.av < .1 ? 5 : 1)); pon(R[1], o.f[1] * tracto, (80 + 30 * o.bw + 30 * o.nas) * ap); pon(R[2], o.f[2] * tracto, (125 + 40 * o.bw) * ap);
    pon(R[3], Math.min(3500 * tracto, 9000), 220); pon(R[4], Math.min(4500 * tracto, 9500), 280);
    pon(nz, o.bw ? o.z : 270 + 190 * o.nas, o.bw ? 160 : 100);
    const wc = W * Math.min(9500, o.rc * (o.rc > 2500 ? 1 : tracto)), al = Math.sin(wc) / (2 * Math.max(.35, o.rc / o.rb)), a0 = 1 + al; fr.b0 = al / a0; fr.a1 = -2 * Math.cos(wc) / a0; fr.a2 = (1 - al) / a0; const nivel = Math.sqrt(3000 / o.rb);
    const fq = F0(i * 5);
    for (let j = 0; j < PASO; j++) {
      const lento = .012; av += (o.av - av) * (o.av < av ? .02 : lento); ah += (o.ah - ah) * .02; af += (o.af - af) * (o.af > af ? .05 : .012);
      fase += fq * tem / FS; if (fase >= 1) { fase -= 1; tem = 1 + (rnd() - .5) * .014; per = 1 + (rnd() - .5) * .05; }
      // derivada del flujo glotico: abre despacio, cierra de golpe
      const A = .4, B = .58; let g = fase < A ? .5 * Math.PI / A * Math.sin(Math.PI * fase / A) * .36 : fase < B ? -Math.PI / 2 / (B - A) * Math.sin(Math.PI / 2 * (fase - A) / (B - A)) * .36 : 0;
      tilt += (g * per - tilt) * .78; const ru = rnd() * 2 - 1;
      let x = tilt * av + ru * (ah * .55 + av * .035 * (fase < B ? 1 : .25));
      x = anti(nz, pasa(np, x)); for (const r of R) x = pasa(r, x);
      const n = ru * af, y = fr.b0 * (n - fr.x2) - fr.a1 * fr.y1 - fr.a2 * fr.y2; fr.x2 = fr.x1; fr.x1 = n; const z = fr.b0 * (y - fr.u2) - fr.a1 * fr.z1 - fr.a2 * fr.z2; fr.y2 = fr.y1; fr.y1 = y; fr.u2 = fr.u1; fr.u1 = y; fr.z2 = fr.z1; fr.z1 = z; const so = o.rb < 1000 ? z * 1.25 : y;
      const m = x + so * nivel * 1.5 + (ru - ruA) * (av * .0035 + ah * .012); ruA = ru; dc += (m - dc) * .006; out[i * PASO + j] = m - dc;
    }
  }
  let mx = 1e-6; for (const v of out) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < out.length; i++) out[i] *= .8 / mx;
  return out;
}
root.Voz = { voz, FS, CON, RR };
})(typeof window === 'undefined' ? globalThis : window);
