// "Bu hafta" sayfasındaki "Son güncelleme" kutusu. Her push'tan önce baştan yazılır (eskisi silinir):
//   zaman: commit'in Türkiye saati ("YYYY-AA-GGTSS:DD")
//   maddeler: ders başına en çok iki kısa cümle; kod (varsa) ve bağlantı (varsa) isteğe bağlı
window.GUNCELLEME = {
  zaman: "2027-01-02T14:28",
  maddeler: [
    { kod: "MAT2171", metin: "37 çıkmış final sorusu adım adım çözümleriyle, 4 final denemesi ve notlara eksik ders örnekleri eklendi. Vize havuzuna 64 yeni soru geldi.",
      bag: "testler/cf1", bagAd: "Çıkmış finallere git" },
    { kod: "MAT2041", metin: "23 soruluk yeni final alıştırmaları ve vize havuzuna 12 soru eklendi. Ekstremum, Lagrange ve vektör analizi örneklerinin çözümleri ayrıntılandırıldı.",
      bag: "notlar/uyg4", bagAd: "Final alıştırmalarına git" },
  ],
};
