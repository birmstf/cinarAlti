/* Vadi: altıgen karolarla manzara kurma.
   Karo = 6 harflik dizi, kenarlar sağdan başlayıp saat yönünde: c çayır, o orman, k köy, t tarla, n nehir, r ray.
   Nehir ve ray yalnız kendi türüyle birleşir; ötekiler her yere konur ama aynı kenarlar puan getirir. */
const VDIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
const VTUR = {o: 'Orman', k: 'Köy', t: 'Tarla', n: 'Nehir', r: 'Ray'};
const vkey = (q, r) => q + ',' + r;
const vline = c => c === 'n' || c === 'r';
const vturn = (e, k) => { k = (k % 6 + 6) % 6; return e.slice(6 - k) + e.slice(0, 6 - k); };
const VADI = {
  tile() {
    const e = [...'cccccc'], n = 1 + rnd(3);
    for (let s = 0; s < n; s++) { const c = 'okt'[rnd(3)], a = rnd(6), len = 1 + rnd(3); for (let i = 0; i < len; i++) e[(a + i) % 6] = c; }
    const z = Math.random();
    if (z < .34) { const c = z < .2 ? 'n' : 'r', a = rnd(6); e[a] = c; if (Math.random() < .88) e[(a + 2 + rnd(3)) % 6] = c; }
    return e.join('');
  },
  map: b => new Map(b.map(([q, r, e]) => [vkey(q, r), e])),
  /* Karonun bu yerdeki puanı; konamıyorsa -1 */
  score(m, q, r, e) {
    let same = 0, near = 0;
    for (let i = 0; i < 6; i++) {
      const o = m.get(vkey(q + VDIR[i][0], r + VDIR[i][1])); if (!o) continue;
      const f = o[(i + 3) % 6]; near++;
      if (f === e[i]) same++; else if (vline(f) || vline(e[i])) return -1;
    }
    return near ? same * 10 + (same === 6 ? 60 : 0) : -1;
  },
  /* Karonun konabileceği yerler: anahtar -> [{e, s}] (iyiden kötüye) */
  spots(b, tile) {
    const m = VADI.map(b), out = new Map(), turns = [...new Set([0, 1, 2, 3, 4, 5].map(k => vturn(tile, k)))];
    for (const [q, r] of b) for (const [dq, dr] of VDIR) {
      const k = vkey(q + dq, r + dr); if (m.has(k) || out.has(k)) continue;
      out.set(k, turns.map(e => ({e, s: VADI.score(m, q + dq, r + dr, e)})).filter(x => x.s >= 0).sort((x, y) => y.s - x.s));
    }
    for (const [k, v] of out) if (!v.length) out.delete(k);
    return out;
  },
  next(b) { for (let k = 0; k < 200; k++) { const t = VADI.tile(); if (VADI.spots(b, t).size) return t; } return 'cccccc'; },
  /* Her türün birbirine bağlı en büyük parçası, karo sayısıyla */
  sizes(b) {
    const m = VADI.map(b), best = {o: 0, k: 0, t: 0, n: 0, r: 0};
    for (const c in best) {
      const seen = new Set();
      for (const [q0, r0, e0] of b) {
        if (!e0.includes(c) || seen.has(vkey(q0, r0))) continue;
        const st = [[q0, r0]]; let n = 0; seen.add(vkey(q0, r0));
        while (st.length) {
          const [q, r] = st.pop(), e = m.get(vkey(q, r)); n++;
          for (let i = 0; i < 6; i++) {
            const a = q + VDIR[i][0], d = r + VDIR[i][1], k = vkey(a, d), o = m.get(k);
            if (e[i] === c && o && o[(i + 3) % 6] === c && !seen.has(k)) { seen.add(k); st.push([a, d]); }
          }
        }
        best[c] = Math.max(best[c], n);
      }
    }
    return best;
  },
  quest(sz, other) { // öbür görevden farklı türde yeni görev
    const c = shuffle([...'oktoktnr']).find(x => x !== other);
    return {c, n: Math.max(vline(c) ? 3 : 4, sz[c] + 2 + rnd(3))};
  },
  start(lvl) {
    const b = [[0, 0, 'ookktt']], sz = VADI.sizes(b), g = [VADI.quest(sz)]; g.push(VADI.quest(sz, g[0].c));
    return {lvl, b, cur: VADI.next(b), nxt: VADI.tile(), left: VLVL[lvl][1], pts: 0, g, h: [], t: 0, done: false};
  },
  /* Karoyu koy; {pts, full, quests} döner */
  place(m, q, r, e) {
    const s = VADI.score(VADI.map(m.b), q, r, e);
    m.h.push([m.cur, m.nxt, m.left, m.pts, m.g.map(x => ({...x}))]);
    m.b.push([q, r, e]); m.pts += s;
    if (m.left !== null) m.left--;
    const sz = VADI.sizes(m.b), won = [];
    m.g.forEach((x, i) => {
      if (sz[x.c] < x.n) return;
      won.push(x); m.pts += 50; if (m.left !== null) m.left += 2;
      m.g[i] = VADI.quest(sz, m.g[1 - i].c);
    });
    m.cur = VADI.spots(m.b, m.nxt).size ? m.nxt : VADI.next(m.b); m.nxt = VADI.tile();
    return {pts: s, full: s >= 120, won};
  },
  undo(m) { const h = m.h.pop(); m.b.pop(); [m.cur, m.nxt, m.left, m.pts, m.g] = h; },
  /* En çok puan getiren yer; eşitlikte görevi ilerleten */
  best(m) {
    const now = VADI.sizes(m.b), all = []; let out = null;
    for (const [k, v] of VADI.spots(m.b, m.cur)) for (const x of v) all.push([k, x]);
    all.sort((x, y) => y[1].s - x[1].s); // büyük vadide hızlı kalsın: yalnız en iyi adaylara ayrıntılı bak
    for (const [k, x] of all.slice(0, 16)) {
      const [q, r] = k.split(',').map(Number), sz = VADI.sizes([...m.b, [q, r, x.e]]);
      const w = x.s + m.g.reduce((a, g) => a + (sz[g.c] >= g.n ? 25 : sz[g.c] > now[g.c] ? 12 : 0), 0);
      if (!out || w > out.v) out = {q, r, e: x.e, v: w};
    }
    return out;
  }
};
const VLVL = {kisa: ['Kısa gezi', 30], uzun: ['Uzun gezi', 60], serbest: ['Serbest', null]};

/* ---------- Ekran ---------- */
/* Çizim, köşe uzaklığı 100 birim olan altıgende */
const VXY = (a, d) => [Math.cos(a * Math.PI / 180) * d, Math.sin(a * Math.PI / 180) * d];
const VHEX = [0, 1, 2, 3, 4, 5].map(i => VXY(i * 60 + 30, 100).map(v => v.toFixed(1)).join()).join(' ');
const vtree = (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-2.500" y="4" width="5" height="9" fill="#6b4423"/><path d="M0-19 11 0H5L13 7H-13L-5 0H-11Z" fill="#1f6b38"/><path d="M0-19 0 7H-13L-5 0H-11Z" fill="#2f8449"/></g>`;
const vhouse = (x, y, s = 1, roof = '#c8452f') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-11" y="-3" width="22" height="16" fill="#fff6e2" stroke="#8a6a45" stroke-width="1.500"/><path d="M-15-2 0-16 15-2Z" fill="${roof}"/><rect x="-3" y="4" width="6" height="9" fill="#7a4a26"/></g>`;
function vart(e, seed = 0) {
  const has = c => [...e].map((x, i) => x === c ? i : -1).filter(i => i >= 0);
  let bg = `<polygon points="${VHEX}" fill="#a8d06a"/>`, deco = '', line = '';
  [...e].forEach((c, i) => {
    const a = i * 60, [x, y] = VXY(a, 62), v = (seed + i) % 3;
    if (c === 'o' || c === 'k' || c === 't') {
      const [p, q] = [VXY(a - 30, 100), VXY(a + 30, 100)];
      bg += `<path d="M0 0L${p.map(n => n.toFixed(1))}L${q.map(n => n.toFixed(1))}Z" fill="${{o: '#5da553', k: '#e3c48d', t: '#f2cf52'}[c]}" stroke="${{o: '#5da553', k: '#e3c48d', t: '#f2cf52'}[c]}" stroke-width="1"/>`;
    }
    if (c === 'o') [[-17, 66], [17, 66], [0, 42]].forEach(([b, d], k) => { const [u, w] = VXY(a + b, d); deco += `<!--${String(200 + Math.round(w))}-->` + vtree(u, w, .95 + (v + k) % 3 * .12); });
    if (c === 'k') { const [u, w] = VXY(a - 14, 64), [u2, w2] = VXY(a + 15, 50); deco += `<!--${200 + Math.round(w)}-->` + vhouse(u, w, 1, v ? '#c8452f' : '#a8552f') + `<!--${200 + Math.round(w2)}-->` + vhouse(u2, w2, .85, v === 1 ? '#8f3b52' : '#c8452f'); }
    if (c === 't') bg += `<g transform="rotate(${a})" stroke="#c99a1e" stroke-width="4" stroke-dasharray="7 4" stroke-linecap="round"><path d="M40-14V14M55-22V22M70-30V30"/></g>`;
    if (c === 'c' && v === 0) bg += `<g fill="#fff"><circle cx="${(x - 5).toFixed(1)}" cy="${y.toFixed(1)}" r="3.500"/><circle cx="${(x + 7).toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="3.500" fill="#ffd94a"/></g>`;
    if (c === 'c' && v === 1) bg += `<path d="M${(x - 6).toFixed(1)} ${y.toFixed(1)}l3-9 3 9 3-9 3 9" fill="none" stroke="#6f9f3a" stroke-width="2.500"/>`;
  });
  for (const c of 'nr') {
    const s = has(c); if (!s.length) continue;
    const pt = i => VXY(i * 60, 87).map(n => n.toFixed(1)).join(' '), d = s.length > 1 ? `M${pt(s[0])}Q0 0 ${pt(s[1])}` : `M${pt(s[0])}L0 0`;
    if (c === 'n') line += `<path d="${d}" fill="none" stroke="#d9c38a" stroke-width="33"/><path d="${d}" fill="none" stroke="#3f97d3" stroke-width="25"/>${s.length < 2 ? '<circle r="27" fill="#3f97d3" stroke="#d9c38a" stroke-width="4"/>' : ''}<path d="${d}" fill="none" stroke="#a9dbf5" stroke-width="3" stroke-dasharray="14 18"/>`;
    else line += `<path d="${d}" fill="none" stroke="#c9b694" stroke-width="28"/><path d="${d}" fill="none" stroke="#6b4423" stroke-width="23" stroke-dasharray="5 8"/><path d="${d}" fill="none" stroke="#3a3f4a" stroke-width="14"/><path d="${d}" fill="none" stroke="#c9b694" stroke-width="8"/>${s.length < 2 ? vhouse(0, 0, 1.6, '#3b5b8c') : ''}`;
  }
  // öndekiler arkadakilerin üstüne gelsin
  deco = deco.split('<!--').slice(1).map(x => [parseInt(x), x.slice(x.indexOf('-->') + 3)]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  return bg + line + deco + `<polygon points="${VHEX}" fill="none" stroke="#4f7d2c" stroke-width="3"/>`;
}
const VICON = {
  o: vtree(0, 4, 1.5), k: vhouse(0, 2, 1.3), t: '<rect x="-20" y="-20" width="40" height="40" rx="8" fill="#f2cf52"/><path d="M-10-13V13M0-13V13M10-13V13" stroke="#b5830f" stroke-width="4" stroke-dasharray="6 4"/>',
  n: '<path d="M-20 8Q-10-16 0 0T20-8" fill="none" stroke="#3f97d3" stroke-width="13" stroke-linecap="round"/>',
  r: '<g transform="rotate(-40)"><path d="M-26 0H26" stroke="#8a5a2b" stroke-width="28" stroke-dasharray="5 6"/><path d="M-26-8H26M-26 8H26" stroke="#2b303a" stroke-width="5"/></g>'
};
{
  gameScreen('vad', 'Vadi', ['undo', 'hint', 'far', 'newg'], `<div class="vp"><button id="vad-turn">Döndür</button><div class="vc"><svg id="vad-cur" viewBox="-104 -104 208 208" role="img" aria-label="Eldeki karo"></svg><div>Sıradaki<svg id="vad-nxt" viewBox="-104 -104 208 208" aria-hidden="true"></svg></div></div><button id="vad-ok">Yerleştir</button></div>`);
  const area = $('vad-area');
  area.innerHTML = '<svg id="vad-svg" aria-label="Vadi"><g id="vad-cam"><g id="vad-tiles"></g><g id="vad-over"></g></g></svg><div class="vq" id="vad-q"></div>';
  const svg = $('vad-svg'), tiles = $('vad-tiles'), over = $('vad-over');
  const px = (q, r) => [Math.sqrt(3) * 100 * (q + r / 2), 150 * r];
  let cam = {x: 0, y: 0, s: .46}, far = false, spots = new Map(), sel = null, drag = null; // sel: {q, r, list, i}

  const el = ([q, r, e]) => { const [x, y] = px(q, r); return `<g transform="translate(${x.toFixed(1)} ${y})">${vart(e, Math.abs(q * 7 + r * 13))}</g>`; };
  function bounds() {
    const b = S.vad.b.map(([q, r]) => px(q, r)), xs = b.map(p => p[0]), ys = b.map(p => p[1]);
    return [Math.min(...xs) - 270, Math.max(...xs) + 270, Math.min(...ys) - 260, Math.max(...ys) + 260];
  }
  function layout() { // sığıyorsa ortala; sığmıyorsa karolar parmakla seçilecek boyda kalsın, sürüklenerek gezilsin
    if (!S.vad) return;
    const w = area.clientWidth, h = area.clientHeight - 48, [x0, x1, y0, y1] = bounds(), fit = Math.min(w / (x1 - x0), h / (y1 - y0));
    cam.s = Math.min(.46, far ? fit : Math.max(.33, fit));
    move(cam.x, cam.y);
  }
  function move(x, y) {
    const w = area.clientWidth, h = area.clientHeight - 48, [x0, x1, y0, y1] = bounds(), hw = w / 2 / cam.s, hh = h / 2 / cam.s;
    const lim = (v, a, b, k) => b - a <= 2 * k ? (a + b) / 2 : Math.min(b - k, Math.max(a + k, v));
    cam.x = lim(x, x0, x1, hw); cam.y = lim(y, y0, y1, hh);
    $('vad-cam').setAttribute('transform', `translate(${w / 2} ${48 + h / 2}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`);
  }
  function follow(q, r) { // yeri görünür alana al
    const [x, y] = px(q, r), hw = area.clientWidth / 2 / cam.s - 130, hh = (area.clientHeight - 48) / 2 / cam.s - 130;
    move(Math.min(x + hw, Math.max(x - hw, cam.x)), Math.min(y + hh, Math.max(y - hh, cam.y)));
  }
  function overlay() {
    const m = S.vad; let s = '';
    if (!m.done) for (const k of spots.keys()) {
      const [q, r] = k.split(',').map(Number); if (sel && sel.q === q && sel.r === r) continue;
      const [x, y] = px(q, r); s += `<polygon class="vs" points="${VHEX}" transform="translate(${x.toFixed(1)} ${y}) scale(.9)"/>`;
    }
    if (sel) { const [x, y] = px(sel.q, sel.r), t = sel.list[sel.i]; s += `<g transform="translate(${x.toFixed(1)} ${y})">${vart(t.e)}<polygon points="${VHEX}" class="vg"/><g class="vn"><rect x="-42" y="-27" width="84" height="54" rx="27"/><text y="14">+${t.s}</text></g></g>`; }
    over.innerHTML = s;
  }
  function panel() {
    const m = S.vad, sz = VADI.sizes(m.b);
    $('vad-cur').innerHTML = m.done ? '' : vart(sel ? sel.list[sel.i].e : m.cur); $('vad-nxt').innerHTML = m.done || m.left === 1 ? '' : vart(m.nxt);
    $('vad-ok').disabled = !sel; $('vad-turn').disabled = !sel || sel.list.length < 2;
    $('vad-undo').disabled = !m.h.length || m.done; $('vad-hint').disabled = m.done;
    $('vad-far').setAttribute('aria-pressed', far);
    $('vad-sub').textContent = m.done ? 'Bitti!' : m.left === null ? `${m.b.length} karo` : `${m.left} karo kaldı`;
    $('vad-q').innerHTML = m.g.map(g => `<span aria-label="Görev: ${g.n} karoluk ${VTUR[g.c]}"><svg viewBox="-26 -26 52 52" aria-hidden="true">${VICON[g.c]}</svg>${VTUR[g.c]} ${Math.min(sz[g.c], g.n)}/${g.n}</span>`).join('') + `<b>${m.pts}</b>`;
  }
  function refresh() { spots = active('vad') ? VADI.spots(S.vad.b, S.vad.cur) : new Map(); sel = null; overlay(); panel(); }
  function choose(q, r, e) {
    const list = spots.get(vkey(q, r)); if (!list) return;
    sel = {q, r, list, i: e ? Math.max(0, list.findIndex(x => x.e === e)) : 0}; sfx.pick(); overlay(); panel(); follow(q, r);
  }
  function turn() { if (!sel) return; sel.i = (sel.i + 1) % sel.list.length; sfx.pick(); overlay(); panel(); }
  function put() {
    if (!sel || !active('vad')) return;
    const m = S.vad, {q, r} = sel, res = VADI.place(m, q, r, sel.list[sel.i].e);
    tiles.insertAdjacentHTML('beforeend', el(last(m.b))); sfx.match();
    refresh(); layout(); follow(q, r); save();
    if (res.won.length) toast(`Görev tamam: ${res.won.map(g => VTUR[g.c]).join(' ve ')}! +${50 * res.won.length} puan${m.left !== null ? `, +${2 * res.won.length} karo` : ''}`);
    else if (res.full) toast('Kusursuz! Altı kenar da uydu: +120');
    if (m.left === 0) end();
  }
  function end() {
    const m = S.vad, st = S.stats['vad' + m.lvl] ||= {won: 0, best: 0}, rec = m.pts > (st.p || 0) && st.won > 0;
    st.won++; st.p = Math.max(st.p || 0, m.pts);
    finish('vad', null, `Vadin tamamlandı: ${m.pts} puan${rec ? ', yeni rekor!' : '.'}`, null, {t: 'Vadime bak', f: closeDlg});
    refresh();
  }
  function start(lvl) { S.vad = VADI.start(lvl); cam.x = cam.y = 0; far = false; GAMES.vad.open(); save(); toast('Kesik çizgili bir yere dokun'); }

  svg.addEventListener('pointerdown', e => { if (e.isPrimary && S.vad) drag = {id: e.pointerId, x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, on: false}; });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.on || Math.hypot(dx, dy) > 12) { drag.on = true; move(drag.cx - dx / cam.s, drag.cy - dy / cam.s); }
  });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const on = drag.on; drag = null; if (on || !active('vad')) return;
    const b = area.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / cam.s + cam.x, y = (e.clientY - b.top - 48 - (b.height - 48) / 2) / cam.s + cam.y;
    let hit = null, bd = 105; // dokunulan noktaya en yakın uygun yer
    for (const k of spots.keys()) { const [q, r] = k.split(',').map(Number), [u, w] = px(q, r), d = Math.hypot(u - x, w - y); if (d < bd) { bd = d; hit = [q, r]; } }
    if (!hit) { if (S.vad.b.every(([q, r]) => { const [u, w] = px(q, r); return Math.hypot(u - x, w - y) > 90; })) toast('Karo buraya uymuyor'); return; }
    if (sel && sel.q === hit[0] && sel.r === hit[1]) turn(); else choose(...hit);
  });
  $('vad-turn').onclick = turn; $('vad-ok').onclick = put;
  $('vad-undo').onclick = () => { const m = S.vad; if (!m.h.length) return; VADI.undo(m); tiles.lastElementChild.remove(); refresh(); layout(); save(); };
  $('vad-hint').onclick = () => { const h = VADI.best(S.vad); if (h) { choose(h.q, h.r, h.e); } };
  $('vad-far').onclick = () => { far = !far; layout(); panel(); };
  const pickGame = () => levelDialog('vad', 'Karoları yan yana koy. Aynı kenarlar birleşince puan kazanırsın.', Object.entries(VLVL).map(([l, [t, n]]) =>
    ({t: n ? `${t} · ${n} karo` : t, k: 'vad' + l, s: n ? null : 'Karo bitmez, istediğin kadar kur', f: () => start(l)})));
  $('vad-newg').onclick = pickGame;
  GAMES.vad = {open() { tiles.innerHTML = S.vad.b.map(el).join(''); refresh(); layout(); }, choose: pickGame, layout};
}
