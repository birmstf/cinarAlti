/* Sudoku. Kareler 0-80; boş = 0. n: not maskeleri (bit d-1) */
const PEERS = Array.from({length: 81}, (_, i) => {
  const r = Math.floor(i / 9), c = i % 9, out = [];
  for (let j = 0; j < 81; j++) {
    const y = Math.floor(j / 9), x = j % 9;
    if (j !== i && (y === r || x === c || (Math.floor(y / 3) === Math.floor(r / 3) && Math.floor(x / 3) === Math.floor(c / 3)))) out.push(j);
  }
  return out;
});
const UNITS = [];
for (let k = 0; k < 9; k++) {
  UNITS.push(Array.from({length: 9}, (_, j) => k * 9 + j), Array.from({length: 9}, (_, j) => j * 9 + k),
    Array.from({length: 9}, (_, j) => (Math.floor(k / 3) * 3 + Math.floor(j / 3)) * 9 + (k % 3) * 3 + j % 3));
}
const cands = (g, i) => { let m = 511; for (const j of PEERS[i]) if (g[j]) m &= ~(1 << (g[j] - 1)); return m; };
const DIG = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/* Çözümleri say (en çok limit); ilkini sols'a koy */
function sudSolve(g, limit, sols = []) {
  let bi = -1, bm = 0, bn = 10;
  for (let i = 0; i < 81 && bn > 1; i++) if (!g[i]) {
    const m = cands(g, i); let n = 0; for (let x = m; x; x &= x - 1) n++;
    if (n < bn) { bn = n; bi = i; bm = m; }
  }
  if (bi < 0) { sols.push(g.slice()); return sols; }
  for (const d of shuffle(DIG.filter(d => bm >> (d - 1) & 1))) { g[bi] = d; sudSolve(g, limit, sols); g[bi] = 0; if (sols.length >= limit) break; }
  return sols;
}
/* Tahmin gerektirmeyen bir sonraki kare: [kare, rakam] */
function sudSingle(g) {
  const cs = g.map((v, i) => v ? 0 : cands(g, i));
  for (let i = 0; i < 81; i++) if (cs[i] && !(cs[i] & (cs[i] - 1))) return [i, Math.log2(cs[i]) + 1];
  for (const u of UNITS) for (const d of DIG) { const w = u.filter(i => cs[i] >> (d - 1) & 1); if (w.length === 1) return [w[0], d]; }
  return null;
}
function sudEasy(g) { g = g.slice(); for (let s; (s = sudSingle(g));) g[s[0]] = s[1]; return g.every(Boolean); }
const SUDL = {kolay: ['Kolay', 42], orta: ['Orta', 34], zor: ['Zor', 28]};
function sudMake(lvl) {
  const sol = sudSolve(new Array(81).fill(0), 1)[0], g = sol.slice();
  let left = 81;
  for (const i of shuffle(sol.map((_, k) => k))) {
    if (left <= SUDL[lvl][1]) break;
    const v = g[i]; g[i] = 0;
    if (lvl === 'zor' ? sudSolve(g.slice(), 2).length === 1 : sudEasy(g)) left--; else g[i] = v;
  }
  return {g, sol};
}

/* ---------- Ekran ---------- */
{
  gameScreen('sud', 'Sudoku', ['undo', 'hint', 'note', 'err', 'newg'], `<div class="pad" id="pad">${DIG.map(d => `<button data-d="${d}">${d}</button>`).join('')}<button data-d="0">Sil</button></div>`);
  const area = $('sud-area'), grid = document.createElement('div');
  grid.className = 'sgrid'; area.appendChild(grid);
  grid.innerHTML = Array.from({length: 81}, (_, i) => `<div class="s" data-i="${i}"></div>`).join('');
  const cells = [...grid.children];
  let sel = -1, note = false;

  function layout() {
    const w = Math.floor(Math.min(area.clientWidth, area.clientHeight, 640) - 4);
    grid.style.width = grid.style.height = w + 'px'; grid.style.setProperty('--s', w / 9 + 'px');
  }
  function render() {
    const m = S.sud, cur = sel >= 0 ? m.c[sel] : 0;
    cells.forEach((el, i) => {
      const v = m.c[i];
      el.innerHTML = v || (m.n[i] ? `<small>${DIG.map(d => `<i>${m.n[i] >> (d - 1) & 1 ? d : ''}</i>`).join('')}</small>` : '');
      el.className = 's' + (m.g[i] ? ' giv' : '') + (sel >= 0 && PEERS[sel].includes(i) ? ' peer' : '') +
        (cur && v === cur ? ' same' : '') + (i === sel ? ' sel' : '') + (S.sudErr && v && v !== m.sol[i] ? ' bad' : '');
    });
    const n = m.c.filter(v => !v).length;
    $('sud-sub').textContent = m.done ? 'Bitti!' : `${SUDL[m.lvl][0]} · ${n} boş`;
    $('sud-undo').disabled = !m.h.length || m.done;
    $('sud-hint').disabled = m.done;
    $('sud-note').setAttribute('aria-pressed', note); $('sud-err').setAttribute('aria-pressed', S.sudErr);
    document.querySelectorAll('#pad button').forEach(b => { const d = +b.dataset.d; b.disabled = m.done || (d > 0 && m.c.filter(v => v === d).length >= 9); });
  }
  function put(i, d) { // d = 0 siler
    const m = S.sud, wasFull = m.c.every(Boolean);
    m.h.push([m.c.join(''), m.n.join()]);
    m.c[i] = d; m.n[i] = 0;
    if (d) PEERS[i].forEach(j => m.n[j] &= ~(1 << (d - 1)));
    const ok = !d || d === m.sol[i];
    sfx[S.sudErr && !ok ? 'no' : 'pick']();
    const full = m.c.every(Boolean);
    if (full && m.c.every((v, k) => v === m.sol[k])) { sel = -1; finish('sud', 'sud' + m.lvl, 'Bulmacayı çözdün.'); }
    render(); save();
    if (full && !wasFull && !m.done) dialog('Az kaldı', 'Bütün kareler dolu ama bazı rakamlar yanlış.', [
      {t: 'Yanlışları göster', c: 'pri', f: () => { closeDlg(); S.sudErr = true; render(); save(); }},
      {t: 'Kendim bulayım', f: closeDlg}]);
  }
  function press(d) {
    const m = S.sud; if (!active('sud') || dlgOpen) return;
    if (sel < 0) { toast('Önce bir kareye dokun'); return; }
    if (m.g[sel]) { toast('Bu rakam bulmacanın parçası, değişmez'); return; }
    if (!d) { if (m.c[sel] || m.n[sel]) put(sel, 0); return; }
    if (note) {
      if (m.c[sel]) { toast('Not için kare boş olmalı'); return; }
      m.h.push([m.c.join(''), m.n.join()]); m.n[sel] ^= 1 << (d - 1); sfx.pick(); render(); save(); return;
    }
    if (m.c[sel] !== d && m.c.filter(v => v === d).length < 9) put(sel, d);
  }
  grid.addEventListener('click', e => { const el = e.target.closest('.s'); if (el && active('sud')) { sel = +el.dataset.i; render(); } });
  $('pad').addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(+b.dataset.d); });
  addEventListener('keydown', e => {
    if (S.screen !== 'sud' || dlgOpen) return;
    if (/^[1-9]$/.test(e.key)) press(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete') press(0);
  });
  $('sud-undo').onclick = () => { const m = S.sud, h = m.h.pop(); if (!h) return; m.c = [...h[0]].map(Number); m.n = h[1].split(',').map(Number); render(); save(); };
  $('sud-note').onclick = () => { note = !note; toast(note ? 'Not modu açık: küçük rakam yazar' : 'Not modu kapalı'); render(); };
  $('sud-err').onclick = () => { S.sudErr = !S.sudErr; toast(S.sudErr ? 'Yanlış rakamlar kırmızı görünecek' : 'Yanlış rakamlar gösterilmeyecek'); render(); save(); };
  $('sud-hint').onclick = () => {
    const m = S.sud, bad = m.c.findIndex((v, i) => v && v !== m.sol[i]);
    let msg = 'Bu karenin doğru rakamı ';
    if (bad >= 0) { sel = bad; msg = 'Burada yanlış vardı, doğrusu '; }
    else if (sel < 0 || m.c[sel]) { const s = sudSingle(m.c); sel = s ? s[0] : m.c.indexOf(0); if (s) msg = 'Buraya yalnızca şu gelebilir: '; }
    const i = sel; put(i, m.sol[i]); flash(cells[i], 'hint'); toast(msg + m.sol[i]);
  };
  function restart() { const m = S.sud; m.c = m.g.slice(); m.n = new Array(81).fill(0); m.h = []; m.t = 0; sel = -1; render(); save(); }
  const choose = () => levelDialog('sud', 'Bütün bulmacaların tek bir çözümü vardır.', Object.entries(SUDL).map(([l, [t]]) => ({t, k: 'sud' + l, f: () => {
    const {g, sol} = sudMake(l);
    S.sud = {lvl: l, g, sol, c: g.slice(), n: new Array(81).fill(0), h: [], t: 0, done: false};
    GAMES.sud.open(); save();
  }})), restart);
  $('sud-newg').onclick = choose;
  GAMES.sud = {open() { sel = -1; note = false; layout(); render(); }, choose, layout};
}
