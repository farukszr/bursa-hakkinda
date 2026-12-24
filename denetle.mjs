// Üretilen siteyi ve otomasyonun kritik kurallarını denetler: node denetle.mjs
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { ayarlar } from './ayarlar.mjs';
import { dovizOku, eczaneOku, havaOku, videoOku } from './bilgi.mjs';
import { ayniOlay, baslikDuzelt, birlestir, bursaMi, girisAl, ilceleri, kategorisi, mansetSec, rssOku } from './guncelle.mjs';
import { fotoSec } from './fotolar.mjs';
import { siteUret } from './sayfa.mjs';

// ---------- Kurallar ----------
const simdi = Date.now();
const olay = ayarlar.kaynaklar[0];
const haber = (baslik, ek = {}) => ({ baslik, ozet: '', etiketler: [], kaynak: 'Olay', link: `https://www.olay.com.tr/${encodeURIComponent(baslik)}`, slug: `s${Math.abs(baslik.length * 31 + baslik.charCodeAt(0))}-${encodeURIComponent(baslik).length}`, zaman: simdi, ...ek });

assert.equal(bursaMi(haber('Bursluluk sınavı başvuruları')), false);
assert.equal(bursaMi(haber('BURSALI sporcu şampiyon')), true);
assert.deepEqual(ilceleri(haber('Oktay Yıldırım konuştu')), []);
assert.deepEqual(ilceleri(haber("Yıldırım'da yol çalışması")), ['Yıldırım']);
assert.equal(kategorisi(haber('Bursa’da nöbetçi eczaneler listesi')), 'Günlük bilgiler');
assert.equal(kategorisi(haber('Bursa’da zincirleme kaza')), 'Asayiş');
assert.equal(kategorisi(haber("Gemlik'te tiyatro günlerinde final heyecanı")), 'Yaşam');
assert.equal(kategorisi(haber('Bursa Uludağ Üniversitesi Rektörünün acı günü')), 'Gündem');
// Olay yeri sanılabilecek haberlere yer fotoğrafı konmaz; ilgisi olan habere konur.
assert.equal(fotoSec({ ...haber("Karacabey'de bıçaklı kavga"), kategori: 'Asayiş', ilceler: ['Karacabey'] }, new Set()), null);
assert.equal(fotoSec({ ...haber('Bursa iş dünyasının talebi'), kategori: 'Ekonomi', ilceler: [] }, new Set()), null);
assert.ok(fotoSec({ ...haber('Uludağ teleferik seferleri'), kategori: 'Şehir', ilceler: [] }, new Set()));
assert.equal(mansetSec(birlestir([haber('Bursa eski başkanı vefat etti')]), simdi).length, 0);
assert.equal(baslikDuzelt('BURSASPOR BAŞKANI ENES ÇELİK’E TFF CEZASI'), 'Bursaspor Başkanı Enes Çelik’e TFF Cezası');
assert.equal(baslikDuzelt("Bursa'da BTSO toplantısı"), "Bursa'da BTSO toplantısı");

// Haberin girişi tam cümlelerle biter; tamamı hiçbir zaman alınmaz.
const uzunHaber = `<p>Prof. Dr. Ayşe Yılmaz, Bursa'da 2. Etap için konuştu. ${'Çalışma sürüyor. '.repeat(12)}</p><p>${'Yeni durak açıldı. '.repeat(30)}</p>`;
const giris = girisAl(uzunHaber);
assert.ok(giris[0].startsWith("Prof. Dr. Ayşe Yılmaz, Bursa'da 2. Etap için konuştu. Çalışma"));
assert.ok(giris.join(' ').length <= ayarlar.girisUzunlugu && giris.every((p) => p.endsWith('.')));
assert.deepEqual(girisAl('Kısa özet. İkinci cümle.'), ['Kısa özet. İkinci cümle.']);
assert.deepEqual(girisAl(''), []);

// Sonradan gelen gazete, haberin adresini değiştirmemeli.
const ilk = haber('İnegöl Belediye Başkanı Taban esnafla buluştu', { slug: 'ilk', zaman: simdi - 3600_000 });
const ikinci = haber('İnegöl Belediye Başkanı Taban esnafla bir araya geldi', { slug: 'ikinci', kaynak: 'Bursa Hayat', link: 'https://www.bursahayat.com.tr/x' });
const [grup, ...fazla] = birlestir([ikinci, ilk]);
assert.equal(fazla.length, 0);
assert.equal(grup.slug, 'ilk');
assert.deepEqual(grup.digerSluglar, ['ikinci']);
assert.equal(grup.kaynaklar.length, 2);

// Kaynaktan gelen zararlı içerik sayfaya kod olarak geçmemeli.
const kotu = (t, l) => `<item><title><![CDATA[${t}]]></title><link>${l}</link><pubDate>${new Date(simdi).toUTCString()}</pubDate><description>&lt;p&gt;Bursa &amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/p&gt;</description></item>`;
const okunan = rssOku(kotu('Bursa &lt;script&gt;alert(1)&lt;/script&gt; "x"', 'https://www.olay.com.tr/a') + kotu('Bursa', 'javascript:alert(1)') + kotu('Bursa', 'https://sahteolay.com.tr/a'), olay, simdi).map((h) => ({ ...h, slug: 'kotu' }));
assert.equal(okunan.length, 1);
const uret = (haberler, bilgi, adres = '') => {
  const gruplar = birlestir(haberler);
  return siteUret({ ayarlar: { ...ayarlar, siteAdresi: adres }, gruplar, mansetler: mansetSec(gruplar, simdi), ayniOlay, bilgi, simdi });
};
const bosBilgi = { hava: null, doviz: null, namaz: null };
// (arama.json düz veridir; site.js onu yalnızca textContent ile yazar.)
for (const [ad, icerik] of uret(okunan, bosBilgi, 'https://ornek.com')) if (!ad.endsWith('.json')) assert.ok(!/<script>alert|<img src=x/.test(icerik), ad);

// Haber ve servis verisi hiç yokken de sayfalar üretilebilmeli; bozuk veri sayfaya girmemeli.
assert.ok(uret([], bosBilgi).get('index.html').includes('</html>'));
assert.throws(() => havaOku({ current: { temperature_2m: null, weather_code: 'x' }, daily: { time: [] } }));
assert.throws(() => dovizOku('<Tarih_Date Tarih="1.1.2026"></Tarih_Date>'));
// Eczane listesi bozuk gelirse yayımlanmaz, eskisi süresi dolana kadar kalır.
assert.throws(() => eczaneOku('<h4 class="red"><strong>A ECZANESİ</strong> - NİLÜFER</h4>'));
const [video] = videoOku('<entry><yt:videoId>abcdefghijk</yt:videoId><title>🚨 BURSA’DA &lt;b&gt; YANGIN! #bursa</title><link href="https://www.youtube.com/shorts/abcdefghijk"/><published>2026-12-24T10:00:00+00:00</published></entry>', { ad: 'Olay' });
assert.equal(video.kisa, true);
assert.ok(video.baslik.startsWith('Bursa’da') && !video.baslik.includes('#'));
const ornekBilgi = {
  ...bosBilgi, video: [video], deprem: null,
  eczane: [{ ad: 'Örnek <b>', ilce: 'Nilüfer', semt: '', bas: simdi, bit: simdi + 3600_000, adres: 'Adres', tel: null, konum: null }],
};
const ornek = uret([], ornekBilgi, 'https://ornek.com');
assert.ok(ornek.get('nobetci-eczaneler.html').includes('Örnek &lt;b&gt;'));
assert.ok(/&lt;b&gt; yangın/i.test(ornek.get('video.html')) && !/<b> yangın/i.test(ornek.get('video.html')));
// 404 sayfası alt klasörde yayınlanan sitede de stil dosyasını bulmalı.
assert.ok(uret([], bosBilgi, 'https://ornek.github.io/bursa').get('404.html').includes('href="/bursa/stil.css"'));

// ---------- Üretilen dosyalar ----------
const KOK = resolve(import.meta.dirname, 'site');
const dosyalar = (await readdir(KOK, { recursive: true, withFileTypes: true })).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name));
const var_ = new Set(dosyalar);
const sorunlar = [];
const acik = new Map(); // aramaya açık sayfalar: başlık ve açıklama tekrarlanmamalı
let baglanti = 0;
await Promise.all(dosyalar.filter((d) => d.endsWith('.html')).map(async (d) => {
  const ad = relative(KOK, d).split(sep).join('/');
  const html = await readFile(d, 'utf8');
  if (/undefined|NaN|\[object|Invalid Date|>null</.test(html)) sorunlar.push(`${ad}: bozuk değer`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) sorunlar.push(`${ad}: h1 sayısı 1 değil`);
  if ((html.match(/<main[\s>]/g) ?? []).length !== 1) sorunlar.push(`${ad}: main sayısı 1 değil`);
  const idler = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(idler).size !== idler.length) sorunlar.push(`${ad}: tekrarlanan id`);
  const al = (desen) => html.match(desen)?.[1];
  const baslik = al(/<title>([^<]*)</);
  const aciklama = al(/<meta name="description" content="([^"]*)"/);
  if (!baslik || !aciklama) sorunlar.push(`${ad}: başlık ya da açıklama yok`);
  for (const [etiket] of html.matchAll(/<img [^>]*>/g)) if (!/ alt="/.test(etiket) || !/ width="\d+" height="\d+"/.test(etiket)) sorunlar.push(`${ad}: resimde alt ya da boyut yok`);
  for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
  if (!al(/(<meta name="robots" content="noindex)/)) {
    if (ayarlar.siteAdresi && !al(/<link rel="canonical" href="([^"]+)"/)) sorunlar.push(`${ad}: canonical yok`);
    if (baslik.replace(/&[^;]+;/g, "'").length > 70) sorunlar.push(`${ad}: başlık uzun`);
    if (aciklama.replace(/&[^;]+;/g, "'").length > 200) sorunlar.push(`${ad}: açıklama uzun`);
    for (const deger of [baslik, aciklama]) { if (acik.has(deger)) sorunlar.push(`${ad}: ${acik.get(deger)} ile aynı başlık/açıklama`); acik.set(deger, ad); }
  }
  if (ad === '404.html') return;
  for (const [, link] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|tel:|#)/.test(link)) continue;
    baglanti++;
    if (!var_.has(resolve(dirname(d), decodeURIComponent(link.split(/[?#]/)[0])))) sorunlar.push(`${ad}: kırık bağlantı ${link}`);
  }
}));
JSON.parse(await readFile(join(KOK, 'arama.json'), 'utf8'));

if (sorunlar.length) {
  console.error([...new Set(sorunlar)].slice(0, 30).join('\n'));
  process.exitCode = 1;
} else {
  if (var_.has(join(KOK, 'sitemap.xml'))) {
    const harita = (await readFile(join(KOK, 'sitemap.xml'), 'utf8')).match(/<loc>/g).length;
    assert.equal(harita, acik.size / 2, 'site haritası ile aramaya açık sayfa sayısı farklı');
    console.log(`Aramaya açık ${harita} sayfa, hepsi site haritasında.`);
  }
  console.log(`Kurallar tamam. ${dosyalar.length} dosyada ${baglanti} iç bağlantı sağlam.`);
}
