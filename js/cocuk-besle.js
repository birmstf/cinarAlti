/* Aç Köpek Balığı: geçen balıklardan yalnız istenene dokunma (sürekli dikkat, kendini tutma) */
/* tip: renk | desen | ikisi | haric; rs: renk sayısı, hiz: ekranı kaç saniyede geçer, degis: ortada istek değişir */
const BESLE = [
  {tip: 'renk', rs: 2, hiz: 11, ara: 1.900}, {tip: 'renk', rs: 4, hiz: 10, ara: 1.700}, {tip: 'desen', rs: 3, hiz: 10, ara: 1.700},
  {tip: 'renk', rs: 4, hiz: 9, ara: 1.500, degis: 1}, {tip: 'ikisi', rs: 3, hiz: 9, ara: 1.500}, {tip: 'haric', rs: 4, hiz: 9, ara: 1.600},
  {tip: 'ikisi', rs: 3, hiz: 8, ara: 1.400, degis: 1}];
const BESLE_SAYI = 6;
const DESENAD = {duz: 'düz', cizgi: 'çizgili', benek: 'benekli'};
function istekKur(s, renkler, eski) {
  let i;
  do i = {tip: s.tip, renk: sec(renkler), desen: s.tip === 'ikisi' || s.tip === 'desen' ? sec(['cizgi', 'benek']) : 'duz'};
  while (eski && i.renk === eski.renk && i.desen === eski.desen);
  return i;
}
const ister = (i, b) => i.tip === 'renk' ? b.renk === i.renk : i.tip === 'desen' ? b.desen === i.desen : i.tip === 'ikisi' ? b.renk === i.renk && b.desen === i.desen : b.renk !== i.renk;
/* Aşağı yukarı yarısı istenen türden; üst üste ikiden çok istenmeyen gelmez */
function balikKur(i, renkler, bos) {
  const iyi = bos >= 2 || rnd(2) === 0; let b;
  do b = {tur: 'balik', renk: sec(renkler), desen: i.tip === 'renk' || i.tip === 'haric' ? 'duz' : sec(DESENLER)}; while (ister(i, b) !== iyi);
  return b;
}
const istekSoz = i => i.tip === 'renk' ? `Yalnız ${RENKAD[i.renk]} balıkları yemek istiyorum!` : i.tip === 'desen' ? `Yalnız ${DESENAD[i.desen]} balıkları yemek istiyorum!`
  : i.tip === 'ikisi' ? `Yalnız ${DESENAD[i.desen]} ${RENKAD[i.renk]} balıkları yemek istiyorum!` : `${RENKAD[i.renk][0].toLocaleUpperCase('tr')}${RENKAD[i.renk].slice(1)} balığa dokunma! Ötekilerin hepsini yerim!`;

/* ---------- Ekran ----------
   Köpek balığı dokunulan balığa kendisi yüzer. Komiklik hep doğruya bağlı: yanlış eğlenceli olursa çocuk bile bile yanlış yapar. */
{
  let m = null, kare = 0;
  const KILIK = ['yok', 'sapka', 'gozluk', 'atki', 'sapka'], SOLEN = 10;
  const AGIZ = `<g class="acik"><path d="M80 41 118 22Q125 40 108 60Z" fill="#8e1f2b" ${cizer}/><path d="M80 41 108 60Q94 64 78 53Z" fill="#fff" ${cizer}/><path d="M89 37 93 44 98 32 103 40 108 27 113 35 118 22ZM88 46 93 42 96 52 101 46 104 57Z" fill="#fff"/></g>`;
  const YOSUN = `<svg viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#1f8a6d" stroke-width="9" stroke-linecap="round"><path d="M22 92Q8 66 24 46T20 12M44 92Q56 72 44 54M318 92Q332 70 318 50T324 20M342 92Q332 74 344 58"/></g></svg>`;
  function istekGoster() {
    const i = m.istek;
    $('istek').innerHTML = hayvan({tur: 'balik', renk: i.tip === 'desen' ? 'gri' : i.renk, desen: i.desen}, i.tip === 'haric' ? '<path d="M14-8 106 66" stroke="#fff" stroke-width="17" stroke-linecap="round"/><path d="M14-8 106 66" stroke="#d3261c" stroke-width="10" stroke-linecap="round"/>' : '');
    salla($('istek'), 'belir'); soyle(istekSoz(i), true);
  }
  function ekle() {
    const b = m.solen ? {tur: 'balik', renk: sec(Object.keys(RENKAD)), desen: sec(DESENLER)} : balikKur(m.istek, m.renkler, m.bos), el = document.createElement('button');
    m.bos = ister(m.istek, b) ? 0 : m.bos + 1;
    m.serit = sec([0, 1, 2, 3].filter(s => s !== m.serit));
    el.className = 'yuzen'; el.setAttribute('aria-label', `${DESENAD[b.desen]} ${RENKAD[b.renk]} balık`); el.innerHTML = `<span>${hayvan(b)}</span>`;
    const f = {b, el, serit: m.serit, x: -.05, yon: rnd(2) ? 1 : -1, faz: rnd(6), hiz: .85 + Math.random() * .35, dal: 4 + rnd(9)}; el.classList.toggle('sol', f.yon < 0);
    el.onpointerdown = e => { e.preventDefault(); dokun(f); };
    el.onclick = e => { if (!e.detail) dokun(f); };
    $('su').appendChild(el); m.f.push(f); yerlestir(f);
  }
  function yerlestir(f) {
    const W = m.W + m.bw;
    f.px = f.yon > 0 ? f.x * W - m.bw : m.W - f.x * W; f.py = m.pay + f.serit * m.sh + Math.sin(f.x * 14 + f.faz) * f.dal;
    f.el.style.transform = `translate(${f.px}px,${f.py}px)`;
  }
  function dokun(f) {
    if (f.yendi || !(m.kalan || m.solen > 0)) return;
    if (!m.solen && !ister(m.istek, f.b)) { m.hata++; ses.yanlis(); salla(f.el.firstChild); salla($('kopek').firstChild); if (m.hata % 3 === 0) soyle(istekSoz(m.istek)); return; }
    f.yendi = true; f.el.classList.add('secildi'); m.sira.push(f); bip(880, .1);
    if (m.solen) return;
    m.kalan--;
    if (m.s.degis && m.kalan === BESLE_SAYI / 2) { m.istek = istekKur(m.s, m.renkler, m.istek); istekGoster(); }
  }
  function kopukSac(x, y) {
    for (let i = 0; i < 7; i++) {
      const k = document.createElement('i'), a = Math.random() * 6.28, r = 24 + rnd(34); k.className = 'kopuk';
      k.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 18}px`; $('su').appendChild(k); setTimeout(() => k.remove(), 650);
    }
  }
  const sisir = () => { $('kopek').firstChild.style.transform = `scale(${1 + m.yenen * .035},${1 + m.yenen * .085})`; };
  function ye(f) {
    m.sira.shift(); f.el.remove(); m.f = m.f.filter(q => q !== f);
    ses.ham(); kopukSac(f.px + m.bw / 2, f.py + m.bw * .36); salla($('kopek'), 'ham');
    if (m.solen) { m.solenYenen++; return; }
    document.querySelectorAll('.say i')[m.yenen++].className = 'dolu'; sisir();
    if (m.yenen === BESLE_SAYI) { m.bekle = 99; if (turNo === TUR_SAYISI - 1) sonra(500, solenBasla); else sonra(350, gegir); }
  }
  function gegir() {
    m.bitti = true;
    const g = document.createElement('div'); g.className = 'gurk'; g.textContent = 'Gurk!'; $('su').appendChild(g);
    g.style.left = Math.max(8, Math.min(m.x, m.W - 150)) + 'px'; g.style.top = Math.max(8, m.y - 70) + 'px';
    bip(150, .5, 0, 'sawtooth', .13, 60); bip(95, .3, .12, 'square', .05, 55); m.yenen = 1; sisir(); salla($('kopek'), 'ham');
    m.f.forEach(f => f.el.classList.add('kacan'));
    sonra(650, () => turBitti(m.hata, sec(['Gurk! Doydum! Teşekkür ederim!', 'Oh, karnım doydu! Sağ ol!', 'Gurk! Pardon! Çok lezzetliydi!'])));
  }
  /* Setin ödülü: kısa süre kural yok, dokunduğu her balık yenir; seviyeye sayılmaz */
  function solenBasla() {
    m.solen = SOLEN; m.solenYenen = 0; m.bekle = 0; $('su').classList.add('solen');
    $('istek').innerHTML = '<b>Hepsi!</b>'; salla($('istek'), 'belir'); ses.tur(); soyle('Şölen zamanı! Şimdi hepsini yiyebilirsin!', true);
  }
  function yuz(dt) {
    const h = m.sira[0], kw = m.kw, kh = kw * .73;
    /* Hedefte ağzı balığa denk getir; boşta eve dönüp hafifçe gezin */
    const mx = h ? h.px + m.bw / 2 : m.evx + Math.sin(m.t / 1700) * m.W * .12 + kw / 2;
    if (h) m.yon = mx > m.x + kw / 2 ? 1 : -1;
    const hx = h ? mx - kw / 2 - m.yon * kw * .34 : mx - kw / 2, hy = h ? h.py + m.bw * .36 - kh * (.62 - m.yenen * .032) : m.evy + Math.sin(m.t / 600) * 4;
    const dx = hx - m.x, dy = hy - m.y, u = Math.hypot(dx, dy), adim = (h ? 1.700 + m.sira.length * .5 : .7) * Math.max(m.W, 420) * dt;
    if (!h && Math.abs(dx) > 4) m.yon = dx > 0 ? 1 : -1;
    const k = u > adim ? adim / u : 1; m.x += dx * k; m.y += dy * k;
    const el = $('kopek'); el.style.transform = `translate(${m.x}px,${m.y}px) scaleX(${m.yon})`; el.classList.toggle('acti', !!h);
    if (h && k === 1) ye(h);
  }
  function don(t) {
    kare = requestAnimationFrame(don);
    const dt = Math.min((t - (m.t || t)) / 1000, .05); m.t = t; yuz(dt);
    if (m.solen > 0) { m.solen = Math.max(m.solen - dt, 0); if (!m.solen) { m.sira = []; m.solen = 0; m.bekle = 99; gegir(); } }
    m.bekle -= dt; if (m.bekle <= 0 && (m.kalan || m.solen)) { ekle(); m.bekle = m.solen ? .420 : m.s.ara; }
    m.f = m.f.filter(f => { if (f.yendi) return true; f.x += dt * f.hiz / (m.solen ? 6 : m.s.hiz) * (m.bitti ? 3 : 1); if (f.x > 1.02) { f.el.remove(); return false; } yerlestir(f); return true; });
  }
  OYUN.besle = {
    ad: 'Aç Köpek Balığı', max: BESLE.length,
    kur(lv) {
      cancelAnimationFrame(kare);
      const s = BESLE[lv - 1], renkler = karistir(['kirmizi', 'sari', 'mavi', 'yesil', 'mor']).slice(0, s.rs);
      m = {s, renkler, istek: istekKur(s, renkler), kalan: BESLE_SAYI, yenen: 0, hata: 0, f: [], sira: [], bos: 0, serit: -1, bekle: 1.200, solen: 0, yon: 1};
      $('alan').innerHTML = `<div id="su" class="sahne${turNo}"><div class="yosun">${YOSUN}</div><div id="kopek"><span>${hayvan({renk: 'mavi', aks: KILIK[turNo]}, AGIZ)}</span></div></div>
        <div class="dip"><div class="balon"><div id="istek"></div></div><div class="say">${'<i></i>'.repeat(BESLE_SAYI)}</div></div>`;
      this.yerles(); m.x = -m.kw; m.y = m.evy; istekGoster(); kare = requestAnimationFrame(don);
    },
    yerles() {
      const su = $('su'), H = su.clientHeight; m.W = su.clientWidth; m.kw = Math.min(H * .36, m.W * .44, 210);
      /* Balıklar üstte dört şeritte, köpek balığının evi altta */
      m.sh = (H - m.kw * .8) / 4; m.bw = Math.min(m.sh * 1.25, 130, m.W * .32); m.pay = (m.sh - m.bw * .73) / 2;
      m.evx = (m.W - m.kw) / 2; m.evy = H - m.kw * .82;
      su.style.setProperty('--bw', m.bw + 'px'); su.style.setProperty('--kw', m.kw + 'px'); m.f.forEach(f => f.yendi || yerlestir(f));
    },
    dur() { cancelAnimationFrame(kare); }
  };
}
