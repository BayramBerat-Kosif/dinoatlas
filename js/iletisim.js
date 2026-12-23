// İletişim sayfası:
// 1. Form doğrulaması: gönderimde (preventDefault ile) ve alan doldurulurken, hata mesajı alanın altında
// 2. "Yeni dinozor önerisi" seçilince açılan ek alan; önerilen dinozor atlasta zaten varsa uyarı
// 3. Taslak kaydı: yazılanlar localStorage'da tutulur, sayfa kapansa da geri gelir
// 4. Başarılı gönderim: teşekkür mesajı ve bu tarayıcıdan gönderilen mesajların listesi
// Güvenlik: kullanıcının yazdığı her şey ekrana yalnızca textContent ile yazılır, asla innerHTML ile değil.

const TASLAK_ANAHTARI = 'dinoatlas-form-taslagi';
const MESAJLAR_ANAHTARI = 'dinoatlas-mesajlar';
const EN_FAZLA_MESAJ = 5;

const form = document.querySelector('#iletisim-formu');
const alanlar = {
  ad: document.querySelector('#ad'),
  eposta: document.querySelector('#eposta'),
  konu: document.querySelector('#konu'),
  dinozorOnerisi: document.querySelector('#dinozor-onerisi'),
  mesaj: document.querySelector('#mesaj'),
  onay: document.querySelector('#onay')
};
const dinozorAlani = document.querySelector('#dinozor-alani');
const mesajSayaci = document.querySelector('#mesaj-sayac');
const taslakNotu = document.querySelector('#taslak-notu');
const taslakSilDugme = document.querySelector('#taslak-sil-dugme');
const basariKutusu = document.querySelector('#basari-kutusu');
const basariMetni = document.querySelector('#basari-metni');
const yeniMesajDugme = document.querySelector('#yeni-mesaj-dugme');
const gonderilenler = document.querySelector('#gonderilenler');
const gonderilenListesi = document.querySelector('#gonderilen-listesi');
const gonderilenleriSil = document.querySelector('#gonderilenleri-sil');

const KONU_ADLARI = {
  soru: 'Soru',
  oneri: 'Öneri',
  hata: 'Hatalı bilgi bildirimi',
  'yeni-dinozor': 'Yeni dinozor önerisi'
};

// Atlastaki dinozor adları (öneri kontrolü için). Veri yüklenemezse liste boş kalır, form yine çalışır.
let atlastakiAdlar = [];

const kucukHarf = (metin) => aramaIcinDuzenle(metin.trim());


// ---------- 1. Doğrulama kuralları ----------

// Her kural, alan geçerliyse boş metin, değilse hata mesajı döndürür
const kurallar = {
  ad(deger) {
    const ad = deger.trim();
    if (ad === '') {
      return 'Adını yazmalısın.';
    }
    // Yalnızca harfler sayılır; böylece '..' ya da '--' gibi bir ad geçmez
    if ((ad.match(/\p{L}/gu) || []).length < 2) {
      return 'Ad en az 2 harf olmalı.';
    }
    // \p{L}: herhangi bir dildeki harf (ç, ğ, ı, ö, ş, ü dahil)
    if (!/^[\p{L}\s.'-]+$/u.test(ad)) {
      return 'Ad yalnızca harf içerebilir.';
    }
    return '';
  },

  eposta(deger) {
    const eposta = deger.trim();
    if (eposta === '') {
      return 'E-posta adresini yazmalısın.';
    }
    // "bir şey @ bir şey . en az iki harf" biçimi
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(eposta)) {
      return 'Geçerli bir e-posta adresi yaz (ör. ad@ornek.com).';
    }
    return '';
  },

  konu(deger) {
    return deger === '' ? 'Bir konu seçmelisin.' : '';
  },

  dinozorOnerisi(deger) {
    // Yalnızca "Yeni dinozor önerisi" seçiliyken zorunlu
    if (alanlar.konu.value !== 'yeni-dinozor') {
      return '';
    }
    const ad = deger.trim();
    if (ad.length < 3) {
      return 'Önerdiğin dinozorun adını yaz (en az 3 harf).';
    }
    const mevcut = atlastakiAdlar.find((atlastaki) => kucukHarf(atlastaki) === kucukHarf(ad));
    if (mevcut) {
      return mevcut + ' zaten atlasta! Başka bir dinozor önerebilirsin.';
    }
    return '';
  },

  mesaj(deger) {
    const uzunluk = deger.trim().length;
    if (uzunluk === 0) {
      return 'Mesajını yazmalısın.';
    }
    if (uzunluk < 20) {
      return 'Mesaj en az 20 karakter olmalı (' + (20 - uzunluk) + ' karakter daha).';
    }
    return '';
  },

  onay(_deger, alan) {
    return alan.checked ? '' : 'Devam etmek için kutuyu işaretlemelisin.';
  }
};

// Bir alanı kontrol eder, hatayı alanın altına yazar; geçerliyse true döndürür
function alaniDogrula(ad) {
  const alan = alanlar[ad];
  const hata = kurallar[ad](alan.value, alan);
  const hataKutusu = document.querySelector('#' + alan.id + '-hata');

  hataKutusu.textContent = hata;
  alan.setAttribute('aria-invalid', hata ? 'true' : 'false');
  alan.closest('.form-alani').classList.toggle('hatali', Boolean(hata));
  return hata === '';
}

function formuDogrula() {
  let ilkHatali = null;
  for (const ad of Object.keys(alanlar)) {
    if (!alaniDogrula(ad) && !ilkHatali) {
      ilkHatali = alanlar[ad];
    }
  }
  return ilkHatali; // Hata yoksa null
}

function hatalariTemizle() {
  for (const alan of Object.values(alanlar)) {
    document.querySelector('#' + alan.id + '-hata').textContent = '';
    alan.removeAttribute('aria-invalid');
    alan.closest('.form-alani').classList.remove('hatali');
  }
}


// ---------- 2. Ek alan ve karakter sayacı ----------

function dinozorAlaniniAyarla() {
  const acik = alanlar.konu.value === 'yeni-dinozor';
  dinozorAlani.hidden = !acik;
  alanlar.dinozorOnerisi.required = acik;
}

function sayaciGuncelle() {
  const uzunluk = alanlar.mesaj.value.length;
  mesajSayaci.textContent = uzunluk + ' / 1000';
  mesajSayaci.classList.toggle('sinira-yakin', uzunluk > 900);
}


// ---------- 3. Taslak (localStorage) ----------

function taslagiKaydet() {
  const taslak = {};
  for (const [ad, alan] of Object.entries(alanlar)) {
    if (ad !== 'onay') {
      taslak[ad] = alan.value;
    }
  }
  const bosMu = Object.values(taslak).every((deger) => deger.trim() === '');
  guvenliKaydet(TASLAK_ANAHTARI, bosMu ? null : JSON.stringify(taslak));
}

// Yazarken her tuşta değil, yazma durduktan 400 ms sonra kaydeder
let kayitZamanlayicisi;
function taslagiBirazSonraKaydet() {
  clearTimeout(kayitZamanlayicisi);
  kayitZamanlayicisi = setTimeout(taslagiKaydet, 400);
}

function taslagiYukle() {
  let taslak;
  try {
    taslak = JSON.parse(localStorage.getItem(TASLAK_ANAHTARI));
  } catch {
    taslak = null; // Bozuk kayıt görmezden gelinir
  }
  if (!taslak) {
    return;
  }
  for (const [ad, deger] of Object.entries(taslak)) {
    if (alanlar[ad] && ad !== 'onay' && typeof deger === 'string') {
      alanlar[ad].value = deger;
    }
  }
  taslakNotu.hidden = false;
}

function taslagiSil() {
  clearTimeout(kayitZamanlayicisi);
  guvenliKaydet(TASLAK_ANAHTARI, null);
  taslakNotu.hidden = true;
}


// ---------- 4. Gönderilen mesajlar ----------

function mesajlariOku() {
  try {
    const liste = JSON.parse(localStorage.getItem(MESAJLAR_ANAHTARI));
    return Array.isArray(liste) ? liste : [];
  } catch {
    return [];
  }
}

const tarihBicimi = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Liste createElement ve textContent ile kurulur: mesajın içinde HTML kodu olsa bile çalıştırılmaz, düz yazı olarak görünür
function gonderilenleriGoster() {
  const mesajlar = mesajlariOku();
  gonderilenler.hidden = mesajlar.length === 0;

  gonderilenListesi.replaceChildren(...mesajlar.map((kayit) => {
    const madde = elemanOlustur('li');
    const baslik = KONU_ADLARI[kayit.konu] || 'Mesaj';
    const ek = kayit.dinozorOnerisi ? ': ' + kayit.dinozorOnerisi : '';
    madde.append(
      elemanOlustur('p', 'etiket', tarihBicimi.format(new Date(kayit.tarih)) + ' · ' + baslik + ek),
      elemanOlustur('p', 'gonderilen-metni', kayit.mesaj)
    );
    return madde;
  }));
}

function mesajiSakla(kayit) {
  const mesajlar = [kayit, ...mesajlariOku()].slice(0, EN_FAZLA_MESAJ);
  guvenliKaydet(MESAJLAR_ANAHTARI, JSON.stringify(mesajlar));
}


// ---------- 5. Olaylar ----------

form.addEventListener('submit', (olay) => {
  olay.preventDefault(); // Sayfa yenilenmesin; doğrulamayı JS yapıyor

  const ilkHatali = formuDogrula();
  if (ilkHatali) {
    ilkHatali.focus(); // Kullanıcı ilk hatalı alana götürülür
    return;
  }

  const kayit = {
    tarih: new Date().toISOString(),
    ad: alanlar.ad.value.trim(),
    eposta: alanlar.eposta.value.trim(),
    konu: alanlar.konu.value,
    dinozorOnerisi: alanlar.konu.value === 'yeni-dinozor' ? alanlar.dinozorOnerisi.value.trim() : '',
    mesaj: alanlar.mesaj.value.trim()
  };
  mesajiSakla(kayit);

  // Kullanıcının adı textContent ile yazılır
  basariMetni.textContent = 'Teşekkürler ' + kayit.ad + '! Mesajın kaydedildi ve “Gönderdiğin mesajlar” listesine eklendi. Gerçek bir sitede yanıt ' + kayit.eposta + ' adresine gelirdi.';
  basariKutusu.hidden = false;
  form.hidden = true;
  basariKutusu.focus();

  form.reset(); // "reset" olayı taslağı ve hataları da temizler
  gonderilenleriGoster();
});

form.addEventListener('reset', () => {
  // Tarayıcı alanları temizledikten sonra sayaç ve ek alan güncellensin
  setTimeout(() => {
    hatalariTemizle();
    taslagiSil();
    dinozorAlaniniAyarla();
    sayaciGuncelle();
  });
});

// Yazarken: taslak kaydedilir; alanda hata gösteriliyorsa düzeldiği anda kaybolur
form.addEventListener('input', (olay) => {
  const ad = Object.keys(alanlar).find((anahtar) => alanlar[anahtar] === olay.target);
  if (ad && olay.target.getAttribute('aria-invalid') === 'true') {
    alaniDogrula(ad);
  }
  if (olay.target === alanlar.mesaj) {
    sayaciGuncelle();
  }
  taslagiBirazSonraKaydet();
});

// Alandan çıkınca o alan kontrol edilir (boş bırakılıp geçilen alanlar hemen uyarılmasın diye yalnızca dolu olanlar)
form.addEventListener('focusout', (olay) => {
  const ad = Object.keys(alanlar).find((anahtar) => alanlar[anahtar] === olay.target);
  if (ad && ad !== 'onay' && olay.target.value.trim() !== '') {
    alaniDogrula(ad);
  }
});

alanlar.konu.addEventListener('change', () => {
  dinozorAlaniniAyarla();
  if (alanlar.konu.value !== 'yeni-dinozor') {
    alaniDogrula('dinozorOnerisi'); // Gizlenen alanın eski hatası silinsin
  }
});

alanlar.onay.addEventListener('change', () => {
  if (alanlar.onay.getAttribute('aria-invalid') === 'true') {
    alaniDogrula('onay');
  }
});

taslakSilDugme.addEventListener('click', () => {
  form.reset();
  alanlar.ad.focus();
});

yeniMesajDugme.addEventListener('click', () => {
  basariKutusu.hidden = true;
  form.hidden = false;
  alanlar.ad.focus();
});

gonderilenleriSil.addEventListener('click', () => {
  guvenliKaydet(MESAJLAR_ANAHTARI, null);
  gonderilenleriGoster();
});


// ---------- 6. Başlangıç ----------

taslagiYukle();
dinozorAlaniniAyarla();
sayaciGuncelle();
gonderilenleriGoster();

// Dinozor adları arka planda yüklenir; yalnızca öneri kontrolü için gerekli
dinozorlariYukle()
  .then((dinozorlar) => {
    atlastakiAdlar = dinozorlar.flatMap((dino) => [dino.ad, dino.bilimselAd.split(' ')[0]]);
  })
  .catch(() => {
    // Veri yüklenemezse kontrol yapılmaz; form yine de gönderilebilir
  });
