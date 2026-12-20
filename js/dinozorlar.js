// Dinozorlar sayfası:
// 1. Kartları JSON verisinden createElement ile oluşturma
// 2. Arama, dönem ve beslenme filtresi, sıralama, sadece favoriler
// 3. Favori düğmeleri
// 4. Vikipedi'den bilgi çeken detay penceresi
// Not: Kullanıcı girdisi ve dışarıdan gelen metinler ekrana her zaman textContent ile yazılır.

const filtreFormu = document.querySelector('#filtreler');
const aramaKutusu = document.querySelector('#arama');
const beslenmeSecimi = document.querySelector('#beslenme');
const siralamaSecimi = document.querySelector('#siralama');
const favoriKutusu = document.querySelector('#sadece-favoriler');
const favoriSayisi = document.querySelector('#favori-sayisi');
const sonucSayisi = document.querySelector('#sonuc-sayisi');
const durumKutusu = document.querySelector('#durum');
const dinoIzgarasi = document.querySelector('#dino-grid');

const detayPenceresi = document.querySelector('#detay-penceresi');
const detayKapat = document.querySelector('#detay-kapat');
const detayEtiket = document.querySelector('#detay-etiket');
const detayBaslik = document.querySelector('#detay-baslik');
const detayBilimsel = document.querySelector('#detay-bilimsel');
const detayResim = document.querySelector('#detay-resim');
const detayGorselKaynak = document.querySelector('#detay-gorsel-kaynak');
const detayVikipedi = document.querySelector('#detay-vikipedi');
const detayBilgiler = document.querySelector('#detay-bilgiler');
const detayHarita = document.querySelector('#detay-harita');
const detayKaynak = document.querySelector('#detay-kaynak');

let tumDinozorlar = [];
let acikDetayId = null; // Detay penceresinde şu an gösterilen dinozor


// ---------- Yardımcılar ----------

// Yeni bir HTML öğesi oluşturur; metin her zaman textContent ile yazılır
function elemanOlustur(etiket, sinif, metin) {
  const eleman = document.createElement(etiket);
  if (sinif) {
    eleman.className = sinif;
  }
  if (metin !== undefined) {
    eleman.textContent = metin;
  }
  return eleman;
}

function kalpSimgesi() {
  const svgAdi = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgAdi, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');

  const yol = document.createElementNS(svgAdi, 'path');
  yol.setAttribute('d', 'M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z');
  svg.append(yol);
  return svg;
}

// "myö" kısaltması, üzerine gelince açılımı görünsün diye <abbr> içinde yazılır
function zamanOgesi(zaman) {
  const kutu = elemanOlustur('span', null, zamanAraligi(zaman) + ' ');
  const kisaltma = elemanOlustur('abbr', null, 'myö');
  kisaltma.title = 'milyon yıl önce';
  kutu.append(kisaltma);
  return kutu;
}

// Tanım listesine (<dl>) bir başlık-değer çifti ekler; değer metin ya da öğe olabilir
function tanimEkle(liste, baslik, deger) {
  const satir = elemanOlustur('div');
  const tanim = elemanOlustur('dd');
  tanim.append(deger);
  satir.append(elemanOlustur('dt', null, baslik), tanim);
  liste.append(satir);
  return satir;
}


// ---------- 1. Kartlar ----------

function favoriDugmesiniAyarla(dugme, dino) {
  const favoriMu = favoriMi(dino.id);
  dugme.setAttribute('aria-pressed', String(favoriMu));
  dugme.title = favoriMu ? 'Favorilerden çıkar' : 'Favorilere ekle';
}

// Fotoğraf öğesi: img/dinozorlar/ klasöründen, anlamlı alt metniyle
function gorselOlustur(dino, sinif) {
  const resim = elemanOlustur('img', sinif);
  resim.src = dino.gorsel.dosya;
  resim.alt = dino.gorsel.alt;
  resim.width = dino.gorsel.genislik;
  resim.height = dino.gorsel.yukseklik;
  resim.loading = 'lazy'; // Ekranda görünmeyen kartların fotoğrafı sonra yüklenir

  // Çok geniş ya da çok uzun fotoğraflar kesilmesin diye kutuya sığdırılır
  const oran = dino.gorsel.genislik / dino.gorsel.yukseklik;
  if (oran < 1.2 || oran > 2) {
    resim.classList.add('sigdir');
  }
  return resim;
}

function kartOlustur(dino) {
  const kart = elemanOlustur('article', 'dino-kart donem-' + dino.donem.toLocaleLowerCase('tr'));
  kart.dataset.id = dino.id;

  const ust = elemanOlustur('div', 'kart-ust');
  ust.append(
    elemanOlustur('span', 'ornek-no', 'Örnek No. ' + String(dino.ornekNo).padStart(2, '0')),
    elemanOlustur('span', 'damga', dino.donem + ' · ' + dino.beslenme)
  );

  const baslik = elemanOlustur('h2', 'kart-baslik', dino.ad);

  const bilimselAd = elemanOlustur('p', 'bilimsel-ad');
  bilimselAd.append(
    elemanOlustur('i', null, dino.bilimselAd),
    ' · “' + dino.adinAnlami + '”'
  );

  const olculer = elemanOlustur('dl', 'olculer');
  tanimEkle(olculer, 'Uzunluk', boyYazisi(dino.boy));
  tanimEkle(olculer, 'Ağırlık', agirlikYazisi(dino.agirlik));
  tanimEkle(olculer, 'Yaşadığı', zamanOgesi(dino.yasadigiZaman));

  const ozelBilgi = elemanOlustur('p', 'ozel-bilgi');
  ozelBilgi.append(elemanOlustur('strong', null, 'Bu türü özel yapan ne?'), dino.ozelBilgi);

  const fosilYeri = elemanOlustur('p', 'fosil-yeri', 'Fosil bulunan yer: ' + ulkeListesi(dino));

  const dugmeler = elemanOlustur('div', 'kart-dugmeleri');

  const detayDugmesi = elemanOlustur('button', 'btn btn-kucuk', 'Detay');
  detayDugmesi.type = 'button';
  detayDugmesi.dataset.islem = 'detay';
  detayDugmesi.setAttribute('aria-label', dino.ad + ' detayları');

  const haritaBaglantisi = elemanOlustur('a', 'btn btn-ikincil btn-kucuk', 'Haritada göster');
  haritaBaglantisi.href = 'harita.html?dino=' + encodeURIComponent(dino.id);
  haritaBaglantisi.setAttribute('aria-label', dino.ad + ' haritada göster');

  const favoriDugmesi = elemanOlustur('button', 'favori-dugmesi');
  favoriDugmesi.type = 'button';
  favoriDugmesi.dataset.islem = 'favori';
  favoriDugmesi.setAttribute('aria-label', 'Favori: ' + dino.ad);
  favoriDugmesi.append(kalpSimgesi());
  favoriDugmesiniAyarla(favoriDugmesi, dino);

  dugmeler.append(detayDugmesi, haritaBaglantisi, favoriDugmesi);

  kart.append(gorselOlustur(dino, 'kart-gorsel'), ust, baslik, bilimselAd, olculer, ozelBilgi, fosilYeri, dugmeler);
  return kart;
}


// ---------- 2. Arama, filtre ve sıralama ----------

const siralamalar = {
  'en-eski': (a, b) => b.yasadigiZaman.baslangic - a.yasadigiZaman.baslangic,
  'ad': (a, b) => a.ad.localeCompare(b.ad, 'tr'),
  'boy': (a, b) => b.boy - a.boy,
  'agirlik': (a, b) => b.agirlik - a.agirlik,
  'kesif': (a, b) => a.adlandirmaYili - b.adlandirmaYili
};

// Aramada bakılacak bütün metinler tek bir küçük harfli metinde birleştirilir
function aramaMetni(dino) {
  const yerler = dino.fosilYerleri.flatMap((yer) => [yer.yer, yer.ulke, yer.kita]);
  return [dino.ad, dino.bilimselAd, dino.adinAnlami, dino.donem, dino.beslenme, ...yerler]
    .join(' ')
    .toLocaleLowerCase('tr');
}

function favoriSayisiniGoster() {
  favoriSayisi.textContent = '(' + favorileriOku().length + ')';
}

function listeyiGuncelle() {
  const aranan = aramaKutusu.value.trim().toLocaleLowerCase('tr');
  const donem = filtreFormu.elements.donem.value;
  const beslenme = beslenmeSecimi.value;
  const sadeceFavoriler = favoriKutusu.checked;
  const favoriler = favorileriOku();

  const sonuc = tumDinozorlar
    .filter((dino) => !aranan || dino.aramaMetni.includes(aranan))
    .filter((dino) => donem === 'hepsi' || dino.donem === donem)
    .filter((dino) => beslenme === 'hepsi' || dino.beslenme === beslenme)
    .filter((dino) => !sadeceFavoriler || favoriler.includes(dino.id))
    .sort(siralamalar[siralamaSecimi.value]);

  dinoIzgarasi.replaceChildren(...sonuc.map(kartOlustur));

  if (sonuc.length === tumDinozorlar.length) {
    sonucSayisi.textContent = tumDinozorlar.length + ' dinozorun hepsi gösteriliyor.';
  } else {
    sonucSayisi.textContent = tumDinozorlar.length + ' dinozordan ' + sonuc.length + ' tanesi gösteriliyor.';
  }

  if (sonuc.length === 0) {
    const mesaj = sadeceFavoriler && favoriler.length === 0
      ? 'Henüz favori dinozorun yok. Kartlardaki kalp düğmesiyle ekleyebilirsin.'
      : 'Bu ölçütlere uyan dinozor bulunamadı. Aramayı değiştir ya da filtreleri temizle.';
    durumGoster('bos', mesaj);
  } else {
    durumKutusu.replaceChildren();
    durumKutusu.className = 'durum';
  }
}

// Yükleniyor, hata ya da boş sonuç mesajı gösterir
function durumGoster(tur, mesaj, tekrarDene) {
  durumKutusu.className = 'durum durum-' + tur;
  durumKutusu.replaceChildren(elemanOlustur('p', null, mesaj));

  if (tekrarDene) {
    const dugme = elemanOlustur('button', 'btn btn-kucuk', 'Tekrar dene');
    dugme.type = 'button';
    dugme.addEventListener('click', tekrarDene);
    durumKutusu.append(dugme);
  }
}

// Ana sayfadan "dinozorlar.html?donem=Jura" gibi bir bağlantıyla gelinirse filtre hazır seçilir
function adrestekiFiltreyiUygula() {
  const parametreler = new URLSearchParams(location.search);
  const donem = parametreler.get('donem');
  const secenek = filtreFormu.querySelector('input[name="donem"][value="' + CSS.escape(donem || '') + '"]');
  if (secenek) {
    secenek.checked = true;
  }
  if (parametreler.get('favoriler') === '1') {
    favoriKutusu.checked = true;
  }
}

async function sayfayiBaslat() {
  durumGoster('yukleniyor', 'Saha defteri açılıyor, dinozorlar yükleniyor…');
  sonucSayisi.textContent = '';

  try {
    const veri = await dinozorlariYukle();
    tumDinozorlar = veri.map((dino) => ({ ...dino, aramaMetni: aramaMetni(dino) }));
    adrestekiFiltreyiUygula();
    favoriSayisiniGoster();
    listeyiGuncelle();
  } catch (hata) {
    durumGoster('hata', yuklemeHatasiMetni(hata), sayfayiBaslat);
  }
}

// Arama kutusuna her harf yazıldığında liste güncellenir
aramaKutusu.addEventListener('input', listeyiGuncelle);

// Seçim kutuları, dönem düğmeleri ve favori kutusu değişince
filtreFormu.addEventListener('change', listeyiGuncelle);

// Enter'a basılınca sayfa yenilenmesin
filtreFormu.addEventListener('submit', (olay) => {
  olay.preventDefault();
});

// "Filtreleri temizle": form alanları sıfırlandıktan hemen sonra liste yenilenir
filtreFormu.addEventListener('reset', () => {
  setTimeout(listeyiGuncelle);
});


// ---------- 3. Favoriler ve kart düğmeleri ----------

// Bütün kart düğmeleri tek bir dinleyiciyle yakalanır (olay delegasyonu)
dinoIzgarasi.addEventListener('click', (olay) => {
  const dugme = olay.target.closest('button[data-islem]');
  if (!dugme) {
    return;
  }

  const kart = dugme.closest('.dino-kart');
  const dino = tumDinozorlar.find((d) => d.id === kart.dataset.id);

  if (dugme.dataset.islem === 'favori') {
    favoriyiDegistir(dino.id);
    favoriDugmesiniAyarla(dugme, dino);
    favoriSayisiniGoster();
    if (favoriKutusu.checked) {
      listeyiGuncelle();
    }
  } else if (dugme.dataset.islem === 'detay') {
    detayiAc(dino);
  }
});


// ---------- 4. Detay penceresi ----------

function detayBilgileriniDoldur(dino) {
  detayEtiket.textContent = 'Örnek No. ' + String(dino.ornekNo).padStart(2, '0') + ' · ' + dino.donem + ' · ' + dino.beslenme;
  detayBaslik.textContent = dino.ad;
  detayBilimsel.replaceChildren(elemanOlustur('i', null, dino.bilimselAd), ' · “' + dino.adinAnlami + '”');

  const fosilYerleri = dino.fosilYerleri.map((yer) => yer.yer + ' (' + yer.ulke + ')').join('; ');

  detayBilgiler.replaceChildren();
  tanimEkle(detayBilgiler, 'Yaşadığı dönem', dino.donem + ', ' + zamanAraligi(dino.yasadigiZaman) + ' milyon yıl önce');
  tanimEkle(detayBilgiler, 'Uzunluk / ağırlık', boyYazisi(dino.boy) + ' / ' + agirlikYazisi(dino.agirlik));
  tanimEkle(detayBilgiler, 'Adlandırıldığı yıl', String(dino.adlandirmaYili));
  tanimEkle(detayBilgiler, 'Fosil bulunan yerler', fosilYerleri).classList.add('tam-genislik');
  tanimEkle(detayBilgiler, 'Bu türü özel yapan ne?', dino.ozelBilgi).classList.add('tam-genislik');

  detayHarita.href = 'harita.html?dino=' + encodeURIComponent(dino.id);

  // Fotoğraf projeden gelir; altında yazarı ve lisansı yazılır (lisansların istediği atıf)
  detayResim.src = dino.gorsel.dosya;
  detayResim.alt = dino.gorsel.alt;
  detayResim.width = dino.gorsel.genislik;
  detayResim.height = dino.gorsel.yukseklik;

  const kaynakBaglantisi = elemanOlustur('a', null, dino.gorsel.yazar + ', ' + dino.gorsel.lisans);
  kaynakBaglantisi.href = dino.gorsel.kaynak;
  kaynakBaglantisi.target = '_blank';
  kaynakBaglantisi.rel = 'noopener';
  detayGorselKaynak.replaceChildren('Görsel: ', kaynakBaglantisi, ' · Wikimedia Commons');
}

function vikipediYukleniyor() {
  detayKaynak.hidden = true;
  detayVikipedi.className = 'detay-vikipedi durum-yukleniyor';
  detayVikipedi.replaceChildren(elemanOlustur('p', null, 'Vikipedi\'den bilgi getiriliyor…'));
}

function vikipediGoster(dino, ozet) {
  detayVikipedi.className = 'detay-vikipedi';
  detayVikipedi.replaceChildren(elemanOlustur('p', null, ozet.metin));

  if (ozet.dil === 'en') {
    detayVikipedi.append(elemanOlustur('p', 'dipnot', 'Bu dinozorun Türkçe Vikipedi sayfası yok; özet İngilizce Vikipedi\'den alındı.'));
  }

  detayKaynak.href = ozet.sayfaAdresi;
  detayKaynak.hidden = false;
}

function vikipediHatasi(dino, hata) {
  detayVikipedi.className = 'detay-vikipedi durum-hata';
  const dugme = elemanOlustur('button', 'btn btn-kucuk', 'Tekrar dene');
  dugme.type = 'button';
  dugme.addEventListener('click', () => detayiAc(dino));
  detayVikipedi.replaceChildren(elemanOlustur('p', null, hata.message), dugme);
}

async function detayiAc(dino) {
  acikDetayId = dino.id;
  detayBilgileriniDoldur(dino);
  vikipediYukleniyor();

  if (!detayPenceresi.open) {
    detayPenceresi.showModal();
  }

  try {
    const ozet = await vikipediOzetiGetir(dino.wikipedia, dino.wikipediaDili);
    // Bilgi gelene kadar kullanıcı başka bir dinozoru açtıysa eski sonuç gösterilmez
    if (acikDetayId === dino.id) {
      vikipediGoster(dino, ozet);
    }
  } catch (hata) {
    if (acikDetayId === dino.id) {
      vikipediHatasi(dino, hata);
    }
  }
}

detayKapat.addEventListener('click', () => detayPenceresi.close());

// Pencerenin dışındaki karartılmış alana tıklanınca kapanır
detayPenceresi.addEventListener('click', (olay) => {
  if (olay.target === detayPenceresi) {
    detayPenceresi.close();
  }
});

detayPenceresi.addEventListener('close', () => {
  acikDetayId = null;
});


sayfayiBaslat();
