/* Solitaire ve Spider'ın ortak kart mantığı ve masası.
   Kart değeri v = kimlik * 2 + (açık mı). Kimlikten: sayı = id % 13 (0 = As, 12 = Papaz), takım = id / 13.
   Takımlar: 0 maça, 1 kupa, 2 sinek, 3 karo; tek numaralılar kırmızı. */
const rankOf = v => (v >> 1) % 13;
const suitOf = (v, n = 4) => Math.floor((v >> 1) / 13) % n;
const isUp = v => v & 1;
const last = a => a[a.length - 1];
const snap = p => p.map(x => String.fromCharCode(...x.map(v => v + 256))).join(',');
const unsnap = s => s.split(',').map(x => [...x].map(c => c.charCodeAt(0) - 256));
const flipTop = a => { if (a.length && !isUp(last(a))) a[a.length - 1] |= 1; };

/* Bilgisayarın ipuçlarıyla bitirebildiği bir dağıtım ara; süre dolarsa rastgele dağıtım ver */
function dealWinnable(L, n, ms) {
  const end = Date.now() + ms;
  let p;
  do { p = L.deal(n); if (L.playout(p.map(x => x.slice()), n)) return p; } while (Date.now() < end);
  return p;
}

/* ---------- Ekran ---------- */
const SUIT = [
  '<path d="M12 2C7 7 2.5 10 2.5 14.2c0 2.8 2 4.6 4.4 4.6 1.6 0 3-.8 3.9-2-.2 2.2-1 3.9-2.6 5.2h7.6c-1.6-1.3-2.4-3-2.6-5.2.9 1.2 2.3 2 3.9 2 2.4 0 4.4-1.8 4.4-4.6C21.5 10 17 7 12 2z"/>',
  '<path d="M12 21.5C5 15.500 2 12 2 8 2 4.700 4.400 2.500 7 2.500c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 2.600 0 5 2.200 5 5.500 0 4-3 7.500-10 13.500z"/>',
  '<circle cx="12" cy="7" r="4.900"/><circle cx="6.800" cy="14" r="4.900"/><circle cx="17.200" cy="14" r="4.900"/><path d="M10.500 10h3c0 5.500.800 9 2.700 12H7.800c1.900-3 2.700-6.500 2.700-12z"/>',
  '<path d="M12 1.500 20 12l-8 10.500L4 12z"/>'
];
const SUITCOL = ['#1d1a14', '#c4211b', '#1d1a14', '#c4211b'];
const LABEL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const suitSvg = (s, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="${SUITCOL[s]}" aria-hidden="true">${SUIT[s]}</svg>`;

/* g: {title, L (mantık), cols, tab (ilk sütunun yığın no'su), count (kart sayısı), ratio, fan, suits(),
       spot(pi, i, len) -> üst sıradaki yer (sütun birimi), dests(pi, i) -> sıralı hedefler,
       stock(m), won(p), statKey(m), sub(m), choose, winText, auto?(m)} */
function cardTable(id, g) {
  gameScreen(id, g.title, ['undo', 'hint', 'newg']);
  const area = $(id + '-area'); area.classList.add('felt');
  let els = [], slots = [], pos = {}, dim = null, timer = 0, zt = 0, drag = null;

  function build() {
    const n = g.suits(), np = S[id].p.length;
    area.innerHTML = Array.from({length: np}, (_, k) => `<div class="slot" data-p="${k}">${g.slot?.(k) || ''}</div>`).join('') +
      Array.from({length: g.count}, (_, c) => { const s = suitOf(c * 2, n); return `<div class="k" data-c="${c}"><div class="fr" style="color:${SUITCOL[s]}"><b>${LABEL[c % 13]}</b>${suitSvg(s, 'sm')}${suitSvg(s, 'lg')}</div></div>`; }).join('');
    slots = [...area.querySelectorAll('.slot')]; els = [...area.querySelectorAll('.k')];
  }
  function layout() {
    if (!S[id] || !els.length) return;
    const aw = area.clientWidth - 6, ah = area.clientHeight - 6, gap = aw < 420 ? 2 : 6;
    const cw = Math.min((aw - gap * (g.cols - 1)) / g.cols, ah * .27 / g.ratio, 104), ch = cw * g.ratio;
    dim = {cw, ch, gap, x0: (area.clientWidth - cw * g.cols - gap * (g.cols - 1)) / 2, y0: 3, y1: ch + 13, ah};
    area.style.setProperty('--cw', cw + 'px'); area.style.setProperty('--ch', ch + 'px');
    render();
  }
  const colX = c => dim.x0 + c * (dim.cw + dim.gap);
  function render() {
    const m = S[id], {cw, ch} = dim, moved = [];
    let z = 1;
    m.p.forEach((pile, pi) => {
      const tab = pi >= g.tab, o = tab ? pi - g.tab : g.spot(pi, 0, 0);
      slots[pi].style.left = colX(o) + 'px'; slots[pi].style.top = (tab ? dim.y1 : dim.y0) + 'px';
      let y = dim.y1, up = cw * g.fan, down = cw * .24;
      if (tab && pile.length) { // sığmayan sütunu sıkıştır
        const nd = pile.filter(v => !isUp(v)).length, need = nd * down + (pile.length - 1 - nd) * up, room = dim.ah - dim.y1 - ch;
        if (need > room) { const k = Math.max(.2, room / need); up *= k; down *= k; }
      }
      pile.forEach((v, i) => {
        const x = tab ? colX(o) : colX(g.spot(pi, i, pile.length)), yy = tab ? y : dim.y0, c = v >> 1, el = els[c], old = pos[c];
        el.classList.toggle('up', !!isUp(v));
        el.style.left = x + 'px'; el.style.top = yy + 'px';
        const mv = old && (Math.abs(old.x - x) > 1 || Math.abs(old.y - yy) > 1);
        el.style.zIndex = z + (mv ? 300 : 0); if (mv) moved.push([el, z]);
        pos[c] = {x, y: yy, pi, i}; z++;
        if (tab) y += isUp(v) ? up : down;
      });
    });
    clearTimeout(zt); zt = setTimeout(() => { moved.forEach(([el, k]) => el.style.zIndex = k); }, 230);
    $(id + '-sub').textContent = g.sub(m);
    $(id + '-undo').disabled = !m.h.length || m.done;
    $(id + '-hint').disabled = m.done;
  }
  function act(fn) { // geri alınabilir hamle
    const m = S[id], before = snap(m.p);
    fn(m.p); m.h.push(before); render(); save(); check();
  }
  function check() {
    const m = S[id];
    if (g.won(m.p)) { finish(id, g.statKey(m), g.winText); render(); return; }
    clearTimeout(timer); timer = 0;
    const a = g.auto?.(m.p);
    if (a) timer = setTimeout(() => {
      timer = 0;
      if (S[id] !== m || S.screen !== id) return;
      g.L.move(m.p, a.a, a.i, a.b); sfx.pick(); render(); save(); check();
    }, 170);
  }
  function go(a, i, b) { sfx[b < g.tab ? 'match' : 'pick'](); act(p => g.L.move(p, a, i, b, g.suits())); }
  function tap(pi, i) {
    const m = S[id];
    if (pi === 0) { const msg = g.L.stockMsg(m.p); if (msg) { sfx.no(); toast(msg); } else { sfx.pick(); act(p => g.L.stock(p, g.suits(), m.opt)); } return; }
    const pile = m.p[pi]; if (!pile.length) return;
    // Önce dokunulan kart, olmazsa aynı sütunda ona en yakın oynanabilir kart
    const order = pi >= g.tab ? pile.map((_, k) => k).sort((x, y) => Math.abs(x - i) - Math.abs(y - i)) : [pile.length - 1];
    for (const k of order) {
      if (!g.L.grab(m.p, pi, k, g.suits())) continue;
      const d = g.L.dests(m.p, pi, k, g.suits());
      if (d.length) { go(pi, k, d[0]); return; }
    }
    if (pi < g.tab && pi !== 1) return;
    flash(els[pile[i] >> 1], 'no'); sfx.no(); toast('Bu kart şimdi bir yere gitmiyor');
  }

  /* Dokunma ve isteğe bağlı sürükleme */
  area.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || timer || !active(id) || drag) return;
    const el = e.target.closest('.k,.slot'); if (!el) return;
    const at = el.dataset.c ? pos[el.dataset.c] : {pi: +el.dataset.p, i: 0};
    const ok = el.dataset.c && at.pi && g.L.grab(S[id].p, at.pi, at.i, g.suits());
    drag = {pid: e.pointerId, x: e.clientX, y: e.clientY, pi: at.pi, i: at.i, on: false, cards: ok ? S[id].p[at.pi].slice(at.i).map(v => v >> 1) : null};
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pid || !drag.cards) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 12) return;
    drag.on = true;
    drag.cards.forEach((c, k) => { const s = els[c]; s.classList.add('drag'); s.style.zIndex = 700 + k; s.style.left = pos[c].x + dx + 'px'; s.style.top = pos[c].y + dy + 'px'; });
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag; drag = null;
    if (e.type === 'pointercancel' || !active(id)) { if (d.on) { d.cards.forEach(c => els[c].classList.remove('drag')); render(); } return; }
    if (!d.on) { tap(d.pi, d.i); return; }
    d.cards.forEach(c => els[c].classList.remove('drag'));
    const p = S[id].p, c0 = pos[d.cards[0]], x = c0.x + e.clientX - d.x, y = c0.y + e.clientY - d.y;
    let best = null, bd = dim.cw * .8;
    p.forEach((pile, k) => {
      if (k === d.pi || !g.L.fits(p, p[d.pi][d.i], k, d.cards.length)) return;
      const dx = Math.abs(x - parseFloat(slots[k].style.left)), top = k < g.tab;
      if (dx < bd && (top ? y < dim.y1 : y > dim.y1 - dim.ch * .8)) { bd = dx; best = k; }
    });
    if (best === null) { sfx.no(); render(); } else go(d.pi, d.i, best);
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  function undo() { const m = S[id]; if (timer || !m.h.length) return; m.p = unsnap(m.h.pop()); render(); save(); }
  function restart() { const m = S[id]; clearTimeout(timer); timer = 0; if (m.h.length) m.p = unsnap(m.h[0]); m.h = []; m.t = 0; render(); save(); }
  $(id + '-undo').onclick = undo;
  $(id + '-newg').onclick = () => g.choose(restart);
  $(id + '-hint').onclick = () => {
    const m = S[id]; if (timer) return;
    const h = g.L.hint(m.p, g.suits(), m.opt);
    if (!h) {
      dialog('İpucu bulamadım', 'İşe yarayacak bir hamle göremiyorum. Birkaç hamle geri alıp başka yol deneyebilirsin.', [
        m.h.length && {t: 'Geri al', c: 'pri', f: () => { closeDlg(); undo(); }},
        {t: 'Bu oyunu baştan başlat', f: () => { closeDlg(); restart(); }},
        {t: 'Yeni oyun', f: () => g.choose(restart)},
        {t: 'Vazgeç', f: closeDlg}]);
      return;
    }
    const topEl = k => m.p[k].length ? els[last(m.p[k]) >> 1] : slots[k];
    if (h.stock) { flash(topEl(0), 'hint'); return; }
    m.p[h.a].slice(h.i).forEach(v => flash(els[v >> 1], 'hint'));
    flash(topEl(h.b), 'hint');
  };
  GAMES[id] = {
    open() { build(); pos = {}; layout(); if (active(id)) check(); },
    choose: () => g.choose(restart), layout
  };
  return {start(p, opt) { clearTimeout(timer); timer = 0; S[id] = {opt, p, h: [], t: 0, done: false}; GAMES[id].open(); save(); }};
}
