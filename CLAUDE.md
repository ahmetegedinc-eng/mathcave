# Matematik Bölümü Ders Notları — Claude için çalışma notları

Kullanıcı Türkçe yazar; yanıtlar Türkçe olmalı. Site derleme adımı olmayan statik bir sitedir
(ayrıntılar README.md'de). Bu dosya, defterleri güncelleme isteklerinin nasıl yapılacağını anlatır.

## Defterlerin yapısı

Her ders `kaynak/<klasör>/` altında parça parça durur:

- `ders.json` — sayfa listesi. Her kayıt: `{ "id", "bolum", "sinav", "gizli" }`
  - `bolum`: `notlar` | `testler` | `vizeler`
  - `sinav`: `genel` | `1v` | `2v` | `final` (`genel` her sınav seçiminde görünür)
  - `gizli: true` → sayfa sitede görünmez, dosyası durur
  - `formul`: formül kâğıdı sekmesinde gösterilecek sayfa id'leri
  - `birim`: test id'sinden konu id'sini bulan [desen, yerine] (ör. `t3a` → `u3`)
- `sayfalar/<id>.html` — tek sayfa: `<section class="sheet" id="<id>">…</section>`
- `menu.html` — kenar menüsü (`<nav id="side">`). Yeni sayfa eklenince buraya bağlantı eklenmeli.
- `ust.html` / `alt.html` — defterin başı (stiller) ve sonu (betikler). Genelde dokunulmaz.

`defterler/` ve `js/dizin.js` **üretilen** dosyalardır; elle düzenlenmez.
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
   Analitik Geometri: `k11`, `k11-e`…; Cebir: `n-…`, `ps4`…).
3. `ders.json`'a doğru yere ekle; yeni konular için `"sinav": "2v"` (ya da kullanıcının dediği sınav).
4. `menu.html`'e bağlantıları ekle (aynı sınıflarla: ör. Analiz 3'te `l0` konu, `l1` alt başlık, `l2 te|tm|th` testler).
5. Aracı çalıştır, uyarıları gider, siteyi önizlemede aç ve ders sayfasında sınav seçimini dene.

**"Şu sayfayı kaldır"** → `ders.json`'da `"gizli": true` yap (dosyayı silme). Kullanıcı açıkça kalıcı
silmek isterse önce onay al, sonra dosyayı ve ders.json kaydını sil, menu.html'den bağlantıyı çıkar.

**"Şu sayfadaki hatayı düzelt / soruyu değiştir"** → yalnızca ilgili `sayfalar/<id>.html` dosyasını düzenle.

## Matematik yazımı

- Analiz 3, Diferansiyel Denklemler 1, Analitik Geometri 1: KaTeX tarayıcıda çalışır.
  Satır içi: `<span class="mx">x^2</span>`, blok: `<div class="mathblock">…</div>` (mevcut sayfalara bak).
- Cebir 1: matematik **önceden işlenmiş** KaTeX HTML'i olarak durur ve defterde KaTeX betiği yoktur.
  Yeni Cebir sayfası yazmadan önce bunu kullanıcıyla konuş: ya alt.html'e KaTeX (cdn.jsdelivr.net,
  sabit sürüm) ve auto-render eklenir ya da matematik önceden işlenir.

## Diğer

- Yeni bir ders eklemek: README.md → "Yeni ders eklemek".
- Kullanıcı yerel yönetim panelini `python3 araclar/yonet.py` ile açar (http://localhost:8000/yonetim);
  panel yalnızca ders.json'daki `bolum`, `sinav`, `gizli` alanlarını değiştirir.
- Proje git ile takip edilir. Anlamlı her güncellemeden sonra kullanıcıya commit önermek iyi olur.
