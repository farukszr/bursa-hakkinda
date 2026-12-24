// Hava, döviz, namaz, nöbetçi eczane, deprem, lig ve video bilgileri. Bir servis yanıt vermezse son bilinen değer
// kısa süre kullanılır; eskirse o kutu sayfada hiç gösterilmez.
import { readFile, writeFile } from 'node:fs/promises';
import { ayarlar } from './ayarlar.mjs';
import { baslikDuzelt, duzMetin, karakterCoz } from './metin.mjs';

const DOSYA = new URL('./veri/bilgi.json', import.meta.url);
const SAAT = 3600_000;
const ENLEM = 40.1956;
const BOYLAM = 29.0601;

const gunAnahtari = (z) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(z); // 2026-12-24

async function al(url) {
  const yanit = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HaberDerleyici/1.0)' },
    signal: AbortSignal.timeout(12_000),
  });
  if (!yanit.ok) throw new Error(`HTTP ${yanit.status}`);
  return yanit;
}

function sayi(x) {
  const n = typeof x === 'string' && x.trim() === '' ? NaN : Number(x);
  if (!Number.isFinite(n)) throw new Error('beklenmeyen değer');
  return n;
}

export function havaOku(j) {
  return {
    simdi: Math.round(sayi(j.current.temperature_2m)),
    kod: sayi(j.current.weather_code),
    gunler: j.daily.time.map((gun, i) => ({
      gun,
      kod: sayi(j.daily.weather_code[i]),
      enYuksek: Math.round(sayi(j.daily.temperature_2m_max[i])),
      enDusuk: Math.round(sayi(j.daily.temperature_2m_min[i])),
    })),
  };
}

export function dovizOku(xml) {
  const tarih = xml.match(/Tarih="([\d.]+)"/)[1];
  const kur = (kod) => {
    const parca = xml.match(new RegExp(`CurrencyCode="${kod}">[\\s\\S]*?</Currency>`))[0];
    return sayi(parca.match(/<ForexSelling>([\d.]+)</)[1]);
  };
  return { tarih, dolar: kur('USD'), euro: kur('EUR'), sterlin: kur('GBP') };
}

export function namazOku(j) {
  const t = j.data.timings;
  const vakit = (ad) => t[ad].match(/^\d\d:\d\d/)[0];
  return {
    gun: j.data.date.gregorian.date.split('-').reverse().join('-'),
    vakitler: [['İmsak', 'Imsak'], ['Güneş', 'Sunrise'], ['Öğle', 'Dhuhr'], ['İkindi', 'Asr'], ['Akşam', 'Maghrib'], ['Yatsı', 'Isha']].map(([ad, k]) => [ad, vakit(k)]),
  };
}

const ILCE_KONUM = { 'Osmangazi': [40.1956, 29.0601], 'Nilüfer': [40.2137, 28.963], 'Yıldırım': [40.19, 29.12], 'İnegöl': [40.0781, 29.5133], 'Gemlik': [40.4308, 29.1553], 'Mudanya': [40.3753, 28.8822], 'Gürsu': [40.219, 29.191], 'Kestel': [40.198, 29.213], 'Mustafakemalpaşa': [40.0357, 28.4093], 'Karacabey': [40.2137, 28.3592], 'Orhangazi': [40.4893, 29.309], 'İznik': [40.4286, 29.7211], 'Yenişehir': [40.2644, 29.6531], 'Orhaneli': [39.9017, 28.9879], 'Keles': [39.9139, 29.2306], 'Büyükorhan': [39.775, 28.888], 'Harmancık': [39.678, 29.15] };

export const ilceHavaOku = (j) => Object.fromEntries(Object.keys(ILCE_KONUM).map((ad, i) => [ad, { simdi: Math.round(sayi(j[i].current.temperature_2m)), kod: sayi(j[i].current.weather_code) }]));

// Merkez Bankası hafta sonu ve tatilde kur yayımlamaz: değişim için bir önceki iş gününün dosyası aranır.
async function dovizAl() {
  const kur = dovizOku(await (await al('https://www.tcmb.gov.tr/kurlar/today.xml')).text());
  const [g, a, y] = kur.tarih.split('.');
  for (let i = 1; i < 11; i++) {
    const [oy, oa, og] = new Date(Date.UTC(y, a - 1, g - i)).toISOString().slice(0, 10).split('-');
    const yanit = await fetch(`https://www.tcmb.gov.tr/kurlar/${oy}${oa}/${og}${oa}${oy}.xml`, { signal: AbortSignal.timeout(12_000) }).catch(() => null);
    if (!yanit?.ok) continue;
    const eski = dovizOku(await yanit.text());
    kur.degisim = Object.fromEntries(['dolar', 'euro', 'sterlin'].map((k) => [k, (kur[k] / eski[k] - 1) * 100]));
    break;
  }
  return kur;
}

// Bursa Eczacı Odası'nın herkese açık nöbet listesi.
export function eczaneOku(html) {
  const z = (s) => { const [, g, a, y, saat] = s.trim().match(/^(\d\d)\.(\d\d)\.(\d{4}) (\d\d:\d\d)$/); return Date.parse(`${y}-${a}-${g}T${saat}:00+03:00`); };
  const liste = html.split('<h4 class="red">').slice(1).map((p) => {
    const [, ad, yer] = p.match(/<strong>([^<]*)<\/strong>\s*-\s*([^<]*)</);
    const [ilce, semt = ''] = baslikDuzelt(duzMetin(yer)).split(' - ');
    const [bas, bit] = p.match(/<span class="red">([^<]*)</)[1].split(' / ').map(z);
    return {
      ad: baslikDuzelt(duzMetin(ad)), ilce, semt, bas, bit,
      adres: baslikDuzelt(duzMetin(p.match(/fa-home[^>]*><\/i>([\s\S]*?)<i class=.fa fa-phone/)[1])),
      tel: p.match(/href="tel:([^"]+)"/)?.[1].replace(/\D/g, '').replace(/^(\d{4})(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4') ?? null,
      konum: p.match(/maps\?q=([\d.]+,[\d.]+)"/)?.[1] ?? null,
    };
  });
  if (liste.length < 10 || liste.some((x) => !(x.ilce in ILCE_KONUM) || !(x.bit > x.bas))) throw new Error('eczane listesi beklenen biçimde değil');
  return liste;
}

// AFAD saatleri UTC verir. Bursa'daki bütün depremler ile çevredeki 2,5 ve üzeri olanlar alınır.
export const depremOku = (j) => j
  .map((x) => ({ yer: [x.neighborhood, x.district].filter(Boolean).join(', ') || x.location, il: x.province ?? '', buyukluk: sayi(x.magnitude), derinlik: sayi(x.depth), zaman: Date.parse(`${x.date}Z`) }))
  .filter((x, i, l) => x.zaman && (x.il === 'Bursa' || x.buyukluk >= 2.5) && l.findIndex((y) => y.zaman === x.zaman) === i);

const LIG = 'https://www.thesportsdb.com/api/v1/json/123/';
const TAKIM = 133801; // Bursaspor
async function ligAl() {
  const jsonAl = async (yol) => (await al(LIG + yol)).json();
  const mac = (x) => ({ ev: x.strHomeTeam, dep: x.strAwayTeam, zaman: Date.parse(`${x.strTimestamp}Z`), skor: x.intHomeScore == null || x.intHomeScore === '' ? null : [sayi(x.intHomeScore), sayi(x.intAwayScore)] });
  const [sonra, once] = await Promise.all([jsonAl(`eventsnext.php?id=${TAKIM}`), jsonAl(`eventslast.php?id=${TAKIM}`)]);
  const ileri = sonra.events?.[0];
  const geri = once.results?.[0];
  const { idLeague, strSeason, strLeague } = ileri ?? geri;
  const [tablo, hafta] = await Promise.all([
    jsonAl(`lookuptable.php?l=${idLeague}&s=${strSeason}`),
    ileri ? jsonAl(`eventsround.php?id=${idLeague}&r=${ileri.intRound}&s=${strSeason}`) : { events: [] },
  ]);
  const maclar = (hafta.events ?? []).map(mac);
  return {
    lig: strLeague === 'Turkish 1 Lig' ? '1. Lig' : 'Süper Lig',
    tablo: tablo.table.map((x) => ({ sira: sayi(x.intRank), takim: x.strTeam, mac: sayi(x.intPlayed), averaj: sayi(x.intGoalDifference), puan: sayi(x.intPoints) })),
    hafta: ileri ? sayi(ileri.intRound) : null,
    maclar,
    // Program açıklanmadan bütün maçlar aynı saatte görünür; o durumda saat yazılmaz.
    saatBelli: new Set(maclar.map((m) => m.zaman)).size > 1,
    onceki: geri ? mac(geri) : null,
  };
}

export function videoOku(xml, kanal) {
  return [...xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)].map(([p]) => ({
    id: p.match(/<yt:videoId>([\w-]{11})</)[1],
    baslik: baslikDuzelt(karakterCoz(p.match(/<title>([^<]*)</)[1]).replace(/#\S+|[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, ' ').replace(/['’]{2}/g, '"').replace(/\s+/g, ' ').trim()),
    kanal: kanal.ad, hepsi: Boolean(kanal.hepsi),
    zaman: Date.parse(p.match(/<published>([^<]*)</)[1]),
    kisa: p.includes('youtube.com/shorts/'),
  })).filter((v) => v.baslik && v.zaman);
}
async function videoAl() {
  const hepsi = await Promise.allSettled(ayarlar.kanallar.map(async (k) => videoOku(await (await al(`https://www.youtube.com/feeds/videos.xml?channel_id=${k.id}`)).text(), k)));
  const liste = hepsi.flatMap((x) => x.value ?? []).sort((x, y) => y.zaman - x.zaman);
  if (!liste.length) throw new Error('video bulunamadı');
  return { liste };
}

export async function bilgileriAl(simdi) {
  const eski = await readFile(DOSYA, 'utf8').then(JSON.parse, () => ({}));
  const [y, a, g] = gunAnahtari(simdi).split('-');
  const isler = {
    hava: async () => havaOku(await (await al(`https://api.open-meteo.com/v1/forecast?latitude=${ENLEM}&longitude=${BOYLAM}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FIstanbul&forecast_days=5`)).json()),
    doviz: dovizAl,
    ilceHava: async () => ({ ilceler: ilceHavaOku(await (await al(`https://api.open-meteo.com/v1/forecast?latitude=${Object.values(ILCE_KONUM).map((x) => x[0])}&longitude=${Object.values(ILCE_KONUM).map((x) => x[1])}&current=temperature_2m,weather_code&timezone=Europe%2FIstanbul`)).json()) }),
    // Gece yarısından sonra liste yeni güne geçer; önceki gecenin nöbeti bitene kadar onlar da tutulur.
    eczane: async () => {
      const yeniler = eczaneOku(await (await al('https://www.beo.org.tr/nobetci-eczaneler')).text());
      const suren = (eski.eczane?.liste ?? []).filter((x) => x.bit > simdi && !yeniler.some((n) => n.ad === x.ad && n.bas === x.bas));
      return { liste: [...suren, ...yeniler] };
    },
    deprem: async () => {
      const gun = (n) => new Date(simdi + n * 24 * SAAT).toISOString().slice(0, 19);
      return { liste: depremOku(await (await al(`https://deprem.afad.gov.tr/apiv2/event/filter?start=${gun(-14)}&end=${gun(0.1)}&minlat=39.3&maxlat=41&minlon=27.6&maxlon=30.4&minmag=1&orderby=timedesc&limit=300`)).json()).slice(0, 60) };
    },
    lig: ligAl,
    video: videoAl,
    namaz: async () => namazOku(await (await al(`https://api.aladhan.com/v1/timings/${g}-${a}-${y}?latitude=${ENLEM}&longitude=${BOYLAM}&method=13&timezonestring=Europe%2FIstanbul`)).json()),
  };
  // Az değişen kaynaklar her seferinde yeniden sorulmaz.
  const BEKLE = { eczane: 2 * SAAT, lig: SAAT };
  const taze = (ad) => eski[ad] && simdi - eski[ad].alindi < (BEKLE[ad] ?? 0) && gunAnahtari(eski[ad].alindi) === gunAnahtari(simdi);
  const yeni = { ...eski };
  await Promise.all(Object.entries(isler).map(async ([ad, is]) => {
    if (taze(ad)) return;
    try {
      yeni[ad] = { ...(await is()), alindi: simdi };
    } catch (hata) {
      console.warn(`${ad}: alınamadı (${hata.message})`);
    }
  }));
  await writeFile(DOSYA, JSON.stringify(yeni, null, 1));

  const guncel = (ad, saat) => (yeni[ad] && simdi - yeni[ad].alindi < saat * SAAT ? yeni[ad] : null);
  const eczane = yeni.eczane?.liste.filter((x) => x.bit > simdi);
  return {
    hava: guncel('hava', 6),
    ilceHava: guncel('ilceHava', 6)?.ilceler ?? null,
    doviz: guncel('doviz', 96),
    eczane: eczane?.length ? eczane : null,
    deprem: guncel('deprem', 12)?.liste ?? null,
    lig: guncel('lig', 72),
    video: guncel('video', 72)?.liste ?? null,
    namaz: yeni.namaz?.gun === gunAnahtari(simdi) ? yeni.namaz : null,
  };
}
