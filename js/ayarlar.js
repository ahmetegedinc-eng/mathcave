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

  // Hesap sistemi (Supabase — ücretsiz). Kurulum: README.md → "Hesap sistemi".
  // Boş kaldığı sürece "Giriş" düğmesi görünmez ve ilerleme yalnızca tarayıcıda saklanır.
  // anonKey gizli bir anahtar DEĞİLDİR (Supabase'in "anon public" / "publishable" anahtarı);
  // veriyi koruyan şey araclar/supabase-kurulum.sql'deki güvenlik kurallarıdır.
  // "service_role" / "secret" anahtarını ASLA buraya yazma.
  hesap: {
    supabaseUrl: "https://epmqxlmsmmnravvoolrf.supabase.co", // ör. "https://abcdefgh.supabase.co"
    anonKey: "sb_publishable_J6EDsUPsWaU2T4cLbCeUMw_qnVhSo7a",
  },
};
