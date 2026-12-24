// Sitenin ayarları. Normalde buraya dokunmana gerek yok.
export const ayarlar = {
  siteAdi: 'Bursa Hakkında',
  aciklama: "Bursa'dan son dakika haberleri, 17 ilçenin gündemi, hava durumu, namaz vakitleri ve Bursa gezi rehberi.",

  // Yayına alınınca otomatik dolar. Kendi alan adını alırsan buraya yaz: 'https://ornek.com'
  siteAdresi: process.env.SITE_ADRESI || '',

  // Google Search Console'un verdiği doğrulama kodu (yalnızca content="..." içindeki yazı).
  googleDogrulama: '',

  // Haber sayfaları başka gazetelerin kısa özetidir. Google böyle binlerce sayfayı "az değerli kopya" sayıp
  // bütün siteyi geriye atabilir; bu yüzden aramaya kapalıdır. Ana sayfa, kategori, ilçe ve rehber sayfaları açıktır.
  haberSayfalariAramada: false,

  // Künye bilgileri. Boş bırakılan satır sitede görünmez.
  kunye: {
    'Yayın sahibi': '',
    'Sorumlu müdür': '',
    'Adres': '',
    'E-posta': '',
    'Telefon': '',
  },

  kacGunSaklansin: 14,
  enFazlaHaber: 1500,
  ozetUzunlugu: 170,
  // Haber sayfasındaki giriş yazısı en çok bu kadar harf olur. Haberin tamamı gazetenin sitesindedir;
  // tamamını yayımlamak için gazeteden yazılı izin gerekir.
  girisUzunlugu: 450,

  kaynaklar: [
    { ad: 'Olay', site: 'olay.com.tr', rss: 'https://www.olay.com.tr/rss' },
    { ad: 'Bursa Hakimiyet', site: 'bursahakimiyet.com.tr', rss: 'https://www.bursahakimiyet.com.tr/rss' },
    { ad: 'Bursa Hayat', site: 'bursahayat.com.tr', rss: 'https://www.bursahayat.com.tr/rss' },
    { ad: 'Yeni Marmara', site: 'yenimarmaragazetesi.com', rss: 'https://www.yenimarmaragazetesi.com/rss' },
  ],

  // Videoların alındığı YouTube kanalları. hepsi: true ise kanalın her videosu Bursa ile ilgili sayılır.
  kanallar: [
    { ad: 'Olay', id: 'UCFcmjhTf4FDVLVwKm2Xjexw' },
    { ad: 'Bursa Hakimiyet', id: 'UC6G3b-ZS2OrB_v4thAXP9EQ' },
    { ad: 'Bursaspor', id: 'UCwR4mXD5d5jTbdZUadFfhFg', hepsi: true },
  ],
};
