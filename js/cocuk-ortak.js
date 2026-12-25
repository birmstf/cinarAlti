/* Mercan Koyu (çocuk sayfası) ortak parçaları: kayıt, seviye ayarı, çizimler, ses, tur akışı.
   Çınaraltı'dan bağımsızdır; kaydı `cocukodasi` anahtarındadır. */
const rnd = n => Math.floor(Math.random() * n);
const sec = a => a[rnd(a.length)];
const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const TUR_SAYISI = 5;
const S = {v: 1, ses: true, konus: true, sure: 15, gun: {d: '', sn: 0, ek: 0}, lv: {bul: 1, blok: 1, besle: 1, koro: 1, akv: 1}, iyi: {bul: 0, blok: 0, besle: 0, koro: 0, akv: 0}, set: {bul: 0, blok: 0, besle: 0, koro: 0, akv: 0}, tank: []};
/* Oyunlar buraya kendini yazar: {ad, max, kur(seviye), dur?, yerles?, tekrar?, ara?(devam), kutla?} */
const OYUN = {};

/* Seviye çocuğa göre kayar: üst üste iki temiz tur yükseltir, çok yanlış bir tur düşürür */
function seviyeAyarla(id, hata) {
  if (hata <= 1) { if (++S.iyi[id] >= 2) { S.iyi[id] = 0; S.lv[id] = Math.min(S.lv[id] + 1, OYUN[id].max); } }
  else { S.iyi[id] = 0; if (hata >= 4) S.lv[id] = Math.max(S.lv[id] - 1, 1); }
}
/* Günlük süre: sure dakika (0: sınırsız), ek: büyüğün o gün verdiği fazladan dakika */
const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function gunuTazele() { if (S.gun.d !== bugun()) S.gun = {d: bugun(), sn: 0, ek: 0}; }
function sureDoldu() { gunuTazele(); return S.sure > 0 && S.gun.sn >= (S.sure + S.gun.ek) * 60; }

/* ---------- Çizimler (metin döndürür, DOM'suz) ---------- */
const RENK = {mavi: '#4a9be0', turuncu: '#ff8a3d', mor: '#a06be0', yesil: '#45b864', sari: '#ffd23f', kirmizi: '#ec5146', gri: '#a9bac6'};
const RENKAD = {mavi: 'mavi', turuncu: 'turuncu', mor: 'mor', yesil: 'yeşil', sari: 'sarı', kirmizi: 'kırmızı'};
const DESENLER = ['duz', 'cizgi', 'benek'], AKSLAR = ['yok', 'sapka', 'gozluk', 'atki'];
const KOYU = '#12324a';
const cizer = 'stroke="#12324a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const akslar = {
  yok: '',
  sapka: `<path d="M76 15 90 -9 100 19Z" fill="#fff" ${cizer}/><path d="M81 7 96 9M78 14 99 18" stroke="#ec5146" stroke-width="4"/><circle cx="90" cy="-9" r="5" fill="#ec5146" ${cizer}/>`,
  gozluk: `<path d="M83 27 58 23" ${cizer}/><circle cx="92" cy="28" r="10.500" fill="#fff" stroke="#12324a" stroke-width="5"/><circle cx="94" cy="28" r="4" fill="#12324a"/>`,
  atki: `<path d="M70 48 62 68 74 70 78 49Z" fill="#ec5146" ${cizer}/><path d="M68 12Q76 32 69 53L79 53Q86 32 78 13Z" fill="#ec5146" ${cizer}/>`
};
/* tur: 'kb' (köpek balığı) ya da 'balik'; sağa bakar */
function hayvan({tur = 'kb', renk = 'mavi', desen = 'duz', aks = 'yok'}, ek = '') {
  const f = RENK[renk], kb = tur === 'kb';
  const leke = {duz: '',
    cizgi: kb ? '<path d="M34 25v13M45 20v17M56 18v18M67 17v18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' : '<path d="M42 23v24M54 17v36M66 16v38" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    benek: kb ? '<g fill="#fff"><circle cx="35" cy="31" r="4.500"/><circle cx="48" cy="25" r="5"/><circle cx="58" cy="35" r="4.500"/><circle cx="68" cy="23" r="5"/></g>' : '<g fill="#fff"><circle cx="42" cy="30" r="5"/><circle cx="55" cy="23" r="5"/><circle cx="53" cy="41" r="6"/><circle cx="67" cy="33" r="5"/></g>'}[desen];
  const govde = kb
    ? `<path d="M20 36 3 11Q19 15 27 29ZM20 36 7 61Q22 56 29 43Z" fill="${f}" ${cizer}/><path d="M50 19Q53 2 69-3 66 8 76 16Z" fill="${f}" ${cizer}/>
       <path d="M16 36C32 14 78 6 113 30 118 35 113 42 105 45 80 61 36 57 16 36Z" fill="${f}" ${cizer}/><path d="M27 43C52 46 84 47 112 38 111 42 108 43 105 45 82 58 48 57 27 43Z" fill="#fff"/>
       ${leke}<path d="M55 46Q52 61 38 67 58 68 71 49Z" fill="${f}" ${cizer}/>
       <path d="M86 43 90 49 94 42.500 98 47 101 41" fill="#fff" stroke="none"/><path d="M84 43Q98 44 108 37" fill="none" ${cizer}/>
       <circle cx="92" cy="28" r="6.500" fill="#fff" ${cizer}/><circle cx="94" cy="28" r="3.200" fill="${KOYU}"/>`
    : `<path d="M32 35 7 14Q14 35 7 56Z" fill="${f}" ${cizer}/><path d="M46 15Q58-2 76 14Z" fill="${f}" ${cizer}/><ellipse cx="65" cy="35" rx="40" ry="23" fill="${f}" ${cizer}/>
       ${leke}<path d="M94 44Q99 45 102 41" fill="none" ${cizer}/><circle cx="86" cy="30" r="6.500" fill="#fff" ${cizer}/><circle cx="88" cy="30" r="3.200" fill="${KOYU}"/>`;
  return `<svg viewBox="-2 -17 124 90" aria-hidden="true">${govde}<g${kb ? '' : ' transform="translate(-6 2)"'}>${akslar[aks]}</g>${ek}</svg>`;
}
/* Köpek balığının açık ağzı; `.acik` yalnız yerken ve şarkı söylerken görünür */
const KBAGIZ = `<g class="acik"><path d="M80 41 118 22Q125 40 108 60Z" fill="#8e1f2b" ${cizer}/><path d="M80 41 108 60Q94 64 78 53Z" fill="#fff" ${cizer}/><path d="M89 37 93 44 98 32 103 40 108 27 113 35 118 22ZM88 46 93 42 96 52 101 46 104 57Z" fill="#fff"/></g>`;
const BLOKRENK = {K: '#e5483d', M: '#3b86d6', S: '#ffcb2e', Y: '#3fae5a', T: '#f58634', B: '#fbfbf6', G: '#93a3ae', N: '#2b3a46', P: '#9b62d8'};
/* w genişliğinde blok: birim 40x40, tepe çıkıntıları üstte 7 birim taşar */
function blokSvg(w, k) {
  const f = BLOKRENK[k], W = w * 40; let s = '';
  for (let i = 0; i < w; i++) s += `<rect x="${i * 40 + 9}" y="1.500" width="22" height="12" rx="3" fill="${f}" stroke="#12324a" stroke-opacity=".55" stroke-width="2"/>`;
  return `<svg viewBox="0 0 ${W} 47" preserveAspectRatio="none" aria-hidden="true">${s}<rect x="1" y="8" width="${W - 2}" height="38" rx="4" fill="${f}" stroke="#12324a" stroke-opacity=".55" stroke-width="2"/><path d="M5 13H${W - 5}" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><path d="M5 42H${W - 5}" stroke="#000" stroke-opacity=".14" stroke-width="5"/></svg>`;
}

/* ---------- Ekran ---------- */
const $ = id => document.getElementById(id);
function kaydet() { try { localStorage.setItem('cocukodasi', JSON.stringify(S)); } catch (e) {} }

let ac;
function bip(fr, sure, sonra = 0, tip = 'triangle', ses = .14, son = fr) {
  if (!S.ses) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + sonra;
    o.type = tip; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(son, t + sure);
    g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(.001, t + sure);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + sure);
  } catch (e) {}
}
const ses = {
  dogru: () => { bip(660, .12); bip(990, .18, .09); },
  yanlis: () => bip(260, .22, 0, 'sine', .12, 190),
  tak: () => { bip(1500, .035, 0, 'square', .06); bip(320, .07, .02); },
  ham: () => { bip(300, .1, 0, 'sawtooth', .07, 130); bip(420, .1, .13, 'sawtooth', .07, 150); },
  tur: () => [523, 659, 784, 1046].forEach((f, i) => bip(f, .28, i * .11))
};
/* Çocuk okuyamaz: yönergeler telefonun Türkçe sesiyle okunur. Türkçe ses yoksa susar, ekrandaki resim yeter. */
let soz = '';
function soyle(metin, yonerge) {
  if (yonerge) soz = metin;
  if (!S.konus || !window.speechSynthesis) return;
  const sesler = speechSynthesis.getVoices(), tr = sesler.find(v => /^tr/i.test(v.lang));
  if (sesler.length && !tr) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin); u.lang = 'tr-TR'; u.rate = .92; if (tr) u.voice = tr;
  speechSynthesis.speak(u);
}
window.speechSynthesis?.getVoices();
const sustur = () => window.speechSynthesis?.cancel();

function salla(el, cls = 'salla') { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
/* Tepsiden sürükleme (Blok Ustası, Akvaryum). kur(i): uçan parçanın öğesi, birak(i, x, y): sol üst köşesi, tik(i): sürüklemeden dokunma.
   Sürüklemeyi iptal eden işlevi döndürür. */
function surukle(t, {kur, tik, birak}) {
  let d = null; const iptal = () => { d?.el.remove(); d = null; };
  t.onpointerdown = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || d) return;
    e.preventDefault(); const i = +b.dataset.i, el = kur(i); el.classList.add('ucan');
    d = {i, el, w: parseFloat(el.style.width), h: parseFloat(el.style.height), id: e.pointerId, x0: e.clientX, y0: e.clientY, git: false};
    t.setPointerCapture(e.pointerId);
  };
  t.onpointermove = e => {
    if (!d || e.pointerId !== d.id) return;
    if (!d.git && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10) return;
    if (!d.git) { d.git = true; document.body.appendChild(d.el); }
    /* Parça parmağın üstünde durur ki çocuk görebilsin */
    d.x = e.clientX - d.w / 2; d.y = e.clientY - d.h - 6; d.el.style.transform = `translate(${d.x}px,${d.y}px)`;
  };
  t.onpointerup = e => { if (!d || e.pointerId !== d.id) return; const q = d; iptal(); if (q.git) birak(q.i, q.x, q.y); else tik(q.i); };
  t.onpointercancel = iptal;
  return iptal;
}
function kabarcik(n = 26) {
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i'), c = 10 + rnd(30); b.className = 'kab';
    b.style.cssText = `left:${rnd(100)}vw;width:${c}px;height:${c}px;animation-delay:${Math.random() * .7}s;animation-duration:${1.6 + Math.random() * 1.4}s`;
    document.body.appendChild(b); setTimeout(() => b.remove(), 3800);
  }
}

/* ---------- Ekran geçişi ve tur akışı ----------
   Menü dışındaki her ekran geçmişte tek adım: geri tuşu hep menüye döner */
let ekran = 'menu', aktif = null, turNo = 0, bilet = 0;
function goster(id) {
  if (aktif && id !== 'oyun') { OYUN[aktif].dur?.(); aktif = null; }
  bilet++; ekran = id;
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  if (id !== 'menu' && !history.state?.ic) history.pushState({ic: 1}, '');
  kaydet();
}
function menuye() { sustur(); if (history.state?.ic) history.back(); else goster('menu'); }
addEventListener('popstate', () => { sustur(); if (!history.state?.ic) goster('menu'); });
/* Ekran ya da tur değiştiyse çalışmayan zamanlayıcı */
function sonra(ms, f) { const b = bilet; setTimeout(() => { if (b === bilet) f(); }, ms); }

function baslat(id) {
  if (sureDoldu()) return uyku();
  bip(620, .07); /* ses sistemi oyun başlamadan ısınsın */
  if (aktif) OYUN[aktif].dur?.();
  aktif = id; turNo = 0; goster('oyun'); turKur();
}
function turKur() {
  bilet++;
  $('turlar').innerHTML = Array.from({length: TUR_SAYISI}, (_, i) => `<i class="${i < turNo ? 'dolu' : i === turNo ? 'simdi' : ''}"></i>`).join('');
  $('turlar').setAttribute('aria-label', `${TUR_SAYISI} turun ${turNo + 1}. turu`);
  $('alan').className = 'a-' + aktif; $('alan').innerHTML = '';
  OYUN[aktif].kur(S.lv[aktif]);
}
function turBitti(hata, metin) {
  seviyeAyarla(aktif, hata); turNo++;
  $('turlar').children[turNo - 1].className = 'dolu yeni';
  ses.tur(); kabarcik(); soyle(metin || sec(['Harika!', 'Süper buldun!', 'Çok dikkatlisin!', 'Aferin!'])); kaydet();
  sonra(2300, () => {
    OYUN[aktif].dur?.();
    const devam = () => { if (turNo >= TUR_SAYISI) setBitti(); else if (sureDoldu()) uyku(); else turKur(); };
    /* Set sonu ekranı kendi kutlamasını gösterir; süre dolduysa o ekran çıkmaz, ara gösterilir */
    if (OYUN[aktif].ara && (turNo < TUR_SAYISI || sureDoldu())) OYUN[aktif].ara(devam); else devam();
  });
}
function setBitti() {
  const id = aktif; S.set[id]++;
  if (sureDoldu()) return uyku();
  goster('perde');
  $('perde').className = 'scr on';
  $('perde').innerHTML = `${OYUN[id].kutla?.() || `<div class="kutlama">${hayvan({renk: 'mavi', aks: 'sapka'})}</div>`}<h2>Hepsini bitirdin!</h2>
    <div class="iki"><button id="pEv">Oyunlar</button><button id="pTekrar">Bir daha</button></div>`;
  $('pEv').onclick = menuye; $('pTekrar').onclick = () => baslat(id);
  kabarcik(40); soyle('Hepsini bitirdin! Harikasın!');
}
function uyku() {
  goster('perde');
  $('perde').className = 'scr on gece';
  $('perde').innerHTML = `<div class="kutlama uyur">${hayvan({renk: 'mavi'}, `<circle cx="92" cy="28" r="8.500" fill="${RENK.mavi}"/><path d="M85 28Q92 34 99 28" fill="none" ${cizer}/>`)}</div>
    <h2>Köpek balığı uyudu</h2><p>Bugünlük bu kadar. Yarın yine oynarız!</p><div class="iki"><button id="pEv">Tamam</button></div>`;
  $('pEv').onclick = menuye;
  soyle('Köpek balığının uykusu geldi. Bugünlük bu kadar. Yarın yine oynarız!');
}
addEventListener('resize', () => aktif && OYUN[aktif].yerles?.());
document.addEventListener('visibilitychange', () => { if (document.hidden) { sustur(); kaydet(); } });
setInterval(() => { if (!aktif || document.hidden) return; gunuTazele(); if (++S.gun.sn % 10 === 0) kaydet(); }, 1000);
