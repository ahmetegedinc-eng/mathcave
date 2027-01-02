/*
 * MathCave — tek sayfalık uygulama.
 * Adresler (#/…):
 *   /                           ana sayfa
 *   /ders/<ders>[/<bölüm>[/<sayfa>]]   ders sayfası (bölüm: notlar, testler, vizeler, formul)
 *   /formuller[/<ders>]         formül kâğıtları
 *   /sozluk?ders=&q=            terim sözlüğü
 *   /grafik[?d=…]               grafik çizici
 *   /pratik[/deneme/<ders>/<id,id>]   günün testi, karma deneme
 *   /vize[?ders=]               vize oluşturucu
 *   /vize/<ders>/<id,id>?baslik=&sure=   oluşturulan vize
 *   /vize/<ders>/hazir[/<sayfa>]         hazır örnek vizeler
 *   /ilerleme                   ilerleme
 *   /takvim                     sınav takvimi ve çalışma planı
 *   /ayarlar                    tema, derslerim, notlarda yazı boyutu, yedek
 *   /pomodoro                   odaklanma sayacı ve çalışma süreleri
 */
(() => {
  "use strict";

  // ===================================================================
  //  yardımcılar
  // ===================================================================
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kacis = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9²³α-ω]+/g, " ").trim();
  const slugla = (s) => norm(s).replace(/\s+/g, "-");
  const yuzde = (x) => `%${Math.round(x * 100)}`;
  const kayitYeri = () => {
    const h = Hesap.durum();
    if (h.kullanici) return "Kayıtlar hesabına da kaydediliyor; başka cihazlarda giriş yapınca görürsün.";
    if (h.kurulu) return `Kayıtlar şu an yalnızca bu tarayıcıda. <a href="#/hesap">Giriş yaparsan</a> hesabına kaydedilir.`;
    return "Kayıtlar yalnızca bu tarayıcıda tutulur.";
  };
  const app = $("#app");

  const BOLUMLER = [
    { a: "notlar", ad: "Notlar", birim: "not" },
    { a: "testler", ad: "Testler", birim: "test" },
    { a: "vizeler", ad: "Örnek Vizeler", birim: "örnek vize" },
    { a: "formul", ad: "Formül Kâğıdı", birim: "" },
  ];
  const BOLUM_AD = Object.fromEntries(BOLUMLER.map((b) => [b.a, b.ad]));
  // iPad notları: araclar/ipad-notlar.py'nin ürettiği konu konu el yazısı görünümlü PDF'ler (js/ipad.js → window.IPAD).
function ipadListesi(d) {
  const x = window.IPAD && window.IPAD[d.kod];
  if (!x || !x.notlar.length) return "";
  const boyut = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1).replace(".", ",")} MB` : `${kb} KB`);
  return `<p class="pdf-baslik">iPad notları <small class="soluk">· el yazısı görünümlü, konu konu</small></p>
    <div class="ipad-liste">${x.notlar.map((n) => `<a class="ipad-oge" href="ipad/${x.klasor}/${encodeURIComponent(n.id)}.pdf" target="_blank" rel="noopener"><span>${kacis(n.ad)}</span><small class="soluk">${boyut(n.kb)}</small></a>`).join("")}</div>
    <p class="kucuk-metin soluk">PDF yeni sekmede açılır. iPad'de Paylaş → <b>Dosyalar'a Kaydet</b> ya da GoodNotes/Notability'de aç.</p>`;
}

const NOT_BOLUMLERI = BOLUMLER.filter((b) => b.a !== "vizeler");
  const ZORLUK_SINIF = { Kolay: "kolay", Orta: "orta", Zor: "zor" };

  DERSLER.forEach((d) => {
    d.slug = d.kod ? d.kod.toLowerCase() : slugla(d.ad);
    d.dizin = d.kod && d.klasor && typeof DIZIN !== "undefined" ? DIZIN[d.kod] || null : null;
    d.hazir = !!d.dizin;
  });
  const HAZIR = DERSLER.filter((d) => d.hazir);
  const DONEMLER = ["Güz", "Bahar", "Seçmeli"];

  // ---------------- ayarlar: tema, derslerim (Ayarlar sayfası) ----------------
  // mbdn.tema: "sistem" | "koyu" | "acik"; mbdn.derslerim: [ders kodu…]; mbdn.yazi: notlarda yazı boyutu.
  const sistemAcik = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  function temaUygula() {
    const t = Depo.oku("mbdn.tema", "koyu"); // seçilmediyse koyu
    const acik = t === "acik" || (t === "sistem" && !!(sistemAcik && sistemAcik.matches));
    document.documentElement.setAttribute("data-tema", acik ? "acik" : "koyu");
    const m = $('meta[name="theme-color"]');
    if (m) m.content = acik ? "#f4f7f4" : "#000000";
  }
  temaUygula();
  if (sistemAcik && sistemAcik.addEventListener) sistemAcik.addEventListener("change", temaUygula);
  window.addEventListener("storage", (e) => { if (e.key === "mbdn.tema") temaUygula(); });
  window.addEventListener("mbdn:senkron", temaUygula);
  /** Seçili derslerin kodları; hiç seçilmediyse null (bütün dersler). */
  const derslerim = () => { const x = Depo.oku("mbdn.derslerim", null); return Array.isArray(x) && x.length ? x : null; };
  const benimMi = (d) => { const b = derslerim(); return !b || b.includes(d.kod); };
  const donemMetni = (d) => (d.donem === "Seçmeli" ? "Mesleki seçmeli" : `${d.donem} dönemi`);
  const dersKonumu = (d) => `${d.sinif}. sınıf · ${d.donem === "Seçmeli" ? "Seçmeli" : d.donem}`;
  const bolognaYolu = (d) => `http://www.bologna.yildiz.edu.tr/index.php?r=course/view&id=${d.bologna}&aid=13&pid=26`;
  /** Ders içeriği (Bologna) kutusu. */
  function icerikKutusu(d, acik) {
    if (!d.icerik && !d.bologna) return "";
    return `
      <details class="icerik-kutu" ${acik ? "open" : ""}>
        <summary>Ders içeriği <span>${[d.akts ? d.akts + " AKTS" : "", d.donem === "Seçmeli" ? "Mesleki seçmeli" : "Zorunlu"].filter(Boolean).join(" · ")}</span></summary>
        ${d.icerik ? `<p>${kacis(d.icerik)}</p>` : `<p class="soluk">Bologna sayfasında bu ders için içerik bilgisi yok.</p>`}
        ${d.bologna ? `<a class="bag" href="${bolognaYolu(d)}" target="_blank" rel="noopener">Bologna'daki ders sayfası ↗</a>` : ""}
      </details>`;
  }
  const dersBul = (slug) => DERSLER.find((d) => d.slug === slug);
  const dersKod = (kod) => DERSLER.find((d) => d.kod === kod);
  // ?v= dosyanın sürümü (araç yazar): defter değişince tarayıcı eski kopyayı kullanmaz.
  const defterYolu = (d, b, ek = "") => {
    const yol = `defterler/${d.klasor}/${b}.html`, v = d.dizin && d.dizin.v && d.dizin.v[b];
    if (!v) return yol + ek;
    return ek.startsWith("?") ? `${yol}?v=${v}&${ek.slice(1)}` : `${yol}?v=${v}${ek}`;
  };
  const dersYolu = (d, b, id) => `#/ders/${d.slug}${b ? "/" + b : ""}${id ? "/" + encodeURIComponent(id) : ""}`;
  function sayfaBul(d, id) {
    if (!d || !d.dizin) return null;
    for (const b of ["notlar", "testler", "vizeler", "formul"]) {
      const s = d.dizin[b].find((x) => x.id === id);
      if (s) return { ...s, b };
    }
    return null;
  }
  const kisaTest = (t) => {
    const m = t.ad.match(/Test\s*(\d+[A-Za-z])/);
    if (m) return m[1];
    if (t.u) return t.u.replace(/\D/g, "") + (t.z ? t.z[0] : "");
    return t.ad.length > 16 ? t.ad.slice(0, 15) + "…" : t.ad;
  };
  const tarihMetni = (d, sec = { weekday: "long", day: "numeric", month: "long" }) => new Intl.DateTimeFormat("tr-TR", sec).format(d);
  const gunBasi = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const metinHash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function indir(dosyaAdi, icerik, tur) {
    const url = URL.createObjectURL(new Blob([icerik], { type: tur }));
    const a = document.createElement("a");
    a.href = url; a.download = dosyaAdi; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // ===================================================================
  //  arama
  // ===================================================================
  let aramaDizini = null;
  function aramaDiziniKur() {
    const ogeler = [];
    for (const d of DERSLER) {
      ogeler.push({
        tur: "Ders", b: d.ad, a: [d.kod, dersKonumu(d), d.hazir ? "" : "yakında"].filter(Boolean).join(" · "),
        yol: dersYolu(d), m: norm([d.ad, d.kod, d.kod.replace(/\D/g, ""), ...d.konular].join(" ")), w: d.hazir ? 40 : 25,
      });
    }
    for (const a of ARACLAR) ogeler.push({ tur: "Araç", b: a.ad, a: a.aciklama, yol: a.yol, m: norm(a.ad + " " + a.aciklama), w: 30 });
    for (const [tr, en, kod, ac] of SOZLUK) {
      const d = dersKod(kod);
      ogeler.push({ tur: "Terim", b: `${tr} — ${en}`, a: (d ? d.ad + " · " : "") + ac, yol: `#/sozluk?q=${encodeURIComponent(tr)}`, m: norm(tr + " " + en), w: 15 });
    }
    // Formül ve teorem kartları: TeX komutları düz metne indirgenir, sonuç kartı cevabıyla açar.
    const duzTex = (x) => String(x || "").replace(/\\[a-zA-Z]+/g, " ").replace(/[$\\{}]/g, "").replace(/\s+/g, " ").trim();
    for (const k of KARTLAR) {
      const d = dersKod(k.d), n = d && d.dizin && d.dizin.notlar.find((x) => x.id === k.konu);
      ogeler.push({
        tur: "Formül", b: duzTex(k.on), a: [d ? d.ad : "", n ? n.ad : "", k.tur].filter(Boolean).join(" · "),
        yol: `#/pratik/kartlar?kart=${encodeURIComponent(k.id)}`,
        m: norm(`${duzTex(k.on)} ${duzTex(k.arka)} ${duzTex(k.not)} ${n ? n.ad : ""} ${k.tur}`), w: 14,
      });
    }
    for (const p of ISPAT_TAMAMLA) {
      const d = dersKod(p.d);
      ogeler.push({
        tur: "İspat", b: p.ad, a: [d ? d.ad : "", "İspatı tamamla"].filter(Boolean).join(" · "),
        yol: `#/ispat/${p.d}/${p.kisa}`, m: norm(`${p.ad} ${duzTex(p.ifade)} ispat`), w: 14,
      });
    }
    for (const d of HAZIR) {
      for (const [b, id, metin, ust] of d.dizin.konular) {
        ogeler.push({
          tur: "Konu", b: metin, a: [d.ad, BOLUM_AD[b], ust].filter(Boolean).join(" · "),
          yol: dersYolu(d, b, id), m: norm(`${metin} ${ust} ${d.ad} ${d.kod} ${BOLUM_AD[b]}`), w: b === "notlar" ? 12 : 8,
        });
      }
    }
    return ogeler;
  }
  function ara(sorgu, limit = 40) {
    aramaDizini = aramaDizini || aramaDiziniKur();
    const parcalar = norm(sorgu).split(" ").filter(Boolean);
    if (!parcalar.length) return [];
    const sonuc = [];
    for (const o of aramaDizini) {
      let puan = 0;
      for (const p of parcalar) {
        const i = o.m.indexOf(p);
        if (i < 0) { puan = -1; break; }
        puan += i === 0 ? 4 : o.m[i - 1] === " " ? 3 : 1;
      }
      if (puan < 0) continue;
      sonuc.push([puan * 10 + o.w - o.b.length / 30, o]);
    }
    sonuc.sort((a, b) => b[0] - a[0]);
    return sonuc.slice(0, limit).map((x) => x[1]);
  }
  function sonuclariCiz(kap, sonuclar, sorgu) {
    if (!sorgu.trim()) { kap.innerHTML = ""; kap.hidden = true; return; }
    kap.hidden = false;
    if (!sonuclar.length) {
      kap.innerHTML = `<p class="sonuc-yok">“${kacis(sorgu)}” için sonuç bulunamadı.</p>`;
      return;
    }
    const sira = ["Ders", "Araç", "Formül", "İspat", "Terim", "Konu"];
    const gruplar = sira.map((t) => [t, sonuclar.filter((s) => s.tur === t)]).filter(([, l]) => l.length);
    kap.innerHTML = gruplar.map(([t, l]) => `
      <div class="sonuc-grup"><div class="sonuc-grup-ad">${t === "Konu" ? "Konular" : t === "Terim" ? "Terimler" : t === "Formül" ? "Formüller ve teoremler" : t === "İspat" ? "İspatı tamamla" : t === "Ders" ? "Dersler" : "Araçlar"}</div>
      ${l.slice(0, t === "Konu" ? 14 : 6).map((s) => `
        <a class="sonuc" href="${s.yol}"><span class="sonuc-baslik">${kacis(s.b)}</span><span class="sonuc-alt">${kacis(s.a)}</span></a>`).join("")}
      </div>`).join("");
  }

  // Komut paleti
  const palet = $("#arama-penceresi");
  const paletGirdi = $("#arama-girdi");
  const paletSonuc = $("#arama-sonuc");
  function paletAc(metin = "") {
    if (!palet.open) palet.showModal();
    paletGirdi.value = metin;
    paletGuncelle();
    paletGirdi.focus();
    paletGirdi.select();
  }
  function paletGuncelle() {
    sonuclariCiz(paletSonuc, ara(paletGirdi.value), paletGirdi.value);
    if (!paletGirdi.value.trim()) {
      paletSonuc.hidden = false;
      paletSonuc.innerHTML = `<div class="sonuc-grup"><div class="sonuc-grup-ad">Kısayollar</div>
        ${HAZIR.map((d) => `<a class="sonuc" href="${dersYolu(d)}"><span class="sonuc-baslik">${kacis(d.ad)}</span><span class="sonuc-alt">${kacis(d.kod)}</span></a>`).join("")}
        ${ARACLAR.map((a) => `<a class="sonuc" href="${a.yol}"><span class="sonuc-baslik">${kacis(a.ad)}</span><span class="sonuc-alt">${kacis(a.aciklama)}</span></a>`).join("")}
      </div>`;
    }
    const ilk = $(".sonuc", paletSonuc);
    if (ilk) ilk.classList.add("secili");
  }
  paletGirdi.addEventListener("input", paletGuncelle);
  paletGirdi.addEventListener("keydown", (e) => {
    const hepsi = $$(".sonuc", paletSonuc);
    let i = hepsi.findIndex((x) => x.classList.contains("secili"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (hepsi[i]) hepsi[i].classList.remove("secili");
      i = e.key === "ArrowDown" ? Math.min(hepsi.length - 1, i + 1) : Math.max(0, i - 1);
      if (hepsi[i]) { hepsi[i].classList.add("secili"); hepsi[i].scrollIntoView({ block: "nearest" }); }
    } else if (e.key === "Enter" && hepsi[i]) {
      e.preventDefault();
      location.hash = hepsi[i].getAttribute("href");
      palet.close();
    }
  });
  paletSonuc.addEventListener("click", (e) => { if (e.target.closest("a")) palet.close(); });
  palet.addEventListener("click", (e) => { if (e.target === palet) palet.close(); });
  $("#arama-ac").addEventListener("click", () => paletAc());
  document.addEventListener("keydown", (e) => {
    const yaziyor = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !yaziyor)) {
      e.preventDefault();
      paletAc();
    }
  });

  // Mobil menü
  const menuBtn = $("#menu-ac");
  const anaMenu = $("#ana-menu");
  menuBtn.addEventListener("click", () => {
    const acik = anaMenu.classList.toggle("acik");
    menuBtn.setAttribute("aria-expanded", String(acik));
  });
  anaMenu.addEventListener("click", (e) => {
    if (e.target.closest("a")) { anaMenu.classList.remove("acik"); menuBtn.setAttribute("aria-expanded", "false"); }
  });
  // Menü grupları (Çalış, Araçlar): tıklayınca açılır; dışarı tıklama, bağlantı ya da Esc kapatır.
  const grupDugmeleri = $$(".menu-grup-ad", anaMenu);
  const gruplariKapat = (haric) => grupDugmeleri.forEach((b) => { if (b !== haric) b.setAttribute("aria-expanded", "false"); });
  grupDugmeleri.forEach((b) => b.addEventListener("click", () => {
    gruplariKapat(b);
    b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"));
  }));
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu-grup-ad")) gruplariKapat(); });
  document.addEventListener("keydown", (e) => {
    const acik = e.key === "Escape" && grupDugmeleri.find((b) => b.getAttribute("aria-expanded") === "true");
    if (acik) { gruplariKapat(); acik.focus(); }
  });
  // Defter ayrı bir çerçevede: oraya tıklanınca odak pencereden çıkar.
  window.addEventListener("blur", () => gruplariKapat());

  // ===================================================================
  //  ortak parçalar
  // ===================================================================
  function ilerlemeCubugu(oran, etiket) {
    return `<div class="cubuk" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(oran * 100)}" ${etiket ? `aria-label="${kacis(etiket)}"` : ""}><span style="width:${Math.max(0, Math.min(100, oran * 100))}%"></span></div>`;
  }

  // Sondaki rakam ("Matematik Analiz 1") tek başına alt satıra düşmesin.
  const adBolunmez = (ad) => kacis(ad).replace(/ (\d+)$/, "&nbsp;$1");

  function dersKarti(d, donemli) {
    const ozet = d.hazir ? Depo.dersOzeti(d.kod) : null;
    const dz = d.dizin;
    const bilgi = d.hazir
      ? [`${dz.notlar.length} not`, `${dz.testler.length} test`, dz.havuz ? `${dz.havuz.sorular.length} vize sorusu` : ""].filter(Boolean).join(" · ")
      : [dersKonumu(d), d.akts ? `${d.akts} AKTS` : ""].filter(Boolean).join(" · ");
    return `
      <article class="kart ${d.hazir ? "" : "yakinda"}">
        <a class="kart-kapak" href="${dersYolu(d)}" aria-label="${kacis(d.ad)}">
          ${d.kod ? `<span class="kapak-kod">${kacis(d.kod)}${donemli && d.donem ? " · " + kacis(d.donem) : ""}</span>` : ""}
          <span class="kapak-ders">${adBolunmez(d.ad)}</span>
          ${d.hazir ? "" : `<span class="kapak-rozet">Yakında</span>`}
        </a>
        <p class="kart-bilgi">${kacis(bilgi)}</p>
        ${ozet && ozet.oran > 0 ? `<div class="kart-ilerleme">${ilerlemeCubugu(ozet.oran, "İlerleme")}<span>${yuzde(ozet.oran)}</span></div>` : ""}
        ${d.hazir ? `<div class="kart-alt bolum-butonlari">
          ${BOLUMLER.slice(0, 2).map((b, i) => `<a class="buton ${i ? "ikincil" : ""}" href="${dersYolu(d, b.a)}">${b.ad}</a>`).join("")}
          ${dz.havuz ? `<a class="buton ikincil" href="#/vize?ders=${d.slug}" title="Vize oluştur">Vize</a>` : ""}
        </div>` : ""}
      </article>`;
  }

  function gununTesti(kayma = 0) {
    const benim = HAZIR.filter(benimMi);
    const hepsi = (benim.length ? benim : HAZIR).flatMap((d) => d.dizin.testler.map((t) => ({ d, t })));
    if (!hepsi.length) return null;
    const bugun = new Date();
    const anahtar = `${bugun.getFullYear()}-${bugun.getMonth() + 1}-${bugun.getDate()}`;
    return hepsi[(metinHash(anahtar) + kayma) % hepsi.length];
  }

  function sinavlar() {
    return (Depo.oku("mbdn.takvim", []) || []).map((s) => ({ ...s, zaman: sinavZamani(s) })).sort((a, b) => a.zaman - b.zaman);
  }
  function sinavZamani(s) {
    const [y, m, g] = s.tarih.split("-").map(Number);
    const [sa, dk] = (s.saat || "00:00").split(":").map(Number);
    return new Date(y, m - 1, g, sa, dk).getTime();
  }
  function geriSayim(s) {
    const simdi = Date.now();
    const gunFark = Math.round((gunBasi(s.zaman) - gunBasi(simdi)) / 864e5);
    if (gunFark < 0) return "Geçti";
    if (gunFark === 0) return s.saat ? (s.zaman > simdi ? `Bugün ${s.saat}` : "Bugündü") : "Bugün";
    if (gunFark === 1) return "Yarın" + (s.saat ? ` ${s.saat}` : "");
    return `${gunFark} gün`;
  }
  function planKur(s) {
    const d = dersKod(s.k);
    if (!d || !d.hazir) return null;
    const k = Depo.ilerleme()[s.k] || {};
    const bitti = (id, test) => { const x = k[id] || {}; return test ? x.c || x.n : x.c; };
    const sira = [];
    const kullanildi = new Set();
    // s.konular varsa yalnızca o konular (ve testleri) plana girer; özet sayfaları, bağsız testler ve vizeler çıkar.
    const secili = Array.isArray(s.konular) ? new Set(s.konular) : null;
    for (const n of d.dizin.notlar) {
      if (secili && !secili.has(n.id)) continue;
      if (!bitti(n.id)) sira.push({ b: "notlar", ...n });
      for (const t of d.dizin.testler.filter((t) => t.u === n.id)) {
        kullanildi.add(t.id);
        if (!bitti(t.id, true)) sira.push({ b: "testler", ...t });
      }
    }
    if (!secili) {
      for (const t of d.dizin.testler) if (!kullanildi.has(t.id) && !bitti(t.id, true)) sira.push({ b: "testler", ...t });
      for (const v of d.dizin.vizeler) if (!bitti(v.id)) sira.push({ b: "vizeler", ...v });
    }
    const bugun = gunBasi(Date.now());
    const gun = Math.round((gunBasi(s.zaman) - bugun) / 864e5);
    const gunSayisi = Math.max(1, gun);
    const pay = Math.ceil(sira.length / gunSayisi);
    const gunler = [];
    for (let i = 0; i < gunSayisi && i * pay < sira.length; i++) {
      gunler.push({ tarih: new Date(bugun.getTime() + i * 864e5), ogeler: sira.slice(i * pay, (i + 1) * pay) });
    }
    return { d, gun, kalan: sira.length, gunler, secili: !!secili };
  }
  // Sınavda seçilebilecek konular: testi olan konu sayfaları.
  function sinavKonulari(d) {
    if (!d || !d.hazir) return [];
    const testli = new Set(d.dizin.testler.map((t) => t.u).filter(Boolean));
    return d.dizin.notlar.filter((n) => testli.has(n.id));
  }
  function konuSecici(d, secili) {
    const konular = sinavKonulari(d);
    if (!konular.length) return "";
    const hepsi = !Array.isArray(secili);
    return `<div class="konu-secici">
        <div class="konu-secici-ust"><button type="button" class="metin-buton" data-konu-hepsi="1">Tümü</button><button type="button" class="metin-buton" data-konu-hepsi="0">Hiçbiri</button></div>
        <div class="konu-secici-liste">${konular.map((n) => `<label class="konu-sec"><input type="checkbox" value="${kacis(n.id)}" ${hepsi || secili.includes(n.id) ? "checked" : ""}><span>${kacis(n.ad)}</span></label>`).join("")}</div>
      </div>`;
  }
  // Kutulardan konu listesi: hepsi seçiliyse null (tüm ders), değilse seçili id'ler.
  function seciliKonular(kap) {
    const kutular = [...kap.querySelectorAll(".konu-sec input")];
    const secili = kutular.filter((k) => k.checked).map((k) => k.value);
    return secili.length === kutular.length ? null : secili;
  }

  function yorumlar(terim) {
    const y = AYARLAR.yorumlar || {};
    if (!(y.repo && y.repoId && y.kategori && y.kategoriId)) {
      return `<div class="bilgi-kutu"><b>Yorumlar</b><p>Bu bölüm site yayınlandığında açılacak. Burada notlarla ilgili soru sorabilir, hata bildirebilir ve tartışabilirsiniz.</p></div>`;
    }
    setTimeout(() => {
      const kap = $("#yorum-kap");
      if (!kap) return;
      const s = document.createElement("script");
      s.src = "https://giscus.app/client.js";
      Object.entries({
        "data-repo": y.repo, "data-repo-id": y.repoId, "data-category": y.kategori, "data-category-id": y.kategoriId,
        "data-mapping": "specific", "data-term": terim, "data-strict": "1", "data-reactions-enabled": "1",
        "data-emit-metadata": "0", "data-input-position": "top", "data-theme": "transparent_dark", "data-lang": "tr", "data-loading": "lazy",
      }).forEach(([k, v]) => s.setAttribute(k, v));
      s.crossOrigin = "anonymous";
      s.async = true;
      kap.append(s);
    });
    return `<h2 class="bolum-baslik">Yorumlar</h2><div id="yorum-kap" class="yorum-kap"></div>`;
  }

  // ===================================================================
  //  sayfalar
  // ===================================================================

  // ---------------- ana sayfa ----------------
  let sinifFiltresi = derslerim() ? "benim" : "hazir";
  function anaSayfa() {
    document.title = `${AYARLAR.siteAdi} — Matematik Bölümü Ders Notları`;
    if (sinifFiltresi === "benim" && !derslerim()) sinifFiltresi = "hazir";
    const son = Depo.oku("mbdn.son", null);
    const sonDers = son && dersKod(son.k);
    // kapak sayfasının başlığı ("… Notları") bilgi taşımıyor; yalnızca bölüm adını göster
    const kapak = sonDers && sonDers.dizin && (sonDers.dizin.notlar || [])[0];
    const sonSayfa = sonDers && !(kapak && kapak.id === son.id) && sayfaBul(sonDers, son.id);
    const yaklasan = sinavlar().find((s) => s.zaman >= gunBasi(Date.now()).getTime());
    const gt = gununTesti();
    const plan = yaklasan && planKur(yaklasan);

    const kartlar = [];
    if (sonDers && sonDers.hazir) {
      kartlar.push(`<a class="bugun-kart" href="${dersYolu(sonDers, son.b, son.id)}">
        <span class="bugun-etiket">Kaldığın yer</span>
        <b>${kacis(sonDers.ad)}</b>
        <span>${kacis(BOLUM_AD[son.b] || "")}${sonSayfa ? " · " + kacis(sonSayfa.ad) : ""}</span>
        <span class="bugun-ok">Devam et →</span></a>`);
    }
    if (yaklasan) {
      const d = dersKod(yaklasan.k);
      kartlar.push(`<a class="bugun-kart vurgulu" href="#/takvim">
        <span class="bugun-etiket">Yaklaşan sınav</span>
        <b>${kacis(d ? d.ad : yaklasan.k)} · ${kacis(yaklasan.tur)}</b>
        <span class="geri-sayim">${kacis(geriSayim(yaklasan))}</span>
        <span>${plan && plan.gunler[0] ? `Bugünkü plan: ${plan.gunler[0].ogeler.length} başlık` : tarihMetni(new Date(yaklasan.zaman))}</span>
        <span class="bugun-ok">Takvime git →</span></a>`);
    } else {
      kartlar.push(`<a class="bugun-kart" href="#/takvim">
        <span class="bugun-etiket">Sınav takvimi</span>
        <b>Sınav tarihlerini ekle</b>
        <span>Geri sayım ve günlük çalışma planı oluşsun.</span>
        <span class="bugun-ok">Ekle →</span></a>`);
    }
    if (gt) {
      kartlar.push(`<a class="bugun-kart" href="#/pratik">
        <span class="bugun-etiket">Günün testi</span>
        <b>${kacis(gt.t.ad)}</b>
        <span>${kacis(gt.d.ad)}${gt.t.z ? " · " + gt.t.z : ""}</span>
        <span class="bugun-ok">Çöz →</span></a>`);
    }

    app.innerHTML = `
      <section class="giris kap">
        <h1>${kacis(AYARLAR.siteAdi)}</h1>
        <p class="giris-alt">${kacis(AYARLAR.slogan)}</p>
        <div class="arama-alan">
          <div class="arama-kutu">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="ana-ara" type="search" placeholder="Ders, konu ya da terim ara…" autocomplete="off" aria-label="Ara">
            <kbd>/</kbd>
          </div>
          <div id="ana-sonuc" class="sonuclar acilir" hidden></div>
        </div>
        <p class="giris-uyari"><b>Not:</b> Bu site öğrenci notlarından oluşur; resmî ders kaynağı değildir ve hata içerebilir. Sınav kapsamı ve kuralları için dersteki duyuruları esas al. Hata görürsen haber ver.</p>
      </section>

      <section class="kap bugun" aria-label="Bugün">${kartlar.join("")}</section>

      <section class="kap" id="dersler">
        <div class="bolum-ust">
          <h2 class="bolum-baslik">Dersler</h2>
          <div class="filtreler" role="tablist" aria-label="Sınıf">
            ${[...(derslerim() ? ["benim"] : []), "hazir", "hepsi", "1", "2", "3", "4"].map((s) => `<button class="filtre" role="tab" data-sinif="${s}" aria-selected="${sinifFiltresi === s}">${s === "benim" ? "Derslerim" : s === "hazir" ? "Notu olanlar" : s === "hepsi" ? "Tümü" : s + ". sınıf"}</button>`).join("")}
          </div>
        </div>
        <div id="ders-gruplari"></div>
      </section>

      <section class="kap">
        <h2 class="bolum-baslik">Araçlar</h2>
        <div class="arac-izgara">
          ${ARACLAR.map((a) => `<a class="arac" href="${a.yol}"><span class="arac-simge" aria-hidden="true">${a.simge}</span><b>${kacis(a.ad)}</b><span>${kacis(a.aciklama)}</span></a>`).join("")}
        </div>
      </section>`;

    const dersleriCiz = () => {
      const gruplar = {};
      for (const d of DERSLER) {
        if (sinifFiltresi === "benim" ? !derslerim().includes(d.kod) : sinifFiltresi === "hazir" ? !d.hazir : sinifFiltresi !== "hepsi" && String(d.sinif) !== sinifFiltresi) continue;
        (gruplar[d.sinif] ||= {});
        (gruplar[d.sinif][d.donem] ||= []).push(d);
      }
      $("#ders-gruplari").innerHTML = Object.keys(gruplar).sort().map((s) => `
        <div class="sinif-grup">
          <h3 class="sinif-baslik">${s}. Sınıf</h3>
          ${sinifFiltresi === "hazir" || sinifFiltresi === "benim" ? `
            <div class="donem-grup"><div class="izgara">${DONEMLER.flatMap((dn) => gruplar[s][dn] || []).map((d) => dersKarti(d, true)).join("")}</div></div>`
          : DONEMLER.filter((dn) => gruplar[s][dn]).map((dn) => {
            const liste = gruplar[s][dn].sort((a, b) => b.hazir - a.hazir);
            const izgara = `<div class="izgara">${liste.map((d) => dersKarti(d)).join("")}</div>`;
            if (dn !== "Seçmeli") return `
            <div class="donem-grup">
              <div class="donem-baslik">${dn} dönemi</div>
              ${izgara}
            </div>`;
            return `
            <details class="donem-grup secmeli-grup" ${liste.some((d) => d.hazir) ? "open" : ""}>
              <summary class="donem-baslik">Mesleki seçmeliler <span class="sayi">${liste.length}</span></summary>
              ${izgara}
            </details>`;
          }).join("")}
        </div>`).join("");
    };
    dersleriCiz();
    $(".filtreler", app).addEventListener("click", (e) => {
      const b = e.target.closest("[data-sinif]");
      if (!b) return;
      sinifFiltresi = b.dataset.sinif;
      $$(".filtre", app).forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      dersleriCiz();
    });

    const girdi = $("#ana-ara"), sonucKap = $("#ana-sonuc");
    girdi.addEventListener("input", () => sonuclariCiz(sonucKap, ara(girdi.value), girdi.value));
    girdi.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { const ilk = $(".sonuc", sonucKap); if (ilk) location.hash = ilk.getAttribute("href"); }
      if (e.key === "Escape") { girdi.value = ""; sonuclariCiz(sonucKap, [], ""); }
    });
    const disTik = (e) => { if (!e.target.closest(".arama-alan")) sonucKap.hidden = true; };
    document.addEventListener("click", disTik);
    girdi.addEventListener("focus", () => { if (girdi.value.trim()) sonucKap.hidden = false; });
    return { yokEt: () => document.removeEventListener("click", disTik) };
  }

  // ---------------- ders sayfası ----------------
  function dersSayfasi([slug, bolum, id]) {
    const d = dersBul(slug);
    if (!d) return bulunamadi();
    document.title = `${d.ad} — ${AYARLAR.siteAdi}`;
    const terimler = SOZLUK.filter((t) => t[2] === d.kod);
    const kirinti = `<nav class="kirinti" aria-label="Konum"><a href="#/">Dersler</a><span>›</span><span>${kacis(dersKonumu(d))}</span>${d.hazir && d.kod ? `<span class="kod-cip">${kacis(d.kod)}</span>` : ""}</nav>`;
    const terimBolumu = terimler.length ? `
      <h2 class="bolum-baslik">Bu dersin terimleri</h2>
      <div class="terim-serit">${terimler.slice(0, 12).map((t) => `<a class="terim-cip" href="#/sozluk?q=${encodeURIComponent(t[0])}" title="${kacis(t[3])}"><b>${kacis(t[0])}</b><span>${kacis(t[1])}</span></a>`).join("")}</div>
      <p><a class="bag" href="#/sozluk?ders=${encodeURIComponent(d.kod)}">Tüm terimler (${terimler.length}) →</a></p>` : "";

    if (!d.hazir) {
      app.innerHTML = `
        <section class="kap ders-ust">
          ${kirinti}
          <div class="ders-baslik"><div>${d.kod ? `<span class="kod-cip">${kacis(d.kod)}</span>` : ""}<h1>${kacis(d.ad)}</h1></div></div>
        </section>
        <section class="kap">
          <div class="bos-kutu">
            <div class="bos-simge" aria-hidden="true">∅</div>
            <h2>Bu dersin notları henüz eklenmedi</h2>
            <p>Notlar eklendiğinde burada Notlar, Testler ve Örnek Vizeler bölümleri görünecek.</p>
            <div class="etiketler ortali">${d.konular.map((k) => `<span class="etiket">${kacis(k)}</span>`).join("")}</div>
            <a class="buton" href="#/">Tüm derslere dön</a>
          </div>
          ${icerikKutusu(d, true)}
          ${terimBolumu}
        </section>`;
      return {};
    }

    if (bolum === "vizeler") {
      location.replace(`#/vize/${d.slug}/hazir${id ? "/" + id : ""}`);
      return {};
    }
    bolum = BOLUM_AD[bolum] ? bolum : "notlar";
    // Sınav (1. vize / 2. vize) seçimi yok: konuların hangi sınava gireceği değişebilir,
    // yanıltıcı olmasın diye ders sayfası her zaman bütün sayfaları gösterir.
    const sayilar = () => ({ notlar: d.dizin.notlar.length, testler: d.dizin.testler.length, vizeler: d.dizin.vizeler.length });
    const sekmeIcerik = (b) => { const n = sayilar()[b.a]; return `${b.ad}${n ? ` <span class="sayi">${n}</span>` : ""}`; };
    app.innerHTML = `
      <section class="kap ders-ust ders-ust-dar">
        <div class="ders-bilgi">
          ${kirinti}
          <div class="ders-ozet" id="ders-ozet"></div>
        </div>
        <div class="sekme-satir">
          <h1>${adBolunmez(d.ad)}</h1>
          <div class="sekmeler" role="tablist" aria-label="Bölümler">
            ${NOT_BOLUMLERI.map((b) => `<a class="sekme" role="tab" href="${dersYolu(d, b.a)}" data-bolum="${b.a}">${sekmeIcerik(b)}</a>`).join("")}
          </div>
          <div class="sekme-araclar">
            ${d.dizin.havuz ? `<a class="buton ikincil kucuk" href="#/vize?ders=${d.slug}">Vize oluştur</a>` : ""}
            ${ipadListesi(d) ? `<details class="pdf-menu" id="ipad-menu">
              <summary class="buton ikincil kucuk">iPad notları</summary>
              <div class="pdf-panel ipad-panel">${ipadListesi(d)}</div>
            </details>` : ""}
            <details class="pdf-menu" id="pdf-menu">
              <summary class="buton ikincil kucuk">PDF indir</summary>
              <form class="pdf-panel" id="pdf-form"></form>
            </details>
            ${bildirimAcik() ? `<button class="buton ikincil kucuk" id="hata-bildir" type="button" title="Bu sayfadaki bir hatayı bildir">Hata bildir</button>` : ""}
            <a class="ikon-buton" id="yeni-sekme" target="_blank" rel="noopener" title="Yeni sekmede aç" aria-label="Yeni sekmede aç">↗</a>
            <button class="ikon-buton" id="tam-ekran" title="Tam ekran" aria-label="Tam ekran">⤢</button>
          </div>
        </div>
      </section>
      <section class="defter-alan">
        <iframe id="defter" title="${kacis(d.ad)} notları" loading="eager"></iframe>
      </section>
      <section class="kap ders-alt">
        ${icerikKutusu(d, false)}
        ${terimBolumu}
        ${yorumlar(d.kod)}
      </section>`;

    const cerceve = $("#defter");
    let mevcut = { bolum: null, id: null };
    // Hata bildir: defterde o an ekranda olan sayfayı bulup bildirim formuna taşı.
    if ($("#hata-bildir")) $("#hata-bildir").addEventListener("click", () => {
      let sid = mevcut.id;
      try {
        const sayfalar = [...cerceve.contentDocument.querySelectorAll(".sheet")].filter((x) => x.offsetParent !== null);
        const ust = sayfalar.filter((x) => x.getBoundingClientRect().top <= 120);
        const g = ust[ust.length - 1] || sayfalar[0];
        if (g && g.id) sid = g.id;
      } catch (e) {}
      const p = new URLSearchParams({ ders: d.slug, b: mevcut.bolum || "notlar" });
      if (sid) p.set("s", sid);
      location.hash = `#/bildir?${p}`;
    });

    const ozetCiz = () => {
      const o = Depo.dersOzeti(d.kod);
      $("#ders-ozet").innerHTML = o ? `
        <div class="ozet-satir"><span>Notlar</span>${ilerlemeCubugu(o.notlar.bitti / o.notlar.toplam)}<b>${o.notlar.bitti}/${o.notlar.toplam}</b></div>
        <div class="ozet-satir"><span>Testler</span>${ilerlemeCubugu(o.testler.bitti / o.testler.toplam)}<b>${o.testler.bitti}/${o.testler.toplam}</b></div>
        ${o.basari !== null ? `<div class="ozet-not">Test başarısı <b>${yuzde(o.basari)}</b></div>` : ""}` : "";
    };
    const sekmeleriIsaretle = (b) => {
      $$(".sekme", app).forEach((s) => s.setAttribute("aria-selected", String(s.dataset.bolum === b)));
      $("#yeni-sekme").href = defterYolu(d, b);
    };
    const yukseklik = () => {
      const ust = cerceve.getBoundingClientRect().top + window.scrollY;
      cerceve.style.height = Math.max(480, window.innerHeight - Math.min(ust, 260) - 12) + "px";
    };
    const goster = (b, sid) => {
      b = BOLUM_AD[b] ? b : "notlar";
      sekmeleriIsaretle(b);
      if (mevcut.bolum === b && mevcut.id === (sid || null)) return;
      const ayni = mevcut.bolum === b;
      mevcut = { bolum: b, id: sid || null };
      if (ayni && sid && cerceve.contentWindow) {
        try { cerceve.contentWindow.location.hash = sid; return; } catch (e) {}
      }
      cerceve.src = defterYolu(d, b, sid ? "#" + sid : "");
    };
    cerceve.addEventListener("load", () => {
      try {
        const w = cerceve.contentWindow;
        const b = (w.location.pathname.match(/\/([a-z]+)\.html$/) || [])[1];
        if (!b || !BOLUM_AD[b]) return;
        const senkron = () => {
          const sid = decodeURIComponent(w.location.hash.slice(1)) || null;
          mevcut = { bolum: b, id: sid };
          sekmeleriIsaretle(b);
          history.replaceState(null, "", dersYolu(d, b, sid));
        };
        senkron();
        w.addEventListener("hashchange", senkron);
      } catch (e) {}
    });
    $("#tam-ekran").addEventListener("click", () => (cerceve.requestFullscreen ? cerceve.requestFullscreen() : null));

    // PDF indir: yazdırma görünümünü yeni sekmede açar (tarayıcının "PDF olarak kaydet"i).
    const pdfMenu = $("#pdf-menu"), pdfForm = $("#pdf-form");
    const PDF_SECENEK = [
      ["tumu", "Tüm ders", "notlar, testler ve örnek vizeler"],
      ["notlar", "Notlar", `${d.dizin.notlar.length} sayfa`],
      ["testler", "Testler", `${d.dizin.testler.length} test`],
      ["vizeler", "Örnek vizeler", `${d.dizin.vizeler.length} vize`],
    ].filter(([b]) => b === "tumu" || d.dizin[b].length);
    const pdfCiz = () => {
      const secili = (pdfForm.elements.ne && pdfForm.elements.ne.value) || (mevcut.bolum && mevcut.bolum !== "formul" ? mevcut.bolum : "tumu");
      pdfForm.innerHTML = `
        <p class="pdf-baslik">Ne indirmek istiyorsun?</p>
        ${PDF_SECENEK.map(([b, ad, ac]) => `<label class="onay"><input type="radio" name="ne" value="${b}" ${b === secili ? "checked" : ""}><span>${ad} <small class="soluk">· ${ac}</small></span></label>`).join("")}
        <hr>
        <label class="onay"><input type="checkbox" name="cozum"><span>Test ve vize çözümlerini de ekle</span></label>
        <label class="onay"><input type="checkbox" name="cizim"><span>Kalemle çizdiklerimi de ekle</span></label>
        <button class="buton kucuk" type="submit">PDF hazırla</button>
        <p class="kucuk-metin soluk">Yeni sekmede yazdırma penceresi açılır; hedef olarak <b>PDF olarak kaydet</b>i seç.</p>`;
    };
    pdfMenu.addEventListener("toggle", () => { if (pdfMenu.open) pdfCiz(); });
    pdfForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = pdfForm.elements, b = f.ne.value;
      const ad = `${d.ad} — ${PDF_SECENEK.find((x) => x[0] === b)[1]}`;
      const q = new URLSearchParams({ yazdir: "1", ad });
      if (f.cozum.checked) q.set("cozum", "1");
      if (f.cizim.checked) q.set("cizim", "1");
      window.open(defterYolu(d, b, "?" + q.toString()), "_blank", "noopener");
      pdfMenu.open = false;
    });
    const pdfDisari = (e) => { if (pdfMenu.open && !pdfMenu.contains(e.target)) pdfMenu.open = false; };
    document.addEventListener("click", pdfDisari);
    const depoDinle = (e) => { if (!e.key || e.key.startsWith("mbdn.")) ozetCiz(); };
    window.addEventListener("storage", depoDinle);
    window.addEventListener("resize", yukseklik);
    ozetCiz();
    goster(bolum, id);
    requestAnimationFrame(yukseklik);

    return {
      anahtar: d.slug,
      guncelle: ([, b, sid]) => { goster(b, sid ? decodeURIComponent(sid) : null); return true; },
      yokEt: () => { window.removeEventListener("storage", depoDinle); window.removeEventListener("resize", yukseklik); document.removeEventListener("click", pdfDisari); },
    };
  }

  // ---------------- formül kâğıtları ----------------
  function formuller([slug]) {
    document.title = `Formül Kâğıtları — ${AYARLAR.siteAdi}`;
    const d = dersBul(slug) && dersBul(slug).hazir ? dersBul(slug) : HAZIR[0];
    if (!d) return bulunamadi();
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Formül Kâğıtları</h1>
        <p class="alt">Her dersin sınav öncesi son tekrar sayfası. Yazdırıp yanında taşıyabilirsin.</p>
        <div class="sekme-satir">
          <div class="sekmeler" role="tablist">
            ${HAZIR.map((x) => `<a class="sekme" role="tab" href="#/formuller/${x.slug}" aria-selected="${x === d}">${kacis(x.ad)}</a>`).join("")}
          </div>
          <div class="sekme-araclar">
            <button class="buton ikincil kucuk" id="yazdir">Yazdır</button>
            <a class="buton ikincil kucuk" href="${dersYolu(d, "notlar")}">Notlara git</a>
          </div>
        </div>
      </section>
      <section class="defter-alan"><iframe id="defter" title="${kacis(d.ad)} formül kâğıdı" src="${defterYolu(d, "formul")}"></iframe></section>`;
    const cerceve = $("#defter");
    const yukseklik = () => { cerceve.style.height = Math.max(480, window.innerHeight - Math.min(cerceve.getBoundingClientRect().top + window.scrollY, 280) - 12) + "px"; };
    requestAnimationFrame(yukseklik);
    window.addEventListener("resize", yukseklik);
    $("#yazdir").addEventListener("click", () => { try { cerceve.contentWindow.print(); } catch (e) {} });
    return { yokEt: () => window.removeEventListener("resize", yukseklik) };
  }

  // ---------------- sözlük ----------------
  function sozluk(_, q) {
    document.title = `Terim Sözlüğü — ${AYARLAR.siteAdi}`;
    let ders = q.get("ders") || "hepsi";
    let yon = "tr";
    const dersler = [["hepsi", "Tümü"], ["GENEL", "Genel"], ...HAZIR.filter((d) => SOZLUK.some((t) => t[2] === d.kod)).map((d) => [d.kod, d.ad])];
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Terim Sözlüğü</h1>
        <p class="alt">Notlardaki Türkçe ve İngilizce terimler, kısa açıklamalarıyla.</p>
        <div class="sozluk-arac">
          <div class="arama-kutu kucuk">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="sozluk-ara" type="search" placeholder="Terim ara (Türkçe ya da İngilizce)…" value="${kacis(q.get("q") || "")}" aria-label="Terim ara">
          </div>
          <button class="buton ikincil kucuk" id="yon" aria-label="Sıralama yönünü değiştir">Türkçe → İngilizce</button>
        </div>
        <div class="filtreler" role="tablist">
          ${dersler.map(([k, ad]) => `<button class="filtre" role="tab" data-ders="${k}" aria-selected="${k === ders}">${kacis(ad)}</button>`).join("")}
        </div>
        <p class="sayac" id="sozluk-sayac"></p>
      </section>
      <section class="kap"><div class="terim-izgara" id="terimler"></div></section>`;

    const girdi = $("#sozluk-ara");
    const ciz = () => {
      const s = norm(girdi.value);
      const liste = SOZLUK.filter((t) => (ders === "hepsi" || t[2] === ders) && (!s || s.split(" ").every((p) => norm(t[0] + " " + t[1] + " " + t[3]).includes(p))))
        .sort((a, b) => (yon === "tr" ? a[0].localeCompare(b[0], "tr") : a[1].localeCompare(b[1], "en")));
      $("#sozluk-sayac").textContent = `${liste.length} terim`;
      $("#terimler").innerHTML = liste.length ? liste.map(([tr, en, kod, ac]) => {
        const d = dersKod(kod);
        const [bir, iki] = yon === "tr" ? [tr, en] : [en, tr];
        return `<article class="terim">
          <div class="terim-ust"><h3>${kacis(bir)}</h3><span class="terim-ceviri">${kacis(iki)}</span></div>
          <p>${kacis(ac)}</p>
          <div class="terim-alt"><span class="etiket">${kacis(d ? d.ad : "Genel")}</span>
            <button class="bag-buton" data-ara="${kacis(tr)}">Notlarda ara</button></div>
        </article>`;
      }).join("") : `<p class="sonuc-yok">Bu aramaya uygun terim yok.</p>`;
      const p = new URLSearchParams();
      if (ders !== "hepsi") p.set("ders", ders);
      if (girdi.value.trim()) p.set("q", girdi.value.trim());
      history.replaceState(null, "", "#/sozluk" + (p.toString() ? "?" + p : ""));
    };
    girdi.addEventListener("input", ciz);
    $(".filtreler", app).addEventListener("click", (e) => {
      const b = e.target.closest("[data-ders]");
      if (!b) return;
      ders = b.dataset.ders;
      $$(".filtre", app).forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      ciz();
    });
    $("#yon").addEventListener("click", (e) => {
      yon = yon === "tr" ? "en" : "tr";
      e.currentTarget.textContent = yon === "tr" ? "Türkçe → İngilizce" : "İngilizce → Türkçe";
      ciz();
    });
    $("#terimler").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ara]");
      if (b) paletAc(b.dataset.ara);
    });
    ciz();
    return { anahtar: "sozluk", guncelle: () => true };
  }

  // ---------------- grafik ----------------
  function grafik(_, q) {
    document.title = `Grafik Çizici — ${AYARLAR.siteAdi}`;
    app.innerHTML = `
      <section class="kap sayfa-ust sikisik">
        <h1>Grafik Çizici</h1>
        <p class="alt">Fonksiyon, kutupsal ve parametrik eğri, kapalı eğri, seviye eğrileri ve eğim alanı çiz. Sürükle: kaydır · tekerlek ya da iki parmak: yakınlaştır.</p>
      </section>
      <section class="kap-genis"><div id="grafik-kok"></div></section>`;
    const paylasilan = q.get("d") ? Grafik.coz(q.get("d")) : null;
    const g = Grafik.kur($("#grafik-kok"), {
      durum: paylasilan || Depo.oku("mbdn.grafik", null),
      degisti: (s) => Depo.yaz("mbdn.grafik", s),
    });
    return { anahtar: "grafik", guncelle: () => true, yokEt: () => g.yokEt() };
  }

  // ---------------- pratik ----------------
  function pratik([slug, idler]) {
    document.title = `Pratik — ${AYARLAR.siteAdi}`;
    let kayma = 0;
    const kayit = Depo.ilerleme();
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Pratik</h1>
        <p class="alt">Her gün yeni bir test ya da seçtiğin konulardan karışık bir deneme.</p>
      </section>
      <section class="kap kisayol-izgara">${(() => {
        const hata = hataListesi().reduce((n, x) => n + x.adet, 0), k = kartOzeti("");
        return `
        <a class="kisayol" href="#/pratik/hatalar">
          <span class="kisayol-simge" aria-hidden="true">✗</span>
          <span><b>Hata defterim</b><small>${hata ? `${hata} soruyu tekrar çöz` : "Yanlış yaptığın sorular burada toplanır"}</small></span>
          ${hata ? `<span class="kisayol-sayi">${hata}</span>` : ""}
        </a>
        <a class="kisayol" href="#/pratik/kartlar">
          <span class="kisayol-simge" aria-hidden="true">⟳</span>
          <span><b>Tekrar kartları</b><small>${k.bekleyen.length ? `Bugün ${k.bekleyen.length} kart seni bekliyor` : `${k.yeni.length} yeni formül ve teorem kartı`}</small></span>
          ${k.bekleyen.length ? `<span class="kisayol-sayi">${k.bekleyen.length}</span>` : ""}
        </a>`;
      })()}</section>
      <section class="kap pratik-izgara">
        <div class="panel" id="gunun-testi"></div>
        <form class="panel" id="deneme-formu">
          <h2>Karma deneme oluştur</h2>
          <label class="alan"><span>Ders</span>
            <select id="deneme-ders" class="secim">${HAZIR.map((d) => `<option value="${d.slug}">${kacis(d.ad)}</option>`).join("")}</select>
          </label>
          <fieldset class="alan"><legend>Konular</legend><div id="deneme-konular" class="secim-listesi"></div>
            <div class="kucuk-baglar"><button type="button" class="bag-buton" data-hepsi="1">Tümünü seç</button><button type="button" class="bag-buton" data-hepsi="0">Hiçbiri</button></div>
          </fieldset>
          <fieldset class="alan" id="deneme-zorluk-alan"><legend>Zorluk</legend><div id="deneme-zorluk" class="secim-satir"></div></fieldset>
          <div class="alan-satir">
            <label class="alan"><span>Test sayısı</span>
              <select id="deneme-adet" class="secim">${[1, 2, 3, 4, 5, 6, 8].map((n) => `<option ${n === 4 ? "selected" : ""}>${n}</option>`).join("")}</select>
            </label>
            <label class="alan"><span>Öncelik</span>
              <select id="deneme-oncelik" class="secim">
                <option value="rastgele">Rastgele</option>
                <option value="cozulmemis" selected>Önce çözmediklerim</option>
                <option value="zayif">Önce zayıf olduklarım</option>
              </select>
            </label>
          </div>
          <button class="buton" type="submit">Denemeyi oluştur</button>
          <p class="form-hata" id="deneme-hata" role="alert"></p>
        </form>
      </section>
      <section class="kap" id="izleyici-alan" hidden>
        <div class="izleyici-ust">
          <div><h2 id="izleyici-baslik"></h2><div class="etiketler" id="izleyici-liste"></div></div>
          <a class="ikon-buton" id="izleyici-yeni" target="_blank" rel="noopener" title="Yeni sekmede aç" aria-label="Yeni sekmede aç">↗</a>
        </div>
      </section>
      <section class="defter-alan" id="izleyici-cerceve" hidden><iframe id="izleyici" title="Test"></iframe></section>`;

    const izle = (d, ids, baslik) => {
      const tests = ids.map((i) => d.dizin.testler.find((t) => t.id === i)).filter(Boolean);
      if (!tests.length) return;
      $("#izleyici-alan").hidden = false;
      $("#izleyici-cerceve").hidden = false;
      $("#izleyici-baslik").textContent = `${baslik} · ${d.ad}`;
      $("#izleyici-liste").innerHTML = tests.map((t) => `<span class="etiket ${ZORLUK_SINIF[t.z] || ""}">${kacis(t.ad)}${t.z ? " · " + t.z : ""}</span>`).join("");
      const src = defterYolu(d, "testler", `?sec=${tests.map((t) => t.id).join(",")}&etiket=${encodeURIComponent(baslik)}`);
      $("#izleyici").src = src;
      $("#izleyici-yeni").href = src;
      const c = $("#izleyici");
      c.style.height = Math.max(520, window.innerHeight - 90) + "px";
      requestAnimationFrame(() => $("#izleyici-alan").scrollIntoView({ behavior: "smooth", block: "start" }));
    };

    const gununCiz = () => {
      const gt = gununTesti(kayma);
      if (!gt) { $("#gunun-testi").innerHTML = "<p>Henüz test yok.</p>"; return; }
      const k = (kayit[gt.d.kod] || {})[gt.t.id] || {};
      const konu = gt.t.u ? (gt.d.dizin.notlar.find((n) => n.id === gt.t.u) || {}).ad : "";
      $("#gunun-testi").innerHTML = `
        <h2>${kayma ? "Rastgele test" : "Günün testi"}</h2>
        <p class="gun-tarih">${tarihMetni(new Date())}</p>
        <div class="gunun-kart">
          <span class="kod-cip">${kacis(gt.d.kod)}</span>
          <h3>${kacis(gt.t.ad)}</h3>
          <p>${kacis(gt.d.ad)}${konu ? " · " + kacis(konu) : ""}</p>
          <div class="etiketler">${gt.t.z ? `<span class="etiket ${ZORLUK_SINIF[gt.t.z]}">${gt.t.z}</span>` : ""}
            ${k.n ? `<span class="etiket">Önceki skorun: ${k.d}/${Depo.cevaplanan(k)}</span>` : ""}</div>
        </div>
        <div class="buton-satir">
          <button class="buton" id="gt-basla">Başla</button>
          <button class="buton ikincil" id="gt-baska">Başka bir test</button>
        </div>`;
      $("#gt-basla").addEventListener("click", () => izle(gt.d, [gt.t.id], kayma ? "Rastgele Test" : "Günün Testi"));
      $("#gt-baska").addEventListener("click", () => { kayma = 1 + Math.floor(Math.random() * 997); gununCiz(); });
    };
    gununCiz();

    // karma deneme formu
    const dersSec = $("#deneme-ders");
    const konulariCiz = () => {
      const d = dersBul(dersSec.value);
      const gruplar = [];
      const gorulen = new Set();
      for (const t of d.dizin.testler) {
        const anahtar = t.u || t.id;
        if (gorulen.has(anahtar)) continue;
        gorulen.add(anahtar);
        const ad = t.u ? (d.dizin.notlar.find((n) => n.id === t.u) || {}).ad || t.u : t.ad;
        gruplar.push([anahtar, ad]);
      }
      $("#deneme-konular").innerHTML = gruplar.map(([k, ad]) => `<label class="onay"><input type="checkbox" value="${kacis(k)}" checked><span>${kacis(ad)}</span></label>`).join("");
      const zorluklar = [...new Set(d.dizin.testler.map((t) => t.z).filter(Boolean))];
      $("#deneme-zorluk-alan").hidden = zorluklar.length < 2;
      $("#deneme-zorluk").innerHTML = ["Kolay", "Orta", "Zor"].filter((z) => zorluklar.includes(z))
        .map((z) => `<label class="onay cip"><input type="checkbox" value="${z}" checked><span>${z}</span></label>`).join("");
    };
    dersSec.addEventListener("change", konulariCiz);
    $$("[data-hepsi]", app).forEach((b) => b.addEventListener("click", () => {
      $$("#deneme-konular input", app).forEach((i) => (i.checked = b.dataset.hepsi === "1"));
    }));
    konulariCiz();
    $("#deneme-formu").addEventListener("submit", (e) => {
      e.preventDefault();
      const d = dersBul(dersSec.value);
      const konular = new Set($$("#deneme-konular input:checked", app).map((i) => i.value));
      const zorlukAlani = !$("#deneme-zorluk-alan").hidden;
      const zorluklar = new Set($$("#deneme-zorluk input:checked", app).map((i) => i.value));
      const adet = +$("#deneme-adet").value;
      const oncelik = $("#deneme-oncelik").value;
      const k = Depo.ilerleme()[d.kod] || {};
      let aday = d.dizin.testler.filter((t) => konular.has(t.u || t.id) && (!zorlukAlani || !t.z || zorluklar.has(t.z)));
      if (!aday.length) { $("#deneme-hata").textContent = "Seçimine uyan test yok. Konu ya da zorluk ekle."; return; }
      $("#deneme-hata").textContent = "";
      const karistir = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      aday = karistir(aday);
      const puan = (t) => {
        const x = k[t.id] || {};
        if (oncelik === "cozulmemis") return x.n || x.c ? 1 : 0;
        if (oncelik === "zayif") return x.n ? x.d / Depo.cevaplanan(x) : 0.5;
        return 0;
      };
      aday.sort((a, b) => puan(a) - puan(b));
      const secilen = aday.slice(0, adet).sort((a, b) => d.dizin.testler.indexOf(a) - d.dizin.testler.indexOf(b));
      location.hash = `#/pratik/deneme/${d.slug}/${secilen.map((t) => t.id).join(",")}`;
    });

    const denemeAc = (s, ids) => {
      const d = dersBul(s);
      if (d && d.hazir && ids) izle(d, decodeURIComponent(ids).split(","), "Karma Deneme");
    };
    if (slug) denemeAc(slug, idler);
    return { anahtar: "pratik", guncelle: ([s, ids]) => { if (s) denemeAc(s, ids); return true; } };
  }

  // ---------------- ilerleme ----------------
  function ilerleme() {
    document.title = `İlerleme — ${AYARLAR.siteAdi}`;
    const ciz = () => {
      const kayit = Depo.ilerleme();
      let calisilan = 0, cozulen = 0, dogru = 0, soru = 0, gorulen = 0;
      for (const d of HAZIR) {
        const k = kayit[d.kod] || {};
        for (const x of Object.values(k)) {
          if (x.c) calisilan++;
          if (x.g) gorulen++;
          if (x.n) { cozulen++; dogru += x.d; soru += Depo.cevaplanan(x); }
        }
      }
      const zayiflar = [];
      for (const d of HAZIR) {
        const k = kayit[d.kod] || {};
        for (const t of d.dizin.testler) { const x = k[t.id]; if (x && x.n && x.d / Depo.cevaplanan(x) < 0.6) zayiflar.push({ d, t, x }); }
      }
      if (!calisilan && !cozulen) {
        const gt = gununTesti();
        const son = Depo.oku("mbdn.son", null), sonDers = son && dersKod(son.k);
        app.innerHTML = `
          <section class="kap sayfa-ust">
            <h1>İlerleme</h1>
            <p class="alt">Çalıştığın bölümler ve test skorların burada birikir. ${kayitYeri()}</p>
          </section>
          <section class="kap">
            <div class="baslangic">
              <div class="baslangic-ana">
                <span class="bugun-etiket">Buradan başla</span>
                <h2>İlk testini çöz</h2>
                <p>${gt ? `Bugünün testi: <b>${kacis(gt.t.ad)}</b> (${kacis(gt.d.ad)}${gt.t.z ? ", " + gt.t.z.toLocaleLowerCase("tr") : ""}).` : "Bir ders seç ve kısa bir testle başla."} Skorun ve zorlandığın konular bu sayfada görünür.</p>
                <div class="buton-satir">
                  ${gt ? `<a class="buton" href="${dersYolu(gt.d, "testler", gt.t.id)}">Teste başla</a>` : ""}
                  <a class="buton ikincil" href="${sonDers && sonDers.hazir ? dersYolu(sonDers, son.b, son.id) : "#/"}">${sonDers && sonDers.hazir ? "Kaldığın yerden devam et" : "Derslere bak"}</a>
                </div>
              </div>
              <ul class="baslangic-liste">
                <li><b>Çalıştığın bölümler</b><span>Notların sonundaki “Bu bölümü çalıştım” düğmesine bas; ders çubukları dolsun.</span></li>
                <li><b>Test başarın</b><span>Doğru oranın ders ders hesaplanır.</span></li>
                <li><b>Zayıf konular</b><span>%60'ın altında kalan testlerden tek tıkla tekrar denemesi kurulur.</span></li>
              </ul>
            </div>
          </section>
          <section class="kap">
            <h2 class="bolum-baslik">Verilerin</h2>
            ${veriDugmeleri()}
          </section>`;
        veriBagla(ciz);
        return;
      }
      app.innerHTML = `
        <section class="kap sayfa-ust">
          <h1>İlerleme</h1>
          <p class="alt">Notlarda “Bu bölümü çalıştım” düğmesine bastığın bölümler ve çözdüğün testlerin skorları burada toplanır. ${kayitYeri()}</p>
        </section>
        <section class="kap">
          <div class="istatistik-izgara">
            <div class="istatistik"><b>${calisilan}</b><span>çalışılan bölüm</span></div>
            <div class="istatistik"><b>${cozulen}</b><span>çözülen test</span></div>
            <div class="istatistik"><b>${soru ? yuzde(dogru / soru) : "—"}</b><span>test başarısı</span></div>
            <div class="istatistik"><b>${gorulen}</b><span>görülen sayfa</span></div>
          </div>
        </section>
        <section class="kap">
          <h2 class="bolum-baslik">Dersler</h2>
          <div class="ilerleme-listesi">${HAZIR.map((d) => dersIlerlemesi(d, kayit[d.kod] || {})).join("")}</div>
        </section>
        <section class="kap">
          <h2 class="bolum-baslik">Zayıf konular</h2>
          ${zayiflar.length ? `
            <p class="alt">Doğru oranı %60'ın altında kalan testler.</p>
            <div class="zayif-liste">${zayiflar.map(({ d, t, x }) => `
              <a class="zayif" href="${dersYolu(d, "testler", t.id)}"><span class="kod-cip">${kacis(d.kod)}</span><b>${kacis(t.ad)}</b><span class="skor kotu">${x.d}/${Depo.cevaplanan(x)}</span></a>`).join("")}</div>
            <div class="buton-satir">${[...new Set(zayiflar.map((z) => z.d))].map((d) =>
              `<a class="buton ikincil kucuk" href="#/pratik/deneme/${d.slug}/${zayiflar.filter((z) => z.d === d).map((z) => z.t.id).join(",")}">${kacis(d.ad)}: tekrar denemesi</a>`).join("")}</div>`
            : `<p class="alt">Henüz zayıf konu yok. Testleri çözdükçe burada %60'ın altında kalanlar listelenir.</p>`}
        </section>
        <section class="kap">
          <h2 class="bolum-baslik">Verilerin</h2>
          ${veriDugmeleri()}
        </section>`;

      veriBagla(ciz);
    };
    ciz();
    const dinle = (e) => { if (!e.key || e.key.startsWith("mbdn.")) ciz(); };
    window.addEventListener("storage", dinle);
    return { yokEt: () => window.removeEventListener("storage", dinle) };
  }

  function dersIlerlemesi(d, k) {
    const o = Depo.dersOzeti(d.kod);
    const satir = (ad, x) => x.toplam ? `<div class="ozet-satir"><span>${ad}</span>${ilerlemeCubugu(x.bitti / x.toplam)}<b>${x.bitti}/${x.toplam}</b></div>` : "";
    const durum = (s) => {
      const x = k[s.id] || {};
      return x.c ? ["bitti", "✓"] : x.g ? ["goruldu", "◐"] : ["yok", "○"];
    };
    return `
      <details class="ders-ilerleme">
        <summary>
          <div class="di-ad"><span class="kod-cip">${kacis(d.kod)}</span><b>${kacis(d.ad)}</b></div>
          <div class="di-ozet">${satir("Notlar", o.notlar)}${satir("Testler", o.testler)}${satir("Örnek vizeler", o.vizeler)}</div>
          <div class="di-basari">${o.basari !== null ? `<b>${yuzde(o.basari)}</b><span>test başarısı</span>` : `<span>henüz test yok</span>`}</div>
        </summary>
        <div class="di-detay">
          <h3>Notlar</h3>
          <ul class="durum-listesi">${d.dizin.notlar.map((s) => { const [c, i] = durum(s); return `<li class="${c}"><span class="durum-isaret" aria-hidden="true">${i}</span><a href="${dersYolu(d, "notlar", s.id)}">${kacis(s.ad)}</a></li>`; }).join("")}</ul>
          <h3>Testler</h3>
          <div class="test-izgara">${d.dizin.testler.map((t) => {
            const x = k[t.id] || {};
            const oran = x.n ? x.d / Depo.cevaplanan(x) : null;
            const sinif = oran === null ? (x.c ? "bitti" : "") : oran >= 0.8 ? "iyi" : oran >= 0.5 ? "orta" : "kotu";
            const baslik = `${t.ad}${t.z ? " · " + t.z : ""}${x.n ? ` · ${x.d}/${Depo.cevaplanan(x)} doğru` : x.c ? " · çalışıldı" : ""}`;
            return `<a class="test-kare ${sinif}" href="${dersYolu(d, "testler", t.id)}" title="${kacis(baslik)}">${kacis(kisaTest(t))}${x.n ? `<small>${x.d}/${Depo.cevaplanan(x)}</small>` : ""}</a>`;
          }).join("")}</div>
          ${d.dizin.vizeler.length ? `<h3>Örnek vizeler</h3>
          <ul class="durum-listesi">${d.dizin.vizeler.map((s) => { const [c, i] = durum(s); return `<li class="${c}"><span class="durum-isaret" aria-hidden="true">${i}</span><a href="${dersYolu(d, "vizeler", s.id)}">${kacis(s.ad)}</a></li>`; }).join("")}</ul>` : ""}
          <p class="aciklama"><span class="durum-isaret">✓</span> çalışıldı · <span class="durum-isaret">◐</span> göz atıldı · <span class="durum-isaret">○</span> başlanmadı</p>
        </div>
      </details>`;
  }

  // ---------------- takvim ----------------
  function takvim() {
    document.title = `Sınav Takvimi — ${AYARLAR.siteAdi}`;
    const TURLER = ["1. Vize", "2. Vize", "Final", "Bütünleme", "Quiz", "Ödev teslimi"];
    const bugunMetni = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Sınav Takvimi</h1>
        <p class="alt">Sınav tarihlerini ekle; geri sayım ve henüz çalışmadığın bölümlerden günlük bir plan oluşsun.</p>
      </section>
      <section class="kap">
        <form class="panel takvim-formu" id="sinav-formu">
          <label class="alan"><span>Ders</span>
            <select class="secim" id="s-ders" required>
              ${[1, 2, 3, 4].flatMap((s) => [[`${s}. sınıf`, (d) => d.sinif === s && d.donem !== "Seçmeli"], [`${s}. sınıf · seçmeli`, (d) => d.sinif === s && d.donem === "Seçmeli"]]).filter(([, f]) => DERSLER.some(f)).map(([etiket, f]) => `<optgroup label="${etiket}">${DERSLER.filter(f).map((d) => `<option value="${kacis(d.kod || d.ad)}" ${d === HAZIR[0] ? "selected" : ""}>${kacis(d.ad)}${d.kod ? " · " + d.kod : ""}</option>`).join("")}</optgroup>`).join("")}
            </select></label>
          <label class="alan"><span>Sınav</span>
            <select class="secim" id="s-tur">${TURLER.map((t) => `<option>${t}</option>`).join("")}</select></label>
          <label class="alan"><span>Tarih</span><input class="secim" type="date" id="s-tarih" required min="${bugunMetni}"></label>
          <label class="alan"><span>Saat <small>(isteğe bağlı)</small></span><input class="secim" type="time" id="s-saat"></label>
          <button class="buton" type="submit">Ekle</button>
          <details class="takvim-konular" id="s-konular" hidden><summary>Konular: <b>hepsi</b></summary><div></div></details>
        </form>
      </section>
      <section class="kap" id="sinav-listesi"></section>`;

    const ciz = () => {
      const hepsi = sinavlar();
      const bugun = gunBasi(Date.now()).getTime();
      const gelecek = hepsi.filter((s) => s.zaman >= bugun);
      const gecmis = hepsi.filter((s) => s.zaman < bugun);
      $("#sinav-listesi").innerHTML = (gelecek.length ? `
        <h2 class="bolum-baslik">Yaklaşan sınavlar</h2>
        ${gelecek.map((s, i) => sinavKarti(s, i === 0)).join("")}` : `
        <div class="bos-kutu kucuk"><div class="bos-simge" aria-hidden="true">◷</div><h2>Henüz sınav eklenmedi</h2><p>Yukarıdaki formdan ilk sınavını ekle.</p></div>`) +
        (gecmis.length ? `<details class="gecmis"><summary>Geçmiş sınavlar (${gecmis.length})</summary>${gecmis.reverse().map((s) => sinavKarti(s, false, true)).join("")}</details>` : "");
    };
    const sinavKarti = (s, acik, gecti) => {
      const d = DERSLER.find((x) => (x.kod || x.ad) === s.k);
      const plan = gecti ? null : planKur(s);
      const tarih = new Date(s.zaman);
      return `
        <article class="sinav ${gecti ? "gecti" : ""}">
          <div class="sinav-ust">
            <div class="sinav-sayac"><b>${kacis(geriSayim(s))}</b></div>
            <div class="sinav-bilgi">
              <h3>${kacis(d ? d.ad : s.k)} · ${kacis(s.tur)}</h3>
              <p>${tarihMetni(tarih, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${s.saat ? " · " + s.saat : ""}</p>
            </div>
            <div class="sinav-araclar">
              <button class="ikon-buton" data-ics="${s.id}" title="Takvim dosyası (.ics) indir" aria-label="Takvime ekle">⤓</button>
              <button class="ikon-buton" data-sil="${s.id}" title="Sil" aria-label="Sınavı sil">×</button>
            </div>
          </div>
          ${!gecti && sinavKonulari(d).length ? `<details class="sinav-konular" data-konular="${s.id}"><summary>Konular: <b>${konuOzeti(d, s.konular)}</b> · değiştir</summary>${konuSecici(d, s.konular)}</details>` : ""}
          ${plan ? planHtml(plan, acik) : !gecti && d && !d.hazir ? `<p class="alt">Bu dersin notları eklendiğinde burada çalışma planı görünecek.</p>` : ""}
        </article>`;
    };
    const konuOzeti = (d, secili) => {
      if (!Array.isArray(secili)) return "hepsi";
      const ad = new Map(sinavKonulari(d).map((n) => [n.id, n.ad]));
      const adlar = secili.filter((id) => ad.has(id)).map((id) => ad.get(id).replace(/\s+[—–-].*$/, ""));
      if (!adlar.length) return "hiçbiri";
      return kacis(adlar.length <= 3 ? adlar.join(", ") : `${adlar.length} konu`);
    };
    const formKonulari = () => {
      const d = DERSLER.find((x) => (x.kod || x.ad) === $("#s-ders").value);
      const kutu = $("#s-konular");
      const html = konuSecici(d, null);
      kutu.hidden = !html;
      kutu.open = false;
      kutu.querySelector("div").innerHTML = html;
      kutu.querySelector("summary b").textContent = "hepsi";
    };
    const formOzeti = () => { $("#s-konular summary b").innerHTML = konuOzeti(DERSLER.find((x) => (x.kod || x.ad) === $("#s-ders").value), seciliKonular($("#s-konular"))); };
    const planHtml = (plan, acik) => {
      if (!plan.kalan) return `<p class="plan-tamam">${plan.secili ? "Seçtiğin konuların hepsini" : "Bu dersteki bütün bölümleri"} çalışmışsın. Sınavdan önce <a href="#/formuller/${plan.d.slug}">formül kâğıdına</a> göz at.</p>`;
      const gunAdi = (t, i) => (i === 0 ? "Bugün" : i === 1 ? "Yarın" : tarihMetni(t, { weekday: "long", day: "numeric", month: "short" }));
      return `
        <details class="plan" ${acik ? "open" : ""}>
          <summary>Çalışma planı · ${plan.kalan} başlık${plan.gun > 0 ? `, ${plan.gunler.length} güne bölündü` : ""}</summary>
          ${plan.gun <= 0 ? `<p class="alt">Sınav bugün. Kalan başlıklara yetişmek yerine <a href="#/formuller/${plan.d.slug}">formül kâğıdını</a> tekrar et.</p>` : ""}
          <ol class="plan-gunler">${plan.gunler.map((g, i) => `
            <li><div class="plan-gun">${kacis(gunAdi(g.tarih, i))}</div>
              <ul>${g.ogeler.map((o) => `<li><span class="plan-tur ${o.b}">${o.b === "notlar" ? "Not" : o.b === "testler" ? "Test" : "Vize"}</span><a href="${dersYolu(plan.d, o.b, o.id)}">${kacis(o.ad)}</a></li>`).join("")}</ul>
            </li>`).join("")}
            ${plan.gun > 0 ? `<li><div class="plan-gun">Sınav günü</div><ul><li><span class="plan-tur formul">Tekrar</span><a href="#/formuller/${plan.d.slug}">Formül kâğıdına son bir bakış</a></li></ul></li>` : ""}
          </ol>
        </details>`;
    };

    $("#sinav-formu").addEventListener("submit", (e) => {
      e.preventDefault();
      const liste = Depo.oku("mbdn.takvim", []);
      const yeni = { id: Math.random().toString(36).slice(2, 10), k: $("#s-ders").value, tur: $("#s-tur").value, tarih: $("#s-tarih").value, saat: $("#s-saat").value || "" };
      const konular = $("#s-konular").hidden ? null : seciliKonular($("#s-konular"));
      if (konular) yeni.konular = konular;
      liste.push(yeni);
      Depo.yaz("mbdn.takvim", liste);
      $("#s-tarih").value = "";
      $("#s-saat").value = "";
      formKonulari();
      ciz();
    });
    $("#s-ders").addEventListener("change", formKonulari);
    // "Tümü / Hiçbiri" ve kutu değişiklikleri: formda özeti güncelle, kartta sınava kaydet.
    const konuDegisti = (kap) => {
      if (kap.id === "s-konular") return formOzeti();
      const id = kap.dataset.konular;
      const konular = seciliKonular(kap);
      Depo.yaz("mbdn.takvim", Depo.oku("mbdn.takvim", []).map((x) => {
        if (x.id !== id) return x;
        const { konular: _, ...r } = x;
        return konular ? { ...r, konular } : r;
      }));
      ciz();
      const yeniKap = document.querySelector(`[data-konular="${id}"]`);
      if (yeniKap) yeniKap.open = true;
    };
    for (const alan of [$("#sinav-formu"), $("#sinav-listesi")]) {
      alan.addEventListener("click", (e) => {
        const b = e.target.closest("[data-konu-hepsi]");
        if (!b) return;
        const kap = b.closest("#s-konular, [data-konular]");
        kap.querySelectorAll(".konu-sec input").forEach((k) => { k.checked = b.dataset.konuHepsi === "1"; });
        konuDegisti(kap);
      });
      alan.addEventListener("change", (e) => {
        if (e.target.closest(".konu-sec")) konuDegisti(e.target.closest("#s-konular, [data-konular]"));
      });
    }
    $("#sinav-listesi").addEventListener("click", (e) => {
      const sil = e.target.closest("[data-sil]");
      const ics = e.target.closest("[data-ics]");
      if (sil) {
        Depo.yaz("mbdn.takvim", Depo.oku("mbdn.takvim", []).filter((s) => s.id !== sil.dataset.sil));
        ciz();
      }
      if (ics) {
        const s = sinavlar().find((x) => x.id === ics.dataset.ics);
        if (s) icsIndir(s);
      }
    });
    formKonulari();
    ciz();
    const zaman = setInterval(() => { if (!document.querySelector(".sinav-konular[open]")) ciz(); }, 60000);
    return { yokEt: () => clearInterval(zaman) };
  }

  function icsIndir(s) {
    const d = DERSLER.find((x) => (x.kod || x.ad) === s.k);
    const ad = `${d ? d.ad : s.k} — ${s.tur}`;
    const iki = (n) => String(n).padStart(2, "0");
    const t = new Date(s.zaman);
    const tarih = `${t.getFullYear()}${iki(t.getMonth() + 1)}${iki(t.getDate())}`;
    const yarin = new Date(t.getTime() + 864e5);
    const bitis = new Date(t.getTime() + 2 * 36e5);
    const damga = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const satirlar = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Matematik Bolumu Ders Notlari//TR", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT", `UID:${s.id}@matematik-notlari`, `DTSTAMP:${damga}`,
      ...(s.saat
        ? [`DTSTART:${tarih}T${iki(t.getHours())}${iki(t.getMinutes())}00`, `DTEND:${bitis.getFullYear()}${iki(bitis.getMonth() + 1)}${iki(bitis.getDate())}T${iki(bitis.getHours())}${iki(bitis.getMinutes())}00`]
        : [`DTSTART;VALUE=DATE:${tarih}`, `DTEND;VALUE=DATE:${yarin.getFullYear()}${iki(yarin.getMonth() + 1)}${iki(yarin.getDate())}`]),
      `SUMMARY:${ad.replace(/[,;]/g, "\\$&")}`,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:Yarın: ${ad.replace(/[,;]/g, "\\$&")}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ];
    indir(`${slugla(ad)}.ics`, satirlar.join("\r\n"), "text/calendar");
  }

  // ---------------- vize oluşturucu ----------------
  const VIZE_DERSLER = () => HAZIR.filter((d) => d.dizin.havuz && d.dizin.havuz.sorular.length);
  const ZORLUK_SIRA = { Kolay: 0, Orta: 1, Zor: 2 };

  /**
   * Havuzdan soru seçer.
   *  konular: Set, zorluk: "Kolay" | "Orta" | "Zor" | "Karisik", teorik: 0..1, adet: n
   * Döndürür: { sorular, notlar[] }  (notlar: istenen karşılanamadıysa açıklama)
   */
  // Oluşturulan vizelerde çıkan sorular: { "MAT2041": { "v1-2": zaman, … } }
  const gorulen = (d) => (Depo.oku("mbdn.gorulen", {}) || {})[d.kod] || {};
  const gorulduYaz = (d, idler) => {
    const t = Depo.oku("mbdn.gorulen", {}) || {}, simdi = Date.now();
    t[d.kod] = t[d.kod] || {};
    idler.forEach((id) => (t[d.kod][id] = simdi));
    Depo.yaz("mbdn.gorulen", t);
  };

  function vizeSec(d, { konular, zorluk, teorik, adet }) {
    const havuz = d.dizin.havuz.sorular.filter((q) => q.u.some((u) => konular.has(u)));
    const notlar = [];
    if (!havuz.length) return { sorular: [], notlar: ["Seçtiğin konularda soru yok."] };
    if (havuz.length < adet) {
      notlar.push(`Seçtiğin konularda yalnızca ${havuz.length} soru var; vize ${havuz.length} sorudan oluştu.`);
      adet = havuz.length;
    }
    // hedef zorluklar (her soru için)
    const hedefler = [];
    if (zorluk === "Karisik") {
      const k = Math.round(adet * 0.3), z = Math.round(adet * 0.3);
      for (let i = 0; i < adet; i++) hedefler.push(i < k ? 0 : i < adet - z ? 1 : 2);
    } else for (let i = 0; i < adet; i++) hedefler.push(ZORLUK_SIRA[zorluk]);
    // hedef türler
    let nT = Math.round(adet * teorik);
    const varT = havuz.filter((q) => q.t === "teorik").length, varU = havuz.length - varT;
    if (nT > varT) { notlar.push(`Bu konularda yalnızca ${varT} teorik soru var; kalanlar uygulama sorusu.`); nT = varT; }
    if (adet - nT > varU) { notlar.push(`Bu konularda yalnızca ${varU} uygulama sorusu var; kalanlar teorik.`); nT = adet - varU; }
    const turler = hedefler.map((_, i) => i);
    // teorik yuvaları hedef zorluklara dağıt: karıştırıp ilk nT'yi teorik yap
    const karistir = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const teorikYuva = new Set(karistir(turler).slice(0, nT));

    // daha önce çıkan sorular geri plana: hiç görülmemiş olan önce, görülenlerden en eskisi önce
    const g = gorulen(d), zamanlar = Object.values(g).sort((a, b) => a - b);
    const tekrarCezasi = (q) => (g[q.id] ? 50 + 20 * (zamanlar.indexOf(g[q.id]) + 1) / zamanlar.length : 0);

    const secilen = [], konuSay = {}, kaynakSay = {};
    let zorlukSapma = 0;
    hedefler.forEach((h, i) => {
      const tur = teorikYuva.has(i) ? "teorik" : "uygulama";
      let en = null, enPuan = Infinity;
      for (const q of havuz) {
        if (secilen.includes(q) || q.t !== tur) continue;
        const fark = Math.abs(ZORLUK_SIRA[q.z] - h);
        const puan = fark * 100 + tekrarCezasi(q) + q.u.reduce((a, u) => a + (konuSay[u] || 0), 0) * 3 + (kaynakSay[q.k] || 0) * 1.5 + Math.random() * 2;
        if (puan < enPuan) { enPuan = puan; en = q; }
      }
      if (!en) return;
      if (Math.abs(ZORLUK_SIRA[en.z] - h) > 0) zorlukSapma++;
      secilen.push(en);
      en.u.forEach((u) => (konuSay[u] = (konuSay[u] || 0) + 1));
      kaynakSay[en.k] = (kaynakSay[en.k] || 0) + 1;
    });
    const tekrar = secilen.filter((q) => g[q.id]).length;
    if (tekrar) notlar.push(`Bu ayarlarla görmediğin uygun soru kalmadığı için ${tekrar} soru daha önce çıkmış sorulardan (en eskileri) seçildi.`);
    if (zorlukSapma && zorluk !== "Karisik") notlar.push(`Seçtiğin konularda yeterince "${zorluk}" soru olmadığı için ${zorlukSapma} soru yakın zorluktan seçildi.`);
    // sıralama: kolaydan zora, aynı zorlukta konu sırasına göre
    const konuSira = Object.fromEntries(d.dizin.havuz.konular.map((k, i) => [k.id, i]));
    secilen.sort((a, b) => ZORLUK_SIRA[a.z] - ZORLUK_SIRA[b.z] || konuSira[a.u[0]] - konuSira[b.u[0]]);
    return { sorular: secilen, notlar };
  }

  function vizeOlusturucu([slug, idler, hazirId], q) {
    document.title = `Vize Oluşturucu — ${AYARLAR.siteAdi}`;
    const dersler = VIZE_DERSLER();
    if (!dersler.length) return bulunamadi();
    const ayar = Depo.oku("mbdn.vize", {}) || {};
    const ilkDers = dersBul(slug || q.get("ders") || ayar.ders) || dersler[0];
    const d0 = dersler.includes(ilkDers) ? ilkDers : dersler[0];
    let istenenKonu = q.get("konu");

    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Vize Oluşturucu</h1>
        <p class="alt">Dersini, konularını ve zorluğu seç; çözümlü soru havuzundan sana özel bir vize hazırlansın.</p>
      </section>
      <section class="kap vize-izgara">
        <form class="panel" id="vize-formu">
          <h2>Vizeni ayarla</h2>
          <label class="alan"><span>Ders</span>
            <select id="vz-ders" class="secim">${dersler.map((d) => `<option value="${d.slug}" ${d === d0 ? "selected" : ""}>${kacis(d.ad)} · ${kacis(d.kod)}</option>`).join("")}</select>
          </label>
          <fieldset class="alan"><legend>Konular</legend>
            <div id="vz-konular" class="secim-listesi"></div>
            <div class="kucuk-baglar"><button type="button" class="bag-buton" data-vz-hepsi="1">Tümünü seç</button><button type="button" class="bag-buton" data-vz-hepsi="0">Hiçbiri</button></div>
          </fieldset>
          <fieldset class="alan"><legend>Zorluk</legend>
            <div class="secim-satir" role="radiogroup">
              ${[["Kolay", "Kolay"], ["Orta", "Orta"], ["Zor", "Zor"], ["Karisik", "Karışık"]].map(([v, ad]) =>
                `<label class="onay cip"><input type="radio" name="vz-zorluk" value="${v}" ${v === (ayar.zorluk || "Karisik") ? "checked" : ""}><span>${ad}</span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset class="alan"><legend>Teorik / uygulama ağırlığı</legend>
            <div class="vz-agirlik">
              <span>Uygulama</span>
              <input type="range" id="vz-teorik" min="0" max="100" step="10" value="${ayar.teorik ?? 30}" aria-describedby="vz-agirlik-metin">
              <span>Teorik</span>
            </div>
            <p class="vz-agirlik-metin" id="vz-agirlik-metin"></p>
          </fieldset>
          <div class="alan-satir">
            <label class="alan"><span>Soru sayısı</span>
              <select id="vz-adet" class="secim">${[3, 4, 5, 6, 7, 8].map((n) => `<option ${n === (ayar.adet || 5) ? "selected" : ""}>${n}</option>`).join("")}</select>
            </label>
            <label class="alan"><span>Süre</span>
              <select id="vz-sure" class="secim">${[45, 60, 75, 90, 120].map((n) => `<option value="${n}" ${n === (ayar.sure || 90) ? "selected" : ""}>${n} dk</option>`).join("")}</select>
            </label>
          </div>
          <p class="vz-havuz"><span id="vz-havuz"></span> <button type="button" class="bag-buton" id="vz-gecmis-sifirla" hidden>Çıkan soruları sıfırla</button></p>
          <button class="buton" type="submit">Vizemi oluştur</button>
          <p class="form-hata" id="vz-hata" role="alert"></p>
        </form>
        <div class="panel" id="vz-hazir"></div>
      </section>
      <section class="kap" id="vz-sonuc" hidden>
        <div class="izleyici-ust">
          <div>
            <h2 id="vz-baslik"></h2>
            <div class="etiketler" id="vz-ozet"></div>
            <ul class="vz-notlar" id="vz-notlar"></ul>
          </div>
          <div class="vz-araclar">
            <div class="vz-sayac" id="vz-sayac" hidden><span id="vz-kalan">--:--</span><button type="button" class="buton ikincil kucuk" id="vz-sayac-dugme">Başlat</button></div>
            <button type="button" class="buton ikincil kucuk" id="vz-yeniden" hidden>Yeniden karıştır</button>
            <a class="ikon-buton" id="vz-yeni-sekme" target="_blank" rel="noopener" title="Yeni sekmede aç (yazdırmak için)" aria-label="Yeni sekmede aç">↗</a>
          </div>
        </div>
      </section>
      <section class="defter-alan" id="vz-cerceve" hidden><iframe id="vz-izleyici" title="Vize"></iframe></section>`;

    const dersSec = $("#vz-ders");
    const ders = () => dersBul(dersSec.value);
    const secili = () => new Set($$("#vz-konular input:checked", app).map((i) => i.value));

    const havuzBilgisi = () => {
      const d = ders(), k = secili();
      const h = d.dizin.havuz.sorular.filter((x) => x.u.some((u) => k.has(u)));
      const say = (f) => h.filter(f).length;
      const g = gorulen(d), gorulmemis = say((x) => !g[x.id]);
      $("#vz-havuz").textContent = h.length
        ? `Seçili konularda ${h.length} soru: ${say((x) => x.z === "Kolay")} kolay, ${say((x) => x.z === "Orta")} orta, ${say((x) => x.z === "Zor")} zor · ${say((x) => x.t === "teorik")} teorik, ${say((x) => x.t === "uygulama")} uygulama. ` +
          (gorulmemis === h.length ? "Hiçbiri henüz karşına çıkmadı." : `${gorulmemis} tanesi henüz karşına çıkmadı.`)
        : "Seçili konu yok.";
      $("#vz-gecmis-sifirla").hidden = !Object.keys(g).length;
    };
    const agirlikMetni = () => {
      const v = +$("#vz-teorik").value, n = +$("#vz-adet").value, t = Math.round(n * v / 100);
      const ad = v === 0 ? "Tamamen uygulama" : v === 100 ? "Tamamen teorik" : v < 40 ? "Uygulama ağırlıklı" : v > 60 ? "Teorik ağırlıklı" : "Dengeli";
      $("#vz-agirlik-metin").textContent = `${ad}: ${n} sorunun yaklaşık ${t} tanesi teorik (tanım, teorem, ispat), ${n - t} tanesi uygulama (hesap, çözüm).`;
    };
    const konulariCiz = () => {
      const d = ders(), h = d.dizin.havuz;
      // ?konu=… (konu sayfasının sonundaki bağlantı) ilk çizimde yalnızca o konuyu seçer.
      const istenen = istenenKonu && d === d0 && h.konular.some((k) => k.id === istenenKonu) ? istenenKonu : null;
      istenenKonu = null;
      const onceki = istenen ? new Set([istenen])
        : ayar.ders === d.slug && Array.isArray(ayar.konular) ? new Set(ayar.konular) : null;
      $("#vz-konular").innerHTML = h.konular.map((k) => {
        const n = h.sorular.filter((x) => x.u.includes(k.id)).length;
        return `<label class="onay"><input type="checkbox" value="${kacis(k.id)}" ${!onceki || onceki.has(k.id) ? "checked" : ""}><span>${kacis(k.ad)} <small class="soluk">· ${n} soru</small></span></label>`;
      }).join("");
      havuzBilgisi();
      hazirCiz();
    };
    const hazirCiz = () => {
      const d = ders();
      const liste = d.dizin.vizeler;
      $("#vz-hazir").innerHTML = `
        <h2>Hazır vizeler</h2>
        ${liste.length ? `<p class="alt kucuk-metin">${kacis(d.ad)} için önceden hazırlanmış deneme sınavları.</p>` : ""}
        ${liste.length ? `<ul class="vz-hazir-liste">${liste.map((v) => `<li><a href="#/vize/${d.slug}/hazir/${encodeURIComponent(v.id)}">${kacis(v.ad || v.id)}</a></li>`).join("")}</ul>` : `<p class="soluk">${kacis(d.ad)} için hazır vize yok ama havuzda <b>${d.dizin.havuz.sorular.length} çözümlü soru</b> var. Konularını seç, vizeni kendin oluştur.</p>`}`;
    };

    dersSec.addEventListener("change", konulariCiz);
    $("#vz-gecmis-sifirla").addEventListener("click", () => {
      const t = Depo.oku("mbdn.gorulen", {}) || {};
      delete t[ders().kod];
      Depo.yaz("mbdn.gorulen", t);
      havuzBilgisi();
    });
    $("#vz-konular").addEventListener("change", havuzBilgisi);
    $("#vz-teorik").addEventListener("input", agirlikMetni);
    $("#vz-adet").addEventListener("change", agirlikMetni);
    $$("[data-vz-hepsi]", app).forEach((b) => b.addEventListener("click", () => {
      $$("#vz-konular input", app).forEach((i) => (i.checked = b.dataset.vzHepsi === "1"));
      havuzBilgisi();
    }));
    konulariCiz();
    agirlikMetni();

    let sonAyar = null;
    const olustur = () => {
      const d = ders();
      const s = {
        konular: secili(),
        zorluk: ($("input[name=vz-zorluk]:checked", app) || {}).value || "Karisik",
        teorik: +$("#vz-teorik").value / 100,
        adet: +$("#vz-adet").value,
      };
      if (!s.konular.size) { $("#vz-hata").textContent = "En az bir konu seç."; return; }
      const sonuc = vizeSec(d, s);
      if (!sonuc.sorular.length) { $("#vz-hata").textContent = sonuc.notlar[0]; return; }
      $("#vz-hata").textContent = "";
      Depo.yaz("mbdn.vize", { ders: d.slug, konular: [...s.konular], zorluk: s.zorluk, teorik: Math.round(s.teorik * 100), adet: s.adet, sure: +$("#vz-sure").value });
      sonAyar = s;
      vizeNotlari = sonuc.notlar;
      const baslik = `${d.ad} · Vize`;
      location.hash = `#/vize/${d.slug}/${sonuc.sorular.map((x) => x.id).join(",")}?baslik=${encodeURIComponent(baslik)}&sure=${$("#vz-sure").value}`;
    };
    let vizeNotlari = [];
    $("#vize-formu").addEventListener("submit", (e) => { e.preventDefault(); olustur(); });
    $("#vz-yeniden").addEventListener("click", () => { if (sonAyar) olustur(); });

    // ---- sayaç ----
    let sayacKalan = 0, sayacId = null;
    const sayacCiz = () => {
      const m = Math.floor(Math.max(0, sayacKalan) / 60), sn = Math.max(0, sayacKalan) % 60;
      $("#vz-kalan").textContent = sayacKalan <= 0 && sayacId === null && $("#vz-sayac-dugme").dataset.bitti ? "Süre doldu" : `${String(m).padStart(2, "0")}:${String(sn).padStart(2, "0")}`;
    };
    const sayacDur = () => { clearInterval(sayacId); sayacId = null; };
    $("#vz-sayac-dugme").addEventListener("click", () => {
      const b = $("#vz-sayac-dugme");
      if (sayacId !== null) { sayacDur(); b.textContent = "Devam"; return; }
      if (b.dataset.bitti) return;
      b.textContent = "Duraklat";
      sayacId = setInterval(() => {
        sayacKalan--;
        if (sayacKalan <= 0) { sayacDur(); b.dataset.bitti = "1"; b.textContent = "Bitti"; b.disabled = true; }
        sayacCiz();
      }, 1000);
    });

    const goster = (d, src, baslik, ozetHtml, sure) => {
      $("#vz-sonuc").hidden = false;
      $("#vz-cerceve").hidden = false;
      $("#vz-baslik").textContent = baslik;
      $("#vz-ozet").innerHTML = ozetHtml;
      $("#vz-notlar").innerHTML = vizeNotlari.map((n) => `<li>${kacis(n)}</li>`).join("");
      vizeNotlari = [];
      $("#vz-izleyici").src = src;
      $("#vz-yeni-sekme").href = src;
      $("#vz-izleyici").style.height = Math.max(520, window.innerHeight - 90) + "px";
      sayacDur();
      const b = $("#vz-sayac-dugme");
      delete b.dataset.bitti; b.disabled = false; b.textContent = "Başlat";
      $("#vz-sayac").hidden = !sure;
      sayacKalan = (sure || 0) * 60;
      sayacCiz();
      requestAnimationFrame(() => $("#vz-sonuc").scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    const ac = (s, ids, hid, sorgu) => {
      const d = dersBul(s);
      if (!d || !d.dizin || !d.dizin.havuz) return;
      if (dersSec.value !== d.slug) { dersSec.value = d.slug; konulariCiz(); }
      if (ids === "hazir") {
        const v = d.dizin.vizeler.find((x) => x.id === hid) || d.dizin.vizeler[0];
        if (!v) return;
        $("#vz-yeniden").hidden = true;
        goster(d, defterYolu(d, "vizeler", `#${encodeURIComponent(v.id)}`), `${d.ad} · ${v.ad || "Hazır vize"}`, `<span class="etiket">Hazır vize</span>`, 0);
        return;
      }
      const liste = decodeURIComponent(ids).split(",");
      const sorular = liste.map((i) => d.dizin.havuz.sorular.find((x) => x.id === i)).filter(Boolean);
      if (!sorular.length) return;
      const sure = +(sorgu.get("sure") || 90);
      const baslik = sorgu.get("baslik") || `${d.ad} · Vize`;
      const say = (f) => sorular.filter(f).length;
      const puan = sorular.reduce((a, x) => a + (x.p || 0), 0);
      const ozet = [
        `${sorular.length} soru`, `${puan} puan`, `${sure} dk`,
        `${say((x) => x.t === "teorik")} teorik · ${say((x) => x.t === "uygulama")} uygulama`,
        ...["Kolay", "Orta", "Zor"].filter((z) => say((x) => x.z === z)).map((z) => `<span class="etiket ${ZORLUK_SINIF[z]}">${say((x) => x.z === z)} ${z.toLocaleLowerCase("tr")}</span>`),
      ].map((x) => (x.startsWith("<") ? x : `<span class="etiket">${x}</span>`)).join("");
      gorulduYaz(d, sorular.map((x) => x.id));
      havuzBilgisi();
      $("#vz-yeniden").hidden = !sonAyar;
      goster(d, defterYolu(d, "vize", `?soru=${sorular.map((x) => x.id).join(",")}&baslik=${encodeURIComponent(baslik)}&sure=${sure}`), baslik, ozet, sure);
    };
    if (slug && idler) ac(slug, idler, hazirId, q);
    return {
      anahtar: "vize",
      guncelle: ([s, ids, hid], sorgu) => {
        if (s && ids) ac(s, ids, hid, sorgu);
        else {
          const istenen = dersBul(sorgu.get("ders"));
          if (istenen && dersler.includes(istenen) && dersSec.value !== istenen.slug) { dersSec.value = istenen.slug; konulariCiz(); }
          sayacDur(); $("#vz-sonuc").hidden = true; $("#vz-cerceve").hidden = true; window.scrollTo(0, 0); }
        return true;
      },
      yokEt: sayacDur,
    };
  }

  // ---- Hesap ----------------------------------------------------------------
  function hesapSayfasi() {
    document.title = `Hesap — ${AYARLAR.siteAdi}`;
    let mod = "giris", silOnay = false, bilgi = "", hata = "", bekliyor = false;
    const zamanMetni = (t) => {
      if (!t) return "henüz kaydedilmedi";
      const fark = Date.now() - t;
      if (fark < 60000) return "az önce";
      if (fark < 3600000) return `${Math.round(fark / 60000)} dakika önce`;
      return new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    };
    const alan = (id, ad, tur, oto, ek = "") =>
      `<label class="alan"><span>${ad}</span><input class="secim" id="${id}" type="${tur}" autocomplete="${oto}" required ${ek}></label>`;

    const ciz = () => {
      const h = Hesap.durum();
      let govde;
      if (!h.kurulu) {
        govde = `<div class="panel"><h2>Hesap sistemi kapatıldı</h2>
          <p class="alt">Kişisel veri sunucuda tutulmasın diye hesaplar kaldırıldı. İlerlemen, test sonuçların ve ayarların yalnızca bu tarayıcıda saklanır; bize gelmez.</p>
          <p class="alt">Başka bir cihaza geçmek için <a href="#/ayarlar">Ayarlar → Verilerim</a> bölümünden yedeği indir, diğer cihazda aynı yerden yükle.</p></div>`;
      } else if (!h.hazir) {
        govde = `<div class="panel"><p class="alt">Yükleniyor…</p></div>`;
      } else if ((h.sifreYenile || mod === "sifre") && h.kullanici) {
        govde = `<form class="panel hesap-formu" id="hesap-formu" data-islem="yeni">
          <h2>Yeni şifreni belirle</h2>
          ${alan("h-sifre", "Yeni şifre <small>(en az 8 karakter)</small>", "password", "new-password", 'minlength="8"')}
          ${alan("h-sifre2", "Yeni şifre (tekrar)", "password", "new-password", 'minlength="8"')}
          <button class="buton" type="submit" ${bekliyor ? "disabled" : ""}>Şifreyi kaydet</button>
          ${h.sifreYenile ? "" : `<button class="buton ikincil" type="button" data-mod="giris">Vazgeç</button>`}
          <p class="form-hata" role="alert">${kacis(hata)}</p><p class="form-bilgi" role="status">${kacis(bilgi)}</p></form>`;
      } else if (h.kullanici) {
        govde = `<div class="panel">
          <h2>Hesabım</h2>
          <p class="hesap-eposta">${kacis(h.kullanici.ad)}</p>
          ${h.kullanici.eskiEposta ? `
          <p class="hesap-aciklama">Artık e-posta tutmuyoruz. Bir kullanıcı adı seç; hesabındaki e-posta (${kacis(h.kullanici.eskiEposta)}) silinsin. Şifren ve ilerlemen aynı kalır.</p>
          <form class="hesap-takma" id="ad-formu">
            <label class="alan"><span>Kullanıcı adı <small>(3–20 karakter; a–z, rakam, _)</small></span>
              <input class="secim" id="h-yeni-ad" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="20" required></label>
            <button class="buton kucuk" type="submit" ${bekliyor ? "disabled" : ""}>E-postamı sil</button>
          </form>` : ""}
          <p class="form-hata" role="alert">${kacis(hata)}</p><p class="form-bilgi" role="status">${kacis(bilgi)}</p>
          <div class="hesap-bolum">
            <div class="hesap-durum ${h.hata ? "sorun" : h.sonSenkron ? "tamam" : ""}" role="status">
              ${h.esitleniyor ? "Kaydediliyor…"
                : h.hata ? `<span>Kaydedilemedi: ${kacis(h.hata)}</span><button class="buton ikincil kucuk" id="h-esitle" type="button">Tekrar dene</button>`
                : h.sonSenkron ? `Hesabına kaydedildi · ${zamanMetni(h.sonSenkron)}` : "Henüz kaydedilmedi"}
            </div>
            <p class="hesap-aciklama">İlerlemen, test skorların, kalem çizimlerin, hata defterin, tekrar kartların ve sınav takvimin otomatik olarak hesabına kaydedilir. Başka bir cihazda aynı hesapla girersen kaldığın yerden devam edersin.</p>
          </div>
          <div class="hesap-bolum">
            <button class="buton tehlike kucuk" id="h-cikis" type="button" ${bekliyor ? "disabled" : ""}>Çıkış yap</button>
            <button class="buton ikincil kucuk" type="button" data-mod="sifre" ${bekliyor ? "disabled" : ""}>Şifremi değiştir</button>
            <p class="hesap-aciklama">Çıkış yapınca ilerlemen hesabında kalır, bu tarayıcıdaki kopyası silinir.</p>
          </div>
          <div class="hesap-bolum">
            ${silOnay ? `<p class="hesap-aciklama"><b>Emin misin?</b> Hesabın ve sunucudaki bütün kayıtların kalıcı olarak silinir, geri alınamaz. Bu tarayıcıdaki ilerlemen kalır.</p>
            <div class="buton-satir"><button class="buton tehlike kucuk" id="h-sil" type="button" ${bekliyor ? "disabled" : ""}>Evet, kalıcı olarak sil</button>
            <button class="buton ikincil kucuk" id="h-sil-vazgec" type="button">Vazgeç</button></div>`
            : `<button class="buton ikincil kucuk" id="h-sil-sor" type="button" ${bekliyor ? "disabled" : ""}>Hesabımı sil</button>
            <p class="hesap-aciklama">Hangi verilerin tutulduğunu <a href="#/gizlilik">gizlilik sayfasında</a> görebilirsin.</p>`}
          </div></div>`;
      } else {
        const sekme = (m, ad) => `<button type="button" class="filtre" role="tab" data-mod="${m}" aria-selected="${mod === m}">${ad}</button>`;
        const baslik = { giris: "Giriş yap", kayit: "Hesap oluştur", unuttum: "Şifremi unuttum" }[mod];
        govde = `<form class="panel hesap-formu" id="hesap-formu" data-islem="${mod}">
          ${mod === "unuttum" ? "" : `<div class="secim-satir hesap-sekmeler" role="tablist">${sekme("giris", "Giriş yap")}${sekme("kayit", "Hesap oluştur")}</div>`}
          <h2>${baslik}</h2>
          ${mod === "unuttum" ? `<p class="alt kucuk-metin">Bu yalnızca eskiden e-postayla açılmış hesaplar için çalışır: adresini yaz, şifreni yenilemen için bir bağlantı gönderelim. Kullanıcı adıyla açılan hesaplarda e-posta tutulmadığından şifre sıfırlanamaz.</p>` : ""}
          ${mod === "unuttum" ? alan("h-ad", "E-posta", "email", "email")
            : alan("h-ad", mod === "kayit" ? "Kullanıcı adı <small>(3–20 karakter; a–z, rakam, _)</small>" : "Kullanıcı adı <small>(eski hesapsa e-posta)</small>", "text", "username", `autocapitalize="none" spellcheck="false"${mod === "kayit" ? ' minlength="3" maxlength="20"' : ""}`)}
          ${mod === "unuttum" ? "" : alan("h-sifre", mod === "kayit" ? "Şifre <small>(en az 8 karakter)</small>" : "Şifre", "password", mod === "kayit" ? "new-password" : "current-password", mod === "kayit" ? 'minlength="8"' : "")}
          <button class="buton" type="submit" ${bekliyor ? "disabled" : ""}>${bekliyor ? "Bekle…" : { giris: "Giriş yap", kayit: "Hesap oluştur", unuttum: "Bağlantı gönder" }[mod]}</button>
          ${mod === "kayit" ? `<p class="hesap-aciklama">E-posta istemiyoruz; gerçek adını yazman da gerekmez. <b>Şifreni unutursan hesabın kurtarılamaz</b>, bir yere not et. Hesabında kullanıcı adın ve sitedeki kayıtların tutulur; diğer kullanıcılar bunları göremez. Ayrıntılar: <a href="#/gizlilik">gizlilik ve aydınlatma metni</a>.</p>` : ""}
          <p class="form-hata" role="alert">${kacis(hata || h.hata)}</p><p class="form-bilgi" role="status">${kacis(bilgi)}</p>
          <div class="kucuk-baglar">${mod === "giris" ? `<button type="button" class="bag-buton" data-mod="unuttum">Şifremi unuttum</button>` : mod === "unuttum" ? `<button type="button" class="bag-buton" data-mod="giris">← Girişe dön</button>` : ""}</div>
        </form>`;
      }
      const yazilanAd = $("#h-ad") && $("#h-ad").value, yeniAd = $("#h-yeni-ad") && $("#h-yeni-ad").value;
      app.innerHTML = `
        <section class="kap sayfa-ust">
          <h1>Hesap</h1>
          <p class="alt">Hesap açmak isteğe bağlı: giriş yapmadan da her şeyi kullanabilirsin. Hesap, ilerlemeni kaybetmemen ve başka cihazlarda devam etmen için.</p>
        </section>
        <section class="kap hesap-izgara">${govde}</section>`;
      if (yazilanAd && $("#h-ad")) $("#h-ad").value = yazilanAd;
      if (yeniAd && $("#h-yeni-ad")) $("#h-yeni-ad").value = yeniAd;
    };

    const isle = async (fn) => {
      bekliyor = true; hata = ""; bilgi = ""; ciz();
      const r = await fn();
      bekliyor = false;
      if (r && r.mesaj && !r.ok) hata = r.mesaj;
      ciz();
      return r;
    };
    app.addEventListener("click", tikla);
    app.addEventListener("submit", gonder);
    function tikla(e) {
      const m = e.target.closest("[data-mod]");
      if (m) { mod = m.dataset.mod; hata = ""; bilgi = ""; ciz(); return; }
      if (e.target.closest("#h-esitle")) isle(() => Hesap.simdiEsitle()).then((r) => { if (r && r.ok) { bilgi = ""; ciz(); } });
      if (e.target.closest("#h-sil-sor")) { silOnay = true; ciz(); return; }
      if (e.target.closest("#h-sil-vazgec")) { silOnay = false; ciz(); return; }
      if (e.target.closest("#h-sil")) isle(() => Hesap.hesabiSil()).then((r) => { silOnay = false; if (r && r.ok) { mod = "giris"; bilgi = "Hesabın ve sunucudaki kayıtların silindi. Bu tarayıcıdaki ilerlemen duruyor."; } ciz(); });
      if (e.target.closest("#h-cikis")) isle(() => Hesap.cikis()).then((r) => { if (r && r.ok) { mod = "giris"; bilgi = "Çıkış yaptın."; ciz(); } });
    }
    async function gonder(e) {
      if (e.target.closest("#ad-formu")) {
        e.preventDefault();
        const yeniAd = $("#h-yeni-ad").value;
        const r = await isle(() => Hesap.kullaniciAdinaGec(yeniAd));
        if (r.ok) { bilgi = "E-postan silindi. Bundan sonra kullanıcı adınla giriş yap."; ciz(); }
        return;
      }
      const f = e.target.closest("#hesap-formu");
      if (!f) return;
      e.preventDefault();
      const islem = f.dataset.islem;
      const ad = (($("#h-ad") || {}).value || "").trim(), sifre = ($("#h-sifre") || {}).value;
      if (islem === "yeni") {
        if (sifre !== $("#h-sifre2").value) { hata = "İki şifre aynı değil."; ciz(); return; }
        const r = await isle(() => Hesap.yeniSifre(sifre));
        if (r.ok) { mod = "giris"; bilgi = "Şifren değiştirildi."; ciz(); }
      } else if (islem === "giris") {
        await isle(() => Hesap.giris(ad, sifre));
      } else if (islem === "kayit") {
        const r = await isle(() => Hesap.kayit(ad, sifre));
        if (r.ok) { mod = "giris"; ciz(); }
      } else if (islem === "unuttum") {
        const r = await isle(() => Hesap.sifreSifirla(ad));
        if (r.ok) { bilgi = "Bu adrese kayıtlı bir hesap varsa şifre yenileme bağlantısı gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et."; ciz(); }
      }
    }
    const birak = Hesap.dinle(() => { if (!bekliyor) ciz(); });
    ciz();
    return {
      anahtar: "hesap",
      guncelle: () => true,
      yokEt: () => { birak(); app.removeEventListener("click", tikla); app.removeEventListener("submit", gonder); },
    };
  }

  // ---------------- hata defteri ----------------
  // Kayıtları defterler yazar (defter-ek.js): mbdn.hatalar = { ders: { "<sayfa>:<sıra>": { s, i, q, n, z, el } } }
  function hataListesi() {
    const tum = Depo.oku("mbdn.hatalar", {}) || {};
    return HAZIR.map((d) => {
      const sayfalar = new Map();
      for (const [k, x] of Object.entries(tum[d.kod] || {})) {
        const b = d.dizin.testler.some((t) => t.id === x.s) ? "testler" : d.dizin.vizeler.some((t) => t.id === x.s) ? "vizeler" : "";
        if (!b) continue; // sayfa gizlenmiş ya da kaldırılmış
        if (!sayfalar.has(x.s)) sayfalar.set(x.s, { t: d.dizin[b].find((t) => t.id === x.s), b, sorular: [] });
        sayfalar.get(x.s).sorular.push({ k, ...x });
      }
      const liste = [...sayfalar.values()];
      liste.forEach((s) => s.sorular.sort((a, b) => a.i - b.i));
      liste.sort((a, b) => Math.max(...b.sorular.map((x) => x.z)) - Math.max(...a.sorular.map((x) => x.z)));
      return { d, sayfalar: liste, adet: liste.reduce((n, s) => n + s.sorular.length, 0) };
    }).filter((x) => x.adet);
  }
  function hataDefteri() {
    document.title = `Hata defteri — ${AYARLAR.siteAdi}`;
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <nav class="kirinti" aria-label="Konum"><a href="#/pratik">Pratik</a><span>›</span><span>Hata defteri</span></nav>
        <h1>Hata defteri</h1>
        <p class="alt">Testlerde yanlış yaptığın sorular buraya kendiliğinden düşer; açık uçlu soruları sorunun altındaki
          “Hata defterime ekle” düğmesiyle eklersin. Bir soruyu doğru çözünce defterden çıkar.</p>
      </section>
      <section class="kap" id="hata-liste"></section>
      <section class="kap" id="izleyici-alan" hidden>
        <div class="izleyici-ust">
          <div><h2 id="izleyici-baslik"></h2></div>
          <a class="ikon-buton" id="izleyici-yeni" target="_blank" rel="noopener" title="Yeni sekmede aç" aria-label="Yeni sekmede aç">↗</a>
        </div>
      </section>
      <section class="defter-alan" id="izleyici-cerceve" hidden><iframe id="izleyici" title="Hata defteri"></iframe></section>`;
    const ciz = () => {
      const dersler = hataListesi();
      $("#hata-liste").innerHTML = dersler.length ? `<div class="bh-liste">${dersler.map(({ d, sayfalar, adet }) => {
        const grup = (b) => sayfalar.filter((s) => s.b === b);
        const dugme = (b, ad) => grup(b).length ? `<button class="buton kucuk" type="button" data-coz="${d.slug}" data-b="${b}">${ad} (${grup(b).reduce((n, s) => n + s.sorular.length, 0)})</button>` : "";
        return `
        <article class="panel bh-ders">
          <div class="bh-ders-ust"><span class="kod-cip">${kacis(d.kod)}</span><h2>${kacis(d.ad)}</h2><span class="soluk kucuk-metin">${adet} soru</span></div>
          <div class="buton-satir hata-dugmeler">${dugme("testler", "Test hatalarını tekrar çöz")}${dugme("vizeler", "Vize hatalarını tekrar çöz")}</div>
          ${quizKurucu(d, grup("testler"))}
          ${sayfalar.map((s) => `
            <div class="hata-test">
              <a class="hata-test-ad" href="${dersYolu(d, s.b, s.t.id)}">${kacis(s.t.ad)}</a>
              <div class="etiketler">${s.sorular.map((x) => `<span class="etiket hata-cip">Soru ${kacis(x.q)}${x.n > 1 ? ` · ${x.n}×` : ""}${x.el ? " · elle" : ""}<button type="button" class="hata-sil" data-ders="${kacis(d.kod)}" data-k="${kacis(x.k)}" title="Defterden çıkar" aria-label="Soru ${kacis(x.q)} defterden çıkar">×</button></span>`).join("")}</div>
            </div>`).join("")}
        </article>`;
      }).join("")}</div>` : `
        <div class="bos-kutu"><div class="bos-simge" aria-hidden="true">✓</div><h2>Hata defterin boş</h2>
          <p>Testlerde yanlış yaptığın sorular kendiliğinden buraya gelir; sonra yalnızca onlardan tekrar yapabilirsin.</p><a class="buton" href="#/pratik">Günün testini çöz</a></div>`;
    };
    // Tekrar quiz'i: test hatalarından (isteğe bağlı tek konudan) karışık birkaç soru.
    // Öncelik: daha çok yanlış yapılan, sonra daha uzun süredir bakılmayan soru.
    const konuAdi = (d, u) => (u && (d.dizin.notlar.find((n) => n.id === u) || {}).ad) || "Diğer testler";
    function quizKurucu(d, testSayfalari) {
      const toplam = testSayfalari.reduce((n, s) => n + s.sorular.length, 0);
      if (toplam < 2) return "";
      const konular = new Map();
      for (const s of testSayfalari) konular.set(s.t.u || "", (konular.get(s.t.u || "") || 0) + s.sorular.length);
      const adetler = [5, 10, 15].filter((n, i) => i === 0 || n <= toplam + 4);
      return `
          <form class="hata-quiz" data-quiz="${d.slug}">
            <span class="hata-quiz-ad">Tekrar quiz'i</span>
            ${konular.size > 1 ? `<select class="secim kucuk" name="konu" aria-label="Konu">
              <option value="*">Bütün konular (${toplam})</option>
              ${[...konular].map(([u, n]) => `<option value="${kacis(u)}">${kacis(konuAdi(d, u))} (${n})</option>`).join("")}
            </select>` : ""}
            <select class="secim kucuk" name="adet" aria-label="Soru sayısı">${adetler.map((n) => `<option value="${n}" ${n === 10 ? "selected" : ""}>${n} soru</option>`).join("")}</select>
            <button class="buton kucuk ikincil" type="submit">Oluştur</button>
          </form>`;
    }
    const quizOlustur = (d, konu, adet) => {
      const g = hataListesi().find((x) => x.d === d);
      if (!g) return;
      const sorular = g.sayfalar.filter((s) => s.b === "testler" && (konu === "*" || (s.t.u || "") === konu))
        .flatMap((s) => s.sorular)
        .sort((a, b) => (b.n || 1) - (a.n || 1) || a.z - b.z)
        .slice(0, adet);
      if (!sorular.length) return;
      const ids = [...new Set(sorular.map((x) => x.s))];
      const etiket = "Tekrar quiz'i";
      ac(d, "testler", `?sec=${ids.join(",")}&hata=1&hq=${sorular.map((x) => x.k).join(",")}&etiket=${encodeURIComponent(etiket)}`,
        `${etiket} · ${d.ad} · ${sorular.length} soru${konu !== "*" ? " · " + konuAdi(d, konu) : ""}`);
    };
    const izle = (d, b) => {
      const g = hataListesi().find((x) => x.d === d);
      const ids = g ? g.sayfalar.filter((s) => s.b === b).map((s) => s.t.id) : [];
      if (!ids.length) return;
      const etiket = "Hata defteri";
      ac(d, b, `?sec=${ids.join(",")}&hata=1&etiket=${encodeURIComponent(etiket)}`, `${etiket} · ${d.ad} · ${b === "testler" ? "testler" : "vizeler"}`);
    };
    const ac = (d, b, sorgu, baslik) => {
      const src = defterYolu(d, b, sorgu);
      $("#izleyici-alan").hidden = false;
      $("#izleyici-cerceve").hidden = false;
      $("#izleyici-baslik").textContent = baslik;
      $("#izleyici").src = src;
      $("#izleyici-yeni").href = src;
      $("#izleyici").style.height = Math.max(520, window.innerHeight - 90) + "px";
      requestAnimationFrame(() => $("#izleyici-alan").scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    const tikla = (e) => {
      const c = e.target.closest("[data-coz]");
      if (c) return izle(dersBul(c.dataset.coz), c.dataset.b);
      const s = e.target.closest(".hata-sil");
      if (s) {
        const tum = Depo.oku("mbdn.hatalar", {}) || {};
        if (tum[s.dataset.ders]) { delete tum[s.dataset.ders][s.dataset.k]; if (!Object.keys(tum[s.dataset.ders]).length) delete tum[s.dataset.ders]; }
        Depo.yaz("mbdn.hatalar", tum);
        ciz();
      }
    };
    const depoDinle = (e) => { if (!e.key || e.key === "mbdn.hatalar") ciz(); };
    const quizGonder = (e) => {
      const f = e.target.closest("[data-quiz]");
      if (!f) return;
      e.preventDefault();
      quizOlustur(dersBul(f.dataset.quiz), f.elements.konu ? f.elements.konu.value : "*", +f.elements.adet.value);
    };
    app.addEventListener("click", tikla);
    app.addEventListener("submit", quizGonder);
    window.addEventListener("storage", depoDinle);
    window.addEventListener("mbdn:senkron", ciz);
    ciz();
    return { yokEt: () => { app.removeEventListener("click", tikla); app.removeEventListener("submit", quizGonder); window.removeEventListener("storage", depoDinle); window.removeEventListener("mbdn:senkron", ciz); } };
  }

  // ---------------- tekrar kartları (formül ve teoremler, aralıklı tekrar) ----------------
  // Kartlar js/kartlar.js'te (KARTLAR). mbdn.kartlar = { "<kart id>": { k: kutu 1–5, t: sonraki tekrar (ms), s: son tekrar (ms) } }
  // (Eski terim kartlarının kayıtları anahtarları eşleşmediği için yok sayılır.)
  const KART_GUN = [0, 1, 3, 7, 16, 35]; // kutu → kaç gün sonra
  const KART_YENI = 10; // bir oturumdaki en fazla yeni kart
  const kartDurumu = () => Depo.oku("mbdn.kartlar", {}) || {};
  function kartOzeti(grup, tur) {
    const durum = kartDurumu(), simdi = Date.now();
    const terimler = KARTLAR.filter((t) => (!grup || t.d === grup) && (!tur || t.tur === tur));
    const bekleyen = terimler.filter((t) => durum[t.id] && durum[t.id].t <= simdi);
    const yeni = terimler.filter((t) => !durum[t.id]);
    const ogrenilen = terimler.filter((t) => durum[t.id] && durum[t.id].k >= 4);
    return { terimler, bekleyen, yeni, ogrenilen };
  }

  // KaTeX yalnızca kartlar sayfasında, ilk açılışta yüklenir (defterler kendi kopyasını kullanır).
  const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  let katexSozu = null;
  const katexYukle = () => katexSozu || (katexSozu = new Promise((tamam, hata) => {
    if (window.katex) return tamam(window.katex);
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = KATEX + "katex.min.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = KATEX + "katex.min.js";
    js.onload = () => tamam(window.katex);
    js.onerror = () => { katexSozu = null; hata(new Error("KaTeX yüklenemedi")); };
    document.head.appendChild(js);
  }));
  const KATEX_MAKRO = {
    "\\vv": "\\overrightarrow{#1}", "\\ip": "\\langle #1,#2\\rangle", "\\nm": "\\lVert #1\\rVert",
    "\\R": "\\mathbb{R}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}",
  };
  // "metin $x$ metin $$blok$$" → HTML. KaTeX henüz yoksa formül kaynağı düz yazı olarak görünür.
  function formulHtml(metin) {
    return String(metin).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p) => {
      const blok = p.startsWith("$$") && p.length > 4, satir = !blok && p.startsWith("$") && p.length > 2;
      if (!blok && !satir) return kacis(p);
      const tex = blok ? p.slice(2, -2) : p.slice(1, -1);
      if (!window.katex) return `<code class="tex">${kacis(tex)}</code>`;
      return window.katex.renderToString(tex, { displayMode: blok, throwOnError: false, macros: { ...KATEX_MAKRO } });
    }).join("");
  }

  function kartlarSayfasi(_, q) {
    document.title = `Tekrar kartları — ${AYARLAR.siteAdi}`;
    let grup = "", tur = "", sira = [], cevap = false, sayac = { bildi: 0, toplam: 0, gorulen: new Set() }, bitti = false;
    try { const a = JSON.parse(localStorage.getItem("mbdn.kartayar")) || {}; grup = a.g || ""; tur = a.t || ""; } catch (e) {}
    const ayarYaz = () => { try { localStorage.setItem("mbdn.kartayar", JSON.stringify({ g: grup, t: tur })); } catch (e) {} };
    const gruplar = [["", "Tümü"], ...HAZIR.filter((d) => KARTLAR.some((t) => t.d === d.kod)).map((d) => [d.kod, d.ad])];
    if (!gruplar.some((g) => g[0] === grup)) grup = "";
    if (!["", "Formül", "Teorem"].includes(tur)) tur = "";
    const grupAdi = (kod) => (gruplar.find((g) => g[0] === kod) || [, ""])[1];
    const konuAdi = (t) => {
      const d = HAZIR.find((x) => x.kod === t.d), n = d && d.dizin.notlar.find((x) => x.id === t.konu);
      return n ? n.ad : "";
    };
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <nav class="kirinti" aria-label="Konum"><a href="#/pratik">Pratik</a><span>›</span><span>Tekrar kartları</span></nav>
        <h1>Tekrar kartları</h1>
        <p class="alt">Derslerdeki önemli formül ve teoremler. Önce cevabı aklından söyle, sonra kartı çevir.
          Bildiğin kart giderek daha seyrek, bilemediğin daha sık karşına çıkar; her gün birkaç dakika yeter.</p>
      </section>
      <section class="kap kart-alan">
        <div class="kart-ust">
          <div class="secim-satir" role="group" aria-label="Ders">${gruplar.map(([g, ad]) => `<button type="button" class="filtre" data-grup="${g}">${kacis(ad)}</button>`).join("")}</div>
          <div class="secim-satir" role="group" aria-label="Tür">
            <button type="button" class="filtre" data-tur="">Hepsi</button>
            <button type="button" class="filtre" data-tur="Formül">Formüller</button>
            <button type="button" class="filtre" data-tur="Teorem">Teoremler</button>
          </div>
        </div>
        <div id="kart-govde"></div>
      </section>`;

    const oturumKur = () => {
      const o = kartOzeti(grup, tur), durum = kartDurumu();
      const bekleyen = o.bekleyen.sort((a, b) => durum[a.id].t - durum[b.id].t);
      sira = [...bekleyen, ...o.yeni.slice(0, KART_YENI)];
      cevap = false;
      sayac = { bildi: 0, toplam: 0, gorulen: new Set() };
    };
    const ciz = () => {
      if (bitti) return;
      $$(".kart-ust [data-grup]", app).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.grup === grup)));
      $$(".kart-ust [data-tur]", app).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tur === tur)));
      const o = kartOzeti(grup, tur);
      const ozet = `<div class="kart-ozet"><span><b>${o.bekleyen.length}</b> tekrar</span><span><b>${o.yeni.length}</b> yeni</span><span><b>${o.ogrenilen.length}</b>/${o.terimler.length} öğrenildi</span></div>`;
      const t = sira[0];
      if (!t) {
        $("#kart-govde").innerHTML = `${ozet}
          <div class="panel kart-bitti">
            <h2>${sayac.toplam ? "Bugünlük bu kadar!" : "Şu an tekrar edilecek kart yok"}</h2>
            <p class="alt">${sayac.toplam ? `${sayac.toplam} kart çalıştın, ${sayac.bildi} tanesini ilk seferde bildin. ` : ""}${o.yeni.length ? "İstersen yeni kartlarla devam edebilirsin." : "Bütün kartları gördün; sıradaki tekrarlar zamanı gelince burada olacak."}</p>
            ${o.yeni.length ? `<button class="buton" type="button" id="kart-devam">${Math.min(KART_YENI, o.yeni.length)} yeni kart</button>` : ""}
          </div>`;
        return;
      }
      const yeni = !kartDurumu()[t.id], konu = konuAdi(t);
      $("#kart-govde").innerHTML = `${ozet}
        <div class="panel kart" aria-live="polite">
          <div class="kart-bas"><span class="etiket">${kacis(grupAdi(t.d))}</span><span class="etiket kart-tur">${kacis(t.tur)}</span>${yeni ? `<span class="yeni-rozet">yeni</span>` : ""}<span class="soluk kucuk-metin">${sira.length} kart kaldı</span></div>
          ${konu ? `<p class="kart-konu">${kacis(konu)}</p>` : ""}
          <p class="kart-on">${formulHtml(t.on)}</p>
          ${cevap ? `<div class="kart-arka"><div class="kart-cevap">${formulHtml(t.arka)}</div>${t.not ? `<p class="alt kart-not">${formulHtml(t.not)}</p>` : ""}${konu ? `<a class="kart-konu-git" href="${dersYolu(HAZIR.find((x) => x.kod === t.d), "notlar", t.konu)}">Konuya git →</a>` : ""}</div>
            <div class="kart-dugmeler">
              <button class="buton kart-b0" type="button" data-not="0">Bilemedim <kbd>1</kbd></button>
              <button class="buton ikincil kart-b1" type="button" data-not="1">Zorlandım <kbd>2</kbd></button>
              <button class="buton kart-b2" type="button" data-not="2">Bildim <kbd>3</kbd></button>
            </div>`
          : `<button class="buton kart-goster" type="button" id="kart-goster">Cevabı göster <kbd>boşluk</kbd></button>`}
        </div>`;
    };
    const notVer = (n) => {
      const t = sira.shift();
      if (!t) return;
      const durum = kartDurumu(), simdi = Date.now(), eski = durum[t.id] || { k: 0 };
      let k = eski.k, sonra;
      if (n === 0) { k = 1; sonra = simdi + 10 * 60000; sira.push(t); }           // bu oturumda tekrar gelir
      else if (n === 1) { k = Math.max(1, k); sonra = simdi + Math.max(1, Math.round(KART_GUN[k] / 2)) * 864e5; }
      else { k = Math.min(5, k + 1); sonra = simdi + KART_GUN[k] * 864e5; }
      // Oturum özeti: her kart bir kez sayılır; "ilk seferde bildin" yalnızca ilk cevaba bakar.
      if (!sayac.gorulen.has(t.id)) { sayac.gorulen.add(t.id); sayac.toplam++; if (n === 2) sayac.bildi++; }
      durum[t.id] = { k, t: sonra, s: simdi };
      Depo.yaz("mbdn.kartlar", durum);
      cevap = false;
      ciz();
    };
    const tikla = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.grup !== undefined) { grup = b.dataset.grup; ayarYaz(); oturumKur(); ciz(); }
      else if (b.dataset.tur !== undefined) { tur = b.dataset.tur; ayarYaz(); oturumKur(); ciz(); }
      else if (b.id === "kart-goster") { cevap = true; ciz(); }
      else if (b.dataset.not) notVer(+b.dataset.not);
      else if (b.id === "kart-devam") { oturumKur(); ciz(); }
    };
    const tus = (e) => {
      if ((e.target.closest && e.target.closest("input, select, textarea")) || e.metaKey || e.ctrlKey || e.altKey || !sira.length) return;
      if (!cevap && (e.key === " " || e.key === "Enter")) { e.preventDefault(); cevap = true; ciz(); }
      else if (cevap && ["1", "2", "3"].includes(e.key)) { e.preventDefault(); notVer(+e.key - 1); }
    };
    app.addEventListener("click", tikla);
    document.addEventListener("keydown", tus);
    oturumKur();
    // Aramadan gelindiyse (?kart=<id>) o kart en başta ve cevabı açık gösterilir.
    const istenen = q && KARTLAR.find((t) => t.id === q.get("kart"));
    if (istenen) {
      if (grup && istenen.d !== grup) { grup = ""; }
      if (tur && istenen.tur !== tur) { tur = ""; }
      oturumKur();
      sira = [istenen, ...sira.filter((t) => t !== istenen)];
      cevap = true;
    }
    ciz();
    // KaTeX gelince kartı formüllerle yeniden çiz (bağlantı yoksa kaynak metin görünür kalır).
    katexYukle().then(ciz, () => {});
    return { yokEt: () => { bitti = true; app.removeEventListener("click", tikla); document.removeEventListener("keydown", tus); } };
  }

  // ---------------- ispatı tamamla ----------------
  // İspatlar js/ispat-tamamla.js'te (ISPAT_TAMAMLA). Kayıt: mbdn.ispat = { "<ispat id>": { k: Kolay en iyi %, z: Zor en iyi %, t: son bitiş (ms) } }
  // Mod (Kolay: yalnızca seçmeli boşluklar · Zor: + "kendin yaz" adımları) mbdn.ispatmod'da durur, eşitlenmez.
  const ispatKaydi = () => Depo.oku("mbdn.ispat", {}) || {};
  const ispatModu = () => (Depo.oku("mbdn.ispatmod", "k") === "z" ? "z" : "k");
  const ispatYolu = (p) => `#/ispat/${p.d}/${encodeURIComponent(p.kisa)}`;
  // Metin: $…$ formül, **kalın**, *italik*.
  const ispatMetni = (metin) => String(metin).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((p) => {
    if ((p.startsWith("$$") && p.length > 4) || (p.startsWith("$") && p.length > 2)) return formulHtml(p);
    return kacis(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
  }).join("");
  // Bir adımı metin / seçmeli boşluk / yazma boşluğu parçalarına ayırır.
  const ispatParcala = (adim) => adim.split(/(\[\[[\s\S]+?\]\]|<<[\s\S]+?>>)/).filter((x) => x !== "").map((p) => {
    if (p.startsWith("[[")) {
      return { tur: "sec", secenekler: p.slice(2, -2).split(" // ").map((x) => { const [m, ac = ""] = x.split(" ?? "); return { m: m.trim(), ac: ac.trim() }; }) };
    }
    if (p.startsWith("<<")) { const [soru, cevap = ""] = p.slice(2, -2).split(" :: "); return { tur: "yaz", soru: soru.trim(), cevap: cevap.trim() }; }
    return { tur: "metin", m: p };
  });
  const ispatBoslukSayisi = (p, mod) => p.adimlar.reduce((n, a) => n + ispatParcala(a).filter((x) => x.tur === "sec" || (mod === "z" && x.tur === "yaz")).length, 0);
  const karistir = (dizi) => { const a = [...dizi]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ispatDersleri = () => HAZIR.filter((d) => ISPAT_TAMAMLA.some((p) => p.d === d.kod));
  const ispatKonuAdi = (p) => {
    const d = dersKod(p.d), n = d && d.dizin && d.dizin.notlar.find((x) => x.id === p.konu);
    return n ? n.ad : "";
  };

  function ispatTamamla([kod, kisa], q) {
    if (kod && kisa) {
      const p = ISPAT_TAMAMLA.find((x) => x.d === kod && x.kisa === decodeURIComponent(kisa));
      if (p) return ispatCoz(p);
    }
    return ispatListesi(q);
  }

  function ispatListesi(q) {
    document.title = `İspatı tamamla — ${AYARLAR.siteAdi}`;
    const dersler = ispatDersleri();
    let ders = (q && q.get("ders")) || "";
    if (!dersler.some((d) => d.kod === ders)) ders = dersler.length ? dersler[0].kod : "";
    let mod = ispatModu(), bitti = false;
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>İspatı tamamla</h1>
        <p class="alt">Sınav usulü yazılmış ispatlarda bazı adımlar boş. Her boşluk için doğru ifadeyi seç.
          Zor modda bazı adımları da kendin yazıp örnek çözümle karşılaştırırsın. Yalnızca ispat ağırlıklı derslerde var.</p>
        <div class="ispat-arac">
          <div class="secim-satir" role="group" aria-label="Ders"><span class="ispat-arac-ad">Ders</span>${dersler.map((d) => `<button type="button" class="filtre" data-ders="${d.kod}">${kacis(d.ad)}</button>`).join("")}</div>
          <div class="secim-satir" role="group" aria-label="Zorluk"><span class="ispat-arac-ad">Mod</span>
            <button type="button" class="filtre" data-mod="k" title="Yalnızca seçmeli boşluklar">Kolay</button>
            <button type="button" class="filtre" data-mod="z" title="Seçmeli boşluklar + kendin yazacağın adımlar">Zor</button>
          </div>
        </div>
        <div id="ispat-ozet"></div>
      </section>
      <section class="kap" id="ispat-liste"></section>`;
    const ciz = () => {
      if (bitti) return;
      $$(".ispat-arac [data-ders]", app).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ders === ders)));
      $$(".ispat-arac [data-mod]", app).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mod === mod)));
      const liste = ISPAT_TAMAMLA.filter((p) => p.d === ders), kayit = ispatKaydi();
      const skor = (p) => (kayit[p.id] || {})[mod];
      const biten = liste.filter((p) => skor(p) != null).length;
      const sirada = liste.find((p) => skor(p) == null) || [...liste].sort((a, b) => skor(a) - skor(b))[0];
      $("#ispat-ozet").innerHTML = liste.length ? `
        <p class="sayac">${liste.length} ispat · ${mod === "z" ? "Zor" : "Kolay"} modda ${biten} tanesini bitirdin</p>
        ${sirada ? `<a class="buton" href="${ispatYolu(sirada)}">${biten ? "Sıradaki ispat" : "İlk ispattan başla"} →</a>` : ""}` : "";
      $("#ispat-liste").innerHTML = liste.length ? `
        <div class="ispat-izgara">${liste.map((p) => {
          const s = skor(p);
          return `<a class="ispat-kart" href="${ispatYolu(p)}">
            <span class="ispat-kart-konu">${kacis(ispatKonuAdi(p))}</span>
            <div class="ispat-kart-ust"><b>${kacis(p.ad)}</b><span class="ispat-yildiz" title="Sınav önemi">${"★".repeat(p.yildiz)}</span></div>
            <p class="ispat-kart-ifade">${ispatMetni(p.ifade)}</p>
            <div class="ispat-kart-alt"><span class="etiket">${ispatBoslukSayisi(p, mod)} boşluk</span>
              ${s == null ? `<span class="soluk kucuk-metin">çözülmedi</span>` : `<span class="ispat-skor ${s === 100 ? "tam" : ""}">${s === 100 ? "✓ " : ""}%${s}</span>`}</div>
          </a>`;
        }).join("")}</div>` : `<p class="sonuc-yok">Bu ders için henüz ispat yok.</p>`;
    };
    const tikla = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.ders) { ders = b.dataset.ders; history.replaceState(null, "", "#/ispat?ders=" + ders); ciz(); }
      else if (b.dataset.mod) { mod = b.dataset.mod; Depo.yaz("mbdn.ispatmod", mod); ciz(); }
    };
    app.addEventListener("click", tikla);
    ciz();
    katexYukle().then(ciz, () => {});
    return { yokEt: () => { bitti = true; app.removeEventListener("click", tikla); } };
  }

  function ispatCoz(p) {
    const d = dersKod(p.d);
    document.title = `${p.ad} — İspatı tamamla — ${AYARLAR.siteAdi}`;
    const kardes = ISPAT_TAMAMLA.filter((x) => x.d === p.d), sira = kardes.indexOf(p);
    const onceki = kardes[sira - 1], sonraki = kardes[sira + 1];
    const konuAdi = ispatKonuAdi(p);
    let mod = ispatModu(), bitti = false, bos = [], aktif = -1, gosterildi = false, kaydedildi = null;
    // Boşlukların durumu; mod değişince ya da "Baştan başla"da sıfırlanır.
    const kur = () => {
      bos = []; aktif = -1; gosterildi = false; kaydedildi = null;
      p.adimlar.forEach((a, ai) => ispatParcala(a).forEach((x) => {
        if (x.tur === "sec") bos.push({ tur: "sec", ai, x, sira: karistir(x.secenekler.map((_, j) => j)), denenen: [], dogru: false });
        else if (x.tur === "yaz" && mod === "z") bos.push({ tur: "yaz", ai, x, metin: "", acik: false, oz: null });
      }));
      aktif = bos.findIndex((b) => b.tur === "sec");
    };
    const cozuldu = (b) => (b.tur === "sec" ? b.dogru : b.oz != null);
    const ilkte = (b) => (b.tur === "sec" ? b.dogru && !b.denenen.length : b.oz === "dogru");
    app.innerHTML = `
      <section class="kap sayfa-ust sikisik">
        <nav class="kirinti" aria-label="Konum"><a href="#/ispat?ders=${p.d}">İspatı tamamla</a><span>›</span><span>${kacis(d ? d.ad : p.d)}</span><span>›</span><span>${sira + 1} / ${kardes.length}</span></nav>
        <h1 class="ispat-baslik">${kacis(p.ad)} <span class="ispat-yildiz" title="Sınav önemi">${"★".repeat(p.yildiz)}</span></h1>
        <div class="ispat-arac">
          <div class="secim-satir" role="group" aria-label="Zorluk"><span class="ispat-arac-ad">Mod</span>
            <button type="button" class="filtre" data-mod="k" title="Yalnızca seçmeli boşluklar">Kolay</button>
            <button type="button" class="filtre" data-mod="z" title="Seçmeli boşluklar + kendin yazacağın adımlar">Zor</button>
          </div>
          ${konuAdi ? `<a class="kart-konu-git" href="${dersYolu(d, "notlar", p.konu)}">Konu: ${kacis(konuAdi)} →</a>` : ""}
        </div>
      </section>
      <section class="kap ispat-alan" id="ispat-govde"></section>`;
    const ciz = () => {
      if (bitti) return;
      $$(".ispat-arac [data-mod]", app).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mod === mod)));
      const fikirAcik = $(".ispat-fikir", app) ? $(".ispat-fikir", app).open : false;
      let n = 0; // boşluk sayacı (bos dizisiyle aynı sırada)
      const adimlar = p.adimlar.map((a, ai) => {
        let panel = "";
        const icerik = ispatParcala(a).map((x) => {
          if (x.tur === "metin") return ispatMetni(x.m);
          if (x.tur === "yaz" && mod !== "z") return `<span class="iy-acik">${ispatMetni(x.cevap)}</span>`;
          const i = n++, b = bos[i], no = `<span class="ib-no">${i + 1}</span>`;
          if (b.tur === "sec") {
            if (b.dogru) return `<span class="ib dolu${b.denenen.length ? " hatali" : ""}${gosterildi && !ilkte(b) ? " gosterildi" : ""}">${ispatMetni(x.secenekler[0].m)}</span>`;
            if (i === aktif) {
              const son = b.denenen[b.denenen.length - 1];
              panel = `<div class="ib-panel" role="group" aria-label="Boşluk ${i + 1} seçenekleri">
                <div class="ib-panel-ust">${no} Boşluğa gelecek ifadeyi seç</div>
                <div class="ib-secenekler">${b.sira.map((j, k) => {
                  const yanlis = b.denenen.includes(j);
                  return `<button type="button" class="ib-secenek${yanlis ? " yanlis" : ""}" data-b="${i}" data-s="${j}"${yanlis ? " disabled" : ""}><kbd>${k + 1}</kbd><span>${ispatMetni(x.secenekler[j].m)}</span></button>`;
                }).join("")}</div>
                ${son != null ? `<p class="ib-aciklama">✗ ${x.secenekler[son].ac ? ispatMetni(x.secenekler[son].ac) : "Bu değil, bir daha dene."}</p>` : ""}
              </div>`;
            }
            return `<button type="button" class="ib${i === aktif ? " aktif" : ""}" data-b="${i}" aria-label="Boşluk ${i + 1}">${no}<span class="ib-soru">?</span></button>`;
          }
          // yazma boşluğu (Zor mod)
          return `<div class="iy${b.oz ? " " + b.oz : ""}">
            <div class="iy-ust">${no} <b>Kendin yaz:</b> ${ispatMetni(x.soru)}</div>
            ${b.acik ? `${b.metin.trim() ? `<div class="iy-senin"><span class="iy-etiket">Senin cevabın</span>${kacis(b.metin)}</div>` : ""}
              <div class="iy-cevap"><span class="iy-etiket">Örnek çözüm</span>${ispatMetni(x.cevap)}</div>
              ${b.oz ? `<div class="iy-sonuc">${b.oz === "dogru" ? "✓ Doğru yazdın" : "✗ Eksik kaldı: örnek çözümü bir kez de kâğıda yaz"}</div>`
                : `<div class="buton-satir"><button type="button" class="buton kucuk" data-oz="dogru" data-b="${i}">✓ Doğru yazmıştım</button><button type="button" class="buton kucuk ikincil" data-oz="eksik" data-b="${i}">✗ Eksik ya da yanlış</button></div>`}`
              : `<textarea class="iy-girdi" data-b="${i}" rows="3" placeholder="Bu adımı buraya ya da kâğıda yaz, sonra örnek çözümle karşılaştır…">${kacis(b.metin)}</textarea>
              <div class="buton-satir"><button type="button" class="buton kucuk ikincil" data-goster="${i}">Örnek çözümü göster</button></div>`}
          </div>`;
        }).join("");
        return `<li><div class="ispat-satir">${icerik}</div>${panel}</li>`;
      }).join("");
      const toplam = bos.length, cozulen = bos.filter(cozuldu).length, ilk = bos.filter(ilkte).length;
      const tamam = toplam > 0 && cozulen === toplam;
      const yuzde = toplam ? Math.round((100 * ilk) / toplam) : 100;
      if (tamam && !gosterildi && kaydedildi == null) {
        const kayit = ispatKaydi(), e = kayit[p.id] || {};
        kaydedildi = e[mod] == null || yuzde > e[mod];
        kayit[p.id] = { ...e, [mod]: Math.max(yuzde, e[mod] || 0), t: Date.now() };
        Depo.yaz("mbdn.ispat", kayit);
      }
      $("#ispat-govde").innerHTML = `
        <div class="panel ispat-ifade"><span class="ispat-etiket">Theorem.</span> ${ispatMetni(p.ifade)}</div>
        ${p.fikir ? `<details class="ispat-fikir"${fikirAcik ? " open" : ""}><summary>İpucu: ispatın fikri</summary><p>${ispatMetni(p.fikir)}</p></details>` : ""}
        <div class="ispat-durum">
          <span>${cozulen} / ${toplam} boşluk</span>
          <div class="cubuk"><span style="width:${toplam ? (100 * cozulen) / toplam : 0}%"></span></div>
          <span class="soluk">${ilk} ilk denemede</span>
        </div>
        <div class="panel ispat-metin">
          <span class="ispat-etiket">Proof.</span>
          <ol class="ispat-adimlar">${adimlar}</ol>
        </div>
        ${tamam ? `<div class="panel ispat-sonuc">
          <h2>${gosterildi ? "Cevaplar gösterildi" : yuzde === 100 ? "Kusursuz! ✓" : "İspat tamamlandı"}</h2>
          <p class="alt">${gosterildi ? "Bu deneme skora sayılmadı. Bir de kendin çöz." : `${toplam} boşluğun ${ilk} tanesini ilk denemede doğru buldun (%${yuzde}).${kaydedildi ? " Bu ispattaki en iyi skorun." : ""}`}
            ${mod === "k" && !gosterildi ? " Hazırsan Zor modda adımları kendin yazmayı dene." : ""}</p>
          ${p.dikkat ? `<div class="ispat-dikkat"><b>Sınavda dikkat.</b> ${ispatMetni(p.dikkat)}</div>` : ""}
          <div class="buton-satir">
            ${sonraki ? `<a class="buton" href="${ispatYolu(sonraki)}">Sıradaki ispat →</a>` : `<a class="buton" href="#/ispat?ders=${p.d}">Bütün ispatlar</a>`}
            <button type="button" class="buton ikincil" data-islem="bastan">Tekrar çöz</button>
          </div>
        </div>` : ""}
        <div class="ispat-alt">
          <button type="button" class="buton kucuk ikincil" data-islem="bastan">Baştan başla</button>
          ${tamam ? "" : `<button type="button" class="buton kucuk ikincil" data-islem="goster">Hepsini göster</button>`}
          <span class="ispat-gezinti">
            ${onceki ? `<a class="buton kucuk ikincil" href="${ispatYolu(onceki)}">← Önceki</a>` : ""}
            ${sonraki ? `<a class="buton kucuk ikincil" href="${ispatYolu(sonraki)}">Sonraki →</a>` : ""}
          </span>
        </div>`;
    };
    const sec = (i, j) => {
      const b = bos[i];
      if (!b || b.tur !== "sec" || b.dogru || b.denenen.includes(j)) return;
      if (j === 0) {
        b.dogru = true;
        // Sıradaki çözülmemiş seçmeli boşluğa geç (önce ileri, sonra baştan).
        const sonra = [...bos.keys()].filter((k) => bos[k].tur === "sec" && !bos[k].dogru);
        aktif = sonra.find((k) => k > i) ?? sonra[0] ?? -1;
      } else b.denenen.push(j);
      ciz();
    };
    const tikla = (e) => {
      const el = e.target.closest("button");
      if (!el || !app.contains(el)) return;
      const i = el.dataset.b != null ? +el.dataset.b : -1;
      if (el.dataset.mod) { if (el.dataset.mod !== mod) { mod = el.dataset.mod; Depo.yaz("mbdn.ispatmod", mod); kur(); ciz(); } }
      else if (el.dataset.s != null) sec(i, +el.dataset.s);
      else if (el.dataset.goster != null) { const b = bos[+el.dataset.goster]; b.acik = true; ciz(); }
      else if (el.dataset.oz) { bos[i].oz = el.dataset.oz; ciz(); }
      else if (el.dataset.islem === "bastan") { kur(); ciz(); window.scrollTo({ top: 0, behavior: "smooth" }); }
      else if (el.dataset.islem === "goster") {
        gosterildi = true;
        bos.forEach((b) => { if (b.tur === "sec" && !b.dogru) { b.dogru = true; b.denenen.push(-1); } if (b.tur === "yaz" && !b.oz) { b.acik = true; b.oz = "eksik"; } });
        aktif = -1; ciz();
      } else if (i >= 0 && bos[i] && bos[i].tur === "sec") { aktif = i; ciz(); }
    };
    const yaz = (e) => { const t = e.target; if (t.classList && t.classList.contains("iy-girdi")) bos[+t.dataset.b].metin = t.value; };
    const tus = (e) => {
      if ((e.target.closest && e.target.closest("input, select, textarea")) || e.metaKey || e.ctrlKey || e.altKey) return;
      const b = bos[aktif];
      if (!b || b.tur !== "sec" || b.dogru) return;
      const k = +e.key;
      if (k >= 1 && k <= b.sira.length) { e.preventDefault(); sec(aktif, b.sira[k - 1]); }
    };
    app.addEventListener("click", tikla);
    app.addEventListener("input", yaz);
    document.addEventListener("keydown", tus);
    kur();
    ciz();
    katexYukle().then(ciz, () => {});
    return { yokEt: () => { bitti = true; app.removeEventListener("click", tikla); app.removeEventListener("input", yaz); document.removeEventListener("keydown", tus); } };
  }

  // ---------------- bu haftanın notları ----------------
  // ders.json'daki "eklendi" tarihi (araç yeni sayfalara kendisi yazar) ve "hafta" numarasına göre.
  const GUN = 86400000;
  const tarihOku = (s) => { const [y, a, g] = String(s).split("-").map(Number); return new Date(y, a - 1, g).getTime(); };
  // Haftalar pazartesi başlar. Her sayfa, konusunun derste işlendiği güne göre bir haftaya düşer.
  const haftaBasi = (t) => { const d = gunBasi(t); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const islenenGunler = (x) => [].concat(x.i || x.e || []);
  function haftaninEklenenleri() {
    const tumu = [];
    let yeni = 0;
    const bugun = gunBasi(Date.now()).getTime();
    // Tarihsiz dersler (ders programı olmayan, ör. tamamlanmış Analiz 2) burada sayılmaz.
    // "Derslerim" seçildiyse yalnızca o dersler.
    for (const d of HAZIR.filter((d) => !d.dizin.tarihsiz && benimMi(d))) for (const b of ["notlar", "testler", "vizeler"]) {
      for (const x of d.dizin[b]) {
        if (x.e && tarihOku(x.e) >= bugun - 6 * GUN && tarihOku(x.e) <= bugun) yeni++;
        // Testler konularının gününü alır; konusu tarihsiz olan testler (ör. Cebir'in eski konularının
        // tekrar testleri) gün akışına girmez.
        // Bir konu birden çok derste işlendiyse (islendi listesi) her günü için ayrı satır olur.
        const konu = b === "testler" && x.u && d.dizin.notlar.find((n) => n.id === x.u);
        // Yalnızca derste işlenenler: sonradan eklenen test, deneme ve alıştırmalar "Son güncelleme" kutusunda yazar.
        const gunler = [].concat((konu || x).i || []);
        if (!gunler.length || (konu && !x.e && !x.i)) continue;
        for (const gun of gunler) tumu.push({ d, b, x, t: tarihOku(gun) });
      }
    }
    let bu = haftaBasi(bugun), guncel = true;
    const aralikta = (o) => o.t >= bu - 7 * GUN && o.t < bu + 7 * GUN;
    let secilen = tumu.filter(aralikta);
    if (!secilen.length && tumu.length) {
      // Bu hafta ve geçen hafta bir şey yoksa en son içerik olan iki haftayı göster.
      bu = haftaBasi(Math.max(...tumu.map((o) => o.t))); guncel = false;
      secilen = tumu.filter(aralikta);
    }
    return { secilen, bu, once: bu - 7 * GUN, guncel, yeni };
  }
  function buHafta() {
    document.title = `Bu hafta — ${AYARLAR.siteAdi}`;
    const { secilen, guncel, bu, once } = haftaninEklenenleri();
    const kayit = Depo.ilerleme();
    const yeniMi = new Set(secilen.map((o) => o.d.kod + "/" + o.x.id));
    const dersler = HAZIR.filter((d) => secilen.some((o) => o.d === d)).map((d) => {
      const k = kayit[d.kod] || {};
      const gruplar = new Map();
      const grup = (anahtar) => {
        if (!gruplar.has(anahtar)) gruplar.set(anahtar, { not: null, testler: [], vizeler: [], hafta: 0, gunler: new Set() });
        return gruplar.get(anahtar);
      };
      for (const o of secilen.filter((o) => o.d === d)) {
        const g = o.b === "notlar" ? grup(o.x.id)
          : o.b === "testler" ? grup(o.x.u || (o.x.h ? "hafta-" + o.x.h : "diger"))
          : grup(o.x.h ? "hafta-" + o.x.h : "diger");
        if (o.b === "vizeler" && !g.vizeler.includes(o.x)) g.vizeler.push(o.x);
        g.gunler.add(o.t);
      }
      for (const [anahtar, g] of gruplar) {
        g.not = d.dizin.notlar.find((x) => x.id === anahtar) || null;
        // Konunun bütün testleri (yeni olanlar işaretli); konuya bağlanamayan testler yalnızca yeniyse.
        g.testler = d.dizin.testler.filter((t) => t.u ? t.u === anahtar
          : yeniMi.has(d.kod + "/" + t.id) && (t.h ? "hafta-" + t.h : "diger") === anahtar);
        g.hafta = (g.not && g.not.h) || Math.max(0, ...g.testler.map((t) => t.h || 0), ...g.vizeler.map((v) => v.h || 0))
          || (anahtar.startsWith("hafta-") ? Number(anahtar.slice(6)) : 0);
      }
      const sirali = [...gruplar.values()].sort((a, b) => (b.hafta || 0) - (a.hafta || 0));
      return { d, k, gruplar: sirali };
    });

    // Gün akışı: her konu, derste işlendiği her gün için bir satır.
    // "hafta" konunun son işlendiği güne aittir; daha önceki günlerin haftası ondan geriye sayılır.
    const gunAnahtari = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
    const satirlar = [];
    for (const x of dersler) for (const g of x.gruplar) {
      const son = Math.max(...(g.not ? islenenGunler(g.not).map(tarihOku) : [...g.gunler]));
      for (const t of g.gunler) {
        const hafta = g.hafta ? g.hafta - Math.round((haftaBasi(son) - haftaBasi(t)) / (7 * GUN)) : 0;
        const bolumler = (g.not && g.not.gb && g.not.gb[gunAnahtari(t)]) || [];
        satirlar.push({ ...x, g, t, hafta, bolumler });
      }
    }
    satirlar.sort((a, b) => a.t - b.t);
    const gunlereAyir = (rs) => {
      const gunler = new Map();
      for (const r of rs) {
        if (!gunler.has(r.t)) gunler.set(r.t, []);
        gunler.get(r.t).push(r);
      }
      return gunler;
    };
    const kisaDers = (d) => d.ad.replace(/^Matematik /, "");
    const satir = ({ d, k, g, bolumler }) => {
      const ad = g.not ? g.not.ad : g.testler.length ? "Testler" : "Örnek vizeler";
      const hedef = g.not ? dersYolu(d, "notlar", g.not.id) : g.testler.length ? dersYolu(d, "testler", g.testler[0].id) : dersYolu(d, "vizeler", g.vizeler[0].id);
      const bitti = g.not && k[g.not.id] && k[g.not.id].c;
      const zorlukHarfli = g.testler.length > 1 && g.testler.every((t) => t.z) && new Set(g.testler.map((t) => t.z)).size === g.testler.length;
      const testSirali = zorlukHarfli ? [...g.testler].sort((a, b) => ZORLUK_SIRA[a.z] - ZORLUK_SIRA[b.z]) : g.testler;
      const testler = g.testler.length
        ? `<span class="bh-testler">${testSirali.map((t, i) => {
            const yapildi = k[t.id] && (k[t.id].n || k[t.id].c);
            // Kolay/Orta/Zor üçlüsünde zorluğun baş harfi; yoksa sıradan harf (A, B, C…).
            const harf = zorlukHarfli ? t.z[0] : String.fromCharCode(65 + i);
            return `<a class="bh-test ${ZORLUK_SINIF[t.z] || ""}${yapildi ? " yapildi" : ""}" href="${dersYolu(d, "testler", t.id)}" title="${kacis(t.ad)}${t.z ? " · " + t.z : ""}${yapildi ? " · çözüldü" : ""}">${harf}</a>`;
          }).join("")}</span>`
        : g.not && !/^uyg/.test(g.not.id) ? `<span class="bh-az">test yakında</span>` : ""; // uyg…: derste çözülen sorular, testi olmaz
      return `<li class="bh-satir">
        <span class="bh-nokta${bitti ? " bitti" : ""}" aria-hidden="true"></span>
        <span class="bh-konu"><a class="bh-konu-bag" href="${hedef}"><span class="bh-ders-ad">${kacis(kisaDers(d))}</span>${kacis(ad)}</a>${bolumler.length
          ? `<span class="bh-bolumler">${bolumler.length > 1 ? "bölümler" : "bölüm"} ${bolumler.map((b) => {
              // Bölüm numarası doğrudan defterdeki başlığa gider (araç her bölüme başlık id'si yazar).
              const bid = g.not.bi && g.not.bi[b];
              return bid ? `<a href="${dersYolu(d, "notlar", bid)}">${kacis(b)}</a>` : kacis(b);
            }).join(", ")}</span>` : ""}</span>
        ${testler}
      </li>`;
    };
    const kisaTarih = (t) => tarihMetni(new Date(t), { day: "numeric", month: "long" });
    // Hafta numarası derste işlenen konulardan gelir; yalnızca siteye o hafta eklenen sayfalar sayılmaz.
    const haftadakiler = (bas) => satirlar.filter((r) => r.t >= bas && r.t < bas + 7 * GUN);
    const haftaNo = (bas) => Math.max(0, ...haftadakiler(bas).map((r) => (r.g.not && r.g.not.i && r.hafta) || 0));
    const haftaBolumu = (bas, ad) => {
      const rs = haftadakiler(bas);
      const onceki = haftaNo(bas - 7 * GUN);
      const no = haftaNo(bas) || (onceki ? onceki + 1 : 0);
      return `<section class="bh-hafta">
        <h2 class="bh-hafta-ad">${ad}${no ? ` <span class="bh-hafta-no">${no}. hafta</span>` : ""}</h2>
        <p class="bh-hafta-alt">${kisaTarih(bas)} – ${kisaTarih(bas + 6 * GUN)}</p>
        ${rs.length ? `<div class="bh-akis">${[...gunlereAyir(rs)].map(([t, gs]) => `
          <div class="bh-gun">
            <h3 class="bh-gun-ad">${kacis(tarihMetni(new Date(t)))}</h3>
            <ul class="bh-satirlar">${gs.map(satir).join("")}</ul>
          </div>`).join("")}</div>` : `<p class="bh-bos">Bu hafta için derste işlenen konu eklenmedi.</p>`}
      </section>`;
    };
    // Son push'ta eklenenler: js/guncelleme.js
    const G = window.GUNCELLEME;
    const sonGuncelleme = G ? `<aside class="panel bh-son" aria-labelledby="bh-son-ad">
        <h2 id="bh-son-ad">Son güncelleme</h2>
        <p class="bh-son-zaman"><time datetime="${kacis(G.zaman)}">${kacis(tarihMetni(new Date(G.zaman)))}, ${kacis(G.zaman.slice(11, 16))}</time></p>
        <ul>${G.maddeler.map((m) => {
          const d = m.kod && DERSLER.find((x) => x.kod === m.kod);
          return `<li>${d ? `<b>${kacis(d.ad)}</b>` : ""}<p>${kacis(m.metin)}</p>${d && m.bag ? `<a href="#/ders/${d.slug}/${m.bag}">${kacis(m.bagAd)}</a>` : ""}</li>`;
        }).join("")}</ul>
      </aside>` : "";
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>${guncel ? "Bu hafta" : "Son eklenenler"}</h1>
        <p class="alt">${satirlar.length
          ? `Derste işlenenler, güne göre; altta bir önceki hafta. Harfler konunun testleri: <span class="bh-ornek kolay">K</span> kolay, <span class="bh-ornek orta">O</span> orta, <span class="bh-ornek zor">Z</span> zor.`
          : "Yeni not eklendiğinde o haftanın konuları burada güne göre görünecek."}</p>
      </section>
      <div class="kap bh-duzen">${sonGuncelleme}<div>${satirlar.length ? haftaBolumu(bu, guncel ? "Bu hafta" : "Son hafta") + haftaBolumu(once, guncel ? "Geçen hafta" : "Bir önceki hafta") : `
      <section>
          <div class="bos-kutu"><div class="bos-simge" aria-hidden="true">∅</div><h2>Henüz yeni not eklenmedi</h2>
            <p>Bu hafta eklenen notlar burada görünecek. O zamana kadar tüm notlar ders sayfalarında.</p><a class="buton" href="#/">Derslere git</a></div>
      </section>`}</div></div>`;
    return {};
  }

  // ---------------- gizlilik ve aydınlatma ----------------
  // Hangi verinin nerede durduğu + içerik kaldırma. Toplanan veri ya da dış hizmet değişirse burası da güncellenmeli.
  const ILETISIM = AYARLAR.iletisim || {};
  const iletisimBagi = (metin) => (ILETISIM.eposta ? `<a href="mailto:${kacis(ILETISIM.eposta)}">${kacis(metin || ILETISIM.eposta)}</a>` : "");
  function gizlilik() {
    document.title = `Gizlilik — ${AYARLAR.siteAdi}`;
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Gizlilik ve içerik kaldırma</h1>
        <p class="alt">Bu site hesap açtırmaz ve senden kişisel bilgi istemez. Aşağıda hangi verinin nerede durduğu yazıyor.</p>
      </section>
      <section class="kap metin-sayfasi">
        <h2>Site hakkında</h2>
        <p>MathCave bir öğrencinin yürüttüğü, ücretsiz ve reklamsız bir ders notu sitesidir; bir üniversitenin resmî sayfası değildir.${ILETISIM.ad ? ` Siteyi yürüten: ${kacis(ILETISIM.ad)}.` : ""}${ILETISIM.eposta ? ` İletişim: ${iletisimBagi()}.` : ""}</p>
        <h2>İlerlemen ve ayarların</h2>
        <p>İlerlemen, test sonuçların, hata defterin, kartların, kalem çizimlerin, sınav takvimin ve ayarların <b>yalnızca kendi tarayıcında</b> saklanır; bize ya da başka bir sunucuya gönderilmez. Tarayıcı verilerini silersen bunlar da silinir. <a href="#/ayarlar">Ayarlar</a> sayfasından yedeğini indirebilir, başka cihaza yükleyebilir ya da hepsini silebilirsin.</p>
        <h2>Sayfayı açarken kullanılan hizmetler</h2>
        <p>Site aşağıdaki hizmetlerle çalışır. Sayfa açılırken tarayıcın bunlara bağlanır; bu sırada IP adresin ve tarayıcı bilgin bu hizmetlere ulaşır. Hizmetler yurt dışındadır.</p>
        <ul>
          <li><b>GitHub Pages:</b> sitenin barındırılması.</li>
          <li><b>Google Fonts</b> ve <b>jsDelivr:</b> yazı tipleri ve formül gösterimi için kod dosyaları.</li>
          <li><b>Cloudflare Web Analytics:</b> hangi sayfanın kaç kez açıldığını gösteren, çerez kullanmayan sayaç. Seni tanımlayan bir bilgi kaydetmez.</li>
          ${bildirimAcik() ? `<li><b>Web3Forms:</b> “Hata bildir” formunu doldurursan yazdıkların, tarayıcı bilgin ve istersen eklediğin e-posta, bildirimi bize iletmek için.</li>` : ""}
        </ul>
        <p>Çerez kullanılmaz.</p>
        <h2 id="icerik">İçerik kaldırma</h2>
        <p>Notlar öğrenci notlarıdır. Sana ait olduğunu düşündüğün bir içerik varsa sayfanın adını${ILETISIM.eposta ? ` ${iletisimBagi()} adresine` : ""} yaz; incelenir ve hak sahibi istiyorsa kaldırılır.</p>
        <p class="alt">Son güncelleme: 24 Aralık 2026</p>
      </section>`;
  }

  // ---------------- hata bildirimi ----------------
  // Form Web3Forms'a gider, oradan site sahibine e-posta olarak ulaşır (AYARLAR.bildirim).
  function bildirimAcik() { return !!((AYARLAR.bildirim || {}).web3formsKey || "").trim(); }
  // Anahtar yokken alt bilgideki "bana yaz" düz metin kalır; varsa forma bağlanır.
  if (bildirimAcik() && $("#bildir-bag")) $("#bildir-bag").outerHTML = `<a href="#/bildir">bildir</a>`;
  else if (ILETISIM.eposta && $("#bildir-bag")) $("#bildir-bag").innerHTML = iletisimBagi("bana yaz");
  function bildir(_, q) {
    document.title = `Hata bildir — ${AYARLAR.siteAdi}`;
    const anahtar = ((AYARLAR.bildirim || {}).web3formsKey || "").trim();
    const d0 = q.get("ders") ? dersBul(q.get("ders")) : null;
    const b0 = BOLUM_AD[q.get("b")] ? q.get("b") : null;
    const sayfaAdi = (d, b, sid) => {
      const x = d && d.hazir && b && sid ? (d.dizin[b] || []).find((y) => y.id === sid) : null;
      return x ? x.ad : "";
    };
    const s0 = sayfaAdi(d0, b0, q.get("s"));
    const TURLER = ["Notta yanlışlık", "Testte yanlış cevap / çözüm", "Formül bozuk görünüyor", "Sitede çalışmayan bir şey", "Öneri"];
    const h = Hesap.durum();
    app.innerHTML = `
      <section class="kap sayfa-ust">
        <h1>Hata bildir</h1>
        <p class="alt">Notlarda, testlerde ya da sitede bir yanlışlık gördüysen yaz; doğrudan site sahibine ulaşır. Hangi sayfa ve hangi soru olduğunu yazarsan çok daha hızlı düzeltilir.</p>
      </section>
      <section class="kap">
        <form class="panel bildir-formu" id="bildir-formu" novalidate>
          <div class="alan-satir">
            <label class="alan"><span>Ders</span>
              <select class="secim" id="b-ders">
                <option value="">Genel / site</option>
                ${HAZIR.map((d) => `<option value="${d.slug}" ${d === d0 ? "selected" : ""}>${kacis(d.ad)}</option>`).join("")}
              </select></label>
            <label class="alan"><span>Ne tür bir sorun?</span>
              <select class="secim" id="b-tur">${TURLER.map((t) => `<option>${t}</option>`).join("")}</select></label>
          </div>
          <label class="alan"><span>Sayfa / bölüm / soru <small>(ör. 12.4, Örnek 3 ya da Test B 5. soru)</small></span>
            <input class="secim" id="b-yer" maxlength="200" value="${kacis([b0 ? BOLUM_AD[b0] : "", s0].filter(Boolean).join(" · "))}"></label>
          <label class="alan"><span>Açıklama</span>
            <textarea class="secim" id="b-mesaj" rows="6" maxlength="4000" required placeholder="Ne yanlış, doğrusu ne olmalı?"></textarea></label>
          <label class="alan"><span>Sana dönüş yapılsın istersen e-posta <small>(isteğe bağlı)</small></span>
            <input class="secim" id="b-eposta" type="email" maxlength="120" autocomplete="email"></label>
          <input type="checkbox" id="b-bot" tabindex="-1" autocomplete="off" hidden>
          <button class="buton" type="submit" ${anahtar ? "" : "disabled"}>Gönder</button>
          <p class="form-hata" role="alert">${anahtar ? "" : "Bildirim formu henüz kurulmadı."}</p><p class="form-bilgi" role="status"></p>
        </form>
      </section>`;
    const form = $("#bildir-formu");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const hataYaz = (m) => { $(".form-hata", form).textContent = m; };
      const mesaj = $("#b-mesaj").value.trim();
      const eposta = $("#b-eposta").value.trim();
      if (mesaj.length < 5) return hataYaz("Kısaca ne olduğunu yaz.");
      if (eposta && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) return hataYaz("E-posta adresi geçerli görünmüyor.");
      if ($("#b-bot").checked) return;
      const son = +(sessionStorage.getItem("mbdn.bildirimZamani") || 0);
      if (Date.now() - son < 30000) return hataYaz("Biraz bekleyip tekrar gönder.");
      const d = dersBul($("#b-ders").value);
      const buton = $("button[type=submit]", form);
      buton.disabled = true; buton.textContent = "Gönderiliyor…"; hataYaz("");
      const veri = {
        access_key: anahtar,
        subject: `MathCave hata bildirimi — ${d ? d.ad : "Genel"} — ${$("#b-tur").value}`,
        from_name: "MathCave",
        Ders: d ? `${d.ad} (${d.kod})` : "Genel / site",
        Tür: $("#b-tur").value,
        Yer: $("#b-yer").value.trim() || "—",
        Açıklama: mesaj,
        Bağlantı: d0 && d === d0 && b0 ? location.origin + location.pathname + dersYolu(d0, b0, q.get("s") || undefined) : "—",
        Gönderen: h.kullanici ? h.kullanici.ad : "anonim",
        Cihaz: navigator.userAgent.slice(0, 160),
      };
      if (eposta) veri.email = eposta;
      try {
        const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(veri) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.success) throw new Error(j.message || r.status);
        sessionStorage.setItem("mbdn.bildirimZamani", String(Date.now()));
        form.innerHTML = `<h2>Teşekkürler!</h2><p class="alt">Bildirimin ulaştı. Düzeltildiğinde sitede görünecek.</p>
          <p>${d0 && b0 ? `<a class="buton" href="${dersYolu(d0, b0, q.get("s") || undefined)}">Sayfaya dön</a>` : `<a class="buton" href="#/">Ana sayfaya dön</a>`}</p>`;
      } catch (err) {
        buton.disabled = false; buton.textContent = "Gönder";
        hataYaz("Gönderilemedi, internet bağlantını kontrol edip tekrar dene.");
      }
    });
    return {};
  }

  function bulunamadi() {
    document.title = `Sayfa bulunamadı — ${AYARLAR.siteAdi}`;
    app.innerHTML = `<section class="kap"><div class="bos-kutu"><div class="bos-simge" aria-hidden="true">?</div><h2>Bu sayfa bulunamadı</h2><p>Adres yanlış olabilir.</p><a class="buton" href="#/">Ana sayfaya dön</a></div></section>`;
    return {};
  }

  // ===================================================================
  //  yönlendirici
  // ===================================================================
  // ---------------- veriler: yedek indir / yükle, sıfırla (İlerleme ve Ayarlar sayfaları) ----------------
  const YEDEK_ANAHTARLARI = ["mbdn.ilerleme", "mbdn.son", "mbdn.takvim", "mbdn.sinav", "mbdn.vize", "mbdn.gorulen", "mbdn.grafik",
    "mbdn.cizim", "mbdn.hatalar", "mbdn.kartlar", "mbdn.kartayar", "mbdn.tema", "mbdn.derslerim", "mbdn.yazi", "mbdn.odak", "mbdn.pomodoro"];
  const veriDugmeleri = () => `
          <div class="buton-satir">
            <button class="buton ikincil kucuk" id="yedek-al">Yedeği indir</button>
            <label class="buton ikincil kucuk dosya-buton">Yedeği yükle<input type="file" id="yedek-yukle" accept="application/json,.json" hidden></label>
            <button class="buton tehlike kucuk" id="sifirla">İlerlemeyi sıfırla</button>
          </div>
          <p class="form-hata" id="veri-mesaj" role="status"></p>`;
  function veriBagla(yenile) {
    $("#yedek-al").addEventListener("click", () => {
      const veri = {};
      for (const a of YEDEK_ANAHTARLARI) { const v = Depo.oku(a, null); if (v !== null) veri[a] = v; }
      indir(`matematik-notlari-yedek-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(veri, null, 1), "application/json");
    });
    $("#yedek-yukle").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const veri = JSON.parse(await f.text());
        const anahtarlar = Object.keys(veri).filter((k) => YEDEK_ANAHTARLARI.includes(k));
        if (!anahtarlar.length) throw new Error();
        if (!confirm("Yedekteki veriler bu tarayıcıdaki ilerlemenin yerine geçecek. Devam edilsin mi?")) return;
        anahtarlar.forEach((k) => Depo.yaz(k, veri[k]));
        temaUygula();
        yenile();
        $("#veri-mesaj").textContent = "Yedek yüklendi.";
      } catch (err) { $("#veri-mesaj").textContent = "Bu dosya geçerli bir yedek değil."; }
    });
    $("#sifirla").addEventListener("click", () => {
      if (!confirm("Bütün ilerleme kayıtların (çalışılan bölümler, test skorları, kaldığın yer) silinecek. Bu geri alınamaz. Emin misin?")) return;
      Depo.sil("mbdn.ilerleme");
      Depo.sil("mbdn.son");
      yenile();
      $("#veri-mesaj").textContent = "İlerleme sıfırlandı.";
    });
  }

  // ---------------- pomodoro (#/pomodoro) ----------------
  // mbdn.pomodoro (yalnızca bu tarayıcı): { ayar: {calisma, kisa, uzun, aralik, ses, otomatik}, evre, bitis, kalan, sayac, ders }
  //   bitis: çalışırken bitiş zamanı (ms); duraklatılınca null ve kalan (ms) tutulur.
  // mbdn.odak (hesapla eşitlenir): [{ t: bitiş ms, dk: dakika, k: ders kodu | null }]  tamamlanan çalışma süreleri
  const POMO_VARSAYILAN = { calisma: 25, kisa: 5, uzun: 15, aralik: 4, ses: true, otomatik: false };
  const EVRELER = { calisma: "Çalışma", kisa: "Kısa mola", uzun: "Uzun mola" };
  const pomo = () => {
    const s = Depo.oku("mbdn.pomodoro", null) || {};
    s.ayar = { ...POMO_VARSAYILAN, ...(s.ayar || {}) };
    if (!EVRELER[s.evre]) s.evre = "calisma";
    s.sayac = s.sayac || 0;
    return s;
  };
  const evreMs = (s, evre = s.evre) => s.ayar[evre] * 60000;
  const kalanMs = (s) => (s.bitis ? Math.max(0, s.bitis - Date.now()) : s.kalan != null ? s.kalan : evreMs(s));
  const sureMetni = (ms) => { const sn = Math.ceil(ms / 1000); return `${String(Math.floor(sn / 60)).padStart(2, "0")}:${String(sn % 60).padStart(2, "0")}`; };
  let sesBaglam = null;
  function sesCal() {
    try {
      sesBaglam = sesBaglam || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.28, 0.56].forEach((g, i) => {
        const o = sesBaglam.createOscillator(), v = sesBaglam.createGain(), t0 = sesBaglam.currentTime + g;
        o.frequency.value = i === 2 ? 880 : 660; o.type = "sine";
        v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
        o.connect(v).connect(sesBaglam.destination); o.start(t0); o.stop(t0 + 0.26);
      });
    } catch (e) {}
  }
  /** Süre dolunca: çalışma ise kaydet, sonraki evreye geç. */
  function pomoBitir(s, sessiz) {
    if (s.evre === "calisma") {
      const kayit = Depo.oku("mbdn.odak", []) || [];
      kayit.push({ t: s.bitis || Date.now(), dk: s.ayar.calisma, k: s.ders || null });
      Depo.yaz("mbdn.odak", kayit);
      s.sayac++;
      s.evre = s.sayac % s.ayar.aralik === 0 ? "uzun" : "kisa";
    } else s.evre = "calisma";
    s.kalan = null;
    s.bitis = s.ayar.otomatik && !sessiz ? Date.now() + evreMs(s) : null;
    Depo.yaz("mbdn.pomodoro", s);
    if (sessiz) return;
    if (s.ayar.ses) sesCal();
    const metin = s.evre === "calisma" ? "Mola bitti, çalışmaya dön." : `Çalışma bitti. ${EVRELER[s.evre]} zamanı.`;
    try { if (window.Notification && Notification.permission === "granted") new Notification("Pomodoro", { body: metin }); } catch (e) {}
  }
  let anaBaslik = null;
  function pomoTik() {
    const s = pomo();
    if (s.bitis && s.bitis <= Date.now()) pomoBitir(s, document.hidden && Date.now() - s.bitis > 60000);
    const g = $("#pomo-gosterge"), kalan = kalanMs(s), calisiyor = !!s.bitis;
    if (g) {
      g.hidden = !calisiyor && s.kalan == null;
      g.textContent = sureMetni(kalan);
      g.classList.toggle("mola", s.evre !== "calisma");
      g.classList.toggle("durdu", !calisiyor);
      g.title = `${EVRELER[s.evre]}${calisiyor ? "" : " (duraklatıldı)"}`;
    }
    const temiz = document.title.replace(/^⏱ \d\d:\d\d · /, "");
    document.title = calisiyor ? `⏱ ${sureMetni(kalan)} · ${temiz}` : temiz;
    if (aktif && aktif.ad === "pomodoro" && aktif.tik) aktif.tik(s);
  }
  {
    const g = document.createElement("a");
    g.id = "pomo-gosterge"; g.className = "pomo-gosterge"; g.href = "#/pomodoro"; g.hidden = true;
    $(".ust-araclar").prepend(g);
  }
  setInterval(pomoTik, 1000);
  window.addEventListener("storage", (e) => { if (e.key === "mbdn.pomodoro") pomoTik(); });

  function pomodoroSayfasi() {
    document.title = `Pomodoro — ${AYARLAR.siteAdi}`;
    const benim = HAZIR.filter(benimMi);
    const dersler = [...benim, ...HAZIR.filter((d) => !benim.includes(d))];
    const ciz = () => {
      const s = pomo(), a = s.ayar;
      const kayit = Depo.oku("mbdn.odak", []) || [];
      const bugun = gunBasi(Date.now()).getTime(), hafta = haftaBasi(bugun);
      const bugunku = kayit.filter((x) => x.t >= bugun), haftalik = kayit.filter((x) => x.t >= hafta);
      const dk = (l) => l.reduce((t, x) => t + (x.dk || 0), 0);
      const saatMetni = (m) => (m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60 ? (m % 60) + " dk" : ""}` : `${m} dk`).trim();
      const dagilim = {};
      for (const x of haftalik) dagilim[x.k || ""] = (dagilim[x.k || ""] || 0) + (x.dk || 0);
      const enCok = Math.max(1, ...Object.values(dagilim));
      app.innerHTML = `
        <section class="kap sayfa-ust">
          <h1>Pomodoro</h1>
          <p class="alt">${a.calisma} dakika çalış, ${a.kisa} dakika mola ver; her ${a.aralik} turda bir ${a.uzun} dakikalık uzun mola. Sayaç başka sayfalara geçince de çalışır; üst çubukta kalan süre görünür. ${kayitYeri()}</p>
        </section>
        <section class="kap">
          <div class="pomo-kutu ${s.evre !== "calisma" ? "mola" : ""}">
            <div class="filtreler pomo-evreler" role="group" aria-label="Evre">
              ${Object.entries(EVRELER).map(([e, ad]) => `<button class="filtre" data-evre="${e}" aria-pressed="${s.evre === e}">${ad}</button>`).join("")}
            </div>
            <div class="pomo-sure" id="pomo-sure" role="timer" aria-live="off">${sureMetni(kalanMs(s))}</div>
            <div class="pomo-cubuk">${ilerlemeCubugu(1 - kalanMs(s) / evreMs(s), "Geçen süre")}</div>
            <div class="pomo-turlar" aria-label="Uzun molaya kalan turlar">${Array.from({ length: a.aralik }, (_, i) => `<span class="${i < s.sayac % a.aralik ? "dolu" : ""}"></span>`).join("")}</div>
            <div class="buton-satir pomo-dugmeler">
              <button class="buton" id="pomo-baslat">${s.bitis ? "Duraklat" : s.kalan != null ? "Devam et" : "Başlat"}</button>
              <button class="buton ikincil" id="pomo-sifirla" ${!s.bitis && s.kalan == null ? "disabled" : ""}>Sıfırla</button>
              <button class="buton ikincil" id="pomo-atla">Atla</button>
            </div>
            <label class="pomo-ders">Ne çalışıyorsun?
              <select class="secim" id="pomo-dersi">
                <option value="">Genel</option>
                ${dersler.map((d) => `<option value="${kacis(d.kod)}" ${s.ders === d.kod ? "selected" : ""}>${kacis(d.ad)}</option>`).join("")}
              </select>
            </label>
          </div>
        </section>
        <section class="kap">
          <h2 class="bolum-baslik">Çalışma süren</h2>
          <div class="istatistik-izgara">
            <div class="istatistik"><b>${bugunku.length}</b><span>bugün tamamlanan pomodoro</span></div>
            <div class="istatistik"><b>${saatMetni(dk(bugunku))}</b><span>bugün</span></div>
            <div class="istatistik"><b>${saatMetni(dk(haftalik))}</b><span>bu hafta</span></div>
            <div class="istatistik"><b>${saatMetni(dk(kayit))}</b><span>toplam</span></div>
          </div>
          ${Object.keys(dagilim).length ? `
          <h3 class="pomo-alt-baslik">Bu hafta derslere göre</h3>
          <div class="pomo-dagilim">${Object.entries(dagilim).sort((x, y) => y[1] - x[1]).map(([k, m]) => {
            const d = k && dersKod(k);
            return `<div class="pomo-satir"><span>${kacis(d ? d.ad : "Genel")}</span>${ilerlemeCubugu(m / enCok, d ? d.ad : "Genel")}<b>${saatMetni(m)}</b></div>`;
          }).join("")}</div>` : `<p class="alt">Tamamlanan her çalışma turu burada sayılır. Hangi derse ne kadar çalıştığını görmek için başlamadan önce dersi seç.</p>`}
        </section>
        <section class="kap">
          <details class="pomo-ayarlar">
            <summary class="bolum-baslik">Sayaç ayarları</summary>
            <div class="pomo-ayar-izgara">
              ${[["calisma", "Çalışma (dk)", 5, 90], ["kisa", "Kısa mola (dk)", 1, 30], ["uzun", "Uzun mola (dk)", 5, 60], ["aralik", "Uzun mola kaç turda bir", 2, 8]].map(([k, ad, en, ust]) =>
                `<label>${ad}<input class="secim" type="number" min="${en}" max="${ust}" data-ayar="${k}" value="${a[k]}"></label>`).join("")}
            </div>
            <label class="onay"><input type="checkbox" data-ayar="ses" ${a.ses ? "checked" : ""}> Süre bitince ses çal</label>
            <label class="onay"><input type="checkbox" data-ayar="otomatik" ${a.otomatik ? "checked" : ""}> Sonraki turu kendiliğinden başlat</label>
            ${window.Notification && Notification.permission !== "granted" ? `<div class="buton-satir"><button class="buton ikincil kucuk" id="pomo-bildirim" ${Notification.permission === "denied" ? "disabled" : ""}>${Notification.permission === "denied" ? "Bildirimler tarayıcıda kapalı" : "Süre bitince bildirim göster"}</button></div>` : ""}
            ${kayit.length ? `<div class="buton-satir"><button class="buton tehlike kucuk" id="pomo-kayit-sil">Çalışma kayıtlarını sil</button></div>` : ""}
          </details>
        </section>`;

      const yaz = (f) => { const x = pomo(); f(x); Depo.yaz("mbdn.pomodoro", x); ciz(); pomoTik(); };
      $("#pomo-baslat").addEventListener("click", () => yaz((x) => {
        if (x.ayar.ses) { try { sesBaglam = sesBaglam || new (window.AudioContext || window.webkitAudioContext)(); sesBaglam.resume(); } catch (e) {} }
        if (x.bitis) { x.kalan = Math.max(0, x.bitis - Date.now()); x.bitis = null; }
        else { x.bitis = Date.now() + (x.kalan != null ? x.kalan : evreMs(x)); x.kalan = null; }
      }));
      $("#pomo-sifirla").addEventListener("click", () => yaz((x) => { x.bitis = null; x.kalan = null; }));
      $("#pomo-atla").addEventListener("click", () => yaz((x) => {
        x.evre = x.evre === "calisma" ? (((x.sayac + 1) % x.ayar.aralik === 0) ? "uzun" : "kisa") : "calisma";
        x.bitis = null; x.kalan = null;
      }));
      app.querySelectorAll("[data-evre]").forEach((b) => b.addEventListener("click", () => yaz((x) => { x.evre = b.dataset.evre; x.bitis = null; x.kalan = null; })));
      $("#pomo-dersi").addEventListener("change", (e) => yaz((x) => { x.ders = e.target.value || null; }));
      app.querySelectorAll("[data-ayar]").forEach((g) => g.addEventListener("change", () => yaz((x) => {
        const k = g.dataset.ayar;
        if (g.type === "checkbox") x.ayar[k] = g.checked;
        else { const v = Math.round(Number(g.value)); if (v >= Number(g.min) && v <= Number(g.max)) x.ayar[k] = v; }
        if (!x.bitis) x.kalan = null; // duran sayaç yeni süreyle başlasın
      })));
      const bildirim = $("#pomo-bildirim");
      if (bildirim) bildirim.addEventListener("click", () => Notification.requestPermission().then(ciz));
      const sil = $("#pomo-kayit-sil");
      if (sil) sil.addEventListener("click", () => {
        if (!confirm("Bütün pomodoro çalışma kayıtların silinecek. Bu geri alınamaz. Emin misin?")) return;
        Depo.sil("mbdn.odak"); ciz();
      });
    };
    ciz();
    const tik = (s) => {
      const el = $("#pomo-sure");
      if (!el) return;
      el.textContent = sureMetni(kalanMs(s));
      const c = $(".pomo-cubuk .cubuk span");
      if (c) c.style.width = `${Math.min(100, (1 - kalanMs(s) / evreMs(s)) * 100)}%`;
      const evreBtn = $(`[data-evre="${s.evre}"]`);
      if (evreBtn && evreBtn.getAttribute("aria-pressed") !== "true") ciz(); // evre değişti
      const b = $("#pomo-baslat");
      if (b && (b.textContent === "Duraklat") !== !!s.bitis) ciz();
    };
    const dinle = (e) => { if (e.key === "mbdn.odak") ciz(); };
    window.addEventListener("storage", dinle);
    return { tik, yokEt: () => window.removeEventListener("storage", dinle) };
  }

  // ---------------- ayarlar ----------------
  const YAZI_BOYUTLARI = [["kucuk", "Küçük"], ["normal", "Normal"], ["buyuk", "Büyük"], ["cok", "Çok büyük"]];
  function ayarlarSayfasi() {
    document.title = `Ayarlar — ${AYARLAR.siteAdi}`;
    const ciz = () => {
      const tema = Depo.oku("mbdn.tema", "koyu"), yazi = Depo.oku("mbdn.yazi", "normal");
      const secili = new Set(derslerim() || []);
      const h = Hesap.durum();
      const onay = (d) => `<label class="onay cip"><input type="checkbox" value="${kacis(d.kod)}" ${secili.has(d.kod) ? "checked" : ""}> ${kacis(d.ad)}</label>`;
      const digerleri = DERSLER.filter((d) => !d.hazir && d.kod);
      const digerSinif = [...new Set(digerleri.map((d) => d.sinif))].sort();
      app.innerHTML = `
        <section class="kap sayfa-ust">
          <h1>Ayarlar</h1>
          <p class="alt">${kayitYeri()}</p>
        </section>
        <section class="kap ayar-bolum">
          <h2 class="bolum-baslik">Tema</h2>
          <div class="filtreler" role="group" aria-label="Tema">
            ${[["sistem", "Sistem"], ["koyu", "Koyu"], ["acik", "Açık"]].map(([a, ad]) => `<button class="filtre" data-tema="${a}" aria-pressed="${tema === a}">${ad}</button>`).join("")}
          </div>
          <p class="alt">“Sistem” cihazının açık/koyu ayarını izler. Notlar ve testler de aynı temayı kullanır; notlardaki ay/güneş düğmesi de bu ayarı değiştirir.</p>
        </section>
        <section class="kap ayar-bolum">
          <h2 class="bolum-baslik">Derslerim</h2>
          <p class="alt">Aldığın dersleri işaretle: ana sayfada “Derslerim” sekmesi açılır, “Bu hafta” ve günün testi yalnızca bu derslerden gelir. Hiçbirini seçmezsen hepsi görünür.</p>
          <div class="ders-secim" id="ders-secim">${HAZIR.map(onay).join("")}</div>
          ${digerleri.length ? `
          <details class="ayar-diger" ${digerleri.some((d) => secili.has(d.kod)) ? "open" : ""}>
            <summary>Notu henüz olmayan dersler <span class="sayi">${digerleri.length}</span></summary>
            ${digerSinif.map((s) => `<div class="ayar-sinif">${s}. sınıf</div><div class="ders-secim">${digerleri.filter((d) => d.sinif === s).map(onay).join("")}</div>`).join("")}
          </details>` : ""}
          <div class="buton-satir"><button class="buton ikincil kucuk" id="ders-temizle" ${secili.size ? "" : "disabled"}>Seçimi temizle</button></div>
        </section>
        <section class="kap ayar-bolum">
          <h2 class="bolum-baslik">Notlarda yazı boyutu</h2>
          <div class="filtreler" role="group" aria-label="Yazı boyutu">
            ${YAZI_BOYUTLARI.map(([a, ad]) => `<button class="filtre" data-yazi="${a}" aria-pressed="${yazi === a}">${ad}</button>`).join("")}
          </div>
          <p class="alt">Notlar, testler ve vizelerdeki yazıyı ve formülleri büyütür ya da küçültür. Telefonda okurken işe yarar.</p>
        </section>
        <section class="kap ayar-bolum">
          <h2 class="bolum-baslik">Verilerim</h2>
          <p class="alt">${h.kurulu ? (h.kullanici ? `Hesabınla giriş yaptın (${kacis(h.kullanici.ad)}). Ayarların da hesabına kaydedilir. <a href="#/hesap">Hesabım →</a>` : `Hesap açarsan ilerlemen ve ayarların telefonla bilgisayar arasında eşitlenir. <a href="#/hesap">Giriş yap / hesap aç →</a>`) : ""}
          Yedek dosyası; ilerlemeni, sınav takvimini, hata defterini, kartlarını, pomodoro kayıtlarını ve ayarlarını içerir.</p>
          ${veriDugmeleri()}
        </section>`;

      app.querySelectorAll("[data-tema]").forEach((b) => b.addEventListener("click", () => {
        Depo.yaz("mbdn.tema", b.dataset.tema); temaUygula(); ciz();
      }));
      app.querySelectorAll("[data-yazi]").forEach((b) => b.addEventListener("click", () => {
        Depo.yaz("mbdn.yazi", b.dataset.yazi); ciz();
      }));
      app.querySelectorAll(".ders-secim input").forEach((k) => k.addEventListener("change", () => {
        const kodlar = [...app.querySelectorAll(".ders-secim input:checked")].map((x) => x.value);
        if (kodlar.length) Depo.yaz("mbdn.derslerim", kodlar); else Depo.sil("mbdn.derslerim");
        sinifFiltresi = kodlar.length ? "benim" : "hazir";
        $("#ders-temizle").disabled = !kodlar.length;
        menuNoktasi();
      }));
      $("#ders-temizle").addEventListener("click", () => {
        Depo.sil("mbdn.derslerim"); sinifFiltresi = "hazir"; menuNoktasi(); ciz();
      });
      veriBagla(ciz);
    };
    ciz();
    const dinle = (e) => { if (["mbdn.tema", "mbdn.yazi", "mbdn.derslerim"].includes(e.key)) ciz(); };
    window.addEventListener("storage", dinle);
    return { yokEt: () => window.removeEventListener("storage", dinle) };
  }

  const ROTALAR = [
    ["ana", /^\/?$/, anaSayfa],
    ["ders", /^\/ders\/([^/]+)(?:\/([a-z]+))?(?:\/([^/]+))?\/?$/, dersSayfasi],
    ["formuller", /^\/formuller(?:\/([^/]+))?\/?$/, formuller],
    ["sozluk", /^\/sozluk\/?$/, sozluk],
    ["grafik", /^\/grafik\/?$/, grafik],
    ["pratik", /^\/pratik(?:\/deneme\/([^/]+)\/([^/]+))?\/?$/, pratik],
    ["vize", /^\/vize(?:\/([^/]+)\/([^/]+)(?:\/([^/]+))?)?\/?$/, vizeOlusturucu],
    ["ilerleme", /^\/ilerleme\/?$/, ilerleme],
    ["takvim", /^\/takvim\/?$/, takvim],
    ["hesap", /^\/hesap\/?$/, hesapSayfasi],
    ["ayarlar", /^\/ayarlar\/?$/, ayarlarSayfasi],
    ["pomodoro", /^\/pomodoro\/?$/, pomodoroSayfasi],
    ["bu-hafta", /^\/bu-hafta\/?$/, buHafta],
    ["gizlilik", /^\/gizlilik\/?$/, gizlilik],
    ["bildir", /^\/bildir\/?$/, bildir],
    ["hatalar", /^\/pratik\/hatalar\/?$/, hataDefteri],
    ["kartlar", /^\/pratik\/kartlar\/?$/, kartlarSayfasi],
    ["ispat", /^\/ispat(?:\/([^/]+)\/([^/]+))?\/?$/, ispatTamamla],
  ];
  let aktif = null;
  function yonlendir() {
    const ham = location.hash.replace(/^#/, "") || "/";
    const [yol, sorgu] = ham.split("?");
    const q = new URLSearchParams(sorgu || "");
    let ad = "yok", parametreler = [], fn = bulunamadi;
    for (const [a, re, f] of ROTALAR) {
      const m = yol.match(re);
      if (m) { ad = a; parametreler = m.slice(1); fn = f; break; }
    }
    if (aktif && aktif.ad === ad && aktif.guncelle) {
      const anahtar = ad === "ders" ? parametreler[0] : ad;
      if ((aktif.anahtar || ad) === anahtar && aktif.guncelle(parametreler, q)) return;
    }
    if (aktif && aktif.yokEt) aktif.yokEt();
    if (palet.open) palet.close();
    gruplariKapat();
    const sonuc = fn(parametreler, q) || {};
    aktif = { ad, ...sonuc };
    window.scrollTo(0, 0);
    const kok = "#/" + (yol.split("/")[1] || "");
    $("#ayar-dugme").classList.toggle("aktif", kok === "#/ayarlar");
    $$("#ana-menu a").forEach((a) => {
      const hedef = a.getAttribute("href");
      a.classList.toggle("aktif", hedef === kok || (hedef === "#/" && (kok === "#/" || kok === "#/ders")));
    });
    grupDugmeleri.forEach((b) => b.classList.toggle("aktif", !!$("a.aktif", b.parentElement)));
  }
  window.addEventListener("hashchange", yonlendir);
  // Hesaptan yeni ilerleme gelince kayıtları gösteren sayfaları yenile (defterlere dokunma).
  window.addEventListener("mbdn:senkron", () => {
    menuNoktasi();
    if (aktif && ["ana", "ilerleme", "takvim", "ayarlar", "bu-hafta"].includes(aktif.ad)) { if (aktif.yokEt) aktif.yokEt(); aktif = null; const y = window.scrollY; yonlendir(); window.scrollTo(0, y); }
  });
  // Üst menüdeki hesap düğmesi
  const hesapDugmesi = (h) => {
    const b = $("#hesap-dugme");
    b.hidden = !h.kurulu;
    b.textContent = h.kullanici ? h.kullanici.ad : "Giriş";
    b.title = h.kullanici ? "Hesabım" : "Giriş yap ya da hesap oluştur";
    b.classList.toggle("girildi", !!h.kullanici);
    $("#kayit-notu").textContent = h.kullanici ? "İlerlemen hesabına kaydediliyor." : "İlerlemen ve sınav takvimin yalnızca bu tarayıcıda saklanır.";
  };
  hesapDugmesi(Hesap.durum());
  // Bu hafta yeni not eklendiyse menüdeki "Bu hafta" bağlantısında küçük bir nokta görünür.
  function menuNoktasi() {
    const h = haftaninEklenenleri(), bag = $('#ana-menu a[href="#/bu-hafta"]');
    if (!bag) return;
    bag.classList.toggle("yeni-var", !!h.yeni);
    bag.title = h.yeni ? `Son 7 günde ${h.yeni} yeni sayfa eklendi` : "";
  }
  menuNoktasi();
  Hesap.dinle(hesapDugmesi);
  $("#yil").textContent = new Date().getFullYear();
  if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) $(".arama-buton kbd").textContent = "Ctrl K";
  yonlendir();
})();
