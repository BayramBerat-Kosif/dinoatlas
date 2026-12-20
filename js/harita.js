// Fosil Haritası:
// 1. Kara parçalarını data/dunya.json dosyasından SVG olarak çizme (harita kütüphanesi kullanılmadı)
// 2. Fosil yerlerini işaretleme; birbirine çok yakın yerleri tek işarette toplama
// 3. Dönem filtresi, Kuzey Amerika yakınlaştırması ve "Seçilen yer" paneli
// 4. Kıtalara göre liste ve "harita.html?dino=<id>" bağlantısı
// (elemanOlustur, gorselOlustur, durumGoster gibi ortak yardımcılar js/arayuz.js dosyasında)

const SVG_ADRESI = 'http://www.w3.org/2000/svg';
const DUNYA_VERISI = 'data/dunya.json';

// İki görünüm: SVG'nin viewBox değeri (x, y, genişlik, yükseklik), ikisi de 2:1 oranında
const GORUNUMLER = {
  dunya: { x: 0, y: 0, g: 1000, y2: 500 },
  kuzeyAmerika: { x: 146.1, y: 102.2, g: 104, y2: 52 } // Batı ABD ve Kanada: 53° K ile 34,5° K arası
};

// Ekranda birbirine bu kadar pikselden yakın düşen fosil yerleri tek işarette toplanır
const BIRLESME_PIKSELI = 22;

const KITALAR = ['Kuzey Amerika', 'Güney Amerika', 'Avrupa', 'Afrika', 'Asya', 'Avustralya', 'Antarktika'];

const harita = document.querySelector('#harita');
const haritaSvg = document.querySelector('#harita-svg');
const isaretKatmani = document.querySelector('#isaretler');
const haritaDurum = document.querySelector('#harita-durum');
const haritaOzeti = document.querySelector('#harita-ozeti');
const yakinlastirDugme = document.querySelector('#yakinlastir-dugme');
const donemSecenekleri = document.querySelectorAll('input[name="harita-donem"]');
const secilenBaslik = document.querySelector('#secilen-baslik');
const secilenIpucu = document.querySelector('.secilen-ipucu');
const secilenListe = document.querySelector('#secilen-liste');
const kitaListesi = document.querySelector('#kita-listesi');

let dinozorlar = [];
let secilenDonem = 'hepsi';
let gorunum = GORUNUMLER.dunya;
let vurguluDinoId = null; // ?dino= ile gelinen ya da listeden seçilen dinozor


// ---------- 1. Haritayı çizme ----------

// Enlem ve boylamı harita birimine çevirir (eşdikdörtgen projeksiyon: 1000 x 500)
function haritaKonumu(enlem, boylam) {
  return {
    x: ((boylam + 180) / 360) * 1000,
    y: ((90 - enlem) / 180) * 500
  };
}

function svgOlustur(etiket, ozellikler) {
  const eleman = document.createElementNS(SVG_ADRESI, etiket);
  for (const [ad, deger] of Object.entries(ozellikler)) {
    eleman.setAttribute(ad, deger);
  }
  return eleman;
}

async function dunyaVerisiniYukle() {
  const yanit = await fetch(DUNYA_VERISI);
  if (!yanit.ok) {
    throw new Error('Harita verisi alınamadı (HTTP ' + yanit.status + ').');
  }
  return yanit.json();
}

function haritayiCiz(dunya) {
  // Enlem-boylam ızgarası: 30 derecede bir kalın, arada 10 derecede bir ince (inceler yalnızca yakınlaştırınca görünür)
  const izgara = svgOlustur('g', { class: 'izgara', 'aria-hidden': 'true' });
  for (let boylam = -170; boylam < 180; boylam += 10) {
    const { x } = haritaKonumu(0, boylam);
    izgara.append(svgOlustur('line', { x1: x, y1: 0, x2: x, y2: 500, class: boylam % 30 === 0 ? 'kalin' : 'ince' }));
  }
  for (let enlem = -80; enlem <= 80; enlem += 10) {
    const { y } = haritaKonumu(enlem, 0);
    const sinif = enlem === 0 ? 'ekvator' : (enlem % 30 === 0 ? 'kalin' : 'ince');
    izgara.append(svgOlustur('line', { x1: 0, y1: y, x2: 1000, y2: y, class: sinif }));
  }

  const kara = svgOlustur('path', { class: 'kara', d: dunya.kara });
  const sinirlar = svgOlustur('path', { class: 'sinirlar', d: dunya.sinirlar, 'aria-hidden': 'true' });
  const eyaletler = svgOlustur('path', { class: 'eyaletler', d: dunya.eyaletler, 'aria-hidden': 'true' });

  // Dünya görünümünde Kuzey Amerika'nın kalabalık bölgesini çevreleyen kesik çizgili çerçeve
  const na = GORUNUMLER.kuzeyAmerika;
  const cerceve = svgOlustur('g', { class: 'yakinlastirma-alani' });
  cerceve.append(
    svgOlustur('rect', { x: na.x, y: na.y, width: na.g, height: na.y2 }),
    svgOlustur('text', { x: na.x, y: na.y - 5 })
  );
  cerceve.lastChild.textContent = 'Yakınlaştır';
  cerceve.addEventListener('click', () => gorunumuDegistir(GORUNUMLER.kuzeyAmerika));

  // Yakınlaştırılmış görünümde yön bulmak için ülke adları
  const ulkeAdlari = svgOlustur('g', { class: 'ulke-adlari', 'aria-hidden': 'true' });
  for (const [ad, enlem, boylam] of [['ABD', 45.2, -100.5], ['KANADA', 51.9, -97]]) {
    const { x, y } = haritaKonumu(enlem, boylam);
    const yazi = svgOlustur('text', { x, y });
    yazi.textContent = ad;
    ulkeAdlari.append(yazi);
  }

  haritaSvg.append(izgara, kara, sinirlar, eyaletler, ulkeAdlari, cerceve);
}


// ---------- 2. Fosil işaretleri ----------

// Seçilen döneme uyan her fosil yeri için bir nokta: { dino, yer, x, y }
function fosilNoktalari() {
  const noktalar = [];
  for (const dino of dinozorlar) {
    if (secilenDonem !== 'hepsi' && dino.donem !== secilenDonem) {
      continue;
    }
    for (const yer of dino.fosilYerleri) {
      noktalar.push({ dino, yer, ...haritaKonumu(yer.enlem, yer.boylam) });
    }
  }
  return noktalar;
}

// Birbirine "birlesme" uzaklığından yakın noktaları tek grupta toplar.
// Her nokta, merkezi yeterince yakın olan ilk gruba girer; yoksa yeni grup açar.
function noktalariGrupla(noktalar, uzaklik) {
  const gruplar = [];
  for (const nokta of noktalar) {
    const grup = gruplar.find((g) => Math.hypot(g.x - nokta.x, g.y - nokta.y) < uzaklik);
    if (grup) {
      grup.noktalar.push(nokta);
      grup.x = grup.noktalar.reduce((t, n) => t + n.x, 0) / grup.noktalar.length;
      grup.y = grup.noktalar.reduce((t, n) => t + n.y, 0) / grup.noktalar.length;
    } else {
      gruplar.push({ x: nokta.x, y: nokta.y, noktalar: [nokta] });
    }
  }
  return gruplar;
}

// Grubun dinozorları (her biri bir kez)
function grubunDinozorlari(grup) {
  return [...new Set(grup.noktalar.map((n) => n.dino))];
}

function gorunumdeMi(x, y) {
  return x >= gorunum.x && x <= gorunum.x + gorunum.g && y >= gorunum.y && y <= gorunum.y + gorunum.y2;
}

function isaretOlustur(grup) {
  const dinolar = grubunDinozorlari(grup);
  const donemler = new Set(dinolar.map((d) => d.donem));

  const isaret = elemanOlustur('button', 'isaret');
  isaret.type = 'button';

  // Dünya görünümündeki bölge işareti: tıklanınca Kuzey Amerika yakınlaşır
  if (grup.bolge) {
    isaret.classList.add('bolge', 'coklu', donemler.size === 1 ? 'donem-' + dinolar[0].donem.toLocaleLowerCase('tr') : 'karisik');
    isaret.textContent = dinolar.length;
    isaret.style.left = ((grup.x - gorunum.x) / gorunum.g) * 100 + '%';
    isaret.style.top = ((grup.y - gorunum.y) / gorunum.y2) * 100 + '%';
    isaret.setAttribute('aria-label', dinolar.length + ' dinozor, Batı Kuzey Amerika. Yakınlaştırmak için tıkla.');
    if (vurguluDinoId && dinolar.some((d) => d.id === vurguluDinoId)) {
      isaret.classList.add('vurgu');
    }
    isaret.addEventListener('click', () => gorunumuDegistir(GORUNUMLER.kuzeyAmerika));
    return isaret;
  }

  // Tek dönemse o dönemin rengi, farklı dönemler karışıksa mürekkep rengi
  isaret.classList.add(donemler.size === 1 ? 'donem-' + dinolar[0].donem.toLocaleLowerCase('tr') : 'karisik');
  if (dinolar.length > 1) {
    isaret.classList.add('coklu');
    isaret.textContent = dinolar.length;
  }
  if (vurguluDinoId && dinolar.some((d) => d.id === vurguluDinoId)) {
    isaret.classList.add('vurgu');
  }

  // Konum yüzde olarak verilir; böylece harita büyüyüp küçülse de işaret yerinde kalır
  isaret.style.left = ((grup.x - gorunum.x) / gorunum.g) * 100 + '%';
  isaret.style.top = ((grup.y - gorunum.y) / gorunum.y2) * 100 + '%';

  const yerAdlari = [...new Set(grup.noktalar.map((n) => n.yer.yer))].join(', ');
  // Ad, işaretin üstünde görünen sayıyla başlar (ör. "3 dinozor, Trossingen…")
  const sayiYazisi = dinolar.length > 1 ? dinolar.length + ' dinozor, ' : '';
  isaret.setAttribute('aria-label', sayiYazisi + yerAdlari + ': ' + dinolar.map((d) => d.ad).join(', '));
  isaret.setAttribute('aria-pressed', 'false');
  isaret.addEventListener('click', () => grubuSec(grup, isaret));
  return isaret;
}

let gorunenGruplar = [];

function isaretleriYerlestir() {
  const noktalar = fosilNoktalari().filter((n) => gorunumdeMi(n.x, n.y));

  // Dünya görünümünde Batı Kuzey Amerika çok kalabalık: oradaki yerler tek bölge işaretinde toplanır
  let gruplanacaklar = noktalar;
  let bolgeGrubu = null;
  if (gorunum === GORUNUMLER.dunya) {
    const bolgedekiler = noktalar.filter(kuzeyAmerikaKutusundaMi);
    if (bolgedekiler.length > 0) {
      const na = GORUNUMLER.kuzeyAmerika;
      bolgeGrubu = { bolge: true, x: na.x + na.g / 2, y: na.y + na.y2 / 2, noktalar: bolgedekiler };
      gruplanacaklar = noktalar.filter((n) => !kuzeyAmerikaKutusundaMi(n));
    }
  }

  // Piksel cinsinden birleşme uzaklığı, haritanın o anki genişliğine göre harita birimine çevrilir
  const pikselBasinaBirim = gorunum.g / (harita.clientWidth || 1000);
  gorunenGruplar = noktalariGrupla(gruplanacaklar, BIRLESME_PIKSELI * pikselBasinaBirim);
  if (bolgeGrubu) {
    gorunenGruplar.push(bolgeGrubu);
  }

  isaretKatmani.replaceChildren(...gorunenGruplar.map((grup) => {
    grup.isaret = isaretOlustur(grup);
    return grup.isaret;
  }));

  const dinoSayisi = new Set(noktalar.map((n) => n.dino.id)).size;
  const donemYazisi = secilenDonem === 'hepsi' ? '' : secilenDonem + ' dönemi: ';
  const yerYazisi = gorunum === GORUNUMLER.dunya ? '' : 'Batı Kuzey Amerika\'da ';
  haritaOzeti.textContent = donemYazisi + yerYazisi + dinoSayisi + ' dinozor, ' + noktalar.length + ' fosil yeri gösteriliyor.';
}


// ---------- 3. Seçilen yer paneli ----------

function paneliSifirla() {
  secilenBaslik.textContent = 'Bir işarete tıkla';
  secilenIpucu.hidden = false;
  secilenListe.replaceChildren();
}

function grubuSec(grup, isaret) {
  for (const diger of isaretKatmani.children) {
    diger.classList.remove('secili');
    diger.setAttribute('aria-pressed', 'false');
  }
  isaret.classList.add('secili');
  isaret.setAttribute('aria-pressed', 'true');

  // Aynı yerde bulunan dinozorlar bir başlık altında toplanır
  const yerler = new Map();
  for (const nokta of grup.noktalar) {
    const anahtar = nokta.yer.yer + ' · ' + nokta.yer.ulke;
    if (!yerler.has(anahtar)) {
      yerler.set(anahtar, []);
    }
    yerler.get(anahtar).push(nokta.dino);
  }

  secilenBaslik.textContent = yerler.size === 1 ? grup.noktalar[0].yer.yer : yerler.size + ' fosil yeri';
  secilenIpucu.hidden = true;

  const maddeler = [];
  for (const [yerAdi, dinolar] of yerler) {
    const madde = elemanOlustur('li');
    madde.append(elemanOlustur('p', 'yer-adi', yerAdi));
    for (const dino of dinolar) {
      madde.append(secilenDinoSatiri(dino));
    }
    maddeler.push(madde);
  }

  secilenListe.replaceChildren(...maddeler);
}

function secilenDinoSatiri(dino) {
  const satir = elemanOlustur('div', 'secilen-dino donem-' + dino.donem.toLocaleLowerCase('tr'));
  const resim = gorselOlustur(dino, 'mini-gorsel');
  resim.alt = ''; // Yanında adı yazdığı için süs görseli sayılır

  const bilgi = elemanOlustur('div');
  const baglanti = elemanOlustur('a', null, dino.ad);
  baglanti.href = 'dinozorlar.html?ara=' + encodeURIComponent(dino.ad);
  bilgi.append(baglanti, elemanOlustur('span', 'damga', dino.donem + ' · ' + boyYazisi(dino.boy)));

  satir.append(resim, bilgi);
  return satir;
}


// ---------- 4. Yakınlaştırma ----------

function kuzeyAmerikaKutusundaMi(nokta) {
  const na = GORUNUMLER.kuzeyAmerika;
  return nokta.x >= na.x && nokta.x <= na.x + na.g && nokta.y >= na.y && nokta.y <= na.y + na.y2;
}

const hareketAzaltilsin = window.matchMedia('(prefers-reduced-motion: reduce)');

let kayiyorMu = false;

// viewBox değerini 400 ms içinde yeni görünüme kaydırır; işaretler sonunda yeniden yerleşir.
// "sonra" verilirse kayma bittikten sonra çalışır (örneğin bir işareti seçmek için).
function gorunumuDegistir(yeni, sonra) {
  if (kayiyorMu) {
    return; // Önceki kayma bitmeden yenisi başlamaz
  }
  if (yeni === gorunum) {
    if (sonra) {
      sonra();
    }
    return;
  }
  const eski = gorunum;
  gorunum = yeni;

  const yakin = yeni !== GORUNUMLER.dunya;
  harita.classList.toggle('yakin', yakin);
  yakinlastirDugme.setAttribute('aria-pressed', String(yakin));
  yakinlastirDugme.textContent = yakin ? 'Dünya haritasına dön' : 'Kuzey Amerika\'yı yakınlaştır';
  paneliSifirla();

  const bitir = () => {
    haritaSvg.setAttribute('viewBox', [yeni.x, yeni.y, yeni.g, yeni.y2].join(' '));
    harita.classList.remove('kayiyor');
    kayiyorMu = false;
    isaretleriYerlestir();
    if (sonra) {
      sonra();
    }
  };

  if (hareketAzaltilsin.matches) {
    bitir();
    return;
  }

  kayiyorMu = true;
  harita.classList.add('kayiyor'); // Kayarken işaretler gizlenir
  const sure = 400;
  const baslangic = performance.now();
  const adim = (simdi) => {
    const t = Math.min((simdi - baslangic) / sure, 1);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // Yumuşak hızlanıp yavaşlama
    const ara = ['x', 'y', 'g', 'y2'].map((k) => eski[k] + (yeni[k] - eski[k]) * e);
    haritaSvg.setAttribute('viewBox', ara.join(' '));
    if (t < 1) {
      requestAnimationFrame(adim);
    } else {
      bitir();
    }
  };
  requestAnimationFrame(adim);
}


// ---------- 5. Kıtalara göre liste ----------

function kitaListesiniOlustur() {
  const kartlar = KITALAR.map((kita) => {
    const dinolar = dinozorlar.filter((dino) =>
      (secilenDonem === 'hepsi' || dino.donem === secilenDonem) &&
      dino.fosilYerleri.some((yer) => yer.kita === kita)
    );

    const kart = elemanOlustur('article', 'kita-kart');
    const baslik = elemanOlustur('h3', null, kita + ' ');
    baslik.append(elemanOlustur('span', 'kita-sayisi', '(' + dinolar.length + ')'));
    kart.append(baslik);

    if (dinolar.length === 0) {
      kart.classList.add('bos');
      kart.append(elemanOlustur('p', null, 'Bu dönemden fosil yok.'));
      return kart;
    }

    const liste = elemanOlustur('ul');
    for (const dino of dinolar) {
      const dugme = elemanOlustur('button', 'kita-dino donem-' + dino.donem.toLocaleLowerCase('tr'), dino.ad);
      dugme.type = 'button';
      dugme.dataset.dino = dino.id;
      const madde = elemanOlustur('li');
      madde.append(dugme);
      liste.append(madde);
    }
    kart.append(liste);
    return kart;
  });

  kitaListesi.replaceChildren(...kartlar);
}


// ---------- 6. Bir dinozoru haritada gösterme ----------

function dinozoruHaritadaGoster(id, kaydir) {
  const dino = dinozorlar.find((d) => d.id === id);
  if (!dino) {
    return;
  }
  vurguluDinoId = id;

  // Seçili dönem bu dinozoru gizliyorsa filtre "Hepsi"ye döner
  if (secilenDonem !== 'hepsi' && secilenDonem !== dino.donem) {
    secilenDonem = 'hepsi';
    document.querySelector('input[name="harita-donem"][value="hepsi"]').checked = true;
    kitaListesiniOlustur();
  }

  // Bütün fosil yerleri Batı Kuzey Amerika'daysa yakınlaştırılmış görünüm açılır
  const hepsiKuzeyAmerikada = dino.fosilYerleri.every((yer) => kuzeyAmerikaKutusundaMi(haritaKonumu(yer.enlem, yer.boylam)));
  const hedef = hepsiKuzeyAmerikada ? GORUNUMLER.kuzeyAmerika : GORUNUMLER.dunya;

  const grubuAc = () => {
    isaretleriYerlestir(); // Vurgu sınıfı yeni işaretlere eklensin
    const grup = gorunenGruplar.find((g) => !g.bolge && g.noktalar.some((n) => n.dino.id === id));
    if (grup) {
      grubuSec(grup, grup.isaret);
    }
  };

  gorunumuDegistir(hedef, grubuAc);

  if (kaydir) {
    harita.scrollIntoView({ behavior: hareketAzaltilsin.matches ? 'auto' : 'smooth', block: 'center' });
  }
}


// ---------- 7. Başlangıç ve olaylar ----------

async function haritaSayfasiniBaslat() {
  durumGoster(haritaDurum, 'yukleniyor', 'Harita çiziliyor, fosil yerleri işaretleniyor…');
  yakinlastirDugme.disabled = true;

  let dunya;
  try {
    [dinozorlar, dunya] = await Promise.all([dinozorlariYukle(), dunyaVerisiniYukle()]);
  } catch (hata) {
    durumGoster(haritaDurum, 'hata', yuklemeHatasiMetni(hata), haritaSayfasiniBaslat);
    return;
  }

  durumuTemizle(haritaDurum);
  haritaSvg.replaceChildren(haritaSvg.querySelector('title'));
  haritayiCiz(dunya);
  yakinlastirDugme.disabled = false;
  kitaListesiniOlustur();
  isaretleriYerlestir();

  // Dinozorlar sayfasındaki "Haritada göster" bağlantısı: harita.html?dino=tyrannosaurus
  const id = new URLSearchParams(location.search).get('dino');
  if (id) {
    dinozoruHaritadaGoster(id, false);
  }
}

for (const secenek of donemSecenekleri) {
  secenek.addEventListener('change', () => {
    secilenDonem = secenek.value;
    vurguluDinoId = null;
    paneliSifirla();
    isaretleriYerlestir();
    kitaListesiniOlustur();
  });
}

yakinlastirDugme.addEventListener('click', () => {
  gorunumuDegistir(gorunum === GORUNUMLER.dunya ? GORUNUMLER.kuzeyAmerika : GORUNUMLER.dunya);
});

// Kıta listesindeki dinozor adına tıklanınca harita o dinozora gider (olay temsilciliği)
kitaListesi.addEventListener('click', (olay) => {
  const dugme = olay.target.closest('.kita-dino');
  if (dugme) {
    dinozoruHaritadaGoster(dugme.dataset.dino, true);
  }
});

haritaSayfasiniBaslat();
