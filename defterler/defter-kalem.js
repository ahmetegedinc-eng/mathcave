/*
 * Defter kalemi — her defter dosyasına araclar/defter-hazirla.py tarafından eklenir (elle yazılır).
 *
 *  - Sağ alttaki ✎ düğmesi kalemi açar: kalem, fosforlu kalem, silgi, çizgi, dikdörtgen, elips,
 *    renk ve kalınlık, geri al, sayfayı temizle, çizimleri gizle.
 *  - Her sayfanın (section.sheet) üstünde bir SVG katmanı vardır; çizimler sayfaya göre
 *    (sayfa genişliğine oranla) saklanır, bu yüzden ekran boyu değişse de yerinde kalır ve yazdırılır.
 *  - Kayıt: localStorage "mbdn.cizim" = { <ders kodu>: { <sayfa id>: { z: ms, c: [çizgi] } } }
 *      çizgi = { a: k|f|l|r|o (kalem, fosforlu, çizgi, dikdörtgen, elips), r: renk, w: kalınlık, p: [x,y,…] }
 *      x, y ve w sayfa genişliğinin 1/10000'i cinsinden tam sayılardır.
 *    Hesap açıksa js/hesap.js bu kaydı hesaba eşitler (sayfa sayfa, en son değişen kazanır).
 *  - iPad: Apple Pencil bir kez kullanılınca parmak sayfayı kaydırır, yalnızca kalem çizer.
 *  - ?yazdir=1 ile açılınca çizimler yalnızca &cizim=1 varsa gösterilir.
 */
(function () {
  "use strict";
  var C = window.MBDN || {};
  if (!C.k || C.b === "vize") return;
  var doc = document;
  var sayfalar = [].slice.call(doc.querySelectorAll("section.sheet"));
  if (!sayfalar.length) return;
  var params = new URLSearchParams(location.search);
  var yazdirma = !!params.get("yazdir");
  if (yazdirma && params.get("cizim") !== "1") return;

  var ANAHTAR = "mbdn.cizim", AYAR = "mbdn.kalem", NS = "http://www.w3.org/2000/svg", O = 10000;
  var KALEM_RENK = ["#1d1d1f", "#1e5fd6", "#d93636", "#1f9d55", "#8a3ffc"];
  var FOSFOR_RENK = ["#ffd400", "#7ee081", "#ff8fc7", "#7cc7ff"];
  var KALINLIK = { k: [1.6, 3, 6], f: [12, 20, 30] }; // ekranda piksel (sayfa ~800 px genişken)

  // ---------- kayıt ----------
  function tumu() { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; } }
  var veri = {};
  function yukle() {
    var d = tumu()[C.k] || {};
    veri = {};
    sayfalar.forEach(function (s) { veri[s.id] = (d[s.id] && d[s.id].c) ? d[s.id].c.slice() : []; });
  }
  yukle();
  var bekleyen = {}, kayitZaman = null;
  function kaydet(id) {
    bekleyen[id] = 1;
    clearTimeout(kayitZaman);
    kayitZaman = setTimeout(yaz, 300);
  }
  function yaz() {
    var t = tumu(), ders = t[C.k] || (t[C.k] = {});
    Object.keys(bekleyen).forEach(function (id) { ders[id] = { z: Date.now(), c: veri[id] || [] }; });
    bekleyen = {};
    var metin = JSON.stringify(t);
    try { localStorage.setItem(ANAHTAR, metin); } catch (e) {
      uyari("Çizim kaydedilemedi: tarayıcının depolama alanı dolu. Eski çizimlerden bazılarını sil.");
      return;
    }
    if (metin.length > 3e6) uyari("Çizimlerin çok yer kaplamaya başladı (" + (metin.length / 1e6).toFixed(1) + " MB). Gerekmeyenleri silersen kayıt hızlı kalır.");
  }
  window.addEventListener("pagehide", function () { if (Object.keys(bekleyen).length) yaz(); });
  window.addEventListener("storage", function (e) {
    if (e.key !== ANAHTAR || aktif || Object.keys(bekleyen).length) return;
    yukle(); geriAl = []; hepsiniCiz();
  });

  var ayar = (function () { try { return JSON.parse(localStorage.getItem(AYAR)) || {}; } catch (e) { return {}; } })();
  var arac = ayar.a || "k", kalemRenk = ayar.r || KALEM_RENK[0], fosforRenk = ayar.f || FOSFOR_RENK[0], boy = ayar.b != null ? ayar.b : 1;
  function ayarYaz() { try { localStorage.setItem(AYAR, JSON.stringify({ a: arac, r: kalemRenk, f: fosforRenk, b: boy })); } catch (e) {} }

  // ---------- çizim katmanları ----------
  var katman = {};
  sayfalar.forEach(function (s) {
    if (getComputedStyle(s).position === "static") s.style.position = "relative";
    var svg = doc.createElementNS(NS, "svg");
    svg.setAttribute("class", "mbdn-cizim");
    svg.setAttribute("preserveAspectRatio", "xMinYMin meet");
    svg.setAttribute("aria-hidden", "true");
    s.appendChild(svg);
    katman[s.id] = svg;
    olcu(s);
    svg.addEventListener("pointerdown", function (e) { basla(e, s); });
    svg.addEventListener("pointermove", function (e) { surdur(e, s); });
    svg.addEventListener("pointerup", function (e) { bitir(e, s); });
    svg.addEventListener("pointercancel", function (e) { bitir(e, s); });
  });
  function olcu(s) {
    var w = s.offsetWidth || 1;
    katman[s.id].setAttribute("viewBox", "0 0 " + O + " " + Math.max(1, Math.round(s.offsetHeight / w * O)));
  }
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (g) { g.forEach(function (x) { olcu(x.target); }); });
    sayfalar.forEach(function (s) { ro.observe(s); });
  } else window.addEventListener("resize", function () { sayfalar.forEach(olcu); });

  function yolMetni(c) {
    var p = c.p;
    if (c.a === "l") return "M" + p[0] + " " + p[1] + "L" + p[2] + " " + p[3];
    if (c.a === "r") return "M" + p[0] + " " + p[1] + "H" + p[2] + "V" + p[3] + "H" + p[0] + "Z";
    if (c.a === "o") {
      var rx = Math.abs(p[2] - p[0]) / 2, ry = Math.abs(p[3] - p[1]) / 2;
      var cx = (p[0] + p[2]) / 2, cy = (p[1] + p[3]) / 2;
      return "M" + (cx - rx) + " " + cy + "a" + rx + " " + ry + " 0 1 0 " + 2 * rx + " 0a" + rx + " " + ry + " 0 1 0 " + -2 * rx + " 0";
    }
    if (p.length <= 2) return "M" + p[0] + " " + p[1] + "l1 0";
    var d = "M" + p[0] + " " + p[1];
    for (var i = 2; i < p.length - 2; i += 2) {
      d += "Q" + p[i] + " " + p[i + 1] + " " + Math.round((p[i] + p[i + 2]) / 2) + " " + Math.round((p[i + 1] + p[i + 3]) / 2);
    }
    return d + "L" + p[p.length - 2] + " " + p[p.length - 1];
  }
  function yolYap(c) {
    var el = doc.createElementNS(NS, "path");
    el.setAttribute("d", yolMetni(c));
    el.setAttribute("fill", "none");
    el.setAttribute("stroke", c.r);
    el.setAttribute("stroke-width", c.w);
    el.setAttribute("stroke-linecap", c.a === "f" ? "butt" : "round");
    el.setAttribute("stroke-linejoin", "round");
    if (c.a === "f") el.setAttribute("class", "f");
    el._c = c;
    return el;
  }
  function sayfayiCiz(id) {
    var svg = katman[id];
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var parca = doc.createDocumentFragment();
    // Fosforlu kalem altta kalsın: yazının üstünü kapatmasın.
    veri[id].forEach(function (c) { if (c.a === "f") parca.appendChild(yolYap(c)); });
    veri[id].forEach(function (c) { if (c.a !== "f") parca.appendChild(yolYap(c)); });
    svg.appendChild(parca);
  }
  function hepsiniCiz() { sayfalar.forEach(function (s) { sayfayiCiz(s.id); }); }
  hepsiniCiz();

  // ---------- kalem ----------
  var acik = false, aktif = null, kaydir = null, silgiBasili = false, kalemGoruldu = false;
  var geriAl = []; // { id, ekle: çizgi } | { id, sil: çizgi, i } | { id, eski: [çizgiler] }

  function nokta(e, s) {
    var r = s.getBoundingClientRect(), w = r.width || 1;
    return [Math.round((e.clientX - r.left) / w * O), Math.round((e.clientY - r.top) / w * O)];
  }
  // Ekrandaki piksel kalınlığını sayfa genişliğine oranlı birime çevirir.
  function birim(s, px) { return Math.max(1, Math.round(px / (s.offsetWidth || 800) * O)); }

  function basla(e, s) {
    if (!acik) return;
    if (e.pointerType === "pen") kalemGoruldu = true;
    var svg = katman[s.id];
    if (e.pointerType === "touch" && kalemGoruldu) {
      // Apple Pencil kullanılıyor: parmak sayfayı kaydırır.
      kaydir = { x: e.clientX, y: e.clientY, id: e.pointerId };
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch (x) {}
    if (arac === "s") { silgiBasili = true; sil(e); return; }
    var p = nokta(e, s);
    var c = {
      a: arac,
      r: arac === "f" ? fosforRenk : kalemRenk,
      w: birim(s, KALINLIK[arac === "f" ? "f" : "k"][boy]),
      p: arac === "k" || arac === "f" ? p : [p[0], p[1], p[0], p[1]],
    };
    var el = yolYap(c);
    if (c.a === "f") svg.insertBefore(el, svg.firstChild); else svg.appendChild(el);
    aktif = { s: s, c: c, el: el, x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function surdur(e, s) {
    if (kaydir && e.pointerId === kaydir.id) {
      window.scrollBy(kaydir.x - e.clientX, kaydir.y - e.clientY);
      kaydir.x = e.clientX; kaydir.y = e.clientY;
      return;
    }
    if (silgiBasili) { sil(e); return; }
    if (!aktif || e.pointerId !== aktif.id) return;
    e.preventDefault();
    var c = aktif.c;
    if (c.a === "k" || c.a === "f") {
      var olaylar = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      if (!olaylar.length) olaylar = [e];
      olaylar.forEach(function (o) {
        if (Math.abs(o.clientX - aktif.x) + Math.abs(o.clientY - aktif.y) < 2) return;
        aktif.x = o.clientX; aktif.y = o.clientY;
        var p = nokta(o, aktif.s);
        c.p.push(p[0], p[1]);
      });
    } else {
      var q = nokta(e, aktif.s);
      c.p[2] = q[0]; c.p[3] = q[1];
    }
    aktif.el.setAttribute("d", yolMetni(c));
  }
  function bitir(e) {
    if (kaydir && e.pointerId === kaydir.id) { kaydir = null; return; }
    if (silgiBasili) { silgiBasili = false; return; }
    if (!aktif || e.pointerId !== aktif.id) return;
    var c = aktif.c, id = aktif.s.id, sekil = c.a === "l" || c.a === "r" || c.a === "o";
    if (sekil && Math.abs(c.p[2] - c.p[0]) + Math.abs(c.p[3] - c.p[1]) < 40) {
      aktif.el.remove(); // tıklama: boş şekil kaydedilmez
    } else {
      veri[id].push(c);
      geriAl.push({ id: id, ekle: c });
      kaydet(id);
    }
    aktif = null;
  }
  function sil(e) {
    var silinen = false;
    [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].forEach(function (d) {
      var el = doc.elementFromPoint(e.clientX + d[0], e.clientY + d[1]);
      if (!el || el.tagName.toLowerCase() !== "path" || !el._c) return;
      var svg = el.ownerSVGElement, id = svg && svg.parentNode && svg.parentNode.id;
      if (!id || !veri[id]) return;
      var i = veri[id].indexOf(el._c);
      if (i < 0) return;
      veri[id].splice(i, 1);
      geriAl.push({ id: id, sil: el._c, i: i });
      el.remove();
      kaydet(id);
      silinen = true;
    });
    return silinen;
  }
  function geriAlYap() {
    var x = geriAl.pop();
    if (!x) return;
    if (x.ekle) { var i = veri[x.id].indexOf(x.ekle); if (i >= 0) veri[x.id].splice(i, 1); }
    else if (x.sil) veri[x.id].splice(Math.min(x.i, veri[x.id].length), 0, x.sil);
    else if (x.eski) veri[x.id] = x.eski;
    sayfayiCiz(x.id);
    kaydet(x.id);
  }
  function gorunenSayfa() {
    var h = window.innerHeight, en = null, enIyi = -1;
    sayfalar.forEach(function (s) {
      var r = s.getBoundingClientRect();
      var gorunen = Math.min(r.bottom, h) - Math.max(r.top, 0);
      if (gorunen > enIyi) { enIyi = gorunen; en = s; }
    });
    return en;
  }
  function temizle() {
    var s = gorunenSayfa();
    if (!s || !veri[s.id].length) { uyari("Ekrandaki sayfada çizim yok."); return; }
    if (!confirm("Ekrandaki sayfadaki bütün çizimler silinsin mi? (Geri al ile geri getirebilirsin.)")) return;
    geriAl.push({ id: s.id, eski: veri[s.id] });
    veri[s.id] = [];
    sayfayiCiz(s.id);
    kaydet(s.id);
  }

  // ---------- araç çubuğu ----------
  var IKON = {
    kalem: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    fosfor: '<path d="M9 15l-3 3h5l1-1"/><path d="M8 13l7-9 5 4-7 9z"/>',
    silgi: '<path d="M8 20h12"/><path d="M5 16l9-11 6 5-8 10H9z"/>',
    cizgi: '<path d="M5 19L19 5"/>',
    dortgen: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
    elips: '<ellipse cx="12" cy="12" rx="8" ry="6"/>',
    geri: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
    cop: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    goz: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    kapat: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  var svgIkon = function (ad) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IKON[ad] + "</svg>"; };
  var ARACLAR = [["k", "kalem", "Kalem"], ["f", "fosfor", "Fosforlu kalem"], ["s", "silgi", "Silgi (dokunduğun çizgiyi siler)"],
    ["l", "cizgi", "Çizgi"], ["r", "dortgen", "Dikdörtgen"], ["o", "elips", "Elips"]];

  var stil = doc.createElement("style");
  stil.textContent =
    ".mbdn-cizim{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:30;mix-blend-mode:multiply}" +
    ".mbdn-cizim path{pointer-events:none}.mbdn-cizim path.f{opacity:.42}" +
    "body.mbdn-kalem-acik .mbdn-cizim{pointer-events:all;touch-action:none;cursor:crosshair}" +
    "body.mbdn-kalem-acik.mbdn-silgi .mbdn-cizim{cursor:cell}" +
    "body.mbdn-kalem-acik.mbdn-silgi .mbdn-cizim path{pointer-events:visibleStroke}" +
    "body.mbdn-kalem-acik{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "body.mbdn-cizim-gizli .mbdn-cizim{display:none}" +
    ".mbdn-kalem{position:fixed;right:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:9999;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font:500 13px/1.2 system-ui,-apple-system,sans-serif}" +
    ".mbdn-kalem button{display:inline-flex;align-items:center;justify-content:center;border:0;cursor:pointer;background:transparent;color:#24302a;padding:0}" +
    ".mbdn-kalem svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}" +
    ".mbdn-kalem-ac{width:48px;height:48px;border-radius:50%;background:#1f9d55!important;color:#fff!important;box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
    ".mbdn-kalem-ac svg{width:22px;height:22px}" +
    ".mbdn-kalem-panel{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:4px;max-width:calc(100vw - 28px);padding:6px;border-radius:14px;background:#fffef8;border:1px solid #d7dccf;box-shadow:0 6px 22px rgba(0,0,0,.18)}" +
    ".mbdn-kalem-panel[hidden]{display:none}" +
    ".mbdn-kalem-panel .ar{width:36px;height:36px;border-radius:9px}" +
    ".mbdn-kalem-panel .ar:hover{background:#eef3ea}" +
    ".mbdn-kalem-panel .ar[aria-pressed=true]{background:#1f9d55;color:#fff}" +
    ".mbdn-kalem-panel .ayr{width:1px;height:24px;background:#d7dccf;margin:0 3px}" +
    ".mbdn-kalem-panel .rk{width:22px;height:22px;border-radius:50%;margin:0 2px;border:2px solid #fff;box-shadow:0 0 0 1px #c5cbbf}" +
    ".mbdn-kalem-panel .rk[aria-pressed=true]{box-shadow:0 0 0 2px #24302a}" +
    ".mbdn-kalem-panel .by{width:30px;height:30px;border-radius:8px}" +
    ".mbdn-kalem-panel .by span{display:block;border-radius:9px;background:#24302a;width:14px}" +
    ".mbdn-kalem-panel .by[aria-pressed=true]{background:#e3efe6}" +
    ".mbdn-kalem-uyari{max-width:min(340px,calc(100vw - 28px));padding:8px 12px;border-radius:10px;background:#2b2b2b;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
    ".mbdn-kalem-uyari[hidden],.mbdn-kalem[hidden]{display:none}" +
    "@media print{.mbdn-kalem{display:none!important}.mbdn-cizim{mix-blend-mode:normal}}";
  doc.head.appendChild(stil);

  var kutu = doc.createElement("div");
  kutu.className = "mbdn-kalem";
  kutu.innerHTML =
    '<div class="mbdn-kalem-uyari" role="status" hidden></div>' +
    '<div class="mbdn-kalem-panel" role="toolbar" aria-label="Kalem araçları" hidden>' +
      ARACLAR.map(function (a) { return '<button type="button" class="ar" data-arac="' + a[0] + '" title="' + a[2] + '" aria-label="' + a[2] + '">' + svgIkon(a[1]) + "</button>"; }).join("") +
      '<span class="ayr"></span><span class="renkler"></span><span class="ayr"></span>' +
      [0, 1, 2].map(function (i) { return '<button type="button" class="by" data-boy="' + i + '" title="' + ["İnce", "Orta", "Kalın"][i] + '" aria-label="' + ["İnce", "Orta", "Kalın"][i] + '"><span style="height:' + [2, 4, 7][i] + 'px"></span></button>'; }).join("") +
      '<span class="ayr"></span>' +
      '<button type="button" class="ar" data-is="geri" title="Geri al" aria-label="Geri al">' + svgIkon("geri") + "</button>" +
      '<button type="button" class="ar" data-is="temizle" title="Ekrandaki sayfanın çizimlerini temizle" aria-label="Sayfayı temizle">' + svgIkon("cop") + "</button>" +
      '<button type="button" class="ar" data-is="gizle" title="Çizimleri gizle / göster" aria-label="Çizimleri gizle">' + svgIkon("goz") + "</button>" +
    "</div>" +
    '<button type="button" class="mbdn-kalem-ac" title="Kalem" aria-label="Kalemi aç" aria-expanded="false">' + svgIkon("kalem") + "</button>";
  doc.body.appendChild(kutu);
  var panel = kutu.querySelector(".mbdn-kalem-panel"), ac = kutu.querySelector(".mbdn-kalem-ac"), uyariKutu = kutu.querySelector(".mbdn-kalem-uyari");
  // defter-ek.js'in gece modu düğmesi kalem düğmesinin üstünde dursun (üst üste binmesin).
  var gece = doc.querySelector(".mbdn-gece-dugme");
  if (gece) kutu.insertBefore(gece, ac);

  var uyariZaman = null;
  function uyari(m) {
    uyariKutu.textContent = m;
    uyariKutu.hidden = false;
    clearTimeout(uyariZaman);
    uyariZaman = setTimeout(function () { uyariKutu.hidden = true; }, 6000);
  }
  function paneliCiz() {
    [].forEach.call(panel.querySelectorAll("[data-arac]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.arac === arac)); });
    [].forEach.call(panel.querySelectorAll("[data-boy]"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.boy === boy)); });
    var renkler = arac === "f" ? FOSFOR_RENK : KALEM_RENK, secili = arac === "f" ? fosforRenk : kalemRenk;
    var yer = panel.querySelector(".renkler");
    yer.innerHTML = arac === "s" ? "" : renkler.map(function (r) {
      return '<button type="button" class="rk" data-renk="' + r + '" style="background:' + r + '" aria-pressed="' + (r === secili) + '" title="Renk" aria-label="Renk ' + r + '"></button>';
    }).join("");
    doc.body.classList.toggle("mbdn-silgi", arac === "s");
  }
  function kalemAc(durum) {
    acik = durum;
    panel.hidden = !acik;
    doc.body.classList.toggle("mbdn-kalem-acik", acik);
    ac.setAttribute("aria-expanded", String(acik));
    ac.setAttribute("aria-label", acik ? "Kalemi kapat" : "Kalemi aç");
    ac.title = acik ? "Kalemi kapat (bağlantılara tıklamak için)" : "Kalem";
    ac.innerHTML = svgIkon(acik ? "kapat" : "kalem");
    if (acik) { doc.body.classList.remove("mbdn-cizim-gizli"); paneliCiz(); }
  }
  ac.addEventListener("click", function () { kalemAc(!acik); });
  panel.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.arac) arac = b.dataset.arac;
    else if (b.dataset.boy) boy = +b.dataset.boy;
    else if (b.dataset.renk) { if (arac === "f") fosforRenk = b.dataset.renk; else kalemRenk = b.dataset.renk; }
    else if (b.dataset.is === "geri") return geriAlYap();
    else if (b.dataset.is === "temizle") return temizle();
    else if (b.dataset.is === "gizle") {
      var gizli = doc.body.classList.toggle("mbdn-cizim-gizli");
      if (gizli) kalemAc(false);
      return;
    }
    ayarYaz();
    paneliCiz();
  });
  doc.addEventListener("keydown", function (e) {
    if (!acik) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); geriAlYap(); }
    if (e.key === "Escape") kalemAc(false);
  });
  if (yazdirma) kutu.hidden = true;
})();
