// Ana sayfa:
// 1. Günün dinozoru: her gün sıradaki dinozor, fotoğrafı ve Vikipedi özetiyle
// 2. "Rastgele bir dinozor göster" ve "Günün dinozoruna dön" düğmeleri
// 3. Dönem kartlarındaki dinozor sayıları
// (elemanOlustur, olculerOlustur, durumGoster gibi ortak yardımcılar js/arayuz.js dosyasında)

const gununDurum = document.querySelector('#gunun-durum');
const gununIcerik = document.querySelector('#gunun-icerik');
const gununTarih = document.querySelector('#gunun-tarih');
const rastgeleDugme = document.querySelector('#rastgele-dugme');
const gununeDonDugme = document.querySelector('#gunune-don-dugme');

const tarihBicimi = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

let dinozorlar = [];
let gununDinozoru = null;
let gosterilenId = null; // Ekrandaki dinozor; geç gelen Vikipedi cevabı başka dinozorun yerine yazılmasın diye


// ---------- 1. Günün dinozoru ----------

// Bugünün tarihinden bir sıra numarası üretir.
// Gün numarası her gece bir artar, böylece her gün listedeki sıradaki dinozor gelir.
function gununSirasi(adet) {
  const bugun = new Date();
  const gunNumarasi = Math.floor(Date.UTC(bugun.getFullYear(), bugun.getMonth(), bugun.getDate()) / 86400000);
  return gunNumarasi % adet;
}

function gununKartiniOlustur(dino, rastgeleMi) {
  const kart = elemanOlustur('article', 'gunun-kart donem-' + dino.donem.toLocaleLowerCase('tr'));

  // Sol: fotoğraf ve atıf
  const figur = elemanOlustur('figure', 'gunun-gorsel');
  const resim = gorselOlustur(dino);
  resim.loading = 'eager'; // Sayfanın üst kısmında olduğu için hemen yüklensin
  const atif = elemanOlustur('figcaption');
  atif.append(...gorselAtfiOlustur(dino));
  figur.append(resim, atif);

  // Sağ: bilgiler
  const metin = elemanOlustur('div', 'gunun-metin');

  const ust = elemanOlustur('div', 'kart-ust');
  ust.append(
    elemanOlustur('span', 'ornek-no', rastgeleMi ? 'Rastgele seçim · ' + ornekNoYazisi(dino) : ornekNoYazisi(dino)),
    elemanOlustur('span', 'damga', dino.donem + ' · ' + dino.beslenme)
  );

  const baslik = elemanOlustur('h3', 'kart-baslik', dino.ad);
  const bilimsel = elemanOlustur('p', 'bilimsel-ad');
  bilimsel.append(elemanOlustur('i', null, dino.bilimselAd), ' · “' + dino.adinAnlami + '”');

  const ozelBilgi = elemanOlustur('p', 'ozel-bilgi');
  ozelBilgi.append(elemanOlustur('strong', null, 'Bu türü özel yapan ne?'), dino.ozelBilgi);

  const vikipediKutusu = elemanOlustur('div', 'gunun-vikipedi');
  vikipediKutusu.setAttribute('aria-live', 'polite');

  const dugmeler = elemanOlustur('div', 'kart-dugmeleri');
  const kartBaglantisi = elemanOlustur('a', 'btn btn-kucuk', 'Kartını gör');
  kartBaglantisi.href = 'dinozorlar.html?ara=' + encodeURIComponent(dino.ad);
  const haritaBaglantisi = elemanOlustur('a', 'btn btn-kucuk btn-ikincil', 'Haritada göster');
  haritaBaglantisi.href = 'harita.html?dino=' + encodeURIComponent(dino.id);
  dugmeler.append(kartBaglantisi, haritaBaglantisi);

  metin.append(ust, baslik, bilimsel, olculerOlustur(dino), ozelBilgi, vikipediKutusu, dugmeler);
  kart.append(figur, metin);

  return { kart, vikipediKutusu };
}

// Vikipedi özetini fetch ile çeker; beklerken ve hata olursa bunu ekranda gösterir
async function vikipediOzetiniGoster(dino, kutu) {
  durumGoster(kutu, 'yukleniyor', 'Vikipedi\'den bilgi getiriliyor…');

  try {
    const ozet = await vikipediOzetiGetir(dino.wikipedia, dino.wikipediaDili);
    if (gosterilenId !== dino.id) {
      return; // Bu arada başka bir dinozora geçildi
    }

    const devami = elemanOlustur('a', null, ozet.dil === 'en' ? 'İngilizce Vikipedi\'de devamını oku' : 'Vikipedi\'de devamını oku');
    devami.href = ozet.sayfaAdresi;
    devami.target = '_blank';
    devami.rel = 'noopener';

    kutu.className = 'gunun-vikipedi';
    kutu.replaceChildren(elemanOlustur('p', 'vikipedi-metni', ozet.metin), devami);
  } catch (hata) {
    if (gosterilenId === dino.id) {
      durumGoster(kutu, 'hata', hata.message, () => vikipediOzetiniGoster(dino, kutu));
    }
  }
}

function dinozoruGoster(dino, rastgeleMi) {
  gosterilenId = dino.id;
  const { kart, vikipediKutusu } = gununKartiniOlustur(dino, rastgeleMi);
  gununIcerik.replaceChildren(kart);
  gununeDonDugme.hidden = !rastgeleMi;
  vikipediOzetiniGoster(dino, vikipediKutusu);
}

// Ekrandakinden farklı, rastgele bir dinozor seçer
function rastgeleDinozorSec() {
  const digerleri = dinozorlar.filter((dino) => dino.id !== gosterilenId);
  return digerleri[Math.floor(Math.random() * digerleri.length)];
}


// ---------- 2. Dönem sayıları ----------

// "Trias dinozorları (4)" gibi; sayı veriden hesaplanır, elle yazılmaz
function donemSayilariniYaz() {
  document.querySelectorAll('[data-donem-sayisi]').forEach((yer) => {
    const sayi = dinozorlar.filter((dino) => dino.donem === yer.dataset.donemSayisi).length;
    yer.textContent = '(' + sayi + ')';
  });
}


// ---------- 3. Başlangıç ve olaylar ----------

async function anasayfayiBaslat() {
  gununTarih.textContent = tarihBicimi.format(new Date());
  durumGoster(gununDurum, 'yukleniyor', 'Günün dinozoru defterden çıkarılıyor…');

  try {
    dinozorlar = await dinozorlariYukle();
  } catch (hata) {
    durumGoster(gununDurum, 'hata', yuklemeHatasiMetni(hata), anasayfayiBaslat);
    return;
  }

  durumuTemizle(gununDurum);
  gununDinozoru = dinozorlar[gununSirasi(dinozorlar.length)];
  dinozoruGoster(gununDinozoru, false);
  donemSayilariniYaz();
  rastgeleDugme.disabled = false;
}

rastgeleDugme.addEventListener('click', () => {
  dinozoruGoster(rastgeleDinozorSec(), true);
});

gununeDonDugme.addEventListener('click', () => {
  dinozoruGoster(gununDinozoru, false);
  rastgeleDugme.focus(); // Basılan düğme gizlendi; klavye odağı kaybolmasın
});

anasayfayiBaslat();
