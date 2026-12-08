# Vayrav5 · v2.5.0

Çok oyunculu parti oyunu. Bu sürüm, önceki v2.4.0 paketinin üzerine hazırlanmıştır.

## v2.5.0 değişiklikleri

- **Işıkları Söndür:** 4×4 tahta durumunun gönderimi ve kilitleme akışı sağlamlaştırıldı; gönderilen durum tur boyunca korunur.
- **Lazer Aynaları:** 9×9 aynalar belirgin `/` ve `\\` yüzeyleriyle gösterilir, giriş noktası belirtilir, tahta 5 saniye sonra gizlenir ve cevaplar tam kenar + satır/sütun olarak seçilir.
- **Şifre Kırıcı:** 90 saniyelik bağımsız süre, sınırsız deneme ve her denemede doğru konum / doğru renk geri bildirimi eklendi.
- **Hangisi Daha Büyük?:** Hedef nesnenin görsel ölçek aralığı genişletildi; slider görseli gerçek boy oranına göre güncellenir.
- **Kabı Doldur:** Basılı tutma süresiyle dolum, kısmi görünür dolum göstergesi, gizli son bölüm ve taşırma cezası eklendi.
- **Farklı Ol:** Herkes aynı açık uçlu soruyu yanıtlar; geçerli cevaplar içinde daha az tekrarlanan cevap daha yüksek puan alır, geçersiz cevap sıfır puandır.
- **YKS Bilgi Arenası:** TYT/AYT matematik, geometri, fizik, kimya ve biyoloji konularında 53 özgün soru eklendi.
- Yeni oyunlar tekli ve Karma Mod oyun listelerine eklendi; ilgili oyun kategorilerine yerleştirildi.

## Çalıştırma

```bash
npm install
npm start
```

## Kontroller

```bash
npm test
node --check server.js
```

`npm test` içerik ve oyun bağlantı kontrollerini çalıştırır. Çok oyunculu canlı test için bağımlılıkların kurulması ve sunucunun iki veya daha fazla istemciyle açılması gerekir.

## v2.6 geliştirmeleri (2026-12)

- Oda oluşturma/katılma socket event'lerinde callback ve ad kontrolü, oda içindeki bağlantıya tekrar oda işlemi uygulanmasını engelleyen hata dönüşleri.
- Tabu oyununda takım moduna geçiş ve genişletilmiş hedef/yasaklı kelime kartları.
- Kareden Filmi Bil oyununda tek/iki kareli zayıf sonuçlar atlanır; aynı filme ait en az üç ayrı doğrulanmış kare aranır, aday taraması artırıldı.
- Süre bitimine son 5 saniye kala sentezlenmiş sesli tik uyarısı.
- Ünlü yüzü harmanlama portre kırpma ve opaklık düzenlemeleri.
- Yakın tahmin ve doğru/yanlış bilgi içerik havuzlarına yeni sorular.

### Test notu

`node --check server.js`, HTML içindeki JavaScript bloklarının sözdizimi kontrolü ve `npm test` içerik kontrolü bu paket oluşturulurken geçti. Socket.IO bağımlılıkları bu ortamda indirilemediği için oda sistemi iki istemciyle canlı uçtan uca test edilmedi. Sunucuyu kendi ortamında çalıştırmak için `npm install` ardından `npm start` gerekir.

## v3 yeniden yazımlar (2026-12)

- **Kareden Filmi Bil:** TMDB'nin yazısız sahne kareleriyle sıfırdan yazıldı (`data/film-frames.js`). Film kimliği başlık + yıl ile doğrulanır, kareler açılışta önceden çekilip diske yazılır. `TMDB_API_KEY` gerekir; durum için `/film-stats`.
- **Kabı Doldur:** Kapta görünür sarı hedef çizgisi vardır; su çizgiye yaklaşınca taralı "görünmez bölge"ye girer ve oyuncular son kısmı tahminle durdurur (`data/fill-vessel.js`). 5 farklı kap şekli, görünmez bölgede gizli küçük hız değişimi, çizgiyi aşmak için ağır ceza, tam isabet bonusu, sonuç ekranında herkesin durduğu seviyeler.

### Kareden Filmi Bil — sorun giderme

- `/film-debug` adresini tarayıcıda aç: anahtar türü, TMDB erişimi, örnek film (Inception) kare sayısı ve son hata görünür.
- TMDB'de yazısız kareler `null` **veya** `"xx"` dil koduyla etiketlenir; ikisi de kabul edilir. En az 3 yazısız kare gerekir, eksik kalan yer yazılı karelerle sona eklenir.
- Ana adres (`api.themoviedb.org`) ulaşılamazsa otomatik olarak `api.tmdb.org` denenir.
