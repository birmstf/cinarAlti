/* Ortak parçalar: kayıt, ses, pencereler, ekran geçişleri. Diğer dosyalardan önce yüklenir. */
const $ = id => document.getElementById(id);
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => `${Math.floor(s / 60)} dk ${s % 60} sn`;

/* En iyi sonuç: puanlı oyunlarda p, ötekilerde süre */
const bestText = st => st.p ? `${st.p} puan` : fmt(st.best);

/* ---------- Kayıt ----------
   Her oyunun durumu S[id] altında; ortak alanlar: h (geri al), t (saniye), done. */
const SAVE_V = 2;
const S = {v: SAVE_V, screen: 'menu', sound: true, sudErr: true, font: 0, stats: {}, mj: null, sol: null, sud: null, spi: null, kel: null, vad: null, yol: {mj: [], kel: []}};
function save() { try { localStorage.setItem('oyunodasi', JSON.stringify(S)); } catch (e) {} }

/* Oyunlar buraya kendini yazar: {open, choose, layout} */
const GAMES = {};
const active = id => !!S[id] && !S[id].done;

/* ---------- Ses ---------- */
let ac;
function beep(fr, dur, when = 0, type = 'sine', vol = .12) {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
    o.type = type; o.frequency.value = fr; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch (e) {}
}
const sfx = {
  pick: () => beep(660, .08, 0, 'triangle'),
  match: () => { beep(784, .12, 0, 'triangle'); beep(1046, .16, .08, 'triangle'); },
  no: () => beep(170, .14, 0, 'square', .05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, .3, i * .14, 'triangle'))
};
function sndLabel() { document.querySelectorAll('[data-snd]').forEach(b => b.textContent = S.sound ? 'Ses açık' : 'Ses kapalı'); }

/* ---------- Oyun ekranı iskeleti ---------- */
const ICON = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  hint: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
  shuf: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  newg: '<path d="M12 5v14M5 12h14"/>',
  note: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  far: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500 21 21M7.500 10.500h6"/>',
  err: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>'
};
const TOOL = {undo: 'Geri al', hint: 'İpucu', shuf: 'Karıştır', newg: 'Yeni', note: 'Not', err: 'Hata', far: 'Uzak'};
/* Düğmeler `${id}-undo` gibi, alt başlık `${id}-sub`, oyun alanı `${id}-area` kimliğini alır */
function gameScreen(id, title, tools, extra = '') {
  const el = document.createElement('section');
  el.id = id; el.className = 'scr game';
  el.innerHTML = `<div class="bar"><button class="ib" data-back>‹ Menü</button><div class="ttl">${title}<span id="${id}-sub"></span></div><button class="ib" data-snd></button></div>
    <div class="area" id="${id}-area"></div>${extra}
    <div class="tools" style="--n:${tools.length}">${tools.map(t => `<button id="${id}-${t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[t]}</svg>${TOOL[t]}</button>`).join('')}</div>`;
  document.body.insertBefore(el, $('dlg'));
  el.querySelector('[data-back]').onclick = () => show('menu');
  el.querySelector('[data-snd]').onclick = () => { S.sound = !S.sound; sndLabel(); save(); };
}
function flash(el, cls) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), cls === 'hint' ? 2100 : 350);
}

/* ---------- Pencereler ---------- */
let dlgOpen = false;
function dialog(title, text, btns) {
  $('toast').classList.remove('on');
  const box = $('box'); box.innerHTML = '';
  const h = document.createElement('h2'); h.textContent = title; box.appendChild(h);
  if (text instanceof Node) box.appendChild(text);
  else if (text) { const p = document.createElement('p'); p.textContent = text; box.appendChild(p); }
  const wrap = document.createElement('div'); wrap.className = 'btns';
  btns.filter(Boolean).forEach(b => {
    const el = document.createElement('button'); if (b.c) el.className = b.c;
    el.textContent = b.t;
    if (b.s) { const sm = document.createElement('small'); sm.textContent = b.s; el.appendChild(sm); }
    el.onclick = b.f; wrap.appendChild(el);
  });
  box.appendChild(wrap); $('dlg').classList.add('on'); dlgOpen = true;
  wrap.firstChild?.focus({preventScroll: true}); box.scrollTop = 0;
}
function closeDlg() { document.querySelectorAll('.cf').forEach(c => c.remove()); $('dlg').classList.remove('on'); dlgOpen = false; }
/* list: [{t: ad, k: istatistik anahtarı ya da s: açıklama, f: başlat}]; restart: oyunu baştan başlatan işlev */
function levelDialog(id, text, list, restart) {
  const b = list.map((o, i) => {
    const st = S.stats[o.k];
    return {t: o.t, s: o.s || (st?.won ? `${st.won} kez bitirdin · en iyi ${bestText(st)}` : 'Henüz bitirmedin'), c: i ? '' : 'pri',
      f: () => { closeDlg(); show(id, true); o.f(); }};
  });
  if (active(id) && restart) b.push({t: 'Bu oyunu baştan başlat', f: () => { closeDlg(); restart(); }});
  b.push(active(id) ? {t: 'Vazgeç', f: closeDlg} : {t: 'Menüye dön', f: () => { closeDlg(); show('menu'); }});
  dialog('Hangi oyun?', text, b);
}
/* Oyun bitti: istatistik, kutlama, pencere. statKey boşsa istatistik tutmaz; next: ilk düğme, extra: ek düğme */
function finish(id, statKey, text, next, extra) {
  const m = S[id]; m.done = true;
  const st = statKey ? S.stats[statKey] ||= {won: 0, best: 0} : {won: 0, best: 0};
  st.won++; const rec = !st.best || m.t < st.best; if (rec) st.best = m.t;
  save(); sfx.win(); confetti();
  setTimeout(() => S[id] === m && S.screen === id && !dlgOpen && dialog('Tebrikler!', `${text} Süre: ${fmt(m.t)}${rec && st.won > 1 ? ' — yeni rekor!' : ''}`, [
    next || {t: 'Yeni oyun', c: 'pri', f: () => GAMES[id].choose()}, extra,
    {t: 'Menüye dön', f: () => { closeDlg(); show('menu'); }}
  ]), 500);
}

/* ---------- Bölüm yolculuğu ----------
   S.yol[id] = bitirilen bölümlerin yıldızları, sırayla. Dizinin boyu kadar bölüm bitmiştir. */
const yolNext = (id, total) => Math.min(S.yol[id].length + 1, total);
const yolText = (id, total) => `${S.yol[id].length} / ${total} bitti · ${S.yol[id].reduce((a, b) => a + b, 0)} yıldız`;
/* Süre değil yalnız yardım sayılır: ipucu ve karıştırma */
function yolWin(id, n, help = 0, total, play, text) {
  const st = help < 3 ? 3 : help < 7 ? 2 : 1, a = S.yol[id];
  a[n - 1] = Math.max(a[n - 1] || 0, st);
  finish(id, null, `${'★'.repeat(st)}${'☆'.repeat(3 - st)} Bölüm ${n} tamam! ${n === total ? 'Son bölümü de bitirdin, yolculuk tamamlandı!' : text}`,
    n < total ? {t: `Sıradaki: Bölüm ${n + 1}`, c: 'pri', f: () => { closeDlg(); play(n + 1); }} : null);
}
function yolMap(id, total, play, art) {
  const el = document.createElement('div'), open = yolNext(id, total); el.className = 'yol';
  el.innerHTML = Array.from({length: total}, (_, i) => {
    const n = i + 1, st = S.yol[id][i] || 0;
    return `<button data-n="${n}" class="${n === open && !st ? 'now' : ''}" ${n > open ? 'disabled' : ''} aria-label="Bölüm ${n}${n > open ? ', kilitli' : `, ${st} yıldız`}"><b>${n}</b>${art ? art(n) : ''}<span>${n > open ? 'Kilitli' : st ? '★'.repeat(st) + '☆'.repeat(3 - st) : 'Oyna'}</span></button>`;
  }).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { closeDlg(); play(+b.dataset.n); } };
  dialog('Bölümler', el, [active(id) ? {t: 'Vazgeç', f: closeDlg} : {t: 'Geri', f: () => GAMES[id].choose()}]);
  const now = el.querySelector(`[data-n="${open}"]`); el.scrollTop = now.offsetTop - el.clientHeight / 2 + now.offsetHeight / 2;
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cs = ['#ffb627', '#c8312b', '#39d98a', '#4f8cff', '#fff'];
  for (let k = 0; k < 60; k++) {
    const c = document.createElement('i'); c.className = 'cf';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${cs[k % 5]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2.4 + Math.random() * 1.6}s`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 5500);
  }
}
let tt;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }

/* ---------- Ekranlar ---------- */
function show(scr, fresh) {
  S.screen = scr;
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === scr));
  if (scr === 'menu') menuText();
  else if (!fresh) GAMES[scr].open();
  save();
  /* Oyun ekranı geçmişte ayrı bir adım: Android geri tuşu menüye döner */
  const inGame = !!history.state?.game;
  if (scr !== 'menu' && !inGame) history.pushState({game: scr}, '');
  if (scr === 'menu' && inGame) history.back();
}
function enter(id) { if (active(id)) show(id); else { show(id, true); GAMES[id].choose(); } }
addEventListener('popstate', () => {
  const id = history.state?.game;
  if (history.state?.dlg) { if (!dlgOpen) history.back(); return; }
  if (!id) { if (S.screen !== 'menu') { closeDlg(); show('menu'); } else closeDlg(); }
  else if (S.screen === 'menu') { if (active(id)) show(id); else history.back(); }
});
function menuText() {
  const h = new Date().getHours();
  const g = h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
  $('hi').textContent = `${g}! Hangi oyunu oynayalım?`;
  document.querySelectorAll('[data-game]').forEach(b => {
    const sm = b.querySelector('small'); sm.dataset.t ||= sm.textContent;
    sm.textContent = active(b.dataset.game) ? 'Kaldığın yerden devam' : sm.dataset.t;
  });
}
addEventListener('resize', () => GAMES[S.screen]?.layout());
addEventListener('keydown', e => { if (e.key !== 'Escape' || !dlgOpen) return; if (S.screen === 'menu') history.back(); else if (active(S.screen)) closeDlg(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
setInterval(() => {
  if (!active(S.screen) || dlgOpen || document.hidden) return;
  if (++S[S.screen].t % 15 === 0) save();
}, 1000);
