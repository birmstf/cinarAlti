# Oyun odası — Claude için notlar

Ayrıntılı plan ve durum için PLAN.md'yi oku; bir aşama bitince oradaki "Durum" listesini güncelle.

- Kullanıcıyla Türkçe konuş; arayüzdeki tüm metinler Türkçe olsun.
- Hedef cihaz: Android telefon, Chrome. Önce dikey ekran, yatay da çalışmalı. 360 px genişlikte test et.
- Oyuncu yaşça büyük: büyük yazı (en az 16 px, düğmelerde 18 px+), yüksek kontrast, 48 px+ dokunma alanı, süre baskısı yok, sınırsız geri al.
- Düz HTML/CSS/JS, framework ve derleme adımı yok. Dış bağımlılık sadece Google Fonts (Nunito); çevrimdışı çalışma için fontu sonradan yerel dosyaya almak gerekebilir.
- Kayıt localStorage'da, `oyunodasi` anahtarı altında; yapıyı değiştirirsen eski kayıtlar yüklenmeye devam etsin (`v` alanıyla sürümle).
- Mahjong dağıtımı her zaman çözülebilir olmalı (`solveOrder`: dolu masadan serbest çiftleri rastgele çıkararak sıra üret, yüzleri bu sıraya ata).
- Belli bir ticari oyunun (ör. Vita Mahjong) çizimlerini veya görünümünü kopyalama; taşlar özgün SVG.
