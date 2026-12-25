/* Balık Korosu: duyduğu sesleri aynı sırayla tekrarlama (dinleme, sıralama, kısa süreli bellek) */
/* kisi: şarkıcı sayısı, boy: ezginin uzunluğu, ara: iki ses arası ms, gizli: kim söylediği gösterilmez, yalnız sesten bulunur */
const KORO = [
  {kisi: 3, boy: 2, ara: 950}, {kisi: 3, boy: 3, ara: 900}, {kisi: 4, boy: 3, ara: 850}, {kisi: 4, boy: 2, ara: 950, gizli: 1},
  {kisi: 4, boy: 4, ara: 800}, {kisi: 4, boy: 3, ara: 900, gizli: 1}, {kisi: 4, boy: 5, ara: 750}];
/* Art arda aynı şarkıcı gelmez; bir öncekiyle aynı ezgi de çıkmaz */
let sonEzgi = '';
function ezgiKur(lv) {
  const k = KORO[lv - 1]; let e;
  do { e = []; while (e.length < k.boy) { const i = rnd(k.kisi); if (i !== e[e.length - 1]) e.push(i); } } while (e.join() === sonEzgi);
  sonEzgi = e.join(); return e;
}

/* ---------- Ekran ---------- */
const agizO = (x, y, r = 6) => `<g class="acik"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.250}" fill="#8e1f2b" ${cizer}/></g>`;
const gozCiz = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" ${cizer}/><circle cx="${x + 1}" cy="${y}" r="3.400" fill="${KOYU}"/>`;
const SARKICI = [
  {ad: 'Köpek balığı', cizim: () => hayvan({renk: 'mavi'}, KBAGIZ), ses: () => { bip(165, .55, 0, 'sawtooth', .15, 147); bip(330, .4, 0, 'triangle', .1, 294); }},
  {ad: 'Sarı balık', cizim: () => hayvan({tur: 'balik', renk: 'sari'}, agizO(98, 42)), ses: () => bip(523, .55, 0, 'triangle', .28)},
  {ad: 'Ahtapot', ses: () => [0, .13, .26].forEach(t => bip(988, .16, t, 'sine', .22, 1175)),
    cizim: () => `<svg viewBox="-2 -17 124 90" aria-hidden="true"><g fill="none" stroke-linecap="round"><g stroke="${KOYU}" stroke-width="17"><path d="M36 44Q26 62 14 56M49 48Q46 64 38 66M71 48Q74 64 82 66M84 44Q94 62 106 56"/></g><g stroke="${RENK.mor}" stroke-width="11"><path d="M36 44Q26 62 14 56M49 48Q46 64 38 66M71 48Q74 64 82 66M84 44Q94 62 106 56"/></g></g>
      <path d="M28 40C22-26 98-26 92 40 88 58 32 58 28 40Z" fill="${RENK.mor}" ${cizer}/>${gozCiz(48, 20)}${gozCiz(72, 20)}<path d="M51 37Q60 45 69 37" fill="none" ${cizer}/>${agizO(60, 40, 8)}</svg>`},
  {ad: 'Yengeç', ses: () => { bip(330, .12, 0, 'square', .11); bip(330, .3, .2, 'square', .11, 277); },
    cizim: () => `<svg viewBox="-2 -17 124 90" aria-hidden="true"><path d="M34 52 20 66M44 57 36 70M86 52 100 66M76 57 84 70M30 36 18 24M90 36 102 24M50 22V6M70 22V6" fill="none" ${cizer} style="stroke-width:5"/>
      <path d="M20 26C2 26-2 4 14-6L16 8 27-3C36 10 32 26 20 26ZM100 26C118 26 122 4 106-6L104 8 93-3C84 10 88 26 100 26Z" fill="${RENK.kirmizi}" ${cizer}/><ellipse cx="60" cy="41" rx="36" ry="22" fill="${RENK.kirmizi}" ${cizer}/>${gozCiz(50, 4)}${gozCiz(70, 4)}<path d="M50 44Q60 53 70 44" fill="none" ${cizer}/>${agizO(60, 46, 7)}</svg>`}
];
{
  let m = null;
  const el = i => $('koro').children[i];
  /* Yeni bir ezgi çalınca ya da çocuk dokununca eski zamanlayıcılar boşa düşer */
  const sonraki = (ms, f) => { const j = m.jeton; sonra(ms, () => { if (j === m.jeton) f(); }); };
  function soylet(i, goster = true) {
    SARKICI[i].ses(); if (!goster) return;
    const e = el(i); salla(e, 'soyler'); clearTimeout(e.zaman); e.zaman = setTimeout(() => e.classList.remove('soyler'), 560);
  }
  function durum(caliyor) {
    m.caliyor = caliyor; $('koro').classList.toggle('dinle', caliyor); $('isaret').textContent = caliyor ? '👂' : '👆';
    salla($('isaret'), 'belir');
  }
  const noktalar = () => document.querySelectorAll('.say i').forEach((e, i) => { e.className = i < m.yer ? 'dolu' : ''; });
  function cal() {
    m.jeton++; m.yer = 0; noktalar(); durum(true);
    /* Ses kapalıysa ya da çocuk yanıldıysa şarkıcı her zaman gösterilir */
    const acik = !m.k.gizli || m.hata > 0 || !S.ses, ara = m.k.ara + (m.hata > 1 ? 250 : 0);
    /* Notalar zincirleme: telefon takılsa da iki ses üst üste binmez */
    const nota = n => {
      if (n === m.ezgi.length) { durum(false); return bekle(); }
      soylet(m.ezgi[n], acik); if (!acik) salla($('isaret'), 'belir');
      sonraki(ara, () => nota(n + 1));
    };
    sonraki(300, () => nota(0));
  }
  function bekle() {
    m.jeton++;
    if (m.hata > 1) sonraki(700, () => salla(el(m.ezgi[m.yer]), 'ipucu'));
    sonraki(14000, cal);
  }
  function dokun(i) {
    if (m.caliyor || m.bitti) return;
    soylet(i);
    if (i !== m.ezgi[m.yer]) { m.hata++; m.jeton++; durum(true); sonraki(450, () => { ses.yanlis(); salla(el(i)); }); sonraki(1300, cal); return; }
    m.yer++; noktalar();
    if (m.yer < m.ezgi.length) return bekle();
    m.bitti = true; m.jeton++;
    /* Bütün koro birlikte söyler */
    sonraki(750, () => SARKICI.slice(0, m.k.kisi).forEach((_, n) => soylet(n)));
    sonraki(1500, () => turBitti(m.hata > 2 ? 4 : m.hata, sec(['Harika söyledin!', 'Ne güzel dinledin!', 'Koro seni alkışlıyor!'])));
  }
  OYUN.koro = {
    ad: 'Balık Korosu', max: KORO.length,
    kur(lv) {
      const k = KORO[lv - 1]; m = {k, ezgi: ezgiKur(lv), yer: 0, hata: 0, jeton: 0, caliyor: true};
      $('alan').innerHTML = `<div class="sef"><div id="isaret" aria-hidden="true"></div><div class="say">${'<i></i>'.repeat(k.boy)}</div></div>
        <div id="koro" class="k${k.kisi}">${SARKICI.slice(0, k.kisi).map(s => `<button aria-label="${s.ad}"><span>${s.cizim()}</span></button>`).join('')}</div>`;
      [...$('koro').children].forEach((b, i) => { b.onpointerdown = e => { e.preventDefault(); dokun(i); }; b.onclick = e => { if (!e.detail) dokun(i); }; });
      durum(true);
      const uzun = turNo === 0 || k.gizli;
      soyle(k.gizli && S.ses ? 'Şimdi yalnız kulağınla dinle. Kim söyledi? Aynı sırayla dokun!' : 'Önce dinle. Sonra aynı sırayla dokun!', true);
      if (!uzun) soyle('Dinle!');
      sonraki(!S.konus ? 700 : !uzun ? 1100 : k.gizli ? 5000 : 3200, cal);
    },
    /* Hoparlör düğmesi ezgiyi yeniden çalar */
    tekrar() { if (!m.caliyor && !m.bitti) cal(); },
    dur() { m && m.jeton++; }
  };
}
