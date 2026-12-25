/* Mercan Koyu açılışı ve büyükler için ayarlar. En son yüklenir. */
{
  $('maskot').innerHTML = hayvan({renk: 'mavi'});
  const g = (x, y, o, b, d = 0) => `<g transform="translate(${x} ${y}) rotate(${d}) scale(${b})">${hayvan(o).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
  $('resBul').innerHTML = `<svg viewBox="0 0 200 110">${g(8, 14, {renk: 'turuncu', aks: 'sapka'}, .62, -6)}${g(112, 10, {renk: 'mor', desen: 'benek'}, .58, 5)}${g(20, 66, {renk: 'yesil', desen: 'cizgi'}, .55, 4)}
    <circle cx="142" cy="75" r="27" fill="#fff" fill-opacity=".75" stroke="${KOYU}" stroke-width="6"/><path d="M162 95 176 107" stroke="${KOYU}" stroke-width="10" stroke-linecap="round"/>${g(118, 61, {renk: 'turuncu', aks: 'sapka'}, .4)}</svg>`;
  const ev = modelOku({ad: '', s: ['..M...', 'M.MmN.', 'MmMmBb', '..K...', 'SsSsYy'].slice(0, 3)});
  $('resBlok').innerHTML = `<svg viewBox="-20 -12 280 136">${[...ev.l].sort((a, b) => b.r - a.r).map(b => `<svg x="${b.c * 40}" y="${b.r * 40 - 7}" width="${b.w * 40}" height="47" viewBox="0 0 ${b.w * 40} 47">${blokSvg(b.w, b.k).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`).join('')}</svg>`;
  $('resBesle').innerHTML = `<svg viewBox="0 0 200 110">${g(2, 28, {renk: 'mavi'}, 1.020)}${g(140, 8, {tur: 'balik', renk: 'sari'}, .42, -8)}${g(142, 68, {tur: 'balik', renk: 'kirmizi'}, .42, 6)}</svg>`;
  const sar = (i, x, y, b) => `<svg class="soyler" x="${x}" y="${y}" width="${124 * b}" height="${90 * b}" viewBox="-2 -17 124 90">${SARKICI[i].cizim().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  $('resKoro').innerHTML = `<svg viewBox="0 0 200 110">${sar(0, 4, 0, .72)}${sar(2, 108, 0, .68)}${sar(3, 14, 58, .6)}${sar(1, 112, 60, .6)}</svg>`;
  $('resAkv').innerHTML = `<svg viewBox="0 0 200 74">${[[6, ['M', 'M', 'G', 'M', 'G'], 4, 4, 92], [0, ['K', 'S', 'T'], 112, 2, 42], [2, ['P', 'Y', 'P', 'Y'], 156, 26, 40]].map(([t, k, x, y, w]) => `<svg x="${x}" y="${y}" width="${w}" height="${w * .75}" viewBox="0 0 ${canliOku(t).sut * 40} ${canliOku(t).sat * 40 + 7}">${canliSvg({t, k}).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`).join('')}</svg>`;

  document.querySelectorAll('[data-oyun]').forEach(b => b.onclick = () => baslat(b.dataset.oyun));
  $('ev').onclick = menuye;
  $('tekrar').onclick = () => aktif && OYUN[aktif].tekrar ? OYUN[aktif].tekrar() : soyle(soz);

  /* ---------- Büyükler için ----------
     Çarpma sorusu çocuğun ayarlara girmesini önler */
  function kapi() {
    const a = 6 + rnd(4), b = 6 + rnd(4), d = a * b, sik = karistir([d, d + a, d - b, d + 10]);
    goster('buyuk');
    $('buyuk').innerHTML = `<div class="kutu"><h2>Büyükler için</h2><p>Girmek için: ${a} × ${b} kaç eder?</p><div class="siklar">${sik.map(s => `<button data-s="${s}">${s}</button>`).join('')}</div><button class="kapat">Geri dön</button></div>`;
    $('buyuk').querySelectorAll('[data-s]').forEach(x => x.onclick = () => +x.dataset.s === d ? ayarlar() : menuye());
    $('buyuk').querySelector('.kapat').onclick = menuye;
  }
  const SURE = [5, 10, 15, 20, 30, 0];
  function ayarlar() {
    gunuTazele();
    const dk = Math.floor(S.gun.sn / 60), hak = S.sure + S.gun.ek;
    $('buyuk').innerHTML = `<div class="kutu"><h2>Büyükler için</h2>
      <p>Bugün ${dk} dakika oynadı${S.sure ? `, hakkı ${hak} dakika` : ''}.</p>
      <button class="sat" data-a="sure"><span>Günlük süre</span><b>${S.sure ? S.sure + ' dakika' : 'Sınırsız'}</b></button>
      ${S.sure ? '<button class="sat" data-a="ek"><span>Bugünlük</span><b>5 dakika ekle</b></button>' : ''}
      <button class="sat" data-a="konus"><span>Sesli yönerge</span><b>${S.konus ? 'Açık' : 'Kapalı'}</b></button>
      <button class="sat" data-a="ses"><span>Oyun sesleri</span><b>${S.ses ? 'Açık' : 'Kapalı'}</b></button>
      <h3>Seviyeler</h3>
      ${Object.entries(OYUN).map(([id, o]) => `<div class="sev"><span>${o.ad}<small>${S.set[id]} kez bitirdi</small></span><button data-lv="${id}" data-d="-1" aria-label="${o.ad} seviyesini düşür" ${S.lv[id] < 2 ? 'disabled' : ''}>−</button><b>${S.lv[id]} / ${o.max}</b><button data-lv="${id}" data-d="1" aria-label="${o.ad} seviyesini yükselt" ${S.lv[id] >= o.max ? 'disabled' : ''}>+</button></div>`).join('')}
      <p class="not">Seviye kendiliğinden ayarlanır: üst üste iki temiz turda yükselir, çok yanlışta iner. Süre dolunca oyun yarıda kesilmez, o turun sonunda biter.</p>
      <button class="kapat">Kapat</button></div>`;
    $('buyuk').querySelector('.kapat').onclick = menuye;
    const yap = {sure: () => { S.sure = SURE[(SURE.indexOf(S.sure) + 1) % SURE.length]; }, konus: () => { S.konus = !S.konus; }, ses: () => { S.ses = !S.ses; },
      /* Süre çoktan aşıldıysa ek dakika şimdiden sayılsın */
      ek: () => { S.gun.ek = Math.max(S.gun.ek, Math.ceil(S.gun.sn / 60) - S.sure) + 5; }};
    const kutu = $('buyuk').firstChild;
    kutu.querySelectorAll('[data-a],[data-lv]').forEach(b => b.onclick = () => {
      if (b.dataset.a) yap[b.dataset.a](); else { S.lv[b.dataset.lv] += +b.dataset.d; S.iyi[b.dataset.lv] = 0; }
      const y = $('buyuk').scrollTop; kaydet(); ayarlar(); $('buyuk').scrollTop = y;
    });
  }
  $('buyukAc').onclick = kapi;

  try {
    const s = JSON.parse(localStorage.getItem('cocukodasi'));
    if (s) { Object.assign(S, s, {lv: {...S.lv, ...s.lv}, iyi: {...S.iyi, ...s.iyi}, set: {...S.set, ...s.set}}); for (const id in OYUN) S.lv[id] = Math.min(Math.max(S.lv[id], 1), OYUN[id].max); }
  } catch (e) {}
  if (!Array.isArray(S.tank)) S.tank = [];
  S.tank = S.tank.filter(x => CANLI[x?.t] && Array.isArray(x.k));
  gunuTazele();
  if (history.state?.ic) history.back();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
