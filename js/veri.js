// DinoAtlas: birden fazla sayfanın kullandığı ortak veri işlevleri.
// 1. Dinozor verisini data/dinozorlar.json dosyasından yükleme
// 2. Favoriler (localStorage)
// 3. Sayıları Türkçe biçimde yazma
// 4. Vikipedi'den özet çekme


// ---------- 1. Dinozor verisi ----------

const VERI_ADRESI = 'data/dinozorlar.json';
let dinozorOnbellegi = null;

async function dinozorlariYukle() {
  // Aynı sayfada ikinci kez istenirse dosya yeniden indirilmez
  if (dinozorOnbellegi) {
    return dinozorOnbellegi;
  }

  const yanit = await fetch(VERI_ADRESI);
  if (!yanit.ok) {
    throw new Error('Dinozor verisi alınamadı (HTTP ' + yanit.status + ').');
  }

  const veri = await yanit.json();

  // Her dinozora sabit bir "örnek numarası" verilir (dosyadaki sırası)
  dinozorOnbellegi = veri.map((dino, sira) => ({ ...dino, ornekNo: sira + 1 }));
  return dinozorOnbellegi;
}

// Veri yüklenemediğinde gösterilecek açıklama.
// Dosya çift tıklanarak açıldıysa (file://) fetch çalışmaz; bunu kullanıcıya söyler.
function yuklemeHatasiMetni(hata) {
  if (location.protocol === 'file:') {
    return 'Sayfa dosyadan doğrudan açıldığı için veri okunamadı. Siteyi VS Code Live Server gibi bir yerel sunucuyla aç.';
  }
  return 'Dinozorlar yüklenemedi: ' + hata.message;
}


// ---------- 2. Favoriler ----------

const FAVORI_ANAHTARI = 'dinoatlas-favoriler';

function favorileriOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(FAVORI_ANAHTARI));
    return Array.isArray(kayit) ? kayit : [];
  } catch (hata) {
    // Kayıt bozuksa ya da localStorage kapalıysa boş liste ile devam edilir
    return [];
  }
}

function favorileriYaz(liste) {
  try {
    localStorage.setItem(FAVORI_ANAHTARI, JSON.stringify(liste));
  } catch (hata) {
    // localStorage kapalıysa favoriler yalnızca bu sayfada kalır
  }
}

function favoriMi(id) {
  return favorileriOku().includes(id);
}

// Dinozor favorilerdeyse çıkarır, değilse ekler. Yeni durumu döndürür.
function favoriyiDegistir(id) {
  const liste = favorileriOku();
  const konum = liste.indexOf(id);

  if (konum === -1) {
    liste.push(id);
  } else {
    liste.splice(konum, 1);
  }

  favorileriYaz(liste);
  return konum === -1;
}


// ---------- 3. Sayı biçimleri ----------

// Türkçe biçim: 9.5 -> "9,5", 2500 -> "2.500"
const sayiBicimi = new Intl.NumberFormat('tr-TR');

function boyYazisi(metre) {
  return sayiBicimi.format(metre) + ' m';
}

function agirlikYazisi(kilogram) {
  if (kilogram >= 1000) {
    return sayiBicimi.format(kilogram / 1000) + ' ton';
  }
  return sayiBicimi.format(kilogram) + ' kg';
}

// { baslangic: 68, bitis: 66 } -> "68–66"
function zamanAraligi(zaman) {
  return sayiBicimi.format(zaman.baslangic) + '–' + sayiBicimi.format(zaman.bitis);
}

// Bir dinozorun fosil bulunan ülkeleri, tekrarsız: "ABD, Kanada"
function ulkeListesi(dino) {
  const ulkeler = dino.fosilYerleri.map((yer) => yer.ulke);
  return [...new Set(ulkeler)].join(', ');
}


// ---------- 4. Vikipedi ----------

// Vikipedi kısa sürede çok istek gelince geçici olarak engelliyor (HTTP 429).
// Bu yüzden bilgiler yalnızca istendiğinde çekilir ve aynı sayfa bir daha istenmez.
const vikipediOnbellegi = new Map();

async function vikipediSayfasiniGetir(dil, baslik) {
  const adres = 'https://' + dil + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(baslik);

  let yanit;
  try {
    // 8 saniyede cevap gelmezse istek iptal edilir
    yanit = await fetch(adres, { signal: AbortSignal.timeout(8000) });
  } catch (hata) {
    if (hata.name === 'TimeoutError') {
      throw new Error('Vikipedi zamanında yanıt vermedi.');
    }
    throw new Error('Vikipedi\'ye bağlanılamadı. İnternet bağlantını kontrol et.');
  }

  if (yanit.status === 404) {
    return null; // Bu dilde sayfa yok
  }
  if (yanit.status === 429) {
    throw new Error('Vikipedi şu an çok yoğun. Birkaç saniye sonra tekrar dene.');
  }
  if (!yanit.ok) {
    throw new Error('Vikipedi hata verdi (HTTP ' + yanit.status + ').');
  }

  const sayfa = await yanit.json();
  return sayfa.type === 'disambiguation' ? null : sayfa;
}

// Önce Türkçe sayfaya bakılır, Türkçe sayfa yoksa İngilizce sayfa kullanılır.
// Türkçe sayfası olmadığı bilinen dinozorlarda (JSON'da "wikipediaDili": "en") doğrudan İngilizceye gidilir.
async function vikipediOzetiniHazirla(baslik, dil) {
  const turkce = dil === 'en' ? null : await vikipediSayfasiniGetir('tr', baslik);
  const sayfa = turkce || await vikipediSayfasiniGetir('en', baslik);

  if (!sayfa) {
    throw new Error('Bu dinozor için Vikipedi sayfası bulunamadı.');
  }

  return {
    dil: sayfa === turkce ? 'tr' : 'en',
    metin: sayfa.extract,
    sayfaAdresi: sayfa.content_urls.desktop.page
  };
}

function vikipediOzetiGetir(baslik, dil = 'tr') {
  if (!vikipediOnbellegi.has(baslik)) {
    const istek = vikipediOzetiniHazirla(baslik, dil);
    vikipediOnbellegi.set(baslik, istek);
    // Hata olursa önbellekten silinir; böylece "Tekrar dene" yeniden istek atar
    istek.catch(() => vikipediOnbellegi.delete(baslik));
  }
  return vikipediOnbellegi.get(baslik);
}

// ---------- Ortak yardımcılar ----------

// Aramada büyük-küçük harf ve i/ı farkı önemsenmesin diye metni tek biçime getirir.
// Türkçe kurala göre "I" küçülünce "ı" olur (Iguanodon -> ıguanodon); kullanıcı "iguanodon"
// yazınca da bulunsun diye bütün "ı" harfleri "i" yapılır.
function aramaIcinDuzenle(metin) {
  return metin.toLocaleLowerCase('tr').replace(/ı/g, 'i');
}

// localStorage'a güvenli yazma: tarayıcı kaydı engellemişse ya da yer dolmuşsa
// site hata vermeden çalışmaya devam eder. deger null ise kayıt silinir.
function guvenliKaydet(anahtar, deger) {
  try {
    if (deger === null) {
      localStorage.removeItem(anahtar);
    } else {
      localStorage.setItem(anahtar, deger);
    }
  } catch {
    // Kayıt yapılamadı; bilgi yalnızca bu ziyaret boyunca kalır
  }
}
