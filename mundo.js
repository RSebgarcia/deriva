// Deriva, el continente y la historia. Todo sale de una semilla: misma semilla, misma historia.
(function (root) {
const M = root.Motor, W = 300, H = 200, PASOS = 60, ANIOS = 25;
function azar(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ruido(rnd) {
  const P = new Float32Array(65536).map(() => rnd());
  const g = (x, y) => P[(x & 255) + ((y & 255) << 8)], s = t => t * t * (3 - 2 * t);
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  return (x, y, o) => { let a = .5, t = 0, m = 0; for (let k = 0; k < o; k++) { t += a * n(x, y); m += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return t / m; };
}
class Cola { constructor() { this.k = []; this.v = []; } get size() { return this.k.length; }
  push(k, v) { const K = this.k, L = this.v; let i = K.length; K.push(k); L.push(v); while (i) { const p = i - 1 >> 1; if (K[p] <= k) break; K[i] = K[p]; L[i] = L[p]; i = p; } K[i] = k; L[i] = v; }
  pop() { const K = this.k, L = this.v, r = [K[0], L[0]], k = K.pop(), v = L.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; L[i] = L[c]; i = c; } K[i] = k; L[i] = v; } return r; } }
const VEC = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]];
const cada = (i, f) => { const x = i % W, y = (i / W) | 0; for (const [a, b, d] of VEC) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < W && v < H) f(v * W + u, d); } };

const SUS = 'mOnte montem m|pOnte pontem m|kAmpu campum m|kAstru castrum m|pOrtu portum m|vIku vicum m|lAku lacum m|kOlle collem m|rIpa ripam f|sIlva silvam f|vAlle vallem f|pƐtra petram f|vIlla villam f|tUrre turrim f|Akwa aquam f|fOnte fontem f|klAve clavem f|plAja plagam f'.split('|').map(s => s.split(' '));
const ADJ = 'Alt altum|nƆv novum|Alb album|nIgr nigrum|lOng longum|bƐll bellum|klAr clarum|frIgd frigidum|sIkk siccum|plAn planum'.split('|').map(s => s.split(' '));

function terreno(rnd) {
  const N = W * H, r1 = ruido(rnd), r2 = ruido(rnd), h = new Float32Array(N);
  const ang = rnd() * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang), des = (rnd() - .5) * .3;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x / W - .5) * 1.5, v = y / H - .5, wx = u + (r2(x / 40, y / 40, 3) - .5) * .5, wy = v + (r2(x / 40 + 50, y / 40, 3) - .5) * .5;
    const borde = Math.max(Math.abs(u) / .75, Math.abs(v) / .5), d = Math.hypot(wx / .68, wy / .46);
    let e = .62 - d * .62 + (r1(x / 46, y / 46, 5) - .5) * 1.15 - Math.max(0, borde - .8) * 2.4;
    const eje = wx * ca + wy * sa + des, lomo = Math.exp(-(eje * eje) / .006) * (.35 + r2(x / 22, y / 22, 3));
    const eje2 = -wx * sa + wy * ca - des * 1.5, lomo2 = Math.exp(-(eje2 * eje2) / .004) * (wx * ca + wy * sa > 0 ? 1 : 0) * r2(x / 20 + 9, y / 20, 3);
    if (e > 0) e += (lomo + lomo2 * .8) * Math.min(1, e * 4) * .85 + (r1(x / 9, y / 9, 3) - .5) * .12 * Math.min(1, e * 5);
    h[y * W + x] = e;
  }
  // rios: inundacion desde el mar, asi todos llegan
  const baja = new Int32Array(N).fill(-1), ord = [], visto = new Uint8Array(N), q = new Cola();
  for (let i = 0; i < N; i++) if (h[i] <= 0) { visto[i] = 1; q.push(h[i], i); }
  while (q.size) { const [k, i] = q.pop(); ord.push(i); cada(i, j => { if (!visto[j]) { visto[j] = 1; baja[j] = i; q.push(Math.max(k + 1e-5, h[j]), j); } }); }
  const agua = new Float32Array(N).fill(1);
  for (let k = N - 1; k >= 0; k--) { const i = ord[k]; if (i !== undefined && baja[i] >= 0) agua[baja[i]] += agua[i] * (1 + 0); }
  return { h, baja, agua };
}
function crea(semilla) {
  const rnd = azar(semilla), N = W * H, { h, baja, agua } = terreno(rnd);
  const tierra = []; for (let i = 0; i < N; i++) if (h[i] > .015) tierra.push(i);
  const rio = i => h[i] > 0 && agua[i] > 130;
  // pueblos: prefieren costa, rio y tierra baja
  const pueblos = [], NP = 120; let sep = 13;
  const nombres = new Set();
  for (let t = 0; pueblos.length < NP && t < 60000; t++) {
    if (t % 6000 === 5999) sep *= .88;
    const i = tierra[rnd() * tierra.length | 0], x = i % W, y = (i / W) | 0;
    if (h[i] > .75 || rnd() < h[i] * 1.1) continue;
    let r = sep; if (pueblos.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < r * r)) continue;
    let costa = false, ribera = false; cada(i, j => { if (h[j] <= 0) costa = true; if (rio(j)) ribera = true; });
    let s, a, k; do { s = SUS[rnd() * SUS.length | 0]; a = ADJ[rnd() * ADJ.length | 0]; k = s[0] + a[0]; } while (nombres.has(k)); nombres.add(k);
    // compuesto: el primer elemento pierde el acento; si termina en vocal ante vocal, la pierde
    let p = s[0].toLowerCase(); const g = s[2] === 'f' ? 'a' : 'u';
    if (/^[AEIOUƐƆ]/.test(a[0])) p = p.replace(/[aeiouɛɔ]$/, '');
    pueblos.push({ x, y, i, gente: (.35 + rnd() * rnd()) * (costa ? 1.5 : 1) * (ribera ? 1.7 : 1), nombre: p + a[0] + g, lat: s[1] + ' ' + (g === 'a' ? a[1].replace(/um$/, 'am') : a[1]) });
  }
  // territorio de cada pueblo: el que llega antes caminando
  const D = new Float64Array(N).fill(1e9), due = new Int16Array(N).fill(-1), q = new Cola();
  pueblos.forEach((p, k) => { D[p.i] = 0; due[p.i] = k; q.push(0, p.i); });
  const piso = i => h[i] <= 0 ? 2.1 : 1 + Math.max(0, h[i] - .3) * 11;
  const paso = (i, j, d) => d * (piso(i) + piso(j)) / 2 + Math.abs(h[i] - h[j]) * 14 + ((h[i] <= 0) !== (h[j] <= 0) ? 5 : 0) + (rio(j) && !rio(i) ? 2.5 : 0);
  while (q.size) { const [k, i] = q.pop(); if (k > D[i]) continue; cada(i, (j, d) => { const n = k + paso(i, j, d); if (n < D[j]) { D[j] = n; due[j] = due[i]; q.push(n, j); } }); }
  const E = new Map();
  for (let i = 0; i < N; i++) cada(i, j => { const a = due[i], b = due[j]; if (a < b) { const k = a * 1000 + b, c = D[i] + D[j] + 1; if (!(E.get(k) <= c)) E.set(k, c); } });
  const vec = pueblos.map(() => []); for (const [k, c] of E) { const a = k / 1000 | 0, b = k % 1000; vec[a].push([b, c]); vec[b].push([a, c]); }
  return { W, H, h, baja, agua, rio, due, pueblos, vec, ...historia(rnd, pueblos, vec) };
}
function historia(rnd, pueblos, vec) {
  const base = M.LEX.map(l => l.p), ini = pueblos.map(p => [...base, p.nombre]);
  const foto = [ini], eventos = [], camino = pueblos.map(() => []); // camino[p] = [paso, evento] en orden
  let vivas = [];
  const total = pueblos.reduce((a, p) => a + p.gente, 0);
  const prueba = (r, H) => H.map(w => M.aplica(r, w));
  for (let t = 1; t <= PASOS; t++) {
    const act = foto[t - 1].slice();
    const adopta = (p, ev) => { const n = prueba(ev.r, act[p]); let c = 0; n.forEach((w, i) => { if (w !== act[p][i]) c++; }); ev.en.set(p, t); if (c) { act[p] = n; camino[p].push([t, ev]); ev.cambio++; } };
    // olas en marcha
    vivas = vivas.filter(ev => {
      const nuevos = new Map();
      for (const p of ev.frente) for (const [b, c] of vec[p]) if (!ev.en.has(b)) {
        const pr = ev.fuerza * Math.exp(-c / 19) * Math.min(1.5, .55 + .5 * pueblos[p].gente / pueblos[b].gente);
        if (rnd() < pr) nuevos.set(b, 1);
      }
      for (const b of nuevos.keys()) adopta(b, ev), ev.frente.push(b);
      ev.fuerza *= ev.dura; return ev.fuerza > .12;
    });
    // innovaciones nuevas
    let k = 1 + (rnd() < .75) + (rnd() < .35);
    while (k--) {
      let x = rnd() * total, p = 0; while ((x -= pueblos[p].gente) > 0 && p < pueblos.length - 1) p++;
      const cand = M.REGLAS.map(r => { let c = 0; prueba(r, act[p]).forEach((w, i) => { if (w !== act[p][i]) c++; }); return [r, c >= 2 ? r.peso * Math.sqrt(c) : 0]; });
      if (vivas.length) for (const c of cand) if (vivas.some(e => e.r === c[0] && e.en.has(p))) c[1] = 0;
      let s = rnd() * cand.reduce((a, c) => a + c[1], 0), r = null; for (const [q, w] of cand) if (w && (s -= w) <= 0) { r = q; break; }
      if (!r) continue;
      const ev = { id: eventos.length, r, t, origen: p, en: new Map(), frente: [p], fuerza: 1.1 + rnd() * 1.1, dura: .76 + rnd() * .17, cambio: 0 };
      eventos.push(ev); vivas.push(ev); adopta(p, ev);
    }
    foto.push(act);
  }
  return { foto, eventos, camino };
}
// lenguas: grupos de pueblos vecinos en el habla (enlace promedio)
function agrupa(F, vecinos, gente, umbral) {
  const n = F.length, D = F.map((a, i) => F.map((b, j) => j < i ? M.distHabla(a, b) : 0)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) D[i][j] = D[j][i];
  const g = F.map((_, i) => [i]), viva = g.map(() => true);
  for (;;) { let m = umbral, a = -1, b = -1; for (let i = 0; i < n; i++) if (viva[i]) for (let j = 0; j < i; j++) if (viva[j] && D[i][j] < m) { m = D[i][j]; a = i; b = j; }
    if (a < 0) break; const x = g[a].length, y = g[b].length; for (let k = 0; k < n; k++) if (viva[k] && k !== a && k !== b) D[a][k] = D[k][a] = (D[a][k] * x + D[b][k] * y) / (x + y); g[a].push(...g[b]); viva[b] = false; }
  return g.filter((_, i) => viva[i]).sort((a, b) => b.length - a.length);
}
root.Mundo = { crea, agrupa, PASOS, ANIOS, azar };
})(typeof window === 'undefined' ? globalThis : window);
