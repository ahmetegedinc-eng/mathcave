# MathCave — Matematik Bölümü Ders Notları

Derleme adımı olmayan, tamamen statik bir site. Her şey tarayıcıda çalışır:
dosyaları herhangi bir statik barındırmaya (GitHub Pages, Netlify, Cloudflare Pages…)
yüklemek yeterli.

## Klasör yapısı

```
index.html              Sitenin tek sayfası (menü, arama penceresi)
css/stil.css            Tema: siyah zemin, koyu yeşil grafik kâğıdı kareleri
js/ayarlar.js           Site adı ve yorum (Giscus) ayarları
js/veriler.js           Ders listesi (sınıf, dönem, kod) ve araçlar
js/dizin.js             OTOMATİK üretilir — bölüm/konu dizini (elle düzenleme)
js/sozluk.js            Türkçe–İngilizce terim sözlüğü
js/depo.js              İlerleme ve takvim kayıtları (tarayıcıda, localStorage)
js/hesap.js             Hesap sistemi: giriş/kayıt ve ilerlemenin hesapla eşitlenmesi (Supabase)
js/ifade.js             Grafik çizicinin ifade çözümleyicisi
js/grafik.js            Grafik çizici
js/uygulama.js          Sayfalar ve yönlendirme (#/ders/mat2041/testler gibi)
defterler/<ders>/       OTOMATİK üretilir — notlar, testler, vizeler, formül
defterler/defter-ek.js  Defterlere eklenen ilerleme / bağlantı / sınav seçimi betiği
kaynak/<ders>/          Defterlerin kaynağı, sayfa sayfa (aşağıya bak)
araclar/defter-hazirla.py  Kaynaktan defterleri ve js/dizin.js'i üreten araç
araclar/yonet.py        Yerel sunucu + yönetim paneli (http://localhost:8000/yonetim)
araclar/yonetim.html    Yönetim panelinin sayfası
araclar/supabase-kurulum.sql  Hesap sistemi için veritabanı tablosu ve güvenlik kuralları
CLAUDE.md               Claude'un defterleri nasıl güncelleyeceğine dair notlar
```

## Yerelde açmak ve yönetim paneli

Defterler `iframe` ile açıldığı için dosyaya çift tıklamak yerine küçük sunucuyu kullan
(sitenin ana klasöründe, Terminal'de):

```bash
python3 araclar/yonet.py
```

- Site: `http://localhost:8000`
- Yönetim paneli: `http://localhost:8000/yonetim`

Panelde her dersin sayfalarını görürsün ve şunları değiştirebilirsin:

- **Sitede göster** — işareti kaldırınca sayfa gizlenir (silinmez, geri açılabilir).
- **Bölüm** — Notlar, Testler ya da Örnek Vizeler.
- **Sınav** — Genel, 1. Vize, 2. Vize ya da Final. Bir derste birden çok sınav varsa ders sayfasında
  "Sınav: Tümü · 1. Vize · 2. Vize" seçimi çıkar; ilerleme ve sekme sayıları da buna göre hesaplanır.
  *Genel* sayfalar (giriş sayfası gibi) her seçimde görünür.

**Kaydet ve siteyi güncelle** düğmesi `ders.json`'u yazar ve siteyi yeniden oluşturur.
Kapatmak için Terminal'de `Ctrl+C`.

## Defterlerin kaynağı

Her ders `kaynak/<ders>/` altında parça parça durur:

```
kaynak/analiz-3/
  ders.json       sayfa listesi: id, bölüm, sınav, gizli, hafta, eklendi
  sayfalar/       her sayfa ayrı dosya (u1.html, t1a.html, …)
  sorular.json    vize oluşturucunun soru havuzu: konu, zorluk, teorik/uygulama etiketleri
  sorular/        havuzdaki her soru çözümüyle ayrı dosya (v1-2.html, …)
  menu.html       defterin kenar menüsü
  ust.html        defterin başı (stiller) — <!--MENU--> yerine menu.html girer
  alt.html        defterin sonu (betikler)
```

Elle değişiklik yaptıysan siteyi yeniden oluştur:

```bash
python3 araclar/defter-hazirla.py
```

Araç eksik dosya, listede olmayan sayfa ya da geçersiz değer görürse uyarı verir.

### Bu haftanın notları

Menüdeki **Bu hafta** sayfası son 7 günde eklenen konuları ve testlerini ders ders, hafta hafta
gösterir ("Analitik Geometri 1 · 9. hafta: Konuyu oku, Test Kolay/Orta/Zor"). Yeni bir şey eklendiyse
menüdeki bağlantıda yeşil bir nokta yanar; o hafta bir şey eklenmediyse en son eklenen hafta gösterilir.

- Yeni sayfa ekleyip aracı çalıştırınca araç `ders.json`'daki kaydına `"eklendi": "<bugün>"` yazar
  (yalnızca git'te henüz olmayan sayfalara; eski sayfalar etkilenmez). Tarihi elle de değiştirebilirsin.
- Konu sayfasının kaydına `"hafta": 9` yaz. Testler haftayı konudan alır; testleri sonradan eklersen
  onlar da eklendikleri hafta "yeni" diye konunun altında görünür.

## Vize oluşturucu

Menüdeki **Vize** sayfasında ders, konular, zorluk (Kolay / Orta / Zor / Karışık), teorik–uygulama
ağırlığı, soru sayısı ve süre seçilir; site soru havuzundan sana özel bir vize hazırlar (sayaç,
çözümler, yazdırma). Aynı ayarlarla "Yeniden karıştır" farklı sorular getirir. Eski örnek vizeler
aynı sayfada "Hazır vizeler" altında durur.

Havuz `kaynak/<ders>/sorular.json` ve `sorular/` klasöründedir. Yeni soru eklemek için Claude'a
"Analiz 3 vize havuzuna 2. vize konularından soru ekle" demen yeterli.

## Çalışma araçları

- **Kalem** (defterlerde sağ alttaki ✎): kalem, fosforlu, silgi, çizgi, dikdörtgen, elips. Çizimler
  `mbdn.cizim`e kaydedilir ve hesapla eşitlenir. iPad'de Apple Pencil kullanılınca parmak sayfayı kaydırır.
- **Gece modu** (defterlerde ☾ düğmesi): notları koyu zemine çevirir; tercih bütün defterlerde geçerli.
- **PDF indir** (ders sayfasında): tüm ders, notlar, testler ya da örnek vizeler; çözümler ve çizimler isteğe bağlı.
  Tarayıcının yazdırma penceresinde "PDF olarak kaydet" seçilir.
- **Hata defteri** (Pratik → Hata defterim): testlerde yanlış seçilen şıklar kendiliğinden eklenir, açık uçlu
  sorular "Hata defterime ekle" düğmesiyle; "Tekrar çöz" yalnızca bu soruları gösterir, doğru çözülen çıkar.
- **Tekrar kartları** (Pratik → Tekrar kartları): `js/sozluk.js`teki terimlerden aralıklı tekrar kartları.
  Yeni terim eklemek sözlüğe satır eklemek kadar kolay; kartlar kendiliğinden oluşur.

## Defterleri Claude ile güncellemek

Yeni konu, test ya da vize eklemek veya bir sayfanın içeriğini değiştirmek için bu klasörü
Claude Code'da açıp isteğini yazman yeterli. Örnekler:

- "Analiz 3'e 10–14. haftaların konularını ve testlerini ekle, 2. vize olarak işaretle."
- "Cebir 1'deki Problem Set 2'nin 3. sorusunda hata var, düzelt."
- "Diferansiyel Denklemler vize havuzuna 2. vize konularından 15 soru ekle."

Claude, `CLAUDE.md` dosyasındaki notlara göre yeni sayfaları `sayfalar/` altına yazar, `ders.json`'a ve
`menu.html`'e ekler ve siteyi yeniden oluşturur. Notlarının kaynağını (ders notu, PDF, fotoğraf) da
eklersen sonuç daha iyi olur.

## Değişiklik geçmişi (git)

Proje git ile takip edilir; her güncellemeden sonra bir kayıt (commit) alınabilir. Bir şey bozulursa
Claude'a "son değişikliği geri al" ya da "dünkü hâline dön" demen yeterli. Kendin bakmak istersen:

```bash
git log --oneline
```

## Yeni ders eklemek

1. `kaynak/<yeni-ders>/` klasörünü mevcut bir dersin düzeniyle oluştur: `ust.html`, `menu.html`,
   `alt.html`, `sayfalar/` ve `ders.json` (`kod`, `klasor`, `formul`, `birim`, `sayfalar`).
   En kolayı bunu Claude'a yaptırmak: "Topoloji için yeni bir defter başlat."
2. `python3 araclar/defter-hazirla.py` ile siteyi oluştur.
3. `js/veriler.js` içinde dersin kaydına `klasor` değerini yaz.
   Klasörü boş olan dersler sitede "Yakında" olarak görünür.
4. İstersen `js/sozluk.js` dosyasına dersin terimlerini ekle.

## Yorumlar (Giscus)

Site yayınlandıktan sonra:

1. Sitenin GitHub deposunda **Discussions** özelliğini aç.
2. <https://giscus.app> sayfasında depoyu seç; sayfa sana `repo`, `repoId`,
   `category` ve `categoryId` değerlerini verir.
3. Bu değerleri `js/ayarlar.js` içindeki `yorumlar` alanına yaz.

Değerler boş olduğu sürece ders sayfalarında yorumlar yerine bilgi kutusu görünür.

## Hesap sistemi (Supabase)

> **24 Aralık 2026'dan beri kapalı.** Kişisel veri sunucuda tutulmasın diye `js/ayarlar.js` içindeki
> `hesap` alanı boş bırakıldı; ilerleme yalnızca tarayıcıda durur. Yeniden açmak, gizlilik sayfasına
> aydınlatma metni eklemeyi ve yurt dışına aktarım (KVKK m. 9) yükümlülüklerini yeniden gerektirir.

Giriş yapan herkesin ilerlemesi (çalışılan bölümler, test skorları, sınav takvimi, vize
geçmişi, çıkan sorular) kendi hesabına kaydedilir; başka bir cihazda giriş yapınca kaldığı yerden
devam eder. Giriş isteğe bağlıdır: hesapsız kullanım eskisi gibi tarayıcıda çalışır. İlk girişte o
tarayıcıdaki mevcut ilerleme hesaba eklenir. Ayar boşken sağ üstteki **Giriş** düğmesi görünmez.

Kurulum (bir kez, ücretsiz):

1. <https://supabase.com> üzerinde hesap aç ve yeni bir proje oluştur (bölge: Avrupa).
2. Projede **SQL Editor → New query**: `araclar/supabase-kurulum.sql` dosyasının tamamını
   yapıştır ve **Run**. Bu, `ilerleme` tablosunu ve "herkes yalnızca kendi kaydını görür"
   kuralını (RLS) kurar.
3. **Authentication → URL Configuration**:
   - *Site URL*: sitenin yayındaki adresi (henüz yoksa `http://localhost:8000`).
   - *Redirect URLs*: `http://localhost:8000/**` ve yayındaki adres + `/**`.
   Yalnızca eski e-postalı hesapların şifre sıfırlama bağlantısı bu adreslere döner.
4. **Authentication → Sign In / Providers → Email**: sağlayıcı açık, **Confirm email kapalı**
   olmalı. Kayıt kullanıcı adıyla yapılır; Supabase'e `ad@kullanici.mathcave.org` biçiminde, gerçek
   olmayan bir kimlik gider. Onay açılırsa kimse kayıt olamaz.
5. **Project Settings → API** (ya da **Connect**): *Project URL* ve **anon / publishable**
   anahtarını `js/ayarlar.js` içindeki `hesap` alanına yaz.
   **`service_role` / secret anahtarını asla siteye koyma** — o anahtar bütün kuralları aşar.
   anon anahtarının sitede görünmesi normaldir; güvenliği 2. adımdaki kurallar sağlar.

6. `js/ayarlar.js` → `iletisim`: gizlilik sayfasında (`#/gizlilik`) görünecek ad ve iletişim adresi.

Şifreler e-posta olmadığı için sıfırlanamaz; giriş yapılıysa hesap sayfasından değiştirilebilir. Eski e-postalı
hesaplar aynı sayfadan kullanıcı adına geçer (`kullanici_adina_gec`), herkes hesabını silebilir (`hesabimi_sil`).
İki işlev de `supabase-kurulum.sql` içindedir; dosya değişince SQL Editor'de yeniden çalıştırılmalıdır.

Arkadaşlarının kullanabilmesi için sitenin yayında olması gerekir (bkz. **Yayınlamak**).
Ücretsiz Supabase projeleri bir hafta hiç kullanılmazsa duraklatılır; panelden tek tıkla açılır.

## Yayınlamak

Klasörün tamamını (gerekirse `kaynak/`, `araclar/`, `CLAUDE.md` ve `DESIGN-IS-*` denetim notları hariç) statik barındırmaya yükle.
Ek bir ayar gerekmez; adresler `#/…` biçiminde olduğu için her sunucuda çalışır.

## Notlar

- Giriş yapılmadıysa ilerleme, takvim ve grafikler yalnızca o tarayıcıda saklanır. **İlerleme**
  sayfasından yedek indirilebilir ve başka bir cihaza yüklenebilir. Giriş yapılınca hesaba da
  kaydedilir (grafik çizicinin ifadeleri dahil).
- Grafik çizicide `1/2x` ifadesi `1/(2x)` olarak okunur; `x/2` için `x/2` ya da `(1/2)x` yaz.
