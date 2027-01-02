# Matematik Bölümü Ders Notları — Claude için çalışma notları

Kullanıcı Türkçe yazar; yanıtlar Türkçe olmalı. Site derleme adımı olmayan statik bir sitedir
(ayrıntılar README.md'de). Bu dosya, defterleri güncelleme isteklerinin nasıl yapılacağını anlatır.

## Defterlerin yapısı

Her ders `kaynak/<klasör>/` altında parça parça durur:

- `ders.json` — sayfa listesi. Her kayıt: `{ "id", "bolum", "sinav", "gizli" }`
  - `bolum`: `notlar` | `testler` | `vizeler`
  - `sinav`: `genel` | `1v` | `2v` | `final` — iç kayıt; sitede 1./2. vize seçimi ya da etiketi **gösterilmez** (değişebilir, yanıltıcı olmasın)
  - `gizli: true` → sayfa sitede görünmez, dosyası durur
  - `hafta`: konunun dönemdeki haftası (ör. `9`); "Bu hafta" sayfasında "9. hafta" diye görünür
  - `eklendi`: `"YYYY-AA-GG"`; git'te olmayan yeni sayfalara araç bugünün tarihini kendisi yazar.
    Sitedeki **Bu hafta** sayfası (`#/bu-hafta`) bu takvim haftasını (pazartesi–pazar) ve geçen haftayı ayrı ayrı gösterir;
    sayfalar konunun `islendi` gününe göre haftaya düşer; `islendi`si olmayanlar (deneme, çıkmış, alıştırma) takvimde görünmez, güncelleme kutusuna yazılır. Menüdeki nokta son 7 günde eklenenleri sayar.
  - `islendi`: `"YYYY-AA-GG"` ya da birden çok ders için liste `["2026-11-30", "2026-12-01"]`: konunun derste
    işlendiği gün(ler) (konu sayfasına yazılır). "Bu hafta" sayfası konuyu **işlendiği her günün altında** gösterir
    ve o gün işlenen bölümleri sayfadaki `<span class="gun">` etiketlerinden yazar.
    Liste ile sayfadaki gün etiketleri uyuşmazsa araç uyarır. `hafta` konunun son işlendiği günün haftasıdır. Kullanıcı notları gönderirken
    tarihi söyler (ör. "23 Kasım defteri, 27 Kasım tahta"); bilinmiyorsa sor.
  - `formul`: formül kâğıdı sekmesinde gösterilecek sayfa id'leri
  - `birim`: test id'sinden konu id'sini bulan [desen, yerine] (ör. `t3a` → `u3`)
- `ders.json` üst alanı `ders_gunleri` (ör. `["salı", "çarşamba"]`): haftalık ders programı. `islendi` tarihi bu günlerden
  birine düşmezse araç uyarır. Program (2026 Güz): Dif. Denk. pzt+cuma, Analitik Geometri pzt+salı, Cebir salı+çarşamba,
  Analiz 3 çarşamba+cuma. Programdaki diğer dersler (Sosyal Sorumluluk, Atatürk İlkeleri) önemsiz.
- **Tamamlanmış dersler** (şimdilik Analiz 2, MAT1142, `kaynak/analiz-2/`): dönem içi takip edilmez; **tarih yazılmaz**
  (`islendi`, `hafta`, `ders_gunleri`, `<span class="gun">` yok), bütün sayfalar `"sinav": "genel"`. Analiz 2 düzeni:
  konu `uN`, hemen ardından çözümlü sayfa `cN`, testler `tNa/b/c` (Kolay/Orta/Zor, 10 soru, sonuncusu I-II-III öncüllü),
  formül kâğıdı `cheat`; ana metin Türkçe; havuz soruları `y-uN-k1…z3` (%20–30 `teorik`); örnek vize yok.
  Kaynak nottaki hatalar sessizce düzeltilir: doğrusu doğrudan yazılır, "derste yanlış yazıldı" gibi bir not **konmaz**.
- **Analiz 1** (MAT1141, `kaynak/analiz-1/`) da tarihsizdir, bütün sayfalar `"sinav": "genel"`. Düzen: konu `uN` (N=1–13), ardından
  testler `tNa/b/c` (Kolay/Orta/Zor, 10 soru, sonuncusu I-II-III öncüllü); konulardan sonra çözümlü sorular `c1…c13`, formül kâğıdı `cheat`.
  Havuz soruları `y-uN-k1…k3, o1…o4, z1…z3` (Kolay 15, Orta 20, Zor 25 puan). Notlar sade Türkçe; çözümlerde her adım gösterilir.
- **Soyut Matematik** (MAT1161, `kaynak/soyut-matematik/`) da tarihsizdir, ama 1 vize + final düzenindedir: konu 1–9 `"1v"`,
  10–16 `"final"`. Düzen: konu `kN` (N=1–16), hemen ardından konu tekrar testi `tN` (15 soru; `birim` `tN` → `kN`);
  konu sayfalarında `.box.thm` teorem kartları (★ önem, "Akılda tut", ispat iskeleti, tam ispat) ve `.box.prac` alıştırmalar.
  Sınav hazırlık: `isinma`, `dy-vize`, `dy-final` (D/Y + ispat, testler), `onemli-vize` / `onemli-final` (önemli teorem ve
  ispatlar; formül kâğıdı sekmesi). Çözümlü geçmiş sınavlar `vYYYY` / `fYYYY` (yıl = sınavın yapıldığı takvim yılı: vize Kasım, final Ocak; kişi adı yazılmaz),
  örnek sınavlar `ov1–3`, `of1–3` (her biri 4 soru, 100 puan). Ana metin Türkçe; havuz soruları `y-kN-k1…z2` (Kolay 10, Orta 15, Zor 20 puan).
- **Final sayfaları** (Dif. Denk.): `cf1…cf6` çıkmış finaller (konuya göre), `fd1…fd4` "Final Denemesi N" (4 soru × 25: kuvvet serisi, Laplace, sistem,
  bir de sürpriz soru). Analiz 3'te de `fdN` final denemeleri var; `fd6–fd8` kullanıcı isteğiyle deneme olarak gizli (çok deneme olmasın), soruları yalnızca havuzda. Çözüm biçimi `.steps.alt` + `p.ger` ("← gerekçe"); her soru aynı id'lerle havuzda da durur
  (`cf1-1`, `fd1-1`, …): birini düzeltirken ikisini de düzelt.
- `sayfalar/<id>.html` — tek sayfa: `<section class="sheet" id="<id>">…</section>`
- `menu.html` — kenar menüsü (`<nav id="side">`). Yeni sayfa eklenince buraya bağlantı eklenmeli.
- `ust.html` / `alt.html` — defterin başı (stiller) ve sonu (betikler). Genelde dokunulmaz.
- `sorular.json` + `sorular/<qid>.html` — **vize oluşturucunun soru havuzu** (aşağıya bak).

### Vize soru havuzu

Sitede vizeler notlardan ayrıdır: kullanıcı `#/vize` sayfasında ders, konu, zorluk, teorik/uygulama
ağırlığı ve soru sayısı seçer; site havuzdan soru seçip `defterler/<klasör>/vize.html?soru=…` ile gösterir.
Eski örnek vize sayfaları (`bolum: "vizeler"`) "Hazır vizeler" olarak oluşturucudan açılır.

- `sorular.json`: `{ "konular": [{ "id", "ad" }], "sorular": [{ "id", "kaynak", "puan", "zorluk", "tur", "konular" }] }`
  - `zorluk`: `Kolay` | `Orta` | `Zor`; `tur`: `teorik` (tanım/ispat/kavram) | `uygulama` (hesap)
  - `konular`: sorunun ölçtüğü konu id'leri (ders.json'daki konu sayfaları; ör. Analiz 3 `u4`)
  - `kaynak`: sorunun geldiği sayfa (ör. `v3`) ya da yeni yazılanlar için `yeni`; `gizli: true` havuzdan çıkarır
- `sorular/<qid>.html` tam olarak iki bloktan oluşur:
  ```html
  <div class="mbdn-soru-metin"> …soru (dersin vize sayfalarındaki biçimle)… </div>
  <div class="mbdn-cozum"> …çözüm ve puanlama… </div>
  ```
  Biçim için aynı dersten birkaç `sorular/*.html` dosyasını oku ve taklit et (Analiz 3/Dif: `.q.vq`,
  Analitik Geometri: `.vq`, Cebir: `p.part` + `.q`; yeni Cebir soruları `<span class="mx">` ile, bkz. `sorular/y-*.html`).

`defterler/` ve `js/dizin.js` **üretilen** dosyalardır; elle düzenlenmez.
Araç ayrıca `index.html`'deki `css/`, `js/` bağlantılarına ve defter adreslerine içerikten üretilen `?v=` sürümü
ekler (tarayıcı eski kopyayı kullanmasın diye). Bu yüzden `js/` ya da `css/` altında bir dosya değişince de
aracı çalıştır; `?v=` değerlerini elle yazma.
İstisna: `defterler/defter-ek.js` (ilerleme, `?yazdir=1` PDF görünümü) ve `defterler/defter-kalem.js` (kalem, `mbdn.cizim`) elle yazılır.
`defterler/<ders>/tumu.html` (notlar+testler+vizeler) yalnızca "PDF indir" içindir.
Hata defteri soruları sayfa id'si + sayfadaki `.q, .tf` sırasıyla tutar (`defter-ek.js`); bir test sayfasında
soruların sırasını değiştirmek o sayfanın hata kayıtlarını kaydırır, gerekmedikçe yeni soruyu sona ekle.
Araç içeriği de denetler: her çoktan seçmeli soruda tam bir doğru şık (`data-ok="1"` ya da `data-ans` ↔ `data-k`),
`.mx` / `$…$` formüllerinde kapanmamış `{`, eşleşmeyen `\begin/\end`, `\left/\right`, tek kalan `$`, ve hiçbir yere
gitmeyen `href="#…"` bağlantıları uyarı verir.
Her değişiklikten sonra şu komut çalıştırılmalı ve uyarı kalmamalı:

```bash
python3 araclar/defter-hazirla.py
```

## Sık istekler

**"X dersine 9–15. haftaları / 2. vize konularını ekle"**
1. Önce o dersin mevcut sayfalarından birini (bir konu sayfası ve bir test) okuyup biçimi birebir taklit et:
   sınıf adları, test yapısı (`.q.mcq`, `data-ans`, `.score`), çözüm bağlantıları, zorluk rozetleri.
   Sayfa dosyalarını tek tek oku; ust.html / alt.html çok büyük, tamamını okuma.
2. Yeni sayfaları `sayfalar/` altına yaz, id'leri mevcut düzene uydur (Analiz 3: `u10`, `t10a`…;
   Analitik Geometri: `k11`, `k11-e`…; Cebir: `n-…`, `ps4`…; Cebir konu tekrar testi `t-<konu>`, ör. `n-cyclic` → `t-cyclic`).
3. `ders.json`'a doğru yere ekle; yeni konular için `"sinav": "2v"` (ya da kullanıcının dediği sınav).
   Konu sayfasına `"hafta": N` ve `"islendi": "YYYY-AA-GG"` yaz (kullanıcı "9. hafta" dediyse 9; bilinmiyorsa sor). Testler haftayı
   `birim` ile konudan alır; Cebir'de `birim` yalnızca `t-<konu>` → `n-<konu>` tekrar testlerini bağlar; diğer Cebir testlerine `hafta` yaz.
   Cebir defterinde çoktan seçmeli sorular Analitik Geometri biçimindedir (`.q.mcq`, `button.opt data-ok`, `details.qs`; betiği `alt.html`'de).
   `eklendi`yi elle yazma, araç yazar (commit'ten önce aracı çalıştır).
   Konu sayfasının sonundaki test bağlantıları ("Genel tekrar testine git" / "Konunun testleri") `birim`den otomatik gelir.
   Havuzda en az 3 sorusu olan konuların sonunda "Bu konudan deneme vizesi oluştur" bağlantısı da otomatik çıkar (`#/vize?ders=…&konu=…`).
   Konusunda `islendi` olmayan testler "Bu hafta"da görünmez.
   Bir konu birden çok derse yayıldıysa (ör. dönme iki derste işlendi) ayrı konu sayfası açma: aynı konu sayfasında topla,
   her `h3` başlığına dersin gününü `<span class="gun">30 Kasım</span>` ile yaz; `islendi` konunun işlendiği bütün günlerin listesi olsun.
   **Ders tarihi yalnızca bu etiketlerle verilir:** düz metne, alt başlığa (`<small>`) ya da kutu başlıklarına tarih yazılmaz
   ("30 Kasım dersi", "(lecture, 24 Kasım)", "2 Aralık'ta…" yok; gerekirse "önceki derste" de). `defter-ek.js` gün etiketlerini
   yalnızca bu hafta ve geçen hafta için gösterir, eskileri gizler. Çıkmış sınavların tarihleri (sınavın kimliği) kalabilir.
   Konu sayfası biçimi: ana metin İngilizce, her adımın altında Türkçe (`.box.tr` ya da `p.trn`); fikir kutusu `.box.idea`;
   Cebir 1'de ispat ve örnekler ayrıntılı adım biçimindedir (örnek: `n-hom.html`): `p.plan` (Türkçe hedef + strateji), sonra
   `div.steps.ayr` içinde başlıklı adımlar; her eşitlik satırı `div.zn` (`span.zf` formül, `span.zs` "← gerekçe"), adımın
   nedeni `p.nd` (Türkçe "Neden?"); ara cebir atlanmaz.
   Konu içi `.pq` ve konu tekrar testi (`t-*`) çözümleri de bu biçimdedir; testte ayrıca yanlış şıkların neden yanlış olduğu yazılır.
   her bölümden sonra `.box.prac` içinde `.pq` soruları (`.lv e|m|h` rozeti, `details.qs` çözüm). `.q` sınıfını kullanma (hata defteri).
4. `menu.html`'e bağlantıları ekle (aynı sınıflarla: ör. Analiz 3'te `l0` konu, `l1` alt başlık, `l2 te|tm|th` testler).
5. Aracı çalıştır, uyarıları gider, siteyi önizlemede aç ve yeni sayfaları ders sayfasında aç.

**"X dersinin vize havuzuna 2. vize soruları ekle"** → her soru için `sorular/<qid>.html` yaz
(id: `v2-…` ya da `y-<konu>-<n>`), `sorular.json`'a etiketleriyle ekle; yeni konu gerekiyorsa `konular`'a da ekle.
Her konu için Kolay/Orta/Zor ve teorik/uygulama karışık olsun ki oluşturucu her seçimi karşılayabilsin.
Aracı çalıştır, `#/vize` sayfasında o konuları seçip birkaç vize oluşturarak dene.

**"Şu sayfayı kaldır"** → `ders.json`'da `"gizli": true` yap (dosyayı silme). Kullanıcı açıkça kalıcı
silmek isterse önce onay al, sonra dosyayı ve ders.json kaydını sil, menu.html'den bağlantıyı çıkar.

**"Şu sayfadaki hatayı düzelt / soruyu değiştir"** → yalnızca ilgili `sayfalar/<id>.html` dosyasını düzenle.

## Dil

- Hoca adı hiçbir yerde yazılmaz. "Hoca sever / hocanın sorduğu / hoca bunlardan soruyor" gibi ifadeler yerine nötr sınav dili
  kullanılır: "sınavda sık sorulan", "sınavda sorulabilir", "sınav soru tarzı", "dersteki gösterim", "derste çözülen sorular".

## Matematik yazımı

- Analiz 3, Diferansiyel Denklemler 1: KaTeX tarayıcıda çalışır.
  Satır içi: `<span class="mx">x^2</span>`, blok: `<div class="mathblock">…</div>` (mevcut sayfalara bak).
- Analitik Geometri 1: KaTeX auto-render, `$…$` / `$$…$$`; makrolar `\vv`, `\ip`, `\nm`, `\R`.
- Cebir 1: eski sayfalarda matematik **önceden işlenmiş** KaTeX HTML'i olarak durur (dokunma).
  Yeni içerik diğer dersler gibi yazılır: `<span class="mx">…</span>` (satır içi), `<span class="mx d">…</span>` (blok);
  alt.html'deki KaTeX 0.16.47 betiği bunları işler. Makrolar: `\Z`, `\R`, `\Q`.
  Permütasyon çarpımı sağdan sola.

## Diğer

- **iPad notları** (el yazısı görünümlü, konu konu PDF): `python3 araclar/ipad-notlar.py --degisen` kaynağı değişen
  not sayfalarının PDF'ini yeniden üretir (`ipad/<klasör>/<id>.pdf`) ve `js/ipad.js` listesini yazar; ders sayfasında
  "iPad notları" menüsünde görünür. Bir not sayfası eklenince ya da değişince bu komutu da çalıştır (Google Chrome gerekir).
  Görünüm `araclar/ipad-notlar.css`'te. `ipad/` ve `js/ipad.js` elle düzenlenmez.

- Yeni bir ders eklemek: README.md → "Yeni ders eklemek".
- Pratik → Tekrar kartları: `js/kartlar.js` (önemli formül ve teoremler; biçim dosyanın başında). Yeni konu
  eklenince o konunun 1–3 temel formül/teoremini kart olarak eklemek iyi olur. Terim sözlüğü (`js/sozluk.js`) ayrı durur.
- **İspatı tamamla** (üst menü, `#/ispat`, `js/ispat-tamamla.js`): boşluklu sınav ispatları, yalnızca ispat ağırlıklı
  dersler (şimdilik Cebir 1; sırada Soyut Matematik). Biçim dosyanın başında: `[[doğru // yanlış ?? açıklama // yanlış]]`
  seçmeli boşluk, `<<ne yazılacak :: örnek çözüm>>` "kendin yaz" adımı (yalnızca Zor mod). Yeni ders eklemek için yalnızca
  o dersin kodu ve konu id'leriyle `I\`…\`` blokları yaz; ders seçimi kendiliğinden çıkar. İspat id'si `mbdn.ispat` kaydının
  anahtarıdır (eşitlenir), değiştirme. Sıra = sitedeki sıra (konu sırasıyla yaz).
- Ayarlar sayfası (`#/ayarlar`, `js/uygulama.js`): tema (`mbdn.tema`: sistem/koyu/açık; site ve defterler ortak, defterdeki ay/güneş düğmesi de bunu yazar),
  Derslerim (`mbdn.derslerim`: ana sayfa sekmesi, Bu hafta, günün testi), notlarda yazı boyutu (`mbdn.yazi`, `defter-ek.js`), yedek/sıfırlama.
  Açık tema `css/stil.css`'teki `html[data-tema="acik"]` değişkenleriyle gelir: yeni stillerde renk sabit yazma, değişken kullan.
  Yazı boyutu (`--b1`…`--b7`) ve köşe (`--yaricap`, `--yaricap-orta`, `--yaricap-az`) için de sabit px yazma.
  Üst menü `index.html`'de: Dersler, Bu hafta, **Çalış** (Pratik, İspatı tamamla, Vize), **Araçlar** (Formüller, Sözlük, Grafik), İlerleme, Takvim.
  Tema seçilmediyse koyu; "Sistem" seçilirse cihazın koyu/açık ayarı izlenir.
- Pomodoro (`#/pomodoro`, `js/uygulama.js`): sayaç durumu `mbdn.pomodoro` (eşitlenmez), tamamlanan turlar `mbdn.odak` (eşitlenir).
- Kullanıcı yerel yönetim panelini `python3 araclar/yonet.py` ile açar (http://localhost:8000/yonetim);
  panel yalnızca ders.json'daki `bolum`, `sinav`, `gizli` alanlarını değiştirir.
- Hesap sistemi (şimdilik kapalı): `js/hesap.js` (Supabase, README → "Hesap sistemi"). Eşitlenen anahtarlar
  `Hesap` içindeki `ANAHTARLAR` listesindedir; yeni bir `mbdn.*` kaydı eklenirse oraya ve
  `birlestir()`'e de eklenmeli. `js/ayarlar.js`'e yalnızca anon/publishable anahtar yazılır,
  service_role anahtarı asla. Tablo değişirse `araclar/supabase-kurulum.sql` güncellenir.
  **Hesap sistemi 24 Aralık 2026'da KVKK nedeniyle kapatıldı** (`js/ayarlar.js` → `hesap` boş): ilerleme yalnızca tarayıcıda,
  cihazlar arası geçiş yedek dosyasıyla. Kullanıcıdan açıkça istenmeden yeniden açma; açılırsa aydınlatma ve yurt dışı aktarım yeniden gerekir.
  Kod duruyor (kullanıcı adı + şifre, e-postasız). Toplanan veri ya da dış hizmet değişirse `#/gizlilik` (`js/uygulama.js` → `gizlilik()`) da güncellenir.
- **Çıkmış sınavlar gizli** (telif, 24 Aralık 2026): `p2016`, `p2016y`, `p2017`, `pkm`, `fgecen`, `vize-analiz`, `vize2-gercek`, Soyut `vYYYY`/`fYYYY`
  ve havuzdaki soruları `"gizli": true`. Hak sahibinden izin gelmeden açma; yeni gerçek sınav eklemeden önce kullanıcıya sor.
  Menü bağlantılarını araç gizler; sayfa içi bağlantı elle eklenir.
  **İstisna:** Dif. Denk. `cf1…cf6` ("Çıkmış Final Soruları", testler) kullanıcının kararıyla (2 Ocak 2027) aynı sayılarla ve herkese açık.
- **Son güncelleme kutusu** ("Bu hafta" sayfasının sağında): `js/guncelleme.js`. Her commit'ten hemen önce son push'tan (`origin/main`) beri
  eklenenlere göre baştan yaz (ders başına en çok iki kısa cümle + `zaman`: o anın saati), sonra aracı çalıştır. Henüz push edilmemiş
  önceki commit'lerin maddeleri kalır; yalnızca ziyaretçinin göreceği değişiklikler yazılır.
- Proje git ile takip edilir. Anlamlı her güncellemeden sonra kullanıcıya commit önermek iyi olur.
