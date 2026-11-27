# Kanıtlar

## Yapı
- Ana sayfada 47 etkileşimli öğe var.
- Arama iki yerden açılıyor: üst menüdeki "Ara ⌘K" (`index.html`) ve sayfadaki arama kutusu (`js/uygulama.js:361`). İkisi aynı pencereyi açıyor.
- Ders kartında dersin adı iki kez geçiyor: kapak görselinde ve başlıkta. Bu tekrar, kullanıcının daha önceki isteğiyle eklendi.

## Görsel
- Kullanılan renkler `:root` içinde tanımlı (`css/stil.css:4-29`). CSS'te 23 farklı hex değeri var.
- Yazı boyutları (önce): 11 · 11.5 · 12 · 13 · 14 · 16 · 17 · 21 · 23 · 26 · 28 · 46 px. Buçuklu boyutlar ölçeğin dışında kalıyordu.
- Ana metinlerde kontrast sorunu yok. Ölçümde 4.5:1'in altında kalan tek örnekler, yeşil zemin üzerindeki koyu yazılar; bunlar yanlış alarm.
- Durumlar:
  - Boş durum var: takvim ("Henüz sınav eklenmedi"), sözlük ("Bu aramaya uygun terim yok").
  - Hata durumu var: 404 sayfası ("Bu sayfa bulunamadı").
  - Klavye odağı var: `:focus-visible` (`css/stil.css:58`).
  - Hareket azaltma tercihine uyuluyor: `prefers-reduced-motion` (`css/stil.css:532`).
- Mobil (375 px):
  - Ders sayfasındaki sekmeler ekrandan taşıyordu. "Formül Kâğıdı" görünmüyordu ve kaydırılabildiğine dair bir işaret yoktu (`css/stil.css:294`).
  - Arama kutusundaki yazı "(ör. Lag" diye kesiliyordu (`js/uygulama.js:361`).

## Metin ve dürüstlük
- Alt bilgide "İlerlemen ve sınav takvimin yalnızca bu tarayıcıda saklanır." yazıyor; bu, sitenin gerçek davranışıyla aynı.
- Defteri olmayan dersler "Yakında" olarak gösteriliyor.
- Abartılı ifade ya da yanıltıcı tasarım yok.

## Ağırlık
- Uygulama JS ve CSS'i sıkıştırılmamış hâliyle yaklaşık 267 KB. Defterler buna dahil değil.
- Google Fonts'tan 3 yazı tipi ailesi yükleniyor.
- Boşta çalışan bir animasyon yok. Konsolda hata yok.

## Erişilebilirlik
- "İçeriğe geç" bağlantısı var.
- `nav` için `aria-label`, ikon butonlar için `title` ve `aria-label` tanımlı (`js/uygulama.js:480-481`).
