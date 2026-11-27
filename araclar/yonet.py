#!/usr/bin/env python3
"""
Yerel yönetim paneli
====================

Siteyi kendi bilgisayarında açar ve http://localhost:8000/yonetim adresinde
defter sayfalarını yönetmeni sağlar: göster / gizle, bölüm (Notlar, Testler,
Örnek Vizeler) ve sınav (Genel, 1. Vize, 2. Vize, Final).

"Kaydet" kaynak/<ders>/ders.json dosyasını yazar ve defter-hazirla.py'yi
çalıştırarak siteyi yeniden oluşturur. Yalnızca bu bilgisayardan erişilebilir.

Kullanım (sitenin ana klasöründe):

    python3 araclar/yonet.py          # http://localhost:8000/yonetim
    python3 araclar/yonet.py 8123     # başka bir port
"""
import contextlib
import importlib.util
import io
import json
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location("defter_hazirla", os.path.join(KOK, "araclar", "defter-hazirla.py"))
dh = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(dh)

ALANLAR = ("bolum", "sinav", "gizli")


def ders_yolu(klasor):
    yol = os.path.join(KOK, "kaynak", klasor, "ders.json")
    if os.path.dirname(os.path.dirname(yol)) != os.path.join(KOK, "kaynak") or not os.path.isfile(yol):
        raise ValueError("ders bulunamadı: " + klasor)
    return yol


def ders_adlari():
    """js/veriler.js içinden { kod: ad } eşlemesi."""
    metin = dh.oku(os.path.join(KOK, "js", "veriler.js"))
    return dict(re.findall(r'kod: "([^"]+)", ad: "([^"]+)"', metin))


def dersler():
    adlar, sonuc = ders_adlari(), []
    for d in dh.ders_listesi():
        sayfalar = []
        for p in d["sayfalar"]:
            yol = os.path.join(KOK, "kaynak", d["klasor"], "sayfalar", p["id"] + ".html")
            if os.path.isfile(yol):
                parca = dh.oku(yol)[:20000]
                ad, z = dh.sayfa_basligi(parca), dh.zorluk(parca)
                if z and p.get("bolum") == "testler" and z not in ad:
                    ad += " · " + z
            else:
                ad = "(dosya yok)"
            sayfalar.append(dict(p, ad=ad))
        sonuc.append(dict(kod=d["kod"], ad=adlar.get(d["kod"], d["klasor"]), klasor=d["klasor"], sayfalar=sayfalar))
    return sonuc


def kaydet(veri):
    yol = ders_yolu(veri["klasor"])
    with open(yol, encoding="utf-8") as f:
        ders = json.load(f)
    gelen = {p["id"]: p for p in veri["sayfalar"]}
    if set(gelen) != {p["id"] for p in ders["sayfalar"]}:
        raise ValueError("sayfa listesi değişmiş; paneli yenileyip tekrar dene")
    for p in ders["sayfalar"]:
        yeni = gelen[p["id"]]
        if yeni["bolum"] not in dh.BOLUM_SIRASI or yeni["sinav"] not in dh.SINAVLAR:
            raise ValueError("geçersiz değer: " + p["id"])
        p["bolum"], p["sinav"], p["gizli"] = yeni["bolum"], yeni["sinav"], bool(yeni["gizli"])
    with open(yol, "w", encoding="utf-8") as f:
        json.dump(ders, f, ensure_ascii=False, indent=2)
        f.write("\n")
    cikti = io.StringIO()
    with contextlib.redirect_stdout(cikti):
        dh.main()
    return dict(tamam=True, cikti=cikti.getvalue(), uyarilar=list(dh.UYARILAR))


class Isleyici(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=KOK, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def json_gonder(self, veri, kod=200):
        govde = json.dumps(veri, ensure_ascii=False).encode("utf-8")
        self.send_response(kod)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(govde)))
        self.end_headers()
        self.wfile.write(govde)

    def do_GET(self):
        if self.path.rstrip("/") == "/yonetim":
            self.path = "/araclar/yonetim.html"
        elif self.path == "/api/dersler":
            return self.json_gonder(dersler())
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/kaydet":
            return self.json_gonder({"hata": "bulunamadı"}, 404)
        # Yalnızca panelin kendisinden gelen istekleri kabul et.
        kaynak = self.headers.get("Origin", "")
        if kaynak and kaynak != f"http://{self.headers.get('Host', '')}":
            return self.json_gonder({"hata": "izin verilmedi"}, 403)
        try:
            uzunluk = int(self.headers.get("Content-Length", 0))
            veri = json.loads(self.rfile.read(uzunluk).decode("utf-8"))
            self.json_gonder(kaydet(veri))
        except Exception as e:  # panelde gösterilsin
            self.json_gonder({"hata": str(e)}, 400)

    def log_message(self, bicim, *a):
        if "/api/" in (a[0] if a else ""):
            sys.stderr.write("  " + (bicim % a) + "\n")


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    sunucu = ThreadingHTTPServer(("127.0.0.1", port), Isleyici)
    print(f"Site:            http://localhost:{port}")
    print(f"Yönetim paneli:  http://localhost:{port}/yonetim")
    print("Kapatmak için Ctrl+C")
    try:
        sunucu.serve_forever()
    except KeyboardInterrupt:
        print("\nKapatıldı.")


if __name__ == "__main__":
    main()
