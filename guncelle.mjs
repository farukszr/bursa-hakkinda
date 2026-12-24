// Haberleri toplar, Bursa ile ilgili olanları seçer ve site/ klasöründeki bütün sayfaları üretir.
// Çalıştırmak için: node guncelle.mjs
import { cp, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ayarlar } from './ayarlar.mjs';
import { bilgileriAl } from './bilgi.mjs';
import { konusu } from './cizim.mjs';
import { fotoSec } from './fotolar.mjs';
import { duzMetin, karakterCoz, kucuk, baslikDuzelt } from './metin.mjs';
import { siteUret } from './sayfa.mjs';

export { baslikDuzelt };

const VERI = new URL('./veri/haberler.json', import.meta.url);
const SITE = new URL('./site/', import.meta.url);
const SAAT = 3600_000;

// ---------- RSS okuma ----------

function etiketler(xml, ad) {
  const bul = new RegExp(`<${ad}(?:\\s[^>]*)?>([\\s\\S]*?)</${ad}>`, 'g');
  return [...xml.matchAll(bul)].map(([, ic]) => {
    const cdata = ic.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
    return cdata ? cdata[1] : karakterCoz(ic);
  });
}

function kisalt(metin, sinir) {
  if (metin.length <= sinir) return metin;
  const kesik = metin.slice(0, sinir);
  return kesik.slice(0, kesik.lastIndexOf(' ')).replace(/[\s.,;:]+$/, '') + '…';
}

// Cümle sonu: ardından büyük harf gelen nokta. "Prof. Dr. A. Yılmaz" ve "2. Etap" gibi yerler sayılmaz.
const CUMLE_SONU = /(?<=[.!?…]["'”’)]*)(?<!(?<!\p{L})(?:\p{Lu}|Prof|Dr|Doç|Av|Op|Uz|Öğr|Gör|Yrd|Sn|Mah|Cad|Sok|No|Hz|\d{1,2})\.)\s+(?=["'“‘(]?[\p{Lu}\d])/u;

// Haberin giriş bölümü, tam cümleler hâlinde. Akışında haberin tamamını veren gazeteden en çok %40'ı alınır.
export function girisAl(html, sinir = ayarlar.girisUzunlugu) {
  const p = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => duzMetin(m[1])).filter(Boolean);
  const paragraflar = p.length ? p : [duzMetin(html)].filter(Boolean);
  const hak = p.length ? Math.min(sinir, Math.max(ayarlar.ozetUzunlugu, paragraflar.join(' ').length * 0.4)) : sinir;
  const giris = [];
  let uzunluk = 0;
  for (const paragraf of paragraflar) {
    const alinan = [];
    for (const cumle of paragraf.split(CUMLE_SONU)) {
      if (uzunluk + cumle.length > hak) {
        if (!uzunluk) return [kisalt(cumle, hak)];
        return alinan.length ? [...giris, alinan.join(' ')] : giris;
      }
      alinan.push(cumle);
      uzunluk += cumle.length;
    }
    giris.push(alinan.join(' '));
  }
  return giris;
}

// Yalnızca kaynağın kendi sitesine giden bağlantılar kabul edilir.
function gecerliLink(link, site) {
  try {
    const u = new URL(link.trim());
    const uygun = u.hostname === site || u.hostname.endsWith('.' + site);
    return uygun && /^https?:$/.test(u.protocol) ? u.href : null;
  } catch {
    return null;
  }
}

const DUZ = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const adresAdi = (s) => kucuk(s).replace(/[çğıöşüâîû]/g, (c) => DUZ[c]).replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '');

// Haberin sayfa adı ilk görüldüğünde belirlenir ve başlık değişse de aynı kalır.
const slugYap = (h) => `${adresAdi(h.baslik).slice(0, 70).replace(/-$/, '')}-${createHash('sha256').update(h.link).digest('hex').slice(0, 6)}`;

export function rssOku(xml, kaynak, simdi) {
  const haberler = [];
  for (const [parca] of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
    const baslik = baslikDuzelt(duzMetin(etiketler(parca, 'title')[0] ?? ''));
    const link = gecerliLink(etiketler(parca, 'link')[0] ?? '', kaynak.site);
    const zaman = Date.parse(etiketler(parca, 'pubDate')[0] ?? '');
    if (!baslik || !link || Number.isNaN(zaman)) continue;

    const aciklama = etiketler(parca, 'description')[0] ?? '';
    const ilkParagraf = aciklama.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? aciklama;
    haberler.push({
      baslik,
      link,
      kaynak: kaynak.ad,
      zaman: Math.min(zaman, simdi),
      ozet: kisalt(duzMetin(ilkParagraf), ayarlar.ozetUzunlugu),
      giris: girisAl(aciklama),
      etiketler: etiketler(parca, 'category').map(duzMetin),
    });
  }
  return haberler;
}

// ---------- Bursa süzgeci, ilçe ve kategori ----------

const kelime = (desen) => new RegExp(`(?<!\\p{L})(?:${desen})`, 'u');

// Adı tek başına Bursa'yı işaret eden ilçeler ve başka anlama da gelebilenler.
const NET_ILCE = ['İnegöl', 'Gemlik', 'Mudanya', 'Gürsu', 'Kestel', 'Karacabey', 'Mustafakemalpaşa', 'Orhangazi', 'İznik', 'Orhaneli', 'Büyükorhan', 'Harmancık'];
const BELIRSIZ_ILCE = ['Nilüfer', 'Osmangazi', 'Yıldırım', 'Yenişehir', 'Keles'];

const BURSA = kelime(['bursa', 'uludağ', ...NET_ILCE.map(kucuk)].join('|'));

const metni = (h) => kucuk(`${h.baslik} ${h.ozet}`);

export function bursaMi(h) {
  return BURSA.test(metni(h)) || h.etiketler.some((e) => BURSA.test(kucuk(e)));
}

export function ilceleri(h) {
  const m = metni(h);
  const e = h.etiketler.map(kucuk);
  return [
    ...NET_ILCE.filter((i) => kelime(kucuk(i)).test(m) || e.includes(kucuk(i))),
    // "Yıldırım" soyadı, "Nilüfer" isim olabilir: yanında yer bildiren ek ya da kurum arıyoruz.
    ...BELIRSIZ_ILCE.filter((i) =>
      e.includes(kucuk(i)) ||
      kelime(`${kucuk(i)}(?:['’](?:d[ae]|t[ae]|ın|in|a|e|y[ae]|l[ıi])(?!\\p{L})| (?:belediye|ilçe|kaymakam))`).test(m)),
  ];
}

const ASAYIS = kelime('kaza(?!n)|yangın(?! söndürme)|gözaltı|tutuklan|cinayet|bıçak|silahlı|uyuşturucu|polis|jandarma|operasyon|hırsız|yaralı|yaralan|dolandır|ceset|cesed|ölü bulun|kavga|firari|şüpheli|kundak|saldırı|çarpışma|yalanıyla para|define');
const EKONOMI = kelime('ihracat|sanayi|fabrika|btso|osb|yatırım|istihdam|enflasyon|asgari ücret|konut|zam |iş dünyası|iflas|şirket|busiad|ticaret|kooperatif|zeytinyağı');
const SEHIR = kelime('belediye|büyükşehir|bursaray|metro|tramvay|teleferik|otobüs|ulaşım|trafik|kesinti|buski|baraj|kentsel dönüşüm|altyapı|hava durumu|kar yağış|meteoroloji|park ');
const YASAM = kelime('yaşam|sağlık|kültür(?! merkez)|sanat|eğitim|magazin|bilim|teknoloji|tiyatro|konser|müzik|festival|sergi|sinema|kitap|müze|üniversite|öğrenci|lise|okul|yks|lgs|hastane|papağan|kedi|köpek');
const SPOR = kelime('voleybol|basketbol|futbol|hentbol|tofaş|güreş|atletizm');
const SIYASET = kelime('ak parti|chp|mhp|kurultay|milletvekil|seçim');

// Her gün tekrarlanan bilgi haberleri: manşete ve kategorilere karışmaz, ayrı kutuda durur.
const GUNLUK = kelime('nöbetçi eczane|namaz (?:saat|vakit)|elektrik kesinti|elektrikler kesil|su kesinti|sular kesil|radar ve eds|hava durumu|benzin|motorin|akaryakıt|altın ve gümüş|altın fiyat|burç yorum');
export const GUNLUK_AD = 'Günlük bilgiler';

export function kategorisi(h) {
  if (GUNLUK.test(kucuk(h.baslik))) return GUNLUK_AD;
  const m = metni(h);
  const e = h.etiketler.map(kucuk).join(' ');
  if (/bursaspor/.test(m + e)) return 'Bursaspor';
  if (kelime('spor').test(e) || SPOR.test(kucuk(h.baslik))) return 'Spor';
  // Önce başlığa bakılır: özet, haberin konusu olmayan sözler de taşır.
  const b = kucuk(h.baslik);
  if (konusu(h) === 'vefat' || SIYASET.test(b)) return 'Gündem';
  for (const [ad, desen] of [['Asayiş', ASAYIS], ['Yaşam', YASAM], ['Şehir', SEHIR], ['Ekonomi', EKONOMI]]) if (desen.test(b)) return ad;
  if (ASAYIS.test(m) || /asayiş/.test(e)) return 'Asayiş';
  if (/ekonomi/.test(e) || EKONOMI.test(m)) return 'Ekonomi';
  if (SEHIR.test(m)) return 'Şehir';
  if (YASAM.test(e)) return 'Yaşam';
  return 'Gündem';
}

// ---------- Aynı haberi birleştirme ----------

const DOLGU = new Set(['bursa', 'için', 'ile', 'bir', 'olan', 'oldu', 'son', 'daki', 'deki', 'yeni']);

function kokler(baslik) {
  return new Set(
    kucuk(baslik)
      .split(/[^\p{L}\d]+/u)
      .filter((k) => k.length > 2 && !DOLGU.has(k))
      .map((k) => k.slice(0, 5)),
  );
}

// Kısa olanın sözlerinin ne kadarı ötekinde geçiyor? (başlık + özet)
const icerigi = (h) => new Set([...kokler(`${h.baslik} ${h.ozet}`)].filter((k) => !['beled', 'başka', 'büyük'].includes(k)));
function ortusme(a, b) {
  const kisa = Math.min(a.size, b.size);
  return kisa < 8 ? 0 : [...a].filter((k) => b.has(k)).length / kisa;
}
// Ana sayfada aynı olayın iki kez görünmemesi için daha düşük eşik yeter.
export const ayniOlay = (a, b) => ortusme(a.icerik, b.icerik) >= 0.44;

function benzerlik(a, b) {
  if (a.size < 3 || b.size < 3) return 0;
  const ortak = [...a].filter((k) => b.has(k)).length;
  return ortak / (a.size + b.size - ortak);
}

// İlk yazan gazetenin haberi esas alınır; böylece haberin adresi sonradan değişmez.
export function birlestir(haberler) {
  const gruplar = [];
  for (const h of [...haberler].sort((a, b) => a.zaman - b.zaman)) {
    const k = kokler(h.baslik);
    const icerik = icerigi(h);
    const kategori = kategorisi(h);
    const grup = kategori === GUNLUK_AD ? null : gruplar.findLast((g) => {
      const ayniKaynak = g.kaynaklar.some((x) => x.ad === h.kaynak);
      if (h.zaman - g.zaman > (ayniKaynak ? 24 : 48) * SAAT) return false;
      return benzerlik(g.kokler, k) >= (ayniKaynak ? 0.8 : 0.45) || ortusme(g.icerik, icerik) >= 0.66;
    });
    const kayit = { ad: h.kaynak, link: h.link, slug: h.slug, giris: h.giris ?? [h.ozet].filter(Boolean) };
    if (!grup) {
      gruplar.push({ ...h, kokler: k, icerik, kategori, ilceler: ilceleri(h), kaynaklar: [kayit], digerSluglar: [] });
      continue;
    }
    grup.digerSluglar.push(h.slug);
    grup.ilceler = [...new Set([...grup.ilceler, ...ilceleri(h)])];
    if (!grup.kaynaklar.some((x) => x.ad === h.kaynak)) {
      grup.kaynaklar.push(kayit);
    }
  }
  return gruplar.reverse();
}

// Manşet: yeni olan ve birden çok gazetenin yazdığı haber öne çıkar; aynı kategoriden en çok üç haber,
// aynı olaydan tek haber. Vefat ve taziye haberleri manşete alınmaz.
export function mansetSec(gruplar, simdi, adet = 14) {
  // Konusuyla ilgili fotoğrafı olan haber manşette daha iyi durur; beş saatlik öncelik alır.
  const puan = (g) => g.kaynaklar.length * 6 + (fotoSec(g, new Set()) ? 5 : 0) - (simdi - g.zaman) / SAAT;
  const sayac = {};
  const secilen = [];
  for (const g of [...gruplar].sort((a, b) => puan(b) - puan(a))) {
    if (secilen.length === adet) break;
    if (g.kategori === GUNLUK_AD || (sayac[g.kategori] ?? 0) >= 3 || konusu(g) === 'vefat' || secilen.some((x) => ayniOlay(x, g))) continue;
    sayac[g.kategori] = (sayac[g.kategori] ?? 0) + 1;
    secilen.push(g);
  }
  return secilen;
}

// ---------- Çalıştırma ----------

async function indir(kaynak) {
  for (let deneme = 1; ; deneme++) {
    try {
      const yanit = await fetch(kaynak.rss, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HaberDerleyici/1.0)' },
        signal: AbortSignal.timeout(20_000),
      });
      if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
      return await yanit.text();
    } catch (hata) {
      if (deneme === 3) throw hata;
      await new Promise((r) => setTimeout(r, deneme * 2000));
    }
  }
}

async function yaz(ad, icerik) {
  const hedef = fileURLToPath(new URL(ad, SITE));
  await mkdir(dirname(hedef), { recursive: true });
  await writeFile(hedef, icerik);
}

async function arsiviOku() {
  try {
    return JSON.parse(await readFile(VERI, 'utf8'));
  } catch (hata) {
    if (hata.code === 'ENOENT') return [];
    throw hata;
  }
}

async function calistir() {
  const simdi = Date.now();
  const arsiv = new Map((await arsiviOku()).map((h) => [h.link, { ...h, slug: h.slug ?? slugYap(h) }]));
  const oncekiSayi = arsiv.size;

  let calisan = 0;
  await mkdir(new URL('./veri/', import.meta.url), { recursive: true });
  const bilgiIsi = bilgileriAl(simdi);
  await Promise.all(
    ayarlar.kaynaklar.map(async (kaynak) => {
      try {
        const hepsi = rssOku(await indir(kaynak), kaynak, simdi);
        if (!hepsi.length) throw new Error('akışta haber bulunamadı');
        const bursa = hepsi.filter(bursaMi);
        for (const h of bursa) arsiv.set(h.link, { ...h, slug: arsiv.get(h.link)?.slug ?? slugYap(h) });
        calisan++;
        console.log(`${kaynak.ad}: ${hepsi.length} haberden ${bursa.length} tanesi Bursa ile ilgili`);
      } catch (hata) {
        console.warn(`${kaynak.ad}: atlandı (${hata.message})`);
      }
    }),
  );

  // Hiçbir kaynağa ulaşılamadıysa eldeki sayfa olduğu gibi kalsın.
  const bilgi = await bilgiIsi;
  // Gazetelerin kanallarında Bursa dışı videolar da var; onlar alınmaz.
  bilgi.video = bilgi.video?.filter((v) => { const h = { baslik: v.baslik, ozet: '', etiketler: [] }; return v.hepsi || bursaMi(h) || ilceleri(h).length; });
  if (!calisan) {
    console.error('Hiçbir kaynağa ulaşılamadı, sayfa değiştirilmedi.');
    process.exitCode = 1;
    return;
  }

  const sinir = simdi - ayarlar.kacGunSaklansin * 24 * SAAT;
  const haberler = [...arsiv.values()]
    .filter((h) => h.zaman >= sinir)
    .sort((a, b) => b.zaman - a.zaman)
    .slice(0, ayarlar.enFazlaHaber);
  const gruplar = birlestir(haberler);

  const sayfalar = siteUret({ ayarlar, gruplar, mansetler: mansetSec(gruplar, simdi), ayniOlay, bilgi, simdi });

  await writeFile(VERI, JSON.stringify(haberler, null, 1));
  // site/ klasörü her seferinde baştan üretilir; elle eklenen dosya burada kalmaz.
  await rm(SITE, { recursive: true, force: true });
  for (const [ad, icerik] of sayfalar) await yaz(ad, icerik);
  for (const ad of ['stil.css', 'site.js']) await yaz(ad, await readFile(new URL(`./${ad}`, import.meta.url), 'utf8'));
  await cp(new URL('./gorsel/', import.meta.url), new URL('gorsel/', SITE), { recursive: true });
  console.log(`Arşiv: ${oncekiSayi} → ${haberler.length} kayıt, ${gruplar.length} haber, ${sayfalar.size} dosya.`);
}

if (process.argv[1] && import.meta.filename === process.argv[1]) await calistir();
