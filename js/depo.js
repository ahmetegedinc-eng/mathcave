/*
 * Tarayıcıda saklanan veriler (yalnızca bu cihazda, bu tarayıcıda).
 *   mbdn.ilerleme : { KOD: { sayfaId: { g: görüldü, c: çalışıldı, d: doğru, n: soru, s: skor zamanı } } }
 *   mbdn.son      : { k, b, id, t }   kaldığın yer
 *   mbdn.takvim   : [ { id, k, tur, tarih, saat, konular? } ]  konular: plana girecek konu id'leri (yoksa tümü)
 *   mbdn.grafik   : grafik çizicinin son durumu
 *   mbdn.sinav    : { KOD: "1v" | "2v" | "final" }  ders sayfasında seçili sınav (yoksa tümü)
 *   mbdn.vize     : vize oluşturucunun son ayarları
 *   mbdn.gorulen  : { KOD: { soruId: zaman } }  oluşturulan vizelerde çıkan sorular
 *   mbdn.cizim    : kalem çizimleri (defterler/defter-kalem.js)
 *   mbdn.hatalar  : { KOD: { "sayfa:sıra": {...} } }  hata defteri (defterler/defter-ek.js yazar)
 *   mbdn.kartlar  : { terim: { k: kutu, t: sonraki tekrar, s: son tekrar } }  tekrar kartları
 *   mbdn.ispat    : { ispat id: { k: Kolay en iyi %, z: Zor en iyi %, t: son bitiş } }  İspatı tamamla
 *   mbdn.ispatmod : "k" | "z"  İspatı tamamla modu (eşitlenmez)
 *   mbdn.tema     : "sistem" | "koyu" | "acik"  site ve defterlerin teması (Ayarlar); yoksa koyu
 *   mbdn.gece     : eski defter gece modu tercihi ("1"/"0"); mbdn.tema yoksa defterlerde hâlâ okunur
 *   mbdn.derslerim: [ders kodu…]  Ayarlar → Derslerim (ana sayfa sekmesi, Bu hafta, günün testi)
 *   mbdn.yazi     : "kucuk" | "normal" | "buyuk" | "cok"  defterlerde yazı boyutu
 *   mbdn.pomodoro : pomodoro sayacının ayarları ve o anki durumu (eşitlenmez)
 *   mbdn.odak     : [ { t: bitiş ms, dk, k: ders kodu | null } ]  tamamlanan pomodoro çalışma turları
 */
const Depo = (() => {
  const oku = (anahtar, varsayilan) => {
    try {
      const v = localStorage.getItem(anahtar);
      return v ? JSON.parse(v) : varsayilan;
    } catch (e) { return varsayilan; }
  };
  const yaz = (anahtar, deger) => {
    try { localStorage.setItem(anahtar, JSON.stringify(deger)); return true; } catch (e) { return false; }
  };
  const sil = (anahtar) => { try { localStorage.removeItem(anahtar); } catch (e) {} };

  const ilerleme = () => oku("mbdn.ilerleme", {});
  /** Bir test kaydında cevaplanan soru sayısı (eski kayıtlarda yoksa toplam soru). */
  const cevaplanan = (x) => (x && (x.a || x.n)) || 0;

  /** Bir dersin özet ilerlemesi (DIZIN'deki sayfa listelerine göre). */
  /** sinav verilirse ("1v", "2v", "final") yalnızca o sınavın ve genel sayfaların sayılır. */
  function dersOzeti(kod, sinav) {
    const tam = typeof DIZIN !== "undefined" ? DIZIN[kod] : null;
    if (!tam) return null;
    const suz = (liste) => (sinav ? liste.filter((x) => !x.s || x.s === sinav) : liste);
    const dz = { notlar: suz(tam.notlar), testler: suz(tam.testler), vizeler: suz(tam.vizeler) };
    const k = ilerleme()[kod] || {};
    const say = (liste, fn) => liste.filter((s) => fn(k[s.id] || {})).length;
    const testler = dz.testler;
    const cozulen = testler.filter((t) => k[t.id] && k[t.id].n);
    const dogru = cozulen.reduce((a, t) => a + k[t.id].d, 0);
    const toplam = cozulen.reduce((a, t) => a + cevaplanan(k[t.id]), 0);
    const notlar = { bitti: say(dz.notlar, (x) => x.c), toplam: dz.notlar.length };
    const test = { bitti: testler.filter((t) => (k[t.id] || {}).c || (k[t.id] || {}).n).length, toplam: testler.length };
    const vize = { bitti: say(dz.vizeler, (x) => x.c), toplam: dz.vizeler.length };
    const hepsi = notlar.toplam + test.toplam + vize.toplam;
    return {
      notlar, testler: test, vizeler: vize,
      basari: toplam ? dogru / toplam : null,
      cozulenTest: cozulen.length,
      oran: hepsi ? (notlar.bitti + test.bitti + vize.bitti) / hepsi : 0,
      kayit: k,
    };
  }

  // Tek seferlik taşıma: Matematik Analiz 3'ün kodu MAT2042 → MAT2041 oldu
  // (Bologna müfredatına göre; MAT2042 artık Matematik Analiz 4).
  if ((oku("mbdn.surum", 1) || 1) < 2) {
    const il = ilerleme();
    if (il.MAT2042 && !il.MAT2041) { il.MAT2041 = il.MAT2042; delete il.MAT2042; yaz("mbdn.ilerleme", il); }
    const son = oku("mbdn.son", null);
    if (son && son.k === "MAT2042") { son.k = "MAT2041"; yaz("mbdn.son", son); }
    const tk = oku("mbdn.takvim", null);
    if (Array.isArray(tk) && tk.some((s) => s.k === "MAT2042")) yaz("mbdn.takvim", tk.map((s) => (s.k === "MAT2042" ? { ...s, k: "MAT2041" } : s)));
    yaz("mbdn.surum", 2);
  }

  return { oku, yaz, sil, ilerleme, cevaplanan, dersOzeti };
})();
