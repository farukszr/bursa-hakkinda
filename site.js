// Manşet, son haberler şeridi, arama ve paylaşma. JavaScript kapalıysa sayfalar yine okunur.
{
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bul = (s, k = document) => [...k.querySelectorAll(s)];
  const goster = (liste, n) => liste.forEach((x, i) => x.classList.toggle('acik', i === n));

  // Sırayla gösterir; fare ya da klavye üzerindeyken bekler.
  function sirala(kap, saniye, ilerle) {
    let bekle = false;
    for (const [olay, deger] of [['mouseenter', true], ['mouseleave', false], ['focusin', true], ['focusout', false]]) kap.addEventListener(olay, () => { bekle = deger; });
    setInterval(() => { if (!bekle && !document.hidden) ilerle(); }, saniye * 1000);
  }

  const kaydir = document.querySelector('.kaydir');
  if (kaydir) {
    const mansetler = bul('.sahne > a', kaydir);
    const nolar = bul('.no [data-n]', kaydir);
    const dur = document.getElementById('dur');
    let n = 0;
    let duruyor = sakin;
    // Görünmeyen manşetin fotoğrafı, sırası yaklaşınca indirilir.
    const hazirla = () => { const r = mansetler[(n + 1) % mansetler.length].querySelector('img'); if (r) r.loading = 'eager'; };
    const git = (yeni) => {
      n = yeni;
      goster(mansetler, n);
      hazirla();
      nolar.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    };
    const durumYaz = () => { dur.textContent = duruyor ? 'Oynat' : 'Durdur'; };
    nolar.forEach((b, i) => { b.onclick = () => { duruyor = true; durumYaz(); git(i); }; });
    dur.onclick = () => { duruyor = !duruyor; durumYaz(); };
    durumYaz();
    hazirla();
    // Telefonda parmakla kaydırma.
    let basla = 0;
    kaydir.addEventListener('touchstart', (o) => { basla = o.touches[0].clientX; }, { passive: true });
    kaydir.addEventListener('touchend', (o) => {
      const fark = o.changedTouches[0].clientX - basla;
      if (Math.abs(fark) > 40) { duruyor = true; durumYaz(); git((n + (fark < 0 ? 1 : -1) + mansetler.length) % mansetler.length); }
    }, { passive: true });
    sirala(kaydir, 6, () => { if (!duruyor) git((n + 1) % mansetler.length); });
  }

  // Son dakika şeridi kesintisiz kaysın diye liste bir kez daha eklenir; üzerine gelince durur (stil.css).
  const kayan = document.querySelector('.akis ul');
  if (kayan?.children.length && !sakin) {
    const kopyasi = kayan.cloneNode(true);
    kopyasi.setAttribute('aria-hidden', 'true');
    bul('a', kopyasi).forEach((a) => { a.tabIndex = -1; });
    kayan.after(kopyasi);
    kayan.parentElement.style.setProperty('--sure', `${Math.round(kayan.scrollWidth / 55)}s`);
    kayan.parentElement.classList.add('kayar');
  }

  // Yeni haberlerde saat yerine "12 dakika önce" yazar.
  const simdi = Date.now();
  bul('time[datetime*="T"]:not([data-sabit])').forEach((t) => {
    const dk = Math.floor((simdi - Date.parse(t.dateTime)) / 60_000);
    if (dk < 0 || dk >= 12 * 60) return;
    t.title = t.textContent;
    t.textContent = dk < 1 ? 'Az önce' : dk < 60 ? `${dk} dakika önce` : `${Math.floor(dk / 60)} saat önce`;
  });

  // Seçilen ilçe hatırlanır; hava durumu ve eczane kutusu aynı seçimi kullanır.
  const sakla = (ad) => { try { localStorage.setItem('ilce', ad); } catch { /* gizli pencere */ } };
  let ilce = null;
  try { ilce = localStorage.getItem('ilce'); } catch { /* gizli pencere */ }
  const secenekVar = (s) => ilce && [...s.options].some((o) => o.text === ilce);
  const sec = (s) => { s.selectedIndex = [...s.options].findIndex((o) => o.text === ilce); };

  const sehir = document.getElementById('sehir');
  if (sehir) {
    const yaz = () => { sehir.parentElement.querySelector('a').textContent = sehir.value; };
    if (secenekVar(sehir)) { sec(sehir); yaz(); }
    sehir.onchange = () => { yaz(); sakla(sehir.selectedOptions[0].text); };
  }

  // Nöbeti biten eczane listeden düşer, nöbette olan işaretlenir.
  const saatYaz = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' });
  bul('.eczliste li').forEach((li) => {
    if (li.dataset.bit <= simdi) { li.remove(); return; }
    if (li.dataset.bas <= simdi) { li.classList.add('nobette'); li.querySelector('.nobet').textContent = `Şu an nöbetçi, ${saatYaz.format(Number(li.dataset.bit))} saatine kadar`; }
  });
  const eczilce = document.getElementById('eczilce');
  if (eczilce) {
    const kutusu = eczilce.closest('.eczkutu');
    const goz = () => {
      let var_ = 0;
      bul('.eczliste li', kutusu).forEach((li) => { li.hidden = li.dataset.ilce !== eczilce.value; var_ += !li.hidden; });
      kutusu.querySelector('.eczbos').hidden = var_ > 0;
    };
    if (secenekVar(eczilce)) sec(eczilce);
    goz();
    eczilce.onchange = () => { goz(); sakla(eczilce.value); };
  }

  // Kategori sekmeleri.
  const sekme = bul('[data-sekme]');
  sekme.forEach((a) => a.addEventListener('click', (o) => {
    if (o.ctrlKey || o.metaKey || o.shiftKey) return;
    o.preventDefault();
    sekme.forEach((x) => x.classList.toggle('acik', x === a));
    bul('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== a.dataset.sekme; });
  }));

  // Video ve fotoğraflar sayfadan çıkmadan, üstte açılan pencerede gösterilir.
  const acilanlar = bul('[data-video], [data-foto]');
  if (acilanlar.length && window.HTMLDialogElement) {
    const pencere = document.createElement('dialog');
    pencere.className = 'buyutec';
    pencere.innerHTML = '<div class="icerik"></div><p></p><div class="dugmeler"><a class="dugme bos" data-disari target="_blank" rel="noopener">YouTube\'da aç</a><button type="button" class="dugme" data-git="-1">Önceki</button><button type="button" class="dugme" data-git="1">Sonraki</button><button type="button" class="dugme" data-kapat>Kapat</button></div>';
    document.body.append(pencere);
    const [icerik, yazi] = [pencere.querySelector('.icerik'), pencere.querySelector('p')];
    let acikFoto = null;
    const ac = (a) => {
      const { video, foto } = a.dataset;
      acikFoto = foto ? a : null;
      pencere.classList.toggle('dik', 'dik' in a.dataset);
      const oge = video
        ? Object.assign(document.createElement('iframe'), { src: `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0&hl=tr`, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin', title: a.querySelector('h3').textContent })
        : Object.assign(new Image(), { src: a.href, alt: '' });
      yazi.textContent = foto ?? a.querySelector('h3').textContent;
      bul('[data-git]', pencere).forEach((b) => { b.hidden = !foto; });
      const disari = pencere.querySelector('[data-disari]');
      disari.hidden = !video;
      disari.href = a.href;
      // Oynatıcı kapalı pencerede yüklenirse karanlık kalıyor; önce pencere açılır.
      if (!pencere.open) pencere.showModal();
      icerik.replaceChildren(oge);
    };
    const gec = (yon) => { const l = bul('[data-foto]'); ac(l[(l.indexOf(acikFoto) + yon + l.length) % l.length]); };
    acilanlar.forEach((a) => a.addEventListener('click', (o) => { if (o.ctrlKey || o.metaKey || o.shiftKey) return; o.preventDefault(); ac(a); }));
    pencere.addEventListener('click', (o) => {
      if (o.target === pencere || 'kapat' in o.target.dataset) pencere.close();
      else if (o.target.dataset.git) gec(Number(o.target.dataset.git));
    });
    pencere.addEventListener('keydown', (o) => { if (acikFoto && /^Arrow(Left|Right)$/.test(o.key)) gec(o.key === 'ArrowLeft' ? -1 : 1); });
    pencere.addEventListener('close', () => icerik.replaceChildren());
  }

  const kopya = document.getElementById('kopyala');
  if (kopya) {
    kopya.onclick = async () => {
      try { await navigator.clipboard.writeText(location.href); kopya.textContent = 'Kopyalandı'; } catch { kopya.textContent = 'Kopyalanamadı'; }
    };
  }

  const sonuclar = document.getElementById('sonuclar');
  if (sonuclar) {
    const kucuk = (s) => s.toLocaleLowerCase('tr-TR');
    const kutu = document.getElementById('q');
    const durum = document.getElementById('durum');
    const oge = (ad, metin) => Object.assign(document.createElement(ad), { textContent: metin });
    let haberler = null;

    const ara = () => {
      const sozler = kucuk(kutu.value).split(/\s+/).filter(Boolean);
      if (!haberler || !sozler.length) { sonuclar.replaceChildren(); durum.textContent = 'Aramak istediğin kelimeyi yaz.'; return; }
      const bulunan = haberler.filter((h) => { const m = kucuk(h.slice(1).join(' ')); return sozler.every((s) => m.includes(s)); });
      durum.textContent = bulunan.length ? `${bulunan.length} sonuç bulundu${bulunan.length > 60 ? ', ilk 60 tanesi gösteriliyor' : ''}.` : 'Sonuç yok. Daha kısa ya da farklı bir kelime dene.';
      sonuclar.replaceChildren(...bulunan.slice(0, 60).map(([adres, baslik, ozet, , zaman]) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = adres;
        const govde = document.createElement('div');
        govde.append(oge('h3', baslik), oge('p', ozet));
        a.append(oge('time', zaman), govde);
        li.append(a);
        return li;
      }));
    };

    kutu.value = new URLSearchParams(location.search).get('q') ?? '';
    kutu.addEventListener('input', ara);
    kutu.form.addEventListener('submit', (o) => { o.preventDefault(); ara(); });
    fetch('arama.json')
      .then((y) => { if (!y.ok) throw new Error(y.status); return y.json(); })
      .then((j) => { haberler = j; ara(); })
      .catch(() => { durum.textContent = 'Arama şu an açılamadı. Sayfayı yenileyip tekrar dene.'; });
  }

  // Dar ekranda açık olan bölüm menüde görünür olsun.
  const secili = document.querySelector('nav.serbest [aria-current]');
  if (secili) { const ul = secili.closest('ul'); ul.scrollLeft = secili.offsetLeft - ul.offsetLeft - 60; }

  // Menü dışarı tıklayınca, Esc'e basınca ya da bağlantı seçilince kapanır.
  const menu = document.querySelector('details.menu');
  document.addEventListener('click', (o) => { if (menu.open && (!menu.contains(o.target) || o.target.closest('.panel a'))) menu.open = false; });
  document.addEventListener('keydown', (o) => { if (o.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

  // Yukarı düğmesi sayfa biraz inince görünür.
  const yukari = document.querySelector('.yukari');
  addEventListener('scroll', () => yukari.classList.toggle('acik', scrollY > 900), { passive: true });

  // Uzun süre açık kalan sekmeye dönülünce ana sayfa tazelenir.
  const acilis = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && kaydir && Date.now() - acilis > 15 * 60_000) location.reload();
  });
}
