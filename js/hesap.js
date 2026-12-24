/*
 * Hesap sistemi (Supabase) ve ilerleme eşitleme.
 *
 * js/ayarlar.js → AYARLAR.hesap.supabaseUrl / anonKey boşsa hiçbir şey yüklenmez ve site
 * eskisi gibi yalnızca bu tarayıcıda kayıt tutar. Doluysa:
 *   - kullanıcı adı + şifre ile kayıt / giriş (e-posta istenmez), şifre değiştirme, hesap silme,
 *   - aşağıdaki localStorage kayıtları kullanıcının "ilerleme" satırına kopyalanır,
 *   - her kaydın son değişme zamanı tutulur; iki cihaz arasında en son değişen kazanır,
 *   - ilk girişte bu tarayıcıdaki hesapsız ilerleme hesaptakiyle birleştirilir (hiçbir şey kaybolmaz),
 *   - çıkışta önce kaydedilir, sonra bu tarayıcıdaki kayıtlar silinir (ortak bilgisayarlar için).
 * Veritabanı: araclar/supabase-kurulum.sql. Kurulum: README → "Hesap sistemi".
 *
 *   mbdn.senkron : { uid, zaman: {anahtar: ms}, anlik: {anahtar: ham metin}, son: ms }
 *   mbdn.oturum  : Supabase oturumu (eşitlenmez)
 */
const Hesap = (() => {
  const ANAHTARLAR = ["mbdn.ilerleme", "mbdn.son", "mbdn.takvim", "mbdn.sinav", "mbdn.vize", "mbdn.gorulen", "mbdn.grafik", "mbdn.cizim", "mbdn.hatalar", "mbdn.kartlar", "mbdn.ispat", "mbdn.tema", "mbdn.derslerim", "mbdn.yazi", "mbdn.odak"];

  // ---- birleştirme (ilk girişte: tarayıcıdaki hesapsız ilerleme + hesaptaki) ----
  const nesne = (x) => x && typeof x === "object" && !Array.isArray(x);
  function kayitBirlestir(a, b) {
    const r = { ...b, ...a };
    if (a.g || b.g) r.g = Math.min(a.g || Infinity, b.g || Infinity);
    if (a.c || b.c) r.c = Math.max(a.c || 0, b.c || 0);
    const test = (a.s || 0) >= (b.s || 0) ? a : b; // test skoru: daha yeni çözülen
    ["d", "n", "a", "s"].forEach((f) => { if (f in test) r[f] = test[f]; else delete r[f]; });
    return r;
  }
  function birlestir(anahtar, yerel, uzak) {
    if (yerel == null) return uzak;
    if (uzak == null) return yerel;
    switch (anahtar) {
      case "mbdn.ilerleme":
      case "mbdn.gorulen": {
        if (!nesne(yerel) || !nesne(uzak)) return yerel;
        const r = {};
        for (const ders of new Set([...Object.keys(uzak), ...Object.keys(yerel)])) {
          const a = yerel[ders] || {}, b = uzak[ders] || {};
          r[ders] = {};
          for (const id of new Set([...Object.keys(b), ...Object.keys(a)])) {
            if (!(id in a)) r[ders][id] = b[id];
            else if (!(id in b)) r[ders][id] = a[id];
            else r[ders][id] = anahtar === "mbdn.gorulen" ? Math.max(a[id], b[id]) : kayitBirlestir(a[id], b[id]);
          }
        }
        return r;
      }
      case "mbdn.takvim": {
        if (!Array.isArray(yerel) || !Array.isArray(uzak)) return yerel;
        const kimlik = (s) => s.id || JSON.stringify(s), gorulen = new Set(), r = [];
        for (const s of [...yerel, ...uzak]) if (!gorulen.has(kimlik(s))) { gorulen.add(kimlik(s)); r.push(s); }
        return r;
      }
      case "mbdn.cizim": {
        // Kalem çizimleri: { ders: { sayfa: { z, c } } } — her sayfada en son değişen kalır.
        if (!nesne(yerel) || !nesne(uzak)) return yerel;
        const r = {};
        for (const ders of new Set([...Object.keys(uzak), ...Object.keys(yerel)])) {
          const a = yerel[ders] || {}, b = uzak[ders] || {};
          r[ders] = {};
          for (const id of new Set([...Object.keys(b), ...Object.keys(a)])) {
            r[ders][id] = !(id in a) ? b[id] : !(id in b) ? a[id] : ((a[id].z || 0) >= (b[id].z || 0) ? a[id] : b[id]);
          }
        }
        return r;
      }
      case "mbdn.hatalar": {
        // Hata defteri: iki tarafın soruları birleşir; aynı soruda daha yeni kayıt kalır.
        if (!nesne(yerel) || !nesne(uzak)) return yerel;
        const r = {};
        for (const ders of new Set([...Object.keys(uzak), ...Object.keys(yerel)])) {
          const a = yerel[ders] || {}, b = uzak[ders] || {};
          r[ders] = { ...b };
          for (const k of Object.keys(a)) if (!b[k] || (a[k].z || 0) >= (b[k].z || 0)) r[ders][k] = a[k];
        }
        return r;
      }
      case "mbdn.kartlar": {
        // Tekrar kartları: her kartta en son tekrar edilen kayıt kalır.
        if (!nesne(yerel) || !nesne(uzak)) return yerel;
        const r = { ...uzak };
        for (const k of Object.keys(yerel)) if (!uzak[k] || (yerel[k].s || 0) >= (uzak[k].s || 0)) r[k] = yerel[k];
        return r;
      }
      case "mbdn.ispat": {
        // İspatı tamamla: her ispatta iki moddaki en iyi skor ve en son çözüm zamanı kalır.
        if (!nesne(yerel) || !nesne(uzak)) return yerel;
        const r = { ...uzak };
        for (const [id, y] of Object.entries(yerel)) {
          const u = r[id];
          if (!nesne(u) || !nesne(y)) { r[id] = nesne(y) ? y : u; continue; }
          const enIyi = (a, b) => (a == null ? b : b == null ? a : Math.max(a, b));
          r[id] = { k: enIyi(y.k, u.k), z: enIyi(y.z, u.z), t: Math.max(y.t || 0, u.t || 0) };
          for (const m of ["k", "z"]) if (r[id][m] == null) delete r[id][m];
        }
        return r;
      }
      case "mbdn.odak": {
        // Pomodoro kayıtları: iki cihazdakiler birleşir (aynı bitiş zamanı + ders bir kez sayılır).
        if (!Array.isArray(yerel) || !Array.isArray(uzak)) return yerel;
        const gorulen = new Set(), r = [];
        for (const x of [...uzak, ...yerel]) { const k = x.t + "|" + (x.k || ""); if (!gorulen.has(k)) { gorulen.add(k); r.push(x); } }
        return r.sort((a, b) => a.t - b.t);
      }
      case "mbdn.son":
        return (yerel.t || 0) >= (uzak.t || 0) ? yerel : uzak;
      case "mbdn.sinav":
        return nesne(yerel) && nesne(uzak) ? { ...uzak, ...yerel } : yerel;
      default:
        return yerel; // ayarlar (vize, grafik, tema, derslerim, yazı): bu tarayıcıda en son kullanılan
    }
  }
  if (typeof window === "undefined") return { birlestir }; // node testleri için

  // ---- durum ----
  const ayar = (typeof AYARLAR !== "undefined" && AYARLAR.hesap) || {};
  const kurulu = !!(ayar.supabaseUrl && ayar.anonKey);
  // Hesap sistemi kapalıyken eski oturumun tarayıcıdaki kopyası (e-posta ve anahtar içerir) silinir.
  if (!kurulu) ["mbdn.oturum", "mbdn.senkron"].forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} });
  const durum = { kurulu, hazir: !kurulu, kullanici: null, sonSenkron: null, hata: "", sifreYenile: false, esitleniyor: false };
  const ALAN = "@kullanici.mathcave.org";
  const kullaniciOku = (u) => {
    const e = u.email || "", yeni = e.endsWith(ALAN);
    return { id: u.id, ad: yeni ? e.slice(0, -ALAN.length) : ((u.user_metadata || {}).takma_ad || "").trim() || e, eskiEposta: yeni ? "" : e };
  };
  const dinleyiciler = new Set();
  const bildir = () => dinleyiciler.forEach((f) => { try { f(durum); } catch (e) {} });

  const ls = {
    al: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    koy: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  };
  const metaOku = () => { try { return JSON.parse(ls.al("mbdn.senkron")) || {}; } catch (e) { return {}; } };
  let meta = metaOku();
  meta.zaman = meta.zaman || {}; meta.anlik = meta.anlik || {};
  const metaYaz = () => ls.koy("mbdn.senkron", JSON.stringify(meta));
  durum.sonSenkron = meta.son || null;

  // Yerel değişiklikleri yakala (defterler iframe içinden de yazdığı için yoklama + storage olayı).
  // İlk görülen değer zaman damgası almaz: eski bir cihaz açılır açılmaz "en yeni" sayılmasın.
  function tara() {
    let degisti = false;
    for (const k of ANAHTARLAR) {
      const ham = ls.al(k);
      if (!(k in meta.anlik)) { meta.anlik[k] = ham; continue; }
      if (ham !== meta.anlik[k]) { meta.anlik[k] = ham; meta.zaman[k] = Date.now(); degisti = true; }
    }
    metaYaz();
    if (degisti && durum.kullanici) gonderZamanla();
  }

  // ---- Supabase ----
  let istemci = null;
  const SDK = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  const sdkYukle = () => new Promise((tamam, hata) => {
    if (window.supabase && window.supabase.createClient) return tamam();
    const s = document.createElement("script");
    s.src = SDK; s.async = true; s.onload = tamam; s.onerror = () => hata(new Error("sdk"));
    document.head.appendChild(s);
  });

  const MESAJLAR = [
    [/could not find the function/i, "Bu işlem sunucuda henüz kurulmamış. Site yöneticisine yaz."],
    [/duplicate key/i, "Bu kullanıcı adı alınmış. Başka bir ad dene."],
    [/permission denied for table/i, "sunucuda tablo izinleri eksik (site yöneticisi kurulum SQL'ini çalıştırmalı). İlerlemen bu tarayıcıda güvende."],
    [/invalid login credentials/i, "Kullanıcı adı ya da şifre yanlış."],
    [/already registered|already been registered/i, "Bu kullanıcı adı alınmış. Başka bir ad dene."],
    [/email not confirmed/i, "E-postanı henüz onaylamadın. Gelen kutundaki onay bağlantısına tıkla."],
    [/password should be at least|weak password/i, "Bu şifre çok zayıf; en az 8 karakterlik başka bir şifre dene."],
    [/same.*password|different from the old/i, "Yeni şifre eskisinden farklı olmalı."],
    [/rate limit|too many|security purposes/i, "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene."],
    [/invalid.*email|unable to validate email/i, "Geçerli bir e-posta adresi yaz."],
    [/failed to fetch|network|sdk/i, "Sunucuya ulaşılamadı. İnternet bağlantını kontrol et."],
  ];
  const turkce = (e) => {
    const m = (e && (e.message || e.error_description || String(e))) || "";
    const bul = MESAJLAR.find(([re]) => re.test(m));
    return bul ? bul[1] : "Bir sorun oluştu" + (m ? `: ${m}` : ".");
  };
  const yonlendirmeAdresi = () => location.origin + location.pathname;

  async function satirCek() {
    const { data, error } = await istemci.from("ilerleme").select("veri, zaman").eq("user_id", durum.kullanici.id).maybeSingle();
    if (error) throw error;
    return data || { veri: {}, zaman: {} };
  }
  async function gonder() {
    if (!durum.kullanici) return false;
    tara();
    const veri = {};
    for (const k of ANAHTARLAR) {
      const ham = ls.al(k);
      if (ham != null) { try { veri[k] = JSON.parse(ham); } catch (e) {} }
    }
    const { error } = await istemci.from("ilerleme").upsert({ user_id: durum.kullanici.id, veri, zaman: meta.zaman, guncellendi: new Date().toISOString() });
    if (error) { durum.hata = turkce(error); bildir(); return false; }
    meta.son = durum.sonSenkron = Date.now(); metaYaz();
    durum.hata = ""; bildir();
    return true;
  }
  let gonderId = null;
  const gonderZamanla = () => { clearTimeout(gonderId); gonderId = setTimeout(() => gonder().catch(() => {}), 2500); };

  // Hesaptaki kayıtları al: her anahtarda hangisi daha yeni değiştiyse o kalır.
  async function cek() {
    if (!durum.kullanici) return;
    tara();
    const satir = await satirCek();
    const uz = satir.zaman || {};
    let uzaktanGeldi = false, yereldeYeni = false;
    for (const k of ANAHTARLAR) {
      const u = uz[k] || 0, y = meta.zaman[k] || 0;
      if (u > y) {
        let deger = k in (satir.veri || {}) ? satir.veri[k] : null;
        let zaman = u;
        if (k === "mbdn.cizim" && y) {
          // Çizimler sayfa sayfa birleştirilir: iki cihazda farklı sayfalara çizilenler kaybolmaz.
          let yerel = null;
          try { yerel = JSON.parse(ls.al(k)); } catch (e) {}
          const birlesik = birlestir(k, yerel, deger);
          if (JSON.stringify(birlesik) !== JSON.stringify(deger)) { yereldeYeni = true; zaman = Date.now(); }
          deger = birlesik;
        }
        const ham = deger == null ? null : JSON.stringify(deger);
        ls.koy(k, ham); meta.anlik[k] = ham; meta.zaman[k] = zaman; uzaktanGeldi = true;
      } else if (y > u) yereldeYeni = true;
    }
    metaYaz();
    if (uzaktanGeldi) window.dispatchEvent(new Event("mbdn:senkron"));
    if (yereldeYeni) await gonder(); else { meta.son = durum.sonSenkron = Date.now(); metaYaz(); }
  }

  // Bu tarayıcıda ilk kez bu hesapla giriş.
  async function ilkGiris() {
    const satir = await satirCek();
    const hesapsiz = !meta.uid; // tarayıcıdaki ilerleme kimseye ait değil → birleştir
    const simdi = Date.now();
    for (const k of ANAHTARLAR) {
      const uzak = (satir.veri || {})[k];
      let yerel = null;
      try { yerel = JSON.parse(ls.al(k)); } catch (e) {}
      const sonuc = hesapsiz ? birlestir(k, yerel, uzak) : uzak;
      const ham = sonuc == null ? null : JSON.stringify(sonuc);
      ls.koy(k, ham);
      meta.anlik[k] = ham;
      meta.zaman[k] = hesapsiz ? simdi : (satir.zaman || {})[k] || 0;
    }
    meta.uid = durum.kullanici.id;
    metaYaz();
    window.dispatchEvent(new Event("mbdn:senkron"));
    if (hesapsiz) await gonder(); else { meta.son = durum.sonSenkron = Date.now(); metaYaz(); }
  }

  async function oturumAcildi(kullanici) {
    if (durum.kullanici && durum.kullanici.id === kullanici.id) return;
    durum.kullanici = kullaniciOku(kullanici);
    durum.esitleniyor = true; bildir();
    try {
      if (meta.uid !== kullanici.id) await ilkGiris(); else await cek();
      durum.hata = "";
    } catch (e) { durum.hata = turkce(e); }
    durum.esitleniyor = false; bildir();
  }

  async function baslat() {
    try {
      await sdkYukle();
      istemci = window.supabase.createClient(ayar.supabaseUrl, ayar.anonKey, {
        auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: "mbdn.oturum" },
      });
      istemci.auth.onAuthStateChange((olay, oturum) => {
        if (olay === "PASSWORD_RECOVERY") { durum.sifreYenile = true; bildir(); location.hash = "#/hesap"; }
        if (oturum && oturum.user) setTimeout(() => oturumAcildi(oturum.user), 0);
        else if (olay === "SIGNED_OUT") { durum.kullanici = null; bildir(); }
      });
      const { data } = await istemci.auth.getSession();
      if (data.session) await oturumAcildi(data.session.user);
    } catch (e) {
      durum.hata = turkce(e);
    }
    // e-posta onayı / şifre sıfırlama bağlantısından gelen ?code=… adresten temizlensin
    const p = new URLSearchParams(location.search);
    if (p.has("code") || p.has("error_description")) {
      if (p.get("error_description")) durum.hata = "Bağlantı geçersiz ya da süresi dolmuş. Tekrar dene.";
      history.replaceState(null, "", location.pathname + location.hash);
    }
    durum.hazir = true; bildir();
  }

  // ---- dışa açılan işlemler ----
  const sonucu = async (fn) => {
    if (!istemci) return { ok: false, mesaj: durum.hata || "Hesap sistemi yüklenemedi." };
    try {
      const { data, error } = await fn();
      if (error) return { ok: false, mesaj: turkce(error) };
      return { ok: true, data };
    } catch (e) { return { ok: false, mesaj: turkce(e) }; }
  };

  // Kullanıcı adı: Supabase e-posta biçiminde bir kimlik istediği için "ad@kullanici.mathcave.org"
  // olarak gönderilir. Bu adres gerçek değildir, posta almaz; kullanıcıdan e-posta istenmez.
  // Eski e-postalı hesaplar e-postalarıyla girebilir ve hesap sayfasından kullanıcı adına geçer.
  const adDuzelt = (ad) => String(ad || "").trim().toLowerCase();
  function adHatasi(ad) {
    if (ad.length < 3 || ad.length > 20) return "Kullanıcı adı 3–20 karakter olmalı.";
    if (!/^[a-z][a-z0-9_]*$/.test(ad)) return "Kullanıcı adı harfle başlamalı; yalnızca a–z, rakam ve _ kullanılabilir (ç, ğ, ı, ö, ş, ü olmaz).";
    return "";
  }
  const sifreHatasi = (sifre) => (String(sifre || "").length < 8 ? "Şifre en az 8 karakter olmalı." : "");
  const kimlik = (ad) => (String(ad).includes("@") ? String(ad).trim() : adDuzelt(ad) + ALAN);

  const giris = (ad, sifre) => sonucu(() => istemci.auth.signInWithPassword({ email: kimlik(ad), password: sifre }));
  async function kayit(hamAd, sifre) {
    const ad = adDuzelt(hamAd), sorun = adHatasi(ad) || sifreHatasi(sifre);
    if (sorun) return { ok: false, mesaj: sorun };
    const r = await sonucu(() => istemci.auth.signUp({ email: ad + ALAN, password: sifre }));
    if (!r.ok) return r;
    // Panelde "Confirm email" açılırsa oturum gelmez: kullanıcı adıyla kayıt için o ayar kapalı olmalı.
    if (!(r.data && r.data.session)) return { ok: false, mesaj: "Bu kullanıcı adı alınmış ya da kayıt şu an kapalı. Başka bir ad dene." };
    return { ok: true };
  }
  // Eski e-postalı hesap: e-posta silinir, yerine kullanıcı adı gelir. Şifre ve ilerleme aynı kalır.
  async function kullaniciAdinaGec(hamAd) {
    const ad = adDuzelt(hamAd), sorun = adHatasi(ad);
    if (sorun) return { ok: false, mesaj: sorun };
    // Supabase e-posta değişikliğinde onay postası ister; bu yüzden veritabanı işlevi değiştirir.
    const r = await sonucu(() => istemci.rpc("kullanici_adina_gec", { ad }));
    if (!r.ok) return r;
    durum.kullanici = { ...durum.kullanici, ad, eskiEposta: "" }; bildir();
    await istemci.auth.refreshSession().catch(() => {}); // oturumdaki eski e-posta da silinsin
    return { ok: true };
  }
  const sifreSifirla = (email) => sonucu(() => istemci.auth.resetPasswordForEmail(email, { redirectTo: yonlendirmeAdresi() }));
  async function yeniSifre(sifre) {
    const sorun = sifreHatasi(sifre);
    if (sorun) return { ok: false, mesaj: sorun };
    const r = await sonucu(() => istemci.auth.updateUser({ password: sifre }));
    if (r.ok) { durum.sifreYenile = false; bildir(); }
    return r;
  }
  // Hesabı ve sunucudaki kaydı kalıcı siler (supabase-kurulum.sql → hesabimi_sil).
  // Bu tarayıcıdaki ilerleme kalır; artık hiçbir hesaba bağlı değildir.
  async function hesabiSil() {
    if (!istemci || !durum.kullanici) return { ok: false, mesaj: "Önce giriş yap." };
    clearTimeout(gonderId);
    const r = await sonucu(() => istemci.rpc("hesabimi_sil"));
    if (!r.ok) return r;
    durum.kullanici = null; durum.sonSenkron = null; durum.sifreYenile = false; durum.hata = "";
    meta = { zaman: {}, anlik: {} }; ls.koy("mbdn.senkron", null);
    await istemci.auth.signOut({ scope: "local" }).catch(() => {});
    tara(); bildir();
    return { ok: true };
  }
  async function cikis() {
    if (!istemci || !durum.kullanici) return { ok: true };
    let kaydedildi = false;
    try { kaydedildi = await gonder(); } catch (e) {}
    if (!kaydedildi) return { ok: false, mesaj: "Son değişikliklerin hesabına kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene." };
    await istemci.auth.signOut().catch(() => {});
    // Bu tarayıcıdaki kayıtları sil: ilerleme hesapta duruyor, sonraki kişi görmesin.
    ANAHTARLAR.forEach((k) => ls.koy(k, null));
    meta = { zaman: {}, anlik: {} }; ls.koy("mbdn.senkron", null);
    durum.kullanici = null; durum.sonSenkron = null; durum.sifreYenile = false; bildir();
    window.dispatchEvent(new Event("mbdn:senkron"));
    return { ok: true };
  }
  async function simdiEsitle() {
    if (!durum.kullanici) return { ok: false };
    durum.esitleniyor = true; bildir();
    try { await cek(); durum.esitleniyor = false; bildir(); return { ok: !durum.hata, mesaj: durum.hata }; }
    catch (e) { durum.esitleniyor = false; durum.hata = turkce(e); bildir(); return { ok: false, mesaj: durum.hata }; }
  }

  // ---- başlangıç ----
  if (kurulu) {
    tara();
    baslat();
    setInterval(tara, 4000);
    window.addEventListener("storage", (e) => { if (ANAHTARLAR.includes(e.key)) tara(); });
    let sonCekme = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (!durum.kullanici) return;
      if (document.visibilityState === "hidden") { tara(); clearTimeout(gonderId); gonder().catch(() => {}); }
      else if (Date.now() - sonCekme > 30000) { sonCekme = Date.now(); cek().catch(() => {}); }
    });
  }

  return {
    durum: () => durum,
    dinle: (f) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f); },
    giris, kayit, cikis, sifreSifirla, yeniSifre, kullaniciAdinaGec, hesabiSil, simdiEsitle, birlestir,
  };
})();
if (typeof module !== "undefined") module.exports = Hesap;
