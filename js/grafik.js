/*
 * Grafik çizici — fonksiyon, x = g(y), kutupsal, parametrik, nokta, kapalı eğri,
 * seviye eğrileri, eğim alanı (+ tıklanınca RK4 çözüm eğrisi), kaydırıcılar.
 *
 *   Grafik.kur(kokEleman, { durum, degisti })  →  { yokEt() }
 */
const Grafik = (() => {
  const RENKLER = ["#3ddc84", "#4fc3f7", "#ff8a65", "#f06292", "#ffd54f", "#b39ddb", "#80cbc4", "#e57373"];
  const IKI_PI = 2 * Math.PI;

  const TUR_ADI = {
    acik: "fonksiyon · y = f(x)",
    acikY: "fonksiyon · x = g(y)",
    kutupsal: "kutupsal · r = f(θ)",
    parametrik: "parametrik · (x(t), y(t))",
    nokta: "nokta",
    kapali: "kapalı eğri",
    seviye: "seviye eğrileri · z = f(x, y)",
    egim: "eğim alanı · y' = f(x, y)",
    atama: "kaydırıcı",
  };

  const ORNEKLER = [
    { grup: "Genel", ad: "sin x ve Taylor polinomu", satirlar: ["y = sin(x)", "y = x - x^3/6 + x^5/120"] },
    { grup: "Genel", ad: "a·sin(bx) (kaydırıcılı)", satirlar: ["y = a sin(b x)", "a = 2", "b = 1"] },
    { grup: "Genel", ad: "sin(x)/x", satirlar: ["y = sin(x)/x"] },
    { grup: "Matematik Analiz 3", ad: "Eyer yüzeyi: z = x² − y²", satirlar: ["z = x^2 - y^2"] },
    { grup: "Matematik Analiz 3", ad: "İki yol testi: z = xy/(x² + y²)", satirlar: ["z = x y/(x^2 + y^2)"] },
    { grup: "Matematik Analiz 3", ad: "Tepe ve çukur: z = x·e^(−x²−y²)", satirlar: ["z = 3x exp(-(x^2 + y^2)/2)"] },
    { grup: "Matematik Analiz 3", ad: "Descartes yaprağı (kapalı)", satirlar: ["x^3 + y^3 = 3 x y"] },
    { grup: "Diferansiyel Denklemler 1", ad: "Eğim alanı: y' = x − y", satirlar: ["y' = x - y"], baslangic: [[[-2, 2], [0, -1], [1, 3]]] },
    { grup: "Diferansiyel Denklemler 1", ad: "Lojistik: y' = y(1 − y)", satirlar: ["y' = y (1 - y)"], baslangic: [[[-3, 0.1], [-3, 1.6], [0, -0.05]]], gorunum: { cx: 1, cy: 0.5, olcek: 70 } },
    { grup: "Diferansiyel Denklemler 1", ad: "Eğri ailesi: y = c·e^(−x²)", satirlar: ["y = c exp(-x^2)", "c = 1"] },
    { grup: "Analitik Geometri 1", ad: "Kardiyoid: r = 1 + cos θ", satirlar: ["r = 1 + cos(θ)"] },
    { grup: "Analitik Geometri 1", ad: "Gül eğrisi: r = cos 3θ", satirlar: ["r = 2cos(3θ)"] },
    { grup: "Analitik Geometri 1", ad: "Elips (parametrik)", satirlar: ["(3cos(t), 2sin(t))"] },
    { grup: "Analitik Geometri 1", ad: "Doğru (parametrik) ve nokta", satirlar: ["(1 + 2t, 3 - t)", "(1, 3)"], aralik: [[-4, 4], null] },
  ];

  const YARDIM = [
    ["y = x^2 - 1", "fonksiyon"],
    ["x = y^2", "x'e göre fonksiyon"],
    ["r = 1 + cos(θ)", "kutupsal (θ ya da theta)"],
    ["(cos(t), sin(t))", "parametrik eğri"],
    ["(2, 1)", "nokta"],
    ["x^2 + y^2 = 9", "kapalı eğri"],
    ["z = x^2 - y^2", "seviye eğrileri"],
    ["y' = x - y", "eğim alanı (tıkla: çözüm eğrisi)"],
    ["y = a sin(b x)", "a, b otomatik kaydırıcı olur"],
  ];

  const sayiYaz = (v) => {
    if (!isFinite(v)) return "—";
    if (v === 0) return "0";
    const m = Math.abs(v);
    if (m >= 1e5 || m < 1e-4) return v.toExponential(2).replace("e+", "e");
    return String(Number(v.toPrecision(10)));
  };
  const aralikYaz = (v) => {
    const k = v / Math.PI;
    if (v !== 0 && Math.abs(k - Math.round(k)) < 1e-9) {
      const n = Math.round(k);
      return n === 1 ? "π" : n === -1 ? "-π" : `${n}π`;
    }
    return sayiYaz(v);
  };
  const kisaSayi = (v) => {
    if (!isFinite(v)) return "—";
    const m = Math.abs(v);
    if (m !== 0 && (m >= 1e5 || m < 1e-3)) return v.toExponential(1).replace("e+", "e");
    return String(Number(v.toFixed(m < 1 ? 3 : m < 100 ? 2 : 1)));
  };
  const guzelAdim = (ham) => {
    const us = Math.floor(Math.log10(ham));
    const k = ham / Math.pow(10, us);
    const m = k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10;
    return m * Math.pow(10, us);
  };
  const el = (etiket, ozellik = {}, ...cocuklar) => {
    const e = document.createElement(etiket);
    for (const [k, v] of Object.entries(ozellik)) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of cocuklar.flat()) if (c != null) e.append(c);
    return e;
  };

  function kur(kok, secenek = {}) {
    const ac = new AbortController();
    const sinyal = { signal: ac.signal };
    let durum = varsayilanDurum();
    if (secenek.durum) {
      try { durum = Object.assign(varsayilanDurum(), secenek.durum); } catch (e) {}
    }
    durum.satirlar = durum.satirlar.map((s, i) => Object.assign({ id: rastgeleId(), renk: RENKLER[i % RENKLER.length], gorunur: true, aralik: null, baslangic: [] }, s));
    let aktif = durum.satirlar[0] ? durum.satirlar[0].id : null;
    let imlec = null; // {x, y} piksel
    let ciziliyor = false;
    let oynat = null;

    // ---------- DOM ----------
    kok.innerHTML = "";
    kok.classList.add("grafik");
    const tuval = el("canvas", { class: "grafik-tuval", "aria-label": "Grafik alanı" });
    const okuma = el("div", { class: "grafik-okuma" });
    const ipucu = el("div", { class: "grafik-ipucu", hidden: true });
    const kontroller = el("div", { class: "grafik-kontroller" },
      el("button", { class: "ikon-buton", title: "Yakınlaştır", "aria-label": "Yakınlaştır", onclick: () => yakinlas(1.4) }, "+"),
      el("button", { class: "ikon-buton", title: "Uzaklaştır", "aria-label": "Uzaklaştır", onclick: () => yakinlas(1 / 1.4) }, "−"),
      el("button", { class: "ikon-buton", title: "Ortala", "aria-label": "Görünümü sıfırla", onclick: () => { durum.gorunum = { cx: 0, cy: 0, olcek: 50 }; ciz(); kaydet(); } }, "⌂"),
    );
    const sahne = el("div", { class: "grafik-sahne" }, tuval, okuma, ipucu, kontroller);

    const liste = el("div", { class: "grafik-liste" });
    const kaydiricilar = el("div", { class: "grafik-kaydiricilar" });
    const ornekSec = el("select", { class: "secim", "aria-label": "Örnek seç" },
      el("option", { value: "" }, "Örnekler…"),
      ...[...new Set(ORNEKLER.map((o) => o.grup))].map((g) =>
        el("optgroup", { label: g }, ...ORNEKLER.map((o, i) => (o.grup === g ? el("option", { value: i }, o.ad) : null))))
    );
    ornekSec.addEventListener("change", () => {
      const o = ORNEKLER[+ornekSec.value];
      ornekSec.value = "";
      if (!o) return;
      durum.satirlar = o.satirlar.map((m, i) => yeniSatir(m, i, o.aralik && o.aralik[i], o.baslangic && o.baslangic[i]));
      durum.kaydirici = {};
      durum.gorunum = Object.assign({ cx: 0, cy: 0, olcek: 50 }, o.gorunum || {});
      aktif = durum.satirlar[0].id;
      tumunuYenile();
    }, sinyal);

    const tuslar = [["x²", "^2"], ["√", "sqrt("], ["π", "π"], ["θ", "θ"], ["sin", "sin("], ["cos", "cos("], ["eˣ", "exp("], ["ln", "ln("], ["|x|", "abs("]];
    let sonGirdi = null;
    const tusTakimi = el("div", { class: "grafik-tuslar", "aria-label": "Simgeler" },
      ...tuslar.map(([e, d]) => el("button", {
        class: "tus", type: "button", title: d,
        onmousedown: (ev) => ev.preventDefault(),
        onclick: () => {
          const g = sonGirdi && document.body.contains(sonGirdi) ? sonGirdi : liste.querySelector("input.ifade");
          if (!g) return;
          const a = g.selectionStart ?? g.value.length, b = g.selectionEnd ?? g.value.length;
          g.value = g.value.slice(0, a) + d + g.value.slice(b);
          g.focus();
          g.setSelectionRange(a + d.length, a + d.length);
          g.dispatchEvent(new Event("input"));
        },
      }, e)));

    const yardim = el("details", { class: "grafik-yardim" },
      el("summary", {}, "Neler yazabilirim?"),
      el("table", {}, el("tbody", {}, ...YARDIM.map(([k, a]) => el("tr", {}, el("td", {}, el("code", {}, k)), el("td", {}, a))))),
      el("p", {}, "Fonksiyonlar: sin cos tan cot sec csc, arcsin…, sinh…, exp ln log sqrt abs, min max. Örtük çarpma serbest: 2x, 3sin x, (x+1)(x−1)."));

    const durumYazisi = el("span", { class: "grafik-durum", role: "status" });
    const altButonlar = el("div", { class: "grafik-alt" },
      el("button", { class: "buton ikincil kucuk", onclick: () => { durum.satirlar.push(yeniSatir("", durum.satirlar.length)); aktif = durum.satirlar.at(-1).id; tumunuYenile(true); } }, "+ İfade ekle"),
      el("button", { class: "buton ikincil kucuk", onclick: baglantiKopyala }, "Bağlantıyı kopyala"),
      el("button", { class: "buton ikincil kucuk", onclick: pngIndir }, "PNG indir"),
      el("button", { class: "buton ikincil kucuk", onclick: () => { durum.satirlar = [yeniSatir("", 0)]; durum.kaydirici = {}; aktif = durum.satirlar[0].id; tumunuYenile(true); } }, "Temizle"),
      durumYazisi,
    );

    const panel = el("div", { class: "grafik-panel" },
      el("div", { class: "grafik-panel-ust" }, ornekSec),
      tusTakimi, liste, kaydiricilar, altButonlar, yardim);
    kok.append(panel, sahne);

    // ---------- durum ----------
    function rastgeleId() { return Math.random().toString(36).slice(2, 9); }
    function yeniSatir(metin, i, aralik, baslangic) {
      return { id: rastgeleId(), metin, renk: RENKLER[i % RENKLER.length], gorunur: true, aralik: aralik || null, baslangic: baslangic || [] };
    }
    function varsayilanDurum() {
      return {
        satirlar: [{ metin: "y = sin(x)" }, { metin: "r = 1 + cos(θ)" }],
        kaydirici: {},
        gorunum: { cx: 0, cy: 0, olcek: 50 },
      };
    }
    let kayitBekle = null;
    function kaydet() {
      clearTimeout(kayitBekle);
      kayitBekle = setTimeout(() => secenek.degisti && secenek.degisti(disaAktar()), 300);
    }
    function disaAktar() {
      return {
        satirlar: durum.satirlar.map(({ metin, renk, gorunur, aralik, baslangic }) => ({ metin, renk, gorunur, aralik, baslangic })),
        kaydirici: durum.kaydirici,
        gorunum: { cx: +durum.gorunum.cx.toFixed(4), cy: +durum.gorunum.cy.toFixed(4), olcek: +durum.gorunum.olcek.toFixed(3) },
      };
    }

    // Satırları derle, atamaları ve serbest değişkenleri kaydırıcıya çevir
    function derleHepsi() {
      const atamalar = {};
      const serbestler = new Set();
      for (const s of durum.satirlar) {
        s.d = Ifade.derle(s.metin);
        if (s.d.tur === "atama") atamalar[s.d.ad] = s;
        for (const v of s.d.serbest || []) serbestler.add(v);
      }
      for (const ad of Object.keys(atamalar)) serbestler.add(ad);
      const yeni = {};
      for (const ad of [...serbestler].sort()) {
        const eski = durum.kaydirici[ad];
        const atama = atamalar[ad];
        let k = eski ? { ...eski } : { deger: 1, min: -5, max: 5, adim: 0.1 };
        if (atama && (!eski || eski.kaynak !== atama.d.deger)) {
          k.deger = atama.d.deger;
          k.kaynak = atama.d.deger;
          if (k.deger < k.min) k.min = Math.floor(k.deger);
          if (k.deger > k.max) k.max = Math.ceil(k.deger);
        }
        k.atama = atama ? atama.id : null;
        yeni[ad] = k;
      }
      durum.kaydirici = yeni;
    }
    function ortam() {
      const o = {};
      for (const [ad, k] of Object.entries(durum.kaydirici)) o[ad] = k.deger;
      return o;
    }

    // ---------- panel çizimi ----------
    function listeyiCiz(odakla) {
      liste.innerHTML = "";
      durum.satirlar.forEach((s, i) => {
        const d = s.d || { tur: "bos" };
        const girdi = el("input", {
          class: "ifade", value: s.metin, spellcheck: "false", autocomplete: "off", autocapitalize: "off",
          placeholder: i === 0 ? "ör. y = x^2" : "ifade yaz…", "aria-label": `İfade ${i + 1}`,
        });
        girdi.addEventListener("focus", () => { sonGirdi = girdi; aktif = s.id; satirSiniflari(); ciz(); });
        girdi.addEventListener("input", () => {
          s.metin = girdi.value;
          derleHepsi();
          bilgiGuncelle(satir, s);
          kaydiricilariCiz();
          ciz();
          kaydet();
        });
        girdi.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            durum.satirlar.splice(i + 1, 0, yeniSatir("", durum.satirlar.length));
            aktif = durum.satirlar[i + 1].id;
            tumunuYenile(true);
          } else if (e.key === "Backspace" && !girdi.value && durum.satirlar.length > 1) {
            e.preventDefault();
            durum.satirlar.splice(i, 1);
            aktif = durum.satirlar[Math.max(0, i - 1)].id;
            tumunuYenile(true);
          }
        });
        const renk = el("button", {
          class: "renk-nokta" + (s.gorunur ? "" : " kapali"), style: `--renk:${s.renk}`,
          title: s.gorunur ? "Gizle" : "Göster", "aria-label": s.gorunur ? "Gizle" : "Göster", "aria-pressed": String(s.gorunur),
          onclick: () => { s.gorunur = !s.gorunur; renk.classList.toggle("kapali", !s.gorunur); renk.setAttribute("aria-pressed", String(s.gorunur)); ciz(); kaydet(); },
        });
        const sil = el("button", {
          class: "satir-sil", title: "Sil", "aria-label": "İfadeyi sil",
          onclick: () => {
            durum.satirlar.splice(i, 1);
            if (!durum.satirlar.length) durum.satirlar.push(yeniSatir("", 0));
            aktif = durum.satirlar[Math.max(0, i - 1)].id;
            tumunuYenile();
          },
        }, "×");
        const bilgi = el("div", { class: "satir-bilgi" });
        const satir = el("div", { class: "grafik-satir", "data-id": s.id },
          el("div", { class: "satir-ust" }, renk, girdi, sil), bilgi);
        satir.addEventListener("pointerdown", () => { aktif = s.id; satirSiniflari(); });
        bilgiGuncelle(satir, s);
        liste.append(satir);
        if (odakla && s.id === aktif) requestAnimationFrame(() => girdi.focus());
      });
      satirSiniflari();
    }
    function satirSiniflari() {
      for (const r of liste.children) r.classList.toggle("aktif", r.dataset.id === aktif);
      const s = durum.satirlar.find((x) => x.id === aktif);
      if (s && s.d && s.d.tur === "egim") {
        ipucu.hidden = false;
        ipucu.textContent = "Grafiğe tıkla: o noktadan geçen çözüm eğrisi çizilir.";
      } else ipucu.hidden = true;
    }
    function bilgiGuncelle(satir, s) {
      const bilgi = satir.querySelector(".satir-bilgi");
      const d = s.d || { tur: "bos" };
      bilgi.innerHTML = "";
      satir.classList.toggle("hatali", d.tur === "hata");
      if (d.tur === "bos") return;
      if (d.tur === "hata") { bilgi.append(el("span", { class: "satir-hata" }, d.hata)); return; }
      bilgi.append(el("span", { class: "satir-tur" }, TUR_ADI[d.tur] || d.tur));
      if (d.tur === "kutupsal" || d.tur === "parametrik") {
        const v = d.tur === "kutupsal" ? "θ" : "t";
        const [a, b] = s.aralik || [0, IKI_PI];
        const kutu = (deger, j) => {
          const g = el("input", { class: "aralik-girdi", value: aralikYaz(deger), "aria-label": j ? "Bitiş" : "Başlangıç" });
          g.addEventListener("change", () => {
            const c = Ifade.derle(g.value);
            const deg = c.tur === "acik" ? c.f({}) : NaN;
            if (!isFinite(deg)) { g.value = aralikYaz((s.aralik || [0, IKI_PI])[j]); return; }
            s.aralik = [...(s.aralik || [0, IKI_PI])];
            s.aralik[j] = deg;
            ciz(); kaydet();
          });
          return g;
        };
        bilgi.append(el("span", { class: "satir-aralik" }, kutu(a, 0), ` ≤ ${v} ≤ `, kutu(b, 1)));
      }
      if (d.tur === "egim" && s.baslangic.length) {
        bilgi.append(el("button", { class: "bag-buton", onclick: () => { s.baslangic = []; bilgiGuncelle(satir, s); ciz(); kaydet(); } }, `${s.baslangic.length} çözüm eğrisini sil`));
      }
    }
    function kaydiricilariCiz() {
      const adlar = Object.keys(durum.kaydirici);
      const imza = adlar.join(",");
      if (kaydiricilar.dataset.imza === imza) {
        // yalnızca değerleri güncelle
        for (const ad of adlar) {
          const k = durum.kaydirici[ad];
          const r = kaydiricilar.querySelector(`[data-ad="${ad}"]`);
          if (r) { r.querySelector("input[type=range]").value = k.deger; r.querySelector(".kaydirici-deger").textContent = kisaSayi(k.deger); }
        }
        return;
      }
      kaydiricilar.dataset.imza = imza;
      kaydiricilar.innerHTML = "";
      for (const ad of adlar) {
        const k = durum.kaydirici[ad];
        const aralik = el("input", { type: "range", min: k.min, max: k.max, step: k.adim, value: k.deger, "aria-label": `${ad} değeri` });
        const deger = el("span", { class: "kaydirici-deger" }, kisaSayi(k.deger));
        const sinir = (alan) => {
          const g = el("input", { class: "aralik-girdi", value: k[alan], "aria-label": alan === "min" ? `${ad} en az` : `${ad} en çok`, inputmode: "decimal" });
          g.addEventListener("change", () => {
            const v = parseFloat(g.value.replace(",", "."));
            if (!isFinite(v)) { g.value = k[alan]; return; }
            k[alan] = v;
            if (k.max <= k.min) k.max = k.min + 1;
            k.adim = guzelAdim((k.max - k.min) / 100);
            aralik.min = k.min; aralik.max = k.max; aralik.step = k.adim;
            kaydet();
          });
          return g;
        };
        const oynatButonu = el("button", { class: "ikon-buton kucuk", title: "Oynat", "aria-label": `${ad} değerini oynat` }, "▶");
        oynatButonu.addEventListener("click", () => {
          if (oynat && oynat.ad === ad) { durdur(); return; }
          durdur();
          let yon = 1, onceki = performance.now();
          oynatButonu.textContent = "❚❚";
          const adim = (t) => {
            const dt = (t - onceki) / 1000; onceki = t;
            k.deger += yon * (k.max - k.min) * dt / 4;
            if (k.deger >= k.max) { k.deger = k.max; yon = -1; }
            if (k.deger <= k.min) { k.deger = k.min; yon = 1; }
            aralik.value = k.deger; deger.textContent = kisaSayi(k.deger);
            ciz();
            oynat.raf = requestAnimationFrame(adim);
          };
          oynat = { ad, buton: oynatButonu, raf: requestAnimationFrame(adim) };
        });
        aralik.addEventListener("input", () => {
          k.deger = parseFloat(aralik.value);
          deger.textContent = kisaSayi(k.deger);
          if (k.atama) {
            const s = durum.satirlar.find((x) => x.id === k.atama);
            if (s) {
              s.metin = `${ad} = ${kisaSayi(k.deger)}`;
              k.kaynak = parseFloat(kisaSayi(k.deger));
              const g = liste.querySelector(`[data-id="${s.id}"] input.ifade`);
              if (g) g.value = s.metin;
            }
          }
          ciz(); kaydet();
        });
        kaydiricilar.append(el("div", { class: "kaydirici", "data-ad": ad },
          el("div", { class: "kaydirici-ust" }, el("b", {}, ad), " = ", deger, oynatButonu),
          el("div", { class: "kaydirici-alt" }, sinir("min"), aralik, sinir("max"))));
      }
    }
    function durdur() {
      if (!oynat) return;
      cancelAnimationFrame(oynat.raf);
      oynat.buton.textContent = "▶";
      oynat = null;
      kaydet();
    }
    function tumunuYenile(odakla) {
      durdur();
      derleHepsi();
      listeyiCiz(odakla);
      kaydiricilariCiz();
      ciz();
      kaydet();
    }

    // ---------- koordinatlar ----------
    let G = 0, Y = 0, dpr = 1;
    const ctx = tuval.getContext("2d");
    const sx = (x) => G / 2 + (x - durum.gorunum.cx) * durum.gorunum.olcek;
    const sy = (y) => Y / 2 - (y - durum.gorunum.cy) * durum.gorunum.olcek;
    const dx = (px) => durum.gorunum.cx + (px - G / 2) / durum.gorunum.olcek;
    const dy = (py) => durum.gorunum.cy - (py - Y / 2) / durum.gorunum.olcek;

    function boyutla() {
      const r = sahne.getBoundingClientRect();
      dpr = window.devicePixelRatio || 1;
      G = Math.max(200, r.width);
      Y = Math.max(200, r.height);
      tuval.width = Math.round(G * dpr);
      tuval.height = Math.round(Y * dpr);
      tuval.style.width = G + "px";
      tuval.style.height = Y + "px";
      ciz();
    }
    const ro = new ResizeObserver(boyutla);
    ro.observe(sahne);

    function ciz() {
      if (ciziliyor) return;
      ciziliyor = true;
      requestAnimationFrame(() => { ciziliyor = false; cizHemen(); });
    }

    function cizHemen(png) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, G, Y);
      izgaraCiz();
      const o = ortam();
      for (const s of durum.satirlar) {
        if (!s.gorunur || !s.d) continue;
        ctx.save();
        try { satirCiz(s, o); } catch (e) { /* tek satırın hatası diğerlerini bozmasın */ }
        ctx.restore();
      }
      if (!png) imlecCiz(o);
    }

    function izgaraCiz() {
      const olcek = durum.gorunum.olcek;
      const ana = guzelAdim(110 / olcek);
      const mant = Math.round(ana / Math.pow(10, Math.floor(Math.log10(ana))));
      const ince = ana / (mant === 2 ? 4 : 5);
      const cizgiler = (adim, renk, kalin) => {
        ctx.strokeStyle = renk; ctx.lineWidth = kalin;
        ctx.beginPath();
        for (let x = Math.ceil(dx(0) / adim) * adim; x <= dx(G); x += adim) { const p = Math.round(sx(x)) + 0.5; ctx.moveTo(p, 0); ctx.lineTo(p, Y); }
        for (let y = Math.ceil(dy(Y) / adim) * adim; y <= dy(0); y += adim) { const p = Math.round(sy(y)) + 0.5; ctx.moveTo(0, p); ctx.lineTo(G, p); }
        ctx.stroke();
      };
      if (ince * olcek > 6) cizgiler(ince, "#0b2a17", 1);
      cizgiler(ana, "#145a2e", 1);
      // eksenler
      const ex = sx(0), ey = sy(0);
      ctx.strokeStyle = "#5fe39b"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ex >= 0 && ex <= G) { ctx.moveTo(ex, 0); ctx.lineTo(ex, Y); }
      if (ey >= 0 && ey <= Y) { ctx.moveTo(0, ey); ctx.lineTo(G, ey); }
      ctx.stroke();
      // etiketler
      ctx.font = "12px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#8fbf9f";
      const lx = Math.min(Math.max(ey + 4, 4), Y - 16);
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (let x = Math.ceil(dx(0) / ana) * ana; x <= dx(G); x += ana) {
        if (Math.abs(x) < ana / 2) continue;
        const p = sx(x);
        etiket(sayiYaz(x), p, lx, "center", "top");
      }
      const ly = Math.min(Math.max(ex - 6, 30), G - 4);
      for (let y = Math.ceil(dy(Y) / ana) * ana; y <= dy(0); y += ana) {
        if (Math.abs(y) < ana / 2) continue;
        etiket(sayiYaz(y), ly, sy(y), "right", "middle");
      }
      if (ex > 0 && ex < G && ey > 0 && ey < Y) etiket("0", ex - 6, ey + 4, "right", "top");
    }
    function etiket(metin, x, y, hiza, taban) {
      ctx.textAlign = hiza; ctx.textBaseline = taban;
      const w = ctx.measureText(metin).width;
      const ox = hiza === "center" ? -w / 2 : hiza === "right" ? -w : 0;
      const oy = taban === "top" ? 0 : taban === "middle" ? -7 : -14;
      ctx.fillStyle = "rgba(0,0,0,.75)";
      ctx.fillRect(x + ox - 2, y + oy - 1, w + 4, 15);
      ctx.fillStyle = "#8fbf9f";
      ctx.fillText(metin, x, y);
    }

    function cizgi(noktalar, renk, kalin) {
      ctx.strokeStyle = renk; ctx.lineWidth = kalin; ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.beginPath();
      let acik = false, oncekiPy = null;
      for (const [px, py] of noktalar) {
        if (!isFinite(px) || !isFinite(py) || Math.abs(py) > 1e7 || Math.abs(px) > 1e7) { acik = false; oncekiPy = null; continue; }
        if (acik && oncekiPy !== null && Math.abs(py - oncekiPy) > Y * 1.2) acik = false;
        if (acik) ctx.lineTo(px, py); else { ctx.moveTo(px, py); acik = true; }
        oncekiPy = py;
      }
      ctx.stroke();
    }

    function satirCiz(s, o) {
      const d = s.d;
      const renk = s.renk;
      const kalin = s.id === aktif ? 3 : 2.25;
      switch (d.tur) {
        case "acik": {
          const n = [];
          for (let px = 0; px <= G; px += 0.75) { o.x = dx(px); n.push([px, sy(d.f(o))]); }
          cizgi(n, renk, kalin);
          break;
        }
        case "acikY": {
          const n = [];
          for (let py = 0; py <= Y; py += 0.75) { o.y = dy(py); n.push([sx(d.f(o)), py]); }
          cizgi(n, renk, kalin);
          break;
        }
        case "kutupsal": {
          const [a, b] = s.aralik || [0, IKI_PI];
          const N = Math.min(6000, Math.max(800, Math.abs(b - a) * 400));
          const n = [];
          for (let i = 0; i <= N; i++) {
            const t = a + (b - a) * i / N;
            o.θ = t; o.t = t;
            const r = d.f(o);
            n.push([sx(r * Math.cos(t)), sy(r * Math.sin(t))]);
          }
          cizgi(n, renk, kalin);
          break;
        }
        case "parametrik": {
          const [a, b] = s.aralik || [0, IKI_PI];
          const N = Math.min(6000, Math.max(800, Math.abs(b - a) * 400));
          const n = [];
          for (let i = 0; i <= N; i++) { o.t = a + (b - a) * i / N; n.push([sx(d.fx(o)), sy(d.fy(o))]); }
          cizgi(n, renk, kalin);
          break;
        }
        case "nokta": {
          const x = d.fx(o), y = d.fy(o);
          if (!isFinite(x) || !isFinite(y)) break;
          ctx.fillStyle = renk;
          ctx.beginPath(); ctx.arc(sx(x), sy(y), 5, 0, IKI_PI); ctx.fill();
          ctx.font = "12px Inter, system-ui, sans-serif";
          etiketRenkli(`(${kisaSayi(x)}, ${kisaSayi(y)})`, sx(x) + 8, sy(y) - 8, renk);
          break;
        }
        case "kapali": konturCiz(d.f, o, [0], renk, kalin, false); break;
        case "seviye": konturCiz(d.f, o, null, renk, 1.6, true); break;
        case "egim": egimCiz(s, o, renk, kalin); break;
      }
    }
    function etiketRenkli(metin, x, y, renk) {
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      const w = ctx.measureText(metin).width;
      ctx.fillStyle = "rgba(0,0,0,.8)";
      ctx.fillRect(x - 3, y - 9, w + 6, 18);
      ctx.fillStyle = renk;
      ctx.fillText(metin, x, y);
    }

    // marching squares
    function konturCiz(f, o, seviyeler, renk, kalin, etiketli) {
      const h = 4;
      const nx = Math.ceil(G / h) + 1, ny = Math.ceil(Y / h) + 1;
      const v = new Float64Array(nx * ny);
      for (let j = 0; j < ny; j++) {
        o.y = dy(j * h);
        for (let i = 0; i < nx; i++) { o.x = dx(i * h); v[j * nx + i] = f(o); }
      }
      if (!seviyeler) {
        const sonlu = [];
        for (let k = 0; k < v.length; k += 3) if (isFinite(v[k])) sonlu.push(v[k]);
        if (sonlu.length < 10) return;
        sonlu.sort((a, b) => a - b);
        const lo = sonlu[Math.floor(sonlu.length * 0.03)], hi = sonlu[Math.floor(sonlu.length * 0.97)];
        if (!(hi > lo)) return;
        const adim = guzelAdim((hi - lo) / 10);
        seviyeler = [];
        for (let c = Math.ceil(lo / adim) * adim; c <= hi + 1e-12; c += adim) seviyeler.push(Math.abs(c) < adim * 1e-9 ? 0 : c);
      }
      const say = seviyeler.length;
      seviyeler.forEach((c, si) => {
        const oran = say > 1 ? si / (say - 1) : 1;
        ctx.strokeStyle = renk;
        ctx.globalAlpha = etiketli ? 0.35 + 0.65 * oran : 1;
        ctx.lineWidth = etiketli && c === 0 ? kalin + 1 : kalin;
        ctx.beginPath();
        let etiketYeri = null;
        const kes = (a, b, x1, y1, x2, y2) => {
          const t = a / (a - b);
          return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
        };
        for (let j = 0; j < ny - 1; j++) {
          for (let i = 0; i < nx - 1; i++) {
            const a = v[j * nx + i] - c, b = v[j * nx + i + 1] - c;
            const cc = v[(j + 1) * nx + i + 1] - c, d = v[(j + 1) * nx + i] - c;
            if (!(isFinite(a) && isFinite(b) && isFinite(cc) && isFinite(d))) continue;
            const kod = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (cc > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
            if (kod === 0 || kod === 15) continue;
            const x0 = i * h, y0 = j * h, x1 = x0 + h, y1 = y0 + h;
            const ust = () => kes(a, b, x0, y0, x1, y0);
            const sag = () => kes(b, cc, x1, y0, x1, y1);
            const alt = () => kes(d, cc, x0, y1, x1, y1);
            const sol = () => kes(a, d, x0, y0, x0, y1);
            const parcalar = [];
            switch (kod) {
              case 1: case 14: parcalar.push([sol(), alt()]); break;
              case 2: case 13: parcalar.push([alt(), sag()]); break;
              case 3: case 12: parcalar.push([sol(), sag()]); break;
              case 4: case 11: parcalar.push([ust(), sag()]); break;
              case 6: case 9: parcalar.push([ust(), alt()]); break;
              case 7: case 8: parcalar.push([sol(), ust()]); break;
              case 5: case 10: {
                const m = (a + b + cc + d) / 4;
                if ((m > 0) === (kod === 5)) parcalar.push([sol(), ust()], [alt(), sag()]);
                else parcalar.push([sol(), alt()], [ust(), sag()]);
                break;
              }
            }
            for (const [p, q] of parcalar) {
              // kutup (süreksizlik) kontrolü: kesişim noktasında değer küçük olmalı
              o.x = dx((p[0] + q[0]) / 2); o.y = dy((p[1] + q[1]) / 2);
              const orta = f(o) - c;
              const buyuk = Math.max(Math.abs(a), Math.abs(b), Math.abs(cc), Math.abs(d));
              if (!isFinite(orta) || Math.abs(orta) > buyuk) continue;
              ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
              if (etiketli && !etiketYeri && p[0] > 40 && p[0] < G - 60 && p[1] > 20 && p[1] < Y - 20 && (i * 7 + j * 13 + si * 29) % 11 === 0) etiketYeri = p;
            }
          }
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        if (etiketli && etiketYeri) {
          ctx.font = "11px Inter, system-ui, sans-serif";
          etiketRenkli(kisaSayi(c), etiketYeri[0] + 3, etiketYeri[1], renk);
        }
      });
    }

    function egimCiz(s, o, renk, kalin) {
      const d = s.d;
      const aralik = 28;
      ctx.strokeStyle = renk; ctx.globalAlpha = 0.6; ctx.lineWidth = 1.5; ctx.lineCap = "round";
      ctx.beginPath();
      const bx = ((sx(0) % aralik) + aralik) % aralik, by = ((sy(0) % aralik) + aralik) % aralik;
      for (let py = by; py < Y + aralik; py += aralik) {
        for (let px = bx; px < G + aralik; px += aralik) {
          o.x = dx(px); o.y = dy(py);
          const m = d.f(o);
          if (!isFinite(m)) continue;
          const vx = 1, vy = -m;
          const L = Math.hypot(vx, vy);
          const u = 8 / L;
          ctx.moveTo(px - vx * u, py - vy * u);
          ctx.lineTo(px + vx * u, py + vy * u);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      // çözüm eğrileri (RK4)
      const genislik = (G / durum.gorunum.olcek);
      const hAdim = genislik / 900;
      const xmin = dx(-G * 0.2), xmax = dx(G * 1.2), ymin = dy(Y * 1.5), ymax = dy(-Y * 0.5);
      const fxy = (x, y) => { o.x = x; o.y = y; return d.f(o); };
      for (const [x0, y0] of s.baslangic) {
        for (const yon of [1, -1]) {
          const n = [[sx(x0), sy(y0)]];
          let x = x0, y = y0;
          const hh = hAdim * yon;
          for (let k = 0; k < 4000; k++) {
            const k1 = fxy(x, y), k2 = fxy(x + hh / 2, y + hh / 2 * k1), k3 = fxy(x + hh / 2, y + hh / 2 * k2), k4 = fxy(x + hh, y + hh * k3);
            y += hh / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
            x += hh;
            if (!isFinite(y) || x < xmin || x > xmax || y < ymin || y > ymax) break;
            n.push([sx(x), sy(y)]);
          }
          cizgi(n, renk, kalin);
        }
        ctx.fillStyle = renk;
        ctx.beginPath(); ctx.arc(sx(x0), sy(y0), 4.5, 0, IKI_PI); ctx.fill();
      }
    }

    function imlecCiz(o) {
      if (!imlec) { okuma.textContent = ""; okuma.hidden = true; return; }
      const x = dx(imlec.x), y = dy(imlec.y);
      let metin = `x = ${kisaSayi(x)}, y = ${kisaSayi(y)}`;
      const s = durum.satirlar.find((r) => r.id === aktif);
      if (s && s.gorunur && s.d) {
        o.x = x; o.y = y;
        if (s.d.tur === "acik") {
          const fy = s.d.f(o);
          if (isFinite(fy)) {
            ctx.fillStyle = s.renk;
            ctx.beginPath(); ctx.arc(sx(x), sy(fy), 5, 0, IKI_PI); ctx.fill();
            ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.stroke();
            metin = `x = ${kisaSayi(x)}  →  f(x) = ${kisaSayi(fy)}`;
          }
        } else if (s.d.tur === "seviye") metin += `  ·  z = ${kisaSayi(s.d.f(o))}`;
        else if (s.d.tur === "egim") metin += `  ·  eğim = ${kisaSayi(s.d.f(o))}`;
      }
      okuma.hidden = false;
      okuma.textContent = metin;
    }

    // ---------- etkileşim ----------
    const isaretciler = new Map();
    let surukle = null;
    tuval.addEventListener("pointerdown", (e) => {
      tuval.setPointerCapture(e.pointerId);
      isaretciler.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      surukle = { x: e.offsetX, y: e.offsetY, t: performance.now(), hareket: 0, gorunum: { ...durum.gorunum }, uzaklik: null };
      if (isaretciler.size === 2) {
        const [p, q] = [...isaretciler.values()];
        surukle.uzaklik = Math.hypot(p.x - q.x, p.y - q.y);
        surukle.orta = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      }
    }, sinyal);
    tuval.addEventListener("pointermove", (e) => {
      imlec = e.pointerType === "mouse" ? { x: e.offsetX, y: e.offsetY } : null;
      if (!isaretciler.has(e.pointerId)) { ciz(); return; }
      isaretciler.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (isaretciler.size === 2 && surukle && surukle.uzaklik) {
        const [p, q] = [...isaretciler.values()];
        const u = Math.hypot(p.x - q.x, p.y - q.y);
        const g = surukle.gorunum;
        const yeniOlcek = Math.min(5e5, Math.max(1e-3, g.olcek * u / surukle.uzaklik));
        const m = surukle.orta;
        const wx = g.cx + (m.x - G / 2) / g.olcek, wy = g.cy - (m.y - Y / 2) / g.olcek;
        const yeniOrta = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
        durum.gorunum = { olcek: yeniOlcek, cx: wx - (yeniOrta.x - G / 2) / yeniOlcek, cy: wy + (yeniOrta.y - Y / 2) / yeniOlcek };
        surukle.hareket = 99;
      } else if (surukle && isaretciler.size === 1) {
        const ddx = e.offsetX - surukle.x, ddy = e.offsetY - surukle.y;
        surukle.hareket = Math.max(surukle.hareket, Math.hypot(ddx, ddy));
        if (surukle.hareket > 3) {
          durum.gorunum = { ...durum.gorunum, cx: surukle.gorunum.cx - ddx / durum.gorunum.olcek, cy: surukle.gorunum.cy + ddy / durum.gorunum.olcek };
          tuval.classList.add("suruklen");
        }
      }
      ciz();
    }, sinyal);
    const birak = (e) => {
      if (!isaretciler.has(e.pointerId)) return;
      isaretciler.delete(e.pointerId);
      tuval.classList.remove("suruklen");
      if (surukle && surukle.hareket <= 3 && e.type === "pointerup" && isaretciler.size === 0) tikla(e.offsetX, e.offsetY);
      if (surukle && surukle.hareket > 3) kaydet();
      if (isaretciler.size === 0) surukle = null;
      else {
        const [p] = [...isaretciler.values()];
        surukle = { x: p.x, y: p.y, t: performance.now(), hareket: 99, gorunum: { ...durum.gorunum }, uzaklik: null };
      }
    };
    tuval.addEventListener("pointerup", birak, sinyal);
    tuval.addEventListener("pointercancel", birak, sinyal);
    tuval.addEventListener("pointerleave", () => { imlec = null; ciz(); }, sinyal);
    tuval.addEventListener("wheel", (e) => {
      e.preventDefault();
      const k = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015));
      yakinlas(k, e.offsetX, e.offsetY);
    }, { passive: false, signal: ac.signal });
    tuval.addEventListener("dblclick", (e) => yakinlas(1.6, e.offsetX, e.offsetY), sinyal);

    function yakinlas(k, px = G / 2, py = Y / 2) {
      const g = durum.gorunum;
      const wx = dx(px), wy = dy(py);
      const olcek = Math.min(5e5, Math.max(1e-3, g.olcek * k));
      durum.gorunum = { olcek, cx: wx - (px - G / 2) / olcek, cy: wy + (py - Y / 2) / olcek };
      ciz();
      kaydet();
    }
    function tikla(px, py) {
      const s = durum.satirlar.find((r) => r.id === aktif);
      if (!s || !s.d || s.d.tur !== "egim") return;
      s.baslangic.push([+dx(px).toFixed(4), +dy(py).toFixed(4)]);
      const satir = liste.querySelector(`[data-id="${s.id}"]`);
      if (satir) bilgiGuncelle(satir, s);
      ciz(); kaydet();
    }

    function baglantiKopyala() {
      const kod = btoa(unescape(encodeURIComponent(JSON.stringify(disaAktar())))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      const adres = location.href.split("#")[0] + "#/grafik?d=" + kod;
      const bitti = (m) => { durumYazisi.textContent = m; setTimeout(() => (durumYazisi.textContent = ""), 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(adres).then(() => bitti("Bağlantı kopyalandı"), () => bitti("Kopyalanamadı"));
      else bitti("Kopyalanamadı");
      history.replaceState(null, "", "#/grafik?d=" + kod);
    }
    function pngIndir() {
      cizHemen(true);
      const a = document.createElement("a");
      a.download = "grafik.png";
      a.href = tuval.toDataURL("image/png");
      a.click();
      ciz();
    }

    tumunuYenile();
    boyutla();

    return {
      yokEt() { durdur(); ro.disconnect(); ac.abort(); clearTimeout(kayitBekle); },
    };
  }

  function coz(kod) {
    try {
      const b64 = kod.replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(b64))));
    } catch (e) { return null; }
  }

  return { kur, coz };
})();
