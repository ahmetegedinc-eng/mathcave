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

Araç bunları birleştirip her ders için defterler/<klasör>/ altına dört dosya üretir
(notlar.html, testler.html, vizeler.html, formul.html) ve js/dizin.js dosyasını yazar.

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
"""
import glob
import html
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
    m = re.search(r"<h[12][^>]*>(.*?)</h[12]>", parca, re.S)
    if not m:
        return ""
    ic = re.sub(r'<span class="lvl[^"]*">.*?</span>|<small>.*?</small>', "", m.group(1), flags=re.S)
    return duz_metin(ic)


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


def hazirla(d, dizin):
    kaynak = os.path.join(KOK, "kaynak", d["klasor"])
    print(f"• {d['kod']}  kaynak/{d['klasor']}/")

    # ---- ders.json denetimi ----
    gorulen_id = set()
    for p in d["sayfalar"]:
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
    bilgiler = {}
    for p in gorunen:
        parca = oku(os.path.join(kaynak, "sayfalar", p["id"] + ".html")).strip()
        acilis = re.match(r'<section\b[^>]*\bid="([^"]+)"', parca)
        if not acilis or acilis.group(1) != p["id"]:
            uyar(f"{d['kod']}: sayfalar/{p['id']}.html <section ... id=\"{p['id']}\"> ile başlamalı")
        bilgiler[p["id"]] = dict(id=p["id"], ad=sayfa_basligi(parca), parca=parca)

    menu = oku(os.path.join(kaynak, "menu.html")).strip()
    ust = oku(os.path.join(kaynak, "ust.html"))
    if "<!--MENU-->" not in ust:
        uyar(f"{d['kod']}: ust.html içinde <!--MENU--> işareti yok")
    on = ust.replace("<!--MENU-->", menu)
    arka = oku(os.path.join(kaynak, "alt.html"))
    tumu = on + "\n".join(b["parca"] for b in bilgiler.values()) + arka
    for k in KALMAMALI:
        if k in tumu:
            uyar(f"'{k}' hâlâ geçiyor ({tumu.count(k)} kez)")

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
    sinav_haritasi = {i: s for i, s in sinav_of.items() if s != "genel"}
    for bolum, ids in gruplar.items():
        ayar = dict(k=d["kod"], b=bolum, R=yer, S=sinav_haritasi)
        ek = ("\n<script>window.MBDN=" + json.dumps(ayar, ensure_ascii=False, separators=(",", ":")) +
              ";</script>\n<script src=\"../defter-ek.js\"></script>\n")
        govde_html = "\n".join(bilgiler[i]["parca"] for i in ids)
        with open(os.path.join(klasor, bolum + ".html"), "w", encoding="utf-8") as f:
            f.write(on + govde_html + ek + arka)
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
        return o

    birim = d.get("birim")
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
    return 1 if UYARILAR else 0


if __name__ == "__main__":
    sys.exit(main())
