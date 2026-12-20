// Parasaurolophus'un sesi: hiçbir ses dosyası kullanılmadan, tarayıcının Web Audio API'siyle üretilir.
//
// Bilimsel dayanak: Parasaurolophus'un ibiğinin içinde, burun deliklerinden ibiğin ucuna gidip geri dönen
// boru gibi hava kanalları vardı. 1990'ların sonunda bilim insanları bu kanalların bilgisayar modelini yaparak
// derin, borazana benzeyen bir ses çıkarabileceğini hesapladı. Buradaki ses o fikre dayanan bir canlandırmadır;
// gerçek bir kayıt değildir (dinozorların sesi hiçbir zaman kaydedilmedi).
//
// Sesin yapısı:
// 1. Kaynak: derin bir temel ton (testere dişi dalgalar), gırtlaktan gelen titreşim gibi
// 2. Rezonans: ibikteki borular gibi belirli frekansları güçlendiren filtreler
// 3. Nefes: hafif bir hışırtı (gürültü)
// 4. Zarf: ses yavaşça yükselir, bir süre sürer, sonra söner

const SES_SURESI = 2.8; // saniye

// Ses grafiğini verilen ses bağlamına kurar. Hem canlı çalma (AudioContext) hem de
// test için çevrimdışı kayıt (OfflineAudioContext) aynı işlevi kullanır.
function parasaurolophusSesiniKur(baglam, baslangic) {
  const t = baslangic;
  const bitis = t + SES_SURESI;

  // 4. Zarf: ana ses düğmesi
  const ana = baglam.createGain();
  ana.gain.setValueAtTime(0.0001, t);
  ana.gain.exponentialRampToValueAtTime(0.9, t + 0.35);
  ana.gain.setValueAtTime(0.9, t + 1.9);
  ana.gain.exponentialRampToValueAtTime(0.0001, bitis);
  ana.connect(baglam.destination);

  // Yüksek frekansları kısan son filtre: ses boğuk ve uzaktan gelir gibi olsun
  const bogukluk = baglam.createBiquadFilter();
  bogukluk.type = 'lowpass';
  bogukluk.frequency.value = 900;
  bogukluk.connect(ana);

  // 1. Kaynak: 55 Hz civarında, hafifçe yükselip alçalan derin bir ton
  const kaynak = baglam.createGain();
  kaynak.gain.value = 0.5;

  const titresim = baglam.createOscillator(); // Yavaş titreşim (vibrato)
  titresim.frequency.value = 4.5;
  const titresimDerinligi = baglam.createGain();
  titresimDerinligi.gain.value = 1.2;
  titresim.connect(titresimDerinligi);

  const osilatorler = [
    { tur: 'sawtooth', carpan: 1 },
    { tur: 'sawtooth', carpan: 1.006 }, // Çok az farklı ikinci ton sesi kalınlaştırır
    { tur: 'triangle', carpan: 0.5 }    // Bir oktav aşağıdaki gümbürtü
  ].map(({ tur, carpan }) => {
    const osilator = baglam.createOscillator();
    osilator.type = tur;
    osilator.frequency.setValueAtTime(50 * carpan, t);
    osilator.frequency.linearRampToValueAtTime(58 * carpan, t + 0.4);
    osilator.frequency.linearRampToValueAtTime(54 * carpan, bitis);
    titresimDerinligi.connect(osilator.frequency);
    osilator.connect(kaynak);
    return osilator;
  });

  // 2. Rezonans: ibikteki boruların güçlendirdiği frekanslar (borazan gibi bir tını)
  for (const [frekans, kazanc] of [[115, 1.2], [230, 0.8], [345, 0.45]]) {
    const filtre = baglam.createBiquadFilter();
    filtre.type = 'bandpass';
    filtre.frequency.value = frekans;
    filtre.Q.value = 5;
    const seviye = baglam.createGain();
    seviye.gain.value = kazanc;
    kaynak.connect(filtre);
    filtre.connect(seviye);
    seviye.connect(bogukluk);
  }

  // 3. Nefes: beyaz gürültü, yalnızca orta frekansları geçen bir filtreden
  const ornekSayisi = Math.floor(baglam.sampleRate * SES_SURESI);
  const gurultu = baglam.createBuffer(1, ornekSayisi, baglam.sampleRate);
  const veri = gurultu.getChannelData(0);
  for (let i = 0; i < ornekSayisi; i++) {
    veri[i] = Math.random() * 2 - 1;
  }
  const nefes = baglam.createBufferSource();
  nefes.buffer = gurultu;
  const nefesFiltresi = baglam.createBiquadFilter();
  nefesFiltresi.type = 'bandpass';
  nefesFiltresi.frequency.value = 400;
  const nefesSeviyesi = baglam.createGain();
  nefesSeviyesi.gain.value = 0.04;
  nefes.connect(nefesFiltresi);
  nefesFiltresi.connect(nefesSeviyesi);
  nefesSeviyesi.connect(bogukluk);

  for (const kaynakDugumu of [titresim, ...osilatorler, nefes]) {
    kaynakDugumu.start(t);
    kaynakDugumu.stop(bitis);
  }
}

let sesBaglami = null;

// Düğmeye basılınca çalar; tarayıcılar sesin ancak kullanıcı bir şeye tıkladıktan sonra başlamasına izin verir
async function parasaurolophusSesiCal() {
  const SesBaglami = window.AudioContext || window.webkitAudioContext;
  if (!SesBaglami) {
    throw new Error('Tarayıcın ses üretmeyi desteklemiyor.');
  }
  if (!sesBaglami) {
    sesBaglami = new SesBaglami();
  }
  if (sesBaglami.state === 'suspended') {
    await sesBaglami.resume();
  }
  parasaurolophusSesiniKur(sesBaglami, sesBaglami.currentTime + 0.05);
}

// "Sesini dinle" düğmesi ve "bilimsel tahmin" etiketi; uzunAciklama verilirse altına açıklama da eklenir
function sesKutusuOlustur(dino, uzunAciklama) {
  const kutu = elemanOlustur('div', 'ses-kutusu');

  const dugme = elemanOlustur('button', 'btn btn-kucuk btn-ikincil ses-dugmesi');
  dugme.type = 'button';
  // Ekran okuyucu düğmeyi görünen yazıyla okur, ardından dinozorun adını ekler (ör. "Sesini dinle: Parasaurolophus")
  dugme.append(
    elemanOlustur('span', 'ses-simgesi'),
    elemanOlustur('span', 'ses-yazisi', 'Sesini dinle'),
    elemanOlustur('span', 'visually-hidden', ': ' + dino.ad)
  );

  const etiket = elemanOlustur('span', 'tahmin-etiketi', 'Bilimsel tahmin');
  kutu.append(dugme, etiket);

  if (uzunAciklama) {
    kutu.append(elemanOlustur('p', 'ses-aciklamasi',
      'İbiğin içinde, burun deliklerinden ibiğin ucuna gidip geri dönen boru gibi hava kanalları vardı. ' +
      'Bilim insanları bu kanalların bilgisayar modelini yaparak derin, borazana benzeyen bir ses çıkarabileceğini hesapladı. ' +
      'Duyduğun ses bu fikre dayanan bir canlandırma; dinozorların gerçek sesi hiçbir zaman kaydedilmedi.'));
  }

  const yazi = dugme.querySelector('.ses-yazisi');
  dugme.addEventListener('click', async () => {
    dugme.disabled = true;
    dugme.classList.add('caliyor');
    yazi.textContent = 'Çalıyor…';
    try {
      await parasaurolophusSesiCal();
      setTimeout(() => {
        dugme.disabled = false;
        dugme.classList.remove('caliyor');
        yazi.textContent = 'Tekrar dinle';
      }, SES_SURESI * 1000);
    } catch (hata) {
      dugme.disabled = false;
      dugme.classList.remove('caliyor');
      yazi.textContent = hata.message;
    }
  });

  return kutu;
}
