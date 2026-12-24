// Haber listesinden ve rehberden sitenin bütün sayfalarını üretir.
import { FOTOLAR, MANZARA, albumler, fotoSec, kucukFoto } from './fotolar.mjs';
import { LOGO, IKON, kapak, konusu, havaSimge, havaAdi } from './cizim.mjs';
import { REHBER, REHBER_TARIHI, ILCE_TANIMI } from './rehber.mjs';

const DILIM = 'Europe/Istanbul';
const bicim = (secenek) => new Intl.DateTimeFormat('tr-TR', { timeZone: DILIM, ...secenek });
const saatYaz = bicim({ hour: '2-digit', minute: '2-digit' });
const gunYaz = bicim({ day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
const kisaGun = bicim({ day: 'numeric', month: 'long' });
const haftaGunu = bicim({ weekday: 'short' });
const uzunGun = bicim({ weekday: 'long', day: 'numeric', month: 'long' });
const ondalik = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const paraYaz = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const KACIS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const e = (s) => String(s).replace(/[&<>"']/g, (c) => KACIS[c]);

const GUNLUK = 'Günlük bilgiler';
const KATEGORILER = { 'Gündem': 'gundem', 'Asayiş': 'asayis', 'Şehir': 'sehir', 'Bursaspor': 'bursaspor', 'Spor': 'spor', 'Ekonomi': 'ekonomi', 'Yaşam': 'yasam', [GUNLUK]: 'gunluk-bilgiler' };
// [sayfa başlığı, tanıtım]
const KATEGORI_BILGI = {
  'Gündem': ['Bursa Gündem Haberleri', "Bursa'da bugün konuşulanlar: şehrin gündemindeki son gelişmeler, açıklamalar ve etkinlikler."],
  'Asayiş': ['Bursa Asayiş Haberleri', "Bursa'dan kaza, yangın, operasyon ve polis haberleri. İlçelerdeki son olaylar burada toplanır."],
  'Şehir': ['Bursa Şehir ve Belediye Haberleri', "Belediyeler, ulaşım, yol çalışmaları ve altyapı: Bursa'da günlük hayatı etkileyen şehir haberleri."],
  'Bursaspor': ['Bursaspor Haberleri', "Bursaspor'dan son haberler: maçlar, transferler, kulüp açıklamaları ve yeşil-beyazlı takımın gündemi."],
  'Spor': ['Bursa Spor Haberleri', "Bursa'nın kulüplerinden ve sporcularından haberler: basketbol, voleybol, amatör futbol ve diğer branşlar."],
  'Ekonomi': ['Bursa Ekonomi Haberleri', "Bursa'da sanayi, ihracat, yatırım ve iş dünyası: şehrin ekonomisine dair son haberler."],
  'Yaşam': ['Bursa Yaşam ve Kültür Haberleri', "Bursa'da kültür, sanat, eğitim ve sağlık haberleri ile şehir yaşamından gelişmeler."],
  [GUNLUK]: ['Bursa Elektrik ve Su Kesintisi, Günlük Bilgiler', "Bursa'da elektrik ve su kesintileri, akaryakıt fiyatları ve her gün yenilenen pratik bilgilere dair haberler."],
};
const ILCELER = { 'Osmangazi': 'osmangazi', 'Nilüfer': 'nilufer', 'Yıldırım': 'yildirim', 'İnegöl': 'inegol', 'Gemlik': 'gemlik', 'Mudanya': 'mudanya', 'Gürsu': 'gursu', 'Kestel': 'kestel', 'Mustafakemalpaşa': 'mustafakemalpasa', 'Karacabey': 'karacabey', 'Orhangazi': 'orhangazi', 'İznik': 'iznik', 'Yenişehir': 'yenisehir', 'Orhaneli': 'orhaneli', 'Keles': 'keles', 'Büyükorhan': 'buyukorhan', 'Harmancık': 'harmancik' };
const KURUMSAL = { 'Künye': 'kunye', 'Gizlilik': 'gizlilik', 'Fotoğraflar': 'fotograflar' };

const tarih = (z) => `${kisaGun.format(z)} ${saatYaz.format(z)}`;
const zaman = (z) => `<time datetime="${new Date(z).toISOString()}">${tarih(z)}</time>`;
const dis = (href, icerik, sinif = '') => `<a href="${e(href)}"${sinif && ` class="${sinif}"`} target="_blank" rel="noopener">${icerik}</a>`;
const ogle = (gun) => new Date(`${gun}T12:00:00+03:00`);

const fotoBul = (alt) => {
  const f = FOTOLAR.find((x) => x.alt === alt);
  if (!f) throw new Error(`Fotoğraf yok: ${alt}`);
  return f;
};
// Tarayıcı ekrana uygun boyu indirir; ilk görünen fotoğraf öncelikli, kalanlar sırası gelince yüklenir.
const img = (f, { buyuk = false, ilk = false, alt = '' } = {}) =>
  `<img src="${e(buyuk ? f.url : kucukFoto(f))}"${buyuk ? ` srcset="${e(kucukFoto(f))} 500w, ${e(f.url)} 960w" sizes="(max-width:820px) 100vw, 820px"` : ''} width="960" height="600"${ilk ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'} alt="${e(alt)}">`;
// Manşet başlığı iki renkli yazılır: iki nokta varsa oradan, yoksa son üçte birinden bölünür.
function ikiRenk(baslik) {
  const s = baslik.split(' ');
  const iki = s.findIndex((x) => x.endsWith(':')) + 1;
  const n = iki && iki < s.length ? iki : Math.ceil(s.length * 0.62);
  return `<span>${e(s.slice(0, n).join(' '))}</span>${n < s.length ? ` <span class="vur">${e(s.slice(n).join(' '))}</span>` : ''}`;
}
const fotoNotu = (f) => `${dis(f.sayfa, e(f.yazar))}, ${f.lisansUrl ? dis(f.lisansUrl, e(f.lisans)) : e(f.lisans)}, kırpılmıştır`;

export function siteUret({ ayarlar, gruplar, mansetler, ayniOlay, bilgi, simdi }) {
  const adres = ayarlar.siteAdresi.replace(/\/+$/, '');
  const sayfalar = new Map();
  const haritada = []; // sitemap.xml: arama motorlarına açık sayfalar
  const haberler = gruplar.filter((h) => h.kategori !== GUNLUK);
  const sonHaber = gruplar[0]?.zaman ?? simdi;
  // Aynı adla iki kez yüklenen video bir kez, kısa videolar üç hafta gösterilir.
  const videolar = (bilgi.video ?? []).filter((v, i, l) => l.findIndex((x) => x.baslik === v.baslik) === i && !(v.kisa && simdi - v.zaman > 21 * 24 * 3600_000));
  const albumListesi = albumler();
  const tamAdres = (yol) => `${adres}/${yol === 'index.html' ? '' : yol}`;

  const ilceSayisi = new Map();
  for (const h of haberler) for (const i of h.ilceler) ilceSayisi.set(i, (ilceSayisi.get(i) ?? 0) + 1);

  // ---------- Parçalar ----------

  // Her sayfada bir fotoğraf en çok bir kez kullanılır; uygun fotoğraf kalmazsa kart yazılı olur.
  function kartci(kok) {
    const kullanilan = new Set();
    const kacinci = {};
    const resim = (h, secenek) => {
      const f = fotoSec(h, kullanilan);
      const konu = konusu(h);
      return f ? img(f, secenek) : kapak(h, (kacinci[konu] = (kacinci[konu] ?? -1) + 1));
    };
    const haberLinki = (h) => `${kok}haber/${h.slug}.html`;
    return {
      kullanilan,
      resim,
      haberLinki,
      kart(h, { ozet = false, buyuk = false, ilk = false } = {}) {
        const gorsel = resim(h, { buyuk, ilk });
        return `<a class="kart" href="${haberLinki(h)}"><div class="resim">${gorsel}</div><div><span class="etiket">${e(h.kategori)}</span><h3>${e(h.baslik)}</h3>${ozet && h.ozet ? `<p>${e(h.ozet)}</p>` : ''}${zaman(h.zaman)}</div></a>`;
      },
      // Küçük resimli dikey liste; sirali ise resmin köşesinde sıra numarası görünür.
      minik: (l, { sirali = false, etiket = false } = {}) => `<ol class="minik${sirali ? ' sirali' : ''}">${l.map((h) => `<li><a href="${haberLinki(h)}"><div class="resim">${resim(h)}</div><div>${etiket ? `<span class="etiket">${e(h.kategori)}</span>` : ''}<h3>${e(h.baslik)}</h3>${zaman(h.zaman)}</div></a></li>`).join('')}</ol>`,
      liste: (l) => `<ul class="liste">${l.map((h) => `<li><a href="${haberLinki(h)}">${e(h.baslik)}</a>${zaman(h.zaman)}</li>`).join('')}</ul>`,
      dizi: (l) => `<ul class="dizi">${l.map((h) => `<li><a href="${haberLinki(h)}">${zaman(h.zaman)}<div><h3>${e(h.baslik)}</h3>${h.ozet ? `<p>${e(h.ozet)}</p>` : ''}</div></a></li>`).join('')}</ul>`,
    };
  }

  const bant = (ic, sinif = '') => `<div class="bant ${sinif}"><div class="ic">${ic}</div></div>`;
  const bolumBasi = (ad, link = '', etiket = 'h2', yazi = 'Tümünü gör') => `<div class="bas"><${etiket}>${e(ad)}</${etiket}>${link && `<a href="${link}">${yazi}</a>`}</div>`;
  const kirintiYaz = (kok, adimlar) => `<nav class="yol" aria-label="Sayfa yolu"><a href="${kok}index.html">Ana sayfa</a>${adimlar.map(([ad, yol]) => ` › ${yol ? `<a href="${kok}${yol}">${e(ad)}</a>` : `<span aria-current="page">${e(ad)}</span>`}`).join('')}</nav>`;

  const degisimYaz = (x) => (x === undefined || Math.abs(x) < 0.005 ? '' : ` <small class="${x < 0 ? 'eksi' : 'arti'}">${x < 0 ? '▼' : '▲'} %${paraYaz.format(Math.abs(x))}</small>`);
  function serit(kok) {
    const { hava, ilceHava, doviz } = bilgi;
    const yaz = (h) => `${h.simdi}° ${havaAdi(h.kod)}`;
    return `<div class="serit bant"${doviz ? ` title="Döviz: ${e(doviz.tarih)} tarihli Merkez Bankası satış kuru ve önceki iş gününe göre değişim"` : ''}><div class="ic"><span>${e(gunYaz.format(simdi))}</span>
${hava ? `<span class="sehirhava">${ilceHava ? `<label class="gizli" for="sehir">Hava durumu gösterilecek ilçe</label><select id="sehir"><option value="${e(yaz(hava))}">Bursa</option>${Object.keys(ILCELER).filter((ad) => ilceHava[ad]).map((ad) => `<option value="${e(yaz(ilceHava[ad]))}">${e(ad)}</option>`).join('')}</select>` : 'Bursa '}<a href="${kok}hava-durumu.html">${e(yaz(hava))}</a></span>` : ''}
${doviz ? [['Dolar', 'dolar'], ['Euro', 'euro'], ['Sterlin', 'sterlin']].map(([ad, d]) => `<span>${ad} <b>${paraYaz.format(doviz[d])}</b>${degisimYaz(doviz.degisim?.[d])}</span>`).join('') : ''}</div></div>`;
  }

  const vakitListesi = () => `<dl class="satirlar">${bilgi.namaz.vakitler.map(([ad, s]) => `<dt>${e(ad)}</dt><dd>${e(s)}</dd>`).join('')}</dl>`;

  // Haber sayfalarının yan sütunu: numaralı öne çıkanlar ve son haberler.
  function sonHaberler(kok, k, haric) {
    const one = mansetler.filter((h) => h !== haric).slice(0, 6);
    const l = haberler.filter((h) => h !== haric && !one.includes(h)).slice(0, 7);
    return `${one.length ? `<section class="kutu koyu"><h2>Öne çıkanlar</h2>${k.minik(one, { sirali: true })}</section>` : ''}
${l.length ? `<section class="kutu"><h2><a href="${kok}son-dakika.html">Son haberler</a></h2>${k.minik(l, { etiket: true })}<a class="hepsi" href="${kok}son-dakika.html">Tüm son haberler</a></section>` : ''}
<a class="kutu eczane" href="${kok}nobetci-eczaneler.html"><b aria-hidden="true">E</b><span><strong>Nöbetçi eczaneler</strong>İlçe ilçe adres ve telefon</span></a>`;
  }

  // ---------- Nöbetçi eczane, lig, deprem, video, galeri ----------

  const BEO = 'https://www.beo.org.tr/nobetci-eczaneler';
  const eczaneler = [...(bilgi.eczane ?? [])].sort((a, b) => a.bas - b.bas || a.ad.localeCompare(b.ad, 'tr'));
  const eczaneOge = (x, gizli = false) => `<li data-ilce="${e(x.ilce)}" data-bas="${x.bas}" data-bit="${x.bit}"${gizli ? ' hidden' : ''}><h3>${e(x.ad)}${x.semt ? ` <small>${e(x.semt)}</small>` : ''}</h3><p>${e(x.adres)}</p><p class="nobet">Nöbet: ${tarih(x.bas)} – ${tarih(x.bit)}</p><div class="dugmeler">${x.tel ? `<a class="dugme" href="tel:${e(x.tel.replaceAll(' ', ''))}">${IKON.telefon}${e(x.tel)}</a>` : ''}${x.konum ? dis(`https://www.google.com/maps/dir/?api=1&destination=${x.konum}`, 'Yol tarifi', 'dugme bos') : ''}</div></li>`;
  // Veri kaynakları kutularda değil, yalnızca künyede yazılır.

  function eczaneKutusu(kok) {
    if (!eczaneler.length) return `<a class="kutu eczane" href="${kok}nobetci-eczaneler.html"><b aria-hidden="true">E</b><span><strong>Nöbetçi eczaneler</strong>Güncel listeye git</span></a>`;
    const adlar = Object.keys(ILCELER).filter((i) => eczaneler.some((x) => x.ilce === i));
    return `<section class="kutu eczkutu"><div class="eczbas"><b aria-hidden="true">E</b><h2><a href="${kok}nobetci-eczaneler.html">Nöbetçi eczaneler</a></h2><label class="gizli" for="eczilce">İlçe seç</label><select id="eczilce">${adlar.map((i) => `<option>${e(i)}</option>`).join('')}</select></div>
<ul class="eczliste">${eczaneler.map((x) => eczaneOge(x, x.ilce !== adlar[0])).join('')}</ul><p class="eczbos" hidden>Yeni liste birazdan yenilenecek. ${dis(BEO, 'Eczacı Odası listesine bak')}</p><a class="eczson" href="${kok}nobetci-eczaneler.html">Tüm nöbetçi eczaneler</a></section>`;
  }


  function ligKutusu() {
    const { lig } = bilgi;
    if (!lig?.tablo.length) return '';
    return `<section class="kutu lig"><h2>${e(lig.lig)} puan durumu</h2><table><thead><tr><th scope="col">#</th><th scope="col">Takım</th><th scope="col"><abbr title="Oynanan maç">O</abbr></th><th scope="col"><abbr title="Averaj">Av</abbr></th><th scope="col"><abbr title="Puan">P</abbr></th></tr></thead><tbody>${lig.tablo.map((t) => `<tr${t.takim === 'Bursaspor' ? ' class="bizim"' : ''}><td>${t.sira}</td><td>${e(t.takim)}</td><td>${t.mac}</td><td>${t.averaj}</td><td><b>${t.puan}</b></td></tr>`).join('')}</tbody></table></section>`;
  }
  function fiksturKutusu() {
    const { lig } = bilgi;
    const mac = (m) => (m.skor ? `${m.skor[0]} - ${m.skor[1]}` : lig.saatBelli ? saatYaz.format(m.zaman) : '');
    const satir = (m) => `<li${[m.ev, m.dep].includes('Bursaspor') ? ' class="bizim"' : ''}><span>${e(m.ev)} - ${e(m.dep)}</span>${mac(m) && `<b>${mac(m)}</b>`}</li>`;
    if (!lig || (!lig.maclar.length && !lig.onceki)) return '';
    const gunler = Map.groupBy([...lig.maclar].sort((a, b) => a.zaman - b.zaman), (m) => (lig.saatBelli ? uzunGun.format(m.zaman) : `${kisaGun.format(m.zaman)} haftası`));
    return `<section class="kutu fikstur"><h2>${e(lig.lig)} fikstürü</h2>${lig.onceki?.skor ? `<h3>Bursaspor'un son maçı</h3><ul>${satir(lig.onceki)}</ul>` : ''}${[...gunler].map(([gun, l]) => `<h3>${lig.hafta}. hafta, ${e(gun)}</h3><ul>${l.sort((a, b) => [b.ev, b.dep].includes('Bursaspor') - [a.ev, a.dep].includes('Bursaspor')).map(satir).join('')}</ul>`).join('')}</section>`;
  }

  const depremListesi = (l) => `<ul class="depremler">${l.map((x) => `<li${x.buyukluk >= 3 ? ' class="buyuk"' : ''}><b>${ondalik.format(x.buyukluk)}</b><div><h3>${e(x.yer)}${x.il !== 'Bursa' && x.il ? ` (${e(x.il)})` : ''}</h3><p>${zaman(x.zaman)} · ${ondalik.format(x.derinlik)} km derinlik</p></div></li>`).join('')}</ul>`;
  const depremKutusu = (kok) => (bilgi.deprem?.length ? `<section class="deprem"><h2>${IKON.deprem}<a href="${kok}depremler.html">Bursa ve çevresinde son depremler</a></h2>${depremListesi(bilgi.deprem.slice(0, 8))}</section>` : '');

  // Video bağlantısı YouTube'a gider; JavaScript açıksa sayfadan çıkmadan oynar (site.js).
  const videoKarti = (v, sinif = '') => `<a class="video ${sinif}" href="https://www.youtube.com/${v.kisa ? 'shorts/' : 'watch?v='}${v.id}" data-video="${v.id}"${v.kisa ? ' data-dik' : ''} target="_blank" rel="noopener"><div class="resim"><img src="https://i.ytimg.com/vi/${v.id}/${v.kisa ? 'oar2' : 'hqdefault'}.jpg" width="${v.kisa ? 360 : 480}" height="${v.kisa ? 640 : 360}" loading="lazy" decoding="async" alt="">${IKON.oynat}</div><div><h3>${e(v.baslik)}</h3><small>${e(v.kanal)} · ${zaman(v.zaman)}</small></div></a>`;

  const fotoOge = (f, icerik) => `<a href="${e(f.url)}" data-foto="${e(`${f.alt}. Fotoğraf: ${f.yazar}, ${f.lisans}`)}">${icerik}</a>`;

  // Günlük bilgi haberlerinden aranan konudaki en yenisine, yoksa bölümün sayfasına gider.
  function gunlukLink(kok, desen) {
    const h = gruplar.find((x) => x.kategori === GUNLUK && simdi - x.zaman < 30 * 3600_000 && desen.test(x.baslik.toLocaleLowerCase('tr-TR')));
    return kok + (h ? `haber/${h.slug}.html` : 'kategori/gunluk-bilgiler.html');
  }

  function gunlukKutular(kok, k) {
    const { hava, namaz } = bilgi;
    const gunluk = gruplar.filter((h) => h.kategori === GUNLUK && !/nöbetçi eczane/.test(h.baslik.toLocaleLowerCase('tr-TR')) && simdi - h.zaman < 30 * 3600_000).slice(0, 4);
    return `${hava ? `<section class="kutu"><h2><a href="${kok}hava-durumu.html">Bursa'da hava</a></h2><div class="derece">${havaSimge(hava.kod)}<b>${hava.simdi}°</b><span>${e(havaAdi(hava.kod))}</span></div>
<div class="gunler">${hava.gunler.map((g) => `<div><b>${e(haftaGunu.format(ogle(g.gun)))}</b>${havaSimge(g.kod)}<b>${g.enYuksek}°</b><span class="soluk">${g.enDusuk}°</span></div>`).join('')}</div></section>` : ''}
${gunluk.length ? `<section class="kutu"><h2><a href="${kok}kategori/gunluk-bilgiler.html">${GUNLUK}</a></h2>${k.liste(gunluk)}</section>` : ''}
${namaz ? `<section class="kutu"><h2><a href="${kok}namaz-vakitleri.html">Namaz vakitleri</a></h2>${vakitListesi()}</section>` : ''}`;
  }
  const kutular = (kok, k) => eczaneKutusu(kok) + gunlukKutular(kok, k);

  const rehberKarti = (kok, r, secenek) => `<a class="kapak" href="${kok}rehber/${r.slug}.html">${img(fotoBul(r.foto), secenek)}<div><h3>${e(r.ad)}</h3><p>${e(r.kisa)}</p></div></a>`;
  const rehberKartlari = (kok, liste) => `<div class="kapaklar">${liste.map((r, i) => rehberKarti(kok, r, { buyuk: !i })).join('')}</div>`;

  function ilceKutulari(kok, adlar) {
    const kullanilan = new Set();
    return `<div class="ilceler">${adlar.map((i) => {
      const f = fotoSec({ slug: ILCELER[i], ilceler: [i], kategori: '', baslik: '' }, kullanilan);
      return `<a href="${kok}ilce/${ILCELER[i]}.html">${f ? img(f) : kapak({ baslik: 'tarım', kategori: '' })}<span>${e(i)}<small>${ilceSayisi.has(i) ? `${ilceSayisi.get(i)} haber` : 'Yeni haber yok'}</small></span></a>`;
    }).join('')}</div>`;
  }

  // ---------- Sayfa iskeleti ----------

  // İçinde haber olmayan kategori menüde görünmez.
  const doluKategori = Object.entries(KATEGORILER).filter(([ad]) => haberler.some((h) => h.kategori === ad));
  const [ilkSoz, ...kalanSoz] = ayarlar.siteAdi.split(' ');
  const logo = (kok) => `<a class="logo" href="${kok}index.html">${LOGO}<span><b>${e(ilkSoz)}</b> ${e(kalanSoz.join(' '))}</span></a>`;
  const PRATIK = { 'Nöbetçi eczaneler': 'nobetci-eczaneler.html', 'Hava durumu': 'hava-durumu.html', 'Namaz vakitleri': 'namaz-vakitleri.html', 'Kesintiler ve günlük bilgiler': 'kategori/gunluk-bilgiler.html', 'Son depremler': 'depremler.html' };
  const MEDYA = { 'Foto galeri': 'galeri.html', 'Video': 'video.html' };
  const yayinci = { '@type': 'Organization', name: ayarlar.siteAdi, url: `${adres}/`, logo: `${adres}/gorsel/ikon-512.png` };

  // baslik: sekmede ve Google'da görünen başlık. kirinti: ana sayfadan buraya kadar olan adımlar.
  function sayfa(yol, { baslik, aciklama = ayarlar.aciklama, govde, secili = '', foto = null, kok = yol.includes('/') ? '../' : '', kanonik = yol, gizle = false, tamEn = false, ust = '', tur = 'website', kirinti = [], yapi = [], degisim = sonHaber }) {
    const url = adres && tamAdres(kanonik);
    const link = (ad, dosya, icerik = e(ad)) => `<li><a href="${kok}${dosya}"${secili === ad || (ad === 'Rehber' && yol.startsWith('rehber/')) ? ' aria-current="page"' : ''}>${icerik}</a></li>`;
    const kategoriler = doluKategori.map(([ad, d]) => link(ad, `kategori/${d}.html`)).join('');
    const rehberler = REHBER.map((r) => link(r.ad, `rehber/${r.slug}.html`)).join('');
    const pratik = Object.entries(PRATIK).map(([ad, d]) => link(ad, d)).join('');
    const medya = Object.entries(MEDYA).map(([ad, d]) => link(ad, d)).join('');
    const veri = url ? [...yapi, ...(kirinti.length ? [{ '@type': 'BreadcrumbList', itemListElement: [['Ana sayfa', 'index.html'], ...kirinti].map(([name, y], i) => ({ '@type': 'ListItem', position: i + 1, name, item: tamAdres(y ?? kanonik) })) }] : [])] : [];
    if (!gizle && kanonik === yol) haritada.push([yol, degisim]);
    sayfalar.set(yol, `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(`${baslik} | ${ayarlar.siteAdi}`)}</title>
<meta name="description" content="${e(aciklama)}">
<meta name="robots" content="${gizle ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
${ayarlar.googleDogrulama ? `<meta name="google-site-verification" content="${e(ayarlar.googleDogrulama)}">` : ''}
${url ? `<link rel="canonical" href="${e(url)}"><meta property="og:url" content="${e(url)}"><link rel="alternate" type="application/rss+xml" title="${e(ayarlar.siteAdi)}" href="${kok}rss.xml">
<meta property="og:image" content="${e(foto?.url ?? `${adres}/gorsel/paylasim.png`)}"><meta property="og:image:alt" content="${e(foto?.alt ?? ayarlar.siteAdi)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<meta property="og:type" content="${tur}"><meta property="og:site_name" content="${e(ayarlar.siteAdi)}"><meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${e(baslik)}"><meta property="og:description" content="${e(aciklama)}">
<meta name="theme-color" content="#0f5a4b">
<link rel="icon" href="${kok}logo.svg" type="image/svg+xml"><link rel="icon" href="${kok}gorsel/ikon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="${kok}gorsel/ikon-180.png"><link rel="manifest" href="${kok}site.webmanifest">
<link rel="preconnect" href="${new URL(FOTOLAR[0].url).origin}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..100,400..800&display=swap">
<link rel="stylesheet" href="${kok}stil.css">
${veri.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': veri }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body id="ust">
<a class="atla" href="#icerik">İçeriğe geç</a>
<header>${serit(kok)}</header>
<div class="tepe bant"><div class="ic">${logo(kok)}
<div class="sag"><div class="satir"><ul class="kisayol">${[['Foto galeri', 'galeri.html', IKON.foto], ['Video', 'video.html', IKON.video], ['Nöbetçi eczaneler', 'nobetci-eczaneler.html', IKON.eczane], ['Rehber', 'rehber/index.html', IKON.rehber], ['İlçeler', 'ilceler.html', IKON.harita]].map(([ad, d, simge]) => link(ad, d, simge + e(ad))).join('')}</ul>
<a class="ara-kisa" href="${kok}arama.html" aria-label="Sitede ara">${IKON.ara}</a>
<details class="menu"><summary>${IKON.menu}<span>Menü</span></summary><div class="panel bant"><div class="ic">
<div><h2>Haberler</h2><ul>${link('Ana sayfa', 'index.html')}${link('Son dakika', 'son-dakika.html')}${kategoriler}${medya}</ul></div>
<div class="genis"><h2>İlçeler</h2><ul>${Object.entries(ILCELER).map(([ad, d]) => link(ad, `ilce/${d}.html`)).join('')}</ul></div>
<div><h2>Bursa rehberi</h2><ul>${rehberler}</ul></div>
<div><h2>Pratik bilgiler</h2><ul>${pratik}${link('Haber ara', 'arama.html')}</ul></div>
</div></div></details></div>
<nav class="serbest" aria-label="Haber bölümleri"><ul>${link('Ana sayfa', 'index.html')}${kategoriler}</ul></nav>
<div class="akis"><a class="rozet" href="${kok}son-dakika.html">${IKON.simsek}Son dakika</a><div class="pencere"><ul>${haberler.slice(0, 8).map((h) => `<li><a href="${kok}haber/${h.slug}.html"><b>${saatYaz.format(h.zaman)}</b>${e(h.baslik)}</a></li>`).join('')}</ul></div></div>
</div></div></div>
<main id="icerik">${ust ? bant(`${kirinti.length ? kirintiYaz(kok, kirinti) : ''}<h1>${e(ust)}</h1>`, 'ustbant') : ''}${tamEn ? govde : bant((!ust && kirinti.length ? kirintiYaz(kok, kirinti) : '') + govde)}</main>
${MANZARA}
<a class="yukari" href="#ust" aria-label="Sayfanın başına dön">${IKON.yukari}</a>
<footer class="bant"><div class="ic">
<div class="sutun"><div>${logo(kok)}<p>${e(ayarlar.aciklama)}</p><a class="basa" href="#ust">${IKON.yukari}Başa dön</a></div>
<div><h2>Haberler</h2><ul>${link('Son dakika', 'son-dakika.html')}${kategoriler}</ul></div>
<div><h2>Bursa rehberi</h2><ul>${rehberler}${link('İlçeler', 'ilceler.html')}</ul></div>
<div><h2>Pratik bilgiler</h2><ul>${pratik}</ul></div>
<div><h2>Site</h2><ul>${medya}${Object.entries(KURUMSAL).map(([ad, d]) => link(ad, `${d}.html`)).join('')}${adres ? link('RSS', 'rss.xml') : ''}</ul></div></div>
<p class="not">Haberler ${ayarlar.kaynaklar.map((x) => dis(`https://www.${x.site}`, e(x.ad))).join(', ')} gazetelerinden otomatik derlenir; başlık ve kısa özet gösterilir, haberin tamamı ve hakları kaynağına aittir. Fotoğraflar arşiv görüntüsüdür, haberdeki olayı göstermez. Son güncelleme: ${tarih(simdi)}</p>
</div></footer>
<script src="${kok}site.js" defer></script>
</body>
</html>
`);
  }

  // ---------- Ana sayfa ----------

  function hizliErisim() {
    const { hava } = bilgi;
    return `<nav class="hizli" aria-label="Hızlı erişim">${[
      ['hava-durumu.html', IKON.hava, 'Hava durumu', hava ? `${hava.simdi}° ${havaAdi(hava.kod)}` : '5 günlük tahmin'],
      ['nobetci-eczaneler.html', IKON.eczane, 'Nöbetçi eczane', eczaneler.length ? `${eczaneler.length} eczanenin listesi` : 'Bugünün listesi'],
      [gunlukLink('', /kesinti|kesil/), IKON.elektrik, 'Kesintiler', 'Elektrik ve su'],
      ['namaz-vakitleri.html', IKON.namaz, 'Namaz vakitleri', 'Bursa için bugün'],
      ['ilceler.html', IKON.harita, 'İlçeler', `${Object.keys(ILCELER).length} ilçenin haberi`],
      ['depremler.html', IKON.deprem, 'Son depremler', 'Son iki hafta'],
    ].map(([href, simge, ad, alt]) => `<a href="${href}">${simge}<span><b>${e(ad)}</b><small>${e(alt)}</small></span></a>`).join('')}</nav>`;
  }

  // Numaralı manşet ve yanındaki iki haber.
  function mansetYaz(k, kaydirilan, yan) {
    if (!kaydirilan.length) return '';
    const slaytlar = kaydirilan.map((h, i) => {
      const gorsel = k.resim(h, { buyuk: true, ilk: !i });
      return `<a href="${k.haberLinki(h)}" class="${i ? '' : 'acik'}${h.kategori === 'Asayiş' ? ' kirmizi' : ''}">${gorsel}${gorsel.startsWith('<img') ? '<small>Arşiv</small>' : ''}<div><span class="etiket">${e(h.kategori)}</span><h2>${ikiRenk(h.baslik)}</h2></div></a>`;
    }).join('');
    return `<section class="manset" aria-label="Manşet"><div class="kaydir"><div class="sahne">${slaytlar}</div>
<div class="no">${kaydirilan.map((h, i) => `<button type="button" data-n="${i}" aria-pressed="${!i}" aria-label="${i + 1}. manşet: ${e(h.baslik)}">${i + 1}</button>`).join('')}<button type="button" id="dur">Durdur</button></div></div>
${yan.length ? `<div class="yan">${yan.map((h) => k.kart(h)).join('')}</div>` : ''}</section>`;
  }

  function videoBolumu() {
    const [ilk, ...diger] = videolar.filter((v) => !v.kisa);
    if (diger.length < 3) return '';
    return `<section class="bolum youtube">${bolumBasi('YouTube', 'video.html', 'h2', 'Tüm videolar')}<div class="videokutu">${videoKarti(ilk, 'buyuk')}<div class="videoliste">${diger.slice(0, 8).map((v) => videoKarti(v)).join('')}</div></div></section>`;
  }
  function kisaVideolar() {
    const l = videolar.filter((v) => v.kisa).slice(0, 6);
    return l.length < 4 ? '' : `<section class="bolum mor">${bolumBasi('Kısa videolar', 'video.html#kisa')}<div class="dikler">${l.map((v) => videoKarti(v)).join('')}</div></section>`;
  }

  function galeriBolumu() {
    const [ilk, ...diger] = albumListesi;
    const album = (a, buyuk) => `<a class="album" href="galeri.html#${a.id}"><div class="resim">${img(a.fotolar[0], { buyuk })}${IKON.foto}</div><div><h3>${e(a.ad)}</h3><small>${a.fotolar.length} fotoğraf</small></div></a>`;
    return `<section class="bolum">${bolumBasi('Foto galeri', 'galeri.html')}<div class="galerikutu">${album(ilk, true)}<div>${diger.slice(0, 3).map((a) => album(a, false)).join('')}</div></div></section>`;
  }

  const rehberSeridi = () => `<section class="rehberserit"><h2><a href="rehber/index.html">Bursa rehberi</a></h2><ul>${REHBER.slice(0, 5).map((r) => `<li><a href="rehber/${r.slug}.html"><div>${img(fotoBul(r.foto))}</div><span><b>${e(r.ad)}</b><small>${e(r.kisa)}</small></span></a></li>`).join('')}</ul></section>`;

  // Kategori sekmeleri: JavaScript kapalıysa sekme, kategori sayfasına gider.
  function sekmeler(uygun) {
    const k = kartci('');
    const l = doluKategori.map(([ad, d]) => [ad, d, uygun.filter((h) => h.kategori === ad).slice(0, 5)]).filter(([, , x]) => x.length > 2);
    return l.length < 2 ? '' : `<section class="bolum sekmeler" aria-label="Kategorilere göre haberler"><div class="sekmebas">${l.map(([ad, d], i) => `<a href="kategori/${d}.html" data-sekme="${i}"${i ? '' : ' class="acik"'}>${e(ad)}</a>`).join('')}</div>${l.map(([, , x], i) => `<div class="gunun" data-panel="${i}"${i ? ' hidden' : ''}>${x.map((h, n) => k.kart(h, { ozet: !n, buyuk: !n })).join('')}</div>`).join('')}</section>`;
  }

  function tanitimYazisi() {
    const r = (ad, yazi) => `<a href="rehber/${REHBER.find((x) => x.ad === ad).slug}.html">${yazi}</a>`;
    return `<section class="bolum tanitim">${bolumBasi(ayarlar.siteAdi)}
<h3>Bursa haberleri tek sayfada</h3><p>${e(ayarlar.siteAdi)}, şehrin yerel gazetelerinde çıkan haberleri gün boyunca toplar ve konularına göre ayırır. <a href="son-dakika.html">Bursa son dakika</a> sayfasında haberleri en yeniden eskiye okuyabilir, <a href="kategori/asayis.html">asayiş</a>, <a href="kategori/ekonomi.html">ekonomi</a> ya da <a href="kategori/bursaspor.html">Bursaspor</a> gibi yalnızca ilgilendiğin bölüme bakabilirsin. Her haberin altında onu yazan gazetenin bağlantısı bulunur.</p>
<h3>17 ilçeden haberler</h3><p>Osmangazi, Nilüfer ve Yıldırım'ın oluşturduğu kent merkezinden İnegöl, Gemlik, Mudanya ve İznik'e kadar <a href="ilceler.html">her ilçenin ayrı sayfası</a> var. Bu sayfalarda ilçenin son haberlerini, kısa tanıtımını ve nöbetçi eczanelerini bulursun.</p>
<h3>Günlük hayat için bilgiler</h3><p><a href="nobetci-eczaneler.html">Bursa nöbetçi eczaneler</a> listesi ilçelere göre adres, telefon ve yol tarifiyle gösterilir. <a href="hava-durumu.html">Hava durumu</a>, <a href="namaz-vakitleri.html">namaz vakitleri</a> ve <a href="depremler.html">son depremler</a> de kendiliğinden yenilenir.</p>
<h3>Bursa'yı tanı</h3><p>Osmanlı'nın ilk başkentlerinden olan şehrin hanları ve Cumalıkızık köyü UNESCO Dünya Mirası listesinde. ${r('Gezilecek yerler', 'Gezilecek yerler')}, ${r('Bursa tarihi', 'şehrin tarihi')}, ${r('Uludağ', 'Uludağ')} ve ${r('Ne yenir?', 'yöresel lezzetler')} için hazırlanan rehber yazılarına göz atabilir, <a href="galeri.html">foto galeride</a> şehri gezebilirsin.</p></section>`;
  }

  function anaSayfa() {
    const k = kartci('');
    // İkinci ve üçüncü haber yanda durur, kalanlar numaralı manşette döner.
    const yan = mansetler.length > 4 ? mansetler.slice(1, 3) : [];
    const kaydirilan = mansetler.filter((h) => !yan.includes(h)).slice(0, 12);
    const gosterilen = new Set(mansetler);
    const siradaki = (liste, adet) => {
      const secilen = [];
      for (const h of liste) {
        if (secilen.length === adet) break;
        if (gosterilen.has(h) || [...gosterilen].some((x) => ayniOlay(x, h))) continue;
        gosterilen.add(h);
        secilen.push(h);
      }
      return secilen;
    };
    const uygun = haberler.filter((h) => konusu(h) !== 'vefat');
    const bugunMu = (z) => gunYaz.format(z) === gunYaz.format(simdi);

    // Manşette olmayan haberlerden birden çok gazetenin yazdığı.
    const [cokYazilan] = siradaki(uygun.filter((h) => h.kaynaklar.length > 1 && simdi - h.zaman < 24 * 3600_000).sort((a, b) => b.kaynaklar.length - a.kaynaklar.length || b.zaman - a.zaman), 1);
    const uclu = siradaki(uygun, 3);
    const sutunlar = ['Şehir', 'Asayiş', 'Gündem'].map((ad) => [ad, siradaki(uygun.filter((h) => h.kategori === ad), 4)]).filter(([, l]) => l.length > 1);
    // Kutular yan yana aynı boyda dursun diye dört haberi olmayan bölüm gösterilmez.
    const bolumler = [['Yaşam'], ['Ekonomi'], ['Bursaspor', 'Spor'], ['Şehir'], ['Asayiş'], ['Gündem']].map((adlar) => {
      const l = siradaki(adlar.flatMap((ad) => uygun.filter((h) => h.kategori === ad)), 4);
      if (l.length < 4) l.splice(0).forEach((h) => gosterilen.delete(h));
      return [adlar, l];
    }).filter(([, l]) => l.length).slice(0, 4);
    if (bolumler.length % 2) bolumler.pop()[1].forEach((h) => gosterilen.delete(h));
    const gunun = siradaki(uygun, 5);
    // Sağ sütunla aynı boyda dursun diye hep altı kart; yeni haber yetmezse aşağıda kalmış olanlar tamamlar.
    const ilceden = siradaki(uygun.filter((h) => h.ilceler.length), 6);
    ilceden.push(...uygun.filter((h) => h.ilceler.length && ![...mansetler, ...uclu, ...ilceden].includes(h)).slice(0, 6 - ilceden.length));
    // Son iki liste, yukarıda geçse bile en çok yazılanı ve en yeniyi gösterir.
    const siralama = uygun.filter((h) => !mansetler.includes(h) && simdi - h.zaman < 48 * 3600_000).sort((a, b) => b.kaynaklar.length - a.kaynaklar.length || b.zaman - a.zaman).slice(0, 6);
    const sonEklenen = haberler.filter((h) => !mansetler.includes(h)).slice(0, 12);

    const govde = bant(`<h1 class="gizli">${e(ayarlar.siteAdi)}: Bursa haberleri ve şehir rehberi</h1>
${cokYazilan ? `<a class="flas" href="${k.haberLinki(cokYazilan)}"><b>Çok yazılan</b><span>${e(cokYazilan.baslik)}</span><small>${cokYazilan.kaynaklar.length} gazete yazdı</small></a>` : ''}
${mansetYaz(k, kaydirilan, yan)}
${hizliErisim()}
${uclu.length ? `<div class="uclu">${uclu.map((h) => k.kart(h)).join('')}</div>` : ''}
${videoBolumu()}
${rehberSeridi()}
${sekmeler(uygun)}
${sutunlar.length ? `<div class="uclu sutunlar">${sutunlar.map(([ad, [ilk, ...l]]) => `<section aria-label="${e(ad)}">${k.kart(ilk)}${k.minik(l)}</section>`).join('')}</div>` : ''}
${gunun.length ? `<section class="bolum">${bolumBasi('Günün öne çıkanları', 'son-dakika.html')}<div class="gunun">${gunun.map((h, i) => k.kart(h, { ozet: !i, buyuk: !i })).join('')}</div></section>` : ''}
${galeriBolumu()}
${kisaVideolar()}
${siralama.length === 6 ? `<ol class="numarali" aria-label="Öne çıkan altı haber">${siralama.map((h) => `<li><a href="${k.haberLinki(h)}"><span class="etiket">${e(h.kategori)}</span><h3>${e(h.baslik)}</h3></a></li>`).join('')}</ol>` : ''}
${sonEklenen.length ? `<section class="saatli" aria-label="Son eklenen haberler"><ol>${sonEklenen.map((h) => `<li><a href="${k.haberLinki(h)}"><time datetime="${new Date(h.zaman).toISOString()}" data-sabit>${bugunMu(h.zaman) ? saatYaz.format(h.zaman) : kisaGun.format(h.zaman)}</time><h3>${e(h.baslik)}</h3></a></li>`).join('')}</ol></section>` : ''}
<div class="ciftler">${bolumler.map(([adlar, l]) => `<section class="bolum">${bolumBasi(adlar.join(' ve ').replace('Spor', 'spor'), `kategori/${KATEGORILER[adlar[0]]}.html`)}<div class="dortkart">${l.map((h) => k.kart(h)).join('')}</div></section>`).join('')}</div>
${depremKutusu('')}
<div class="iki esitle"><div><section class="bolum">${bolumBasi('İlçelerden', 'ilceler.html')}${ilceKutulari('', Object.keys(ILCELER).sort((a, b) => (ilceSayisi.get(b) ?? 0) - (ilceSayisi.get(a) ?? 0)).slice(0, 8))}</section>
${ilceden.length ? `<div class="uclu ikili">${ilceden.map((h) => k.kart(h)).join('')}</div>` : ''}</div>
<aside aria-label="Nöbetçi eczaneler ve lig">${eczaneKutusu('')}${ligKutusu()}${fiksturKutusu()}</aside></div>
<div class="uclu gunluk">${gunlukKutular('', k)}</div>
${tanitimYazisi()}`);
    sayfa('index.html', {
      baslik: 'Bursa Haberleri, Son Dakika ve Şehir Rehberi', govde, tamEn: true, secili: 'Ana sayfa',
      yapi: [{ '@type': 'WebSite', name: ayarlar.siteAdi, alternateName: 'bursahakkinda', url: `${adres}/`, inLanguage: 'tr-TR', description: ayarlar.aciklama }, yayinci],
    });
  }

  // ---------- Kategori ve ilçe sayfaları ----------

  // Yeterince haber varsa sayfa kendi manşetiyle açılır, haberler altında üçlü dizilir.
  function listeSayfasi(yol, { ad, baslik, tanitim, aciklama = tanitim, liste, secili, kirinti, ara = '', ek = '' }) {
    const k = kartci('../');
    const uygun = ad === GUNLUK ? [] : liste.filter((h) => konusu(h) !== 'vefat');
    const on = uygun.length < 6 ? [] : uygun.slice(0, Math.min(14, Math.floor(uygun.length / 2) + 1));
    const kalan = liste.filter((h) => !on.includes(h));
    const govde = on.length
      ? `${mansetYaz(k, on.filter((_, i) => i !== 1 && i !== 2), on.slice(1, 3))}
<p class="kutulu tanitim">${e(tanitim)}</p>${ara}
<div class="uclu">${kalan.slice(0, 30).map((h) => k.kart(h)).join('')}</div>${kalan.length > 30 ? `<section class="bolum">${k.dizi(kalan.slice(30, 110))}</section>` : ''}${ek}`
      : `<div class="iki"><section><p class="giris">${e(tanitim)}</p>${liste.length
        ? `<div class="kartlar one">${liste.slice(0, 7).map((h, i) => k.kart(h, { ozet: true, buyuk: !i, ilk: !i })).join('')}</div>${liste.length > 7 ? k.dizi(liste.slice(7, 80)) : ''}`
        : `<p class="bos">${e(ad)} için son günlerde haber yok. Yeni haber geldiğinde burada görünür.</p>`}</section>
<aside aria-label="Son haberler">${sonHaberler('../', k)}</aside></div>${ara}${ek}`;
    sayfa(yol, { baslik, ust: baslik, aciklama, govde, secili, kirinti, gizle: !liste.length, degisim: liste[0]?.zaman ?? sonHaber });
  }

  function ilceSayfasi(ad, d) {
    const liste = haberler.filter((h) => h.ilceler.includes(ad));
    const nobetci = eczaneler.filter((x) => x.ilce === ad);
    listeSayfasi(`ilce/${d}.html`, {
      ad, liste, secili: 'İlçeler', baslik: `${ad} Haberleri`, tanitim: ILCE_TANIMI[ad],
      aciklama: `${ad} haberleri ve son dakika gelişmeleri. ${ILCE_TANIMI[ad]}`,
      kirinti: [['İlçeler', 'ilceler.html'], [ad]],
      ek: `${nobetci.length ? `<section class="bolum">${bolumBasi(`${ad} nöbetçi eczaneler`, '../nobetci-eczaneler.html')}<ul class="eczliste genis">${nobetci.map((x) => eczaneOge(x)).join('')}</ul></section>` : ''}
<section class="bolum">${bolumBasi('Diğer ilçeler', '../ilceler.html')}<div class="cipler">${Object.entries(ILCELER).filter(([x]) => x !== ad).map(([x, y]) => `<a href="${y}.html">${e(x)}</a>`).join('')}</div></section>`,
    });
  }

  // ---------- Haber sayfası ----------

  function haberSayfasi(h) {
    const k = kartci('../');
    const f = fotoSec(h, k.kullanilan);
    const ilgili = haberler
      .filter((x) => x !== h)
      .map((x) => [x, (x.kategori === h.kategori ? 1 : 0) + (x.ilceler.some((i) => h.ilceler.includes(i)) ? 2 : 0)])
      .filter(([, p]) => p)
      .sort((a, b) => b[1] - a[1] || Math.abs(a[0].zaman - h.zaman) - Math.abs(b[0].zaman - h.zaman))
      .slice(0, 6)
      .map(([x]) => x);
    const secki = mansetler.filter((x) => x !== h && !ilgili.includes(x)).slice(6, 9);
    const yol = `haber/${h.slug}.html`;
    const url = adres && tamAdres(yol);
    const ilk = h.kaynaklar[0];
    const paylas = encodeURIComponent(url);
    const metin = encodeURIComponent(h.baslik);

    const govde = `<div class="haberust bant"><div class="ic">${kirintiYaz('../', [[h.kategori, `kategori/${KATEGORILER[h.kategori]}.html`]])}
<h1>${e(h.baslik)}</h1>
${h.ozet ? `<p class="spot">${e(h.ozet)}</p>` : ''}
<div class="kunyesi"><p class="soluk">${zaman(h.zaman)} · Kaynak: ${e(h.kaynaklar.map((x) => x.ad).join(', '))}</p>
<div class="dugmeler paylas"><b>Paylaş</b>${url ? dis(`https://wa.me/?text=${metin}%20${paylas}`, 'WhatsApp', 'dugme bos') + dis(`https://x.com/intent/post?text=${metin}&url=${paylas}`, 'X', 'dugme bos') + dis(`https://www.facebook.com/sharer/sharer.php?u=${paylas}`, 'Facebook', 'dugme bos') : ''}<button class="dugme bos" id="kopyala" type="button">Bağlantıyı kopyala</button></div></div>
</div></div>
<div class="bant"><div class="ic iki"><div><article class="haber kutulu">
<div class="devam"><p>Haberin tamamı <b>${e(ilk.ad)}</b> sitesinde.</p>${dis(ilk.link, 'Haberin tamamını oku', 'dugme')}${h.kaynaklar.length > 1 ? `<p class="diger">Bu haberi yazan diğer gazeteler: ${h.kaynaklar.slice(1).map((x) => dis(x.link, e(x.ad))).join(', ')}</p>` : ''}</div>
${f ? `<figure><div>${img(f, { buyuk: true, ilk: true, alt: f.alt })}</div><figcaption>Arşiv: ${e(f.alt)}. Fotoğraf: ${fotoNotu(f)}</figcaption></figure>` : `<figure><div>${kapak(h)}</div></figure>`}
${h.ilceler.length ? `<div class="cipler">${h.ilceler.map((i) => `<a href="../ilce/${ILCELER[i]}.html">${e(i)} haberleri</a>`).join('')}</div>` : ''}
${ilgili.length ? `<section class="bolum">${bolumBasi('İlgili haberler')}<div class="kartlar">${ilgili.map((x) => k.kart(x)).join('')}</div></section>` : ''}
</article>${secki.length ? `<section class="secki" aria-label="Seçilen haberler">${secki.map((x) => `<a href="${k.haberLinki(x)}"><div class="resim">${k.resim(x)}</div><div><small>Bunu da oku</small><h3>${e(x.baslik)}</h3></div></a>`).join('')}</section>` : ''}</div><aside aria-label="Son haberler">${sonHaberler('../', k, h)}</aside></div></div>`;
    // Haber sayfaları kaynağın kısa özetidir: Google asıl haberi göstersin diye aramaya kapalı tutulur (ayarlar.mjs).
    const ortak = { baslik: h.baslik, aciklama: h.ozet || ayarlar.aciklama, govde, secili: h.kategori, foto: f, kanonik: yol, tur: 'article', tamEn: true, gizle: !ayarlar.haberSayfalariAramada, degisim: h.zaman, kirinti: [[h.kategori, `kategori/${KATEGORILER[h.kategori]}.html`], [h.baslik]] };
    sayfa(yol, ortak);
    // Birleştirilen haberlerin eski adresleri de açılmaya devam eder.
    for (const s of h.digerSluglar) sayfa(`haber/${s}.html`, ortak);
  }

  // ---------- Bursa rehberi ----------

  function rehberSayfalari() {
    sayfa('rehber/index.html', {
      baslik: 'Bursa Rehberi: Gezi, Tarih, Yemek ve Ulaşım', aciklama: "Bursa'da gezilecek yerler, şehrin tarihi, Uludağ, yöresel lezzetler ve ulaşım. Bursa'yı tanımak isteyenler için kısa ve kaynaklı rehber.",
      ust: 'Bursa rehberi', secili: 'Rehber', kirinti: [['Rehber']], degisim: Date.parse(REHBER_TARIHI),
      govde: `<section class="kutulu"><p class="giris">Bursa'yı gezecek, buraya taşınacak ya da yaşadığı şehri daha iyi tanımak isteyenler için kısa ve kaynaklı yazılar.</p>${rehberKartlari('../', REHBER)}</section>
<section class="bolum">${bolumBasi('İlçeleri tanı', '../ilceler.html')}${ilceKutulari('../', Object.keys(ILCELER))}</section>`,
    });
    for (const r of REHBER) {
      const f = fotoBul(r.foto);
      const id = (i) => `bolum-${i + 1}`;
      const govde = `<article class="yazi"><header class="kapak buyuk">${img(f, { buyuk: true, ilk: true, alt: f.alt })}<div><h1>${e(r.baslik)}</h1><p>${e(r.kisa)}</p></div></header>
<p class="fotonot">Fotoğraf: ${e(f.alt)}, ${fotoNotu(f)}</p>
<div class="iki"><div class="kutulu metin"><p class="spot">${e(r.giris)}</p>
${r.bolumler.map((b, i) => {
    const g = b.foto && fotoBul(b.foto);
    return `<section id="${id(i)}"><h2>${e(b.baslik)}</h2>${g ? `<figure><div>${img(g, { buyuk: true, alt: g.alt })}</div><figcaption>${e(g.alt)}. Fotoğraf: ${fotoNotu(g)}</figcaption></figure>` : ''}${b.metin.map((p) => `<p>${e(p)}</p>`).join('')}${b.ilce ? `<p><a href="../ilce/${ILCELER[b.ilce]}.html">${e(b.ilce)} haberlerine bak</a></p>` : ''}</section>`;
  }).join('')}
<section class="kaynakca"><h2>Kaynaklar</h2><ul>${r.kaynaklar.map(([ad, u]) => `<li>${dis(u, e(ad))}</li>`).join('')}</ul><p class="soluk">Son kontrol: <time datetime="${REHBER_TARIHI}">${kisaGun.format(ogle(REHBER_TARIHI))} ${REHBER_TARIHI.slice(0, 4)}</time>. Açılış saatleri, ücretler ve seferler değişebilir; gitmeden önce ilgili kurumdan kontrol et.</p></section></div>
<aside aria-label="Sayfa içeriği"><nav class="kutu icindekiler" aria-label="Bu sayfada"><h2>Bu sayfada</h2><ol>${r.bolumler.map((b, i) => `<li><a href="#${id(i)}">${e(b.baslik)}</a></li>`).join('')}</ol></nav></aside></div></article>
<section class="bolum">${bolumBasi('Rehberde devam et', 'index.html')}<div class="kapaklar esit">${REHBER.filter((x) => x !== r).slice(0, 4).map((x) => rehberKarti('../', x)).join('')}</div></section>`;
      sayfa(`rehber/${r.slug}.html`, {
        baslik: r.baslik, aciklama: r.aciklama, govde, secili: r.ad, foto: f, tur: 'article', degisim: Date.parse(REHBER_TARIHI),
        kirinti: [['Rehber', 'rehber/index.html'], [r.ad]],
        yapi: [{ '@type': 'Article', headline: r.baslik, description: r.aciklama, image: [f.url], datePublished: REHBER_TARIHI, dateModified: REHBER_TARIHI, inLanguage: 'tr-TR', mainEntityOfPage: tamAdres(`rehber/${r.slug}.html`), author: yayinci, publisher: yayinci }],
      });
    }
  }

  // ---------- Son dakika ----------

  function sonDakika() {
    const k = kartci('');
    const gunler = Map.groupBy(gruplar.slice(0, 80), (h) => uzunGun.format(h.zaman));
    sayfa('son-dakika.html', {
      baslik: 'Bursa Son Dakika Haberleri', aciklama: "Bursa'dan son dakika haberleri, en yeniden eskiye tek akışta. Liste gün boyunca kendiliğinden yenilenir.", ust: 'Bursa son dakika', secili: 'Son dakika', kirinti: [['Son dakika']],
      govde: `<div class="iki"><section><p class="giris">Bursa'nın yerel gazetelerinden gelen haberler, en yeniden eskiye.</p>
${[...gunler].map(([gun, l]) => `<h2 class="gun">${e(gun)}</h2><ol class="zaman-akisi">${l.map((h) => `<li><time datetime="${new Date(h.zaman).toISOString()}" data-sabit>${saatYaz.format(h.zaman)}</time><a href="${k.haberLinki(h)}"><span class="etiket">${e(h.kategori)}</span><h3>${e(h.baslik)}</h3></a></li>`).join('')}</ol>`).join('') || '<p class="bos">Şu an gösterilecek haber yok.</p>'}</section>
<aside aria-label="${GUNLUK}">${kutular('', k)}</aside></div>`,
    });
  }

  // ---------- Hava ve namaz ----------

  function pratikSayfalar() {
    const { hava, namaz } = bilgi;
    const yok = '<p class="bos">Bu bilgi şu an alınamıyor. Bir sonraki güncellemede yeniden denenecek.</p>';
    sayfa('hava-durumu.html', {
      baslik: 'Bursa Hava Durumu: 5 Günlük Tahmin', aciklama: "Bursa'da hava bugün nasıl? Güncel sıcaklık ve önümüzdeki günlerin en yüksek, en düşük sıcaklık tahmini.", ust: 'Bursa hava durumu', secili: 'Hava durumu', kirinti: [['Hava durumu']], degisim: simdi,
      govde: `<section class="kutulu">${hava ? `<div class="hava-buyuk">${havaSimge(hava.kod)}<p><b>${hava.simdi}°</b><span>${e(havaAdi(hava.kod))}</span></p></div>
<ul class="gun-listesi">${hava.gunler.map((g) => `<li><b>${e(uzunGun.format(ogle(g.gun)))}</b>${havaSimge(g.kod)}<span>${e(havaAdi(g.kod))}</span><span><b>${g.enYuksek}°</b> <span class="soluk">${g.enDusuk}°</span></span></li>`).join('')}</ul>
` : yok}</section>
${bilgi.ilceHava ? `<section class="bolum">${bolumBasi('İlçelerde şu an')}<ul class="ilcehava">${Object.entries(bilgi.ilceHava).map(([ad, h]) => `<li>${havaSimge(h.kod)}<span><a href="ilce/${ILCELER[ad]}.html">${e(ad)}</a><small>${e(havaAdi(h.kod))}</small></span><b>${h.simdi}°</b></li>`).join('')}</ul></section>` : ''}`,
    });
    sayfa('namaz-vakitleri.html', {
      baslik: 'Bursa Namaz Vakitleri', aciklama: "Bursa için bugünün imsak, güneş, öğle, ikindi, akşam ve yatsı vakitleri. Her gün kendiliğinden yenilenir.", ust: 'Bursa namaz vakitleri', secili: 'Namaz vakitleri', kirinti: [['Namaz vakitleri']], degisim: simdi,
      govde: `<section class="kutulu dar">${namaz ? `<p class="giris">${e(uzunGun.format(ogle(namaz.gun)))}, Bursa merkez</p><div class="kutu vakitler">${vakitListesi()}</div>
` : yok}</section>`,
    });
  }

  function hizmetSayfalari() {
    const varOlan = Object.keys(ILCELER).filter((i) => eczaneler.some((x) => x.ilce === i));
    sayfa('nobetci-eczaneler.html', {
      baslik: 'Bursa Nöbetçi Eczaneler', aciklama: "Bursa'da bugün nöbetçi olan eczaneler ilçe ilçe: adres, telefon, nöbet saati ve yol tarifi. Liste her gün kendiliğinden yenilenir.", ust: 'Bursa nöbetçi eczaneler', secili: 'Nöbetçi eczaneler', kirinti: [['Nöbetçi eczaneler']], degisim: simdi, gizle: !eczaneler.length,
      govde: eczaneler.length ? `<section class="kutulu"><p class="giris">${e(gunYaz.format(simdi))} için 17 ilçenin nöbet listesi.</p><nav class="cipler" aria-label="İlçeye git">${varOlan.map((i) => `<a href="#${ILCELER[i]}">${e(i)}</a>`).join('')}</nav></section>
${varOlan.map((i) => `<section class="bolum" id="${ILCELER[i]}"><div class="bas"><h2>${e(i)} nöbetçi eczaneler</h2><a href="ilce/${ILCELER[i]}.html">${e(i)} haberleri</a></div><ul class="eczliste genis">${eczaneler.filter((x) => x.ilce === i).map((x) => eczaneOge(x)).join('')}</ul></section>`).join('')}`
        : `<section class="kutulu"><p class="bos">Liste şu an alınamıyor. Güncel listeye ${dis(BEO, 'Bursa Eczacı Odası sitesinden')} bakabilirsin.</p></section>`,
    });

    const depremler = bilgi.deprem ?? [];
    sayfa('depremler.html', {
      baslik: 'Bursa Son Depremler', aciklama: "Bursa ve çevresinde son iki haftada olan depremler: yer, büyüklük, saat ve derinlik. Veriler AFAD'dan alınır.", ust: 'Bursa son depremler', secili: 'Son depremler', kirinti: [['Son depremler']], degisim: simdi, gizle: !depremler.length,
      govde: `<section class="kutulu"><p class="giris">Son iki haftada Bursa'da kaydedilen depremler ile çevrede olan 2,5 ve üzeri depremler.</p>${depremler.length ? depremListesi(depremler) : '<p class="bos">Şu an gösterilecek kayıt yok.</p>'}</section>`,
    });

    const uzun = videolar.filter((v) => !v.kisa).slice(0, 18);
    const kisa = videolar.filter((v) => v.kisa).slice(0, 24);
    sayfa('video.html', {
      baslik: 'Bursa Haber Videoları', aciklama: "Bursa'nın yerel gazetelerinden ve Bursaspor'un YouTube kanalından son videolar.", ust: 'Video', secili: 'Video', kirinti: [['Video']], degisim: videolar[0]?.zaman ?? sonHaber, gizle: !videolar.length,
      govde: videolar.length ? `${uzun.length ? `<section class="bolum">${bolumBasi('Son videolar')}<div class="videolar">${uzun.map((v) => videoKarti(v)).join('')}</div></section>` : ''}${kisa.length ? `<section class="bolum mor" id="kisa">${bolumBasi('Kısa videolar')}<div class="dikler">${kisa.map((v) => videoKarti(v)).join('')}</div></section>` : ''}` : '<section class="kutulu"><p class="bos">Şu an gösterilecek video yok.</p></section>',
    });

    sayfa('galeri.html', {
      baslik: 'Bursa Fotoğrafları: Foto Galeri', aciklama: "Uludağ, Cumalıkızık, Koza Han, Gölyazı ve Bursa'nın ilçelerinden fotoğraflar. Albümlere göre foto galeri.", ust: 'Foto galeri', secili: 'Foto galeri', kirinti: [['Foto galeri']], foto: albumListesi[0].fotolar[0], degisim: Date.parse(REHBER_TARIHI),
      govde: `<section class="kutulu"><p class="giris">Bursa'dan albümler. Büyütmek için fotoğrafa dokun. Fotoğrafların çekenleri ve lisansları <a href="fotograflar.html">bu sayfada</a>.</p><nav class="cipler" aria-label="Albümler">${albumListesi.map((a) => `<a href="#${a.id}">${e(a.ad)}</a>`).join('')}</nav></section>
${albumListesi.map((a) => `<section class="bolum" id="${a.id}">${bolumBasi(a.ad)}<div class="fotolar">${a.fotolar.map((f) => fotoOge(f, `${img(f, { alt: f.alt })}<span>${e(f.alt)}</span>`)).join('')}</div></section>`).join('')}`,
    });
  }

  // ---------- Diğer sayfalar ----------

  function digerSayfalar() {
    sayfa('ilceler.html', { baslik: "Bursa'nın 17 İlçesi ve İlçe Haberleri", aciklama: "Osmangazi'den Harmancık'a Bursa'nın 17 ilçesi: her ilçenin kısa tanıtımı ve son haberleri tek sayfada.", ust: "Bursa'nın ilçeleri", secili: 'İlçeler', kirinti: [['İlçeler']], govde: `<section class="kutulu"><p class="giris">İlçeni seç, oradan gelen son haberleri ve ilçenin kısa tanıtımını gör.</p>${ilceKutulari('', Object.keys(ILCELER))}</section>
<section class="bolum">${bolumBasi('İlçeler kısaca')}<dl class="ilce-listesi">${Object.entries(ILCELER).map(([ad, d]) => `<div><dt><a href="ilce/${d}.html">${e(ad)}</a></dt><dd>${e(ILCE_TANIMI[ad])}</dd></div>`).join('')}</dl></section>` });

    sayfa('arama.html', { baslik: 'Sitede ara', gizle: true, ust: 'Sitede ara', secili: 'Haber ara', govde: `<section class="bolum"><form class="arama" role="search"><label class="gizli" for="q">Aranacak kelime</label><input id="q" name="q" type="search" placeholder="Örneğin: İnegöl yangın"><button>${IKON.ara}<span>Ara</span></button></form><p id="durum" role="status">Aramak için JavaScript açık olmalı.</p><ul class="dizi" id="sonuclar"></ul></section>` });
    // [adres, başlık, özet, aranacak ek sözler, sağda görünen bilgi]
    sayfalar.set('arama.json', JSON.stringify([
      ...REHBER.map((r) => [`rehber/${r.slug}.html`, r.baslik, r.kisa, r.bolumler.map((b) => b.baslik).join(' '), 'Rehber']),
      ...Object.entries(ILCELER).map(([ad, d]) => [`ilce/${d}.html`, `${ad} haberleri`, ILCE_TANIMI[ad], '', 'İlçe']),
      ...gruplar.map((h) => [`haber/${h.slug}.html`, h.baslik, h.ozet, [h.kategori, ...h.ilceler, ...h.kaynaklar.map((x) => x.ad)].join(' '), tarih(h.zaman)]),
    ]));

    const kunye = Object.entries(ayarlar.kunye).filter(([, d]) => d);
    sayfa('kunye.html', { baslik: 'Künye', aciklama: `${ayarlar.siteAdi} künyesi, sitenin nasıl çalıştığı ve haber kaynakları.`, ust: 'Künye', secili: 'Künye', kirinti: [['Künye']], govde: `<article class="kutulu metin">
${kunye.length ? `<div class="kaydirma"><table>${kunye.map(([ad, d]) => `<tr><td><b>${e(ad)}</b></td><td>${e(d)}</td></tr>`).join('')}</table></div>` : ''}
<h2>Site nasıl çalışır?</h2><p>${e(ayarlar.siteAdi)}, Bursa'daki yerel gazetelerin herkese açık yayın akışlarını düzenli olarak okur ve Bursa ile ilgili haberleri bir araya getirir. Haberlerin seçimi, kategorilere ayrılması ve manşet sıralaması otomatik yapılır; haberler yayımlanmadan önce bir editör tarafından incelenmez.</p>
<p>Sitede yalnızca haberin başlığı, kısa özeti ve kaynağına giden bağlantı bulunur. Haberin içeriğinden ve doğruluğundan haberi yazan gazete sorumludur.</p>
<h2>Bursa rehberi</h2><p>Rehber yazıları bu site için yapay zekâ yardımıyla hazırlanmıştır. Yararlanılan kaynaklar her yazının sonunda yer alır.</p>
<h2>Haber kaynakları</h2><p>${ayarlar.kaynaklar.map((x) => dis(`https://www.${x.site}`, e(x.ad))).join(', ')}</p>
<h2>Diğer veriler</h2><p>Nöbetçi eczaneler ${dis(BEO, 'Bursa Eczacı Odası')}, depremler ${dis('https://deprem.afad.gov.tr/', 'AFAD')}, döviz ${dis('https://www.tcmb.gov.tr/', 'Merkez Bankası')}, hava ${dis('https://open-meteo.com/', 'Open-Meteo')}, namaz vakitleri ${dis('https://aladhan.com/', 'AlAdhan')}, lig bilgileri ${dis('https://www.thesportsdb.com/', 'TheSportsDB')} kaynağından alınır. Videolar ${ayarlar.kanallar.map((x) => dis(`https://www.youtube.com/channel/${x.id}`, e(x.ad))).join(', ')} kanallarına aittir.</p></article>` });

    sayfa('gizlilik.html', { baslik: 'Gizlilik', aciklama: `${ayarlar.siteAdi} çerez kullanmaz, ziyaretçi takibi yapmaz. Dışarıdan yüklenen içerikler ve gizlilik bilgisi.`, ust: 'Gizlilik', secili: 'Gizlilik', kirinti: [['Gizlilik']], govde: `<article class="kutulu metin">
<p>Bu sitede üyelik, yorum ya da form yoktur. Site çerez kullanmaz, ziyaretçi istatistiği tutmaz ve reklam göstermez. Arama kutusuna yazdıkların tarayıcında işlenir. Hava durumu ya da eczane için seçtiğin ilçe yalnızca senin tarayıcında saklanır.</p>
<h2>Dışarıdan yüklenen içerik</h2><p>Yazı tipi Google Fonts'tan, fotoğraflar Wikimedia Commons'tan, video resimleri YouTube'dan yüklenir. Video yalnızca sen oynatınca açılır; o andan sonra YouTube kendi kurallarına göre veri işleyebilir ve çerez kullanabilir. Sayfa açıldığında tarayıcın bu sunuculara bağlanır ve IP adresin onlara iletilir. Siteyi barındıran hizmet de erişim kaydı tutabilir.</p>
<h2>Dış bağlantılar</h2><p>Haber ve paylaşım bağlantıları başka sitelere gider. O sitelerde kendi gizlilik kuralları geçerlidir.</p></article>` });

    sayfa('fotograflar.html', { baslik: 'Fotoğraflar ve Lisansları', aciklama: 'Sitede kullanılan Bursa fotoğraflarının çekenleri, lisansları ve Wikimedia Commons bağlantıları.', ust: 'Fotoğraflar', secili: 'Fotoğraflar', kirinti: [['Fotoğraflar']], govde: `<article class="kutulu metin">
<p>Sitedeki fotoğraflar Wikimedia Commons'ta serbest lisansla paylaşılan arşiv görüntüleridir. Haberin konusuna ya da ilçesine göre otomatik seçilir ve haberdeki olayı göstermez. Görüntüler sayfaya sığması için kırpılmıştır.</p>
<div class="kaydirma"><table>${FOTOLAR.map((f) => `<tr><td>${dis(f.sayfa, e(f.alt))}</td><td>${e(f.yazar)}</td><td>${f.lisansUrl ? dis(f.lisansUrl, e(f.lisans)) : e(f.lisans)}</td></tr>`).join('')}</table></div></article>` });

    // 404 her derinlikte açılabildiği için bağlantıları tam adresle verilir.
    const kok404 = adres ? `${new URL(adres).pathname.replace(/\/$/, '')}/` : '';
    sayfa('404.html', { baslik: 'Sayfa bulunamadı', gizle: true, ust: 'Sayfa bulunamadı', kok: kok404, govde: `<section class="bolum"><p class="giris">Aradığın haber kaldırılmış olabilir; haberler ${ayarlar.kacGunSaklansin} gün saklanır.</p><p class="dugmeler"><a class="dugme" href="${kok404}index.html">Son haberlere git</a><a class="dugme bos" href="${kok404}arama.html">Sitede ara</a><a class="dugme bos" href="${kok404}rehber/index.html">Bursa rehberi</a></p></section>` });

    sayfalar.set('logo.svg', LOGO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    sayfalar.set('site.webmanifest', JSON.stringify({ name: ayarlar.siteAdi, short_name: ayarlar.siteAdi, description: ayarlar.aciklama, lang: 'tr', start_url: './index.html', scope: './', display: 'minimal-ui', background_color: '#ffffff', theme_color: '#0f5a4b', icons: [192, 512].map((n) => ({ src: `gorsel/ikon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
    if (!adres) return;
    sayfalar.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${haritada.map(([y, z]) => `<url><loc>${e(tamAdres(y))}</loc><lastmod>${new Date(z).toISOString()}</lastmod></url>`).join('\n')}</urlset>\n`);
    sayfalar.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${adres}/sitemap.xml\n`);
    sayfalar.set('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${e(ayarlar.siteAdi)}</title><link>${e(adres)}/</link><description>${e(ayarlar.aciklama)}</description><language>tr</language>${haberler.slice(0, 40).map((h) => `<item><title>${e(h.baslik)}</title><link>${e(tamAdres(`haber/${h.slug}.html`))}</link><guid>${e(tamAdres(`haber/${h.slug}.html`))}</guid><pubDate>${new Date(h.zaman).toUTCString()}</pubDate><category>${e(h.kategori)}</category><description>${e(h.ozet)}</description></item>`).join('\n')}</channel></rss>\n`);
  }

  anaSayfa();
  sonDakika();
  for (const [ad, d] of Object.entries(KATEGORILER)) {
    const [baslik, tanitim] = KATEGORI_BILGI[ad];
    listeSayfasi(`kategori/${d}.html`, { ad, baslik, tanitim, secili: ad === GUNLUK ? 'Kesintiler ve günlük bilgiler' : ad, ara: ad === 'Bursaspor' && bilgi.lig ? `<div class="yanyana">${ligKutusu()}${fiksturKutusu()}</div>` : '', liste: gruplar.filter((h) => h.kategori === ad), kirinti: [[ad]] });
  }
  for (const [ad, d] of Object.entries(ILCELER)) ilceSayfasi(ad, d);
  rehberSayfalari();
  pratikSayfalar();
  hizmetSayfalari();
  gruplar.forEach(haberSayfasi);
  digerSayfalar();
  return sayfalar;
}
