// DinoAtlas: birden fazla sayfanın kullandığı arayüz yardımcıları.
// Hepsi öğeleri createElement ile oluşturur; metinler her zaman textContent ile yazılır.

// Yeni bir HTML öğesi oluşturur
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

// "Örnek No. 07" gibi, defterdeki örnek numarası
function ornekNoYazisi(dino) {
  return 'Örnek No. ' + String(dino.ornekNo).padStart(2, '0');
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

// Uzunluk, ağırlık ve yaşadığı zamanı gösteren ölçü listesi
function olculerOlustur(dino) {
  const olculer = elemanOlustur('dl', 'olculer');
  tanimEkle(olculer, 'Uzunluk', boyYazisi(dino.boy));
  tanimEkle(olculer, 'Ağırlık', agirlikYazisi(dino.agirlik));
  tanimEkle(olculer, 'Yaşadığı', zamanOgesi(dino.yasadigiZaman));
  return olculer;
}

// Fotoğraf öğesi: img/dinozorlar/ klasöründen, anlamlı alt metniyle
function gorselOlustur(dino, sinif) {
  const resim = elemanOlustur('img', sinif);
  resim.src = dino.gorsel.dosya;
  resim.alt = dino.gorsel.alt;
  resim.width = dino.gorsel.genislik;
  resim.height = dino.gorsel.yukseklik;
  resim.loading = 'lazy'; // Ekranda görünmeyen fotoğraflar sonra yüklenir

  // Çok geniş ya da çok uzun fotoğraflar kesilmesin diye kutuya sığdırılır
  const oran = dino.gorsel.genislik / dino.gorsel.yukseklik;
  if (oran < 1.2 || oran > 2) {
    resim.classList.add('sigdir');
  }
  return resim;
}

// Fotoğrafın altına yazılan atıf: "Görsel: yazar, lisans · Wikimedia Commons"
// (CC BY ve CC BY-SA lisansları, fotoğrafın sahibinin adının yazılmasını ister)
function gorselAtfiOlustur(dino) {
  const baglanti = elemanOlustur('a', null, dino.gorsel.yazar + ', ' + dino.gorsel.lisans);
  baglanti.href = dino.gorsel.kaynak;
  baglanti.target = '_blank';
  baglanti.rel = 'noopener';
  return ['Görsel: ', baglanti, ' · Wikimedia Commons'];
}

// Yükleniyor, hata ya da bilgi mesajı gösterir; istenirse "Tekrar dene" düğmesi ekler
function durumGoster(kutu, tur, mesaj, tekrarDene) {
  kutu.className = 'durum durum-' + tur;
  kutu.replaceChildren(elemanOlustur('p', null, mesaj));

  if (tekrarDene) {
    const dugme = elemanOlustur('button', 'btn btn-kucuk', 'Tekrar dene');
    dugme.type = 'button';
    dugme.addEventListener('click', tekrarDene);
    kutu.append(dugme);
  }
}

function durumuTemizle(kutu) {
  kutu.className = 'durum';
  kutu.replaceChildren();
}
