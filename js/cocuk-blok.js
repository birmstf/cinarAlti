/* Blok Ustası: resme bakıp aynısını kurma (ayrıntıya dikkat, uzamsal algı, el-göz) */
/* Büyük harf yeni blok başlatır, küçük harf onu uzatır, nokta boşluk. serbest: renkleri karıştırılabilir. En çok 6 sütun, 6 satır. */
const MODEL = [
  [{ad: 'Kule', s: ['Kk', 'Ss', 'Mm'], serbest: 1}, {ad: 'Merdiven', s: ['K..', 'Ss.', 'Mmm'], serbest: 1}, {ad: 'Trafik ışığı', s: ['Kk', 'Ss', 'Yy', 'Gg']}],
  [{ad: 'Ağaç', s: ['.Yy.', 'Yyyy', '.Tt.', '.Tt.']}, {ad: 'Masa', s: ['Kkkk', 'M..M', 'M..M'], serbest: 1}, {ad: 'Sandalye', s: ['K..', 'K..', 'Sss', 'M.M'], serbest: 1}],
  [{ad: 'Ev', s: ['.Kk.', 'Kkkk', 'SsSs', 'SsMm'], serbest: 1}, {ad: 'Yavru köpek balığı', s: ['..M..', 'M.MmN', 'MmmBb']}, {ad: 'Araba', s: ['.MmB.', 'KkkKk', 'G...G'], serbest: 1}, {ad: 'Tekne', s: ['..Kk.', '..Bbb', '..T..', 'KkkKk', '.Mmm.'], serbest: 1}],
  [{ad: 'Kamyon', s: ['Kkk...', 'SssMm.', 'SssMmm', 'G...G.'], serbest: 1}, {ad: 'Çiçek', s: ['.K.', 'KSK', '.K.', '.Y.', 'YyY'], serbest: 1}, {ad: 'Denizaltı', s: ['..S...', '..Ss..', 'SsBSBS', '.SsSs.'], serbest: 1}],
  [{ad: 'Roket', s: ['.Kk.', '.Bb.', '.Mm.', '.Bb.', 'KBbK', 'S..S'], serbest: 1}, {ad: 'Robot', s: ['.Gg.', 'KMmK', 'KMmK', '.Gg.', 'S..S'], serbest: 1}],
  [{ad: 'Kale', s: ['K.K.K', 'GgGgg', 'GTtGg', 'GTtGg'], serbest: 1}, {ad: 'Köpek balığı', s: ['...M..', 'M.MmNM', 'MmMmBb', 'M..M..']}]
];
function modelOku(o) {
  const l = [];
  o.s.forEach((sat, r) => [...sat].forEach((h, c) => {
    if (h === '.') return;
    if (h === h.toUpperCase()) l.push({r, c, w: 1, k: h}); else l[l.length - 1].w++;
  }));
  return {ad: o.ad, sat: o.s.length, sut: o.s[0].length, l};
}
let sonModel = [];
function blokKur(lv) {
  const o = sec(MODEL[lv - 1].filter(x => !sonModel.includes(x.ad))) || sec(MODEL[lv - 1]), m = modelOku(o);
  sonModel = [...sonModel, o.ad].slice(-Math.min(2, MODEL[lv - 1].length - 1));
  if (rnd(2)) m.l.forEach(b => { b.c = m.sut - b.c - b.w; });
  const canli = ['K', 'M', 'S', 'Y', 'T'];
  if (o.serbest) { const y = karistir([...canli]); m.l.forEach(b => { const i = canli.indexOf(b.k); if (i >= 0) b.k = y[i]; }); }
  /* Tepsi: gereken bloklar, 3. seviyeden sonra işe yaramayan birkaç blok daha */
  const tepsi = {}; m.l.forEach(b => { tepsi[b.w + b.k] = (tepsi[b.w + b.k] || 0) + 1; });
  const ek = [0, 0, 1, 1, 2, 2][lv - 1];
  const aday = karistir([1, 2, 3].flatMap(w => canli.map(k => w + k)).filter(t => !tepsi[t])).slice(0, ek); aday.forEach(t => { tepsi[t] = 1; });
  m.tepsi = karistir(Object.entries(tepsi).map(([t, n]) => ({w: +t[0], k: t[1], n})));
  return m;
}

/* ---------- Ekran ---------- */
{
  let m = null, H = 40, secili = null, tasi = null;
  const kutu = (b, h) => `left:${b.c * h}px;top:${b.r * h - h * .175}px;width:${b.w * h}px;height:${h * 1.175}px;z-index:${20 - b.r}`;
  const koy = (b, cls = '') => { const e = document.createElement('div'); e.className = 'blk ' + cls; e.style.cssText = kutu(b, H); e.innerHTML = blokSvg(b.w, b.k); $('kurma').appendChild(e); return e; };
  function tepsiCiz() {
    const t = Math.max(26, Math.min(H * .8, 40));
    $('tepsi').innerHTML = m.tepsi.map((p, i) => p.n ? `<button data-i="${i}" class="${secili === i ? 'sec' : ''}" aria-label="${p.w} birimlik blok, ${p.n} tane"><span style="width:${p.w * t}px;height:${t * 1.175}px">${blokSvg(p.w, p.k)}</span>${p.n > 1 ? `<b>${p.n}</b>` : ''}</button>` : '').join('');
  }
  /* (x, y): bloğun sol üst köşesinin hücre konumu */
  function birak(i, x, y, pay) {
    const p = m.tepsi[i];
    const u = m.l.filter(b => !b.ok && b.w === p.w && b.k === p.k).map(b => [Math.hypot(b.c - x, b.r - y), b]).sort((a, b) => a[0] - b[0])[0];
    if (!u || u[0] > pay) { m.hata++; ses.yanlis(); salla($('kurma')); if (m.hata % 3 === 0) goz(); return; }
    const b = u[1]; b.ok = 1; p.n--; if (!p.n) secili = null; koy(b, 'otur'); ses.tak(); tepsiCiz();
    if (m.l.every(q => q.ok)) { $('kurma').classList.add('bitti'); turBitti(m.hata, `${m.ad} yaptın! Harika!`); }
  }
  /* Üç yanlışta bir: sıradaki bloğun yeri örnekte ve kurma yerinde yanıp söner */
  function goz() {
    const i = m.l.findIndex(b => !b.ok); if (i < 0) return;
    salla($('model').children[i], 'ipucu');
    const g = document.createElement('div'); g.className = 'yer ipyer'; g.style.cssText = kutu(m.l[i], H); $('kurma').appendChild(g); setTimeout(() => g.remove(), 2200);
  }
  const hucre = (x, y) => { const k = $('kurma').getBoundingClientRect(); return [(x - k.left) / H, (y - k.top) / H]; };
  OYUN.blok = {
    ad: 'Blok Ustası', max: MODEL.length,
    kur(lv) {
      m = blokKur(lv); m.hata = 0; secili = null;
      $('alan').innerHTML = '<div class="pano"><div id="model"></div></div><div class="zemin"><div id="kurma"></div></div><div id="tepsi"></div>';
      this.yerles();
      const t = $('tepsi');
      t.onpointerdown = e => {
        const b = e.target.closest('button'); if (!b || tasi) return;
        e.preventDefault(); const i = +b.dataset.i, p = m.tepsi[i];
        const el = document.createElement('div'); el.className = 'blk ucan'; el.style.cssText = `width:${p.w * H}px;height:${H * 1.175}px`; el.innerHTML = blokSvg(p.w, p.k);
        tasi = {i, el, w: p.w, id: e.pointerId, x0: e.clientX, y0: e.clientY, git: false};
        t.setPointerCapture(e.pointerId);
      };
      t.onpointermove = e => {
        if (!tasi || e.pointerId !== tasi.id) return;
        if (!tasi.git && Math.hypot(e.clientX - tasi.x0, e.clientY - tasi.y0) < 10) return;
        if (!tasi.git) { tasi.git = true; document.body.appendChild(tasi.el); }
        /* Blok parmağın biraz üstünde durur ki çocuk görebilsin */
        tasi.x = e.clientX - tasi.w * H / 2; tasi.y = e.clientY - H * 1.3;
        tasi.el.style.transform = `translate(${tasi.x}px,${tasi.y}px)`;
      };
      t.onpointerup = e => {
        if (!tasi || e.pointerId !== tasi.id) return;
        const d = tasi; tasi = null; d.el.remove();
        if (!d.git) { secili = d.i; bip(700, .06); tepsiCiz(); return; }
        const [x, y] = hucre(d.x, d.y + H * .175);
        if (x > -d.w / 2 - .5 && x < m.sut && y > -1 && y < m.sat) birak(d.i, x, y, .85);
      };
      t.onpointercancel = () => { tasi?.el.remove(); tasi = null; };
      /* Sürükleyemeyen için: önce bloğa, sonra yerine dokun */
      $('kurma').onclick = e => {
        if (secili === null) return;
        const [x, y] = hucre(e.clientX, e.clientY), p = m.tepsi[secili], r = Math.floor(y), c = Math.floor(x);
        const b = m.l.find(q => !q.ok && q.r === r && c >= q.c && c < q.c + q.w && q.w === p.w && q.k === p.k);
        birak(secili, b ? b.c : -99, r, .1);
      };
      soyle('Resme bak, aynısını yap!', true);
    },
    yerles() {
      const yatay = $('alan').clientWidth > $('alan').clientHeight, W = $('alan').clientWidth, Y = $('alan').clientHeight;
      H = Math.floor(yatay ? Math.min(W * .32 / m.sut, (Y - 50) / (m.sat + .2), 64) : Math.min((W - 40) / m.sut, (Y - 215) / (m.sat + .4) / 1.6, 60));
      const h = Math.floor(yatay ? Math.min(W * .24 / m.sut, (Y - 60) / m.sat, 44) : H * .6);
      const M = $('model'), K = $('kurma');
      M.style.cssText = `width:${m.sut * h}px;height:${m.sat * h}px`; M.innerHTML = m.l.map(b => `<div class="blk" style="${kutu(b, h)}">${blokSvg(b.w, b.k)}</div>`).join('');
      K.style.cssText = `width:${m.sut * H}px;height:${m.sat * H}px;--h:${H}px`; K.innerHTML = ''; m.l.filter(b => b.ok).forEach(b => koy(b));
      tepsiCiz();
    },
    dur() { tasi?.el.remove(); tasi = null; }
  };
}
