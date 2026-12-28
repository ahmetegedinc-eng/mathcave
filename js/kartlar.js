// =====================================================================
//  TEKRAR KARTLARI  —  önemli formüller ve teoremler (Pratik → Tekrar kartları)
//
//  Her kart bir K`…` bloğudur, satır satır:
//    1. satır : <ders kodu> <konu sayfası id'si> <Formül|Teorem> <kart id'si>
//    2. satır : ön yüz (soru)
//    3. satır : arka yüz (cevap)
//    4. satır : (isteğe bağlı) kısa not
//  Matematik: $…$ satır içi, $$…$$ blok (KaTeX). Ters eğik çizgiler olduğu gibi yazılır.
//  Kart id'si ilerleme kaydının anahtarıdır (mbdn.kartlar): değiştirirsen o kartın geçmişi sıfırlanır.
//  Dikkat: "$" işaretinden hemen sonra "{" yazma (JS'de ${ özel anlamlıdır); "$ {" ya da "$\{" kullan.
// =====================================================================

const KARTLAR = (() => {
  const K = (s) => {
    const [meta, on, arka, not = ""] = s.raw[0].trim().split("\n").map((x) => x.trim());
    const [d, konu, tur, id] = meta.split(/\s+/);
    return { id: d + ":" + id, d, konu, tur, on, arka, not };
  };
  return [
  // ---------------------------------------------------------------- Analiz 3
  K`MAT2041 u2 Teorem a3-iki-yol
İki değişkenli bir limitin var olmadığını nasıl gösterirsin?
İki farklı yol boyunca ($y=mx$, $y=mx^2$, $x=my^2$, …) farklı değerler ya da farklı ardışık limitler bulunursa limit yoktur.
Ardışık limitlerin eşit çıkması limitin var olduğunu göstermez.`,
  K`MAT2041 u2 Teorem a3-kutupsal
Kutupsal koordinatlarla bir limitin var olduğunu nasıl gösterirsin?
$x=r\cos\theta,\ y=r\sin\theta$ ile $$|f-L|\le g(r)\xrightarrow[r\to0]{}0$$ ve $g$, $\theta$'dan bağımsız olmalı.
Sınır $\theta$'ya bağlı kalırsa sonuç çıkmaz; sıkıştırma ya da ε–δ dene.`,
  K`MAT2041 u3 Teorem a3-sureklilik
$f$'nin $(a,b)$'de sürekli olmasının üç şartı nedir?
$f(a,b)$ tanımlı, $\displaystyle\lim_{(x,y)\to(a,b)}f$ var ve $\displaystyle\lim_{(x,y)\to(a,b)}f=f(a,b)$.
Heine–Cantor: kompakt kümede sürekli ⇒ düzgün sürekli.`,
  K`MAT2041 u4 Formül a3-kismi-tanim
Kısmi türevin tanımı: $f_x(a,b)=\ ?$
$$f_x(a,b)=\lim_{h\to0}\frac{f(a+h,b)-f(a,b)}{h}$$
Parçalı fonksiyonda özel noktada yalnızca tanım kullanılır. Kısmi türevler, $f$'nin süreksiz olduğu bir noktada da var olabilir.`,
  K`MAT2041 u5 Teorem a3-schwarz
Schwarz teoremi: $f_{xy}=f_{yx}$ ne zaman garanti?
$f_{xy}$ ve $f_{yx}$, $(a,b)$'de sürekli ise $f_{xy}(a,b)=f_{yx}(a,b)$.
Kontrol: $f_{xy}(0,0)=\lim_{h\to0}\frac{f_x(0,h)-f_x(0,0)}h$, $f_{yx}(0,0)=\lim_{h\to0}\frac{f_y(h,0)-f_y(0,0)}h$.`,
  K`MAT2041 u6 Formül a3-zincir
$z=f(x,y)$, $x=x(t)$, $y=y(t)$ için $z_t$ ve $z_{tt}$?
$$z_t=f_xx_t+f_yy_t,\qquad z_{tt}=f_{xx}x_t^2+2f_{xy}x_ty_t+f_{yy}y_t^2+f_xx_{tt}+f_yy_{tt}$$
Ağaç diyagramı: her yol boyunca çarp, yolları topla.`,
  K`MAT2041 u7 Formül a3-tam-dif
Tam diferansiyel $dz$ ve $d^2z$?
$$dz=f_x\,dx+f_y\,dy,\qquad d^2z=f_{xx}dx^2+2f_{xy}\,dx\,dy+f_{yy}dy^2$$
$\Delta z=dz+\varepsilon_1\Delta x+\varepsilon_2\Delta y$; $d^3z$'de katsayılar $1,3,3,1$.`,
  K`MAT2041 u8 Formül a3-lineer-yak
$(a,b)$ çevresinde lineer yaklaşım (teğet düzlem)?
$$L(x,y)=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)$$
$f(a+\Delta x,b+\Delta y)\approx f+f_x\Delta x+f_y\Delta y$; bağıl hata $df/f$.`,
  K`MAT2041 u9 Teorem a3-kapali
Kapalı fonksiyon teoremi: $F(x,y,z)=0$ ne zaman $z=z(x,y)$ tanımlar, türevleri nedir?
$F(P_0)=0$, birinci kısmi türevler $P_0$ çevresinde sürekli ve $F_z(P_0)\neq0$ ise; $$z_x=-\frac{F_x}{F_z},\qquad z_y=-\frac{F_y}{F_z}$$
Tek değişkende $F(x,y)=0$: $y'=-F_x/F_y$.`,
  K`MAT2041 u10 Formül a3-jacobian
$u(x,y),\,v(x,y)$ için Jacobian $\dfrac{D(u,v)}{D(x,y)}$?
$$\frac{D(u,v)}{D(x,y)}=\begin{vmatrix}u_x&u_y\\v_x&v_y\end{vmatrix}$$
Fonksiyonlar satırlara, değişkenler sütunlara. Kutupsal: $\frac{D(x,y)}{D(\rho,\theta)}=\rho$; küresel: $r^2\sin\varphi$.`,
  K`MAT2041 u10 Teorem a3-jk1
Ters dönüşümün Jacobian'ı ve Jacobian'lar için zincir kuralı?
$$\frac{D(x,y)}{D(u,v)}=\frac{1}{\dfrac{D(u,v)}{D(x,y)}},\qquad\frac{D(u,v)}{D(t,s)}=\frac{D(u,v)}{D(x,y)}\cdot\frac{D(x,y)}{D(t,s)}$$
İspat: $u=f_1,\ v=f_2$ özdeşliklerini $u$ ve $v$'ye göre türet, Cramer.`,
  K`MAT2041 u10 Teorem a3-bagimlilik
$u,v$ fonksiyonel bağımlı mı? Nasıl test edilir?
$\dfrac{D(u,v)}{D(x,y)}\equiv0$ (bir bölgede özdeş olarak) ⇔ bağımlı: $v=F(u)$ gibi bir ilişki var.
Yalnızca bir noktada 0 olması yetmez. İlişkiyi bulmak için bir değişkeni yok et.`,
  K`MAT2041 u11 Teorem a3-sistem
$F(u,v,x,y)=0,\ G(u,v,x,y)=0$ sistemi $u(x,y),v(x,y)$'yi ne zaman tanımlar? $u_x=\ ?$
$P_0$'da $F=G=0$, kısmi türevler sürekli ve $\dfrac{D(F,G)}{D(u,v)}\neq0$ ise; $$u_x=-\frac{D(F,G)/D(x,v)}{D(F,G)/D(u,v)},\qquad v_x=-\frac{D(F,G)/D(u,x)}{D(F,G)/D(u,v)}$$
Pay: paydadaki Jacobian'da türevi aranan değişkenin yerine türev alınan değişkeni yaz, başına eksi koy.`,
  K`MAT2041 u12 Formül a3-donusum
Değişken dönüşümünde ($z=z(u,v)$, $u,v$ $x,y$'nin fonksiyonu) $z_x$ ve $\dfrac{\partial}{\partial x}z_u$?
$$z_x=z_uu_x+z_vv_x,\qquad\frac{\partial}{\partial x}(z_u)=z_{uu}u_x+z_{uv}v_x$$
$z_u$ sabit değildir! Katsayı değişkene bağlıysa çarpım kuralını unutma. Sonda katsayıları $u,v$ cinsinden yaz.`,
  K`MAT2041 u13 Formül a3-taylor
İki değişkenli Taylor formülü: $f(a+h,b+k)=\ ?$ (ikinci mertebeye kadar ve kalan terim)
$$f+(hf_x+kf_y)+\frac1{2!}(h^2f_{xx}+2hkf_{xy}+k^2f_{yy})+\dots+R_n$$ $$R_n=\frac1{(n+1)!}\Big(h\partial_x+k\partial_y\Big)^{n+1}f(a+\theta h,b+\theta k)$$
Türevler $(a,b)$'de; katsayılar binom (Pascal). İspat: $F(t)=f(a+ht,b+kt)$, Maclaurin, $t=1$.`,
  K`MAT2041 u14 Teorem a3-ekstremum
Kritik noktada ($f_x=f_y=0$) ikinci türev testi? ($A=f_{xx},B=f_{xy},C=f_{yy}$)
$\Delta=B^2-AC$: $\Delta<0,\ A>0$ → minimum; $\Delta<0,\ A<0$ → maksimum; $\Delta>0$ → eyer noktası; $\Delta=0$ → test sonuç vermez.
Kitaplardaki $D=AC-B^2=-\Delta$; işaretler ters. $\Delta=0$ ise $f(a+h,b+k)-f(a,b)$'nin işaretine bak.`,
  K`MAT2041 u14 Teorem a3-ekstremum-3
Üç değişkenli fonksiyonda kritik noktanın minimum/maksimum olduğu nasıl anlaşılır?
Hessian'ın baş minörleri $D_1=f_{xx},\ D_2,\ D_3$: $(+,+,+)$ → minimum; $(-,+,-)$ → maksimum.
Önce $f_x=f_y=f_z=0$ sistemini çöz.`,
  K`MAT2041 u15 Teorem a3-lagrange
$g(x,y)=0$ koşulu altında $f$'nin ekstremumları nasıl bulunur?
$H=f+\lambda g$: $$f_x+\lambda g_x=0,\quad f_y+\lambda g_y=0,\quad g=0$$ Bu, $\nabla f\parallel\nabla g$, yani $\dfrac{D(f,g)}{D(x,y)}=0$ demek.
Yalnızca gerekli koşul: kapalı-sınırlı kümede değerleri karşılaştır, değilse yerine koyup ikinci türev testi yap.`,
  K`MAT2041 u16 Formül a3-hiz
$\vec r(t)$ için hız, sürat, ivme nedir; eğri ne zaman düzgündür (smooth)?
$\vec v=\vec r^{\,\prime}$ (teğet), sürat $|\vec v|$, $\vec a=\vec r^{\,\prime\prime}$. Düzgün: $\vec v$ sürekli ve $\vec v\ne\vec0$.
$t^3\vec i+t^2\vec j$ orijinde düzgün değil: $\vec v(0)=\vec0$, sivri uç.`,
  K`MAT2041 u16 Formül a3-gradyan
Gradyan nedir, geometrik anlamı ve çarpım kuralı?
$$\nabla f=f_x\vec i+f_y\vec j+f_z\vec k,\qquad\nabla(FG)=G\nabla F+F\nabla G$$ En hızlı artış yönü; $f=c$ seviye yüzeyine diktir.
$r=|\vec r|$ için $\nabla r=\vec r/r$, $\nabla(1/r)=-\vec r/r^3$.`,
  K`MAT2041 u16 Formül a3-yonlu-turev
Yönlü türev formülü; en hızlı artış hangi yönde ve ne kadar?
$$D_{\vec u}f=\nabla f\cdot\vec u,\qquad|\vec u|=1$$ En hızlı artış $\nabla f$ yönünde, değeri $|\nabla f|$; $\vec u\perp\nabla f$ ise değişim $0$.
Yön vektörünü önce birim yap. İki yönlü türev verilirse $\nabla f=(a,b)$ iki denklemden bulunur.`,
  K`MAT2041 u17 Formül a3-div-rot
$\operatorname{div}\vec V$ ve $\operatorname{rot}\vec V$ formülleri?
$$\operatorname{div}\vec V=\frac{\partial V_1}{\partial x}+\frac{\partial V_2}{\partial y}+\frac{\partial V_3}{\partial z},\qquad\operatorname{rot}\vec V=\begin{vmatrix}\vec i&\vec j&\vec k\\\partial_x&\partial_y&\partial_z\\V_1&V_2&V_3\end{vmatrix}$$
div skaler, rot vektör. $\vec j$ bileşeni: $\frac{\partial V_1}{\partial z}-\frac{\partial V_3}{\partial x}$.`,
  K`MAT2041 u17 Teorem a3-ozdeslik
Vektör analizinin temel özdeşlikleri?
$\operatorname{rot}(\operatorname{grad}f)=\vec0$, $\ \operatorname{div}(\operatorname{rot}\vec V)=0$, $\ \operatorname{div}(\operatorname{grad}f)=\nabla^2f$, $$\operatorname{div}(\vec u\wedge\vec V)=\vec V\cdot\operatorname{rot}\vec u-\vec u\cdot\operatorname{rot}\vec V$$
İlk ikisi Schwarz'dan. Laplace: $\nabla^2f=0$ ise $f$ harmonik.`,
  K`MAT2041 u17 Teorem a3-potansiyel
$\vec V=\operatorname{grad}f$ olan $f$ ne zaman vardır, nasıl bulunur?
$\operatorname{rot}\vec V=\vec0$ ise (delik içermeyen bölgede). $f=\int V_1\,dx+\varphi(y,z)$; sonra $f_y=V_2$, $f_z=V_3$ ile $\varphi$ bulunur.
Sonuca $+C$ ekle, türeterek kontrol et.`,

  // ---------------------------------------------------------------- Diferansiyel Denklemler 1
  K`MAT2171 u2 Teorem dd-picard
$y'=f(x,y)$, $y(x_0)=y_0$ için varlık–teklik teoremi?
$f$ ve $f_y$, $(x_0,y_0)$ çevresindeki $R$ dikdörtgeninde sürekli ise $|x-x_0|\le h$ üzerinde tek çözüm var: $$h=\min\Big\{a,\frac bM\Big\},\qquad M=\max_R|f|$$
Koşullar sağlanmazsa "çözüm yok" değil, "teorem bir şey söylemez".`,
  K`MAT2171 u3 Formül dd-ayrilabilir
Ayrılabilir denklem nasıl çözülür, neye dikkat?
$$\frac{dy}{h(y)}=g(x)\,dx\ \Rightarrow\ \int\frac{dy}{h(y)}=\int g(x)\,dx+C$$
$h(y)=0$ köklerini kontrol et: sabit (kayıp) çözümler. $y'=f(ax+by+c)$ ⇒ $u=ax+by+c$.`,
  K`MAT2171 u4 Formül dd-homojen
Homojen denklemi ($y'=F(y/x)$) çözen dönüşüm?
$$y=ux,\qquad dy=u\,dx+x\,du$$
Test: $M(tx,ty)=t^\alpha M$, $N$ için aynı $\alpha$. $\frac{a_1x+b_1y+c_1}{a_2x+b_2y+c_2}$: doğrular kesişiyorsa $x=X+x_0,\ y=Y+y_0$.`,
  K`MAT2171 u5 Teorem dd-tam
$M\,dx+N\,dy=0$ ne zaman tam, nasıl çözülür?
Tam ⇔ $M_y=N_x$. $$f=\int M\,dx+g(y),\qquad f_y=N\Rightarrow g'(y),\qquad f(x,y)=C$$`,
  K`MAT2171 u5 Formül dd-carpan
Yalnız $x$'e ya da yalnız $y$'ye bağlı integral çarpanı?
$$\lambda(x)=e^{\int\frac{M_y-N_x}{N}dx},\qquad\lambda(y)=e^{\int\frac{N_x-M_y}{M}dy}$$
Üsteki kesir yalnız $x$'e (ya da $y$'ye) bağlı çıkmalı.`,
  K`MAT2171 u6 Formül dd-lineer
$y'+P(x)y=Q(x)$'in genel çözümü?
$$y=e^{-\int P\,dx}\left[\int e^{\int P\,dx}Q\,dx+C\right]$$
Önce $y'$'nün katsayısını 1 yap. $\lambda=e^{\int P}$, $(\lambda y)'=\lambda Q$.`,
  K`MAT2171 u7 Formül dd-bernoulli
Bernoulli denklemi $y'+Py=Qy^n$ ($n\neq0,1$) hangi dönüşümle lineer olur?
$v=y^{1-n}$: $$v'+(1-n)Pv=(1-n)Q$$
$n>0$ ise $y\equiv0$ da çözüm.`,
  K`MAT2171 u7 Formül dd-riccati
Riccati $y'=Py^2+Qy+R$, bir çözüm $y_1$ biliniyor: dönüşüm ve yeni denklem?
$y=y_1+\dfrac1u$: $$u'+(2Py_1+Q)u=-P$$`,
  K`MAT2171 u8 Formül dd-clairaut
Clairaut $y=xp+f(p)$: genel ve tekil çözüm?
Genel: $y=cx+f(c)$. Tekil: $x=-f'(p),\ y=xp+f(p)$'den $p$'yi yok et.
Türev: $p'\,(x+f'(p))=0$. Lagrange $y=xg(p)+f(p)$: $x$'e göre lineer denklem çıkar.`,
  K`MAT2171 u9 Teorem dd-wronskian
Wronskian ve lineer bağımsızlık?
$$W(y_1,\dots,y_n)=\begin{vmatrix}y_1&\cdots&y_n\\y_1'&\cdots&y_n'\\\vdots&&\vdots\\y_1^{(n-1)}&\cdots&y_n^{(n-1)}\end{vmatrix}\neq0\ \Rightarrow\ \text{bağımsız}$$
$n$ bağımsız çözüm ⇒ genel çözüm $c_1y_1+\dots+c_ny_n$; homojen olmayanda $y=y_c+y_p$.`,
  K`MAT2171 u9 Formül dd-karakteristik
Karakteristik denklemin kökleri → çözümler?
Basit reel $m$: $e^{mx}$ · $k$ katlı $m$: $e^{mx},xe^{mx},\dots,x^{k-1}e^{mx}$ · $a\pm bi$: $e^{ax}\cos bx,\ e^{ax}\sin bx$
Katlı karmaşık kökte $1,x,\dots,x^{k-1}$ ile çarp.`,
  K`MAT2171 u10 Teorem dd-uc
Belirsiz katsayılar (UC) yönteminde çakışma kuralı?
UC kümesinin bir elemanı $y_c$'de varsa bütün kümeyi, çakışma kalmayacak en küçük $x^k$ ile çarp.
$\sin bx$ varsa $\cos bx$ da alınır. Kaydırma: $L(D)[e^{ax}w]=e^{ax}L(D+a)w$.`,
  K`MAT2171 u11 Formül dd-parametre
Parametrelerin değişimi (2. mertebe, $y''+py'+qy=g$): $u_1',u_2'$?
$$u_1'=-\frac{y_2g}{W},\qquad u_2'=\frac{y_1g}{W},\qquad y_p=u_1y_1+u_2y_2$$
Önce $y''$'nün katsayısını 1 yap. $W=y_1y_2'-y_1'y_2$.`,
  K`MAT2171 u11 Formül dd-parametre-n
$n$. mertebede parametrelerin değişimi: $v_k'$ nasıl bulunur?
Katsayı matrisi Wronskian matrisi, sağ taraf $(0,\dots,0,f/a_0)^T$: $$v_k'=\frac{W_k}{W}$$
$W_k$: $W$'nin $k$. sütunu $(0,\dots,0,f/a_0)^T$ ile değiştirilmiş hâli.`,
  K`MAT2171 u12 Formül dd-euler
Cauchy–Euler denkleminde $x=e^t$ ile $xy'$ ve $x^2y''$?
$$x\frac{dy}{dx}=\frac{dy}{dt},\qquad x^2\frac{d^2y}{dx^2}=\frac{d^2y}{dt^2}-\frac{dy}{dt}$$
Genel: $x^nD^n=D_1(D_1-1)\cdots(D_1-n+1)$, $D_1=\frac d{dt}$.`,
  K`MAT2171 u12 Formül dd-euler-kok
Cauchy–Euler: $y=x^m$ denemesinin kökleri → çözümler?
Reel farklı: $x^{m_1},x^{m_2}$ · çift kök: $x^m,\ x^m\ln x$ · $\alpha\pm\beta i$: $x^\alpha\cos(\beta\ln x),\ x^\alpha\sin(\beta\ln x)$
2. mertebede karakteristik denklem: $a_0m(m-1)+a_1m+a_2=0$.`,
  K`MAT2171 u13 Formül dd-mertebe
Mertebe düşürme: $y$ yoksa / $x$ yoksa hangi dönüşüm?
$y$ yok: $y'=t(x)$, $y''=t'$. $x$ yok: $y'=p(y)$, $$y''=p\frac{dp}{dy}$$
Bölerken kaybolan çözümleri ($t=0$, $p=0$ …) kontrol et.`,
  K`MAT2171 u14 Teorem dd-sirdan
Sıradan nokta nedir; orada kuvvet serisi çözümü hakkında teorem ne der?
$y''+Py'+Qy=0$ normal biçiminde $P$ ve $Q$, $x_0$'da analitikse $x_0$ sıradan noktadır. O zaman iki doğrusal bağımsız çözüm $\sum c_n(x-x_0)^n$ vardır ve $|x-x_0|\lt R$'de yakınsar.
$R$ en az en yakın (karmaşık dahil) tekil noktaya uzaklıktır.`,
  K`MAT2171 u14 Formül dd-seri
Kuvvet serisi yönteminde $y''$ indis kaydırması?
$$y''=\sum_{n=2}^\infty n(n-1)c_nx^{n-2}=\sum_{k=0}^\infty (k+2)(k+1)c_{k+2}x^k$$
Her toplamı $x^k$'ye getir, katsayıları sıfırla, $c_{k+2}$'yi çöz; $c_0=y(0)$, $c_1=y'(0)$ serbest.`,
  K`MAT2171 u15 Formül dd-laplace
Laplace dönüşümünün tanımı; $\mathcal L\{1\}$, $\mathcal L\{t^n\}$, $\mathcal L\{e^{at}\}$?
$$\mathcal L\{f\}(s)=\int_0^\infty e^{-st}f(t)\,dt=\lim_{b\to\infty}\int_0^b e^{-st}f(t)\,dt$$ $\mathcal L\{1\}=\frac1s$, $\mathcal L\{t^n\}=\frac{n!}{s^{n+1}}$ ($s\gt0$), $\mathcal L\{e^{at}\}=\frac1{s-a}$ ($s\gt a$).
Dönüşüm $s$'nin fonksiyonudur; integralin yakınsadığı $s$ değerlerini mutlaka yaz.`,
  K`MAT2171 u15 Teorem dd-laplace-varlik
Laplace dönüşümünün varlık teoremi ne der?
$f$, $[0,\infty)$'da parçalı sürekli ve üstel mertebeden ise ($t\gt t_0$ için $|f(t)|\le Me^{\alpha t}$), $\mathcal L\{f\}(s)$ her $s\gt\alpha$ için vardır.
Yeter koşuldur, gerekli değil: $t^{-1/2}$ koşulu sağlamaz ama dönüşümü vardır.`,
  K`MAT2171 u16 Formül dd-laplace-tablo
$\mathcal L\{\sin bt\}$, $\mathcal L\{\cos bt\}$, $\mathcal L\{\sinh at\}$, $\mathcal L\{\cosh at\}$?
$$\mathcal L\{\sin bt\}=\frac b{s^2+b^2},\quad \mathcal L\{\cos bt\}=\frac s{s^2+b^2}$$ $\mathcal L\{\sinh at\}=\frac a{s^2-a^2}$, $\mathcal L\{\cosh at\}=\frac s{s^2-a^2}$.
Trigonometrikte payda $+$ ($s\gt0$), hiperbolikte $-$ ($s\gt|a|$). Payı $s$ olanlar $\cos$ ve $\cosh$.`,
  K`MAT2171 u16 Teorem dd-laplace-turev
Türevin Laplace dönüşümü: $\mathcal L\{f'\}$ ve $\mathcal L\{f''\}$?
$$\mathcal L\{f'\}=sF(s)-f(0),\qquad \mathcal L\{f''\}=s^2F(s)-sf(0)-f'(0)$$
$f$ sürekli ve üstel mertebeden, $f'$ parçalı sürekli. İspat: kısmi integrasyon ve $e^{-sb}f(b)\to0$.`,
  K`MAT2171 u16 Teorem dd-laplace-oteleme
$\mathcal L\{e^{at}f(t)\}$ ve $\mathcal L\{t^nf(t)\}$ nasıl bulunur?
$$\mathcal L\{e^{at}f(t)\}=F(s-a),\qquad \mathcal L\{t^nf(t)\}=(-1)^n\frac{d^nF}{ds^n}$$
Ötelemede paydaki $s$ de kayar: $\mathcal L\{e^{2t}\cos3t\}=\frac{s-2}{(s-2)^2+9}$.`,
  K`MAT2171 u17 Formül dd-ters-laplace
Temel ters Laplace formülleri?
$$\mathcal L^{-1}\Big\{\frac1{(s-a)^{n+1}}\Big\}=e^{at}\frac{t^n}{n!},\qquad \mathcal L^{-1}\Big\{\frac1{s^2+a^2}\Big\}=\frac1a\sin at$$ $\frac s{s^2+a^2}\to\cos at$, $\frac1{s^2-a^2}\to\frac1a\sinh at$, $\frac s{s^2-a^2}\to\cosh at$.
Payda çarpanlara ayrılmıyorsa tam kareye tamamla, payı da $(s-a)$ cinsinden yaz.`,
  K`MAT2171 u18 Formül dd-laplace-ivp
Laplace ile başlangıç değer problemi: adımlar ve $y''+by'+cy=g$ için $Y(s)$?
Dönüştür → $y(0),y'(0)$'ı koy → $Y$'yi çek → kısmi kesir → ters dönüşüm. $$Y(s)=\frac{(s+b)\,y(0)+y'(0)+G(s)}{s^2+bs+c}$$
Payda karakteristik polinomdur. $s^2+b^2$ çarpanının payı $Bs+C$ olur.`,
  K`MAT2171 u19 Teorem dd-sistem-determinant
$L_1x+L_2y=g_1$, $L_3x+L_4y=g_2$ sistemi determinant yöntemiyle nasıl çözülür?
$$\begin{vmatrix}L_1&L_2\\L_3&L_4\end{vmatrix}x=\begin{vmatrix}g_1&L_2\\g_2&L_4\end{vmatrix},\qquad \begin{vmatrix}L_1&L_2\\L_3&L_4\end{vmatrix}y=\begin{vmatrix}L_1&g_1\\L_3&g_2\end{vmatrix}$$
Katsayılar sabit olmalı; operatör $g$'ye uygulanır: $(D-1)(-1)=1$. Keyfî sabit sayısı = $\Delta$'nın mertebesi.`,
  K`MAT2171 u10 Formül dd-integraller
$\int\sec x\,dx$, $\int\tan x\,dx$, $\int\cot x\,dx$?
$$\int\sec x\,dx=\ln|\sec x+\tan x|,\quad\int\tan x\,dx=-\ln|\cos x|,\quad\int\cot x\,dx=\ln|\sin x|$$`,

  // ---------------------------------------------------------------- Analitik Geometri 1
  K`MAT2141 k1 Teorem ag-cerceve
Çerçeve değişimi $Y=AX+C$: $A$ ve $C$ ne?
$C$: eski başlangıç noktasının yeni koordinatları; $A$'nın sütunları: eski baz vektörlerinin yeni koordinatları.
Türetme: $\vv{Q_0P}=\vv{Q_0P_0}+\vv{P_0P}$.`,
  K`MAT2141 k2 Formül ag-egik
Eğik koordinatlarda ($\omega$ açılı birim eksenler) uzaklık?
$$d^2=\Delta x^2+\Delta y^2+2\,\Delta x\,\Delta y\cos\omega$$
Alan: $\tfrac12|u_1v_2-u_2v_1|\sin\omega$.`,
  K`MAT2141 k2 Formül ag-kutupsal
Kutupsal koordinatlarda iki nokta arası uzaklık ve $OAB$ alanı?
$$d^2=r_1^2+r_2^2-2r_1r_2\cos(\theta_2-\theta_1),\qquad\text{Alan}=\tfrac12|r_1r_2\sin(\theta_2-\theta_1)|$$
$\tan\theta=y/x$'te çeyreği kontrol et.`,
  K`MAT2141 k3 Formül ag-kuresel
Küresel koordinatlar (ders gösterimi, $\theta$ $xy$-düzleminden)?
$$x=\rho\cos\theta\cos\alpha,\quad y=\rho\cos\theta\sin\alpha,\quad z=\rho\sin\theta$$
$\rho^2=x^2+y^2+z^2$, $\theta=\arcsin\frac z\rho$. Ders kitabında $\varphi=\frac\pi2-\theta$.`,
  K`MAT2141 k4 Formül ag-karma
Karma çarpım: $\ip{\alpha\wedge\beta}{\gamma}=\ ?$ Sıfır olması ne demek?
$$\ip{\alpha\wedge\beta}{\gamma}=\det(\alpha,\beta,\gamma)=\ip{\alpha}{\beta\wedge\gamma}$$
Devirli yer değiştirmede değişmez; $=0$ ⇔ üç vektör aynı düzlemde.`,
  K`MAT2141 k4 Teorem ag-ciftvektorel
Çift vektörel çarpım $(\alpha\wedge\beta)\wedge\gamma$ ve $\alpha\wedge(\beta\wedge\gamma)$?
$$(\alpha\wedge\beta)\wedge\gamma=\ip\alpha\gamma\beta-\ip\beta\gamma\alpha,\qquad\alpha\wedge(\beta\wedge\gamma)=\ip\alpha\gamma\beta-\ip\alpha\beta\gamma$$
Jacobi: $\sum_{\text{devirli}}(\alpha\wedge\beta)\wedge\gamma=0$.`,
  K`MAT2141 k4 Teorem ag-lagrange
Lagrange özdeşliği?
$$\ip{\alpha\wedge\beta}{\gamma\wedge\delta}=\ip\alpha\gamma\ip\beta\delta-\ip\alpha\delta\ip\beta\gamma$$
Sonuç: $\nm{\alpha\wedge\beta}=\nm\alpha\nm\beta\sin\theta$.`,
  K`MAT2141 k5 Formül ag-hacim
Paralelkenar, üçgen, paralelyüz ve dörtyüzlü için alan/hacim?
Paralelkenar $\nm{\alpha\wedge\beta}$ · üçgen $\tfrac12\nm{\vv{AB}\wedge\vv{AC}}$ · paralelyüz $|\det(\alpha,\beta,\gamma)|$ · dörtyüzlü $\tfrac16|\det(\vv{AB},\vv{AC},\vv{AD})|$
Yükseklik $=\dfrac{|\det|}{\nm{\alpha\wedge\beta}}$.`,
  K`MAT2141 k6 Formül ag-rodrigues
Rodrigues: $n$ birim eksen etrafında $\theta$ dönmesinin matrisi?
$$R(\theta,n)=I+\sin\theta\,N+(1-\cos\theta)N^2,\qquad N=\begin{pmatrix}0&-n_3&n_2\\n_3&0&-n_1\\-n_2&n_1&0\end{pmatrix}$$
$Rn=n$, $R^{-1}=R^t$, $\det R=1$, $\operatorname{tr}R=1+2\cos\theta$. Ekseni önce normalize et.`,
  K`MAT2141 k7 Formül ag-hesse
Düzlemde noktanın doğruya uzaklığı ve Hesse normal biçimi?
$$d=\frac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}},\qquad x\cos\alpha+y\sin\alpha-p=0$$
Hesse: $ax+by+c$'yi $\mp\sqrt{a^2+b^2}$'ye böl (işaret $c$'nin tersi).`,
  K`MAT2141 k8 Formül ag-nokta-dogru
Uzayda $P$ noktasının $d$ doğrusuna ($R\in d$, doğrultu $u$) uzaklığı?
$$\operatorname{dist}(P,d)=\frac{\nm{\vv{RP}\wedge u}}{\nm u}$$
Ayak noktası $S$: $\ip{\vv{PS}}u=0$. Simetrik nokta $P'=2M-P$.`,
  K`MAT2141 k9 Teorem ag-iki-dogru
Uzayda iki doğrunun konumu nasıl belirlenir? Aykırı doğrular arası uzaklık?
$u_1\parallel u_2$: $\vv{AB}\parallel u_1$ ise çakışık, değilse paralel. $u_1\nparallel u_2$: $\det(u_1,u_2,\vv{AB})=0$ kesişir, $\neq0$ aykırı. $$\operatorname{dist}=\frac{|\det(u_1,u_2,\vv{AB})|}{\nm{u_1\wedge u_2}}$$`,
  K`MAT2141 k10 Formül ag-nokta-duzlem
Noktanın $Ax+By+Cz+D=0$ düzlemine uzaklığı?
$$\operatorname{dist}(P,H)=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}$$
Paralel düzlemler: $\frac{|D_1-D_2|}{\nm n}$. Doğru–düzlem açısı: $\sin\varphi=\frac{|\ip un|}{\nm u\nm n}$.`,
  K`MAT2141 k10 Formül ag-dogru-simetri
Bir doğrunun düzleme göre simetriği nasıl bulunur?
$\ip un=0$ ise bir noktanın simetriğini al, doğrultu aynı kalır. $\ip un\neq0$ ise $K=d\cap H$ sabit, bir noktanın simetriği $P'$ ile birleştir. $$u'=u-2\,\frac{\ip un}{\nm n^2}\,n$$`,
  K`MAT2141 k10 Teorem ag-uc-duzlem
Üç düzlemin konumu (rank ile)?
rank$A$ = rank$[A|B]$ = 3: tek nokta · = 2: bir doğru · = 1: çakışık. rank$A$ < rank$[A|B]$: ortak nokta yok (paralel / prizma).
Düzlem demeti: $H_1+\lambda H_2=0$.`,
  K`MAT2141 k11 Formül ag-elips
Elips $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ ($a>b$): odaklar, dışmerkezlik, doğrultmanlar?
$$c^2=a^2-b^2,\quad F=(\pm c,0),\quad e=\frac ca<1,\quad x=\pm\frac{a^2}{c}$$
Tanım: $\nm{\vv{PF_1}}+\nm{\vv{PF_2}}=2a$.`,
  K`MAT2141 k11 Formül ag-hiperbol
Hiperbol $\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$: odaklar, asimptotlar, dışmerkezlik?
$$c^2=a^2+b^2,\quad F=(\pm c,0),\quad y=\pm\frac bax,\quad e=\frac ca>1,\quad x=\pm\frac{a^2}c$$
Tanım: $\big|\nm{\vv{PF_1}}-\nm{\vv{PF_2}}\big|=2a$.`,
  K`MAT2141 k11 Teorem ag-dismerkezlik
Koniklerin dışmerkezlikle ortak tanımı?
$\nm{\vv{PF}}=e\cdot d(P,\ \text{doğrultman})$: $e<1$ elips, $e=1$ parabol, $e>1$ hiperbol ($e=0$: çember).
Parabol $y^2=4cx$: odak $(c,0)$, doğrultman $x=-c$.`,
  K`MAT2141 k12 Formül ag-oteleme
Genel konikte ötelemeyle ($x=x'+h,\ y=y'+k$) merkez ve yeni sabit terim?
Merkez: $f_x=f_y=0$, yani $2Ah+Bk+D=0,\ Bh+2Ck+E=0$. $$F'=f(h,k)=\tfrac12(Dh+Ek)+F$$
$A,B,C$ değişmez. Merkez tek ⇔ $\Delta=4AC-B^2\neq0$.`,
  K`MAT2141 k12 Formül ag-donme
Genel konikte karışık terimi ($Bxy$) yok eden dönme açısı?
$x=x'\cos\alpha-y'\sin\alpha,\ y=x'\sin\alpha+y'\cos\alpha$ ve $$\tan2\alpha=\frac{B}{A-C}$$
$A=C$ ise $\alpha=\frac\pi4$. $F$ değişmez; kontrol: $A'+C'=A+C$, $4A'C'=4AC-B^2$.`,
  K`MAT2141 k12 Teorem ag-siniflandirma
Genel koniğin türü $\Delta$ ve $\Delta'$ ile nasıl belirlenir?
$\Delta=4AC-B^2$: $\gt0$ elips, $=0$ parabol, $\lt0$ hiperbol sınıfı. $$\Delta'=\begin{vmatrix}2A&B&D\\B&2C&E\\D&E&2F\end{vmatrix}$$
$\Delta'=0$ → bozulmuş konik (nokta, paralel ya da kesişen iki doğru). Elips sınıfında ($A\gt0$) $\Delta'\lt0$ gerçek, $\Delta'\gt0$ sanal elips.`,
  K`MAT2141 k14 Formül ag-cap
Koniğin $m$ doğrultusuna eşlenik çapı ve eşlenik doğrultu bağıntısı?
Eğimi $m$ olan paralel kirişlerin orta noktaları: $$\varphi_x+m\varphi_y=0$$ Eşlenik doğrultu: $2Cmm'+B(m+m')+2A=0$.
$\varphi_x=2Ax+By+D$, $\varphi_y=Bx+2Cy+E$. Merkezil konikte her çap merkezden geçer.`,
  K`MAT2141 k14 Formül ag-eksen
Koniğin eksenleri nasıl bulunur?
Asal doğrultular ($mm'=-1$): $$Bm^2+2(A-C)m-B=0$$ Her kök için eksen $\varphi_x+m\varphi_y=0$ (eksen kendi $m$'sine diktir).
Köşeler: eksen ∩ konik (elips 4, hiperbol 2, parabol 1). Parabolde $m=-\frac{2A}B$ sonsuzdaki doğruyu verir.`,
  K`MAT2141 k14 Formül ag-asimptot
Genel koniğin asimptotları nasıl bulunur?
Asimptot doğrultuları ($m=m'$): $$Cm^2+Bm+A=0$$ Her kök için asimptot $\varphi_x+m\varphi_y=0$; merkezden geçer.
Diskriminant $-\Delta$: elipste asimptot yok, hiperbolde 2. $C=0$ ise bir asimptot düşey: $\varphi_y=0$.`,
  K`MAT2141 k15 Formül ag-kuadrik
Standart kuadrik nasıl tanınır?
Sağ taraf $1$ iken: eksi yok → elipsoid; bir eksi → tek parçalı hiperboloid (eksen: eksi değişken); iki eksi → iki parçalı hiperboloid (eksen: artı değişken). Sağ taraf $0$, karışık işaret → koni.
$cz=\frac{x^2}{a^2}\pm\frac{y^2}{b^2}$: eliptik ($+$) / hiperbolik ($-$, eyer) paraboloid. Bir değişken eksik → silindir.`,
  K`MAT2141 k15 Teorem ag-kuadrik-sinif
Kuadrik $|C|$ ve $|A|$ ile nasıl sınıflandırılır?
$|C|\neq0$: $|A|\neq0$ → elipsoid / hiperboloid, $|A|=0$ → paraboloid. $|C|=0$: $|A|\neq0$ → koni, $|A|=0$ → silindir (ya da düzlem çifti).
Elipsoid mi hiperboloid mi: $A$'nın özdeğerleri aynı işaretli → elipsoid, karışık → hiperboloid.`,
  K`MAT2141 k15 Formül ag-kuadrik-indirge
Kuadrik merkezî biçime nasıl getirilir?
$Z^TAZ+BZ+a_{44}=0$. Birim özvektörlerle $P=[P_1\ P_2\ P_3]$, $\det P=1$, $Z=PZ'$: $$\lambda_1x'^2+\lambda_2y'^2+\lambda_3z'^2+BPZ'+a_{44}=0$$ Sonra kareye tamamla (öteleme).
Merkez $\varphi_x=\varphi_y=\varphi_z=0$; ötelemeden sonra sabit $\varphi(M)=\frac{|C|}{|A|}$.`,
  K`MAT2141 k12 Formül ag-ozdeger
Genel koniği özdeğer yöntemiyle merkezil biçime getirmek?
$z^TAz+Bz+a_{33}=0$, $A=\begin{bmatrix}a_{11}&a_{12}\\a_{12}&a_{22}\end{bmatrix}$ ($a_{12}$: $xy$ katsayısının yarısı). Birim özvektörler $P=[P_1\ P_2]$, $\det P=1$: $$z=Pz'\ \Rightarrow\ \lambda_1x'^2+\lambda_2y'^2+BPz'+a_{33}=0$$
Sonra kareye tamamla. $\lambda_1\lambda_2=\frac\Delta4$: aynı işaret elips, zıt işaret hiperbol, $0$ parabol sınıfı.`,

  // ---------------------------------------------------------------- Cebir 1
  K`MAT2091 n-cyclic Teorem cb-mertebe
$a^m=e$ ise $O(a)$ hakkında ne söylenir?
$$a^m=e\iff O(a)\mid m$$
$a^n=e$ ⇒ $O(a)=n$ demek yanlış; yalnızca $O(a)\mid n$.`,
  K`MAT2091 n-cyclic Formül cb-kuvvet
$O(a^t)=\ ?$
$$O(a^t)=\frac{O(a)}{\gcd(O(a),t)}$$
$|\langle a\rangle|=O(a)$; mertebesi $n$ olan devirli grubun $\varphi(n)$ üreteci var.`,
  K`MAT2091 n-groups Formül cb-esit-mertebe
$O(a^{-1})$, $O(gag^{-1})$ ve $O(ab)$ için eşitlikler?
$$O(a^{-1})=O(a),\qquad O(gag^{-1})=O(a),\qquad O(ab)=O(ba)$$`,
  K`MAT2091 n-coset Teorem cb-lagrange
Lagrange teoremi ve bölüm grubunun mertebesi?
$$|G|=[G:H]\,|H|,\qquad|G/N|=\frac{|G|}{|N|}$$
Tersi yanlış: $A_4$'ün 6 elemanlı alt grubu yok.`,
  K`MAT2091 n-coset Formül cb-hk
$|HK|=\ ?$
$$|HK|=\frac{|H|\,|K|}{|H\cap K|}$$
$HK$ her zaman alt grup değil: $\langle(1\,2)\rangle\langle(1\,3)\rangle\subset S_3$.`,
  K`MAT2091 n-perm Formül cb-sayilar
$|S_n|$, $|A_n|$, $|U_n|$?
$$|S_n|=n!,\qquad|A_n|=\frac{n!}{2},\qquad|U_n|=\varphi(n)$$`,
  K`MAT2091 n-sub Teorem cb-altgrup
Alt grup testi (tek adım)?
$H\neq\varnothing$ ($e\in H$) ve $a,b\in H\Rightarrow ab^{-1}\in H$ ise $H\le G$.`,
  K`MAT2091 n-coset Teorem cb-koset
Koset eşitliği $aH=bH$ ne zaman?
$$aH=bH\iff b^{-1}a\in H$$
Sık hata: $ab^{-1}\in H$ yazmak. $aH=Ha$, "$ah=ha$" demek değildir.`,
  K`MAT2091 n-perm Formül cb-devir
Ayrık devirlerin mertebesi, $k$-devrin mertebesi ve eşleniği?
Ayrık devirler: mertebe = EKOK. $k$-devir: mertebe $k$, $k-1$ transpozisyon. $$\alpha(i_1\,\cdots\,i_k)\alpha^{-1}=(\alpha(i_1)\,\cdots\,\alpha(i_k))$$
Çarpım sağdan sola; ayrık olmayan devirlerde önce çarp, sonra EKOK.`,
  K`MAT2091 n-cyclic Teorem cb-asal
Mertebesi asal olan grup hakkında ne söylenir?
$|G|=p$ asal ⇒ $G$ devirli ⇒ değişmeli; ayrıca basit.
Devirli grubun alt grupları devirlidir ve her bölen için tek alt grup vardır.`,
  K`MAT2091 n-normal Teorem cb-normal
Normallik testi ve indeks 2 kuralı?
$H\trianglelefteq G\iff$ her $g\in G,\ h\in H$ için $ghg^{-1}\in H$. $[G:H]=2$ ⇒ $H\trianglelefteq G$.
Değişmeli grupta her alt grup normal. Tek $k$-mertebeli alt grup normaldir.`,
  K`MAT2091 n-quot Teorem cb-merkez
$G/Z(G)$ devirli ise?
$G$ değişmelidir (ve o zaman $G/Z(G)$ aşikârdır).
$G/N$ değişmeli $\iff$ bütün komütatörler $N$'de.`,
  K`MAT2091 n-quot Formül cb-bolum
Bölüm grubunda $aN=N$ ne zaman, $(aN)^k=\ ?$
$$aN=N\iff a\in N,\qquad(aN)^k=a^kN$$
$O(aN)\mid O(a)$ ve $O(aN)\mid|G/N|$; $a^{[G:N]}\in N$.`,
  K`MAT2091 n-simple Teorem cb-an
$A_n$'in basitliği?
$n\ge5$ için $A_n$ basittir. Normal bir alt grubu bir 3-devir ya da $(a\,b)(c\,d)$ içeriyorsa $A_n$'in tamamıdır.`,
  K`MAT2091 n-cyclic Teorem cb-fermat
Fermat'nın küçük teoremi?
$p$ asal ve $p\nmid a$ ise $$a^{p-1}\equiv1\pmod p$$`,
  K`MAT2091 n-normal Teorem cb-nh
$N\trianglelefteq G$, $H\le G$ ise $NH$ ve $N\cap H$?
$$NH\le G,\qquad N\cap H\trianglelefteq H$$
$H,K\trianglelefteq G$ ve $H\cap K=\{e\}$ ⇒ $hk=kh$.`,
  K`MAT2091 n-hom Teorem cb-hom
Homomorfizmanın temel özellikleri ve birebirlik testi?
$f(e)=e_1$, $f(a^{-1})=f(a)^{-1}$, $o(f(a))\mid o(a)$; $\operatorname{Ker}f\trianglelefteq G$ ve $$f\text{ birebir}\iff\operatorname{Ker}f=\{e\}$$
Alt grubun görüntüsü ve ters görüntüsü yine alt grup.`,
  K`MAT2091 n-hom Teorem cb-izomorf
İzomorfizma neleri korur? İki grubun izomorf olmadığını nasıl gösterirsin?
Mertebe, değişmelilik, eleman mertebeleri ($o(f(a))=o(a)$), torsiyon, devirlilik. Korunan bir özellik bozuluyorsa izomorf değiller.
Devirli: $n$ elemanlı ise $\simeq\Z_n$, sonsuz ise $\simeq\Z$. Cayley: her grup bir permütasyon grubuna izomorf.`,
  K`MAT2091 n-isothm Teorem cb-izoteorem
Birinci ve ikinci izomorfizma teoremleri?
$$G/\operatorname{Ker}f\simeq f(G),\qquad H/(H\cap K)\simeq HK/K\ \ (K\trianglelefteq G)$$
Örnek: $\Z/n\Z\simeq\Z_n$, $S_n/A_n\simeq\Z_2$, $G/Z(G)\simeq\operatorname{Inn}(G)$.`,
  K`MAT2091 n-small Teorem cb-kucuk
4, 6 ve 8 mertebeli değişmeli olmayan gruplar?
4: $\Z_4$, $V_4$. 6: $\Z_6$, $S_3$. 8 (değişmeli değil): $D_8$ ($o(b)=2$) ve $Q_8$ ($b^2=a^2$), ikisinde de $ba=a^3b$.
$D_8$'de 5, $Q_8$'de 1 tane 2 mertebeli eleman ⇒ $D_8\not\simeq Q_8$.`,
  K`MAT2091 n-act Teorem cb-yorunge
Yörünge–sabitleyici teoremi?
$G_a=\{g\mid ga=a\}\le G$, $[a]=\{ga\mid g\in G\}$ ve $$[G:G_a]=\big|[a]\big|$$
İspat: $gG_a\mapsto ga$ iyi tanımlı, 1-1, örten. Sonlu grupta $|[a]|\cdot|G_a|=|G|$.`,
  K`MAT2091 n-act Teorem cb-etki
Grup etkisinin iki şartı ve yörüngelerle sayma formülü?
$g_1(g_2x)=(g_1g_2)x$, $ex=x$. Yörüngeler $S$'yi parçalar: $$|S|=\sum_{a\in A}[G:G_a]$$
$A$: her yörüngeden bir eleman. Etki bir $G\to A(S)$, $g\mapsto\tau_g$ homomorfizması verir.`,
  K`MAT2091 n-isothm Teorem cb-inn
İç otomorfizmalar: $\operatorname{Inn}(G)$ neden $\operatorname{Aut}(G)$'de normal, ve $\operatorname{Inn}(G)$ neye izomorf?
$\theta_a(g)=aga^{-1}$; $\theta_a\theta_b=\theta_{ab}$, $\theta_a^{-1}=\theta_{a^{-1}}$, $$\alpha\theta_a\alpha^{-1}=\theta_{\alpha(a)}$$ (normallik). $G/Z(G)\simeq\operatorname{Inn}(G)$; ör. $\operatorname{Inn}(Q_8)\simeq V_4$, $\operatorname{Inn}(S_3)\simeq S_3$.`,
  K`MAT2091 n-small Teorem cb-sekiz
Değişmeli olmayan 8 mertebeli gruplar hangileri?
Yalnızca $D_8$ ($b^2=e$) ve $Q_8$ ($b^2=a^2$); ikisinde de $o(a)=4$, $ba=a^3b$.
Ayırt etme: $D_8$'de 5, $Q_8$'de 1 tane 2 mertebeli eleman.`,
  K`MAT2091 n-act Teorem cb-indeks
$H<G$, $[G:H]=n$ ve $|G|\nmid n!$ ise ne söylenir?
$G$'nin $H$ içinde aşikâr olmayan bir normal alt grubu vardır ($G$ basit değil). Koset etkisi $\psi:G\to A(S)$, $\operatorname{Ker}\psi\subseteq H$, $\dfrac{|G|}{|\operatorname{Ker}\psi|}\ \Big|\ n!$
$|H|$ asalsa $\operatorname{Ker}\psi=H$, yani $H\trianglelefteq G$ (ör. $|G|=44$, $|H|=11$).`,
  K`MAT2091 n-act Teorem cb-burnside
Burnside teoremi (yörünge sayısı)?
$$k=\frac1{|G|}\sum_{g\in G}F(g),\qquad F(g)=|\{a\in S\mid ga=a\}|$$
İspat: $T=\{(g,a)\mid ga=a\}$ iki yoldan sayılır; $|[a]|\cdot|G_a|=|G|$.`,
  K`MAT2091 n-conj Teorem cb-eslenik
Eşlenik sınıfının eleman sayısı?
$\operatorname{Cl}(a)=\{gag^{-1}\mid g\in G\}$, $C(a)=\{g\mid ga=ag\}\le G$ ve $$|\operatorname{Cl}(a)|=[G:C(a)]$$
$gC(a)\mapsto gag^{-1}$ bire bir ve örten. $a\in Z(G)\iff\operatorname{Cl}(a)=\{a\}$.`,
  K`MAT2091 n-conj Teorem cb-sinif-denklemi
Sınıf denklemi? $S_3$ ve $Q_8$ için yaz.
$$|G|=|Z(G)|+\sum_{a\notin Z(G)}[G:C(a)]$$ $S_3$: $6=1+3+2$; $\ Q_8$: $8=2+2+2+2$.
Toplamdaki her terim 1'den büyük ve $|G|$'yi böler.`,
  K`MAT2091 n-cauchy Teorem cb-cauchy
Cauchy teoremi (değişmeli gruplar) ve ispatın iki durumu?
$p$ asal, $p\mid|G|$ ise $p$ mertebeli eleman vardır. $o(a)=m$: $p\mid m$ ise $a^{m/p}$; $p\nmid m$ ise $G/\langle a\rangle$'da $o(bH)=p$ ve aranan eleman $b^m$.
Asal şartı gerekli: $V_4$'te 4 mertebeli eleman yok.`,
  K`MAT2091 n-cauchy Teorem cb-cauchy-genel
Genel Cauchy teoreminin ispatındaki iki durum?
$$|G|=|Z(G)|+\sum_{a\notin Z(G)}[G:C(a)]$$ Bir $a\notin Z(G)$ için $p\mid|C(a)|$ ise $|C(a)|<|G|$ ve tümevarım. Hiçbiri için değilse $p\mid[G:C(a)]$, dolayısıyla $p\mid|Z(G)|$ ve değişmeli hâl.
$G=Z(G)$ ise doğrudan değişmeli hâl.`,
  K`MAT2091 n-cauchy Teorem cb-lagrange-ters
Lagrange teoreminin tersi ne zaman doğru?
$G$ sonlu ve değişmeli, $m\mid|G|$ ise $m$ mertebeli bir **alt grup** vardır. Genel grupta yalnızca $m$ asalken garanti (Cauchy).
Karşı örnekler: $A_4$'ün 6 mertebeli alt grubu yok; $V_4$'te 4 mertebeli eleman yok.`,
  K`MAT2091 n-cauchy Teorem cb-p-grup
$p$-grup nedir? Sonlu $p$-gruplar için üç sonuç?
Her elemanının mertebesi $p$'nin kuvveti olan grup. Sonlu $G\ne\{e\}$ için: $G$ $p$-grup $\iff|G|=p^k$; $\ |Z(G)|>1$; $\ |G|=p^2$ ise $G$ değişmeli.
$p^3$ için değişmelilik yanlış: $D_8$, $Q_8$.`,
  K`MAT2091 n-sylow Teorem cb-sabit-nokta
$|G|=p^k$ olan grup $S$'ye etki ediyorsa $|S|$ ile sabit noktaların sayısı $|S_0|$ arasındaki bağıntı?
$$|S|\equiv|S_0|\pmod p$$ Boyu 1'den büyük her yörüngenin boyu $p$'nin katı.
Kosetlere uygulanınca: $[G:H]\equiv[N(H):H]\pmod p$, $|H|=p^k$.`,
  K`MAT2091 n-sylow Teorem cb-sylow-12
$|G|=p^mr$, $\gcd(p,r)=1$. Birinci ve ikinci Sylow teoremleri?
1: Her $0\le i\le m$ için $p^i$ mertebeli alt grup var ve $i<m$ ise $p^{i+1}$ mertebeli bir alt grubun içinde normal. 2: Herhangi iki Sylow $p$-alt grubu eşlenik, dolayısıyla izomorf.
Sylow $p$-alt grubu $\iff$ mertebesi $p^m$.`,
  K`MAT2091 n-sylow Teorem cb-sylow-3
Üçüncü Sylow teoremi: $n_p$ hangi şartları sağlar?
$$n_p=[G:N(P)],\qquad n_p\mid r,\qquad n_p\equiv1\pmod p$$
$n_p=1\iff P\trianglelefteq G$. Örnek: $|G|=40$ ise $n_5\mid8$ ve $n_5\equiv1\pmod5$, yani $n_5=1$.`,
  K`MAT2091 n-sylow Teorem cb-basit-degil
"Mertebesi $n$ olan basit grup yoktur" sorusunun üç yolu?
Bir $n_p$ zorunlu olarak 1 ise o Sylow normal. Değilse eleman say (Sylow'lar asal mertebeliyse yalnız $e$'de kesişirler) ya da $|HK|=\dfrac{|H||K|}{|H\cap K|}\le|G|$ ile kesişimi büyüt.
30 ve 56: sayma. 48 ve 96: kesişim. 36: indeks teoremi.`,
  // ---------------------------------------------------------------- Analiz 1
  K`MAT1141 u1 Teorem a1-sup
$M=\sup A$ olmasının iki şartı nedir?
(i) Her $a\in A$ için $a\le M$ (üst sınır). (ii) Her $\varepsilon>0$ için $a>M-\varepsilon$ olan bir $a\in A$ vardır (daha küçük üst sınır yok).
İnfimumda: $a<m+\varepsilon$.`,
  K`MAT1141 u4 Formül a1-ozel-diziler
Önemli dizi limitleri?
$$\sqrt[n]{n}\to1,\quad r^n\to0\ (|r|<1),\quad \Big(1+\frac an\Big)^n\to e^a,\quad \frac{a^n}{n!}\to0$$
Oran testi: $\big|\frac{a_{n+1}}{a_n}\big|\to L<1$ ⇒ $a_n\to0$.`,
  K`MAT1141 u5 Teorem a1-monoton
Monoton yakınsaklık teoremi ve Bolzano–Weierstrass?
Monoton ve sınırlı her dizi yakınsaktır (artan ise limit $\sup$). Sınırlı her dizinin yakınsak bir alt dizisi vardır.
Rekürsif dizide: sınırlılık ve monotonluk tümevarımla, limit $L=f(L)$ denkleminden.`,
  K`MAT1141 u6 Teorem a1-epsdelta
$\lim_{x\to a}f(x)=L$ tanımı ve $\delta$ seçme yolu?
Her $\varepsilon>0$ için $\exists\delta>0$: $0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon$.
$|f(x)-L|=|x-a|\,|g(x)|$ yaz; $\delta\le1$ ile $|g|\le K$ bul; $\delta=\min\{1,\varepsilon/K\}$.`,
  K`MAT1141 u7 Formül a1-ozel-limit
Özel limitler ($x\to0$)?
$$\frac{\sin x}x\to1,\ \ \frac{1-\cos x}{x^2}\to\frac12,\ \ \frac{e^x-1}x\to1,\ \ \frac{\ln(1+x)}x\to1,\ \ (1+x)^{1/x}\to e$$
$1^\infty$: $\lim f^g=e^{\lim g(f-1)}$.`,
  K`MAT1141 u9 Teorem a1-bolzano
Bolzano ve ara değer teoremi?
$f$, $[a,b]$'de sürekli, $f(a)f(b)<0$ ⇒ $f(c)=0$ olan $c\in(a,b)$ var (kesin monoton ise tek). $k$, $f(a)$ ile $f(b)$ arasında ⇒ $f(c)=k$ olan $c$ var.
Ekstremum değer: $[a,b]$'de sürekli ⇒ max ve min alınır.`,
  K`MAT1141 u9 Teorem a1-duzgun
Düzgün süreklilik ve ilgili teoremler?
Her $\varepsilon$ için tek bir $\delta$ (noktadan bağımsız). $[a,b]$'de sürekli ⇒ düzgün sürekli; Lipschitz ⇒ düzgün sürekli; $(a,b)$'de düzgün ⟺ uç limitler sonlu.
$x^2$, $\R$'de; $\frac1x$, $(0,1)$'de düzgün sürekli değildir.`,
  K`MAT1141 u10 Formül a1-ters-turev
Ters fonksiyonun türevi ve ters trig türevleri?
$$(f^{-1})'(y_0)=\frac1{f'(x_0)},\quad (\arcsin u)'=\frac{u'}{\sqrt{1-u^2}},\quad (\arctan u)'=\frac{u'}{1+u^2},\quad (\operatorname{arcsec}u)'=\frac{u'}{|u|\sqrt{u^2-1}}$$
Önce $f(x_0)=y_0$ olan $x_0$'ı bul.`,
  K`MAT1141 u11 Teorem a1-odt
Rolle ve Ortalama Değer Teoremi?
$f$, $[a,b]$'de sürekli, $(a,b)$'de türevli. Rolle: $f(a)=f(b)$ ⇒ $f'(c)=0$. ODT: $f'(c)=\frac{f(b)-f(a)}{b-a}$.
ODT ispatı: $g(x)=f(x)-f(a)-\frac{f(b)-f(a)}{b-a}(x-a)$'ya Rolle. Sonuç: $f'=0$ ⇒ sabit; $f'\ne0$ ⇒ tersi var.`,
  K`MAT1141 u12 Teorem a1-turev-test
Birinci ve ikinci türev testleri?
Kritik $c$ ($f'=0$ ya da yok): $f'$ işareti $+\to-$ max, $-\to+$ min. $f'(c)=0$ iken $f''(c)>0$ min, $f''(c)<0$ max, $f''(c)=0$ sonuç yok.
Dönüm: $f$ sürekli ve $f''$ işaret değiştiriyor.`,
  K`MAT1141 u13 Formül a1-lhopital
L'Hôpital ve üstlü belirsizlikler?
$\frac00$ ya da $\frac\infty\infty$ ⇒ $\lim\frac fg=\lim\frac{f'}{g'}$. $1^\infty,0^0,\infty^0$: $\ln y=g\ln f$, sonuç $e^{\lim\ln y}$.
Pay ve payda ayrı ayrı türevlenir; belirsizlik yoksa uygulanmaz.`,
  // ---------------------------------------------------------------- Analiz 2
  K`MAT1142 u2 Formül a2-riemann
Eşit aralıklı Riemann toplamı ile $\int_a^bf(x)\,dx$ nasıl yazılır?
$$\int_a^bf(x)\,dx=\lim_{n\to\infty}\frac{b-a}n\sum_{i=1}^nf\Big(a+i\,\frac{b-a}n\Big)$$
Limiti integrale çevirirken $\frac{b-a}n$ çarpanını ve $a+i\frac{b-a}n$ biçimini tanı.`,
  K`MAT1142 u4 Teorem a2-temel
Değişken sınırlı integralin türevi: $\frac d{dx}\int_{u(x)}^{v(x)}f(t)\,dt=\ ?$
$$f(v(x))\,v'(x)-f(u(x))\,u'(x)$$
Kalkülüsün temel teoreminin zincir kuralıyla birleşimi.`,
  K`MAT1142 u6 Formül a2-kismi
Kısmi integrasyon formülü ve $u$ seçimi?
$\int u\,dv=uv-\int v\,du$; $u$ için öncelik LİATÜ: logaritma, ters trigonometrik, cebirsel, trigonometrik, üstel.
$e^x\sin x$ gibi döngüsel integrallerde iki kez uygulayıp denklem çöz.`,
  K`MAT1142 u8 Formül a2-trigyk
Trigonometrik yerine koymalar: $\sqrt{a^2-x^2}$, $\sqrt{a^2+x^2}$, $\sqrt{x^2-a^2}$?
$x=a\sin t$, $x=a\tan t$, $x=a\sec t$.
Önce kareye tamamla; sonunda $t$'yi üçgen çizerek $x$'e geri çevir.`,
  K`MAT1142 u9 Formül a2-kesir
Basit kesirlere ayırmada çarpanlara karşılık gelen terimler?
$(x-a)\to\frac A{x-a}$; $(x-a)^k\to\frac{A_1}{x-a}+\dots+\frac{A_k}{(x-a)^k}$; $(x^2+px+q)\to\frac{Bx+C}{x^2+px+q}$.
Pay derecesi ≥ payda derecesi ise önce polinom bölmesi yap.`,
  K`MAT1142 u11 Teorem a2-ptest
$\int_1^\infty\frac{dx}{x^p}$ ve $\int_0^1\frac{dx}{x^p}$ ne zaman yakınsar?
Birincisi $p>1$, ikincisi $p<1$ iken yakınsar ($p=1$ ikisinde de ıraksak).
Karşılaştırma testlerinde referans integraller.`,
  K`MAT1142 u14 Formül a2-hacim
Disk/pul ve silindirik kabuk hacim formülleri?
Pul: $V=\pi\int_a^b\big(R(x)^2-r(x)^2\big)dx$. Kabuk ($y$-ekseni etrafında): $V=2\pi\int_a^bx\,f(x)\,dx$.
Dönme ekseni $x=c$ ise kabukta yarıçap $|x-c|$.`,
  K`MAT1142 u16 Formül a2-yay
Yay uzunluğu ve dönel yüzey alanı ($x$-ekseni etrafında)?
$$L=\int_a^b\sqrt{1+y'^2}\,dx,\qquad S=2\pi\int_a^by\sqrt{1+y'^2}\,dx$$
Kök içi çoğu zaman tam kare olacak şekilde seçilir.`,
  K`MAT1142 u17 Teorem a2-geometrik
Geometrik seri $\sum_{n=0}^\infty ar^n$ ne zaman yakınsar, toplamı nedir?
$|r|<1$ iken yakınsar, toplam $\frac a{1-r}$; $|r|\ge1$ iken ıraksak.
Genel: toplam = ilk terim / $(1-r)$.`,
  K`MAT1142 u18 Teorem a2-pseri
$p$-serisi ve limit karşılaştırma testi?
$\sum\frac1{n^p}$: $p>1$ yakınsak, $p\le1$ ıraksak. $\frac{a_n}{b_n}\to L\in(0,\infty)$ ise iki seri birlikte yakınsar ya da ıraksar.
$b_n$ olarak $a_n$'nin baskın terimlerinin oranını al.`,
  K`MAT1142 u19 Teorem a2-oran
Oran ve kök testleri ne söyler?
$L=\lim\big|\frac{a_{n+1}}{a_n}\big|$ ya da $L=\lim\sqrt[n]{|a_n|}$: $L<1$ mutlak yakınsak, $L>1$ ıraksak, $L=1$ karar yok.
Faktöriyel → oran; $n$. kuvvet → kök.`,
  K`MAT1142 u20 Teorem a2-leibniz
Alterne seri (Leibniz) testi ve hata tahmini?
$b_n\ge0$ azalan ve $b_n\to0$ ise $\sum(-1)^nb_n$ yakınsar; $|S-S_n|\le b_{n+1}$.
Yakınsak ama $\sum b_n$ ıraksaksa şartlı yakınsak (ör. alterne harmonik seri).`,
  K`MAT1142 u21 Formül a2-yaricap
Kuvvet serisinin yakınsaklık yarıçapı nasıl bulunur?
$R=\lim\big|\frac{a_n}{a_{n+1}}\big|$ (ya da oran testi $|x-c|<R$). Seri $|x-c|<R$'de mutlak yakınsak, $|x-c|>R$'de ıraksak.
Uç noktalar $x=c\pm R$ ayrıca test edilir.`,
  K`MAT1142 u23 Formül a2-taylor
Taylor serisinin katsayısı ve Lagrange kalanı?
$a_k=\frac{f^{(k)}(c)}{k!}$; $R_n(x)=\frac{f^{(n+1)}(\lambda)}{(n+1)!}(x-c)^{n+1}$, $\lambda$ $c$ ile $x$ arasında.
$R_n\to0$ ise $f$ Taylor serisine eşittir.`,
  K`MAT1142 u23 Formül a2-acilimlar
$e^x$, $\sin x$, $\cos x$, $\ln(1+x)$ Maclaurin serileri?
$e^x=\sum\frac{x^k}{k!}$, $\sin x=\sum\frac{(-1)^kx^{2k+1}}{(2k+1)!}$, $\cos x=\sum\frac{(-1)^kx^{2k}}{(2k)!}$, $\ln(1+x)=\sum_{k\ge1}\frac{(-1)^{k-1}x^k}k$.
İlk üçü her $x$ için; $\ln(1+x)$ yalnız $-1<x\le1$.`,
  K`MAT1142 u24 Teorem a2-duzgun
Fonksiyon dizisinin düzgün yakınsaklığı ve sonuçları?
$f_n\to f$ düzgün ⇔ $\sup_D|f_n-f|\to0$. Düzgün limit sürekliliği korur ve $[a,b]$'de $\lim\int f_n=\int\lim f_n$.
Sürekli $f_n$'lerin limiti süreksizse yakınsama düzgün değildir ($x^n$, $[0,1]$).`,
  K`MAT1142 u25 Teorem a2-mtest
Weierstrass M-testi?
Her $x\in D$ için $|f_k(x)|\le M_k$ ve $\sum M_k$ yakınsak ise $\sum f_k$, $D$'de mutlak ve düzgün yakınsar.
Yeter şarttır; $M_k$ bulunamaması düzgünlüğü reddetmez.`,
  K`MAT1142 u27 Formül a2-parametrik
Parametrik eğride eğim, ikinci türev ve yay uzunluğu?
$\frac{dy}{dx}=\frac{g'}{f'}$, $\frac{d^2y}{dx^2}=\frac{\frac d{dt}(dy/dx)}{f'}$, $L=\int\sqrt{f'^2+g'^2}\,dt$.
İkinci türev $\frac{g''}{f''}$ değildir.`,
  K`MAT1142 u28 Formül a2-kutupsal
Kutupsal ↔ kartezyen dönüşüm ve bir noktanın farklı gösterimleri?
$x=r\cos\theta$, $y=r\sin\theta$, $r^2=x^2+y^2$, $\tan\theta=\frac yx$; $(r,\theta)=(r,\theta+2n\pi)=(-r,\theta+\pi)$.
$\theta$'yı noktanın bölgesine göre seç.`,
  K`MAT1142 u29 Formül a2-kutupalan
Kutupsal alan ve yay uzunluğu?
$$A=\frac12\int_\alpha^\beta f(\theta)^2\,d\theta,\qquad L=\int_\alpha^\beta\sqrt{f^2+f'^2}\,d\theta$$
İki eğri arasında $\frac12\int(f^2-g^2)$; kesişimde kutbu ayrıca kontrol et.`,
  // ---------------------------------------------------------------- Soyut Matematik
  K`MAT1161 k1 Formül sm-kuvvet
$|A|=n$ ise $|\mathcal P(A)|$ ve $|A\times B|$?
$|\mathcal P(A)|=2^n$, $|A\times B|=|A|\cdot|B|$.
$\emptyset\subseteq A$ her zaman; $\emptyset\in A$ ise ayrıca bakılır.`,
  K`MAT1161 k2 Teorem sm-kosullu
$P\Rightarrow Q$'ya denk olan, olmayan önermeler?
Denk: karşıt ters $\sim Q\Rightarrow\sim P$ ve $\sim P\vee Q$. Denk değil: karşıt $Q\Rightarrow P$. Olumsuzu: $P\wedge\sim Q$.
Koşullu önerme yalnızca “D ⇒ Y” iken yanlıştır.`,
  K`MAT1161 k2 Teorem sm-nicel
Niceleyicili bir önerme nasıl olumsuzlanır?
$\sim(\forall x\,P(x))\equiv\exists x\,\sim P(x)$, $\sim(\exists x\,P(x))\equiv\forall x\,\sim P(x)$; sıra korunur, her niceleyici döner.
$\forall x\exists y$ ile $\exists y\forall x$ farklıdır.`,
  K`MAT1161 k3 Formül sm-sayma
Permütasyon, kombinasyon ve tekrarlı diziliş?
$P(n,k)=\frac{n!}{(n-k)!}$, $\binom nk=\frac{n!}{k!(n-k)!}$, tekrarlı harfler: $\frac{n!}{n_1!\,n_2!\cdots}$; $|A\cup B|=|A|+|B|-|A\cap B|$.
Sıra önemliyse permütasyon, değilse kombinasyon.`,
  K`MAT1161 k4 Teorem sm-dogrudan
Doğrudan ispatın iskeleti?
$P$'yi varsay → tanımla aç ($n=2a+1$, $a\in\mathbb Z$) → cebir → sonucu tanımla kapat ($n^2=2b+1$, $b\in\mathbb Z$).
Her yeni harfin nereden geldiğini yaz.`,
  K`MAT1161 k5 Teorem sm-dolayli
Dolaylı ispat ne zaman ve nasıl?
$P\Rightarrow Q$ yerine $\sim Q\Rightarrow\sim P$ ispatlanır. Hipotez “$n^2$ çift” gibi açılması zor bir şeyse kullan.
“veya”nın olumsuzu “ve” olur.`,
  K`MAT1161 k6 Teorem sm-sqrt2
$\sqrt2$'nin irrasyonelliğinin ispatı?
$\sqrt2=\frac ab$ sadeleşmiş ⇒ $a^2=2b^2$ ⇒ $a$ çift, $a=2c$ ⇒ $b^2=2c^2$ ⇒ $b$ çift ⇒ çelişki.
“Sadeleşmiş” varsayımı ispatın kilididir.`,
  K`MAT1161 k6 Teorem sm-asal
Sonsuz çoklukta asal olduğunun ispatı?
Sonlu olsun: $p_1,\dots,p_k$. $N=p_1\cdots p_k+1$'i bölen bir $p_i$, $N-p_1\cdots p_k=1$'i de böler — çelişki.
$N$'nin kendisi asal olmak zorunda değil.`,
  K`MAT1161 k7 Teorem sm-tek
“Tek türlü vardır” nasıl ispatlanır?
**Varlık:** örneği ver ve sağladığını göster. **Teklik:** iki çözüm $x,x'$ al, $x=x'$ çıkar.
$\iff$ ispatında iki yön ayrı ayrı yazılır.`,
  K`MAT1161 k8 Teorem sm-kume
Küme eşitliği nasıl ispatlanır?
$A\subseteq B$ ve $B\subseteq A$: “$x\in A$ olsun … o hâlde $x\in B$” ve tersi.
$\times$ içeren kümelerde eleman $(x,y)$ diye alınır.`,
  K`MAT1161 k9 Teorem sm-curutme
Bir önermeyi çürütmek için ne yazılır?
Somut bir karşı örnek ve iki tarafın hesabı. $\forall$ önermesi için tek örnek yeter; $P\Rightarrow Q$ için $P$ doğru, $Q$ yanlış olan örnek.
“Genelde doğru değil” puan getirmez.`,
  K`MAT1161 k10 Teorem sm-tumevarim
Tümevarımın iki adımı?
**Taban:** $n=n_0$ için doğrula. **Adım:** $n=k$ için doğru varsay (hipotez), $n=k+1$ için göster — hipotezi mutlaka kullan.
Güçlü tümevarımda $n_0\le m\le k$ hepsi varsayılır; gerekirse birden çok taban.`,
  K`MAT1161 k11 Teorem sm-denklik
Denklik bağıntısı ispatında hangi üç özellik?
**Yansıma** $aRa$, **simetri** $aRb\Rightarrow bRa$, **geçişme** $aRb,\ bRc\Rightarrow aRc$. Sınıflar $A$'nın bir parçalanışıdır.
Geçişmede iki denklemi toplamak/birleştirmek çoğu zaman işe yarar.`,
  K`MAT1161 k12 Teorem sm-hasse
Kısmi sıralama ve Hasse sorusunda istenenler?
Yansıma, **ters simetri**, geçişme. Hasse: yalnızca örtme çiftleri, küçük altta. Minimal/maksimal, en küçük/en büyük; $\sup$ = en küçük üst sınır, $\inf$ = en büyük alt sınır.
Maksimal ≠ en büyük; üst sınır kümenin dışından da olabilir.`,
  K`MAT1161 k13 Teorem sm-esleme
Bir $f$'nin eşleme olduğu nasıl gösterilir?
**Birebir:** $f(x)=f(y)\Rightarrow x=y$. **Örten:** $y$ ver, $x$'i bul, $x$'in tanım kümesinde olduğunu ve $f(x)=y$'yi kontrol et.
Önce değerlerin değer kümesine düştüğünü (iyi tanımlılık) kontrol et.`,
  K`MAT1161 k14 Teorem sm-bileske
Bileşke ile birebir/örten ilişkisi?
$f,g$ birebir ⇒ $g\circ f$ birebir; örten ⇒ örten. $g\circ f$ birebir ⇒ $f$ birebir; $g\circ f$ örten ⇒ $g$ örten.
Ters yönler genelde yanlış: karşı örnekle göster.`,
  K`MAT1161 k14 Teorem sm-goruntu
Görüntü ve ön görüntü kuralları?
$f^{-1}$ birleşim, kesişim ve farkla uyumludur. $f(X\cup Y)=f(X)\cup f(Y)$ ama $f(X\cap Y)\subseteq f(X)\cap f(Y)$; $X\subseteq f^{-1}(f(X))$.
Eşitlik için birebirlik gerekir.`,
  K`MAT1161 k15 Teorem sm-sayilabilir
Sayılabilir olan kümeler ve standart eşlemeler?
$\mathbb Z$: $0,1,-1,2,-2,\dots$; $\mathbb N\times\mathbb N$: $(m,n)\mapsto2^{m-1}(2n-1)$; $\mathbb Q$ sayılabilir; sayılabilir kümelerin birleşimi sayılabilir.
Aralıklar: $(a,b)\to(c,d)$ doğrusal, $(-1,1)\to\mathbb R$: $\frac x{1-|x|}$.`,
  K`MAT1161 k16 Teorem sm-cantor
Cantor teoremi ve ispatı?
$|A|\lt|\mathcal P(A)|$: $f:A\to\mathcal P(A)$ örten olsun, $D=\{x: x\notin f(x)\}=f(d)$ ⇒ $d\in D\iff d\notin D$.
$\mathbb R$ sayılamaz (köşegen); CSB: iki yönde birebir ⇒ eşit kardinalite.`,
  ];
})();
