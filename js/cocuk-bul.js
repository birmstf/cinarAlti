/* Aynısını Bul: kalabalığın içinde örneğin tıpatıp aynılarını bulma (görsel tarama, seçici dikkat) */
/* n: toplam, h: aranan sayısı, fark: ötekilerin örnekten ayrıldığı özellik kümeleri. Seviye arttıkça fark küçülür. */
const BUL = [
  {n: 6, h: 2, fark: [['tur', 'renk']]},
  {n: 8, h: 3, fark: [['renk'], ['tur', 'renk']]},
  {n: 9, h: 3, fark: [['renk'], ['tur']]},
  {n: 12, h: 3, fark: [['renk'], ['desen']]},
  {n: 12, h: 4, fark: [['desen'], ['aks']]},
  {n: 15, h: 4, fark: [['renk'], ['desen'], ['aks'], ['tur']]},
  {n: 16, h: 5, fark: [['desen'], ['aks'], ['tur']]},
  {n: 20, h: 5, fark: [['desen'], ['aks']]}
];
const BULOZ = {tur: ['kb', 'balik'], renk: ['mavi', 'turuncu', 'mor', 'yesil', 'sari'], desen: DESENLER, aks: AKSLAR};
const ayni = (a, b) => Object.keys(BULOZ).every(o => a[o] === b[o]);
function bulKur(lv) {
  const b = BUL[lv - 1], hedef = {tur: rnd(4) ? 'kb' : 'balik', renk: sec(BULOZ.renk), desen: lv < 3 ? 'duz' : sec(DESENLER), aks: lv < 4 ? sec(['yok', 'sapka']) : sec(AKSLAR)};
  const l = Array.from({length: b.n}, (_, i) => {
    const x = {...hedef};
    if (i >= b.h) b.fark[i % b.fark.length].forEach(o => { x[o] = sec(BULOZ[o].filter(v => v !== hedef[o])); });
    return x;
  });
  return {hedef, h: b.h, l: karistir(l)};
}

/* ---------- Ekran ---------- */
{
  let m = null, zaman = 0;
  const SAYI = ['', 'bir', 'iki', 'üç', 'dört', 'beş'];
  const ipucu = () => { const k = [...document.querySelectorAll('.bk:not(.tamam)')].filter(b => ayni(m.l[b.dataset.i], m.hedef)); if (k.length) salla(sec(k), 'ipucu'); };
  const bekle = () => { clearTimeout(zaman); zaman = setTimeout(() => { if (m && m.kalan) { ipucu(); bekle(); } }, 15000); };
  OYUN.bul = {
    ad: 'Aynısını Bul', max: BUL.length,
    kur(lv) {
      m = bulKur(lv); m.kalan = m.h; m.hata = 0;
      $('alan').innerHTML = `<div class="ornek">${hayvan(m.hedef)}<div class="say">${'<i></i>'.repeat(m.h)}</div></div>
        <div class="deniz" id="deniz">${m.l.map((x, i) => `<button class="bk" data-i="${i}" aria-label="${x.tur === 'kb' ? 'Köpek balığı' : 'Balık'}" style="--d:${rnd(17) - 8}deg;--g:${-rnd(30) / 10}s"><span>${hayvan(x)}</span></button>`).join('')}</div>`;
      $('deniz').onclick = e => {
        const b = e.target.closest('.bk'); if (!b || b.classList.contains('tamam') || !m.kalan) return;
        bekle();
        if (!ayni(m.l[b.dataset.i], m.hedef)) { m.hata++; ses.yanlis(); salla(b); if (m.hata % 3 === 0) sonra(500, ipucu); return; }
        b.classList.add('tamam'); document.querySelectorAll('.say i')[m.h - m.kalan].className = 'dolu'; ses.dogru();
        if (!--m.kalan) { clearTimeout(zaman); turBitti(m.hata); }
      };
      this.yerles(); bekle();
      soyle(`Yukarıdakinin aynısından ${SAYI[m.h]} tane bul!`, true);
    },
    /* Hayvanlar en büyük çıkacak sütun sayısı */
    yerles() {
      const d = $('deniz'), n = m.l.length, W = d.clientWidth - 12, H = d.clientHeight - 12; let en = 0, su = 2;
      for (let s = 2; s <= 8; s++) { const o = Math.min(W / s / 124, H / Math.ceil(n / s) / 90); if (o > en) { en = o; su = s; } }
      d.style.gridTemplateColumns = `repeat(${su},minmax(0,1fr))`; d.style.gridTemplateRows = `repeat(${Math.ceil(n / su)},minmax(0,1fr))`;
    },
    dur() { clearTimeout(zaman); }
  };
}
