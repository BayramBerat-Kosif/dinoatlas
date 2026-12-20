// Sayfa çizilmeden önce kayıtlı temayı uygular.
// Bu dosya <head> içinde "defer" olmadan yüklenir; böylece karanlık temayı
// seçen biri sayfayı açtığında ekran bir an beyaz yanıp sönmez.

(function () {
  let kayitliTema = null;

  try {
    kayitliTema = localStorage.getItem('dinoatlas-tema');
  } catch (hata) {
    // Gizli sekme gibi durumlarda localStorage kapalı olabilir; o zaman sistem ayarına bakılır.
  }

  const sistemKaranlik = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Kullanıcı daha önce seçim yaptıysa o geçerli, yapmadıysa cihazın ayarı
  if (kayitliTema === 'karanlik' || (kayitliTema === null && sistemKaranlik)) {
    document.documentElement.classList.add('karanlik');
  }
})();
