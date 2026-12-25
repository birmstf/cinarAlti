/* İnternetsiz çalışma: bütün dosyalar ilk açılışta saklanır, sonra hep saklanandan açılır.
   ÖNEMLİ: Herhangi bir dosya değişince VERSION'ı artır, yoksa telefonlar eski sürümde kalır.
   Yeni dosya eklersen FILES listesine de yaz. */
const VERSION = 6;
const PREFIX = 'cinaralti-', CACHE = PREFIX + VERSION;
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css',
  'js/core.js', 'js/mahjong.js', 'js/cards.js', 'js/solitaire.js', 'js/spider.js', 'js/sudoku.js', 'js/kelime-veri.js', 'js/kelime.js', 'js/vadi.js', 'js/menu.js',
  'cocuk.html', 'cocuk.json', 'css/cocuk.css', 'js/cocuk-ortak.js', 'js/cocuk-bul.js', 'js/cocuk-blok.js', 'js/cocuk-besle.js', 'js/cocuk-koro.js', 'js/cocuk-akvaryum.js', 'js/cocuk-menu.js',
  'icons/cocuk.svg', 'icons/cocuk-192.png', 'icons/cocuk-512.png',
  'fonts/nunito-latin.woff2', 'fonts/nunito-latin-ext.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
