# Siteyi yayına alma (bir kez yapılır)

1. GitHub'da **New repository** ile `bursa-hakkinda` adında **Public** bir depo oluştur.
2. **uploading an existing file** bağlantısından bu klasördeki dosyaları yükle (`.github` klasörü dahil; `site` klasörü gerekmez, her seferinde yeniden üretilir).
3. **Settings → Pages → Source** kısmında **GitHub Actions** seç.
4. **Actions → Haberleri güncelle → Run workflow** ile ilk çalıştırmayı başlat.

Site `https://KULLANICI-ADIN.github.io/bursa-hakkinda/` adresinde açılır ve yarım saatte bir kendi kendine güncellenir. Bilgisayarının açık olması gerekmez.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `ayarlar.mjs` | Site adı, künye bilgileri, haber kaynakları |
| `guncelle.mjs` | Haberleri toplar, ayırır, siteyi üretir |
| `bilgi.mjs` | Hava durumu, döviz, namaz vakitleri |
| `sayfa.mjs`, `cizim.mjs`, `stil.css`, `site.js` | Sayfaların görünümü |
| `rehber.mjs` | Bursa rehberi yazıları ve ilçe tanıtımları |
| `gorsel/` | Logo simgeleri ve paylaşım görseli |
| `fotolar.mjs` | Serbest lisanslı fotoğraflar ve seçimi |
| `denetle.mjs` | Siteyi hatalara karşı denetler |

## Google'da görünmek için (site yayına girdikten sonra)

1. Mümkünse kendi alan adını al (örneğin `bursahakkinda.com`) ve GitHub'da **Settings → Pages → Custom domain** kısmına yaz. Alt klasörde yayınlanan sitede Google `robots.txt` dosyasını okumaz.
2. [Google Search Console](https://search.google.com/search-console)'a siteyi ekle. Verdiği doğrulama kodunu `ayarlar.mjs` içindeki `googleDogrulama` satırına yaz.
3. Aynı yerde **Site Haritaları** bölümüne `sitemap.xml` yaz ve gönder.

Haber sayfaları aramaya bilerek kapalıdır (`haberSayfalariAramada`): başka gazetelerin kısa özeti oldukları için sitenin tamamını geriye düşürebilirler. Ana sayfa, kategori, ilçe, hava, namaz ve rehber sayfaları aramaya açıktır.

## Bilgisayarında denemek için

`node guncelle.mjs` siteyi üretir, `node onizle.mjs` ile http://localhost:4321 adresinde açılır.

## Bilmen gerekenler

- Bir gazete yanıt vermezse o atlanır. Hiçbiri yanıt vermezse son sayfa yayında kalır ve çalıştırma "failed" görünür.
- Künyede yalnızca `ayarlar.mjs` içinde doldurduğun satırlar görünür.
- Open-Meteo'nun ücretsiz hava durumu servisi ticari olmayan siteler içindir. Siteye reklam alırsan bu servis için ücretli plan gerekir.
