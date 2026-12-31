require('./motor.js'); require('./mundo.js');
for (const s of [1, 7, 42, 476, 1492]) {
  const t0 = Date.now(), m = Mundo.crea(s), t1 = Date.now();
  let tierra = 0; for (const x of m.h) if (x > 0) tierra++;
  console.log('\nsemilla', s, 'ms', t1 - t0, 'pueblos', m.pueblos.length, 'tierra', (tierra / 600).toFixed(0) + '%', 'eventos', m.eventos.length, 'alcance', m.eventos.map(e => e.en.size).sort((a, b) => b - a).filter((_, i) => i % 9 == 0).join(','), 'cambios/pueblo', (m.camino.reduce((a, c) => a + c.length, 0) / m.pueblos.length).toFixed(1));
  for (const t of [20, 40, 60]) console.log(' año', t * 25, 'lenguas (20/25/30%)', [.2, .25, .3].map(u => { const g = Mundo.agrupa(m.foto[t], 0, 0, u); return g.length + ' (' + g.filter(x => x.length > 2).length + ' con 3+)'; }).join('  '), 'vs latin', (m.foto[t].reduce((a, F) => a + Motor.distHabla(F, m.foto[0][0]), 0) / m.pueblos.length).toFixed(2));
  const g = Mundo.agrupa(m.foto[60], 0, 0, .25);
  for (const x of g.slice(0, 5)) console.log('  ', String(x.length).padStart(3), Motor.escribe(m.foto[60][x[0]][35]).padEnd(13), m.foto[60][x[0]].slice(0, 13).map(Motor.escribe).join(' '));
  Motor.REALES.forEach((r, i) => { const R = Motor.habla(i); let b = 9; for (const F of m.foto) for (const x of F) b = Math.min(b, Motor.distHabla(x, R)); process.stdout.write(' ' + r + ' ' + (100 - b * 100).toFixed(0)); });
}
