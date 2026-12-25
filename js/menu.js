/* Menü resimleri ve açılış. En son yüklenir. */
{
  const felt = '<rect width="200" height="130" rx="14" fill="#0e4a3b"/>';
  const tile = (x, y, f, w = 50) => {
    const h = w * 1.32, e = w * .08;
    return `<rect x="${x + e}" y="${y + e}" width="${w}" height="${h}" rx="7" fill="#c7b27c"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#fffdf5" stroke="#e3d6b2"/><svg x="${x + w * .07}" y="${y + h * .05}" width="${w * .86}" height="${h * .9}" viewBox="0 0 60 80">${faceInner(f)}</svg>`;
  };
  const card = (x, y, r, label, s) => `<g transform="rotate(${r} ${x + 30} ${y + 42})" fill="${SUITCOL[s]}"><rect x="${x + 3}" y="${y + 4}" width="60" height="84" rx="7" fill="rgba(0,0,0,.25)"/><rect x="${x}" y="${y}" width="60" height="84" rx="7" fill="#fff" stroke="#d9d2c0"/><text x="${x + 7}" y="${y + 23}" font-size="21" font-weight="900" font-family="Nunito,sans-serif">${label}</text><svg x="${x + 13}" y="${y + 34}" width="36" height="36" viewBox="0 0 24 24">${SUIT[s]}</svg></g>`;
  $('artMj').innerHTML = felt + tile(30, 34, 'd5') + tile(76, 34, 'rR') + tile(122, 34, 'b3') + tile(76, 14, 'f1');
  $('artSol').innerHTML = felt + card(48, 24, -10, 'A', 0) + card(92, 22, 8, 'K', 1);
  $('artSpi').innerHTML = felt + card(40, 26, -16, 'Q', 0) + card(70, 20, 0, 'K', 0) + card(100, 26, 16, 'A', 0);
  const nums = {0: 5, 2: 3, 4: 7, 6: 9, 8: 1, 3: 2};
  let s = felt + '<rect x="45" y="10" width="110" height="110" rx="6" fill="#fff"/>';
  for (const k in nums) s += `<text x="${45 + (k % 3) * 36.7 + 18.3}" y="${10 + Math.floor(k / 3) * 36.7 + 27}" text-anchor="middle" font-size="24" font-weight="900" fill="${k === '4' ? RED : NAVY}" font-family="Nunito,sans-serif">${nums[k]}</text>`;
  $('artSud').innerHTML = s + '<path d="M81.700 10v110M118.300 10v110M45 46.700h110M45 83.300h110" stroke="#1b2a5c" stroke-width="2"/><rect x="45" y="10" width="110" height="110" rx="6" fill="none" stroke="#1b2a5c" stroke-width="3"/>';

  /* ---------- Ayarlar ve istatistikler ----------
     Menü pencereleri geçmişe bir adım ekler; geri tuşu ve Kapat ikisi de history.back() ile kapatır */
  const FONTS = [['Normal', 1], ['Büyük', 1.15], ['Çok büyük', 1.3]];
  const applyFont = () => document.documentElement.style.setProperty('--fs', (FONTS[S.font] || FONTS[0])[1]);
  const menuDialog = (...a) => { if (!history.state?.dlg) history.pushState({dlg: 1}, ''); dialog(...a); };
  const close = {t: 'Kapat', f: () => history.back()};
  function settings(focus) {
    const set = (i, fn) => () => { fn(); save(); settings(i); };
    menuDialog('Ayarlar', 'Değiştirmek için üstüne dokun.', [
      {t: 'Yazı boyutu', s: (FONTS[S.font] || FONTS[0])[0], f: set(0, () => { S.font = ((S.font || 0) + 1) % FONTS.length; applyFont(); })},
      {t: 'Ses', s: S.sound ? 'Açık' : 'Kapalı', f: set(1, () => { S.sound = !S.sound; sndLabel(); sfx.pick(); })},
      {t: 'Sudoku’da yanlışlar', s: S.sudErr ? 'Kırmızı gösteriliyor' : 'Gösterilmiyor', f: set(2, () => { S.sudErr = !S.sudErr; })},
      {...close, c: 'pri'}]);
    if (focus !== undefined) $('box').querySelectorAll('button')[focus].focus();
  }
  const STATS = [
    ['Mahjong', {kolay: 'Kolay', orta: 'Orta', zor: 'Zor'}], ['Solitaire', {sol1: '1 kart', sol3: '3 kart'}],
    ['Sudoku', {sudkolay: 'Kolay', sudorta: 'Orta', sudzor: 'Zor'}], ['Spider', {spi1: '1 takım', spi2: '2 takım', spi4: '4 takım'}], ['Kelime', {}], ['Vadi', {vadkisa: 'Kısa gezi', vaduzun: 'Uzun gezi'}]];
  function stats() {
    const yol = {Mahjong: 'mj', Kelime: 'kel'}, el = document.createElement('div'), any = Object.values(S.stats).some(x => x.won); el.className = 'st';
    el.innerHTML = STATS.map(([g, ks]) => `<h3>${g}</h3>` + (yol[g] ? `<div><span>Yolculuk</span><span>${yolText(yol[g], GAMES[yol[g]].yol)}</span></div>` : '') + Object.entries(ks).map(([k, n]) => {
      const st = S.stats[k]; return `<div><span>${n}</span><span>${st?.won ? `${st.won} kez · en iyi ${bestText(st)}` : 'Henüz bitmedi'}</span></div>`;
    }).join('')).join('');
    menuDialog('İstatistikler', el, [{...close, c: 'pri'}, any && {t: 'Hepsini sıfırla', f: () => menuDialog('Emin misin?', 'Bitirme sayıları ve en iyi süreler silinecek. Yarım kalan oyunlar ve bölüm yolculuğun durur.', [
      {t: 'Hayır, kalsın', c: 'pri', f: stats}, {t: 'Evet, sıfırla', f: () => { S.stats = {}; save(); stats(); }}])}]);
  }
  $('settings').onclick = () => settings(); $('stats').onclick = stats;

  /* ---------- Kurulum ---------- */
  let prompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('install').hidden = false; });
  addEventListener('appinstalled', () => { $('install').hidden = true; });
  $('install').onclick = () => { $('install').hidden = true; prompt?.prompt(); prompt = null; };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

  $('artKel').innerHTML = felt + [...'KELİME'].map((h, i) => { const x = 23 + i % 3 * 54, y = 12 + Math.floor(i / 3) * 56; return `<rect x="${x + 3}" y="${y + 4}" width="46" height="46" rx="9" fill="#c7b27c"/><rect x="${x}" y="${y}" width="46" height="46" rx="9" fill="#fffdf5"/><text x="${x + 23}" y="${y + 34}" text-anchor="middle" font-size="31" font-weight="900" fill="${i % 2 ? RED : NAVY}" font-family="Nunito,sans-serif">${h}</text>`; }).join('');
  $('artVad').innerHTML = felt + [[100, 41, 'ookkcc'], [66, 100, 'ttnccn'], [134, 100, 'kkttoo']].map(([x, y, e]) => `<g transform="translate(${x} ${y - 6}) scale(.385)">${vart(e, x)}</g>`).join('');

  document.querySelectorAll('[data-game]').forEach(b => b.onclick = () => enter(b.dataset.game));
  try { const s = upgrade(JSON.parse(localStorage.getItem('oyunodasi'))); if (s) Object.assign(S, s, {yol: {...S.yol, ...s.yol}}); } catch (e) {}
  sndLabel(); applyFont();
  if (history.state?.dlg) history.back();
  show(active(S.screen) ? S.screen : 'menu');
}
