// Türkçe metin araçları.
export const kucuk = (s) => s.toLocaleLowerCase('tr-TR');

const ADLI = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', ndash: '–', mdash: '—' };

export function karakterCoz(s) {
  return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (tam, k) => {
    if (k[0] !== '#') return ADLI[k.toLowerCase()] ?? tam;
    const kod = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : Number(k.slice(1));
    return kod > 0 && kod <= 0x10ffff ? String.fromCodePoint(kod) : '';
  });
}

export const duzMetin = (html) =>
  karakterCoz(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

// "BURSASPOR BAŞKANI ENES ÇELİK’E CEZA" → "Bursaspor Başkanı Enes Çelik’e Ceza"
const KISALTMA = new Set(['TFF', 'PFDK', 'BTSO', 'BUSİAD', 'BUSKİ', 'TOFAŞ', 'OSB', 'TBMM', 'CHP', 'MHP', 'DEM', 'AB', 'ABD', 'TL', 'TIR', 'SGK', 'YKS', 'LGS', 'AFAD', 'UEDAŞ', 'BUÜ', 'BTÜ', 'MTA', 'TÜİK', 'KDV', 'TOKİ', 'UEFA', 'FIFA', 'TÜBİTAK', 'MÜSİAD', 'BESAŞ', 'BURULAŞ', 'DSİ', 'EDS']);
const BAGLAC = new Set(['ve', 'ile', 'için', 'de', 'da', 'ki', 'mi', 'mı', 'ya', 'veya']);

export function baslikDuzelt(baslik) {
  const harf = baslik.match(/\p{L}/gu) ?? [];
  if (harf.filter((c) => c === c.toLocaleUpperCase('tr-TR')).length < harf.length * 0.7) return baslik;
  let ilk = true;
  return baslik.replace(/(\p{L}+)((?:['’]\p{L}+)?)/gu, (_, govde, ek) => {
    const k = kucuk(govde);
    const sonuc = KISALTMA.has(govde) ? govde : BAGLAC.has(k) && !ilk ? k : k[0].toLocaleUpperCase('tr-TR') + k.slice(1);
    ilk = false;
    return sonuc + kucuk(ek);
  });
}
