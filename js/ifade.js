/*
 * Matematik ifadesi çözümleyici (eval kullanmaz).
 *
 *   Ifade.derle("x^2 + y^2 = 4")  →  { tur: "kapali", f: (ortam) => …, serbest: ["…"] }
 *
 * Desteklenenler: + − * / ^, üs sağdan birleşir, örtük çarpma (2x, 3sin(x), (x+1)(x−1), xy),
 * parantezsiz fonksiyon (sin x), sabitler (pi, π, e, tau), θ / theta, ², ³, √, ·, ×, −.
 */
const Ifade = (() => {
  const TEK = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    cot: (x) => 1 / Math.tan(x), sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x),
    asin: Math.asin, acos: Math.acos, atan: Math.atan,
    arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    asinh: Math.asinh, acosh: Math.acosh, atanh: Math.atanh,
    exp: Math.exp, ln: Math.log, log: Math.log10, lg: Math.log10, log2: Math.log2,
    sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
    floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, sgn: Math.sign,
  };
  const COK = {
    min: Math.min, max: Math.max, atan2: Math.atan2, pow: Math.pow,
    mod: (a, b) => ((a % b) + b) % b,
    hypot: Math.hypot,
  };
  const SABIT = { pi: Math.PI, "π": Math.PI, e: Math.E, tau: 2 * Math.PI, "τ": 2 * Math.PI };
  const TAKMA = { theta: "θ", "ϑ": "θ", phi: "φ" };
  const AYRILMIS = new Set(["x", "y", "t", "θ", "r", "z"]);
  const BILINEN = [...Object.keys(TEK), ...Object.keys(COK), ...Object.keys(SABIT), ...Object.keys(TAKMA)]
    .sort((a, b) => b.length - a.length);

  const ONCELIK = { "+": 10, "-": 10, "*": 20, "/": 20, ortuk: 25, tekli: 30, "^": 40 };

  class Hata extends Error {}

  function normalize(s) {
    return s
      .replace(/[−–—]/g, "-")
      .replace(/[·×∙⋅]/g, "*")
      .replace(/÷/g, "/")
      .replace(/²/g, "^2").replace(/³/g, "^3")
      .replace(/√/g, "sqrt")
      .replace(/\*\*/g, "^");
  }

  function parcala(s) {
    const t = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
        if (!m) throw new Hata("Sayı okunamadı");
        t.push({ tur: "sayi", deger: parseFloat(m[0]) });
        i += m[0].length;
        continue;
      }
      if (/[A-Za-zα-ωΑ-Ωπθτϑφ_]/.test(c)) {
        let j = i;
        while (j < s.length && /[A-Za-zα-ωΑ-Ωπθτϑφ_0-9]/.test(s[j])) j++;
        let kelime = s.slice(i, j);
        // kelimeyi bilinen adlara ve tek harflere böl (xsin → x, sin)
        while (kelime) {
          let parca;
          if (/^[0-9]/.test(kelime)) {
            parca = kelime.match(/^\d+/)[0];
            t.push({ tur: "sayi", deger: parseFloat(parca) });
          } else {
            parca = BILINEN.find((b) => kelime.startsWith(b)) || kelime[0];
            t.push({ tur: "ad", deger: TAKMA[parca] || parca });
          }
          kelime = kelime.slice(parca.length);
        }
        i = j;
        continue;
      }
      if ("+-*/^(),=".includes(c)) { t.push({ tur: c }); i++; continue; }
      if (c === "'") { t.push({ tur: "'" }); i++; continue; }
      throw new Hata(`Tanınmayan karakter: "${c}"`);
    }
    return t;
  }

  function cozumle(tokenler) {
    let p = 0;
    const bak = () => tokenler[p];
    const al = (tur) => {
      const t = tokenler[p];
      if (!t || (tur && t.tur !== tur)) throw new Hata(tur === ")" ? "Kapanmayan parantez" : "Eksik ifade");
      p++;
      return t;
    };
    const baslatabilir = (t) => t && (t.tur === "sayi" || t.tur === "ad" || t.tur === "(");

    function birincil() {
      const t = bak();
      if (!t) throw new Hata("İfade eksik");
      if (t.tur === "sayi") { p++; return { k: "sayi", v: t.deger }; }
      if (t.tur === "-" || t.tur === "+") {
        p++;
        const ic = ifade(ONCELIK.tekli);
        return t.tur === "-" ? { k: "neg", a: ic } : ic;
      }
      if (t.tur === "(") {
        p++;
        const ogeler = [ifade(0)];
        while (bak() && bak().tur === ",") { p++; ogeler.push(ifade(0)); }
        al(")");
        return ogeler.length > 1 ? { k: "demet", ogeler } : ogeler[0];
      }
      if (t.tur === "ad") {
        p++;
        const ad = t.deger;
        if (TEK[ad] || COK[ad]) {
          let ust = null;
          if (bak() && bak().tur === "^" && TEK[ad]) { p++; ust = birincil(); } // sin^2 x
          let argumanlar;
          if (bak() && bak().tur === "(") {
            p++;
            argumanlar = [ifade(0)];
            while (bak() && bak().tur === ",") { p++; argumanlar.push(ifade(0)); }
            al(")");
          } else if (TEK[ad] && baslatabilir(bak())) {
            argumanlar = [ifade(ONCELIK.ortuk - 1)];
          } else throw new Hata(`${ad} için parantez gerekli`);
          if (TEK[ad] && argumanlar.length !== 1) throw new Hata(`${ad} tek değer alır`);
          let dugum = { k: "fonk", ad, argumanlar };
          if (ust) dugum = { k: "^", a: dugum, b: ust };
          return dugum;
        }
        if (ad in SABIT) return { k: "sayi", v: SABIT[ad] };
        return { k: "deg", ad };
      }
      throw new Hata(t.tur === ")" ? "Fazladan kapanan parantez" : `Beklenmeyen "${t.tur}"`);
    }

    function ifade(enAz) {
      let sol = birincil();
      for (;;) {
        const t = bak();
        if (!t) break;
        let op, onc;
        if ("+-*/^".includes(t.tur)) { op = t.tur; onc = ONCELIK[op]; }
        else if (baslatabilir(t)) { op = "*"; onc = ONCELIK.ortuk; }
        else break;
        if (onc <= enAz) break;
        if (op === t.tur) p++;
        const sag = ifade(op === "^" ? onc - 1 : onc);
        sol = { k: op, a: sol, b: sag };
      }
      return sol;
    }

    const kok = ifade(0);
    if (p < tokenler.length) {
      const t = tokenler[p];
      throw new Hata(t.tur === ")" ? "Fazladan kapanan parantez" : `Beklenmeyen "${t.tur}"`);
    }
    return kok;
  }

  function degiskenler(d, kume = new Set()) {
    if (!d) return kume;
    if (d.k === "deg") kume.add(d.ad);
    for (const c of [d.a, d.b, ...(d.argumanlar || []), ...(d.ogeler || [])]) degiskenler(c, kume);
    return kume;
  }

  function derleDugum(d) {
    switch (d.k) {
      case "sayi": { const v = d.v; return () => v; }
      case "deg": { const ad = d.ad; return (o) => { const v = o[ad]; return v === undefined ? NaN : v; }; }
      case "neg": { const a = derleDugum(d.a); return (o) => -a(o); }
      case "+": { const a = derleDugum(d.a), b = derleDugum(d.b); return (o) => a(o) + b(o); }
      case "-": { const a = derleDugum(d.a), b = derleDugum(d.b); return (o) => a(o) - b(o); }
      case "*": { const a = derleDugum(d.a), b = derleDugum(d.b); return (o) => a(o) * b(o); }
      case "/": { const a = derleDugum(d.a), b = derleDugum(d.b); return (o) => a(o) / b(o); }
      case "^": {
        const a = derleDugum(d.a), b = derleDugum(d.b);
        return (o) => {
          const x = a(o), y = b(o);
          if (x < 0 && !Number.isInteger(y)) {
            // (-8)^(1/3) gibi: tek paydalı kesirli üsler için gerçel kök
            const ters = 1 / y, n = Math.round(ters);
            if (Math.abs(ters - n) < 1e-9 && n % 2 !== 0) return -Math.pow(-x, y);
          }
          return Math.pow(x, y);
        };
      }
      case "fonk": {
        const f = TEK[d.ad] || COK[d.ad];
        const args = d.argumanlar.map(derleDugum);
        if (args.length === 1) { const a = args[0]; return (o) => f(a(o)); }
        return (o) => f(...args.map((g) => g(o)));
      }
      case "demet": throw new Hata("Nokta ya da parametrik eğri yalnızca tek başına yazılabilir");
    }
    throw new Hata("Bilinmeyen ifade");
  }

  function ifadeDerle(metin) {
    const agac = cozumle(parcala(normalize(metin)));
    if (agac.k === "demet") return { agac, f: null, vars: degiskenler(agac) };
    return { agac, f: derleDugum(agac), vars: degiskenler(agac) };
  }

  const serbest = (vars) => [...vars].filter((v) => !AYRILMIS.has(v)).sort();

  /**
   * Bir satırı çözümler ve türünü belirler.
   * Türler: bos, atama, acik (y=f(x)), acikY (x=g(y)), kutupsal, parametrik, nokta,
   *         egim (y'=f(x,y)), seviye (z=f(x,y)), kapali (F(x,y)=G(x,y))
   */
  function derle(metin) {
    const ham = (metin || "").trim();
    if (!ham) return { tur: "bos", serbest: [] };
    try {
      const n = normalize(ham);
      // eğim alanı: y' = …  ya da  dy/dx = …
      const egim = n.match(/^\s*(?:y\s*'|dy\s*\/\s*dx)\s*=(.*)$/);
      if (egim) {
        const s = ifadeDerle(egim[1]);
        return { tur: "egim", f: s.f, serbest: serbest(s.vars) };
      }
      const esit = n.split("=");
      if (esit.length > 2) throw new Hata("Birden fazla = işareti var");
      if (esit.length === 2) {
        const solMetin = esit[0].trim(), sagMetin = esit[1].trim();
        if (!solMetin || !sagMetin) throw new Hata("= işaretinin iki tarafı da dolu olmalı");
        // atama: a = 2
        const atama = solMetin.match(/^[A-Za-zα-ω]$/);
        if (atama && !AYRILMIS.has(solMetin) && /^[-+]?(\d+\.?\d*|\.\d+)$/.test(sagMetin.replace(/\s/g, ""))) {
          return { tur: "atama", ad: solMetin, deger: parseFloat(sagMetin.replace(/\s/g, "")), serbest: [] };
        }
        const sag = ifadeDerle(sagMetin);
        if (sag.agac.k === "demet") throw new Hata("Demet = ile kullanılamaz");
        const solAd = TAKMA[solMetin] || solMetin;
        if (solAd === "y" && !sag.vars.has("y")) return { tur: "acik", f: sag.f, serbest: serbest(sag.vars) };
        if (solAd === "x" && !sag.vars.has("x") && sag.vars.has("y")) return { tur: "acikY", f: sag.f, serbest: serbest(sag.vars) };
        if (solAd === "r" && !sag.vars.has("r")) return { tur: "kutupsal", f: sag.f, serbest: serbest(sag.vars) };
        if (solAd === "z" && !sag.vars.has("z")) return { tur: "seviye", f: sag.f, serbest: serbest(sag.vars) };
        const sol = ifadeDerle(solMetin);
        if (sol.agac.k === "demet") throw new Hata("Demet = ile kullanılamaz");
        const tum = new Set([...sol.vars, ...sag.vars]);
        if (tum.has("r") || tum.has("θ")) {
          throw new Hata("Kutupsal eğriyi r = f(θ) biçiminde yaz");
        }
        const a = sol.f, b = sag.f;
        return { tur: "kapali", f: (o) => a(o) - b(o), serbest: serbest(tum) };
      }
      const s = ifadeDerle(n);
      if (s.agac.k === "demet") {
        if (s.agac.ogeler.length !== 2) throw new Hata("Nokta için (x, y) yaz");
        const fx = derleDugum(s.agac.ogeler[0]), fy = derleDugum(s.agac.ogeler[1]);
        const vars = degiskenler(s.agac);
        return { tur: vars.has("t") ? "parametrik" : "nokta", fx, fy, serbest: serbest(vars) };
      }
      if (s.vars.has("y")) return { tur: "seviye", f: s.f, serbest: serbest(s.vars) };
      if (s.vars.has("θ")) return { tur: "kutupsal", f: s.f, serbest: serbest(s.vars) };
      return { tur: "acik", f: s.f, serbest: serbest(s.vars) };
    } catch (e) {
      if (e instanceof Hata) return { tur: "hata", hata: e.message, serbest: [] };
      throw e;
    }
  }

  return { derle, AYRILMIS };
})();
