// =====================================================================
//  İSPATI TAMAMLA  —  boşluklu sınav ispatları (üst menü → İspatı tamamla, #/ispat)
//
//  Yalnızca ispat ağırlıklı dersler (şimdilik Cebir 1; ileride Soyut Matematik).
//  Her ispat bir I`…` bloğudur, satır satır:
//    1. satır : <ders kodu> <konu sayfası id'si> <ispat id'si> <yıldız: ★ | ★★ | ★★★>
//    2. satır : başlık
//    3. satır : teoremin ifadesi
//    "Fikir: …"   ispatın fikri (Türkçe, ipucu olarak kapalı durur)
//    "- …"        ispatın bir adımı (sırayla); alttaki satırlar önceki adıma eklenir
//    "Dikkat: …"  (isteğe bağlı) sınav notu, ispat bitince görünür
//  Boşluklar (adımların içinde):
//    [[doğru // yanlış ?? açıklama // yanlış]]  seçmeli boşluk; ilk seçenek doğru, site karıştırır.
//                                              Bir şıktan sonra "?? …": o şık seçilince görünen kısa açıklama (isteğe bağlı).
//    <<ne yazılacak :: örnek cevap>>            "Kendin yaz" boşluğu (yalnızca Zor modda; Kolay'da cevap açık görünür).
//  Metin: $…$ formül (KaTeX), *italik*, **kalın**. Ters eğik çizgiler olduğu gibi yazılır.
//  Dikkat: "$" işaretinden hemen sonra "{" yazma (JS'de ${ özel anlamlıdır); "$ {" kullan.
//  İspat id'si ilerleme kaydının anahtarıdır (mbdn.ispat): değiştirirsen o ispatın skoru sıfırlanır.
// =====================================================================

const ISPAT_TAMAMLA = (() => {
  const I = (s) => {
    const satirlar = s.raw[0].trim().split("\n").map((x) => x.trim()).filter(Boolean);
    const [d, konu, id, yildiz = ""] = satirlar[0].split(/\s+/);
    const o = { id: d + ":" + id, kisa: id, d, konu, yildiz: yildiz.length, ad: satirlar[1], ifade: satirlar[2], fikir: "", dikkat: "", adimlar: [] };
    let son = null;
    for (const x of satirlar.slice(3)) {
      if (x.startsWith("Fikir:")) { o.fikir = x.slice(6).trim(); son = "fikir"; }
      else if (x.startsWith("Dikkat:")) { o.dikkat = x.slice(7).trim(); son = "dikkat"; }
      else if (x.startsWith("- ")) { o.adimlar.push(x.slice(2)); son = "adim"; }
      else if (son === "adim") o.adimlar[o.adimlar.length - 1] += " " + x;
      else if (son) o[son] += " " + x;
    }
    return o;
  };
  return [
  // ---------------------------------------------------------------- Cebir 1
  I`MAT2091 n-sub sonlu-test ★★
Finite subgroup test
Let $H$ be a nonempty finite subset of a group $G$ that is closed under the operation of $G$. Then $H\le G$.
Fikir: Kapalılık tersleri vermez; eksik olan tek şey $a^{-1}\in H$. Sonlu $H$ içinde $a$'nın kuvvetleri tekrar etmek zorunda, tekrar da $a^{-1}$'i pozitif bir kuvvet olarak verir.
- Since $H\ne\varnothing$, pick $a\in H$. By closure, [[all powers $a,a^2,a^3,\dots$ lie in $H$ // every element of $G$ lies in $H$ // $a^{-1}\in H$ ?? Bu ispatlamak istediğimiz şey; burada henüz bilmiyoruz.]].
- $H$ is finite, so these powers cannot all be different: $a^i=a^j$ for some [[$i>j\ge1$ // $i=j$ // $i>j$ with $j<0$ ?? Kuvvetlerin hepsi pozitif; negatif üs $H$'de olduğu bilinmeyen $a^{-1}$'i kullanır.]].
- Multiply by $a^{-j}$ in $G$: [[$a^{i-j}=e$ // $a^{i+j}=e$ // $a^{i}=a^{-j}$]], so $e=a^{i-j}\in H$.
- If $i-j=1$, then $a=e$ and $a^{-1}=e\in H$. If $i-j\ge2$: <<$a^{-1}$'i $a$'nın pozitif bir kuvveti olarak yaz :: $a\cdot a^{i-j-1}=a^{i-j}=e$, so $a^{-1}=a^{i-j-1}$ with $i-j-1\ge1$; hence $a^{-1}\in H$ by closure.>>
- So $H$ is nonempty and closed under products and inverses; by the [[two-step subgroup test // Lagrange's theorem // finite subgroup test itself ?? Döngüsel olur: ispatladığımız teoremi kullanamayız.]], $H\le G$. ∎
Dikkat: Sonluluk şart: $\mathbb{N}=\{1,2,3,\dots\}\subset\Z$ toplamaya göre kapalı ama alt grup değil. Bu ispat 2. vizede çıktı.`,

  I`MAT2091 n-coset lagrange ★★★
Lagrange's theorem
Let $G$ be a finite group and $H\le G$. Then $|G|=[G:H]\,|H|$; in particular $|H|$ divides $|G|$.
Fikir: Sol kosetler $G$'yi eşit boylu parçalara ayırır: $|G|$ = parça sayısı × parça boyu.
- Two left cosets are equal or disjoint: if $c\in aH\cap bH$, then $c=ah_1=bh_2$ with $h_i\in H$, so $a=$ [[$bh_2h_1^{-1}$ // $h_1^{-1}bh_2$ // $bh_1h_2^{-1}$]] $\in bH$, and therefore $aH=bH$.
- Every $a\in G$ lies in [[$aH$, because $a=ae$ and $e\in H$ // $H$ // $Ha$ only]], so the left cosets cover $G$.
- Each left coset has $|H|$ elements: <<$H\to aH$ bir eşleme ver ve 1-1 ile örten olduğunu göster :: $h\mapsto ah$. It is onto by the definition of $aH$, and $ah_1=ah_2\Rightarrow h_1=h_2$ (left cancellation). So $|aH|=|H|$.>>
- Let $k=[G:H]$ and let $a_1H,\dots,a_kH$ be the distinct left cosets. Then $|G|=$ [[$|a_1H|+\dots+|a_kH|=k\,|H|$ // $|a_1H|\cdot|a_2H|\cdots|a_kH|=|H|^k$ // $k+|H|$]].
- Consequently, for $a\in G$: [[$o(a)=|\langle a\rangle|$ divides $|G|$ // $o(a)=|G|$ // $o(a)$ divides $[G:H]$]], and $a^{|G|}=e$. ∎
Dikkat: Tersi yanlış: $|A_4|=12$ ve $6\mid12$, ama $A_4$'ün 6 elemanlı alt grubu yok.`,

  I`MAT2091 n-normal indeks-iki ★★★
Subgroups of index 2 are normal
Let $H\le G$ with $[G:H]=2$. Then $H\trianglelefteq G$.
Fikir: İki koset varsa biri $H$, öbürü zorunlu olarak tümleyeni $G\setminus H$. Sağ kosetler için de aynısı geçerli, yani $aH$ ile $Ha$ aynı küme.
- The left cosets partition $G$, there are exactly two of them, and one of them is [[$H=eH$ // $G$ // $\{e\}$]]. So the left cosets are $H$ and $G\setminus H$.
- The number of right cosets is also [[$[G:H]=2$ // $|H|$ // $|G|-|H|$]] ($aH\mapsto Ha^{-1}$ is a bijection), so the right cosets are $H$ and $G\setminus H$.
- Let $a\in G$. If $a\in H$, then [[$aH=H=Ha$ // $aH=G\setminus H$ // $aH=\{a\}$]].
- If $a\notin H$: <<$aH=Ha$ olduğunu göster :: $a=ae\in aH$ and $a\notin H$, so $aH\ne H$, hence $aH=G\setminus H$. Likewise $a\in Ha$ and $Ha\ne H$, so $Ha=G\setminus H$. Thus $aH=Ha$.>>
- So $aH=Ha$ for every $a\in G$, i.e. [[$H\trianglelefteq G$ // $H\le Z(G)$ // $G$ is abelian ?? Normal olmak elemanların değişmesi demek değil: $\langle(1\,2\,3)\rangle\trianglelefteq S_3$ ama $S_3$ değişmeli değil.]]. ∎
Dikkat: Örnekler: $A_n\trianglelefteq S_n$, $\langle(1\,2\,3)\rangle\trianglelefteq S_3$. İndeks 3 için yanlış: $\langle(1\,2)\rangle$, $S_3$'te normal değil. $|G|=2p$ sorusunda bu teorem kullanıldı.`,

  I`MAT2091 n-normal kesisim-normal ★★★
Intersection with a normal subgroup
Let $N\trianglelefteq G$ and $H\le G$. Then $N\cap H\trianglelefteq H$.
Fikir: Önce alt grup, sonra eşlenik: $hxh^{-1}$ hem $N$'de (çünkü $N$ normal) hem $H$'de (çünkü $h,x\in H$).
- $N\cap H\ne\varnothing$ because [[$e\in N$ and $e\in H$ // $N\subseteq H$ // $H$ is normal in $G$]].
- If $x,y\in N\cap H$, then $xy^{-1}\in N$ and $xy^{-1}\in H$ because [[$N$ and $H$ are subgroups // $N$ is normal // $H$ is abelian]]; so $N\cap H\le H$ by the one-step test.
- Let $h\in H$ and $x\in N\cap H$. <<$hxh^{-1}\in N\cap H$ olduğunu göster :: $hxh^{-1}\in N$ because $x\in N$, $h\in G$ and $N\trianglelefteq G$; $hxh^{-1}\in H$ because $h,x,h^{-1}\in H$ and $H$ is closed. So $hxh^{-1}\in N\cap H$.>>
- Hence [[$h(N\cap H)h^{-1}\subseteq N\cap H$ for all $h\in H$ // $g(N\cap H)g^{-1}\subseteq N\cap H$ for all $g\in G$ ?? Bu genelde yanlış: $N=S_3$, $H=\langle(1\,2)\rangle$ alınca $N\cap H=H$, $S_3$'te normal değil. // $N\cap H\le Z(H)$]], i.e. $N\cap H\trianglelefteq H$. ∎
Dikkat: 2. vizede çıktı. Eşleniği hangi grubun elemanıyla aldığını ($h\in H$) açıkça yaz.`,

  I`MAT2091 n-quot gz-devirli ★★★
G/Z(G) cyclic implies G abelian
If $G/Z(G)$ is cyclic, then $G$ is abelian.
Fikir: Her eleman $g^m z$ biçiminde: $g$'nin kuvvetleri kendi aralarında, $z$'ler de herkesle değişir.
- Let $Z=Z(G)$ and $G/Z=\langle gZ\rangle$. For $a\in G$: $aZ=(gZ)^m=$ [[$g^mZ$ // $gZ^m$ // $g^m$]] for some $m\in\Z$.
- Hence $a=$ [[$g^mz_1$ for some $z_1\in Z$ // $g^m$ // $z_1g^{-m}$ for some $z_1\in G$]]; similarly $b=g^nz_2$ with $z_2\in Z$.
- <<$ab$ ile $ba$'yı hesapla ve eşit olduklarını göster :: $ab=g^mz_1g^nz_2=g^mg^nz_1z_2=g^{m+n}z_1z_2$ ($z_1\in Z$ commutes with $g^n$), and $ba=g^nz_2g^mz_1=g^{n+m}z_2z_1=g^{m+n}z_1z_2$. So $ab=ba$.>>
- So $G$ is abelian; then $Z(G)=G$ and in fact $G/Z(G)$ is [[trivial // cyclic of prime order // isomorphic to $G$]]. ∎
Dikkat: En sık kullanım: $|G/Z(G)|$ asal olamaz (asal ⇒ devirli ⇒ $G$ değişmeli ⇒ $Z(G)=G$, çelişki). $p^2$ ve $2p$ ispatları buna dayanıyor.`,

  I`MAT2091 n-hom cekirdek-normal ★★★
The kernel is a normal subgroup
If $f:G\to G_1$ is a homomorphism, then $\operatorname{Ker}f=\{a\in G:f(a)=e_1\}$ is a normal subgroup of $G$.
Fikir: Çekirdekteki eleman $e_1$'e gider; eşlenik alınca da $f(g)\,e_1\,f(g)^{-1}=e_1$ olur.
- *Nonempty:* $f(e)=$ [[$e_1$ // $e$ ?? $e\in G$, ama $f(e)\in G_1$; doğru eşitlik $f(e)=e_1$. // $f(e)^{-1}$]], so $e\in\operatorname{Ker}f$.
- *Subgroup:* for $a,b\in\operatorname{Ker}f$: $f(ab^{-1})=$ [[$f(a)f(b)^{-1}=e_1e_1^{-1}=e_1$ // $f(a)^{-1}f(b)=e_1$ // $f(a)+f(b)^{-1}$]], so $ab^{-1}\in\operatorname{Ker}f$.
- *Normal:* <<$g\in G$, $a\in\operatorname{Ker}f$ için $gag^{-1}\in\operatorname{Ker}f$ olduğunu göster :: $f(gag^{-1})=f(g)f(a)f(g^{-1})=f(g)\,e_1\,f(g)^{-1}=e_1$, so $gag^{-1}\in\operatorname{Ker}f$.>>
- The equality $f(g^{-1})=f(g)^{-1}$ used above holds because [[$f(g)f(g^{-1})=f(e)=e_1$ and inverses are unique // $f$ is one-one // $G_1$ is abelian]]. ∎
Dikkat: Kısa yol: $\operatorname{Ker}f=f^{-1}(\{e_1\})$. Sınavda yine de üç adımı (boş değil, alt grup, normal) açık yaz.`,

  I`MAT2091 n-hom bire-bir ★★★
One-one if and only if the kernel is trivial
A homomorphism $f:G\to G_1$ is one-one if and only if $\operatorname{Ker}f=\{e\}$.
Fikir: $f(a)=f(b)$ eşitliğini $f(ab^{-1})=e_1$'e çevir: iki eleman aynı yere gidiyor ⟺ "farkları" çekirdekte.
- (⇒) Let $f$ be one-one and $a\in\operatorname{Ker}f$. Then $f(a)=e_1=$ [[$f(e)$ // $f(a^{-1})$ // $e$]], and since $f$ is one-one, $a=e$.
- (⇐) Let $\operatorname{Ker}f=\{e\}$ and $f(a)=f(b)$. <<$a=b$ olduğunu göster :: $f(ab^{-1})=f(a)f(b)^{-1}=f(a)f(a)^{-1}=e_1$, so $ab^{-1}\in\operatorname{Ker}f=\{e\}$; hence $ab^{-1}=e$ and $a=b$.>>
- In the step above we used [[$f(b^{-1})=f(b)^{-1}$ // $f(ab)=f(b)f(a)$ // $f$ is onto]].
- Example: $f:\Z\to\Z$, $f(x)=3x$ is one-one because [[$\operatorname{Ker}f=\{x:3x=0\}=\{0\}$ // $f$ is onto ?? Örten değil bile ($1\notin f(\Z)$); 1-1 olması çekirdekten gelir. // $3$ is prime]]. ∎`,

  I`MAT2091 n-hom cayley ★★★
Cayley's theorem
Every group $G$ is isomorphic to a group of permutations, namely to a subgroup of $A(G)$.
Fikir: Her $a$'yı "soldan $a$ ile çarp" permütasyonuna gönder. Bu bir homomorfizma ve çekirdeği aşikâr.
- For $a\in G$ define $\lambda_a:G\to G$ by [[$\lambda_a(x)=ax$ // $\lambda_a(x)=axa^{-1}$ ?? Bu da bir permütasyon, ama $a\mapsto\theta_a$'nın çekirdeği $Z(G)$; 1-1 olmayabilir. // $\lambda_a(x)=a$]].
- <<$\lambda_a$'nın $G$'nin bir permütasyonu olduğunu göster :: One-one: $ax=ay\Rightarrow x=y$ (left cancellation). Onto: for $y\in G$, $\lambda_a(a^{-1}y)=y$. So $\lambda_a\in A(G)$.>>
- $\lambda:G\to A(G)$, $a\mapsto\lambda_a$ is a homomorphism since [[$\lambda_{ab}(x)=abx=\lambda_a(\lambda_b(x))$ // $\lambda_{ab}(x)=xab$ // $\lambda_{ab}=\lambda_b\circ\lambda_a$]].
- $\operatorname{Ker}\lambda=\{e\}$: if $\lambda_a=\mathrm{id}$, then [[$a=ae=e$ // $a^2=e$ // $a\in Z(G)$]].
- So $\lambda$ is one-one and, by the first isomorphism theorem, $G\simeq$ [[$\lambda(G)\le A(G)$ // $A(G)$ // $A(G)/G$]]. ∎
Dikkat: Somut uygulama sorulabilir: $\Z_4$ ya da $V_4$ için $\lambda_a$'ları $S_4$'te devir olarak yaz.`,

  I`MAT2091 n-isothm birinci-izo ★★★
First isomorphism theorem
Let $f:G\to G_1$ be a homomorphism. Then $G/\operatorname{Ker}f\simeq f(G)$. If $f$ is onto, $G/\operatorname{Ker}f\simeq G_1$.
Fikir: Kosetten görüntüye git: $aK\mapsto f(a)$. Kritik nokta "iyi tanımlı mı?" sorusu; cevabı "1-1 mi?" sorusuyla aynı zincir.
- Let $K=\operatorname{Ker}f$. Since [[$K\trianglelefteq G$ // $K\le Z(G)$ // $K$ is finite]], $G/K$ is a group.
- Define $\varphi:G/K\to f(G)$ by [[$\varphi(aK)=f(a)$ // $\varphi(aK)=f(a)K$ // $\varphi(f(a))=aK$]].
- <<$aK=bK$ ile $f(a)=f(b)$ arasındaki zinciri yaz :: $aK=bK\iff b^{-1}a\in K\iff f(b^{-1}a)=e_1\iff f(b)^{-1}f(a)=e_1\iff f(a)=f(b)$.>>
- In this chain "⇒" shows that $\varphi$ is [[well-defined // one-one // onto]], and "⇐" shows that $\varphi$ is [[one-one // well-defined // a homomorphism]].
- *Homomorphism:* $\varphi(aK\cdot bK)=$ [[$\varphi(abK)=f(ab)=f(a)f(b)$ // $\varphi(aK)+\varphi(bK)$ // $f(a)K\,f(b)K$]] $=\varphi(aK)\varphi(bK)$.
- *Onto:* every element of $f(G)$ is $f(a)=\varphi(aK)$. So $\varphi$ is an isomorphism: $G/\operatorname{Ker}f\simeq f(G)$. ∎
Dikkat: "Well-defined" adımını atlama: kosetin temsilcisi değişince sonucun değişmediğini göstermek bu ispatın puanının yarısı.`,

  I`MAT2091 n-isothm ikinci-izo ★★
Second isomorphism theorem
Let $H\le G$ and $K\trianglelefteq G$. Then $HK\le G$, $H\cap K\trianglelefteq H$ and $H/(H\cap K)\simeq HK/K$.
Fikir: $H\to HK/K$, $h\mapsto hK$ örten bir homomorfizma ve çekirdeği $H\cap K$. Gerisini birinci izomorfizma teoremi yapar.
- $e\in HK$, and $(h_1k_1)(h_2k_2)^{-1}=(h_1h_2^{-1})\big(h_2k_1k_2^{-1}h_2^{-1}\big)\in HK$ because [[$h_2(k_1k_2^{-1})h_2^{-1}\in K$, as $K\trianglelefteq G$ // $H$ is normal // $k_1k_2^{-1}\in H$]]. So $HK\le G$.
- $K\trianglelefteq HK$, so $HK/K$ is a group. Define $\varphi:H\to HK/K$ by [[$\varphi(h)=hK$ // $\varphi(h)=h(H\cap K)$ // $\varphi(hk)=h$]].
- $\varphi(h_1h_2)=h_1h_2K=(h_1K)(h_2K)$. *Onto:* an element of $HK/K$ is $hkK=$ [[$hK=\varphi(h)$ // $kK$ // $K$]].
- <<$\operatorname{Ker}\varphi$'yi bul :: $h\in\operatorname{Ker}\varphi\iff hK=K\iff h\in K$. Since also $h\in H$, $\operatorname{Ker}\varphi=H\cap K$.>>
- Therefore $H\cap K\trianglelefteq H$ (a kernel), and by [[the first isomorphism theorem // Lagrange's theorem // Cayley's theorem]], $H/(H\cap K)\simeq HK/K$. ∎
Dikkat: Sonlu gruplarda sayma: $|HK|=\dfrac{|H|\,|K|}{|H\cap K|}$.`,

  I`MAT2091 n-isothm inn-normal ★★★
Inn(G) is normal in Aut(G)
For $a\in G$ let $\theta_a(x)=axa^{-1}$. Then $\operatorname{Inn}(G)=\{\theta_a:a\in G\}$ is a normal subgroup of $\operatorname{Aut}(G)$.
Fikir: Eşlenik alma bir otomorfizma. Bir otomorfizmayla "sandviçlenince" yine eşlenik alma çıkıyor: $\alpha\theta_a\alpha^{-1}=\theta_{\alpha(a)}$.
- $\theta_a(xy)=axya^{-1}=(axa^{-1})(aya^{-1})=$ [[$\theta_a(x)\,\theta_a(y)$ // $\theta_x(a)\,\theta_y(a)$ // $\theta_{a^2}(xy)$]], so $\theta_a$ is a homomorphism.
- $\theta_a\circ\theta_b=$ [[$\theta_{ab}$ // $\theta_{ba}$ // $\theta_{ab^{-1}}$]], since $a(bxb^{-1})a^{-1}=(ab)x(ab)^{-1}$. In particular $\theta_a\circ\theta_{a^{-1}}=\theta_{a^{-1}}\circ\theta_a=\mathrm{id}$, so $\theta_a$ is bijective: $\theta_a\in\operatorname{Aut}(G)$.
- *Subgroup:* $\mathrm{id}=\theta_e\in\operatorname{Inn}(G)$, and $\theta_a\circ(\theta_b)^{-1}=$ [[$\theta_{ab^{-1}}$ // $\theta_{a^{-1}b}$ // $\theta_{b^{-1}a}$]] $\in\operatorname{Inn}(G)$.
- *Normal:* <<$\alpha\in\operatorname{Aut}(G)$ için $\alpha\circ\theta_a\circ\alpha^{-1}=\theta_{\alpha(a)}$ olduğunu göster :: For $x\in G$: $(\alpha\circ\theta_a\circ\alpha^{-1})(x)=\alpha\big(a\,\alpha^{-1}(x)\,a^{-1}\big)=\alpha(a)\,\alpha(\alpha^{-1}(x))\,\alpha(a)^{-1}=\alpha(a)\,x\,\alpha(a)^{-1}=\theta_{\alpha(a)}(x)$.>>
- Hence $\alpha\operatorname{Inn}(G)\alpha^{-1}\subseteq\operatorname{Inn}(G)$ for every $\alpha\in\operatorname{Aut}(G)$, i.e. $\operatorname{Inn}(G)$ is [[normal in $\operatorname{Aut}(G)$ // equal to $\operatorname{Aut}(G)$ // abelian]]. ∎`,

  I`MAT2091 n-isothm gz-inn ★★★
G/Z(G) is isomorphic to Inn(G)
For every group $G$: $G/Z(G)\simeq\operatorname{Inn}(G)$.
Fikir: $a\mapsto\theta_a$ homomorfizmasının çekirdeği tam merkez: $\theta_a=\mathrm{id}$ ⟺ $a$ herkesle değişir.
- Define $\Theta:G\to\operatorname{Aut}(G)$ by [[$\Theta(a)=\theta_a$, where $\theta_a(x)=axa^{-1}$ // $\Theta(a)=aZ(G)$ // $\Theta(a)=\theta_{a^{-1}}$ ?? Bu sırayı ters çevirir: $\theta_{(ab)^{-1}}=\theta_{b^{-1}}\theta_{a^{-1}}$, homomorfizma değil.]].
- $\Theta$ is a homomorphism because [[$\theta_{ab}=\theta_a\circ\theta_b$ // $\theta_{ab}=\theta_b\circ\theta_a$ // $\theta_a(b)=\theta_b(a)$]], and $\Theta(G)=\operatorname{Inn}(G)$ by definition.
- <<$\operatorname{Ker}\Theta$'yı hesapla :: $a\in\operatorname{Ker}\Theta\iff\theta_a=\mathrm{id}\iff axa^{-1}=x\ \forall x\iff ax=xa\ \forall x\iff a\in Z(G)$. So $\operatorname{Ker}\Theta=Z(G)$.>>
- By the first isomorphism theorem, [[$G/Z(G)\simeq\operatorname{Inn}(G)$ // $G/\operatorname{Inn}(G)\simeq Z(G)$ // $\operatorname{Aut}(G)/\operatorname{Inn}(G)\simeq Z(G)$]]. ∎
- Example: $Z(S_3)=\{e\}$, so $\operatorname{Inn}(S_3)\simeq$ [[$S_3$ // $\{e\}$ // $\Z_2$]].
Dikkat: Zincir: $\operatorname{Aut}(G)$ devirli ⇒ $\operatorname{Inn}(G)$ devirli ⇒ $G/Z(G)$ devirli ⇒ $G$ değişmeli.`,

  I`MAT2091 n-small iki-p ★★★
Groups of order 2p
Let $|G|=2p$ with $p$ an odd prime. If $G$ is non-abelian, then $Z(G)=\{e\}$ and $G$ has a normal subgroup of order $p$.
Fikir: Merkezin mertebesi $1,2,p,2p$ olabilir; ortadaki ikisi "$G/Z$ asal mertebeli ⇒ devirli ⇒ değişmeli" ile elenir. Normal alt grup indeks 2'den gelir.
- By Lagrange $|Z(G)|\in$ [[$\{1,2,p,2p\}$ // $\{1,p\}$ // $\{2,p\}$]], and $|Z(G)|\ne2p$ because $G$ is non-abelian.
- <<$|Z(G)|=2$ ve $|Z(G)|=p$ durumlarını ele :: Then $|G/Z(G)|=p$ or $2$, a prime, so $G/Z(G)$ is cyclic and $G$ is abelian: contradiction. Hence $|Z(G)|=1$, i.e. $Z(G)=\{e\}$.>>
- Since $p\mid|G|$, by [[Cauchy's theorem // Lagrange's theorem ?? Lagrange'ın tersi yok: mertebeyi bölen sayı için eleman varlığını Cauchy verir. // the class equation]] there is $a\in G$ with $o(a)=p$.
- $H=\langle a\rangle$ has $|H|=p$ and $[G:H]=$ [[$2$ // $p$ // $2p$]], so $H\trianglelefteq G$ (index 2). ∎
Dikkat: 2. vizede çıktı. Örnek: $D_{2p}$ (düzgün $p$-genin simetrileri), $S_3$ ($p=3$).`,

  I`MAT2091 n-act yorunge-sabitleyici ★★★
Orbit–stabilizer theorem
Let $G$ act on $S$ and $a\in S$. Then $G_a=\{g\in G:ga=a\}\le G$ and $|[a]|=[G:G_a]$.
Fikir: Yörüngedeki her nokta $ga$ biçiminde; $ga=ha$ olması tam olarak $g$ ile $h$'nin aynı $G_a$ kosetinde olması. Koset ↔ nokta eşlemesi.
- $ea=a$, so $e\in G_a$. If $h\in G_a$, then $h^{-1}a=$ [[$h^{-1}(ha)=(h^{-1}h)a=a$ // $ah^{-1}$ ?? Etki soldan: $a\in S$, $ah^{-1}$ tanımlı değil. // $(ha)^{-1}$]].
- So for $g,h\in G_a$: $(gh^{-1})a=g(h^{-1}a)=ga=a$, and [[$G_a\le G$ by the one-step test // $G_a\trianglelefteq G$ // $G_a=G$]].
- Define $\varphi$ from the set of left cosets of $G_a$ to $[a]$ by [[$\varphi(gG_a)=ga$ // $\varphi(gG_a)=g$ // $\varphi(ga)=gG_a$]].
- <<Anahtar zincir: $gG_a=hG_a\iff ga=ha$ olduğunu göster :: $gG_a=hG_a\iff h^{-1}g\in G_a\iff(h^{-1}g)a=a\iff h^{-1}(ga)=a\iff ga=ha$.>>
- "⇒" gives well-defined and "⇐" gives one-one; $\varphi$ is onto because [[every $b\in[a]$ is $ga=\varphi(gG_a)$ // $G$ is finite // $[a]=S$]]. So $|[a]|=[G:G_a]$. ∎
Dikkat: Somut soruda yörüngeyi ve sabitleyiciyi listele, sonra $|G|=|[a]|\cdot|G_a|$ eşitliğini sayılarla doğrula.`,

  I`MAT2091 n-act indeks-testi ★★
Index test (not simple)
Let $G$ be finite, $H\le G$, $H\ne G$, $[G:H]=n$ and $|G|\nmid n!$. Then $G$ has a normal subgroup $K$ with $\{e\}\ne K\subseteq H$; in particular $G$ is not simple.
Fikir: $G$, $H$'nin kosetlerini karıştırır ⇒ $G\to S_n$ homomorfizması. $|G|$, $n!$'i bölmüyorsa bu homomorfizma 1-1 olamaz; çekirdek aşikâr olmayan bir normal alt grup verir.
- $G$ acts on the set $S$ of left cosets of $H$ by [[$g\cdot aH=gaH$ // $g\cdot aH=agH$ ?? İyi tanımlı değil: $aH=bH$ iken $agH=bgH$ olmayabilir. // $g\cdot aH=aHg$]]; this gives a homomorphism $\psi:G\to A(S)$, and $|A(S)|=n!$.
- If $g\in\operatorname{Ker}\psi$, then $g\cdot H=H$, i.e. $gH=H$, so [[$g\in H$ // $g=e$ // $g\in Z(G)$]]. Thus $K=\operatorname{Ker}\psi\subseteq H$ and $K\trianglelefteq G$.
- By the first isomorphism theorem $G/K\simeq\psi(G)\le A(S)$, so [[$[G:K]$ divides $n!$ // $|K|$ divides $n!$ // $[G:K]=n$]].
- <<$K\ne\{e\}$ olduğunu göster :: If $K=\{e\}$, then $|G|=[G:K]$ divides $n!$, contradicting $|G|\nmid n!$. So $K\ne\{e\}$.>>
- Also $K\subseteq H\ne G$, so $K\ne G$ and $G$ is not simple. Example: $|G|=12$, $[G:H]=3$: [[$12\nmid3!=6$, so $G$ is not simple // $12\mid4!$, so the test says nothing // $3\mid12$, so $H$ is normal]].
Dikkat: $|G|=6$, $[G:H]=3$: $6\mid3!$, test bir şey söylemez ($S_3$, $H=\langle(1\,2)\rangle$).`,

  I`MAT2091 n-conj merkezleyen ★★★
The centralizer and the size of a conjugacy class
Let $a\in G$. Then $C(a)=\{g\in G:ga=ag\}\le G$ and $|\operatorname{Cl}(a)|=[G:C(a)]$.
Fikir: Alt grup kısmı 1. vizedeki merkezleyen sorusu. İkinci kısım yörünge–sabitleyicinin eşlenik hâli: kosetler ↔ eşlenikler.
- $e\in C(a)$. Let $g,h\in C(a)$. Multiplying $ha=ah$ by $h^{-1}$ on the left and on the right gives [[$ah^{-1}=h^{-1}a$ // $h^{-1}a=a$ // $ah=h^{-1}a$]].
- <<$gh^{-1}\in C(a)$ olduğunu göster :: $(gh^{-1})a=g(h^{-1}a)=g(ah^{-1})=(ga)h^{-1}=(ag)h^{-1}=a(gh^{-1})$.>>
- So $C(a)\le G$. Define $\varphi$ from the left cosets of $C(a)$ to $\operatorname{Cl}(a)$ by $\varphi(gC(a))=$ [[$gag^{-1}$ // $ga$ // $g^{-1}ag^{-1}$]].
- Key chain: $gC(a)=hC(a)\iff h^{-1}g\in C(a)\iff$ [[$(h^{-1}g)\,a\,(h^{-1}g)^{-1}=a$ // $h^{-1}ga=a$ // $gah^{-1}=a$]] $\iff gag^{-1}=hah^{-1}$.
- So $\varphi$ is well-defined and one-one, and onto by the definition of $\operatorname{Cl}(a)$. Hence $|\operatorname{Cl}(a)|=[G:C(a)]$; in particular $|\operatorname{Cl}(a)|$ [[divides $|G|$ // equals $|C(a)|$ // is prime]]. ∎`,

  I`MAT2091 n-cauchy p-grup-merkez ★★★
A p-group has a nontrivial center
If $|G|=p^r$ ($p$ prime, $r\ge1$), then $Z(G)\ne\{e\}$.
Fikir: Sınıf denkleminde merkez dışındaki her terim $p$'nin $1$'den büyük bir kuvveti, yani $p$'ye bölünüyor. $|G|$ de bölünüyor; o hâlde $|Z(G)|$ de bölünür.
- Conjugacy classes partition $G$, and $|\operatorname{Cl}(a)|=1\iff$ [[$a\in Z(G)$ // $a=e$ // $o(a)=p$]].
- So the class equation is $p^r=|Z(G)|+\sum[G:C(a)]$, the sum over class representatives with [[$a\notin Z(G)$ // $a\in Z(G)$ // $o(a)=p$]].
- For such $a$, $[G:C(a)]>1$ and $[G:C(a)]$ divides $p^r$, hence [[$p\mid[G:C(a)]$ // $[G:C(a)]=p$ // $p^r\mid[G:C(a)]$]].
- <<Sonucu çıkar :: $|Z(G)|=p^r-\sum[G:C(a)]$ is divisible by $p$. Since $e\in Z(G)$, $|Z(G)|\ge1$, so $|Z(G)|\ge p>1$ and $Z(G)\ne\{e\}$.>> ∎
Dikkat: "Sınıf denklemi" D/Y'lerinde kontrol: her terim $|G|$'yi bölmeli ve 1'lerin sayısı $|Z(G)|$ olmalı.`,

  I`MAT2091 n-cauchy p-kare ★★★
Groups of order p² are abelian
Every group of order $p^2$ ($p$ prime) is abelian.
Fikir: İki adımlı tipik final sorusu: $p$-grubun merkezi aşikâr değil; $|Z|=p$ ise $G/Z$ devirli olur ve çelişki çıkar.
- By the previous theorem $Z(G)\ne\{e\}$, so by Lagrange [[$|Z(G)|\in\{p,p^2\}$ // $|Z(G)|=p$ // $|Z(G)|\in\{1,p\}$]].
- Suppose $|Z(G)|=p$. Then $|G/Z(G)|=$ [[$p$ // $p^2$ // $1$]], so $G/Z(G)$ is [[cyclic // trivial // isomorphic to $V_4$]].
- <<Çelişkiyi çıkar :: If $G/Z(G)$ is cyclic, then $G$ is abelian, so $Z(G)=G$ and $|Z(G)|=p^2\ne p$: contradiction.>>
- Hence $|Z(G)|=p^2$, so $Z(G)=G$ and $G$ is abelian. ∎
Dikkat: $p^3$ için yanlış ($D_8$, $Q_8$). Değişmeli ama devirli olmak zorunda değil: $\Z_3\times\Z_3$.`,

  I`MAT2091 n-cauchy cauchy-abel ★★
Cauchy's theorem (abelian case)
If $G$ is a finite abelian group and a prime $p$ divides $|G|$, then $G$ has an element of order $p$.
Fikir: $|G|$ üzerinde tümevarım. Bir $a$ seç: $p\mid o(a)$ ise uygun kuvvetini al; değilse $G/\langle a\rangle$'da bul ve $m$. kuvvetle geri taşı.
- Induction on $|G|$; the case $|G|=p$ is clear. Take $a\ne e$ with $o(a)=m$.
- *Case $p\mid m$:* then [[$a^{m/p}$ has order $p$ // $a^p$ has order $p$ // $a^m$ has order $p$]].
- *Case $p\nmid m$:* $H=\langle a\rangle$ is normal because [[$G$ is abelian // $H$ is cyclic // $[G:H]=2$]], and $|G/H|=|G|/m$ is [[smaller than $|G|$ and divisible by $p$ // equal to $p$ // coprime to $p$]].
- By the induction hypothesis some $bH\in G/H$ has order $p$; so $b^p\in H$ and $b\notin H$.
- <<$c=b^m$'nin mertebesinin $p$ olduğunu göster :: $c^p=(b^p)^m=e$ because $b^p\in H$ and $|H|=m$. If $c=e$, then $(bH)^m=H$, so $p=o(bH)$ divides $m$: contradiction. So $o(c)=p$.>> ∎`,

  I`MAT2091 n-cauchy cauchy-genel ★★★
Cauchy's theorem (general case)
If $G$ is a finite group and a prime $p$ divides $|G|$, then $G$ has an element of order $p$.
Fikir: $|G|$ üzerinde tümevarım. $p$ ya merkezde olmayan bir elemanın merkezleyenini böler (daha küçük grup) ya da sınıf denkleminden dolayı merkezin mertebesini böler (değişmeli grup).
- Induction on $|G|$. If $G=Z(G)$, then $G$ is commutative and the abelian case applies. So let $G\ne Z(G)$ and take $a\notin Z(G)$.
- Then $C(a)\ne G$, because $C(a)=G$ would mean [[$a\in Z(G)$ // $a=e$ // $G$ is cyclic]]. So $|C(a)|<|G|$.
- *Case 1: $p\mid|C(a)|$ for some $a\notin Z(G)$.* Then [[the induction hypothesis applies to $C(a)$ // $C(a)$ is commutative // $a$ has order $p$ ?? $a$'nın mertebesi hakkında bir şey bilmiyoruz.]], and the element of order $p$ in $C(a)$ is also in $G$.
- *Case 2: $p\nmid|C(a)|$ for all $a\notin Z(G)$.* Since $|G|=|C(a)|\,[G:C(a)]$ and $p$ is prime, [[$p\mid[G:C(a)]$ // $p\nmid[G:C(a)]$ // $[G:C(a)]=p$]].
- <<Sınıf denklemiyle bitir :: $|Z(G)|=|G|-\sum_{a\notin Z(G)}[G:C(a)]$; both $|G|$ and every term of the sum are divisible by $p$, so $p\mid|Z(G)|$. $Z(G)$ is commutative, so by the abelian case it has an element of order $p$.>> ∎
Dikkat: "$p$ asal" yalnızca Durum 2'de ($p\mid xy$, $p\nmid x\Rightarrow p\mid y$) ve değişmeli hâlde kullanılıyor; bileşik sayı için teorem yanlış ($V_4$, 4).`,

  I`MAT2091 n-cauchy lagrange-ters ★★
Converse of Lagrange for commutative groups
If $G$ is a finite commutative group with $|G|=n$ and $m\mid n$, then $G$ has a subgroup of order $m$.
Fikir: $m$'yi bölen bir asal $p$ al, $p$ mertebeli $H$ ile böl, $G/H$'de küçük alt grubu bul, Karşılık Teoremi ile geri kaldır.
- Induction on $n$; $m=1$ is clear. Let $m>1$ and let $p$ be a prime with $p\mid m$; write $m=pk_1$ and $n=mk_2=$ [[$pk_1k_2$ // $pk_2$ // $k_1k_2$]].
- By Cauchy there is $H\le G$ with $|H|=p$. $H\trianglelefteq G$ because [[$G$ is commutative // $|H|$ is prime // $[G:H]=2$ ?? İndeks burada $n/p$.]], and $|G/H|=k_1k_2<n$.
- By the hypothesis the commutative group $G/H$ has a subgroup of order [[$k_1$ // $m$ // $p$]].
- By the Correspondence Theorem this subgroup is $K/H$ for some [[$K$ with $H\subseteq K\le G$ // $K$ with $K\subseteq H$ // $K$ with $K\cap H=\{e\}$]].
- <<$|K|$'yı hesapla :: $|K|=[K:H]\,|H|=|K/H|\cdot|H|=k_1p=m$.>> ∎
Dikkat: Değişmeli şartı şart: $A_4$'ün 6 mertebeli alt grubu yok.`,

  I`MAT2091 n-cauchy p-grup-mertebe ★★
Finite p-groups have order a power of p
Let $G\ne\{e\}$ be a finite group. $G$ is a $p$-group if and only if $|G|=p^k$ for some $k\in\Z^+$.
Fikir: Bir yön Cauchy (başka bir asal bölen olamaz), öteki yön Lagrange.
- ($\Rightarrow$) Let the order of every element be a power of $p$, and suppose $|G|$ is not a power of $p$. Then there is a prime [[$q\ne p$ with $q\mid|G|$ // $q=p$ with $q\nmid|G|$ // $q$ with $q\mid p$]].
- <<Çelişkiyi çıkar :: By Cauchy's theorem $G$ has an element of order $q$. Since $q$ is a prime different from $p$, $q$ is not a power of $p$: contradiction.>>
- So $|G|=p^k$, and $k\ge1$ because [[$G\ne\{e\}$ // $p$ is prime // $G$ is commutative]].
- ($\Leftarrow$) Let $|G|=p^k$ and $a\in G$. By [[Lagrange // Cauchy // the class equation]] $o(a)\mid p^k$, so $o(a)=p^i$ with $0\le i\le k$. Hence $G$ is a $p$-group. ∎`,

  I`MAT2091 n-sylow sylow-bir ★★★
Sylow's first theorem
Let $|G|=p^mr$ with $p$ prime and $\gcd(p,r)=1$. If $H\le G$, $|H|=p^i$ and $i<m$, then there is $K\le G$ with $|K|=p^{i+1}$ and $H\trianglelefteq K$. Hence $G$ has a subgroup of order $p^i$ for all $0\le i\le m$.
Fikir: $H$'yi içinde normal yapan $N(H)$'ye geç, $N(H)/H$'de Cauchy ile $p$ mertebeli alt grup bul, Karşılık Teoremi ile geri kaldır.
- $[G:H]=p^{m-i}r$, and $i<m$, so [[$p\mid[G:H]$ // $p\nmid[G:H]$ // $[G:H]=p$]].
- Since $H$ is a $p$-subgroup, $[G:H]\equiv$ [[$[N(H):H]$ // $[G:N(H)]$ // $|N(H)|$]] $\pmod p$. So $p\mid[N(H):H]$.
- $N(H)/H$ is a group because [[$H\trianglelefteq N(H)$ // $H\trianglelefteq G$ ?? $H$, $G$'de normal olmak zorunda değil; bu yüzden $N(H)$'ye geçtik. // $G$ is abelian]].
- By [[Cauchy's theorem // Lagrange's theorem // the second Sylow theorem]] $N(H)/H$ has a subgroup of order $p$; by the Correspondence Theorem it is $K/H$ with $H\subseteq K\le N(H)$.
- <<$|K|$'yı ve $H\trianglelefteq K$'yı göster :: $|K|=|K/H|\cdot|H|=p\cdot p^i=p^{i+1}$, and $H\trianglelefteq K$ because $H\trianglelefteq N(H)$ and $K\subseteq N(H)$.>>
- Starting from $\{e\}$ and repeating this $m$ times gives subgroups of orders $1,p,\dots,p^m$. ∎
Dikkat: $H$ yalnız bir sonraki basamakta normal; $G$'de normal olduğu söylenmiyor.`,

  I`MAT2091 n-sylow tek-normal ★★★
A unique Sylow subgroup is normal
Let $P$ be a Sylow $p$-subgroup of the finite group $G$. Then $P$ is the only Sylow $p$-subgroup of $G$ if and only if $P\trianglelefteq G$.
Fikir: Eşlenik almak mertebeyi değiştirmez, yani eşlenik yine Sylow'dur. Öteki yön ikinci Sylow teoremi.
- ($\Rightarrow$) Let $a\in G$. The map $x\mapsto axa^{-1}$ is a bijection $P\to aPa^{-1}$, so [[$|aPa^{-1}|=|P|$ // $aPa^{-1}=P$ ?? Bu, ispatlamak istediğimiz şey. // $|aPa^{-1}|=1$]].
- Hence $aPa^{-1}$ is [[a Sylow $p$-subgroup of $G$ // a normal subgroup of $G$ // contained in $Z(G)$]].
- <<Bu yönü bitir :: There is only one Sylow $p$-subgroup, so $aPa^{-1}=P$ for every $a\in G$. Hence $P\trianglelefteq G$.>>
- ($\Leftarrow$) Let $P\trianglelefteq G$ and let $Q$ be a Sylow $p$-subgroup. By [[the second Sylow theorem // Cauchy's theorem // Lagrange's theorem]] $Q=g^{-1}Pg$ for some $g\in G$.
- Since $P$ is normal, $g^{-1}Pg=$ [[$P$ // $G$ // $\{e\}$]], so $Q=P$. ∎`,

  I`MAT2091 n-sylow sylow-iki ★★★
Sylow's second theorem
Any two Sylow $p$-subgroups $P,Q$ of a finite group $G$ are conjugate.
Fikir: $P$'yi $Q$'nun sol kosetlerine etki ettir. Koset sayısı $p$'ye bölünmediği için sabit bir koset $gQ$ vardır; o $g$, $P$'yi $Q$'ya taşır.
- Let $|G|=p^mr$, $\gcd(p,r)=1$. $P$ acts on $S=\{gQ\mid g\in G\}$ by $x\cdot gQ=(xg)Q$, and $|S|=[G:Q]=$ [[$r$ // $p^m$ // $p^mr$]].
- $P$ is a $p$-group, so $|S|\equiv|S_0|\pmod p$, where $S_0$ is [[the set of cosets fixed by every $x\in P$ // the set of all cosets // the orbit of $Q$]].
- Since $p\nmid r$, we get $p\nmid|S_0|$, hence [[$S_0\ne\varnothing$ // $|S_0|=1$ ?? Yalnızca sıfır olmadığını biliyoruz. // $S_0=S$]].
- Take $gQ\in S_0$. For all $x\in P$: $(xg)Q=gQ$, so $(g^{-1}xg)Q=Q$, i.e. [[$g^{-1}xg\in Q$ // $gxg^{-1}\in Q$ // $xg\in Q$]].
- <<Eşitliği göster :: So $g^{-1}Pg\subseteq Q$. Since $|g^{-1}Pg|=|P|=p^m=|Q|$, we have $g^{-1}Pg=Q$: $P$ and $Q$ are conjugate.>> ∎`,

  I`MAT2091 n-sylow sylow-uc ★★
Sylow's third theorem
Let $|G|=p^mr$, $\gcd(p,r)=1$, and let $n_p$ be the number of Sylow $p$-subgroups of $G$. Then $n_p\mid r$ and $n_p\equiv1\pmod p$.
Fikir: Birinci kısım eşlenik sayısı formülü. İkinci kısım: $P$, Sylow'lar kümesine eşlenikleme ile etki eder ve tek sabit nokta $P$'dir.
- By the second theorem the Sylow $p$-subgroups are exactly the conjugates of $P$, so $n_p=$ [[$[G:N(P)]$ // $[G:P]$ // $|N(P)|$]].
- $P\le N(P)\le G$ gives $r=[G:P]=[G:N(P)]\cdot[N(P):P]$, hence [[$n_p\mid r$ // $r\mid n_p$ // $n_p=r$]].
- Let $P$ act on the set $S$ of all Sylow $p$-subgroups by $x\cdot Q=xQx^{-1}$. Then $n_p=|S|\equiv|S_0|\pmod p$, and [[$P\in S_0$ // $S_0=\varnothing$ // $S_0=S$]].
- Let $Q\in S_0$. Then $xQx^{-1}=Q$ for all $x\in P$, so [[$P\subseteq N(Q)$ // $Q\subseteq N(P)$ // $P\subseteq Q$]], and $P,Q$ are both Sylow $p$-subgroups of $N(Q)$.
- <<$P=Q$ olduğunu göster :: By the second theorem in $N(Q)$, $P=gQg^{-1}$ for some $g\in N(Q)$. But $gQg^{-1}=Q$ for $g\in N(Q)$. So $P=Q$.>>
- Hence $S_0=\{P\}$ and $n_p\equiv1\pmod p$. ∎`,

  I`MAT2091 n-sylow mertebe-96 ★★★
Groups of order 96
Let $|G|=96$. Then $G$ has a normal subgroup of order $16$ or $32$.
Fikir: $n_2\in\{1,3\}$. $3$ ise iki Sylow'un kesişimi 16 elemanlı olmak zorunda ve normalleyeni $G$'nin tamamı.
- $96=2^5\cdot3$, so $n_2\mid3$ and $n_2\equiv1\pmod2$: [[$n_2\in\{1,3\}$ // $n_2=1$ // $n_2\in\{1,2,3\}$]]. If $n_2=1$, the Sylow $2$-subgroup is normal, of order $32$.
- Let $n_2=3$ and let $H\ne K$ be Sylow $2$-subgroups. Then $|H\cap K|\in$ [[$\{1,2,4,8,16\}$ // $\{1,2,4,8,16,32\}$ ?? 32 olsaydı $H=K$ olurdu. // $\{1\}$]].
- $|HK|=\dfrac{32\cdot32}{|H\cap K|}\le96$ gives [[$|H\cap K|=16$ // $|H\cap K|=8$ // $|H\cap K|\le8$]].
- Then $[H:H\cap K]=[K:H\cap K]=2$, so [[$H\cap K$ is normal in $H$ and in $K$ // $H$ and $K$ are normal in $G$ // $H\cap K=\{e\}$]].
- <<Normalleyenle bitir :: So $H,K\subseteq N(H\cap K)$ and $HK\subseteq N(H\cap K)$, hence $|N(H\cap K)|\ge\frac{32\cdot32}{16}=64$. It divides $96$, so $N(H\cap K)=G$ and $H\cap K\trianglelefteq G$ has order $16$.>> ∎
Dikkat: $|HK|$ formülü $HK$ alt grup olmasa da geçerli.`,

  ];
})();
