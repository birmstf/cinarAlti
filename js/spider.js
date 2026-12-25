/* Spider Solitaire. Yığınlar: 0 deste, 1 tamamlanan takımlar, 2-11 sütunlar. n = takım sayısı (1, 2, 4) */
const SPI = {
  deal() {
    const d = shuffle(Array.from({length: 104}, (_, i) => i * 2)), p = Array.from({length: 12}, () => []);
    for (let k = 0; k < 54; k++) p[2 + k % 10].push(d.pop());
    for (let c = 2; c < 12; c++) flipTop(p[c]);
    p[0] = d; return p;
  },
  runStart(a, n) { // sondaki aynı takımdan sıralı kartların başladığı yer
    let i = a.length - 1;
    while (i > 0 && isUp(a[i - 1]) && suitOf(a[i - 1], n) === suitOf(a[i], n) && rankOf(a[i - 1]) === rankOf(a[i]) + 1) i--;
    return i;
  },
  grab: (p, pi, i, n) => pi >= 2 && p[pi].length > 0 && i >= SPI.runStart(p[pi], n),
  fits: (p, v, to) => to >= 2 && (!p[to].length || rankOf(last(p[to])) === rankOf(v) + 1),
  dests(p, pi, i, n) {
    const v = p[pi][i], out = [];
    for (let k = 2; k < 12; k++) {
      if (k === pi || !SPI.fits(p, v, k) || (!p[k].length && i === 0)) continue;
      const len = p[k].length - SPI.runStart(p[k], n);
      out.push([k, !p[k].length ? 0 : suitOf(last(p[k]), n) === suitOf(v, n) ? 100 + len : 1]);
    }
    return out.sort((a, b) => b[1] - a[1]).map(x => x[0]);
  },
  collect(p, k, n) {
    const a = p[k], i = a.length - 13;
    if (i >= 0 && rankOf(last(a)) === 0 && SPI.runStart(a, n) <= i) { p[1].push(...a.splice(i)); flipTop(a); }
  },
  move(p, a, i, b, n) { p[b].push(...p[a].splice(i)); flipTop(p[a]); SPI.collect(p, b, n); },
  stockMsg(p) {
    if (!p[0].length) return 'Destede kart kalmadı';
    const t = p.slice(2);
    return t.some(x => !x.length) && t.reduce((s, x) => s + x.length, 0) >= 10 ? 'Önce boş sütunlara birer kart koy' : '';
  },
  stock(p, n) { for (let k = 2; k < 12; k++) { p[k].push(p[0].pop() | 1); SPI.collect(p, k, n); } },
  won: p => p[1].length === 104,
  /* En yararlı sütun hamlesi. noise: 2 takımda bitirilebilir dağıtım ararken farklı yollar denemek için */
  best(p, n, noise = 0, depth = 0) {
    const c = [];
    for (let a = 2; a < 12; a++) {
      const x = p[a]; if (!x.length) continue;
      const i = SPI.runStart(x, n), v = x[i], par = x[i - 1];
      const ok = i > 0 && isUp(par) && rankOf(par) === rankOf(v) + 1, hid = i > 0 && !isUp(par);
      for (let b = 2; b < 12; b++) {
        if (a === b || !SPI.fits(p, v, b)) continue;
        const y = p[b]; let s;
        if (!y.length) { if (i === 0 || ok) continue; s = 20 + (hid ? 15 - i : 0); }
        else if (suitOf(last(y), n) === suitOf(v, n)) s = 100 + y.length - SPI.runStart(y, n) + (hid ? 30 : 0) + (i ? 0 : 20);
        else if (!ok) s = 40 + (hid ? 30 - i : 0) + (i ? 0 : 25) + rankOf(v) / 13;
        else continue;
        c.push({a, i, b, s: s + Math.random() * noise});
      }
    }
    c.sort((x, y) => y.s - x.s);
    return c.find(h => {
      if (h.i || !p[0].length) return true; // deste varken sütun boşaltmak ancak arkası geliyorsa işe yarar
      if (depth > 2) return false;
      const q = p.map(x => x.slice()), d = q[1].length; SPI.move(q, h.a, h.i, h.b, n);
      return q[1].length > d || !!SPI.best(q, n, 0, depth + 1);
    }) || null;
  },
  hint(p, n, _, noise) {
    const h = SPI.best(p, n, noise); if (h) return h;
    if (!p[0].length) return null;
    if (!SPI.stockMsg(p)) return {stock: true};
    const b = p.findIndex((x, k) => k > 1 && !x.length); // deste açmadan önce boş sütunu doldur
    let a = 2; for (let k = 3; k < 12; k++) if (p[k].length > p[a].length) a = k;
    return {a, i: SPI.runStart(p[a], n) || p[a].length - 1, b};
  },
  playout(p, n) {
    for (let k = 0; k < 500; k++) {
      if (SPI.won(p)) return true;
      const h = SPI.hint(p, n, 0, n === 2 ? 60 : 0); if (!h) return false;
      if (h.stock) SPI.stock(p, n); else SPI.move(p, h.a, h.i, h.b, n);
    }
    return false;
  }
};

/* ---------- Ekran ---------- */
{
  const NAME = {1: 'Kolay · 1 takım', 2: 'Orta · 2 takım', 4: 'Zor · 4 takım'};
  const table = cardTable('spi', {
    title: 'Spider', L: SPI, cols: 10, tab: 2, count: 104, ratio: 1.5, fan: .74, suits: () => S.spi.opt,
    spot: (pi, i) => pi === 0 ? Math.floor(i / 10) * .34 : 3 + Math.floor(i / 13) * .8,
    won: SPI.won, statKey: m => 'spi' + m.opt, winText: 'Sekiz takımı da tamamladın.',
    sub: m => m.done ? 'Bitti!' : `${m.p[1].length / 13} / 8 takım`,
    choose: restart => levelDialog('spi', 'Tek takımla başlamak iyi olur. Telefonu yan tutarsan kartlar büyür.', [1, 2, 4].map(n =>
      ({t: NAME[n], k: 'spi' + n, f: () => table.start(n === 4 ? SPI.deal() : dealWinnable(SPI, n, 1500), n)})), restart)
  });
}
