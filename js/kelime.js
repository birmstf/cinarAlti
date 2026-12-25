/* Kelime: verilen harflerden kelime bulma. Bölümler kelime-veri.js içinde.
   S.kel: n bölüm, f bulunan kelimelerin sıraları, r kelime başına açılan harf sayısı, x ek kelimeler, o harf dizilişi */
{
  const up = s => s.toLocaleUpperCase('tr');
  gameScreen('kel', 'Kelime', ['hint', 'shuf', 'newg']);
  const area = $('kel-area'), TOTAL = KEL_BOLUM.length;
  area.innerHTML = '<div class="kw" id="kel-words"></div><div class="kcur"><button id="kel-del">Sil</button><output id="kel-cur"></output><button id="kel-ok">Tamam</button></div><div class="kr" id="kel-ring"></div>';
  const ring = $('kel-ring');
  let pick = [], drag = null; // pick: seçili harflerin sıraları

  function layout() {
    const w = area.clientWidth, h = area.clientHeight, wide = w > h * 1.15;
    area.style.setProperty('--kr', Math.round(wide ? Math.min(h - 16, w * .48, 230) : Math.min(230, Math.max(196, h * .42))) + 'px');
    if (S.kel) { render(); place(); }
  }
  function place() {
    const n = S.kel.o.length, R = parseFloat(area.style.getPropertyValue('--kr')) / 2;
    [...ring.children].forEach((b, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; b.style.left = R + Math.cos(a) * (R - 33) + 'px'; b.style.top = R + Math.sin(a) * (R - 33) + 'px'; });
  }
  function letters() { ring.innerHTML = S.kel.o.map((c, i) => `<button data-i="${i}">${up(c)}</button>`).join(''); place(); }
  function render() {
    const m = S.kel, W = KEL_BOLUM[m.n - 1];
    area.style.setProperty('--kc', (W.length > 6 ? 29 : 34) + 'px');
    $('kel-words').innerHTML = W.map((w, k) => { const ok = m.f.includes(k); return `<div class="${ok ? 'ok' : ''}" data-k="${k}">${[...w].map((c, i) => `<i>${ok || i < m.r[k] ? up(c) : ''}</i>`).join('')}</div>`; }).join('');
    $('kel-sub').textContent = m.done ? 'Bitti!' : `Bölüm ${m.n} · ${m.f.length} / ${W.length}`;
    $('kel-hint').disabled = $('kel-shuf').disabled = m.done;
    current();
  }
  function current() {
    $('kel-cur').textContent = up(pick.map(i => S.kel.o[i]).join(''));
    $('kel-del').disabled = !pick.length; $('kel-ok').disabled = pick.length < 2;
    [...ring.children].forEach((b, i) => b.classList.toggle('on', pick.includes(i)));
  }
  function found(k) {
    const m = S.kel, W = KEL_BOLUM[m.n - 1];
    m.f.push(k); m.r[k] = W[k].length; sfx.match();
    if (m.f.length === W.length) yolWin('kel', m.n, m.help, TOTAL, start, 'Bütün kelimeleri buldun.');
    render(); save();
    const el = $('kel-words').querySelector(`[data-k="${k}"]`); el.scrollIntoView({block: 'nearest'}); flash(el, 'hint');
  }
  function submit() {
    const m = S.kel, w = pick.map(i => m.o[i]).join(''), k = KEL_BOLUM[m.n - 1].indexOf(w);
    pick = []; current();
    if (w.length < 2) return;
    if (k >= 0 && !m.f.includes(k)) { found(k); return; }
    if (k >= 0 || m.x.includes(w)) { sfx.pick(); toast(`${up(w)} zaten bulundu`); return; }
    if (KEL_SOZLUK.has(w)) { m.x.push(w); sfx.match(); save(); toast(`${up(w)} de doğru bir kelime ama bu bölümde aranmıyor`); return; }
    flash($('kel-cur'), 'no'); sfx.no(); toast(w.length < 3 ? 'Kelimeler en az 3 harfli' : `${up(w)} bu bölümde yok`);
  }

  /* Harflere tek tek dokunulur ya da parmak kaldırmadan üzerlerinden geçilir */
  const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#kel-ring button'); return b ? +b.dataset.i : -1; };
  ring.addEventListener('pointerdown', e => {
    if (!active('kel') || !e.isPrimary || drag) return;
    const i = at(e); if (i < 0) return;
    e.preventDefault();
    drag = {id: e.pointerId, i, on: false};
    if (pick[pick.length - 1] === i) { pick.pop(); drag.off = true; } else if (!pick.includes(i)) { pick.push(i); sfx.pick(); }
    current();
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const i = at(e); if (i < 0 || i === drag.i) return;
    if (drag.off && !drag.on) pick.push(drag.i);
    drag.on = true; drag.i = i;
    if (pick[pick.length - 2] === i) pick.pop(); else if (!pick.includes(i)) { pick.push(i); sfx.pick(); }
    current();
  });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.on && active('kel')) { if (e.type === 'pointerup') submit(); else { pick = []; current(); } } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  addEventListener('keydown', e => {
    if (S.screen !== 'kel' || dlgOpen || !active('kel')) return;
    if (e.key === 'Enter') { if (!e.target.closest?.('button')) submit(); return; }
    if (e.key === 'Backspace') { pick.pop(); current(); return; }
    const c = e.key.toLocaleLowerCase('tr'), i = S.kel.o.findIndex((x, k) => x === c && !pick.includes(k));
    if (i >= 0) { pick.push(i); current(); }
  });
  $('kel-del').onclick = () => { pick.pop(); current(); };
  $('kel-ok').onclick = submit;
  $('kel-shuf').onclick = () => { const m = S.kel; pick = []; shuffle(m.o); letters(); current(); save(); };
  $('kel-hint').onclick = () => { // bulunmamış en kısa kelimenin bir harfini aç
    const m = S.kel, W = KEL_BOLUM[m.n - 1], k = W.findIndex((_, i) => !m.f.includes(i));
    m.help++; m.r[k]++;
    if (m.r[k] >= W[k].length) { found(k); return; }
    sfx.pick(); render(); save();
    const el = $('kel-words').querySelector(`[data-k="${k}"]`); el.scrollIntoView({block: 'nearest'}); flash(el, 'hint');
  };
  function start(n) {
    const W = KEL_BOLUM[n - 1], w = W[W.length - 1]; let o;
    do o = shuffle([...w]); while (W.includes(o.join('')));
    S.kel = {n, o, f: [], r: W.map(() => 0), x: [], help: 0, h: [], t: 0, done: false};
    GAMES.kel.open(); save();
  }
  const choose = () => { const n = yolNext('kel', TOTAL); levelDialog('kel', 'Harflere sırayla dokun, sonra Tamam’a bas.', [
    {t: `Bölüm ${n}`, s: 'Yolculuğa devam et', f: () => start(n)},
    {t: 'Bütün bölümler', s: yolText('kel', TOTAL), f: () => yolMap('kel', TOTAL, start)}], () => start(S.kel.n)); };
  $('kel-newg').onclick = choose;
  GAMES.kel = {open() { pick = []; drag = null; letters(); layout(); }, choose, layout, yol: TOTAL};
}
