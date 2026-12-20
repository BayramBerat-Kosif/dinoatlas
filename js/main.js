// DinoAtlas: bütün sayfalarda çalışan ortak kod.
// 1. Karanlık / açık tema düğmesi (seçim localStorage'da saklanır)
// 2. Telefonda açılıp kapanan menü

const TEMA_ANAHTARI = 'dinoatlas-tema';

const kokEleman = document.documentElement;
const temaDugmesi = document.querySelector('.theme-toggle');
const menuDugmesi = document.querySelector('.nav-toggle');
const menu = document.querySelector('.site-nav');


// ---------- 1. Tema ----------

// Düğmenin durumunu (basılı mı) ekran okuyucular için günceller
function temaDugmesiniGuncelle() {
  const karanlikMi = kokEleman.classList.contains('karanlik');
  temaDugmesi.setAttribute('aria-pressed', String(karanlikMi));
}

function temayiDegistir() {
  // toggle, sınıf eklendiyse true, kaldırıldıysa false döndürür
  const karanlikMi = kokEleman.classList.toggle('karanlik');

  try {
    localStorage.setItem(TEMA_ANAHTARI, karanlikMi ? 'karanlik' : 'acik');
  } catch (hata) {
    // localStorage kapalıysa tema yalnızca bu sayfa için değişir
  }

  temaDugmesiniGuncelle();
}

temaDugmesi.addEventListener('click', temayiDegistir);
temaDugmesiniGuncelle();


// ---------- 2. Mobil menü ----------

function menuyuAyarla(acilsinMi) {
  menu.classList.toggle('is-open', acilsinMi);
  menuDugmesi.setAttribute('aria-expanded', String(acilsinMi));

  // Düğmenin ekran okuyucuya söylediği metin de durumla birlikte değişir
  const dugmeMetni = menuDugmesi.querySelector('.visually-hidden');
  dugmeMetni.textContent = acilsinMi ? 'Menüyü kapat' : 'Menüyü aç';
}

menuDugmesi.addEventListener('click', () => {
  const acikMi = menu.classList.contains('is-open');
  menuyuAyarla(!acikMi);
});

// Menüdeki bir bağlantıya tıklanınca menü kapanır
menu.addEventListener('click', (olay) => {
  if (olay.target.closest('a')) {
    menuyuAyarla(false);
  }
});

// Escape tuşu menüyü kapatır ve odağı menü düğmesine geri verir
document.addEventListener('keydown', (olay) => {
  if (olay.key === 'Escape' && menu.classList.contains('is-open')) {
    menuyuAyarla(false);
    menuDugmesi.focus();
  }
});
