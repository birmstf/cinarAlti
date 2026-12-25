# Çınaraltı — Claude için notlar

Ayrıntılı plan ve durum için PLAN.md'yi oku; bir aşama bitince oradaki "Durum" listesini güncelle.

- Kullanıcıyla Türkçe konuş; arayüzdeki tüm metinler Türkçe olsun.
- Hedef cihaz: Android telefon, Chrome. Önce dikey ekran, yatay da çalışmalı. 360 px genişlikte test et.
- Oyuncu yaşça büyük: büyük yazı (en az 16 px, düğmelerde 18 px+), yüksek kontrast, 48 px+ dokunma alanı, süre baskısı yok, sınırsız geri al.
- Düz HTML/CSS/JS, framework ve derleme adımı yok. Dış bağımlılık yok; Nunito `fonts/` altında yerel.
- Dosyalar: `js/core.js` (kayıt, ses, pencere, ekran geçişi), `js/cards.js` (Solitaire ve Spider'ın ortak masası), oyun başına bir dosya, `js/menu.js` (açılış, en son). Klasik script kullan, ES modülü değil: `index.html` çift tıklayınca da açılmalı. Oyun mantığı `/* ---------- Ekran` satırından önce, DOM'suz durur; Node ile test edilebilir.
- Bölüm yolculuğu `js/core.js` içinde ortak (`yolWin`, `yolMap`; kayıt `S.yol[id]`). Mahjong şekilleri `LAYOUTS` ve `TUR`'da: en fazla 7 sütun, çift sayıda taş, üst kat boşluğa gelmesin. Kelime bölümleri `js/kelime-veri.js`'de; satırın son kelimesi harfleri verir.
- Herhangi bir dosya değişince `sw.js` içindeki `VERSION`'ı artır (yoksa telefonlar eski sürümde kalır); yeni dosyayı oradaki `FILES` listesine ekle.
- Kayıt localStorage'da, `oyunodasi` anahtarı altında; yapıyı değiştirirsen eski kayıtlar yüklenmeye devam etsin (`v` alanıyla sürümle).
- Mahjong dağıtımı her zaman çözülebilir olmalı (`solveOrder`: dolu masadan serbest çiftleri rastgele çıkararak sıra üret, yüzleri bu sıraya ata).
- Belli bir ticari oyunun (ör. Vita Mahjong) çizimlerini veya görünümünü kopyalama; taşlar özgün SVG.
- `cocuk.html` (Mercan Koyu) 5 yaş için ayrı sayfa: `js/cocuk-*.js`, `css/cocuk.css`, `cocuk.json`. `js/core.js`'yi orada yükleme (Çınaraltı kaydının üstüne yazar). Okuma gerektirme, yanlışta ceza verme; "Lego" adını kullanma (marka). Mantık `/* ---------- Ekran ---------- */` satırından önce durur.
