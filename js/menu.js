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

  document.querySelectorAll('[data-game]').forEach(b => b.onclick = () => enter(b.dataset.game));
  try { const s = upgrade(JSON.parse(localStorage.getItem('oyunodasi'))); if (s) Object.assign(S, s); } catch (e) {}
  sndLabel();
  show(active(S.screen) ? S.screen : 'menu');
}
