#!/usr/bin/env python3
"""
Defter hazırlama aracı
======================

Her dersin kaynağı kaynak/<klasör>/ altında parça parça durur:

    ders.json        sayfaların listesi: sırası, bölümü, sınavı, gizli mi
    ust.html         defterin başı (stiller, <head>); <!--MENU--> yerine menu.html girer
    menu.html        kenar menüsü (<nav id="side">)
    alt.html         defterin sonu (betikler)
    sayfalar/<id>.html   her sayfa ayrı dosyada (<section class="sheet" id="<id>">)
    sorular.json     vize oluşturucunun soru havuzu (isteğe bağlı, aşağıya bak)
    sorular/<id>.html    havuzdaki her soru: mbdn-soru-metin + mbdn-cozum blokları

Araç bunları birleştirip her ders için defterler/<klasör>/ altına notlar.html, testler.html,
vizeler.html, formul.html ve (havuz varsa) vize.html üretir, js/dizin.js dosyasını yazar.

Kullanım (sitenin ana klasöründe):

    python3 araclar/defter-hazirla.py

ders.json alanları
------------------
    kod      : ders kodu (js/veriler.js ile aynı)
    klasor   : kaynak/ ve defterler/ altındaki klasör adı
    formul   : formül kâğıdında gösterilecek sayfa id'leri
    birim    : [desen, yerine]  bir test id'sinden konu sayfası id'sini bulur (ör. t3a → u3) ya da null
    sayfalar : [{ id, bolum, sinav, gizli }]
        bolum : notlar | testler | vizeler
        sinav : genel | 1v | 2v | final     (genel: her sınav seçiminde görünür)
        gizli : true ise sayfa sitede gösterilmez (dosyası silinmez)
        eklendi: "YYYY-AA-GG"  sayfanın siteye eklendiği gün ("Bu hafta" sayfası bunu kullanır).
                 Git'te henüz kayıtlı olmayan yeni bir sayfada yoksa araç bugünün tarihini yazar.
        hafta : dönemin kaçıncı haftasının konusu (ör. 9). Testler haftayı konu sayfasından alır.
        islendi: "YYYY-AA-GG" ya da ["YYYY-AA-GG", ...]  konunun derste işlendiği gün(ler). Bir konu
                 birden çok derse yayıldıysa her günü yaz; "Bu hafta" sayfası konuyu her gününün altında
                 gösterir (yoksa eklendi tarihini kullanır). Sayfadaki <span class="gun">30 Kasım</span>
                 etiketleri bu listeyle uyuşmalı; araç her günde hangi bölümlerin işlendiğini bunlardan çıkarır.

sorular.json alanları
---------------------
    konular : [{ id, ad }]   seçilebilir konular (id'ler ders.json'daki konu sayfalarıdır)
    sorular : [{ id, kaynak, puan, zorluk, tur, konular, gizli? }]
        zorluk : Kolay | Orta | Zor
        tur    : teorik | uygulama
        konular: yukarıdaki konu id'leri
    vize.html?soru=a,b,c  yalnızca seçilen soruları sırayla gösterir (defter-ek.js)
"""
import datetime
import hashlib
import glob
import html
import subprocess
import json
import os
import re
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BOLUM_SIRASI = ["notlar", "testler", "vizeler"]
SINAVLAR = ["genel", "1v", "2v", "final"]
ZORLUK = {"e": "Kolay", "m": "Orta", "h": "Zor"}
KALMAMALI = ["Vize Çalışma Defteri", "Vize Defteri", "Özgür", "Eda Yıldız"]

UYARILAR = []


def uyar(*a):
    metin = " ".join(str(x) for x in a)
    UYARILAR.append(metin)
    print("  UYARI:", metin)


def duz_metin(parca):
    """HTML parçasını okunur düz metne çevirir (KaTeX MathML kopyalarını atar)."""
    parca = re.sub(r"<math.*?</math>", "", parca, flags=re.S)
    parca = re.sub(r'<span class="katex-mathml">.*?</span>', "", parca, flags=re.S)
    parca = re.sub(r"<br\s*/?>", " ", parca)
    parca = re.sub(r"<[^>]+>", "", parca)
    parca = html.unescape(parca)
    return re.sub(r"\s+", " ", parca).strip()


def sayfa_basligi(parca):
    m = re.search(r"<h[12][^>]*>(.*?)</h[12]>", parca, re.S) or \
        re.search(r'<h3 class="ch"[^>]*>(.*?)</h3>', parca, re.S)  # Cebir konu sayfaları
    if not m:
        return ""
    ic = re.sub(r'<span class="lvl[^"]*">.*?</span>|<small>.*?</small>', "", m.group(1), flags=re.S)
    return duz_metin(ic).replace("\u200b", "")  # işlenmiş KaTeX'ten kalan sıfır genişlikli boşluk


AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim",
         "Kasım", "Aralık"]


def islendi_listesi(p):
    e = p.get("islendi")
    return sorted(set(e if isinstance(e, list) else [e])) if e else []


def gun_bolumleri(d, sid, parca, gunler):
    """Sayfadaki <span class="gun">…</span> etiketlerinden {gün: [bölüm no, …]} ile {bölüm no: başlık id} çıkarır ve
    etiketlerin ders.json'daki islendi listesiyle uyuşup uyuşmadığını denetler."""
    if not gunler:
        return {}, {}
    yillar = sorted({int(g[:4]) for g in gunler})
    gb, bi, bolum = {}, {}, ""
    for m in re.finditer(r'<h[2-5]([^>]*)>\s*(\d+(?:\.\d+)+)|<span class="gun">(.*?)</span>', parca, re.S):
        if m.group(2):
            bolum = m.group(2)
            # Bölümün bağlantı hedefi: başlığın id'si, yoksa ondan sonraki ilk id (ör. Cebir h3 → ilk h4).
            hid = re.search(r'\bid="([^"]+)"', m.group(1)) or re.compile(r'\bid="([^"]+)"').search(parca, m.end())
            if hid:
                bi[bolum] = hid.group(1)
            continue
        for gun, ay in re.findall(r"(\d{1,2}) (" + "|".join(AYLAR) + ")", m.group(3)):
            adaylar = [datetime.date(y, AYLAR.index(ay) + 1, int(gun)) for y in
                       (yillar[0] - 1, yillar[0], yillar[-1], yillar[-1] + 1)]
            t = min(adaylar, key=lambda a: min(abs((a - datetime.date.fromisoformat(g)).days) for g in gunler)).isoformat()
            liste = gb.setdefault(t, [])
            if bolum and bolum not in liste:
                liste.append(bolum)
    if gb:
        for t in sorted(set(gb) - set(gunler)):
            uyar(f"{d['kod']}: '{sid}' sayfasında {t} günü etiketli ama ders.json islendi listesinde yok")
        for t in sorted(set(gunler) - set(gb)):
            uyar(f"{d['kod']}: '{sid}' islendi listesinde {t} var ama sayfada o güne ait gün etiketi yok")
    bi = {b: bi[b] for b in sorted({b for l in gb.values() for b in l}) if b in bi}
    return gb, bi


def zorluk(parca):
    bas = parca[:1500]
    m = re.search(r'class="lvl ([emh])\b', bas) or re.search(r'class="tab t([emh])\b', bas)
    return ZORLUK.get(m.group(1), "") if m else ""


def oku(yol):
    with open(yol, encoding="utf-8") as f:
        return f.read()


def ders_listesi():
    """kaynak/*/ders.json dosyalarını okur."""
    dersler = []
    for yol in sorted(glob.glob(os.path.join(KOK, "kaynak", "*", "ders.json"))):
        with open(yol, encoding="utf-8") as f:
            dersler.append(json.load(f))
    return dersler


def git_kayitli(kaynak):
    """kaynak/<ders>/sayfalar altında git'te kayıtlı sayfa id'leri; git yoksa None."""
    try:
        cikti = subprocess.run(["git", "ls-files", "--", os.path.join(kaynak, "sayfalar")], cwd=KOK,
                               capture_output=True, text=True, timeout=20)
    except (OSError, subprocess.SubprocessError):
        return None
    if cikti.returncode != 0:
        return None
    return {os.path.basename(y)[:-5] for y in cikti.stdout.split() if y.endswith(".html")}


def tarih_damgala(d, kaynak):
    """Yeni (git'te olmayan) sayfalara bugünün tarihini 'eklendi' olarak yazar."""
    kayitli = git_kayitli(kaynak)
    if kayitli is None:
        return
    bugun = datetime.date.today().isoformat()
    yeni = [p for p in d["sayfalar"] if not p.get("eklendi") and p["id"] not in kayitli
            and os.path.exists(os.path.join(kaynak, "sayfalar", p["id"] + ".html"))]
    if not yeni:
        return
    for p in yeni:
        p["eklendi"] = bugun
    with open(os.path.join(kaynak, "ders.json"), "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"   eklendi = {bugun}:", ", ".join(p["id"] for p in yeni))


def hazirla(d, dizin):
    kaynak = os.path.join(KOK, "kaynak", d["klasor"])
    print(f"• {d['kod']}  kaynak/{d['klasor']}/")

    tarih_damgala(d, kaynak)

    # ---- ders.json denetimi ----
    GUN_ADLARI = ["pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi", "pazar"]
    ders_gunleri = d.get("ders_gunleri") or []
    for g in ders_gunleri:
        if g not in GUN_ADLARI:
            uyar(f"{d['kod']}: ders_gunleri içinde geçersiz gün: {g}")
    gorulen_id = set()
    for p in d["sayfalar"]:
        for t in islendi_listesi(p) if ders_gunleri else []:
            try:
                g = GUN_ADLARI[datetime.date.fromisoformat(t).weekday()]
            except (TypeError, ValueError):
                continue
            if g not in ders_gunleri:
                uyar(f"{d['kod']}: '{p['id']}' {t} ({g}) günü işlendi diyor ama ders programında o gün bu ders yok ({', '.join(ders_gunleri)})")
        for alan in ("eklendi", "islendi"):
            e = p.get(alan)
            for t in ([] if e is None else e if alan == "islendi" and isinstance(e, list) else [e]):
                try:
                    datetime.date.fromisoformat(t)
                except (TypeError, ValueError):
                    uyar(f"{d['kod']}: '{p['id']}' için {alan} tarihi geçersiz: {t} (YYYY-AA-GG olmalı)")
        h = p.get("hafta")
        if h is not None and not (isinstance(h, int) and 1 <= h <= 20):
            uyar(f"{d['kod']}: '{p['id']}' için hafta geçersiz: {h} (1–20 arası bir sayı olmalı)")
        if p["id"] in gorulen_id:
            uyar(f"{d['kod']}: '{p['id']}' listede iki kez var")
        gorulen_id.add(p["id"])
        if p.get("bolum") not in BOLUM_SIRASI:
            uyar(f"{d['kod']}: '{p['id']}' için bölüm geçersiz: {p.get('bolum')}")
        if p.get("sinav", "genel") not in SINAVLAR:
            uyar(f"{d['kod']}: '{p['id']}' için sınav geçersiz: {p.get('sinav')}")
    dosyalar = {os.path.basename(y)[:-5] for y in glob.glob(os.path.join(kaynak, "sayfalar", "*.html"))}
    for eksik in sorted(gorulen_id - dosyalar):
        uyar(f"{d['kod']}: sayfalar/{eksik}.html dosyası yok")
    for fazla in sorted(dosyalar - gorulen_id):
        uyar(f"{d['kod']}: sayfalar/{fazla}.html ders.json listesinde yok (sitede görünmez)")

    gorunen = [p for p in d["sayfalar"] if not p.get("gizli") and p["id"] in dosyalar
               and p.get("bolum") in BOLUM_SIRASI]
    bolum_of = {p["id"]: p["bolum"] for p in gorunen}
    sinav_of = {p["id"]: p.get("sinav", "genel") for p in gorunen}
    kayit_of = {p["id"]: p for p in gorunen}
    bilgiler = {}
    for p in gorunen:
        parca = oku(os.path.join(kaynak, "sayfalar", p["id"] + ".html")).strip()
        acilis = re.match(r'<section\b[^>]*\bid="([^"]+)"', parca)
        if not acilis or acilis.group(1) != p["id"]:
            uyar(f"{d['kod']}: sayfalar/{p['id']}.html <section ... id=\"{p['id']}\"> ile başlamalı")
        bilgiler[p["id"]] = dict(id=p["id"], ad=sayfa_basligi(parca), parca=parca)

    menu = oku(os.path.join(kaynak, "menu.html")).strip()
    # Gizli sayfaların menü bağlantıları da çıkar; "gizli" kaldırılınca kendiliğinden geri gelir.
    for p in d["sayfalar"]:
        if p.get("gizli"):
            menu = re.sub(r'[ \t]*<a\b[^>]*href="#%s"[^>]*>.*?</a>\n?' % re.escape(p["id"]), "", menu, flags=re.S)
    ust = oku(os.path.join(kaynak, "ust.html"))
    if "<!--MENU-->" not in ust:
        uyar(f"{d['kod']}: ust.html içinde <!--MENU--> işareti yok")
    on = ust.replace("<!--MENU-->", menu)
    arka = oku(os.path.join(kaynak, "alt.html"))
    tumu = on + "\n".join(b["parca"] for b in bilgiler.values()) + arka
    for k in KALMAMALI:
        if k in tumu:
            uyar(f"'{k}' hâlâ geçiyor ({tumu.count(k)} kez)")

    # ---- içerik denetimi: test cevapları, matematik yazımı, kırık bağlantılar ----
    for sid, b in bilgiler.items():
        if bolum_of[sid] == "testler":
            test_denetle(d, sid, b["parca"])
        for sorun in mat_denetle(b["parca"]):
            uyar(f"{d['kod']}: sayfalar/{sid}.html: {sorun}")
    tum_idler = set(re.findall(r'\bid="([^"]+)"', tumu))
    for hedef in sorted(set(re.findall(r'href="#([^"]+)"', tumu)) - tum_idler):
        kim = [sid for sid, b in bilgiler.items() if f'href="#{hedef}"' in b["parca"]] or ["menu.html"]
        uyar(f"{d['kod']}: '#{hedef}' bağlantısı hiçbir yere gitmiyor ({', '.join(kim[:3])})")

    # hangi id hangi bölümde? (yalnızca bağlantı hedefi olan id'ler)
    hedefler = set(re.findall(r'href="#([^"]+)"', tumu))
    yer, sayfa_of = {}, {}
    for sid, b in bilgiler.items():
        for m in re.finditer(r'\bid="([^"]+)"', b["parca"]):
            sayfa_of.setdefault(m.group(1), sid)
            if m.group(1) in hedefler:
                yer[m.group(1)] = bolum_of[sid]

    # dosyaları yaz
    klasor = os.path.join(KOK, "defterler", d["klasor"])
    os.makedirs(klasor, exist_ok=True)
    gruplar = {k: [i for i in bilgiler if bolum_of[i] == k] for k in BOLUM_SIRASI}
    gruplar["formul"] = [i for i in d.get("formul", []) if i in bilgiler]
    # tumu.html: notlar + testler + vizeler tek dosyada (yalnızca "PDF indir" için, ?yazdir=1 ile açılır)
    gruplar["tumu"] = gruplar["notlar"] + gruplar["testler"] + gruplar["vizeler"]
    sinav_haritasi = {i: s for i, s in sinav_of.items() if s != "genel"}
    # Konu sonu bağlantıları: birim ile konuya bağlanan testler → {konu id: [[test id, zorluk], …]}
    birim = d.get("birim")
    konu_testleri = {}
    for i in gruplar["testler"]:
        u = re.sub(birim[0], birim[1], i) if birim and re.fullmatch(birim[0], i) else ""
        if bolum_of.get(u) == "notlar":
            konu_testleri.setdefault(u, []).append([i, zorluk(bilgiler[i]["parca"]) or ""])
    # Konu sonu "deneme vizesi" bağlantısı: soru havuzunda en az 3 sorusu olan konular.
    vize_konulari = []
    havuz_yolu = os.path.join(KOK, "kaynak", d["klasor"], "sorular.json")
    if os.path.isfile(havuz_yolu):
        sayac = {}
        for q in json.loads(oku(havuz_yolu)).get("sorular", []):
            if not q.get("gizli"):
                for k in q.get("konular", []):
                    sayac[k] = sayac.get(k, 0) + 1
        vize_konulari = sorted(k for k, n in sayac.items() if n >= 3 and bolum_of.get(k) == "notlar")
    for bolum, ids in gruplar.items():
        ayar = dict(k=d["kod"], b=bolum, R=yer, S=sinav_haritasi)
        if bolum == "notlar" and konu_testleri:
            ayar["T"] = konu_testleri
        if bolum == "notlar" and vize_konulari:
            ayar["V"] = vize_konulari
        if bolum == "tumu":
            ayar["B"] = {i: bolum_of[i] for i in ids}
        ek = ("\n<script>window.MBDN=" + json.dumps(ayar, ensure_ascii=False, separators=(",", ":")) +
              ";</script>\n" + betik("defter-ek.js") + "\n")
        govde_html = "\n".join(bilgiler[i]["parca"] for i in ids)
        # Kalem en sonda yüklenir: defterin kendi betikleri sayfaları kurduktan sonra katman ekler.
        kalem = betik("defter-kalem.js") + "\n"
        son = arka.replace("</body>", kalem + "</body>", 1) if "</body>" in arka else arka + kalem
        with open(os.path.join(klasor, bolum + ".html"), "w", encoding="utf-8") as f:
            f.write(on + govde_html + ek + son)
    boyut = {b: round(os.path.getsize(os.path.join(klasor, b + ".html")) / 1e6, 2) for b in gruplar}
    gizli = len(d["sayfalar"]) - len(gorunen)
    print("   ", {k: len(v) for k, v in gruplar.items()}, f"gizli: {gizli}", "MB:", boyut)

    # arama dizini: kenar menüsündeki bağlantılar + sayfa başlıkları
    konular, gorulen = [], set()
    for m in re.finditer(r'<a\b[^>]*href="#([^"]+)"[^>]*>(.*?)</a>', menu, re.S):
        hedef, metin = m.group(1), duz_metin(m.group(2))
        sid = sayfa_of.get(hedef)
        if not sid or not metin or (hedef, metin) in gorulen:
            continue
        gorulen.add((hedef, metin))
        ust_ad = bilgiler[sid]["ad"] if hedef != sid else ""
        konular.append([bolum_of[sid], hedef, metin, ust_ad])
    for sid, bilgi in bilgiler.items():
        if bilgi["ad"] and (sid, bilgi["ad"]) not in gorulen:
            konular.append([bolum_of[sid], sid, bilgi["ad"], ""])

    def ozet(i):
        o = dict(id=i, ad=bilgiler[i]["ad"])
        if sinav_of[i] != "genel":
            o["s"] = sinav_of[i]
        if kayit_of[i].get("eklendi"):
            o["e"] = kayit_of[i]["eklendi"]
        if kayit_of[i].get("hafta"):
            o["h"] = kayit_of[i]["hafta"]
        if kayit_of[i].get("islendi"):
            o["i"] = islendi_listesi(kayit_of[i])
            gb, bi = gun_bolumleri(d, i, bilgiler[i]["parca"], o["i"])
            if gb:
                o["gb"] = gb
            if bi:
                o["bi"] = bi
        return o

    testler = []
    for i in gruplar["testler"]:
        t = ozet(i)
        t["z"] = zorluk(bilgiler[i]["parca"])
        u = re.sub(birim[0], birim[1], i) if birim and re.fullmatch(birim[0], i) else ""
        t["u"] = u if u in bolum_of else ""
        testler.append(t)

    dizin[d["kod"]] = dict(
        klasor=d["klasor"],
        sinavlar=[s for s in SINAVLAR[1:] if s in sinav_of.values()],
        notlar=[ozet(i) for i in gruplar["notlar"]],
        testler=testler,
        vizeler=[ozet(i) for i in gruplar["vizeler"]],
        formul=[ozet(i) for i in gruplar["formul"]],
        konular=konular,
    )
    # Ders programı olmayan (tamamlanmış / tarihsiz) dersler "Bu hafta" sayfasına girmez.
    if not d.get("ders_gunleri"):
        dizin[d["kod"]]["tarihsiz"] = True
    havuz = soru_havuzu(d, ust, arka, sinav_of)
    if havuz:
        dizin[d["kod"]]["havuz"] = havuz
    # Defter dosyalarının sürümleri: site bağlantılara ?v= ekler (js/uygulama.js → defterYolu).
    dizin[d["kod"]]["v"] = {os.path.basename(y)[:-5]: surum(y)
                            for y in sorted(glob.glob(os.path.join(klasor, "*.html")))}


def test_denetle(d, sid, parca):
    """Çoktan seçmeli her soruda tam bir doğru şık olmalı (data-ok="1" ya da data-ans ↔ data-k)."""
    bloklar = re.split(r'(?=<div class="q mcq")', parca)[1:]
    for n, blok in enumerate(bloklar, 1):
        ans = re.match(r'<div class="q mcq"[^>]*\bdata-ans="([^"]*)"', blok)
        if ans:
            harfler = re.findall(r'data-k="([^"]+)"', blok)
            if ans.group(1) not in harfler:
                uyar(f"{d['kod']}: {sid} {n}. soru: cevap '{ans.group(1)}' şıklarda yok ({''.join(harfler)})")
        else:
            dogru = blok.count('data-ok="1"')
            if dogru != 1:
                uyar(f"{d['kod']}: {sid} {n}. soru: {dogru} doğru şık var (tam 1 olmalı)")


def _ifade_denetle(tex):
    """Tek bir TeX ifadesinde kaba yazım denetimi; sorun yoksa None."""
    t = re.sub(r"\\[{}]", " ", tex.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"))
    derinlik = 0
    for c in t:
        derinlik += (c == "{") - (c == "}")
        if derinlik < 0:
            return "fazla '}'"
    if derinlik:
        return "kapanmamış '{'"
    if len(re.findall(r"\\left\b", t)) != len(re.findall(r"\\right\b", t)):
        return "\\left / \\right sayısı tutmuyor"
    acik = re.findall(r"\\(begin|end)\{([a-z*]+)\}", t)
    yigin = []
    for tur, ad in acik:
        if tur == "begin":
            yigin.append(ad)
        elif not yigin or yigin.pop() != ad:
            return f"\\end{{{ad}}} eşleşmiyor"
    if yigin:
        return f"\\begin{{{yigin[-1]}}} kapanmamış"
    return None


def mat_denetle(parca):
    """<span class="mx">…</span> ve $…$ ifadelerinde kapanmamış parantez, eşleşmeyen \\begin/\\end, tek kalan $."""
    sorunlar = []
    govde = re.sub(r"<(script|style|svg)\b.*?</\1>", "", parca, flags=re.S)
    for m in re.finditer(r'<span class="mx(?: d)?">(.*?)</span>', govde, re.S):
        s = _ifade_denetle(m.group(1))
        if s:
            sorunlar.append(f"{s}: {duz_metin(m.group(1))[:60]}")
    # $…$ (Analitik Geometri): yalnızca etiket dışı metin, \$ hariç
    metin = re.sub(r"<[^>]+>", " ", re.sub(r'<span class="mx(?: d)?">.*?</span>', "", govde, flags=re.S))
    metin = metin.replace("\\$", "")
    if metin.count("$") % 2:
        sorunlar.append("tek sayıda '$' var (kapanmamış formül)")
    else:
        for m in re.finditer(r"\$\$(.+?)\$\$|\$(.+?)\$", metin, re.S):
            ifade = m.group(1) or m.group(2)
            s = _ifade_denetle(ifade)
            if s:
                sorunlar.append(f"{s}: {re.sub(chr(10), ' ', ifade)[:60]}")
    return sorunlar


ZORLUKLAR = ["Kolay", "Orta", "Zor"]
TURLER = ["teorik", "uygulama"]


def soru_havuzu(d, ust, arka, sinav_of):
    """kaynak/<ders>/sorular.json + sorular/<id>.html → defterler/<ders>/vize.html ve dizin bilgisi."""
    kaynak = os.path.join(KOK, "kaynak", d["klasor"])
    yol = os.path.join(kaynak, "sorular.json")
    if not os.path.isfile(yol):
        return None
    with open(yol, encoding="utf-8") as f:
        h = json.load(f)
    konu_id = {k["id"] for k in h["konular"]}
    dosyalar = {os.path.basename(y)[:-5] for y in glob.glob(os.path.join(kaynak, "sorular", "*.html"))}
    bloklar, kayitlar, gorulen = [], [], set()
    for q in h["sorular"]:
        qid = q["id"]
        if qid in gorulen:
            uyar(f"{d['kod']}: soru '{qid}' iki kez var")
        gorulen.add(qid)
        if qid not in dosyalar:
            uyar(f"{d['kod']}: sorular/{qid}.html dosyası yok")
            continue
        if q.get("zorluk") not in ZORLUKLAR or q.get("tur") not in TURLER:
            uyar(f"{d['kod']}: soru '{qid}' için zorluk/tür geçersiz")
        eksik = [k for k in q.get("konular", []) if k not in konu_id]
        if eksik or not q.get("konular"):
            uyar(f"{d['kod']}: soru '{qid}' konuları geçersiz: {eksik or 'boş'}")
        if q.get("gizli"):
            continue
        metin = oku(os.path.join(kaynak, "sorular", qid + ".html"))
        m = re.search(r'<div class="mbdn-soru-metin">(.*)</div>\s*<div class="mbdn-cozum">(.*)</div>\s*$', metin, re.S)
        if not m:
            uyar(f"{d['kod']}: sorular/{qid}.html biçimi bozuk (mbdn-soru-metin / mbdn-cozum)")
            continue
        soru, cozum = m.group(1).strip(), m.group(2).strip()
        for sorun in mat_denetle(metin):
            uyar(f"{d['kod']}: sorular/{qid}.html: {sorun}")
        if not cozum.startswith('<div class="inner">'):
            cozum = '<div class="inner">' + cozum + "</div>"
        bloklar.append(
            f'<div class="mbdn-soru" data-id="{qid}" data-puan="{q.get("puan", 0)}">\n{soru}\n'
            f'<details class="key mbdn-cozum"><summary>Çözüm ve puanlama</summary>{cozum}</details>\n</div>')
        kayit = dict(id=qid, k=q.get("kaynak", ""), p=q.get("puan", 0), z=q["zorluk"], t=q["tur"], u=q["konular"])
        kayitlar.append(kayit)
    for fazla in sorted(dosyalar - gorulen):
        uyar(f"{d['kod']}: sorular/{fazla}.html sorular.json listesinde yok")

    on = ust.replace("<!--MENU-->", '<nav id="side"></nav>')
    ayar = dict(k=d["kod"], b="vize", R={}, S={})
    ek = ("\n<script>window.MBDN=" + json.dumps(ayar, ensure_ascii=False, separators=(",", ":")) +
          ";</script>\n" + betik("defter-ek.js") + "\n")
    govde = ('<section class="sheet test vize mbdn-vize" id="vize">\n<h2 class="title">Vize</h2>\n'
             '<div class="exam-head mbdn-vize-bas"></div>\n' + "\n".join(bloklar) + "\n</section>")
    with open(os.path.join(KOK, "defterler", d["klasor"], "vize.html"), "w", encoding="utf-8") as f:
        f.write(on + govde + ek + arka)
    print(f"    soru havuzu: {len(kayitlar)} soru")
    konular = [dict(id=k["id"], ad=k["ad"], s=sinav_of.get(k["id"], "genel")) for k in h["konular"]]
    return dict(konular=konular, sorular=kayitlar)


def surum(yol):
    """Dosya içeriğinden kısa sürüm etiketi: içerik değişince adres de değişir, tarayıcı eski kopyayı kullanmaz."""
    with open(yol, "rb") as f:
        return hashlib.md5(f.read()).hexdigest()[:8]


def betik(ad):
    return f'<script src="../{ad}?v={surum(os.path.join(KOK, "defterler", ad))}"></script>'


def index_surumle():
    """index.html'deki css/ ve js/ bağlantılarına ?v=<içerik özeti> ekler."""
    yol = os.path.join(KOK, "index.html")
    with open(yol, encoding="utf-8") as f:
        eski = f.read()
    def degis(m):
        dosya = m.group(2)
        hedef = os.path.join(KOK, dosya)
        if not os.path.exists(hedef):
            uyar(f"index.html: {dosya} bulunamadı")
            return m.group(0)
        return f'{m.group(1)}="{dosya}?v={surum(hedef)}"'
    yeni = re.sub(r'(src|href)="((?:css|js)/[^"?]+\.(?:css|js))(?:\?v=[0-9a-f]*)?"', degis, eski)
    if yeni != eski:
        with open(yol, "w", encoding="utf-8") as f:
            f.write(yeni)
    print("✓ index.html: css/js sürümleri güncel")


def main():
    UYARILAR.clear()
    dizin = {}
    for d in ders_listesi():
        hazirla(d, dizin)
    yol = os.path.join(KOK, "js", "dizin.js")
    with open(yol, "w", encoding="utf-8") as f:
        f.write("// Bu dosya araclar/defter-hazirla.py tarafından üretilir. Elle düzenleme.\n")
        f.write("const DIZIN = " + json.dumps(dizin, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("✓ js/dizin.js yazıldı,", sum(len(v["konular"]) for v in dizin.values()), "konu başlığı")
    index_surumle()
    return 1 if UYARILAR else 0


if __name__ == "__main__":
    sys.exit(main())
