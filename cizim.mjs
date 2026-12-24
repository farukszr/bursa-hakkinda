// Logo, hava durumu simgeleri ve haber kapakları.

export const LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#ffb35c"/><path d="M14 9h20a11.500 11.500 0 0 1 0 23H14zM14 28h23a13.500 13.500 0 0 1 0 27H14z" fill="#0b4a3d"/><circle cx="31" cy="20.500" r="6" fill="#ffb35c"/><path d="M20.500 49L30 34.500l5 7 2.500-3 7 10.500z" fill="#fff" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>`;

const BULUT = '<path d="M14 38a8 8 0 0 1 1-16 12 12 0 0 1 23-1 9 9 0 0 1 0 17z" fill="#8fa9c9"/>';
const GUNES = '<circle cx="24" cy="24" r="9" fill="#f0a818"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.500 10.500l4.200 4.200M33.300 33.300l4.200 4.200M10.500 37.500l4.200-4.200M33.300 14.700l4.200-4.200" stroke="#f0a818" stroke-width="3" stroke-linecap="round"/>';
const SIMGE = {
  gunes: GUNES,
  parcali: `<g transform="translate(8 -4) scale(.8)">${GUNES}</g>${BULUT}`,
  bulut: BULUT,
  sis: `${BULUT}<path d="M10 42h28M15 46h18" stroke="#8fa9c9" stroke-width="2.500" stroke-linecap="round"/>`,
  yagmur: `<g transform="translate(0 -6)">${BULUT}</g><path d="M17 36l-2 7M25 36l-2 7M33 36l-2 7" stroke="#2c7fd0" stroke-width="3" stroke-linecap="round"/>`,
  kar: `<g transform="translate(0 -6)">${BULUT}</g><g fill="#5aa7dd"><circle cx="16" cy="38" r="2.500"/><circle cx="25" cy="42" r="2.500"/><circle cx="33" cy="37" r="2.500"/></g>`,
  firtina: `<g transform="translate(0 -6)">${BULUT}</g><path d="M26 30l-7 9h5l-2 7 8-10h-5z" fill="#f0a818"/>`,
};

// Dünya Meteoroloji Örgütü hava kodları
const HAVA = [
  [0, 'Açık', 'gunes'], [1, 'Az bulutlu', 'parcali'], [2, 'Parçalı bulutlu', 'parcali'], [3, 'Kapalı', 'bulut'],
  [48, 'Sisli', 'sis'], [57, 'Çisenti', 'yagmur'], [67, 'Yağmurlu', 'yagmur'], [77, 'Karlı', 'kar'],
  [82, 'Sağanak yağışlı', 'yagmur'], [86, 'Kar sağanağı', 'kar'], [99, 'Gök gürültülü', 'firtina'],
];
const hava = (kod) => HAVA.find(([sinir]) => kod <= sinir) ?? HAVA[3];
export const havaAdi = (kod) => hava(kod)[1];
export const havaSimge = (kod) => `<svg viewBox="0 0 48 48" role="img" aria-label="${hava(kod)[1]}">${SIMGE[hava(kod)[2]]}</svg>`;

// Spor haberlerinde fotoğraf yerine: yeşil saha, beyaz çizgiler, üç ayrı kadraj
const KADRAJ = ['0 0 480 300', '300 120 400 250', '210 130 256 160'];
export const saha = (n) => `<svg class="saha" viewBox="${KADRAJ[n % 3]}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h720v420H0z" fill="#157347"/><path d="M0 0h90v420H0zM180 0h90v420h-90zM360 0h90v420h-90zM540 0h90v420h-90z" fill="#1a8452"/><g fill="none" stroke="#fff" stroke-width="5"><path d="M30 30h660v360H30zM360 30v360M30 110h110v200H30zM690 110H580v200h110zM30 160h42v100H30zM690 160h-42v100h42z"/><circle cx="360" cy="210" r="62"/></g><circle cx="360" cy="210" r="6" fill="#fff"/></svg>`;

// Menü ve hızlı erişim simgeleri
const ikon = (ic) => `<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
export const IKON = {
  ara: ikon('<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>'),
  menu: ikon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  ok: ikon('<path d="M6 9l6 6 6-6"/>'),
  hava: ikon('<circle cx="8.500" cy="8.500" r="3.500"/><path d="M8.500 2v1M2 8.500h1M4 4l.7.7M13 4l-.7.7M8 20h9a4 4 0 0 0 .5-8 5.500 5.500 0 0 0-10.300 1.500A3.300 3.300 0 0 0 8 20z"/>'),
  eczane: ikon('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>'),
  elektrik: ikon('<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'),
  namaz: ikon('<path d="M4 21v-7a8 8 0 0 1 11 0v7zM9.500 11.500V9M19 21V8l1-4 1 4v13M4 21h17"/>'),
  harita: ikon('<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  rehber: ikon('<path d="M3 20l6.500-12 4 7 2-3L21 20z"/><circle cx="17" cy="6" r="2"/>'),
  simsek: ikon('<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="currentColor"/>'),
  yukari: ikon('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  foto: ikon('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),
  video: ikon('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>'),
  oynat: ikon('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'),
  deprem: ikon('<path d="M2 12h4l2-6 4 13 3-10 2 3h5"/>'),
  telefon: ikon('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z"/>'),
};

// ---------- Haber kapakları ----------
// Haberle ilgisi olmayan fotoğraf yanıltır. Uygun fotoğraf yoksa konuyu anlatan bu çizimler kullanılır.
const cizgi = (d, renk, kalin = 8) => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dolgu = (d, renk) => `<path d="${d}" fill="${renk}"/>`;
const [AK, SARI, MERCAN] = ['#fff', '#ffd27a', '#ff7a5c'];
// konu: [başlıkta aranan sözler, zemin rengi, çizim]
const KONULAR = {
  vefat: ['vefat|başsağlığı|taziye|son yolculuğ|acı (?:gün|kayb)|cenaze|hayatını kaybet', '#3b4744', () => cizgi('M-34 58L15-24a22 22 0 1 0-30 0L34 58', '#eef2ef', 16)],
  yangin: ['yangın(?! söndürme)|kundak|küle dön|alevler', '#7d3222', () => dolgu('M2-72c10 26 46 40 46 84a48 48 0 0 1-96 2c0-22 14-32 20-50 8 6 12 14 13 22 14-14 20-34 17-58z', '#ff8a4c') + dolgu('M0 58a24 24 0 0 1-24-25c0-18 18-24 22-42 14 12 26 24 26 42a24 24 0 0 1-24 25z', '#ffe0a3')],
  kamyon: ['(?:[^.]*)(?:kamyon|hafriyat|tır devril)', '#4d5a45', (z) => dolgu('M-88-44H24v76H-88z', '#e9b04c') + cizgi('M-60-30v48M-32-30v48M-4-30v48', '#b9802a', 6) + dolgu('M30-22h34q6 0 9 5l19 30v19H30z', AK) + dolgu('M44-10h18l13 21H44z', z) + dolgu('M-92 32H94v10H-92z', '#22302a') + [-58, -16, 62].map((x) => `<circle cx="${x}" cy="44" r="17" fill="#16221e"/><circle cx="${x}" cy="44" r="6" fill="#fff"/>`).join('')],
  trafik: ['kaza(?!n)|çarpış|devril|zincirleme|trafik|radar|kavşak', '#3a5068', (z) => dolgu('M-78 28V6q0-10 12-13l22-5 20-28q5-7 14-7h34q9 0 15 7l20 26 14 4q11 3 11 14v24q0 5-5 5h-152q-5 0-5-5z', AK) + dolgu('M-30-12l14-19q3-4 8-4h8v23zM10-35h15q5 0 8 4l14 19H10z', z) + dolgu('M66 4h16v10H66z', SARI) + [-42, 46].map((x) => `<circle cx="${x}" cy="34" r="18" fill="#16221e"/><circle cx="${x}" cy="34" r="7" fill="#fff"/>`).join('')],
  deprem: ['deprem|sallandı|artçı', '#6d5233', () => `<circle r="64" fill="none" stroke="#fff" stroke-width="8"/>` + cizgi('M-46 0h16l12-30 16 62 16-48 10 16h22', SARI)],
  yargi: ['mahkeme|dava|hapis|tutuklan|iflas', '#4a4668', () => cizgi('M0-58V50M-34 54h68M-58-40h116', AK) + cizgi('M-58-38l-24 46h48zM58-38L34 8h48z', AK, 5) + dolgu('M-84 8a26 22 0 0 0 52 0zM32 8a26 22 0 0 0 52 0z', SARI)],
  basketbol: ['basketbol|tofaş', '#274a66', () => `<circle r="62" fill="#f08a3c"/>` + cizgi('M-62 0H62M0-62V62M-44-44q36 44 0 88M44-44q-36 44 0 88', '#40230f', 5)],
  voleybol: ['voleybol', '#2a5f78', (z) => `<circle r="62" fill="#fff"/>` + cizgi('M0 0C12-24 8-46-8-61M0 0c26 2 46-8 58-24M0 0c-14 20-12 44 2 61M-28-55C-14-34-20-8-44 2q-10 4-17 2M34-52C22-30 32-8 60 6M-46 41C-24 40-8 26 0 0', z, 5)],
  yardim: ['ihtiyaç sahip|yardım|bağış|sıcak yemek|çorba|dayanışma', '#8a3d4f', () => dolgu('M0 58C-52 22-76-4-76-30a37 37 0 0 1 76-14 37 37 0 0 1 76 14C76-4 52 22 0 58z', AK) + dolgu('M0 32C-28 12-42-4-42-18a20 20 0 0 1 42-8 20 20 0 0 1 42 8C42-4 28 12 0 32z', MERCAN)],
  egitim: ['üniversite|öğrenci|lise|okul|yks|lgs|eğitim|gençler', '#36508a', () => dolgu('M-48 4v32q48 30 96 0V4L0 24z', '#c9d5f2') + dolgu('M0-54l88 37-88 37-88-37z', AK) + cizgi('M72-10v42', SARI, 7) + `<circle cx="72" cy="42" r="9" fill="${SARI}"/>`],
  saglik: ['sağlık|hastane|doktor|heimlich|aşı ', '#9a3f4a', () => dolgu('M0 58C-52 22-76-4-76-30a37 37 0 0 1 76-14 37 37 0 0 1 76 14C76-4 52 22 0 58z', AK) + cizgi('M-64-8h32l12-22 18 44 14-22h50', '#d24a34', 7)],
  kultur: ['tiyatro|konser|müzik|festival|sanat|sergi|sinema|kültür|beste', '#6b3f72', (z) => dolgu('M-62-56q62 22 124 0v46q0 58-62 72-62-14-62-72z', AK) + cizgi('M-38-14q12-13 26 0M12-14q14-13 26 0', z) + dolgu('M-32 14q32 36 64 0z', z)],
  tarim: ['toprak(?! yüklü)|tarım|çiftçi|zeytin|hasat|fidan|şeftali', '#41703a', () => cizgi('M0 60V-6', AK, 9) + dolgu('M0 4C-6-34-36-48-70-46-68-12-42 8 0 4z', AK) + dolgu('M0-14C4-48 30-66 64-66 64-32 40-10 0-14z', '#cdeaa0')],
  esnaf: ['esnaf|çarşı|pazar(?!l|tesi)|market|altın|kooperatif', '#8a5a22', (z) => dolgu('M-64-24H64v84H-64z', AK) + dolgu('M-76-20l12-38H64l12 38z', MERCAN) + dolgu('M-76-20a19 16 0 0 0 38 0a19 16 0 0 0 38 0a19 16 0 0 0 38 0a19 16 0 0 0 38 0z', SARI) + dolgu('M-48 16h44v28h-44zM14 16h32v44H14z', z)],
  asayis: ['', '#24405f', () => cizgi('M0-60v-20M-50-42l-14-14M50-42l14-14M-68 2h-20M68 2h20', SARI) + dolgu('M-38 36V2a38 38 0 0 1 76 0v34z', MERCAN) + dolgu('M-56 34H56a8 8 0 0 1 8 8v16H-64V42a8 8 0 0 1 8-8z', AK) + cizgi('M-18 8a18 18 0 0 1 16-18', AK, 6)],
  ekonomi: ['', '#1e5f68', () => dolgu('M-66 22h28v38h-28zM-24 0H4v60h-28zM18-22h28v82H18z', AK) + cizgi('M-68-10l38-26 30 12 54-42M30-68h26v26', SARI)],
  sehir: ['', '#2a6478', (z) => dolgu('M-76-14h44v74h-44zM-24-62h48V60h-48zM32-30h44v90H32z', AK) + dolgu('M-66 0h9v11h-9zM-51 0h9v11h-9zM-66 22h9v11h-9zM-51 22h9v11h-9zM-13-46h9v11h-9zM4-46h9v11H4zM-13-24h9v11h-9zM4-24h9v11H4zM-13-2h9v11h-9zM4-2h9v11H4zM42-14h9v11h-9zM57-14h9v11h-9zM42 8h9v11h-9zM57 8h9v11h-9z', z) + dolgu('M-9 30H9v30H-9z', MERCAN)],
  gunluk: ['', '#356379', (z) => `<circle r="62" fill="#fff"/>` + cizgi('M0-36V2l26 16', z, 10)],
  gundem: ['', '#1c6b5a', (z) => `<rect x="-66" y="-60" width="132" height="120" rx="8" fill="#fff"/>` + dolgu('M-50-44H50v16H-50z', z) + dolgu('M-50-14h44v40h-44z', MERCAN) + cizgi('M8-10h40M8 6h40M8 22h40M-47 42h95', z, 6)],
};
const KATEGORI_KONUSU = { 'Asayiş': 'asayis', 'Ekonomi': 'ekonomi', 'Şehir': 'sehir', 'Yaşam': 'kultur', 'Günlük bilgiler': 'gunluk', 'Bursaspor': 'futbol', 'Spor': 'futbol' };
const DESENLER = Object.entries(KONULAR).filter(([, [d]]) => d).map(([ad, [d]]) => [ad, new RegExp(`(?<!\\p{L})(?:${d})`, 'u')]);

export function konusu(h) {
  if (h.kategori === 'Bursaspor') return 'futbol';
  const b = h.baslik.toLocaleLowerCase('tr-TR');
  return DESENLER.find(([, d]) => d.test(b))?.[0] ?? KATEGORI_KONUSU[h.kategori] ?? 'gundem';
}
// Bu konularda yer fotoğrafı "olay yeri" sanılır; her zaman çizim kullanılır.
export const FOTOSUZ = new Set(['vefat', 'yangin', 'trafik', 'kamyon', 'deprem', 'yargi', 'asayis', 'yardim', 'saglik', 'egitim', 'basketbol', 'voleybol', 'futbol']);

export function kapak(h, n = 0) {
  const ad = konusu(h);
  if (ad === 'futbol') return saha(n);
  const [, zemin, ciz] = KONULAR[ad];
  // Aynı konu bir sayfada tekrar ederse çizim ters döner ya da yana kayar.
  const yer = ['translate(240 130)', 'translate(250 134) scale(-1.12 1.12)', 'translate(300 140) scale(1.5)'][n % 3];
  return `<svg class="saha" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h480v300H0z" fill="${zemin}"/><path d="M0 218q90-66 170-30t140-34 170 40v106H0z" fill="#fff" opacity=".1"/><path d="M0 258q130-36 260-8t220-18v68H0z" opacity=".18"/><g transform="${yer}">${ciz(zemin)}</g></svg>`;
}
