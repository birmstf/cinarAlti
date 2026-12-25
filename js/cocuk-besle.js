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

/* ---------- Ekran ---------- */
{
  let m = null, kare = 0;
  function istekGoster() {
    const i = m.istek;
    $('istek').innerHTML = hayvan({tur: 'balik', renk: i.tip === 'desen' ? 'gri' : i.renk, desen: i.desen}, i.tip === 'haric' ? '<path d="M14-8 106 66" stroke="#fff" stroke-width="17" stroke-linecap="round"/><path d="M14-8 106 66" stroke="#d3261c" stroke-width="10" stroke-linecap="round"/>' : '');
    salla($('istek'), 'belir'); soyle(istekSoz(i), true);
  }
  function ekle() {
    const b = balikKur(m.istek, m.renkler, m.bos), el = document.createElement('button');
    m.bos = ister(m.istek, b) ? 0 : m.bos + 1;
    const bos = [0, 1, 2, 3].filter(s => s !== m.serit); m.serit = sec(bos);
    el.className = 'yuzen'; el.setAttribute('aria-label', `${DESENAD[b.desen]} ${RENKAD[b.renk]} balık`); el.innerHTML = `<span>${hayvan(b)}</span>`;
    const f = {b, el, serit: m.serit, x: -.05, yon: rnd(2) ? 1 : -1, faz: rnd(6)}; el.classList.toggle('sol', f.yon < 0);
    el.onpointerdown = e => { e.preventDefault(); dokun(f); };
    el.onclick = e => { if (!e.detail) dokun(f); };
    $('su').appendChild(el); m.f.push(f); yerlestir(f);
  }
  function yerlestir(f) {
    const W = m.W + m.bw, x = f.yon > 0 ? f.x * W - m.bw : m.W - f.x * W;
    f.px = x; f.py = m.pay + f.serit * m.sh + Math.sin(f.x * 14 + f.faz) * 5;
    f.el.style.transform = `translate(${f.px}px,${f.py}px)`;
  }
  function dokun(f) {
    if (f.yendi || !m.kalan) return;
    if (!ister(m.istek, f.b)) { m.hata++; ses.yanlis(); salla(f.el.firstChild); salla($('agiz')); if (m.hata % 3 === 0) soyle(istekSoz(m.istek)); return; }
    f.yendi = true; m.kalan--; bip(880, .1);
    const s = $('su').getBoundingClientRect(), a = $('agiz').getBoundingClientRect();
    f.el.classList.add('yem'); f.el.style.transform = `translate(${a.left - s.left + a.width * .74 - m.bw / 2}px,${a.top - s.top + a.height * .45 - m.bw * .36}px) scale(.25)`;
    const son = !m.kalan;
    sonra(480, () => {
      f.el.remove(); m.f = m.f.filter(q => q !== f); ses.ham(); salla($('agiz'), 'ham'); document.querySelectorAll('.say i')[BESLE_SAYI - m.kalan - 1 - m.yolda()].className = 'dolu';
      if (son) { cancelAnimationFrame(kare); turBitti(m.hata, sec(['Doydum! Teşekkür ederim!', 'Karnım doydu, sağ ol!'])); }
    });
    if (m.s.degis && m.kalan === BESLE_SAYI / 2) { m.istek = istekKur(m.s, m.renkler, m.istek); istekGoster(); }
  }
  function don(t) {
    kare = requestAnimationFrame(don);
    const dt = Math.min((t - (m.t || t)) / 1000, .05); m.t = t; if (!m.kalan) return;
    m.bekle -= dt; if (m.bekle <= 0) { ekle(); m.bekle = m.s.ara; }
    m.f = m.f.filter(f => { if (f.yendi) return true; f.x += dt / m.s.hiz; if (f.x > 1.02) { f.el.remove(); return false; } yerlestir(f); return true; });
  }
  OYUN.besle = {
    ad: 'Aç Köpek Balığı', max: BESLE.length,
    kur(lv) {
      cancelAnimationFrame(kare);
      const s = BESLE[lv - 1], renkler = karistir(['kirmizi', 'sari', 'mavi', 'yesil', 'mor']).slice(0, s.rs);
      m = {s, renkler, istek: istekKur(s, renkler), kalan: BESLE_SAYI, hata: 0, f: [], bos: 0, serit: -1, bekle: 1.200};
      m.yolda = () => m.f.filter(f => f.yendi).length;
      $('alan').innerHTML = `<div id="su"></div><div class="dip"><div id="agiz">${hayvan({renk: 'mavi'})}</div><div class="balon"><div id="istek"></div></div><div class="say">${'<i></i>'.repeat(BESLE_SAYI)}</div></div>`;
      this.yerles(); istekGoster(); kare = requestAnimationFrame(don);
    },
    yerles() {
      const su = $('su'); m.W = su.clientWidth; m.sh = su.clientHeight / 4; m.bw = Math.min(m.sh * 1.25, 130, m.W * .32); m.pay = (m.sh - m.bw * .73) / 2;
      su.style.setProperty('--bw', m.bw + 'px'); m.f.forEach(f => f.yendi || yerlestir(f));
    },
    dur() { cancelAnimationFrame(kare); }
  };
}
