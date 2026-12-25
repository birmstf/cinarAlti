/* Akvaryum: bloktan deniz hayvanının parçalarını birleştirme (parça-bütün, biçim eşleme).
   Tamamlanan hayvan canlanır ve S.tank'ta kalır; akvaryum günden güne dolar. */
/* Harfler parçalar (her parça bitişik), nokta boşluk; goz: [sütun, satır]; renk: sabit renkler (parça sırasıyla) */
const CANLI = [
  {ad: 'Balık', s: ['a..bbc.', 'aabbbcc', 'aabbbcc', 'a..bbc.'], goz: [[5, 1]]},
  {ad: 'Denizanası', s: ['.aaaa.', 'aaaaaa', 'bbbccc', 'b.bc.c'], goz: [[2, 1], [3, 1]]},
  {ad: 'Ahtapot', s: ['.aaaa.', '.aaaa.', 'bbccdd', 'b.cc.d', 'b....d'], goz: [[2, 1], [3, 1]]},
  {ad: 'Denizatı', s: ['.aa.', '.aaa', '.bb.', 'cbb.', '.dd.', 'dd..'], goz: [[2, 0]]},
  {ad: 'Çizgili balık', s: ['a..bcd.', 'aabbcdd', 'aabbcdd', 'a..bcd.'], goz: [[5, 1]]},
  {ad: 'Yengeç', s: ['a.....c', 'aa...cc', '.abbbc.', '..bbb..', '.dd.ee.'], goz: [[2, 2], [4, 2]]},
  {ad: 'Köpek balığı', s: ['a..c....', 'a..cc...', 'aabbbdd.', 'aabbbddd', 'a..ee...'], goz: [[6, 2]], renk: ['M', 'M', 'G', 'M', 'G']},
  {ad: 'Kaplumbağa', s: ['..bbb...', '.bbbbbcc', 'abbbbbcc', '.dd.ee..'], goz: [[7, 1]]},
  {ad: 'Balina', s: ['....e...', 'a..bbbcc', 'aa.bbbcc', '.aadddcc'], goz: [[6, 1]]}
];
/* l: seviyedeki hayvanlar, cizgi: gölgede parça sınırları görünür, ek: işe yaramayan parça sayısı */
const AKV = [{l: [0, 1], cizgi: 1, ek: 0}, {l: [2, 3, 4], cizgi: 1, ek: 0}, {l: [5, 6, 7, 8], cizgi: 1, ek: 0}, {l: [2, 3, 4, 5, 6, 7, 8], cizgi: 0, ek: 0}, {l: [5, 6, 7, 8], cizgi: 0, ek: 1}];
function canliOku(t) {
  const o = CANLI[t], p = {};
  o.s.forEach((sat, r) => [...sat].forEach((h, c) => { if (h !== '.') (p[h] ||= []).push([c, r]); }));
  return {ad: o.ad, sut: o.s[0].length, sat: o.s.length, p: Object.keys(p).sort().map(h => parca(p[h], o.goz))};
}
function parca(h, goz) {
  const c = Math.min(...h.map(x => x[0])), r = Math.min(...h.map(x => x[1])), yer = l => l.map(x => [x[0] - c, x[1] - r]), hh = yer(h);
  return {c, r, h: hh, w: Math.max(...hh.map(x => x[0])) + 1, b: Math.max(...hh.map(x => x[1])) + 1, goz: yer(goz.filter(g => h.some(x => x[0] === g[0] && x[1] === g[1])))};
}
/* Gözü olmayan aynı biçimli parçalar birbirinin yerine geçer (yengecin ayakları) */
const bicim = p => p.h.map(x => x.join()).sort().join(' ') + '|' + p.goz.join();
let sonCanli = [];
function akvKur(lv) {
  const a = AKV[lv - 1], t = sec(a.l.filter(x => !sonCanli.includes(x))); sonCanli = [...sonCanli, t].slice(-Math.min(3, a.l.length - 1));
  const m = canliOku(t), boya = karistir(['K', 'M', 'S', 'Y', 'T', 'P']); m.t = t;
  m.k = CANLI[t].renk || m.p.map((_, i) => boya[i % 3]);
  m.tepsi = m.p.map((p, i) => ({...p, k: m.k[i]}));
  const var_ = m.p.map(bicim), yabanci = karistir(CANLI.flatMap((_, i) => canliOku(i).p).filter(p => p.h.length > 2 && !p.goz.length && !var_.includes(bicim(p))));
  for (let i = 0; i < a.ek; i++) m.tepsi.push({...yabanci[i], k: boya[3 + i]});
  karistir(m.tepsi); return m;
}
/* Parçaların çizimi: birim 40; aynı satırdaki bitişik kareler tek blok olur. Alt satır önce çizilir ki tepeler gizlensin */
function parcaCiz(p, k, dx = 0, dy = 0) {
  let s = '';
  for (let r = p.b - 1; r >= 0; r--) for (let c = 0; c < p.w; c++) {
    if (!p.h.some(x => x[0] === c && x[1] === r)) continue;
    let w = 1; while (p.h.some(x => x[0] === c + w && x[1] === r)) w++;
    s += blokSvg(w, k).replace('<svg ', `<svg x="${(c + dx) * 40}" y="${(r + dy) * 40}" width="${w * 40}" height="47" `); c += w;
  }
  return s + p.goz.map(([c, r]) => `<circle cx="${(c + dx) * 40 + 20}" cy="${(r + dy) * 40 + 27}" r="13" fill="#fff" stroke="#12324a" stroke-width="3"/><circle cx="${(c + dx) * 40 + 24}" cy="${(r + dy) * 40 + 27}" r="6" fill="#12324a"/>`).join('');
}
const parcaSvg = p => `<svg viewBox="0 0 ${p.w * 40} ${p.b * 40 + 7}" aria-hidden="true">${parcaCiz(p, p.k)}</svg>`;
function canliSvg({t, k}) {
  const o = canliOku(t);
  return `<svg viewBox="0 0 ${o.sut * 40} ${o.sat * 40 + 7}" aria-hidden="true">${o.p.map((p, i) => [p, k[i]]).sort((a, b) => b[0].r + b[0].b - a[0].r - a[0].b).map(([p, r]) => parcaCiz(p, r, p.c, p.r)).join('')}</svg>`;
}
const TANK_BOY = 12;

/* ---------- Ekran ---------- */
{
  let m = null, H = 36, secili = null, birakTut = null;
  const yuzenler = n => S.tank.slice(-n).map((x, i, a) => `<div class="sakin" style="top:${(i * 37 % 60) + 4}%;--s:${13 + i * 5 % 9}s;--g:${-(i * 14 / a.length).toFixed(1)}s"><span>${canliSvg(x)}</span></div>`).join('');
  const kutu = p => `left:${p.c * H}px;top:${p.r * H - H * .175}px;width:${p.w * H}px;height:${(p.b + .175) * H}px;z-index:${20 - p.r - p.b}`;
  function koy(p, k, cls = '') { const e = document.createElement('div'); e.className = 'blk ' + cls; e.style.cssText = kutu(p); e.innerHTML = parcaSvg({...p, k}); $('yapi').appendChild(e); }
  function golge() {
    const d = 40, yol = p => p.h.map(([c, r]) => {
      const x = (c + p.c) * d, y = (r + p.r) * d, var_ = (a, b) => (m.cizgi ? p.h.some(q => q[0] === c + a && q[1] === r + b) : m.p.some(z => z.h.some(q => q[0] + z.c === c + p.c + a && q[1] + z.r === r + p.r + b)));
      return `<rect x="${x}" y="${y}" width="${d + .5}" height="${d + .5}" fill="#12324a" fill-opacity=".3"/>` + [[0, -1, `M${x} ${y}h${d}`], [0, 1, `M${x} ${y + d}h${d}`], [-1, 0, `M${x} ${y}v${d}`], [1, 0, `M${x + d} ${y}v${d}`]].filter(q => !var_(q[0], q[1])).map(q => `<path d="${q[2]}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('');
    }).join('');
    /* Göz yeri de görünür: balığın başıyla kuyruğu aynı biçimde, başka ipucu yok */
    const goz = m.p.flatMap(p => p.goz.map(([c, r]) => `<circle cx="${(c + p.c) * d + 20}" cy="${(r + p.r) * d + 20}" r="12" fill="none" stroke="#fff" stroke-width="4"/>`)).join('');
    return `<svg class="golge" viewBox="0 0 ${m.sut * d} ${m.sat * d}" aria-hidden="true">${m.p.map(yol).join('')}${goz}</svg>`;
  }
  function tepsiCiz() {
    const t = Math.max(17, Math.min(H * .62, 27));
    $('tepsi').innerHTML = m.tepsi.map((p, i) => `<button data-i="${i}" class="${secili === i ? 'sec' : ''}${p.ok ? ' bos' : ''}" ${p.ok ? 'disabled' : ''} aria-label="Parça ${i + 1}"><span style="width:${p.w * t}px;height:${(p.b + .175) * t}px">${parcaSvg(p)}</span></button>`).join('');
  }
  function birak(i, x, y, pay) {
    const p = m.tepsi[i], u = m.p.filter(q => !q.ok && bicim(q) === bicim(p)).map(q => [Math.hypot(q.c - x, q.r - y), q]).sort((a, b) => a[0] - b[0])[0];
    if (!u || u[0] > pay) { m.hata++; ses.yanlis(); salla($('yapi')); if (m.hata % 3 === 0) goster3(); return; }
    const q = u[1]; q.ok = p.ok = true; q.renk = p.k; secili = null; koy(q, p.k, 'otur'); ses.tak(); tepsiCiz();
    if (m.p.every(z => z.ok)) canlan();
  }
  /* Üç yanlışta bir: sıradaki parça ve yeri birlikte yanıp söner */
  function goster3() {
    const q = m.p.find(z => !z.ok), i = m.tepsi.findIndex(p => !p.ok && bicim(p) === bicim(q)); salla($('tepsi').children[i], 'ipucu');
    const g = document.createElement('div'); g.className = 'yer ipyer'; g.style.cssText = kutu(q); $('yapi').appendChild(g); setTimeout(() => g.remove(), 2200);
  }
  function canlan() {
    const yeni = {t: m.t, k: m.p.map(q => q.renk)}; S.tank = [...S.tank, yeni].slice(-TANK_BOY); m.bitti = true;
    const y = $('yapi'), a = y.getBoundingClientRect(), b = $('tank').getBoundingClientRect();
    y.innerHTML = canliSvg(yeni); y.classList.add('canli');
    sonra(900, () => { y.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${Math.min(.4, b.height * .7 / a.height)})`; });
    turBitti(m.hata, `${m.ad} canlandı! Akvaryumuna yüzüyor!`);
  }
  const hucre = (x, y) => { const k = $('yapi').getBoundingClientRect(); return [(x - k.left) / H, (y - k.top) / H]; };
  OYUN.akv = {
    ad: 'Akvaryum', max: AKV.length,
    kur(lv) {
      m = akvKur(lv); m.hata = 0; m.cizgi = AKV[lv - 1].cizgi; secili = null;
      $('alan').innerHTML = `<div id="tank" class="tank">${yuzenler(5)}</div><div class="tezgah"><div id="yapi"></div></div><div id="tepsi"></div>`;
      this.yerles();
      birakTut = surukle($('tepsi'), {
        kur: i => { const p = m.tepsi[i], e = document.createElement('div'); e.className = 'blk'; e.style.cssText = `width:${p.w * H}px;height:${(p.b + .175) * H}px`; e.innerHTML = parcaSvg(p); return e; },
        tik: i => { secili = i; bip(700, .06); tepsiCiz(); },
        birak: (i, x, y) => { const p = m.tepsi[i], [c, r] = hucre(x, y + H * .175); if (!m.bitti && c > -p.w && c < m.sut && r > -p.b && r < m.sat) birak(i, c, r, .95); }
      });
      $('yapi').onclick = e => {
        if (secili === null || m.bitti) return;
        const [x, y] = hucre(e.clientX, e.clientY), c = Math.floor(x), r = Math.floor(y), q = m.p.find(z => !z.ok && z.h.some(h => h[0] + z.c === c && h[1] + z.r === r));
        birak(secili, q ? q.c : -99, q ? q.r : -99, .1);
      };
      soyle('Parçaları birleştir, deniz hayvanını canlandır!', true);
    },
    yerles() {
      if (m.bitti) return;
      const W = $('alan').clientWidth, Y = $('alan').clientHeight, yatay = W > Y, T = $('tank').clientHeight;
      H = Math.floor(yatay ? Math.min(W * .5 / m.sut, (Y - T - 24) / (m.sat + .3), 48) : Math.min((W - 28) / m.sut, (Y - T - 226) / (m.sat + .3), 50));
      const y = $('yapi'); y.style.cssText = `width:${m.sut * H}px;height:${m.sat * H}px`; y.innerHTML = golge(); m.p.filter(q => q.ok).forEach(q => koy(q, q.renk)); tepsiCiz();
    },
    /* Set sonunda bütün akvaryum gösterilir */
    kutla: () => `<div class="tank buyuktank">${yuzenler(TANK_BOY)}</div>`,
    dur() { birakTut?.(); birakTut = null; }
  };
}
