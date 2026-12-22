/*
 * Defter eki — her defter dosyasına araclar/defter-hazirla.py tarafından eklenir.
 * Defterin kendi betiklerinden ÖNCE çalışır.
 *
 *  - ?sec=t1a,t3b   : yalnızca seçilen sayfaları gösterir (günün testi, karma deneme)
 *  - ?sec=…&hata=1&hq=t1a:3,t3b:0 : tekrar quiz'i — yalnızca seçilen hata defteri soruları
 *  - ?sinav=2v      : yalnızca o sınavın sayfalarını (ve "genel" sayfaları) gösterir
 *  - vize.html?soru=a,b&baslik=…&sure=90 : vize oluşturucunun seçtiği soruları gösterir
 *  - ?yazdir=1      : PDF/yazdırma görünümü (menü gizli, bütün formüller işlenir, yazdırma açılır);
 *                     &cozum=1 test/vize çözümlerini de ekler, &ad=… dosya adı, &otomatik=0 yazdırmayı açmaz.
 *                     tumu.html = notlar + testler + vizeler ("Tüm dersi PDF indir")
 *  - kenar menüsünü bu dosyada olmayan başlıklardan temizler
 *  - başka bölümdeki sayfalara giden bağlantıları o bölümün dosyasına yönlendirir
 *  - ilerlemeyi kaydeder: görülen sayfalar, "çalıştım" işaretleri, test skorları, kaldığın yer
 */

(function () { // Cloudflare Web Analytics: çerezsiz ziyaretçi sayacı, yalnızca yayındaki sitede
  if (!/(^|\.)mathcave\.org$/.test(location.hostname)) return;
  var s = document.createElement("script");
  s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon", '{"token": "ca8fa4cd660a40b3b3a7742e7ab6566b"}');
  document.head.appendChild(s);
})();
(function () {
  "use strict";
  var C = window.MBDN || {};
  var doc = document;
  var ETIKET = { notlar: "Notlar", testler: "Testler", vizeler: "Örnek Vizeler", formul: "Formül Kâğıdı", tumu: "Tüm Ders" };
  var params = new URLSearchParams(location.search);
  var sec = params.get("sec");
  var hepsi = function (sel, kok) { return [].slice.call((kok || doc).querySelectorAll(sel)); };

  // ---- 0) PDF / yazdırma: ?yazdir=1[&cozum=1][&cizim=1][&ad=Başlık] -----------
  var yazdir = !!params.get("yazdir");
  if (yazdir) yazdirmaHazirla();
  else { geceKur(); yaziKur(); }

  // ---- 1) seçili sayfalar ----------------------------------------------------
  if (sec) {
    var tut = {};
    sec.split(",").forEach(function (i) { tut[i] = 1; });
    hepsi("section.sheet").forEach(function (s) { if (!tut[s.id]) s.remove(); });
  }

  // ---- 1b) sınav seçimi: ?sinav=2v yalnızca o sınavın (ve genel) sayfalarını bırakır
  var sinav = params.get("sinav");
  if (sinav && !sec && C.S) {
    hepsi("section.sheet").forEach(function (s) { if (C.S[s.id] && C.S[s.id] !== sinav) s.remove(); });
  }

  // ---- 1c) vize oluşturucu: ?soru=v1-1,v3-2 seçilen soruları bu sırayla gösterir
  if (C.b === "vize") vizeHazirla();

  // ---- 2) bağlantılar ve kenar menüsü ---------------------------------------
  var side = doc.getElementById("side");
  var kayip = function (a) {
    var id = decodeURIComponent((a.getAttribute("href") || "").slice(1));
    return id && !doc.getElementById(id) ? id : null;
  };
  hepsi('a[href^="#"]').forEach(function (a) {
    if (side && side.contains(a)) return;
    var id = kayip(a);
    if (!id) return;
    var b = C.R && C.R[id];
    if (b) a.setAttribute("href", b + ".html#" + id);
  });
  if (side) {
    var linkler = hepsi('a[href^="#"]', side);
    linkler.forEach(function (a, i) {
      if (!kayip(a)) return;
      // Ünite başlığı (l0) ise ve altında bu dosyada kalan bağlantılar varsa: başlık olarak bırak.
      if (a.classList.contains("l0")) {
        for (var j = i + 1; j < linkler.length && !linkler[j].classList.contains("l0"); j++) {
          if (!kayip(linkler[j])) {
            var etiket = doc.createElement("div");
            etiket.className = a.className + " mbdn-grup";
            etiket.textContent = a.textContent;
            a.replaceWith(etiket);
            return;
          }
        }
      }
      a.remove();
    });
    hepsi(".grp", side).forEach(function (g) {
      var n = g.nextElementSibling;
      while (n && n.tagName !== "A" && !n.classList.contains("grp")) n = n.nextElementSibling;
      if (!n || n.classList.contains("grp")) g.remove();
    });
    var rozet = doc.createElement("div");
    rozet.className = "mbdn-rozet";
    rozet.textContent = params.get("etiket") || ETIKET[C.b] || "";
    var sub = side.querySelector(".sub");
    (sub || side.firstElementChild || side).insertAdjacentElement(sub ? "afterend" : "afterbegin", rozet);
  }
  var stil = doc.createElement("style");
  stil.textContent =
    ".mbdn-rozet{display:inline-block;margin:6px 0 10px;padding:2px 10px;border-radius:999px;background:#1f9d55;color:#fff;font:600 12px/1.6 system-ui,sans-serif}" +
    ".mbdn-grup{opacity:.75;cursor:default;pointer-events:none;margin-top:10px}" +
    ".mbdn-bitir{display:flex;justify-content:flex-end;margin-top:22px}" +
    ".mbdn-bitir button{font:600 14px/1 system-ui,sans-serif;padding:10px 16px;border-radius:999px;cursor:pointer;border:2px solid #1f9d55;background:transparent;color:#17733f;transition:all .15s}" +
    ".mbdn-bitir button:hover{background:#e7f7ee}" +
    ".mbdn-bitir button[aria-pressed=true]{background:#1f9d55;color:#fff}" +
    ".mbdn-bitir{align-items:center;gap:10px;flex-wrap:wrap}" +
    ".mbdn-testler{margin-right:auto;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:600 14px/1 system-ui,sans-serif;color:#555}" +
    ".mbdn-testler a{padding:10px 16px;border-radius:999px;background:#1f9d55;color:#fff!important;text-decoration:none!important}" +
    ".mbdn-testler a:hover{background:#17733f}" +
    ".mbdn-testler a.mbdn-vize-bag{background:transparent;color:#1f9d55!important;box-shadow:inset 0 0 0 2px #1f9d55}" +
    ".mbdn-testler a.mbdn-vize-bag:hover{background:#1f9d55;color:#fff!important}";
  doc.head.appendChild(stil);
  if (params.get("etiket")) doc.title = params.get("etiket") + " — " + doc.title;

  // ---- 3) ilerleme -----------------------------------------------------------
  var ANAHTAR = "mbdn.ilerleme";
  function oku() {
    try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; }
  }
  function guncelle(id, fn) {
    try {
      var d = oku();
      var ders = d[C.k] || (d[C.k] = {});
      var kayit = ders[id] || (ders[id] = {});
      fn(kayit);
      if (!Object.keys(kayit).length) delete ders[id];
      localStorage.setItem(ANAHTAR, JSON.stringify(d));
    } catch (e) {}
  }
  if (!C.k || C.b === "formul" || C.b === "vize" || C.b === "tumu" || yazdir) return;

  var sayfalar = hepsi("section.sheet");

  // "Bu bölümü çalıştım" düğmesi
  sayfalar.forEach(function (s) {
    var kutu = doc.createElement("div");
    kutu.className = "mbdn-bitir";
    var btn = doc.createElement("button");
    btn.type = "button";
    var ciz = function () {
      var k = (oku()[C.k] || {})[s.id] || {};
      btn.setAttribute("aria-pressed", k.c ? "true" : "false");
      btn.textContent = k.c ? "✓ Çalışıldı" : "Bu bölümü çalıştım";
      btn.title = k.c ? "İşareti kaldırmak için tıkla" : "İlerlemene eklenir";
    };
    btn.addEventListener("click", function () {
      guncelle(s.id, function (k) { if (k.c) delete k.c; else { k.c = Date.now(); k.g = k.g || Date.now(); } });
      ciz();
    });
    ciz();
    // Konu sonu: bu konunun testlerine bağlantı (araç MBDN.T ile verir; tek test = genel tekrar testi).
    var tl = C.b === "notlar" && C.T && C.T[s.id], tk = null;
    if (tl && tl.length) {
      tk = doc.createElement("div");
      tk.className = "mbdn-testler";
      if (tl.length > 1) tk.appendChild(doc.createTextNode("Konunun testleri:"));
      tl.forEach(function (t, i) {
        var a = doc.createElement("a");
        a.href = "testler.html#" + encodeURIComponent(t[0]);
        a.textContent = tl.length === 1 ? "Genel tekrar testine git →" : (t[1] || "Test " + String.fromCharCode(65 + i));
        tk.appendChild(a);
      });
      kutu.appendChild(tk);
    }
    // Konunun soru havuzu varsa: vize oluşturucuyu yalnızca bu konu seçili olarak açan bağlantı.
    if (C.b === "notlar" && C.V && C.V.indexOf(s.id) >= 0) {
      if (!tk) { tk = doc.createElement("div"); tk.className = "mbdn-testler"; kutu.appendChild(tk); }
      var v = doc.createElement("a");
      v.className = "mbdn-vize-bag";
      v.href = "../../#/vize?ders=" + encodeURIComponent(C.k.toLowerCase()) + "&konu=" + encodeURIComponent(s.id);
      v.target = "_top";
      v.textContent = "Bu konudan deneme vizesi oluştur";
      tk.appendChild(v);
    }
    kutu.appendChild(btn);
    s.appendChild(kutu);
  });

  // Görülen sayfalar (en az 4 saniye ekranda kalan)
  if ("IntersectionObserver" in window) {
    var zamanlayici = {};
    var io = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) {
        var id = g.target.id;
        if (g.isIntersecting) {
          zamanlayici[id] = setTimeout(function () {
            guncelle(id, function (k) { k.g = k.g || Date.now(); });
            io.unobserve(g.target);
          }, 4000);
        } else clearTimeout(zamanlayici[id]);
      });
    }, { threshold: 0.2 });
    sayfalar.forEach(function (s) { io.observe(s); });
  }

  // Adresteki başlığa git: sayfa çok uzun; tarayıcının yumuşak kaydırması site içindeki çerçevede
  // yarıda kesilebiliyor. Yükleme bitince doğrudan atla (kullanıcı kaydırmaya başladıysa dokunma).
  if (location.hash.length > 1 && !yazdir) {
    var dokundu = false;
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (o) {
      window.addEventListener(o, function () { dokundu = true; }, { passive: true, once: true });
    });
    var hedefeGit = function () {
      var el = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el && !dokundu) el.scrollIntoView({ block: "start", behavior: "instant" });
    };
    window.addEventListener("load", function () {
      setTimeout(hedefeGit, 0);
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { setTimeout(hedefeGit, 60); });
    });
  }

  // Kaldığın yer
  if (!sec) {
    var bekle = null;
    var kaydet = function () {
      bekle = null;
      var h = window.innerHeight, en = null;
      for (var i = 0; i < sayfalar.length; i++) {
        var r = sayfalar[i].getBoundingClientRect();
        if (r.top < h * 0.45 && r.bottom > h * 0.2) { en = sayfalar[i]; break; }
      }
      if (!en) return;
      try { localStorage.setItem("mbdn.son", JSON.stringify({ k: C.k, b: C.b, id: en.id, t: Date.now() })); } catch (e) {}
    };
    window.addEventListener("scroll", function () { if (!bekle) bekle = setTimeout(kaydet, 1200); }, { passive: true });
    setTimeout(kaydet, 2500);
  }

  // Test skorları: sayfadaki skor kutusunu izle. Yalnızca kullanıcı bir şıkka
  // tıkladıktan sonra kaydedilir (defterlerin açılışta yazdığı 0/… değerleri sayılmaz).
  // d: doğru sayısı, a: cevaplanan soru sayısı, n: sayfadaki toplam soru
  sayfalar.forEach(function (s) {
    var kutu = s.querySelector(".score, .tfscore");
    if (!kutu) return;
    var sorular = hepsi(".q.mcq, .tf", s);
    var cevaplanan = [];
    var etkilesim = false;
    s.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (!b || b.closest(".mbdn-bitir")) return;
      var q = b.closest(".q.mcq, .tf");
      if (q) {
        etkilesim = true;
        if (cevaplanan.indexOf(q) < 0) cevaplanan.push(q);
      }
    }, true);
    var oku_ = function () {
      if (!etkilesim) return;
      var m = (kutu.textContent || "").match(/(\d+)\s*\/\s*(\d+)/);
      if (!m) return;
      var dogru = +m[1], ikinci = +m[2];
      guncelle(s.id, function (k) {
        if (ikinci === 0) { // sıfırlandı
          cevaplanan = [];
          delete k.d; delete k.a; delete k.n; delete k.s;
          return;
        }
        k.d = dogru;
        k.a = Math.max(cevaplanan.length, dogru);
        k.n = Math.max(sorular.length, ikinci);
        k.s = Date.now();
        k.g = k.g || Date.now();
      });
    };
    new MutationObserver(oku_).observe(kutu, { childList: true, characterData: true, subtree: true });
  });

  // ---- 4) hata defteri ---------------------------------------------------------
  // mbdn.hatalar = { ders: { "<sayfa>:<sıra>": { s: sayfa, i: sıra, q: "3", n: kaç kez yanlış, z: ms, el: 1 } } }
  //  - çoktan seçmeli / doğru-yanlış: yanlış şık seçilince eklenir, doğru çözülünce çıkar
  //  - açık uçlu sorular: "Hata defterime ekle" düğmesiyle elle
  //  - ?sec=…&hata=1: yalnızca hata defterindeki sorular gösterilir (sitedeki "Tekrar çöz")
  if (C.b !== "testler" && C.b !== "vizeler") return;
  var HATA = "mbdn.hatalar", hataModu = params.get("hata") === "1";
  var hq = null;
  if (hataModu && params.get("hq")) {
    hq = {};
    params.get("hq").split(",").forEach(function (k) { if (k) hq[k] = 1; });
  }
  // Tekrar quiz'inin açıklaması yalnızca seçili sorusu olan ilk sayfada görünür.
  function ilkQuizSayfasi() {
    return sayfalar.filter(function (s) { return Object.keys(hq).some(function (k) { return k.split(":")[0] === s.id; }); })[0];
  }
  function hatalar() { try { return (JSON.parse(localStorage.getItem(HATA)) || {})[C.k] || {}; } catch (e) { return {}; } }
  function hataGuncelle(fn) {
    try {
      var d = JSON.parse(localStorage.getItem(HATA)) || {};
      var ders = d[C.k] || (d[C.k] = {});
      fn(ders);
      if (!Object.keys(ders).length) delete d[C.k];
      localStorage.setItem(HATA, JSON.stringify(d));
    } catch (e) {}
  }
  var hs = doc.createElement("style");
  hs.textContent =
    ".mbdn-hata{font:600 12px/1 system-ui,-apple-system,sans-serif;padding:6px 10px;margin:6px 0 2px;border-radius:999px;cursor:pointer;border:1.5px solid #c9a227;background:transparent;color:#8a6d00}" +
    ".mbdn-hata[aria-pressed=true]{background:#fff4cc;border-color:#d4a300;color:#6b5400}" +
    ".mbdn-hata-gizli{display:none!important}" +
    ".mbdn-hata-bas{margin:0 0 14px;padding:10px 14px;border-radius:10px;background:#fff4cc;color:#5c4800;font:500 14px/1.5 system-ui,-apple-system,sans-serif}" +
    "@media print{.mbdn-hata{display:none}}";
  doc.head.appendChild(hs);

  sayfalar.forEach(function (s) {
    var sorular = hepsi(".q, .tf", s).filter(function (q) { return !q.parentElement.closest(".q, .tf"); });
    if (!sorular.length) return;
    var anahtar = function (i) { return s.id + ":" + i; };
    var etiket = function (q, i) {
      var n = q.querySelector(".qn, .num");
      return ((n && n.textContent) || String(i + 1)).replace(/[.)\s]+$/, "").trim().slice(0, 12);
    };
    var dugmeler = [];
    var ciz = function () {
      var h = hatalar();
      dugmeler.forEach(function (x) {
        var var_ = !!h[anahtar(x.i)];
        x.b.setAttribute("aria-pressed", String(var_));
        x.b.textContent = var_ ? "★ Hata defterimde · çıkar" : "＋ Hata defterime ekle";
      });
    };
    sorular.forEach(function (q, i) {
      if (q.classList.contains("tf")) return; // çok sayıda kısa ifade: yalnızca otomatik
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "mbdn-hata";
      b.addEventListener("click", function () {
        var k = anahtar(i);
        hataGuncelle(function (d) {
          if (d[k]) delete d[k];
          else d[k] = { s: s.id, i: i, q: etiket(q, i), n: 1, z: Date.now(), el: 1 };
        });
        ciz();
      });
      var yer = q.querySelector(".qhead");
      if (yer) yer.insertAdjacentElement("afterend", b); else q.appendChild(b);
      dugmeler.push({ b: b, i: i });
    });
    // Çoktan seçmeli / doğru-yanlış: defterin betiği şıkkı ok/no diye işaretledikten sonra bak.
    s.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (!b || b.classList.contains("mbdn-hata") || b.closest(".mbdn-bitir")) return;
      var q = b.closest(".q, .tf"), i = sorular.indexOf(q);
      if (i < 0) return;
      setTimeout(function () {
        var tf = q.classList.contains("tf");
        var yanlis = tf ? q.classList.contains("no") : !!q.querySelector(".opt.no");
        var dogru = tf ? q.classList.contains("ok") : !yanlis && !!q.querySelector(".opt.ok");
        if (!yanlis && !dogru) return;
        var k = anahtar(i);
        hataGuncelle(function (d) {
          if (yanlis) d[k] = { s: s.id, i: i, q: etiket(q, i), n: ((d[k] && d[k].n) || 0) + 1, z: Date.now() };
          else delete d[k];
        });
        ciz();
      }, 30);
    });
    ciz();
    window.addEventListener("storage", function (e) { if (e.key === HATA) ciz(); });

    if (hataModu) {
      // ?hq=sayfa:sıra,…: tekrar quiz'i — hata defterinden seçilen sorular (yoksa sayfadaki bütün hatalar)
      var h = hq || hatalar(), kalan = 0;
      sorular.forEach(function (q, i) { if (h[anahtar(i)]) kalan++; else q.classList.add("mbdn-hata-gizli"); });
      if (hq && !kalan) { s.classList.add("mbdn-hata-gizli"); return; }
      if (hq && s !== ilkQuizSayfasi()) return;
      var bas = doc.createElement("div");
      bas.className = "mbdn-hata-bas";
      bas.textContent = hq
        ? "Tekrar quiz'i: hata defterinden " + Object.keys(hq).length + " soru. Doğru çözdüğün soru defterden çıkar."
        : kalan
        ? "Hata defterindeki " + kalan + " soru gösteriliyor. Doğru çözdüğün soru defterden çıkar."
        : "Bu testte hata defterinde soru kalmadı.";
      var baslik = s.querySelector("h2, h3");
      if (baslik) baslik.insertAdjacentElement("afterend", bas); else s.insertBefore(bas, s.firstChild);
    }
  });
  // ---- gece modu: sayfa içeriği (main) renk tonları korunarak koyulaştırılır -------------------
  // Defterlerde renkler yüzlerce yerde sabit yazıldığı için değişkenleri değiştirmek yetmez;
  // içerik ters çevrilip renk tonu geri döndürülür, resimler eski haline getirilir.
  // Tercih: localStorage "mbdn.tema" = "sistem" | "koyu" | "acik" (sitedeki Ayarlar → Tema ile ortak).
  // Eski "mbdn.gece" ("1"/"0") yalnızca mbdn.tema hiç seçilmediyse okunur.
  function geceKur() {
    var TEMA = "mbdn.tema", GECE = "mbdn.gece", kok = doc.documentElement;
    // Hiç seçim yapılmadıysa koyu; "sistem" seçildiyse cihazın ayarı izlenir; düğmeye basınca seçim kaydedilir.
    var sistem = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    var acikMi = function () {
      var t = null, k = null;
      try { t = JSON.parse(localStorage.getItem(TEMA)); } catch (e) {}
      if (t === "koyu" || t === "acik") return t === "koyu";
      if (t !== "sistem") {
        try { k = localStorage.getItem(GECE); } catch (e) {}
        if (k === "1" || k === "0") return k === "1";
        return true; // hiç seçilmediyse koyu (sitedeki varsayılanla aynı)
      }
      return !!(sistem && sistem.matches);
    };
    var st = doc.createElement("style");
    st.textContent =
      "html.mbdn-gece,html.mbdn-gece body{background:#17191a!important}" +
      "html.mbdn-gece main{filter:invert(.9) hue-rotate(180deg)}" +
      "html.mbdn-gece main img,html.mbdn-gece main video,html.mbdn-gece main picture{filter:invert(1) hue-rotate(180deg)}" +
      ".mbdn-gece-dugme{position:fixed;right:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:9999;width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;background:#24302a;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25);padding:0}" +
      "html.mbdn-gece .mbdn-gece-dugme{background:#ece8dc;color:#17191a}" +
      ".mbdn-gece-dugme svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}" +
      ".mbdn-kalem .mbdn-gece-dugme{position:static;align-self:flex-end;margin-right:4px}" +
      "@media print{.mbdn-gece-dugme{display:none!important}html.mbdn-gece main{filter:none}html.mbdn-gece,html.mbdn-gece body{background:#fff!important}}";
    doc.head.appendChild(st);
    var AY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>';
    var GUNES = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "mbdn-gece-dugme";
    var uygula = function () {
      var acik = acikMi();
      kok.classList.toggle("mbdn-gece", acik);
      btn.innerHTML = acik ? GUNES : AY;
      btn.title = acik ? "Gündüz modu" : "Gece modu";
      btn.setAttribute("aria-label", btn.title);
    };
    btn.addEventListener("click", function () {
      try { localStorage.setItem(TEMA, JSON.stringify(acikMi() ? "acik" : "koyu")); localStorage.removeItem(GECE); } catch (e) {}
      uygula();
    });
    window.addEventListener("storage", function (e) { if (e.key === TEMA || e.key === GECE) uygula(); });
    if (sistem && sistem.addEventListener) sistem.addEventListener("change", uygula);
    uygula();
    doc.body.appendChild(btn);
  }

  // ---- yazı boyutu: sitedeki Ayarlar → "Notlarda yazı boyutu" (localStorage "mbdn.yazi") ----------
  // Defter stilleri çoğunlukla em/rem kullandığı için kök ve gövde yazı boyutunu oranlamak yeter.
  function yaziKur() {
    var YAZI = "mbdn.yazi", ORAN = { kucuk: 0.9, normal: 1, buyuk: 1.12, cok: 1.25 };
    var kok = doc.documentElement, govde = doc.body;
    var temelKok = parseFloat(getComputedStyle(kok).fontSize) || 16;
    var temelGovde = parseFloat(getComputedStyle(govde).fontSize) || 17;
    var uygula = function () {
      var v = null;
      try { v = JSON.parse(localStorage.getItem(YAZI)); } catch (e) {}
      var f = ORAN[v] || 1;
      kok.style.fontSize = f === 1 ? "" : temelKok * f + "px";
      govde.style.fontSize = f === 1 ? "" : temelGovde * f + "px";
    };
    window.addEventListener("storage", function (e) { if (e.key === YAZI) uygula(); });
    uygula();
  }

  function yazdirmaHazirla() {
    // Bazı defterler formülleri ekrana geldikçe işler (IntersectionObserver). Defterin kendi
    // betiklerinden önce çalıştığımız için gözlemciyi "hepsi hemen görünür" diyen bir sürümle
    // değiştiriyoruz: böylece bütün formüller defterin kendi ayarlarıyla hemen işlenir.
    var Gozlemci = function (cb) { this.cb = cb; };
    Gozlemci.prototype.observe = function (el) {
      var o = this;
      setTimeout(function () { o.cb([{ target: el, isIntersecting: true, intersectionRatio: 1 }], o); }, 0);
    };
    Gozlemci.prototype.unobserve = Gozlemci.prototype.disconnect = function () {};
    Gozlemci.prototype.takeRecords = function () { return []; };
    window.IntersectionObserver = Gozlemci;

    // Çözümler: notlardakiler hep açık; test ve vizelerdekiler yalnızca &cozum=1 ise.
    var cozum = params.get("cozum") === "1", B = C.B || {};
    hepsi("section.sheet").forEach(function (s) {
      var b = B[s.id] || C.b;
      hepsi("details", s).forEach(function (d) {
        if (cozum || b === "notlar" || b === "formul") d.open = true;
        else d.classList.add("mbdn-yazdirma");
      });
    });
    if (params.get("ad")) doc.title = params.get("ad");

    var st = doc.createElement("style");
    st.textContent =
      "#side,#menuBtn,.mbdn-yazdirma{display:none!important}" +
      "main{margin:0 auto!important;max-width:920px}" +
      ".mbdn-bant{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 16px;padding:10px 16px;background:#103b24;color:#fff;font:500 14px/1.4 system-ui,-apple-system,sans-serif;text-align:center}" +
      ".mbdn-bant button{font:600 14px/1 system-ui,sans-serif;padding:9px 14px;border-radius:999px;border:0;background:#3ddc84;color:#04130a;cursor:pointer}" +
      ".mbdn-bant button:disabled{opacity:.6;cursor:wait}" +
      "@media print{" +
        "@page{margin:12mm 11mm}" +
        ".mbdn-bant{display:none!important}" +
        "html,body{background:#fff!important}" +
        "main{max-width:none!important;padding:0!important;margin:0!important}" +
        "section.sheet{box-shadow:none!important;margin:0!important;border-radius:0!important}" +
        // Sayfalar (konu, çözümlü sorular, özet…) arka arkaya akar: her birini yeni kâğıttan başlatmak
        // kısa sayfalarda ya da bir iki satır taşınca neredeyse boş kâğıtlar bırakıyordu.
        "section.sheet+section.sheet{margin-top:9mm!important}" +
        // Üstteki etiket (.tab) sayfanın dışına taşmasın; yoksa bir parçası önceki kâğıdın dibinde kalıyor.
        "section.sheet .tab{position:relative!important;top:0!important;left:0!important;display:inline-block;margin:0 0 3mm}" +
        "h1,h2,h3,h4,.tab{break-after:avoid}" +
        // Safari PDF'e çevirirken saydam geçişli (transparent → renk) vurguları siyah basıyor:
        // aynı görünüm saydamlıksız, boyutlu düz bir şeritle.
        "h3.ch{display:block!important;width:fit-content;background:linear-gradient(var(--yellow-soft),var(--yellow-soft)) no-repeat left bottom/100% 38%!important}" +
        ".hl{background:linear-gradient(var(--yellow),var(--yellow)) no-repeat left bottom/100% 45%!important}" +
        "details>summary{list-style:none}details>summary::-webkit-details-marker{display:none}" +
        "*{-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
      "}";
    doc.head.appendChild(st);

    var bant = doc.createElement("div");
    bant.className = "mbdn-bant";
    bant.innerHTML = "<span>Sayfa hazırlanıyor… Formüller işleniyor.</span><button type=\"button\" disabled>Yazdır / PDF olarak kaydet</button>";
    doc.body.insertBefore(bant, doc.body.firstChild);
    var btn = bant.querySelector("button");
    btn.addEventListener("click", function () { window.print(); });
    window.addEventListener("load", function () {
      var hazir = function () {
        bant.firstChild.innerHTML = "Yazdırma penceresinde hedef olarak <b>PDF olarak kaydet</b>i seç. " +
          "iPad/iPhone'da: Yazdır → önizlemeyi iki parmakla büyüt → Paylaş → <b>Dosyalar'a Kaydet</b>.";
        btn.disabled = false;
        if (params.get("otomatik") !== "0") window.print();
      };
      // Bazı defterler formülleri sayfa açıldıktan sonra konu konu işler; Safari bu bitmeden
      // yazdırırsa işlenmemiş formüller boş çıkar. Hepsi işlenene kadar bekle (en çok ~20 sn),
      // kalan olursa kendimiz işleyelim.
      var islenmemis = function () {
        return hepsi(".mx").filter(function (e) { return !e.classList.contains("r") && !e.querySelector(".katex"); });
      };
      var formulBekle = function (n) {
        var kalan = islenmemis();
        if (kalan.length && n < 130) {
          bant.firstChild.textContent = "Formüller işleniyor… (" + kalan.length + " kaldı)";
          return setTimeout(function () { formulBekle(n + 1); }, 150);
        }
        if (kalan.length && window.katex) {
          var M = { "\\R": "\\mathbb{R}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\N": "\\mathbb{N}", "\\C": "\\mathbb{C}", "\\eps": "\\varepsilon" };
          kalan.forEach(function (e) {
            try { katex.render(e.textContent, e, { displayMode: e.classList.contains("d"), throwOnError: false, strict: false, macros: M }); } catch (err) {}
            e.classList.add("r");
          });
        }
        setTimeout(hazir, 700);
      };
      var yaziTipi = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
      yaziTipi.then(function () { formulBekle(0); });
    });
  }

  function vizeHazirla() {
    var bolum = doc.querySelector(".mbdn-vize");
    if (!bolum) return;
    // Bazı defterler formülleri ekrana geldikçe işler; vize kısa olduğu için hepsini hemen işle
    // (yoksa yazdırırken ekrana gelmemiş formüller ham kod olarak çıkar).
    window.addEventListener("load", function () {
      if (!window.katex) return;
      hepsi(".mx", bolum).forEach(function (el) {
        if (el.querySelector(".katex")) return;
        try {
          katex.render(el.textContent, el, { displayMode: el.classList.contains("d"), throwOnError: false, strict: false,
            macros: { "\\R": "\\mathbb{R}", "\\eps": "\\varepsilon", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}" } });
        } catch (e) {}
        el.classList.add("r");
      });
    });
    var istenen = (params.get("soru") || "").split(",").filter(Boolean);
    var bloklar = {};
    hepsi(".mbdn-soru", bolum).forEach(function (b) { bloklar[b.getAttribute("data-id")] = b; b.remove(); });
    var sira = istenen.length ? istenen : Object.keys(bloklar);
    var toplam = 0, n = 0;
    sira.forEach(function (id) {
      var b = bloklar[id];
      if (!b) return;
      n++;
      toplam += +b.getAttribute("data-puan") || 0;
      // numarayı yenile: .qn ya da Cebir'deki "Q2)" başlığı
      var ilk = b.querySelector(".qn, p.part");
      if (ilk && ilk.classList.contains("qn")) ilk.textContent = n + ".";
      else if (ilk) ilk.textContent = "Soru " + n;
      else {
        var e = doc.createElement("p");
        e.className = "part";
        e.textContent = "Soru " + n;
        b.insertBefore(e, b.firstChild);
      }
      bolum.appendChild(b);
    });
    var baslik = bolum.querySelector("h2.title");
    if (baslik) baslik.textContent = params.get("baslik") || "Vize";
    var bas = bolum.querySelector(".mbdn-vize-bas");
    if (bas) {
      var parca = [n + " soru", toplam + " puan"];
      if (params.get("sure")) parca.push("Süre: " + params.get("sure") + " dk");
      bas.innerHTML = parca.map(function (x) { return "<span>" + x + "</span>"; }).join("");
    }
    var arac = doc.createElement("div");
    arac.className = "mbdn-vize-arac";
    var btn = doc.createElement("button");
    btn.type = "button";
    btn.textContent = "Tüm çözümleri aç";
    btn.addEventListener("click", function () {
      var ac = btn.getAttribute("aria-pressed") !== "true";
      hepsi("details.mbdn-cozum").forEach(function (d) { d.open = ac; });
      btn.setAttribute("aria-pressed", String(ac));
      btn.textContent = ac ? "Tüm çözümleri kapat" : "Tüm çözümleri aç";
    });
    arac.appendChild(btn);
    if (bas) bas.insertAdjacentElement("afterend", arac);
    var st = doc.createElement("style");
    st.textContent =
      "#side,#menuBtn{display:none!important}" +
      "main{margin:0 auto!important;max-width:960px;padding:28px 18px 80px!important}" +
      ".mbdn-soru{margin:18px 0 26px}" +
      ".mbdn-soru>details.mbdn-cozum{margin-top:10px}" +
      ".mbdn-vize-arac{display:flex;justify-content:flex-end;margin:10px 0 4px}" +
      ".mbdn-vize-arac button{font:600 14px/1 system-ui,sans-serif;padding:9px 14px;border-radius:999px;cursor:pointer;border:2px solid #1f9d55;background:transparent;color:#17733f}" +
      ".mbdn-vize-arac button[aria-pressed=true]{background:#1f9d55;color:#fff}" +
      "@media print{.mbdn-vize-arac,details.mbdn-cozum{display:none!important}}";
    doc.head.appendChild(st);
    if (params.get("baslik")) doc.title = params.get("baslik");
  }
})();

/*
 * Gün etiketleri (<span class="gun">30 Kasım</span>) yalnızca güncel dersler için görünür:
 * bu hafta ve geçen hafta (pazartesi başlar; sitedeki "Bu hafta" sayfasıyla aynı aralık).
 * Daha eski etiketler gizlenir; kaynakta durur, çünkü defter-hazirla.py o günün bölümlerini onlardan okur.
 */
(function () {
  "use strict";
  var AY = { "ocak": 0, "şubat": 1, "mart": 2, "nisan": 3, "mayıs": 4, "haziran": 5, "temmuz": 6,
    "ağustos": 7, "eylül": 8, "ekim": 9, "kasım": 10, "aralık": 11 };
  function uygula() {
    var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    var pzt = new Date(bugun); pzt.setDate(pzt.getDate() - ((pzt.getDay() + 6) % 7));
    var bas = new Date(pzt); bas.setDate(bas.getDate() - 7);
    var son = new Date(pzt); son.setDate(son.getDate() + 7);
    var etiketler = document.querySelectorAll(".gun");
    for (var i = 0; i < etiketler.length; i++) {
      var e = etiketler[i];
      var m = /(\d{1,2})\s+([^\s·,]+)/.exec(e.textContent);
      var ay = m ? AY[m[2].toLocaleLowerCase("tr")] : undefined;
      if (ay === undefined) continue;
      var t = new Date(bugun.getFullYear(), ay, +m[1]);
      // Yıl yazılmadığı için: bugünden çok sonraya düşen tarih geçen yıla aittir (ör. ocakta "30 Kasım").
      if (t - bugun > 60 * 864e5) t.setFullYear(t.getFullYear() - 1);
      if (t < bas || t >= son) e.style.display = "none";
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", uygula);
  else uygula();
})();

/*
 * Telefonda yana kayma olmasın: geniş formül ve tablolar sayfayı genişletmek yerine kendi içinde kaydırılır.
 *  - tablolar kendi kutusunda yatay kaydırılır
 *  - .steps (Adım | açıklama) dar ekranda alt alta dizilir, uzun adım adları kırılır
 *  - satır içi formül (.mx ya da $…$) bulunduğu satırdan genişse ayrı satıra alınır ve kendi içinde kaydırılır
 */
(function () {
  "use strict";
  var doc = document;
  var st = doc.createElement("style");
  st.textContent =
    // Henüz işlenmemiş formülün ham metni (KaTeX ekrana yaklaşınca işler) satırı taşırmasın.
    ".mx:not(:has(.katex)){word-break:break-all}" +
    ".mx-genis{display:block!important;max-width:100%;overflow-x:auto;overflow-y:hidden;margin:.35em 0;padding-bottom:2px;text-align:left}" +
    // Her ekranda: iki sütunlu özet kutuları ve uzun adım adları sayfayı genişletmesin.
    ".cheat>*{min-width:0}.cheat table{display:block;max-width:100%;overflow-x:auto}" +
    ".steps>b{max-width:22em;white-space:normal!important}" +
    // Uzun, boşluksuz metin (ör. henüz işlenmemiş $…$ formülü) satırı taşırmasın; normal kelimeler etkilenmez.
    "section.sheet{overflow-wrap:anywhere}" +
    "@media (max-width:760px){" +
      "main table,section.sheet table{display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}" +
      ".steps{grid-template-columns:minmax(0,1fr)!important}" +
      ".cheat{grid-template-columns:minmax(0,1fr)!important}.cheat>*{min-width:0}" +
      ".steps>*{min-width:0}.steps>b{white-space:normal!important}" +
      "img,svg,figure,video,canvas{max-width:100%}" +
    "}" +
    "@media print{.mx-genis{overflow:visible}}";
  doc.head.appendChild(st);

  // Formül zaten kendi içinde kayan bir kutudaysa (tablo, .mathblock, .steps, .pq …) sayfayı taşırmaz.
  function kapsaniyor(e) {
    for (var p = e.parentElement; p && p !== doc.body; p = p.parentElement) {
      if (p.tagName === "TABLE" || p.tagName === "TD" || p.tagName === "TH") return true;
      var o = getComputedStyle(p).overflowX;
      if (o !== "visible" && o !== "clip") return true;
    }
    return false;
  }
  var bekleyen = null;
  function denetle() {
    bekleyen = null;
    var adaylar = doc.querySelectorAll(".mx:not(.d):not(.mx-genis), .katex:not(.mx .katex):not(.katex-display .katex):not(.mx-genis)");
    var genis = [];
    for (var i = 0; i < adaylar.length; i++) {
      var e = adaylar[i];
      if (!e.querySelector || (e.classList.contains("mx") && !e.querySelector(".katex"))) continue;  // henüz işlenmemiş
      var r = e.getBoundingClientRect();
      if (!r.width) continue;
      // Yalnızca kutusunun ya da sayfa kâğıdının sağ kenarını gerçekten aşanlar.
      var sayfa = e.closest(".box, section.sheet") || doc.body;
      var sr = sayfa.getBoundingClientRect(), scs = getComputedStyle(sayfa);
      var sag = Math.min(doc.documentElement.clientWidth, sr.right - parseFloat(scs.paddingRight || 0));
      if (r.right > sag + 1 && !kapsaniyor(e)) genis.push(e);
    }
    for (var j = 0; j < genis.length; j++) genis[j].classList.add("mx-genis");
  }
  function planla() { if (!bekleyen) bekleyen = setTimeout(denetle, 150); }
  // KaTeX formülleri sonradan (kaydırdıkça) işlediği için değişiklikleri izle.
  new MutationObserver(planla).observe(doc.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", planla);
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", planla); else planla();
})();
