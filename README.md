# DinoAtlas

**Canlı site:** https://bayramberat-kosif.github.io/dinoatlas/

**GitHub deposu:** https://github.com/BayramBerat-Kosif/dinoatlas

CEN303 Web Mobil Programlama final projesi · Bayram Berat Kosif · 231401058

![DinoAtlas ana sayfa](ekran-goruntuleri/ana-sayfa-masaustu.webp)

## Sitenin amacı

DinoAtlas, 24 dinozoru üç açıdan tanıtan bir rehber sitedir: **ne zaman** yaşadıkları (Trias, Jura, Kretase), **nerede** yaşadıkları (fosillerinin bulunduğu yerler) ve **ne kadar büyük** oldukları. Her dinozorun kartında, o türü özel yapan bir bilgi var: bilinen en eski dinozorlardan biri olması, en uzun boyuna sahip olması gibi. Site, bir paleontoloğun kazı alanında tuttuğu "saha defteri" görünümünde tasarlandı.

Site yalnızca HTML, CSS ve JavaScript ile yazıldı. Hiçbir çerçeve ya da kütüphane kullanılmadı, yalnızca Google Fonts'tan yazı tipleri alındı.

## Sayfalar

| Sayfa | Dosya | Açıklama |
|---|---|---|
| Ana Sayfa | `index.html` | Her gün değişen "Günün dinozoru" (fotoğraf ve Vikipedi özetiyle), üç dönemin süreleriyle orantılı zaman şeridi, "Bunlar dinozor değil!" bölümü (pterosaurlar, Mosasaurus, plesiosaurlar, Dimetrodon) ve "Ama kuşlar dinozor" kartı. |
| Dinozorlar | `dinozorlar.html` | 24 dinozor kartı. Ada, bilimsel ada, ülkeye, kıtaya ya da fosil yerine göre arama (büyük-küçük harf ve i/ı farkı önemsenmez); dönem ve beslenme filtresi; 5 sıralama; favoriler. "Detay" penceresi Vikipedi'den canlı özet çeker. Parasaurolophus kartında dinozorun olası sesi dinlenebilir. |
| Fosil Haritası | `harita.html` | SVG ile çizilmiş dünya haritasında fosil bulunan yerler. Dönem filtresi, Batı Kuzey Amerika'ya yakınlaşma, işarete tıklayınca o yerin dinozorları, kıtalara göre liste ve "O zaman kıtalar başka yerdeydi" bilgi kutusu. |
| Keşfet | `kesfet.html` | Zaman Tüneli (24 dinozor milyon yıl ekseninde), "Aynı zamanda yaşadılar mı?" aracı (ör. Stegosaurus ile T. rex arasında 77 milyon yıl var) ve Boy Karşılaştırıcı (dinozor uzunluğu otobüs, zürafa ve insanla aynı ölçekte). |
| İletişim | `iletisim.html` | JavaScript ile doğrulanan form, alanların altında hata mesajları, otomatik taslak kaydı, gönderilen mesajlar listesi ve sık sorulan sorular. |
| 404 | `404.html` | Bulunamayan sayfalar için "Kayıp örnek No. 404" sayfası; içinde dinozor arama kutusu var. |

Tüm sayfalarda ortak menü, açık/karanlık mod düğmesi ve telefonda açılıp kapanan menü bulunur.

## Gereksinimlerin karşılandığı yerler

Satır numaraları teslim edilen sürüme göredir. Bağlantılar GitHub'da ilgili satırı açar.

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 ayrı sayfa | 5 sayfa + 404: `index.html`, `dinozorlar.html`, `harita.html`, `kesfet.html`, `iletisim.html`, `404.html` |
| Tüm sayfalarda ortak menü | Her sayfada aynı `<nav>`, ör. [index.html, 31. satır](index.html#L31) |
| Anlamsal etiketler | `header` [index.html, 22](index.html#L22) · `nav` [31](index.html#L31) · `main` [49](index.html#L49) · `section` [50](index.html#L50) · `article` [93](index.html#L93) ve her dinozor kartı [js/dinozorlar.js, 57](js/dinozorlar.js#L57) · `footer` [162](index.html#L162) |
| meta viewport | Her sayfada, ör. [index.html, 5. satır](index.html#L5) |
| Doğrulama nitelikli form | `required`, `minlength` [iletisim.html, 79](iletisim.html#L79) · `type="email"` [85](iletisim.html#L85) |
| Görsellerde anlamlı alt metni | Her fotoğrafın kendi Türkçe açıklaması var: [data/dinozorlar.json, 23](data/dinozorlar.json#L23), kartlara [js/arayuz.js, 53](js/arayuz.js#L53) satırında yazılıyor |

### CSS

| Gereksinim | Nerede |
|---|---|
| Tek harici stil dosyası | `css/style.css`, her sayfada bağlı: [index.html, 12](index.html#L12) |
| CSS değişkenleri (`:root`) | [css/style.css, 25](css/style.css#L25), karanlık tema değişkenleri [53](css/style.css#L53) |
| Flexbox | `body` [83](css/style.css#L83), üst bilgi [242](css/style.css#L242) |
| CSS Grid | Dinozor kartları [1033](css/style.css#L1033) |
| En az 2 kırılma noktası | Tablet 640px [2394](css/style.css#L2394), masaüstü 960px [2465](css/style.css#L2465) |
| Mobilde açılıp kapanan menü | CSS [360–370](css/style.css#L360), JS [js/main.js, 41](js/main.js#L41) |
| Geçiş ve animasyon | `transition` [95](css/style.css#L95), `@keyframes` [2309](css/style.css#L2309) |
| `:hover` ve `:focus` | `:hover` [146](css/style.css#L146), `:focus-visible` [151](css/style.css#L151) |

### JavaScript: DOM ve olaylar

| Gereksinim | Nerede |
|---|---|
| Harici .js dosyası, satır içi olay yok | Tüm kod `js/` klasöründe; projede hiç `onclick` yok |
| `addEventListener` ile en az 3 olay | `click` [js/main.js, 34](js/main.js#L34) · `keydown` [62](js/main.js#L62) · `input` [js/dinozorlar.js, 207](js/dinozorlar.js#L207) · `change` [210](js/dinozorlar.js#L210) · `submit` [213](js/dinozorlar.js#L213) · `reset` [218](js/dinozorlar.js#L218) |
| JSON'dan `createElement` ile öğe oluşturma | Yardımcı işlev [js/arayuz.js, 5](js/arayuz.js#L5), kart oluşturma [js/dinozorlar.js, 56](js/dinozorlar.js#L56), SVG harita [js/harita.js, 51](js/harita.js#L51) |
| Arama ve filtreleme | [js/dinozorlar.js, 132](js/dinozorlar.js#L132) (`listeyiGuncelle`) |
| `classList` ile görünüm değiştirme | Karanlık mod [js/main.js, 23](js/main.js#L23), menü [41](js/main.js#L41) |

### JavaScript: veri

| Gereksinim | Nerede |
|---|---|
| `fetch` ve `async/await` | Dinozor verisi [js/veri.js, 13](js/veri.js#L13), harita verisi [js/harita.js, 59](js/harita.js#L59), Vikipedi API'si [js/veri.js, 118](js/veri.js#L118) |
| Yükleniyor ve hata durumları | Ortak işlev [js/arayuz.js, 77](js/arayuz.js#L77), kullanımı [js/dinozorlar.js, 191 ve 202](js/dinozorlar.js#L191). Hata kutusunda "Tekrar dene" düğmesi var |
| `localStorage` | Tema [js/main.js, 26](js/main.js#L26), favoriler [js/veri.js, 57](js/veri.js#L57), form taslağı [js/iletisim.js, 169](js/iletisim.js#L169), son karşılaştırma [js/kesfet.js, 270](js/kesfet.js#L270) · yazma hatalarına karşı ortak yardımcı [js/veri.js, 183](js/veri.js#L183) |

### JavaScript: form

| Gereksinim | Nerede |
|---|---|
| Gönderimde JS ile doğrulama (`preventDefault`) | [js/iletisim.js, 243](js/iletisim.js#L243), kurallar [48](js/iletisim.js#L48) |
| Hata mesajı ilgili alanın yanında | Her alanın altındaki kutu [iletisim.html, 80](iletisim.html#L80), mesaj [js/iletisim.js, 119](js/iletisim.js#L119) |
| Başarılı gönderimde geri bildirim | [js/iletisim.js, 262](js/iletisim.js#L262) |

### Güvenli kodlama ve kod yönetimi

| Gereksinim | Nerede |
|---|---|
| Kullanıcı girdisi `textContent` ile yazılıyor | Projede hiç `innerHTML` yok. Gönderilen mesajlar [js/iletisim.js, 228](js/iletisim.js#L228). Mesaj kutusuna `<img src=x onerror=alert(1)>` yazıldığında kod çalışmıyor, düz yazı olarak görünüyor |
| API anahtarı yok | Vikipedi API'si anahtar istemiyor |
| GitHub deposu ve anlamlı commit'ler | https://github.com/BayramBerat-Kosif/dinoatlas/commits/main |
| Düzenli klasör yapısı | `css/`, `js/`, `img/`, `data/` (aşağıda) |

## Gereksinimlerin dışında eklenenler

- **Fosil Haritası:** Harita kütüphanesi kullanılmadan, Natural Earth verisinden SVG olarak çizildi. Yakınlaşma `requestAnimationFrame` ile canlandırılıyor ([js/harita.js, 298](js/harita.js#L298)).
- **Parasaurolophus'un sesi:** Web Audio API ile kodla üretiliyor ([js/ses.js, 17](js/ses.js#L17)). Ses dosyası kullanılmadı.
- **Günün dinozoru:** Tarihten hesaplanıyor, her gün değişiyor ([js/anasayfa.js, 26](js/anasayfa.js#L26)).
- **Bağlantıyla filtre:** `dinozorlar.html?donem=Jura`, `?ara=Triceratops` ya da `harita.html?dino=tyrannosaurus` gibi adresler sayfayı hazır filtreyle açıyor.
- **Detay penceresi:** HTML `<dialog>` öğesiyle yapıldı ([js/dinozorlar.js, 310](js/dinozorlar.js#L310)); Escape tuşuyla kapanıyor.
- **Erişilebilirlik:** "İçeriğe geç" bağlantısı, klavyeyle tam kullanım, ekran okuyucu etiketleri, hareketi azaltma tercihine uyum (`prefers-reduced-motion`).
- **Türkçe dil bilgisi:** "Velociraptor'dan", "Tyrannosaurus rex'ten" gibi ekler ünlü uyumuna göre seçiliyor ([js/kesfet.js](js/kesfet.js)).

## Kullanılan API ve veriler

| Kaynak | Ne için | Nerede |
|---|---|---|
| **Vikipedi REST API** (`https://tr.wikipedia.org/api/rest_v1/page/summary/{başlık}`) | Detay penceresindeki ve "Günün dinozoru"ndaki özet metin. Türkçe sayfa yoksa İngilizce Vikipedi kullanılıyor. Ücretsiz ve anahtarsız. | [js/veri.js, 118](js/veri.js#L118) |
| `data/dinozorlar.json` | 24 dinozorun bilgileri, fosil yerleri ve fotoğraf bilgileri | [js/veri.js, 13](js/veri.js#L13) |
| `data/dunya.json` | Kara parçaları, ülke ve ABD eyalet sınırları ([Natural Earth](https://www.naturalearthdata.com/), 1:110m, kamu malı) | [js/harita.js, 59](js/harita.js#L59) |

## Ekran görüntüleri

### Masaüstü ve telefon

| Sayfa | Masaüstü | Telefon |
|---|---|---|
| Ana Sayfa | ![Ana sayfa, masaüstü](ekran-goruntuleri/ana-sayfa-masaustu.webp) | ![Ana sayfa, telefon](ekran-goruntuleri/ana-sayfa-telefon.webp) |
| Dinozorlar | ![Dinozorlar, masaüstü](ekran-goruntuleri/dinozorlar-masaustu.webp) | ![Dinozorlar, telefon](ekran-goruntuleri/dinozorlar-telefon.webp) |
| Fosil Haritası | ![Fosil Haritası, masaüstü](ekran-goruntuleri/fosil-haritasi-masaustu.webp) | ![Fosil Haritası, telefon](ekran-goruntuleri/fosil-haritasi-telefon.webp) |
| Keşfet | ![Keşfet, masaüstü](ekran-goruntuleri/kesfet-masaustu.webp) | ![Keşfet, telefon](ekran-goruntuleri/kesfet-telefon.webp) |
| İletişim | ![İletişim, masaüstü](ekran-goruntuleri/iletisim-masaustu.webp) | ![İletişim, telefon](ekran-goruntuleri/iletisim-telefon.webp) |

### Özellikler

| | |
|---|---|
| ![Parasaurolophus detay penceresi](ekran-goruntuleri/detay-penceresi.webp) Detay penceresi ve Vikipedi özeti | ![T. rex fosil yerleri vurgulanmış harita](ekran-goruntuleri/harita-yakinlasma.webp) Haritada T. rex'in fosil yerleri |
| ![Boy karşılaştırıcı](ekran-goruntuleri/boy-karsilastirici.webp) Boy Karşılaştırıcı | ![Hata mesajları gösteren form](ekran-goruntuleri/form-hatalari.webp) Form hata mesajları |
| ![Karanlık modda Dinozorlar sayfası](ekran-goruntuleri/karanlik-mod.webp) Karanlık mod | ![Telefonda açık menü, karanlık mod](ekran-goruntuleri/karanlik-mod-telefon-menu.webp) Telefonda menü |

## Lighthouse puanları

Chrome Lighthouse, masaüstü ölçümü:

| Sayfa | Performans | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|
| Ana Sayfa | 97 | 100 | 100 | 100 |
| Dinozorlar | 100 | 100 | 100 | 100 |
| Fosil Haritası | 99 | 100 | 100 | 100 |
| Keşfet | 100 | 100 | 100 | 100 |
| İletişim | 100 | 100 | 100 | 100 |

## Yerelde çalıştırma

Sayfalar verileri `fetch` ile okuduğu için `index.html` dosyasına çift tıklayarak açınca dinozorlar yüklenmez (tarayıcı güvenlik kuralı). Yerelde açmak için:

1. Klasörü VS Code'da açın.
2. **Live Server** eklentisini kurun.
3. `index.html` dosyasına sağ tıklayıp **Open with Live Server** seçin.

## Klasör yapısı

```
├── index.html, dinozorlar.html, harita.html, kesfet.html, iletisim.html, 404.html
├── css/style.css          Tek stil dosyası (14 numaralı bölüm)
├── js/
│   ├── theme.js           Kayıtlı temayı sayfa çizilmeden uygular
│   ├── main.js            Tema düğmesi ve mobil menü (her sayfada)
│   ├── veri.js            fetch işlemleri, favoriler, Vikipedi API'si
│   ├── arayuz.js          Ortak öğe oluşturma ve yükleniyor/hata kutuları
│   ├── anasayfa.js        Günün dinozoru, dönem sayıları
│   ├── dinozorlar.js      Kartlar, arama, filtre, detay penceresi
│   ├── harita.js          SVG harita, işaretler, yakınlaşma
│   ├── kesfet.js          Zaman tüneli, aynı zaman aracı, boy karşılaştırıcı
│   ├── iletisim.js        Form doğrulama, taslak, gönderilen mesajlar
│   └── ses.js             Parasaurolophus sesi (Web Audio API)
├── data/
│   ├── dinozorlar.json    24 dinozor
│   └── dunya.json         Harita verisi (Natural Earth)
├── img/
│   ├── favicon.svg
│   └── dinozorlar/        24 fotoğraf (WebP)
└── ekran-goruntuleri/     README görselleri
```

## Kaynaklar

- **Dinozor bilgileri:** Vikipedi (Türkçe ve İngilizce) ile karşılaştırılarak derlendi. Uzunluk ve ağırlıklar bilimsel tahminlerdir.
- **Harita:** Made with [Natural Earth](https://www.naturalearthdata.com/). Kamu malı harita verisi.
- **Yazı tipleri:** [Google Fonts](https://fonts.google.com/): Bricolage Grotesque, IBM Plex Sans, IBM Plex Mono (SIL Open Font License).
- **Parasaurolophus sesi:** Kayıt değil, kodla üretilmiş bir canlandırma. Fikir, New Mexico Doğa Tarihi Müzesi ve Sandia Ulusal Laboratuvarları'nın Parasaurolophus ibiğinin bilgisayar modeliyle yaptığı ses çalışmasından geliyor.

### Görsel kaynakları

Dinozor fotoğrafları Wikimedia Commons'tan alındı, küçültülüp WebP biçimine çevrildi. Her fotoğrafın atfı sitede detay penceresinde de gösteriliyor.

| Dinozor | Yazar | Lisans | Kaynak |
|---|---|---|---|
| Eoraptor | Rjcastillo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Eoraptor_Lunensis_20250105.jpg) |
| Herrerasaurus | Eva K. | GFDL 1.2 | [Commons](https://commons.wikimedia.org/wiki/File:Herrerasaurus_ischigualastensis_DSC_2929.jpg) |
| Plateosaurus | FunkMonk | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Plateosaurus_Skelett_2.jpg) |
| Coelophysis | James St. John | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coelophysis_bauri_mount.jpg) |
| Dilophosaurus | Eduard Solà | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:DilophosaurusROM1.JPG) |
| Cryolophosaurus | Jens Lallensack | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Cryolophosaurus_skeletal_mount.jpg) |
| Megalosaurus | Ballista (İngilizce Vikipedi) | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Megalosaurus_display.JPG) |
| Stegosaurus | EvaK | CC BY-SA 2.5 | [Commons](https://commons.wikimedia.org/wiki/File:Stegosaurus_Senckenberg.jpg) |
| Allosaurus | Sheep81 | Kamu malı | [Commons](https://commons.wikimedia.org/wiki/File:Allosaurus_SDNHM.jpg) |
| Diplodocus | ScottRobertAnselmo | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:CM_Diplodocus.jpg) |
| Brachiosaurus | Matt Wedel | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Brachiosaurus_mount.jpg) |
| Giraffatitan | Axel Mauruszat | Attribution | [Commons](https://commons.wikimedia.org/wiki/File:Giraffatitan_brancai_Naturkundemuseum_Berlin.jpg) |
| Mamenchisaurus | Kabacchi | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mamenchisaurus_in_Japan.jpg) |
| Tyrannosaurus rex | ScottRobertAnselmo | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tyrannosaurus_Rex_Holotype.jpg) |
| Triceratops | Allie Caulfield (düzenleme: MathKnight) | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:LA-Triceratops_mount-2.jpg) |
| Ankylosaurus | Gary Todd from Xinzheng, China | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ankylosaurus_Skeleton_(31556851166).jpg) |
| Parasaurolophus | Zissoudisctrucker | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:FMNH_Parasaurolophus_fossil.jpg) |
| Velociraptor | Eduard Solà Vázquez | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Velociraptor_skeleton_white_background.jpg) |
| Therizinosaurus | PaleoNeolitic | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Therizinosaurus_Restoration.png) |
| Spinosaurus | 3blindMies | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:FSAC-KK-11888.jpg) |
| Argentinosaurus | William Irvin Sellers, Lee Margetts, Rodolfo Aníbal Coria, Phillip Lars Manning | CC BY 2.5 | [Commons](https://commons.wikimedia.org/wiki/File:Argentinosaurus_skeleton,_PLoS_ONE.png) |
| Carnotaurus | Roberto Murta | Kamu malı | [Commons](https://commons.wikimedia.org/wiki/File:Dinossauromcnpucminas.jpg) |
| Iguanodon | LadyofHats | Kamu malı | [Commons](https://commons.wikimedia.org/wiki/File:Iguanodon_bernissartensis_skull.JPG) |
| Muttaburrasaurus | SandwichCafe | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Muttaburrasaurus_mount.jpg) |

## Yapay zekâ beyanı

Ödev kuralları gereği, bu projede hangi araçlardan nerede ve nasıl yararlandığımı aşağıda belirtiyorum.

**Kod:** Siteyi geliştirirken yapay zekâ destekli kodlama aracı Claude Code'dan yararlandım. Konuyu, sayfaları ve özellikleri ben belirledim: fosil haritası, "Bu türü özel yapan ne?" bilgisi, dinozor sesi. Kodu bu yönlendirmelerle Claude Code'a parça parça yazdırdım. Her parçayı tarayıcıda deneyip onayladım; o parçanın değişikliklerini parça bitince commit'ledim. Hatalı ya da beğenmediğim yerleri düzelttirdim. Örneğin Velociraptor kartında "hindi büyüklüğünde" ifadesiyle 2 metrelik boy çelişiyordu; bunu fark edince "Boy" etiketini "Uzunluk" olarak değiştirttim.

**Tasarım:** Sitenin nasıl görüneceğini ben belirledim, Claude Code bunu CSS olarak yazdı. Kazı alanında tutulan bir saha defteri görünümü istedim: kareli kâğıt zemin, mürekkep ve kırmızı kalem renkleri, kesik çizgili kenarlar ve her dinozora verilen "örnek numarası". Renk kararlarını da ben verdim; örneğin Kretase'nin kırmızı kalmasını ben istedim. Hazır bir şablon kullanılmadı.

**Veri ve görseller:** 24 dinozorun listesini ben belirledim. Bilgiler Claude ile derlenip Vikipedi ile karşılaştırıldı. Fotoğraflar yapay zekâyla üretilmedi; Wikimedia Commons'taki serbest lisanslı fotoğraflar kullanıldı, kaynakları "Görsel kaynakları" bölümünde.

**Ses:** Parasaurolophus sesi hazır bir kayıt değil. Web Audio API ile kodla üretilen, bilimsel bir modelden esinlenen bir canlandırmadır.

**README:** Bu README'yi Claude ile birlikte hazırladım.
