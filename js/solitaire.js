/* Solitaire (Klondike). Yığınlar: 0 deste, 1 açılan kartlar, 2-5 hedefler, 6-12 sütunlar */
const SOL = {
  deal() {
    const d = shuffle(Array.from({length: 52}, (_, i) => i * 2)), p = Array.from({length: 13}, () => []);
    for (let c = 0; c < 7; c++) { for (let k = 0; k <= c; k++) p[6 + c].push(d.pop()); flipTop(p[6 + c]); }
    p[0] = d; return p;
  },
  grab: (p, pi, i) => pi >= 6 ? !!isUp(p[pi][i]) : pi > 0 && i === p[pi].length - 1,
  fits(p, v, to, cnt = 1) {
    const l = last(p[to]);
    if (to < 2) return false;
    if (to < 6) return cnt === 1 && (l === undefined ? rankOf(v) === 0 : suitOf(l) === suitOf(v) && rankOf(l) === rankOf(v) - 1);
    return l === undefined ? rankOf(v) === 12 : !!isUp(l) && suitOf(l) % 2 !== suitOf(v) % 2 && rankOf(l) === rankOf(v) + 1;
  },
  dests(p, pi, i) {
    const out = [], v = p[pi][i], cnt = p[pi].length - i;
    if (pi < 2 || pi > 5) for (let k = 2; k < 6; k++) if (SOL.fits(p, v, k, cnt)) out.push(k);
    for (const empty of [false, true]) for (let k = 6; k < 13; k++)
      if (k !== pi && !p[k].length === empty && SOL.fits(p, v, k, cnt) && !(empty && pi >= 6 && i === 0)) out.push(k);
    return out;
  },
  move(p, a, i, b) { p[b].push(...p[a].splice(i)); if (a >= 6) flipTop(p[a]); },
  stockMsg: p => p[0].length || p[1].length ? '' : 'Destede kart kalmadı',
  stock(p, _, n) {
    if (!p[0].length) { p[0] = p[1].reverse().map(v => v & ~1); p[1] = []; }
    else for (let k = 0; k < n && p[0].length; k++) p[1].push(p[0].pop() | 1);
  },
  won: p => p[2].length + p[3].length + p[4].length + p[5].length === 52,
  hint(p, _, n) {
    const F = v => [2, 3, 4, 5].find(k => SOL.fits(p, v, k));
    const T = (v, no) => [6, 7, 8, 9, 10, 11, 12].find(k => k !== no && SOL.fits(p, v, k));
    const tops = [1, 6, 7, 8, 9, 10, 11, 12].filter(k => p[k].length);
    const have = s => (p.slice(2, 6).find(x => x.length && suitOf(x[0]) === s) || []).length;
    const toF = k => ({a: k, i: p[k].length - 1, b: F(last(p[k]))});
    const canF = tops.filter(k => F(last(p[k])) !== undefined);
    const safe = canF.find(k => { const v = last(p[k]), r = rankOf(v), o = 1 - suitOf(v) % 2; return r < 2 || (have(o) >= r && have(o + 2) >= r); });
    if (safe !== undefined) return toF(safe);
    const cols = tops.filter(k => k > 1).map(k => ({k, u: p[k].findIndex(isUp)})).sort((x, y) => y.u - x.u);
    const king = v => rankOf(v) === 12;
    for (const {k, u} of cols) { // kapalı kart açan ya da bekleyen papaza yer açan hamle
      const b = T(p[k][u], k); if (b === undefined) continue;
      if (u > 0) return {a: k, i: u, b};
      if (!king(p[k][0]) && ((p[1].length && king(last(p[1]))) || cols.some(c => c.u > 0 && king(p[c.k][c.u])))) return {a: k, i: 0, b};
    }
    if (p[1].length && T(last(p[1])) !== undefined) return {a: 1, i: p[1].length - 1, b: T(last(p[1]))};
    const good = canF.find(k => k === 1 || (p[k].length > 1 && !isUp(p[k][p[k].length - 2])));
    if (good !== undefined) return toF(good);
    for (const {k, u} of cols) for (let i = u + 1; i < p[k].length; i++) { // altındaki kartı hedefe gönderecek bölme
      const b = T(p[k][i], k);
      if (b !== undefined && F(p[k][i - 1]) !== undefined) return {a: k, i, b};
    }
    if (canF.length) return toF(canF[0]);
    const q = [p[0].slice(), p[1].slice()]; // destede işe yarayan kart var mı
    for (let k = 0; k < 2 * (q[0].length + q[1].length) / n + 3; k++) {
      if (!q[0].length && !q[1].length) break;
      SOL.stock(q, 0, n);
      const v = last(q[1]);
      if (v !== undefined && (F(v) !== undefined || T(v) !== undefined)) return {stock: true};
    }
    return null;
  },
  playout(p, n) {
    for (let k = 0; k < 600; k++) {
      if (SOL.won(p)) return true;
      const h = SOL.hint(p, 4, n); if (!h) return false;
      if (h.stock) SOL.stock(p, 4, n); else SOL.move(p, h.a, h.i, h.b);
    }
    return false;
  }
};

/* ---------- Ekran ---------- */
{
  const table = cardTable('sol', {
    title: 'Solitaire', L: SOL, cols: 7, tab: 6, count: 52, ratio: 1.42, fan: .64, suits: () => 4,
    slot: k => k === 0 ? '↻' : k > 1 && k < 6 ? 'A' : '',
    spot: (pi, i, len) => pi === 0 ? 0 : pi === 1 ? 1.08 + Math.max(0, i - Math.max(0, len - 3)) * .42 : pi + 1,
    won: SOL.won, statKey: m => 'sol' + m.opt, winText: 'Bütün kartları topladın.',
    sub: m => m.done ? 'Bitti!' : `${m.p[0].length} kart destede`,
    /* Deste bitti ve her kart açıksa gerisini kendisi toplar */
    auto(p) {
      if (p[0].length || p[1].length || p.slice(6).some(x => x.some(v => !isUp(v)))) return null;
      for (let a = 6; a < 13; a++) if (p[a].length) for (let b = 2; b < 6; b++) if (SOL.fits(p, last(p[a]), b)) return {a, i: p[a].length - 1, b};
      return null;
    },
    choose: restart => levelDialog('sol', 'Bir kart çekerek oynamak daha kolaydır.', [1, 3].map(n =>
      ({t: n === 1 ? 'Kolay · 1 kart çek' : 'Zor · 3 kart çek', k: 'sol' + n, f: () => table.start(dealWinnable(SOL, n, 700), n)})), restart)
  });
}
