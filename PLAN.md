# Çınaraltı: plan

## Amaç
Mahjong (Vita Mahjong tarzı) ve Solitaire seven, yaşça büyük bir oyuncu için Android telefonunda çalışan tek bir uygulama. Arayüz tamamen Türkçe, reklam yok, internet gerekmiyor.

## Oyunlar
| # | Oyun | Ayrıntı |
|---|------|---------|
| 1 | Mahjong eşleştirme | Kolay (36), Orta (72), Zor (144 taş). Taş çizimleri özgün SVG. Dağıtım her zaman çözülebilir (ters kurulum yöntemi). |
| 2 | Solitaire (Klondike) | 1 veya 3 kart çekme. Karta dokununca uygun yere kendisi gider, sürükleme zorunlu değil. |
| 3 | Sudoku | Kolay, orta, zor. Büyük rakam düğmeleri, isteğe bağlı hata gösterme, not modu. |
| 4 | Spider Solitaire | 1, 2 ve 4 renk. Varsayılan 1 renk. |

## Ortak ilkeler
- Büyük taşlar, kartlar ve yazılar; dokunma alanları en az 48 px
- Sınırsız Geri al ve İpucu, Mahjong'da Karıştır
- Süre baskısı yok, süre yalnızca oyun sonunda gösterilir
- Otomatik kayıt (localStorage), kaldığı yerden devam
- Ses açılıp kapatılabilir, kazanınca küçük bir kutlama
- Basit istatistik: kaç kez bitirildi, en iyi süre
- Belli bir ticari oyunun görünümünü kopyalamıyoruz, oynanış türü aynı

## Teknik
- Düz HTML/CSS/JS, derleme adımı yok
- PWA: manifest.json + service worker ile çevrimdışı çalışma ve "Ana ekrana ekle"
- Yayın: GitHub Pages (ücretsiz). İstenirse sonra APK (Capacitor veya TWA)

## Aşamalar
1. **Ana menü ve Mahjong** — bitti, masaüstü tarayıcıda telefon boyutlarında test edildi; gerçek telefonda denenecek
2. **Solitaire** — bitti, telefonda denenecek
3. **Sudoku ve Spider Solitaire** — bitti, telefonda denenecek
4. Ayarlar (yazı boyutu, ses), istatistikler, PWA kurulumu, GitHub Pages yayını

Her aşamanın sonunda telefonda denenip taş/kart boyutu ve renkler birlikte değerlendirilir.

## Durum
- [x] Plan
- [x] Aşama 1: Ana menü ve Mahjong; üç seviye baştan sona oynanarak test edildi (360 px dikey, yatay)
- [x] Dosyalar `js/` ve `css/` altına ayrıldı
- [x] Aşama 2: Solitaire (1 ve 3 kart); her yeni oyun bitirilebilir bir dağıtım olarak aranır
- [x] Aşama 3: Sudoku (tek çözümlü, 3 seviye) ve Spider (1, 2, 4 takım; 4 takımda dağıtım rastgele)
- [ ] Dört oyunu gerçek telefonda denemek
- [x] Aşama 4: Ayarlar (yazı boyutu, ses, Sudoku hataları), istatistikler, PWA (internetsiz çalışma, ana ekrana ekleme)
- [x] Mahjong'a 13 yeni şekil ve 48 bölümlük yolculuk (yıldızlı)
- [x] Kelime oyunu: 60 bölüm, ek kelimeler Zemberek sözlüğünden tanınır
- [x] Vadi: altıgen karo oyunu (30 ve 60 karo, serbest); çizimler ve kurallar özgün
- [ ] Sonraki fikirler: renk sıralama, tavla, günün oyunu, FreeCell, dama, okey
- [x] GitHub Pages yayını: https://birmstf.github.io/cinarAlti/

## Mercan Koyu (çocuk sayfası, `cocuk.html`)
5 yaşındaki bir çocuk için ayrı sayfa; köpek balığı ve blok temalı dikkat oyunları. Kaydı `cocukodasi` anahtarında, Çınaraltı'nınkinden ayrı.
- Aynısını Bul (görsel tarama, 8 seviye), Blok Ustası (modele bakıp kurma, 6 seviye, 17 model), Aç Köpek Balığı (yalnız isteneni seçme, kendini tutma, 7 seviye)
- Balık Korosu (dinleme ve sıralama, 7 seviye): dört şarkıcının ezgisini tekrarlama; 4. ve 6. seviyede şarkıcı gösterilmez, sesten bulunur. Yanlışta ezgi gösterilerek yeniden çalar.
- Akvaryum (parça-bütün, 6 seviye, 22 hayvan): bloktan hayvan parçalarını gölgeye yerleştirme; biten hayvan `S.tank`'ta kalır (son 60). Önce denizde olmayan hayvanlar gelir. Turlar arasında (`ara`) ve set sonunda bütün hayvanlar denizde aynı anda görünür; dokununca adını söyler. `CANLI` sırasını değiştirme, sona ekle: kayıt sıra numarasını tutar.
- Okuma gerekmez: örnek resim + telefonun Türkçe sesi. Kaybetmek yok. Seviye çocuğa göre kendiliğinden iner çıkar.
- Aç Köpek Balığı: köpek balığı balığa yüzüp yer, şişer, geğirir; her turda başka koy ve kılık, set sonunda 10 saniyelik şölen (kural yok, seviyeye sayılmaz). Komiklik yalnız doğruya bağlı kalsın.
- Bir set 5 tur. Günlük süre varsayılan 15 dakika; dolunca tur sonunda köpek balığı uyur. Ayarlar çarpma sorusunun arkasında.
- [x] Beş oyun, günlük süre, büyükler için ayarlar; tarayıcıda 360 px ve yatayda denendi
- [ ] Gerçek telefonda, çocukla denemek
- [ ] Fikirler: iki resim arasındaki farkları bulma, gölge eşleştirme
