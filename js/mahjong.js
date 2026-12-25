/* Mahjong eşleştirme. faceInner ve upgrade'i menu.js de kullanır. */
const BLUE = '#1f4fa8', GREEN = '#17804a', RED = '#c8312b', NAVY = '#1b2a5c';
let faceInner, upgrade;
{
/* ---------- Tile faces (original drawings) ---------- */
const DOTS = {
  2: [[30,22],[30,60]], 3: [[16,17],[30,40],[44,63]],
  4: [[18,22],[42,22],[18,60],[42,60]], 5: [[17,19],[43,19],[30,40],[17,61],[43,61]],
  6: [[19,16],[41,16],[19,40],[41,40],[19,64],[41,64]],
  7: [[15,13],[30,23],[45,33],[19,50],[41,50],[19,67],[41,67]],
  8: [[19,12],[41,12],[19,30],[41,30],[19,48],[41,48],[19,66],[41,66]],
  9: [[15,16],[30,16],[45,16],[15,40],[30,40],[45,40],[15,64],[30,64],[45,64]]
};
const DOTR = {2:10,3:9,4:9,5:8.5,6:8.5,7:7.2,8:7.2,9:7.2};
const BAM = {
  2: [[30,22],[30,58]], 3: [[30,22],[18,58],[42,58]], 4: [[20,22],[40,22],[20,58],[40,58]],
  5: [[16,22],[44,22],[30,40],[16,58],[44,58]], 6: [[16,22],[30,22],[44,22],[16,58],[30,58],[44,58]],
  7: [[30,14],[16,40],[30,40],[44,40],[16,66],[30,66],[44,66]],
  8: [[13,22],[24,22],[36,22],[47,22],[13,58],[24,58],[36,58],[47,58]],
  9: [[16,14],[30,14],[44,14],[16,40],[30,40],[44,40],[16,66],[30,66],[44,66]]
};
const CN = ['', '一','二','三','四','五','六','七','八','九'];
const CJK = "'Noto Sans CJK SC','Noto Sans SC','Noto Serif CJK SC','PingFang SC','Microsoft YaHei',serif";
function dot(x, y, r, c) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r*.62}" fill="#fffdf5"/><circle cx="${x}" cy="${y}" r="${r*.32}" fill="${c}"/>`;
}
function stick(x, y, h, c) {
  return `<rect x="${x-4}" y="${y-h/2}" width="8" height="${h}" rx="3.5" fill="${c}"/><rect x="${x-4.6}" y="${y-1.6}" width="9.2" height="3.2" rx="1.5" fill="#0c3d22"/><rect x="${x-1.4}" y="${y-h/2+3}" width="2" height="${h-6}" rx="1" fill="rgba(255,255,255,.35)"/>`;
}
const cache = {};
faceInner = f => {
  if (cache[f]) return cache[f];
  const k = f[0], n = +f.slice(1);
  let s = '';
  if (k === 'd') {
    if (n === 1) s = `<circle cx="30" cy="40" r="20" fill="${BLUE}"/><circle cx="30" cy="40" r="15" fill="#fffdf5"/><circle cx="30" cy="40" r="11" fill="${RED}"/><circle cx="30" cy="40" r="5" fill="#fffdf5"/>`;
    else { const pal = [BLUE, GREEN, RED]; s = DOTS[n].map(([x, y], i) => dot(x, y, DOTR[n], pal[(i + n) % 3])).join(''); }
  } else if (k === 'b') {
    if (n === 1) s = `<rect x="25" y="12" width="10" height="58" rx="5" fill="${GREEN}"/><rect x="24" y="30" width="12" height="3.5" rx="1.5" fill="#0c3d22"/><rect x="24" y="50" width="12" height="3.5" rx="1.5" fill="#0c3d22"/><path d="M35 34c10-8 16-6 18-2-6 3-12 4-18 2z" fill="#2fa860"/><path d="M25 50c-10-8-16-6-18-2 6 3 12 4 18 2z" fill="#2fa860"/><circle cx="30" cy="12" r="4" fill="${RED}"/>`;
    else { const h = n >= 7 ? 20 : 28; s = BAM[n].map(([x, y], i) => stick(x, y, h, (n === 5 && i === 2) || (n === 7 && i === 0) || (n === 9 && i % 3 === 1) ? RED : GREEN)).join(''); }
  } else if (k === 'c') {
    s = `<text x="3" y="17" font-size="19" font-weight="900" fill="${RED}" font-family="Nunito,sans-serif">${n}</text><text x="31" y="38" text-anchor="middle" font-size="27" font-weight="700" fill="${NAVY}" font-family="${CJK}">${CN[n]}</text><text x="30" y="72" text-anchor="middle" font-size="27" font-weight="700" fill="${RED}" font-family="${CJK}">萬</text>`;
  } else if (k === 'w') {
    const m = {E:['東','D'], S:['南','G'], W:['西','B'], N:['北','K']}[f[1]];
    s = `<text x="3" y="17" font-size="19" font-weight="900" fill="${NAVY}" font-family="Nunito,sans-serif">${m[1]}</text><text x="30" y="55" text-anchor="middle" font-size="38" font-weight="700" fill="${NAVY}" font-family="${CJK}">${m[0]}</text>`;
  } else if (k === 'r') {
    if (f[1] === 'R') s = `<text x="30" y="56" text-anchor="middle" font-size="42" font-weight="700" fill="${RED}" font-family="${CJK}">中</text>`;
    else if (f[1] === 'G') s = `<text x="30" y="56" text-anchor="middle" font-size="40" font-weight="700" fill="${GREEN}" font-family="${CJK}">發</text>`;
    else s = `<rect x="12" y="14" width="36" height="52" rx="5" fill="none" stroke="${BLUE}" stroke-width="5"/><rect x="19" y="21" width="22" height="38" rx="3" fill="none" stroke="${BLUE}" stroke-width="2"/>`;
  } else if (k === 'f') {
    const c = ['', '#e0457b', '#f2a516', '#8a4fd1', '#e8642c'][n];
    const petals = [0, 72, 144, 216, 288].map(a => `<ellipse cx="30" cy="29" rx="7.5" ry="11" fill="${c}" transform="rotate(${a} 30 40)"/>`).join('');
    s = `<circle cx="30" cy="40" r="25" fill="#fde3ec"/>${petals}<circle cx="30" cy="40" r="6" fill="#ffd23f"/><circle cx="30" cy="40" r="2.5" fill="#a4561b"/>`;
  } else if (k === 's') {
    let g = '';
    if (n === 1) g = `<path d="M30 46v20" stroke="${GREEN}" stroke-width="3"/><path d="M30 62c-8-2-12-8-12-14 6 2 10 6 12 14z" fill="#2fa860"/><path d="M19 26c0 16 4 22 11 22s11-6 11-22l-6 6-5-10-5 10z" fill="${RED}"/>`;
    else if (n === 2) g = `<g stroke="#f08a00" stroke-width="3.2" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a => `<line x1="30" y1="22" x2="30" y2="16" transform="rotate(${a} 30 40)"/>`).join('')}</g><circle cx="30" cy="40" r="11" fill="#ffb627"/>`;
    else if (n === 3) g = `<path d="M30 18c14 8 16 26 0 44-16-18-14-36 0-44z" fill="#d9641e"/><path d="M30 22v44" stroke="#8a3a0c" stroke-width="2"/><path d="M30 34l7-5M30 44l8-5M30 34l-7-5M30 44l-8-5" stroke="#8a3a0c" stroke-width="1.6"/>`;
    else g = `<g stroke="${BLUE}" stroke-width="3" stroke-linecap="round">${[0,60,120].map(a => `<g transform="rotate(${a} 30 40)"><line x1="30" y1="20" x2="30" y2="60"/><path d="M25 24l5 5 5-5M25 56l5-5 5 5" fill="none"/></g>`).join('')}</g>`;
    s = `<circle cx="30" cy="40" r="25" fill="#ddebfa"/>${g}`;
  }
  return cache[f] = s;
};
const face = f => `<svg viewBox="0 0 60 80" aria-hidden="true">${faceInner(f)}</svg>`;

/* ---------- Layouts: [dx, dy, rows] per layer, half-tile units ----------
   En fazla 7 sütun: 360 px ekranda taş aralığı 48 px'in altına inmesin.
   Bir düzeni değiştirirsen SAVE_V'yi artır ve upgrade() içinde eski kayıtları taşı. */
const LAYOUTS = {
  kolay: {name: 'Kolay', layers: [
    [0, 0, ['.####.', '######', '######', '######', '.####.']],
    [0, 2, ['.####.', '.####.']],
    [0, 3, ['..##..']]
  ]},
  orta: {name: 'Orta', layers: [
    [0, 0, ['.#####.', '.#####.', '#######', '#######', '#######', '.#####.', '.#####.']],
    [0, 2, ['..###..', '.#####.', '.#####.', '.#####.', '..###..']],
    [0, 4, ['..###..', '..###..', '..###..']],
    [0, 6, ['...#...']]
  ]},
  zor: {name: 'Zor', layers: [
    [0, 0, ['.#####.', '#######', '#######', '#######', '#######', '#######', '#######', '.#####.']],
    [0, 0, ['.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.']],
    [0, 2, ['.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.']],
    [0, 2, ['..###..', '..###..', '..###..', '..###..', '..###..', '..###..']],
    [1, 6, ['..##..', '..##..']]
  ]},
  /* Bölüm yolculuğunun şekilleri */
  sehpa: {name: 'Sehpa', layers: [[0, 0, ['#####', '#####', '#####', '#####']], [0, 2, ['.###.', '.###.']]]},
  kule: {name: 'Kule', layers: [[0, 0, ['..#..', '.###.', '.###.', '.###.', '#####', '#####']], [0, 2, ['..#..', '..#..', '..#..', '.###.', '.###.']], [0, 8, ['..#..']]]},
  kayik: {name: 'Kayık', layers: [[0, 0, ['...#...', '...##..', '...###.', '...#...', '#######', '.#####.', '..###..']], [0, 4, ['...##..', '...#...', '.#####.', '..###..']], [0, 8, ['..###..']]]},
  kalp: {name: 'Kalp', layers: [[0, 0, ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']], [0, 2, ['.##.##.', '.#####.', '..###..', '...#...']], [0, 4, ['..###..', '...#...']]]},
  elmas: {name: 'Elmas', layers: [[0, 0, ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...']], [0, 2, ['...#...', '..###..', '.#####.', '..###..', '...#...']], [0, 4, ['...#...', '..###..', '...#...']], [0, 6, ['...#...']]]},
  cicek: {name: 'Çiçek', layers: [[0, 0, ['..###..', '.#####.', '##.#.##', '#######', '##.#.##', '.#####.', '..###..']], [0, 0, ['...#...', '..#.#..', '.#.#.#.', '..###..', '.#.#.#.', '..#.#..', '...#...']], [0, 6, ['..#.#..']]]},
  balik: {name: 'Balık', layers: [[0, 0, ['...##..', '#.####.', '#######', '#######', '#.####.', '...##..']], [0, 2, ['..####.', '.#####.', '.#####.', '..####.']], [0, 4, ['..###..', '..###..']]]},
  kopru: {name: 'Köprü', layers: [[0, 0, ['#######', '#######', '##.#.##', '##...##', '##...##']], [0, 0, ['.#####.', '#######', '#.....#', '#.....#']], [0, 0, ['..###..', '.#####.']], [0, 2, ['...#...']]]},
  cinar: {name: 'Çınar', layers: [[0, 0, ['...#...', '#.###.#', '#######', '.#####.', '#######', '..###..', '...#...', '...#...']], [0, 2, ['...#...', '.#####.', '..###..', '.#####.', '...#...']], [0, 4, ['..###..', '...#...', '..###..']]]},
  ev: {name: 'Ev', layers: [[0, 0, ['...#...', '..###..', '.#####.', '#######', '.#####.', '.##.##.', '.##.##.']], [0, 2, ['...#...', '..###..', '.#####.', '.#####.', '.#...#.', '.#...#.']], [0, 4, ['...#...', '..###..', '..###..']]]},
  merdiven: {name: 'Merdiven', layers: [[0, 0, ['##.....', '####...', '######.', '#######', '.######', '...####', '.....##']], [0, 2, ['.##....', '.####..', '.#####.', '..####.', '....##.']], [0, 4, ['..##...', '..###..', '...##..']], [0, 6, ['...#...']]]},
  kale: {name: 'Kale', layers: [[0, 0, ['#.#.#.#', '#######', '#######', '##...##', '##...##', '##...##', '#######']], [0, 2, ['#######', '.#####.', '#.....#', '#.....#', '#.....#', '#######']], [0, 2, ['#.#.#.#']]]},
  kelebek: {name: 'Kelebek', layers: [[0, 0, ['##...##', '###.###', '#######', '.#####.', '#######', '###.###', '##...##']], [0, 0, ['.#...#.', '.##.##.', '.##.##.', '..###..', '.##.##.', '.##.##.', '.#...#.']], [0, 4, ['..#.#..', '...#...', '..#.#..']], [0, 6, ['...#...']]]},
  piramit: {name: 'Piramit', layers: [[0, 0, ['#######', '#######', '#######', '#######', '#######', '#######', '#######']], [0, 2, ['.#####.', '.#####.', '.#####.', '.#####.', '.#####.']], [0, 4, ['..###..', '..###..', '..###..']], [0, 6, ['...#...']]]}
};
/* 48 bölüm: 16 şekil üç turda. Tur ilerledikçe taş çeşidi artar, eşini bulmak zorlaşır */
const TUR = ['sehpa', 'kule', 'kayik', 'kolay', 'kalp', 'elmas', 'cicek', 'balik', 'kopru', 'cinar', 'ev', 'merdiven', 'kale', 'kelebek', 'orta', 'piramit'];
const BOLUM = 48;
function level(n) {
  const tur = Math.floor((n - 1) / 16), lvl = n === BOLUM ? 'zor' : TUR[(n - 1) % 16], pairs = positions(LAYOUTS[lvl]).length / 2;
  return {lvl, kinds: Math.min(36, Math.ceil(pairs / [2.6, 1.7, 1][tur]))};
}
function positions(L) {
  const p = [];
  L.layers.forEach(([dx, dy, rows], z) => rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') p.push({x: dx + c * 2, y: dy + r * 2, z}); })));
  return p;
}
function neighbours(P) {
  return P.map((a, i) => {
    const up = [], l = [], r = [];
    P.forEach((b, j) => {
      if (i === j) return;
      const close = Math.abs(a.y - b.y) < 2;
      if (b.z > a.z && Math.abs(a.x - b.x) < 2 && close) up.push(j);
      if (b.z === a.z && close) { if (b.x === a.x - 2) l.push(j); if (b.x === a.x + 2) r.push(j); }
    });
    return {up, l, r};
  });
}
/* kinds verilirse yalnız o kadar çeşit taş, need tane eş olana dek sırayla tekrarlanır */
function fewPairs(kinds, need) {
  const all = allPairs(), ks = shuffle([...new Set(all.map(p => key(p[0])))]).slice(0, kinds);
  return Array.from({length: need}, (_, i) => { const o = all.filter(p => key(p[0]) === ks[i % ks.length]); return o[rnd(o.length)].slice(); });
}
function allPairs() {
  const faces = [];
  for (const k of 'dbc') for (let n = 1; n <= 9; n++) faces.push(k + n);
  faces.push('wE', 'wS', 'wW', 'wN', 'rR', 'rG', 'rW');
  const pairs = [];
  faces.forEach(f => { pairs.push([f, f], [f, f]); });
  pairs.push(['f1', 'f2'], ['f3', 'f4'], ['s1', 's2'], ['s3', 's4']);
  return pairs;
}
const key = f => f[0] === 'f' ? 'F' : f[0] === 's' ? 'S' : f;

/* ---------- Oyun ---------- */
let P = [], N = [], sel = -1;
const isFree = (i, al) => N[i].up.every(j => !al[j]) && (N[i].l.every(j => !al[j]) || N[i].r.every(j => !al[j]));

function solveOrder(ids) {
  for (let t = 0; t < 400; t++) {
    const al = new Array(P.length).fill(0);
    ids.forEach(i => al[i] = 1);
    let left = ids.length; const out = [];
    while (left) {
      const f = ids.filter(i => al[i] && isFree(i, al));
      if (f.length < 2) break;
      const a = f.splice(rnd(f.length), 1)[0], b = f[rnd(f.length)];
      out.push([a, b]); al[a] = al[b] = 0; left -= 2;
    }
    if (!left) return out;
  }
  return null;
}

function newGame(lvl, j) {
  P = positions(LAYOUTS[lvl]); N = neighbours(P);
  const order = solveOrder(P.map((_, i) => i));
  const pairs = j ? shuffle(fewPairs(level(j).kinds, P.length / 2)) : shuffle(allPairs()).slice(0, P.length / 2);
  const F = new Array(P.length);
  order.forEach(([a, b], k) => { const pr = shuffle(pairs[k].slice()); F[a] = pr[0]; F[b] = pr[1]; });
  S.mj = {lvl, j, help: 0, F, al: P.map(() => 1), h: [], t: 0, done: false};
  sel = -1; render(); save();
}

function loadGame() {
  P = positions(LAYOUTS[S.mj.lvl]); N = neighbours(P); sel = -1; render();
  if (!S.mj.done) afterMove();
}

/* ---------- Rendering ---------- */
gameScreen('mj', 'Mahjong', ['undo', 'hint', 'shuf', 'newg']);
const board = document.createElement('div'); board.id = 'board'; $('mj-area').appendChild(board);
function render() {
  board.innerHTML = P.map((p, i) => `<div class="t" data-i="${i}" style="z-index:${p.z * 1000 + p.y * 40 + p.x}">${face(S.mj.F[i])}</div>`).join('');
  layout(); update();
}
function layout() {
  if (!S.mj || !P.length) return;
  const area = $('mj-area'), aw = area.clientWidth - 4, ah = area.clientHeight - 4;
  const cols = Math.max(...P.map(p => p.x)) / 2 + 1, rows = Math.max(...P.map(p => p.y)) / 2 + 1, mz = Math.max(...P.map(p => p.z));
  const D = .07;
  /* Yer darsa taşı daraltmak yerine önce boyunu biraz kısalt */
  const wide = aw / (cols + mz * D + .12);
  const R = Math.max(1.15, Math.min(1.32, (ah / wide - mz * D - .14) / rows));
  const W = Math.min(wide, ah / (rows * R + mz * D + .14));
  const H = W * R, d = W * D;
  board.style.width = (cols * W + mz * d + W * .12) + 'px';
  board.style.height = (rows * H + mz * d + W * .14) + 'px';
  board.style.setProperty('--W', W + 'px');
  board.style.setProperty('--e', (W * .075) + 'px');
  [...board.children].forEach((el, i) => {
    const p = P[i];
    el.style.cssText += `;left:${p.x / 2 * W + (mz - p.z) * d}px;top:${p.y / 2 * H + (mz - p.z) * d}px;width:${W - 1}px;height:${H - 1}px`;
  });
}
function update() {
  const m = S.mj, al = m.al;
  [...board.children].forEach((el, i) => {
    el.classList.toggle('gone', !al[i]);
    el.classList.toggle('blk', !!al[i] && !isFree(i, al));
    el.classList.toggle('sel', i === sel);
  });
  const n = al.reduce((a, b) => a + b, 0);
  $('mj-sub').textContent = !n ? 'Bitti!' : m.j ? `Bölüm ${m.j} · ${n} taş` : `${n} taş kaldı`;
  $('mj-undo').disabled = !m.h.length || m.done;
  $('mj-hint').disabled = $('mj-shuf').disabled = m.done;
}

const freeAlive = () => S.mj.al.map((a, i) => a && isFree(i, S.mj.al) ? i : -1).filter(i => i >= 0);
function findPair() {
  const seen = {};
  for (const i of freeAlive()) { const k = key(S.mj.F[i]); if (k in seen) return [seen[k], i]; seen[k] = i; }
  return null;
}
board.addEventListener('click', e => {
  const el = e.target.closest('.t'); if (!el) return;
  const i = +el.dataset.i, m = S.mj;
  if (!m.al[i]) return;
  if (!isFree(i, m.al)) { flash(el, 'no'); sfx.no(); toast('Bu taş kapalı: üstü ya da iki yanı dolu'); return; }
  if (sel === -1 || sel === i) { sel = sel === i ? -1 : i; if (sel >= 0) sfx.pick(); update(); return; }
  if (key(m.F[sel]) === key(m.F[i])) {
    m.al[sel] = m.al[i] = 0; m.h.push([sel, i]); sel = -1; sfx.match(); update(); save();
    afterMove();
  } else { sel = i; sfx.pick(); update(); }
});
function done(m) {
  if (m.j) yolWin('mj', m.j, m.help, BOLUM, play, 'Masayı temizledin.'); else finish('mj', m.lvl, 'Masayı temizledin.');
}
function afterMove() {
  const m = S.mj;
  if (!m.al.some(Boolean)) { done(m); update(); return; }
  if (!findPair()) setTimeout(() => S.mj === m && S.screen === 'mj' && !dlgOpen && !findPair() && dialog('Hamle kalmadı', 'Eşleşen serbest taş yok. Taşları karıştıralım mı?', [
    {t: 'Karıştır', c: 'pri', f: () => { closeDlg(); doShuffle(); }},
    ...(m.h.length ? [{t: 'Son hamleyi geri al', f: () => { closeDlg(); doUndo(); }}] : [])
  ]), 350);
}
function doUndo() {
  const m = S.mj, last = m.h.pop(); if (!last) return;
  if (last.s) { m.F = last.s; if (last.a) m.al = last.a; } else { m.al[last[0]] = m.al[last[1]] = 1; }
  sel = -1;
  if (last.s) render(); else update();
  save();
}
/* Kalan taşları çözülebilir biçimde yeniden dağıt. Kalan yerler çözülemiyorsa (ör. üst üste
   iki taş) taşları, tam masa çözümünün son adımlarındaki yerlere taşı: o yerler hep çözülür. */
function redeal(m, faces, ids) {
  const groups = {}, pairs = [];
  faces.forEach(f => (groups[key(f)] ||= []).push(f));
  Object.values(groups).forEach(g => { shuffle(g); for (let k = 0; k < g.length; k += 2) pairs.push([g[k], g[k + 1]]); });
  shuffle(pairs);
  const order = (ids && solveOrder(ids)) || solveOrder(P.map((_, i) => i)).slice(-pairs.length);
  m.F = m.F.slice(); m.al = P.map(() => 0);
  order.forEach(([a, b], k) => { [m.F[a], m.F[b]] = pairs[k]; m.al[a] = m.al[b] = 1; });
}
function doShuffle() {
  const m = S.mj, ids = m.al.map((a, i) => a ? i : -1).filter(i => i >= 0);
  if (ids.length < 2) return;
  m.h.push({s: m.F, a: m.al});
  m.help = (m.help || 0) + 1;
  redeal(m, ids.map(i => m.F[i]), ids);
  sel = -1; render(); save();
  toast('Taşlar karıştırıldı');
}
/* v1 -> v2: Orta ve Zor düzenleri değişti; kalan taşlar yeni düzene dağıtılır. */
upgrade = s => {
  if (!s) return null;
  if (s.v === 1) {
    const m = s.mj;
    if (m && m.done) s.mj = null;
    else if (m && m.lvl !== 'kolay') {
      P = positions(LAYOUTS[m.lvl]); N = neighbours(P);
      redeal(m, m.F.filter((_, i) => m.al[i]), null); m.h = [];
    }
    s.v = 2;
  }
  return s.v === SAVE_V ? s : null;
};
$('mj-undo').onclick = doUndo;
$('mj-shuf').onclick = doShuffle;
$('mj-hint').onclick = () => {
  const p = findPair();
  if (!p) { toast('Eşleşen taş yok, Karıştır’a dokun'); return; }
  S.mj.help = (S.mj.help || 0) + 1;
  sel = -1; update(); p.forEach(i => flash(board.children[i], 'hint'));
};
const play = n => newGame(level(n).lvl, n);
/* Bölüm düğmesindeki küçük şekil: kat arttıkça açılan kareler */
function mini(n) {
  const L = positions(LAYOUTS[level(n).lvl]), w = Math.max(...L.map(p => p.x)) + 2, h = Math.max(...L.map(p => p.y)) + 2;
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${L.map(p => `<rect x="${p.x + .1}" y="${p.y + .1}" width="1.8" height="1.8" rx=".4" fill="${['#17804a', '#e0a52e', '#c8312b', '#7a1f5c', '#1b2a5c'][p.z]}"/>`).join('')}</svg>`;
}
const map = () => yolMap('mj', BOLUM, play, mini);
const serbest = () => levelDialog('mj', 'Kolay ile başlamak iyi olur. Taşlar büyük olur.', ['kolay', 'orta', 'zor'].map(id =>
  ({t: `${LAYOUTS[id].name} · ${positions(LAYOUTS[id]).length} taş`, k: id, f: () => newGame(id)})));
function restart() {
  const m = S.mj;
  while (m.h.length) { const b = m.h.pop(); if (b.s) { m.F = b.s; if (b.a) m.al = b.a; } else m.al[b[0]] = m.al[b[1]] = 1; }
  m.help = 0; m.t = 0; sel = -1; render(); save();
}
const mjChoose = () => { const n = yolNext('mj', BOLUM); levelDialog('mj', 'Bölümleri sırayla geçebilir ya da serbest oynayabilirsin.', [
  {t: `Bölüm ${n} · ${LAYOUTS[level(n).lvl].name}`, s: 'Yolculuğa devam et', f: () => play(n)},
  {t: 'Bütün bölümler', s: yolText('mj', BOLUM), f: map},
  {t: 'Serbest oyun', s: 'Kolay, orta, zor', f: serbest}], restart); };
$('mj-newg').onclick = mjChoose;
GAMES.mj = {open: loadGame, choose: mjChoose, layout, yol: BOLUM};
}
