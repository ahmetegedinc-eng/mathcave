// =====================================================================
//  SİTE AYARLARI
// =====================================================================

const AYARLAR = {
  siteAdi: "MathCave",
  slogan: "Matematik bölümü ders notları, testler ve örnek vizeler",

  // Yorumlar (Giscus — GitHub Discussions tabanlı, ücretsiz).
  // Site GitHub'da yayınlandıktan sonra https://giscus.app adresinden
  // depo bilgilerini alıp aşağıya yaz. Boş kaldığı sürece ders
  // sayfalarında "Yorumlar yayından sonra açılacak" notu görünür.
  yorumlar: {
    repo: "",        // ör. "kullanici/matematik-notlari"
    repoId: "",
    kategori: "",    // ör. "Yorumlar"
    kategoriId: "",
  },

  // Hata bildirimi (#/bildir) — Web3Forms (ücretsiz, ayda 250 bildirim). https://web3forms.com
  // adresinde e-postanı yazınca gelen "Access Key"i buraya yaz; bildirimler o e-postaya gelir.
  // Bu anahtar gizli değildir (e-postanı göstermez). Boş kaldığı sürece "Hata bildir" düğmesi ve bağlantısı gizlenir (alt bilgide "bana yaz" yazar).
  bildirim: {
    web3formsKey: "",
  },

  // Gizlilik sayfasında (#/gizlilik) ve alt bilgide görünen iletişim bilgisi (isteğe bağlı).
  // Herkes görür: kişisel e-postan yerine ayrı bir adres yaz.
  iletisim: {
    ad: "",
    eposta: "",
  },

  // Hesap sistemi (Supabase). 24 Aralık 2026'da KVKK nedeniyle KAPATILDI: kişisel veri sunucuda
  // tutulmasın diye ilerleme yalnızca tarayıcıda saklanır. Yeniden açmadan önce README → "Hesap sistemi".
  // Boş kaldığı sürece "Giriş" düğmesi görünmez ve ilerleme yalnızca tarayıcıda saklanır.
  // anonKey gizli bir anahtar DEĞİLDİR (Supabase'in "anon public" / "publishable" anahtarı);
  // veriyi koruyan şey araclar/supabase-kurulum.sql'deki güvenlik kurallarıdır.
  // "service_role" / "secret" anahtarını ASLA buraya yazma.
  hesap: {
    supabaseUrl: "", // ör. "https://abcdefgh.supabase.co"
    anonKey: "",
  },
};
