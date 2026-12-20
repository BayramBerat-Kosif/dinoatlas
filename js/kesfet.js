// Keşfet sayfası:
// 1. Zaman Tüneli: her dinozor, yaşadığı zaman aralığı boyunca bir çubuk
// 2. "Aynı zamanda yaşadılar mı?": iki dinozor arasındaki zaman farkını hesaplar
// 3. Boy Karşılaştırıcı: dinozorların uzunluğunu otobüs, zürafa ve insanla aynı ölçekte gösterir
// (elemanOlustur, durumGoster gibi ortak yardımcılar js/arayuz.js dosyasında)

// Zaman ekseninin iki ucu (milyon yıl önce): Trias'ın başı ve Kretase'nin sonu
const EKSEN_BASI = 252;
const EKSEN_SONU = 66;

// Cetveldeki karşılaştırma nesneleri (metre)
const KARSILASTIRMALAR = [
  { id: 'otobus', ad: 'Şehir otobüsü', olcu: 12, olcuAdi: 'uzunluk' },
  { id: 'zurafa', ad: 'Zürafa', olcu: 5.5, olcuAdi: 'boy' },
  { id: 'insan', ad: 'İnsan', olcu: 1.75, olcuAdi: 'boy' }
];
const INSAN_BOYU = 1.75;
const OTOBUS_UZUNLUGU = 12;

const SECIM_ANAHTARI = 'dinoatlas-karsilastirma'; // localStorage: son seçilen dinozorlar

const tunelDurum = document.querySelector('#tunel-durum');
const tunelSatirlari = document.querySelector('#tunel-satirlari');
const ayniZamanFormu = document.querySelector('#ayni-zaman-formu');
const zamanSecim1 = document.querySelector('#zaman-dino-1');
const zamanSecim2 = document.querySelector('#zaman-dino-2');
const ayniZamanSonucu = document.querySelector('#ayni-zaman-sonucu');
const boyFormu = document.querySelector('#boy-formu');
const boySecim1 = document.querySelector('#boy-dino-1');
const boySecim2 = document.querySelector('#boy-dino-2');
const boySonucu = document.querySelector('#boy-sonucu');
const cetvelOlcegi = document.querySelector('#cetvel-olcegi');
const cetvelSatirlari = document.querySelector('#cetvel-satirlari');

let dinozorlar = [];
const birOndalik = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });

function dinoBul(id) {
  return dinozorlar.find((dino) => dino.id === id);
}

// Seçim kutusunu dinozor adlarıyla doldurur (alfabetik)
function secenekleriDoldur(secimKutusu) {
  const sirali = [...dinozorlar].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  for (const dino of sirali) {
    const secenek = elemanOlustur('option', null, dino.ad);
    secenek.value = dino.id;
    secimKutusu.append(secenek);
  }
}


// ---------- 1. Zaman Tüneli ----------

// "X milyon yıl önce" değerini eksende yüzdeye çevirir (252 → %0, 66 → %100)
function eksenYuzdesi(milyonYil) {
  return ((EKSEN_BASI - milyonYil) / (EKSEN_BASI - EKSEN_SONU)) * 100;
}

function tunelSatiriOlustur(dino) {
  const satir = elemanOlustur('li', 'tunel-satiri donem-' + dino.donem.toLocaleLowerCase('tr'));
  satir.dataset.dino = dino.id;

  const bas = eksenYuzdesi(dino.yasadigiZaman.baslangic);
  const son = eksenYuzdesi(dino.yasadigiZaman.bitis);

  const cubuk = elemanOlustur('span', 'tunel-cubugu');
  cubuk.style.left = bas + '%';
  cubuk.style.width = (son - bas) + '%';

  // Ad, çubuk soldaysa çubuğun sağına, sağdaysa soluna yazılır; böylece eksenin dışına taşmaz
  const etiket = elemanOlustur('a', 'tunel-etiketi');
  etiket.href = 'dinozorlar.html?ara=' + encodeURIComponent(dino.ad);
  etiket.append(dino.ad + ' ', elemanOlustur('span', 'tunel-zamani', zamanAraligi(dino.yasadigiZaman) + ' myö'));
  if ((bas + son) / 2 < 60) {
    etiket.style.left = 'calc(' + son + '% + 0.5rem)';
  } else {
    etiket.style.right = 'calc(' + (100 - bas) + '% + 0.5rem)';
    etiket.classList.add('sola');
  }

  satir.append(cubuk, etiket);
  return satir;
}

function zamanTuneliniOlustur() {
  // En eski dinozor en üstte
  const sirali = [...dinozorlar].sort((a, b) => b.yasadigiZaman.baslangic - a.yasadigiZaman.baslangic);
  tunelSatirlari.replaceChildren(...sirali.map(tunelSatiriOlustur));
}


// ---------- 2. Aynı zamanda yaşadılar mı? ----------

function ayniZamanHesapla() {
  const a = dinoBul(zamanSecim1.value);
  const b = dinoBul(zamanSecim2.value);

  // Seçilen iki dinozor zaman tünelinde vurgulanır
  for (const satir of tunelSatirlari.children) {
    satir.classList.toggle('secili', satir.dataset.dino === a.id || satir.dataset.dino === b.id);
  }

  if (a === b) {
    ayniZamanSonucu.textContent = 'İki kutuda da aynı dinozor seçili. Karşılaştırmak için başka bir dinozor seç.';
    ayniZamanSonucu.className = 'ayni-zaman-sonucu';
    return;
  }

  // Zamanlar "milyon yıl önce" olduğu için büyük sayı daha eski demek
  const eski = a.yasadigiZaman.baslangic >= b.yasadigiZaman.baslangic ? a : b;
  const yeni = eski === a ? b : a;
  const ortakSure = Math.min(a.yasadigiZaman.baslangic, b.yasadigiZaman.baslangic) - Math.max(a.yasadigiZaman.bitis, b.yasadigiZaman.bitis);

  if (ortakSure > 0) {
    const ortakKita = a.fosilYerleri.some((y1) => b.fosilYerleri.some((y2) => y1.kita === y2.kita));
    let metin = 'Evet! ' + a.ad + ' ve ' + b.ad + ' yaklaşık ' + birOndalik.format(ortakSure) + ' milyon yıl boyunca aynı zamanda yaşadı.';
    metin += ortakKita
      ? ' Fosilleri aynı kıtada bulunduğu için karşılaşmış bile olabilirler.'
      : ' Ama fosilleri farklı kıtalarda bulundu; büyük ihtimalle hiç karşılaşmadılar.';
    ayniZamanSonucu.textContent = metin;
    ayniZamanSonucu.className = 'ayni-zaman-sonucu evet';
    return;
  }

  const fark = eski.yasadigiZaman.bitis - yeni.yasadigiZaman.baslangic;
  let metin = 'Hayır. ' + eski.ad + ' ile ' + yeni.ad + ' arasında yaklaşık ' + birOndalik.format(fark) + ' milyon yıl var.';
  // Yeni olanın soyu tükeneli geçen süre: o dinozor ile bizim aramızdaki zaman
  if (fark > yeni.yasadigiZaman.bitis) {
    metin += ' Bu, ' + yeni.ad + ' ile bizim aramızdaki ' + birOndalik.format(yeni.yasadigiZaman.bitis) + ' milyon yıldan bile fazla!';
  }
  ayniZamanSonucu.textContent = metin;
  ayniZamanSonucu.className = 'ayni-zaman-sonucu hayir';
}


// ---------- 3. Boy Karşılaştırıcı ----------

// Cetvel satırları bir kez oluşturulur, sonra yalnızca genişlikleri değişir (böylece geçiş animasyonu çalışır)
const cetvelSatirlariHaritasi = {};

function cetvelSatiriOlustur(anahtar, ikonId) {
  const satir = elemanOlustur('li', 'cetvel-satiri');
  const etiket = elemanOlustur('div', 'cetvel-etiketi');
  const ikon = elemanOlustur('span', 'cetvel-ikonu');
  if (ikonId) {
    ikon.append(document.querySelector('#' + ikonId).content.cloneNode(true));
  }
  const ad = elemanOlustur('span', 'cetvel-adi');
  const olcu = elemanOlustur('span', 'cetvel-olcusu');
  etiket.append(ikon, ad, olcu);

  const iz = elemanOlustur('div', 'cetvel-izi');
  const cubuk = elemanOlustur('span', 'cetvel-cubugu');
  iz.append(cubuk);

  satir.append(etiket, iz);
  cetvelSatirlari.append(satir);
  cetvelSatirlariHaritasi[anahtar] = { satir, ikon, ad, olcu, cubuk };
}

function cetveliKur() {
  cetvelSatiriOlustur('dino1');
  cetvelSatiriOlustur('dino2');
  for (const nesne of KARSILASTIRMALAR) {
    cetvelSatiriOlustur(nesne.id, 'ikon-' + nesne.id);
    const parcalar = cetvelSatirlariHaritasi[nesne.id];
    parcalar.satir.classList.add('karsilastirma');
    parcalar.ad.textContent = nesne.ad;
    parcalar.olcu.textContent = boyYazisi(nesne.olcu) + ' ' + nesne.olcuAdi;
  }
}

// Cetvelin sonu: en uzun ölçü, 5 metrenin katına yuvarlanır
function cetvelUzunlugu(olculer) {
  return Math.ceil(Math.max(...olculer) / 5) * 5;
}

function olcegiCiz(uzunluk) {
  // Adım, cetvelin uzunluğunu tam bölsün ki son işaret cetvelin ucuna denk gelsin
  const adim = uzunluk <= 10 ? 1 : (uzunluk <= 20 && uzunluk % 2 === 0 ? 2 : 5);
  const isaretler = [];
  for (let metre = 0; metre <= uzunluk; metre += adim) {
    const isaret = elemanOlustur('span', null, metre + (metre === 0 ? '' : ' m'));
    isaret.style.left = (metre / uzunluk) * 100 + '%';
    isaretler.push(isaret);
  }
  cetvelOlcegi.replaceChildren(...isaretler);
}

function dinoSatiriniDoldur(anahtar, dino) {
  const parcalar = cetvelSatirlariHaritasi[anahtar];
  parcalar.satir.hidden = !dino;
  if (!dino) {
    return;
  }
  parcalar.satir.className = 'cetvel-satiri donem-' + dino.donem.toLocaleLowerCase('tr');
  const resim = gorselOlustur(dino, 'cetvel-resmi');
  resim.alt = '';
  parcalar.ikon.replaceChildren(resim);
  parcalar.ad.textContent = dino.ad;
  parcalar.olcu.textContent = boyYazisi(dino.boy) + ' uzunluk';
}

// Türkçe ayrılma eki: "Eoraptor'dan", "Tyrannosaurus rex'ten", "Velociraptor'dan"
// Son ünlü kalın (a, ı, o, u) ise -dan/-tan, ince ise -den/-ten; sert ünsüzle bitiyorsa d yerine t gelir
function ayrilmaEki(ad) {
  const kucuk = ad.toLocaleLowerCase('tr');
  const sonUnlu = [...kucuk].reverse().find((harf) => 'aıoueiöü'.includes(harf));
  const unlu = 'aıou'.includes(sonUnlu) ? 'a' : 'e';
  const unsuz = 'fstkçşhpx'.includes(kucuk.at(-1)) ? 't' : 'd';
  return ad + '\'' + unsuz + unlu + 'n';
}

// "Tyrannosaurus rex burnundan kuyruğuna 12,3 metre: ..." cümlesi
function boyCumlesi(dino) {
  const insan = dino.boy / INSAN_BOYU;
  const otobus = dino.boy / OTOBUS_UZUNLUGU;
  let cumle = dino.ad + ' burnundan kuyruğuna ' + boyYazisi(dino.boy) + '. ';

  if (otobus >= 1.15) {
    cumle += 'Bu, uç uca dizilmiş yaklaşık ' + birOndalik.format(otobus) + ' şehir otobüsü ya da yere uzanmış ' + Math.round(insan) + ' insan demek.';
  } else if (otobus >= 0.9) {
    cumle += 'Aşağı yukarı bir şehir otobüsü uzunluğunda; yere uzanmış ' + Math.round(insan) + ' insan demek.';
  } else if (insan >= 1.3) {
    cumle += 'Yere uç uca uzanmış yaklaşık ' + Math.round(insan) + ' insan kadar.';
  } else if (insan >= 0.9) {
    cumle += 'Aşağı yukarı bir insanın boyu kadar; ama bu uzunluğun çoğu kuyruk.';
  } else {
    cumle += 'Bir insanın boyundan bile kısa.';
  }
  return cumle;
}

function boyKarsilastir() {
  const bir = dinoBul(boySecim1.value);
  const iki = boySecim2.value ? dinoBul(boySecim2.value) : null;

  dinoSatiriniDoldur('dino1', bir);
  dinoSatiriniDoldur('dino2', iki);

  const olculer = [bir.boy, ...KARSILASTIRMALAR.map((n) => n.olcu)];
  if (iki) {
    olculer.push(iki.boy);
  }
  const uzunluk = cetvelUzunlugu(olculer);
  olcegiCiz(uzunluk);

  // Her çubuğun genişliği = ölçüsü / cetvel uzunluğu
  const genislikVer = (anahtar, metre) => {
    cetvelSatirlariHaritasi[anahtar].cubuk.style.width = (metre / uzunluk) * 100 + '%';
  };
  genislikVer('dino1', bir.boy);
  if (iki) {
    genislikVer('dino2', iki.boy);
  }
  for (const nesne of KARSILASTIRMALAR) {
    genislikVer(nesne.id, nesne.olcu);
  }

  let metin = boyCumlesi(bir);
  if (iki && iki !== bir) {
    const uzun = bir.boy >= iki.boy ? bir : iki;
    const kisa = uzun === bir ? iki : bir;
    metin += ' ' + uzun.ad + ', ' + ayrilmaEki(kisa.ad) + ' yaklaşık ' + birOndalik.format(uzun.boy / kisa.boy) + ' kat uzun.';
  }
  boySonucu.textContent = metin;

  // Son seçim saklanır; sayfa yeniden açılınca aynı dinozorlar gelir
  localStorage.setItem(SECIM_ANAHTARI, JSON.stringify({ bir: bir.id, iki: iki ? iki.id : '' }));
}

function kayitliSecimiOku() {
  try {
    return JSON.parse(localStorage.getItem(SECIM_ANAHTARI)) || {};
  } catch {
    return {};
  }
}


// ---------- 4. Başlangıç ve olaylar ----------

async function kesfetSayfasiniBaslat() {
  durumGoster(tunelDurum, 'yukleniyor', 'Zaman tüneli hazırlanıyor…');
  try {
    dinozorlar = await dinozorlariYukle();
  } catch (hata) {
    durumGoster(tunelDurum, 'hata', yuklemeHatasiMetni(hata), kesfetSayfasiniBaslat);
    return;
  }
  durumuTemizle(tunelDurum);

  zamanTuneliniOlustur();
  secenekleriDoldur(zamanSecim1);
  secenekleriDoldur(zamanSecim2);
  zamanSecim1.value = 'stegosaurus';
  zamanSecim2.value = 'tyrannosaurus';
  ayniZamanHesapla();

  secenekleriDoldur(boySecim1);
  secenekleriDoldur(boySecim2);
  const kayitli = kayitliSecimiOku();
  boySecim1.value = dinoBul(kayitli.bir) ? kayitli.bir : 'tyrannosaurus';
  boySecim2.value = dinoBul(kayitli.iki) ? kayitli.iki : '';
  cetveliKur();
  boyKarsilastir();
}

ayniZamanFormu.addEventListener('change', ayniZamanHesapla);
boyFormu.addEventListener('change', boyKarsilastir);

// Formlarda gönder düğmesi yok, ama Enter'a basılınca sayfa yenilenmesin
ayniZamanFormu.addEventListener('submit', (olay) => olay.preventDefault());
boyFormu.addEventListener('submit', (olay) => olay.preventDefault());

kesfetSayfasiniBaslat();
