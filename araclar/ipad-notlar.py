#!/usr/bin/env python3
"""iPad notu PDF'leri: her dersin notlar bölümündeki her sayfayı el yazısı görünümlü ayrı bir PDF'e çevirir.

    python3 araclar/ipad-notlar.py                 # bütün dersler
    python3 araclar/ipad-notlar.py analiz-3        # yalnızca bir ders (klasör adı)
    python3 araclar/ipad-notlar.py analiz-3 u11    # yalnızca bazı sayfalar
    python3 araclar/ipad-notlar.py --degisen       # yalnızca kaynağı PDF'ten yeni olan sayfalar

Çıktı: ipad/<klasör>/<sayfa id>.pdf ve sitenin listesi js/ipad.js (window.IPAD).
Görünüm araclar/ipad-notlar.css'te. Google Chrome gerekir (başsız yazdırma).
İçerik kaynak/<klasör>/sayfalar/<id>.html'den gelir; sayfa değişince aracı yeniden çalıştır.
"""
import glob, html, importlib, json, os, re, subprocess, sys, tempfile

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# Defterin betikleri formülleri ekrana geldikçe işler; yazdırırken hepsi hemen işlensin.
ON_BETIK = """<script>
(function(){var G=function(cb){this.cb=cb;};
G.prototype.observe=function(el){var o=this;setTimeout(function(){o.cb([{target:el,isIntersecting:true,intersectionRatio:1}],o);},0);};
G.prototype.unobserve=G.prototype.disconnect=function(){};G.prototype.takeRecords=function(){return[];};
window.IntersectionObserver=G;})();
</script>"""
SON_BETIK = """<script>
document.querySelectorAll('details').forEach(function(d){d.open=true;});
document.querySelectorAll('section.sheet h3, section.sheet h4').forEach(function(h){
  var o=h.previousElementSibling;if(!o||!o.matches('.box'))return;
  var a=document.createElement('div');a.className='ara';h.parentNode.insertBefore(a,h);
});
// kutu etiketinden sonra yeni bir blok başlıyorsa etiketi o bloğa bağla (bkz. ipad-notlar.css .tek)
document.querySelectorAll('.lab').forEach(function(l){
  var n=l.nextSibling;while(n&&n.nodeType===3&&!n.textContent.trim())n=n.nextSibling;
  if(n&&n.nodeType===1&&!/^inline/.test(getComputedStyle(n).display))l.classList.add('tek');
});
window.addEventListener('load',function(){
  if(!window.katex)return;
  document.querySelectorAll('.mx').forEach(function(el){
    if(el.querySelector('.katex'))return;
    try{katex.render(el.textContent,el,{displayMode:el.classList.contains('d'),throwOnError:false,strict:false,
      macros:{"\\\\lt":"<","\\\\gt":">","\\\\R":"\\\\mathbb{R}","\\\\Z":"\\\\mathbb{Z}","\\\\Q":"\\\\mathbb{Q}","\\\\N":"\\\\mathbb{N}","\\\\C":"\\\\mathbb{C}"}});}catch(e){}
  });
  // sayfa genişliğine sığmayan blok formülleri küçült (kesilmesin; en az %55)
  document.querySelectorAll('.katex-display').forEach(function(d){
    var k=d.firstElementChild;if(!k)return;
    var w=d.clientWidth,s=k.scrollWidth;
    if(w>0&&s>w+1)d.style.fontSize=Math.max(55,Math.floor(w/s*100))+'%';
  });
});
</script>"""


def _kagit():
    """Kareli kâğıt: tek bir SVG yolu (resim değil, vektör; PDF küçük kalır). Ölçüler mm."""
    d = "".join(f"M{x} 0V297" for x in range(0, 211, 6)) + "".join(f"M0 {y}H210" for y in range(0, 298, 6))
    return ('<svg class="ipad-kagit" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" preserveAspectRatio="none">'
            '<rect width="210" height="297" fill="#fffdf6"/>'
            f'<path d="{d}" stroke="#d9e0ef" stroke-width=".18" fill="none"/>'
            '<line x1="18" y1="0" x2="18" y2="297" stroke="#e08a8a" stroke-width=".35"/></svg>')


KAGIT = _kagit()


def oku(yol):
    with open(yol, encoding="utf-8") as f:
        return f.read()


def duz(t):
    t = re.sub(r"<br\s*/?>", " ", t)
    t = re.sub(r"<small\b.*?</small>", "", t, flags=re.S)
    t = re.sub(r"<span class=\"mx[^\"]*\">(.*?)</span>", r"\1", t, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", t))).strip()


def baslik(parca, sid):
    m = (re.search(r"<h2\b[^>]*>(.*?)</h2>", parca, re.S) or re.search(r"<h1\b[^>]*>(.*?)</h1>", parca, re.S)
         or re.search(r"<h3 class=\"ch\"[^>]*>(.*?)</h3>", parca, re.S))  # Cebir konu sayfaları: başlık h3.ch
    ad = duz(re.sub(r'<span class="msupsub">', "\x01", m.group(1))) if m else sid
    # önceden işlenmiş KaTeX alt indisi (Cebir 1.8 "A_n") → Unicode alt indis; görünmez boşlukları at
    ad = re.sub("\x01(\\w)", lambda k: k.group(1).translate(str.maketrans("0123456789aeiklmnoprstx", "₀₁₂₃₄₅₆₇₈₉ₐₑᵢₖₗₘₙₒₚᵣₛₜₓ")), ad)
    ad = re.sub("[\x01\u200b]", "", ad)
    t = re.search(r'<div class="tab">(.*?)</div>', parca, re.S)
    if ad == "Notları" and t:  # Cebir kapağı: ders adı sekme yazısında ("Cebir 1 · Algebra I")
        ad = duz(t.group(1)).split(" · ")[0] + " Notları"
    return ad


def ders_adi(klasor):
    """Ders adını js/veriler.js'ten (klasör → ad) bulmaya çalışır; bulamazsa defterin menü başlığı."""
    menu = oku(os.path.join(KOK, "kaynak", klasor, "menu.html"))
    m = re.search(r'class="side-title">(.*?)</div>', menu, re.S)
    return duz(m.group(1)) if m else klasor


def notlar(d):
    return [p for p in d["sayfalar"] if p.get("bolum") == "notlar" and not p.get("gizli")]


def pdf_yap(d, p, css, ust, alt, hedef):
    klasor = d["klasor"]
    parca = oku(os.path.join(KOK, "kaynak", klasor, "sayfalar", p["id"] + ".html"))
    ust_bilgi = f'<div class="ipad-ust">{html.escape(ders_adi(klasor))} · MathCave</div>'
    parca = re.sub(r'(<section\b[^>]*>)', r"\1" + ust_bilgi, parca, count=1)
    parca = KAGIT + parca
    on = ust.replace("<!--MENU-->", "")
    on = on.replace("</head>", ON_BETIK + "<style>" + css + "</style></head>", 1)
    sayfa = on + parca + alt.replace("</body>", SON_BETIK + "</body>", 1) if "</body>" in alt else on + parca + alt + SON_BETIK
    # Göreli bağlantılar (resimler) çalışsın diye geçici dosya defter klasöründe.
    gecici_klasor = os.path.join(KOK, "defterler", klasor)
    os.makedirs(gecici_klasor, exist_ok=True)
    fd, gecici = tempfile.mkstemp(prefix="_ipad_", suffix=".html", dir=gecici_klasor)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(sayfa)
    try:
        os.makedirs(os.path.dirname(hedef), exist_ok=True)
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                        "--run-all-compositor-stages-before-draw", "--virtual-time-budget=15000",
                        "--print-to-pdf=" + hedef, "file://" + gecici],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    finally:
        os.remove(gecici)


def main():
    arg = [a for a in sys.argv[1:] if not a.startswith("--")]
    degisen = "--degisen" in sys.argv
    css = oku(os.path.join(KOK, "araclar", "ipad-notlar.css"))
    dersler = [json.load(open(y, encoding="utf-8")) for y in sorted(glob.glob(os.path.join(KOK, "kaynak", "*", "ders.json")))]
    sec_ders = arg[:1]
    sec_sayfa = set(arg[1:])
    for d in dersler:
        if sec_ders and d["klasor"] != sec_ders[0]:
            continue
        ust = oku(os.path.join(KOK, "kaynak", d["klasor"], "ust.html"))
        alt = oku(os.path.join(KOK, "kaynak", d["klasor"], "alt.html"))
        for p in notlar(d):
            if sec_sayfa and p["id"] not in sec_sayfa:
                continue
            kaynak = os.path.join(KOK, "kaynak", d["klasor"], "sayfalar", p["id"] + ".html")
            hedef = os.path.join(KOK, "ipad", d["klasor"], p["id"] + ".pdf")
            if degisen and os.path.exists(hedef) and os.path.getmtime(hedef) >= max(
                    os.path.getmtime(kaynak), os.path.getmtime(os.path.join(KOK, "araclar", "ipad-notlar.css"))):
                continue
            pdf_yap(d, p, css, ust, alt, hedef)
            print(f"✓ {d['klasor']}/{p['id']}.pdf  {os.path.getsize(hedef) // 1024} KB")
    liste_yaz(dersler)


def liste_yaz(dersler):
    """js/ipad.js: sitede gösterilecek liste (yalnızca PDF'i olan sayfalar, ders.json sırasıyla)."""
    liste = {}
    for d in dersler:
        ogeler = []
        for p in notlar(d):
            yol = os.path.join(KOK, "ipad", d["klasor"], p["id"] + ".pdf")
            if not os.path.exists(yol):
                continue
            parca = oku(os.path.join(KOK, "kaynak", d["klasor"], "sayfalar", p["id"] + ".html"))
            ogeler.append({"id": p["id"], "ad": baslik(parca, p["id"]), "s": p.get("sinav", "genel"),
                           "kb": max(1, os.path.getsize(yol) // 1024)})
        if ogeler:
            liste[d["kod"]] = {"klasor": d["klasor"], "notlar": ogeler}
    with open(os.path.join(KOK, "js", "ipad.js"), "w", encoding="utf-8") as f:
        f.write("/* OTOMATİK üretilir: araclar/ipad-notlar.py — elle düzenleme. */\nwindow.IPAD=" +
                json.dumps(liste, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("✓ js/ipad.js yazıldı:", sum(len(v["notlar"]) for v in liste.values()), "PDF")
    # Liste değişti: index.html'deki ?v= sürümü de yenilensin (yoksa tarayıcı eski listeyi kullanabilir).
    importlib.import_module("defter-hazirla").index_surumle()


if __name__ == "__main__":
    main()
