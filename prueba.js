require('./motor.js'); const M = Motor;
const orden = { castellano: 'sonoriza yod ll_zh kt_jt ai_e au_o dipt_cast cierra k_ch sk_sh ch_ts jt_ch ll_dobla nn_ñ simplifica u_o pl_ll apoc_e dzh f_h h_0 zh_sh sh_j ts_z v_b',
 portugués: 'sonoriza yod kt_jt au_o k_ch ch_ts ts_s apoc_e pl_sh cae_l cae_n desnasal mn_nn simplifica nasaliza dzh',
 italiano: 'kt_tt au_o mn_nn k_ch sk_sh yod dipt_ital u_o pl_pi' };
for (const [n, o] of Object.entries(orden)) {
  const R = M.habla(M.REALES.indexOf(n)); let ok = 0;
  const sim = M.LEX.map(l => o.split(' ').reduce((w, id) => { if (!M.POR_ID[id]) throw id; return M.aplica(M.POR_ID[id], w); }, l.p));
  const malas = []; sim.forEach((w, i) => { if (!R[i]) return; w === R[i] || (n !== 'castellano' && M.dist(w, R[i]) < .08) ? ok++ : malas.push(M.escribe(w) + '≠' + M.escribe(R[i])); });
  console.log('\n' + n, ok + '/' + R.filter(Boolean).length, 'dist', M.distHabla(sim, R).toFixed(3), '\n ', malas.join('  '));
}
const L = { latín: M.LEX.map(l => l.p) }; M.REALES.forEach((r, i) => L[r] = M.habla(i));
console.log('\nparecido real'); for (const a in L) console.log(a.padEnd(11), Object.keys(L).map(b => (100 * (1 - M.distHabla(L[a], L[b]))).toFixed(0).padStart(4)).join(''));
