
/* CAM-LISTE-SAYFALI-2 (08.12.2026): cam_listesi 1000 satırı aştı (PostgREST sınırı) — tüm satırlar 1000'lik sayfalarla okunur */
var camLstHepsi=window.camLstHepsi||(window.camLstHepsi=async function(cli,sel,f){ let o=[]; for(let a=0;;a+=1000){ let qq=cli.from("cam_listesi").select(sel); if(f) qq=f(qq); const r=await qq.order("sira").order("id").range(a,a+999); if(r.error) return {data:null,error:r.error}; o=o.concat(r.data||[]); if(!r.data||r.data.length<1000) break; } return {data:o,error:null}; });

const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
(function(){
  if(ARB_EMAIL==="int@arbor.com.tr") return;
  const k=(window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null;
  const l=$("rolLbl");
  l.innerHTML='<b style="color:#16324f;font-size:12.5px">Oturum: '+esc(k?k.kod+' — '+k.ad:'Ürün Konfigürasyonu')+'</b>';
  const b=document.createElement("button"); b.textContent="Çıkış"; b.className="btn2"; b.style.marginLeft="8px";
  b.onclick=async()=>{ await ARB_GATE_SB.auth.signOut(); location.reload(); };
  l.appendChild(b);
})();
/* SERI_VERI — kaynak: UW ve dB tablosu.xls (09.10.2026). Tablo 1: cam × seri Rw+Ctr; Tablo 2: seri Uf/ψg/Uw (Ug 1,1 çift 24 mm; Ug 0,7 üçlü 36 mm; Ug 0,6 üçlü 44 mm).
   uw anahtarları: d = Ug 1,1 çift (4/16/4), t36 = Ug 0,7 üçlü (4/12/4/12/4), t44 = Ug 0,6 üçlü (4/16/4/16/4). */
const SERI=[ /* URUN-KONFIG-MAKSCAM-261119 (20.11.2026, MKB talebi, Melih onayı): maks cam = teknik sunum "Cam Kalınlıklarına Göre Seri Seçimleri"; sabit/kanat ayrı olanlarda kanat (küçük) değer, sabit maxNot'ta. Önceki: 78s 40, 90s 52, 68f/68f Bal.Door/68m 52, 78t (+Top/Side, 78t-a Bal.Door) 44, 78a Top/Side 44, 78a 52.28 */
  {s:"68s",a:"Simplist",max:31,uf:1.40,p2:0.032,p3:null,uw:{d:1.30}},
  {s:"78s",a:"Simplist",max:42,uf:1.28,p2:0.032,p3:0.03,uw:{d:1.24,t36:0.96}},
  {s:"90s",a:"Simplist",max:54,uf:1.15,p2:0.032,p3:0.03,uw:{d:1.20,t36:0.92,t44:0.85}},
  {s:"58f",a:"Flat",max:52,maxNot:"51-52 mm (Enes Uzun, 27.10.2026)",uf:"1,4853; 1,4814; 1,5538",p2:0.035,p3:0.03,uw:{d:1.40,t36:0.97}}, /* URUN-KONFIG-EU-TERMAL (27.10.2026, Melih): 58f Uf FTI test değerleri (ahşap ayrımı kalktı) */
  {s:"68f",a:"Flat",max:55,maxNot:"Sabit 60 / Kanat 55 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:1.30,p2:0.035,p3:0.032,uw:{d:1.27,t36:0.99,t44:0.93}},
  {s:"68f Bal.Door",a:"Flat",max:55,maxNot:"Sabit 60 / Kanat 55 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,37; 1,37; 1,37; 3,627",p2:0.035,p3:0.032,uw:{d:1.36}},
  {s:"90f",a:"Flat",max:52,uf:"0,86; 0,86; 1,02; 0,86",p2:0.032,p3:0.028,uw:{}}, /* URUN-KONFIG-90F-P2 (04.11.2026, Melih): çift cam ψg 0,032 (90s ile aynı); maks cam EU'dan bekleniyor */ /* URUN-KONFIG-90F-MAX (05.11.2026): Enes Uzun maili — 90f maks cam 52 mm (90s ile aynı) */ /* URUN-KONFIG-90F (04.11.2026, Melih): PHI sertifikası 1024 (2145wi04, 31.12.2026) — Head/Jamb (OH1/OJ1) 122 mm Uf 0,86, Bottom (OB1) 122 mm Uf 1,02, ψg 0,028 (44 mm üçlü, Swisspacer Ultimate); çift cam ψg ve maks cam belgede yok. Hesap 1230×1480 ve Ug 0,90 için sertifikadaki Uw 0,97 ile tutuyor. */
  {s:"68m",a:"Minima",max:55,maxNot:"Sabit 60 / Kanat 55 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:1.20,p2:0.035,p3:0.032,uw:{d:1.22,t36:0.94,t44:0.87}},
  {s:"78t",a:"Casement",max:46,maxNot:"Sabit 60 / Kanat 46 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,2090; 1,3850; 1,30; 1,30",p2:0.033,p3:0.032,uw:{d:1.21}}, /* URUN-KONFIG-EU-AF (03.11.2026): Enes Uzun 03.11 tablosu — 78t = 78t Top Swing değerleri, 78a = 78a Side Hung değerleri, 78t-a Bal.Door kesit Af/Uf */
  {s:"78t Top Swing",a:"Casement",max:46,maxNot:"Sabit 60 / Kanat 46 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,2090; 1,3850; 1,30; 1,30",p2:0.033,p3:0.032,uw:{d:1.21}},
  {s:"78t Side Hung",a:"Casement",max:46,maxNot:"Sabit 60 / Kanat 46 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,2090; 1,3850; 1,30; 1,30",p2:0.033,p3:0.032,uw:{d:1.21}},
  {s:"78a Top Swing",a:"Casement",max:48,maxNot:"Sabit 60 / Kanat 48 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,3987; 1,7407; 1,3392; 1,3392",p2:0.033,p3:0.032,uw:{d:1.28}},
  {s:"78a Side Hung",a:"Casement",max:48,maxNot:"Sabit 60 / Kanat 48 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,3906; 1,7413; 1,3424; 1,3424",p2:0.033,p3:0.032,uw:{d:1.28}},
  {s:"78t-a Bal.Door",a:"Casement",max:46,maxNot:"Sabit 60 / Kanat 46 (78t; 78a 48) mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,1940; 1,9980; 1,3060; 1,3060",p2:0.033,p3:0.032,uw:{d:1.26}},
  {s:"78a",a:"Casement",max:48,maxNot:"Sabit 60 / Kanat 48 mm — teknik sunum (Melike Başaran, Enes Uzun teyidi, 20.11.2026)",uf:"1,3906; 1,7413; 1,3424; 1,3424",p2:0.033,p3:0.032,uw:{d:1.28}},
  {s:"58e Kurtağızlı",a:"Klasik",max:31,uf:null,p2:null,p3:null,uw:{}},
  {s:"68k",a:"Klasik",max:44,uf:1.40,p2:0.032,p3:0.03,uw:{d:1.27,t36:0.98,t44:0.91}},
  {s:"68p",a:"Klasik",max:31,uf:"1,1957; 2,7689; 1,2705; 1,1781; 1,1013; 1,1274; 1,1006",p2:0.032,p3:0.03,uw:{d:1.33}},
  {s:"MR",a:"Diğer",max:null,uf:null,p2:null,p3:null,uw:{}}
];
/* 58f Uf (tablodaki not): çam/Lareks 24 mm 1,62 · 36 mm 1,60 · üçlü 1,52; meşe/Okaliptüs 24 mm 1,92 · 36 mm 1,82 · üçlü 1,82 */
const UF58={cam:{c24:1.62,c36:1.60,u:1.52},mese:{c24:1.92,c36:1.82,u:1.82}};
/* Camlar: ad, kalınlık (mm), g, TL (%), Ug, yapı, ref (Uw referans anahtarı: bu camın kendisi tablo 2'deki referans ise), db {seri:Rw+Ctr} */
const CAM=[
  {c:"4 / 16 Ar-We / 4 Low-e",k:24,g:0.61,tl:79,ug:1.1,y:"Çift",ref:"d",db:{"68s":29,"58f":30}},
  {c:"6 / 16 Ar-We / 4 Low-e",k:26,g:0.60,tl:79,ug:1.1,y:"Çift",db:{"68s":32,"58f":32,"78t Top Swing":35,"78a Top Swing":35,"78t Side Hung":34,"78a Side Hung":34,"MR":28}},
  {c:"44.2 / 16 Ar-We / 4 Low-e",k:28.76,g:0.55,tl:78,ug:1.1,y:"Çift",db:{"68s":32,"58f":32,"78t Top Swing":36,"78a Top Swing":36,"78t Side Hung":36,"78a Side Hung":36}},
  {c:"44.2 Akustik / 16 Ar-We / 4 Low-e",k:28.8,g:0.55,tl:78,ug:1.1,y:"Çift",db:{"MR":31}},
  {c:"44.6 / 16 Ar-We / 4 Low-e",k:30.28,g:0.54,tl:78,ug:1.1,y:"Çift",db:{"68s":33}},
  {c:"44.6 Akustik / 16 Ar-We / 4 Low-e",k:30.28,g:0.54,tl:78,ug:1.1,y:"Çift",db:{"58f":33,"MR":32}},
  {c:"44.2 / 16 Ar-We / 6 Low-e",k:30.76,g:0.55,tl:77,ug:1.1,y:"Çift",db:{"58f":33}},
  {c:"44.2 Akustik / 16 Ar-We / 6 Low-e",k:30.76,g:0.55,tl:77,ug:1.1,y:"Çift",db:{"68s":35,"78s":35,"58f":34}},
  {c:"44.2 / 16 Ar-We / 44.2 Low-e",k:33.52,g:0.55,tl:76,ug:1.1,y:"Çift",db:{"58f":34}},
  {c:"44.2 Akustik Low-e / 12 Ar-We / 6 / 12 Ar-We / 4 Low-e",k:42.76,g:0.44,tl:68,ug:0.7,y:"Üçlü",db:{"58f":36}},
  {c:"10 / 16 Ar-We / 44.2 Low-e",k:34.76,g:0.56,tl:76,ug:1.1,y:"Çift",db:{"78t Top Swing":39,"78a Top Swing":39,"78t Side Hung":39,"78a Side Hung":39}},
  {c:"44.2 Akustik / 16 Ar-We / 44.2 Akustik Low-e",k:33.52,g:0.55,tl:76,ug:1.1,y:"Çift",db:{"78s":37,"58f":38,"MR":36}},
  {c:"66.2 Akustik / 16 Ar-We / 44.2 Akustik Low-e",k:37.52,g:0.53,tl:75,ug:1.1,y:"Çift",db:{"58f":39}},
  {c:"66.2 Akustik / 16 Ar-We / 88.2 Akustik Low-e",k:45.52,g:0.52,tl:73,ug:1.1,y:"Çift",db:{"58f":40}},
  {c:"66.4 Akustik / 16 Ar-We / 88.4 Akustik Low-e",k:47.04,g:0.52,tl:73,ug:1.1,y:"Çift",db:{"58f":41}},
  {c:"88.2 Akustik / 18 Ar-We / 88.2 Akustik Low-e",k:51.52,g:0.50,tl:71,ug:1.1,y:"Çift",db:{"58f":42}},
  {c:"66.2 Akustik / 18 Ar-We / 810.2 Akustik Low-e",k:49.52,g:0.52,tl:72,ug:1.1,y:"Çift",db:{"58f":43}},
  {c:"1010.2 Akustik / 16 Ar-We / 64.2 Akustik Low-e",k:47.52,g:0.49,tl:72,ug:1.1,y:"Çift",db:{"58f":43}},
  {c:"88.2 / 18 Ar-We / 66.3 Low-e",k:47.9,g:0.50,tl:73,ug:1.1,y:"Çift",db:{"68m":40}},
  {c:"46.2 Akustik / 16 Ar-We / 64.2 Akustik Low-e",k:37.52,g:0.54,tl:75,ug:1.1,y:"Çift",db:{"78s":39}},
  {c:"44.2 Akustik / 20 Ar-We / 66.4 Akustik Low-e",k:42.28,g:0.54,tl:75,ug:1.1,y:"Çift",db:{"78s":41}},
  {c:"44.4 Akustik / 20 Ar-We / 68.4 Akustik Low-e",k:45.04,g:0.54,tl:74,ug:1.1,y:"Çift",db:{"78s":41,"MR":42}},
  {c:"4 Low-e / 12 Ar-We / 4 / 12 Ar-We / 4 Solar Low-e",k:36,g:null,tl:null,ug:0.7,y:"Üçlü",ref:"t36",db:{}},
  {c:"4 Low-e / 16 Ar-We / 4 / 16 Ar-We / 4 Low-e",k:44,g:null,tl:null,ug:0.6,y:"Üçlü",ref:"t44",db:{}}
];
/* URUN-KONFIG-UWHESAP (19.10.2026, Melih): EN ISO 10077-1 — Uw = (Ag·Ug + Af·Uf + lg·ψg) / Aw.
   URUN-KONFIG-EBAT (19.10.2026): ebat formdaki Ürün Genişlik/Yükseklik (varsayılan 1230 × 1480 mm). Ag, Af, lg seri tablosundaki 1230×1480 değerlerinden
   Df (kasa+kanat görünen genişlik) ve Bini (cam bindirme) ile ölçeklenir: Ag ∝ (W−2Df)(H−2Df), Af ∝ W·H − (W−2Df)(H−2Df), lg ∝ 2(W+H−4(Df−Bini)); Aw = W·H.
   Uf ve ψg (çift p2, üçlü p3) SERI'den; Uf'de birden çok değer varsa alanlar eşit sayılır, ortalaması (UF-ESIT). Tek cam ψg = 0. Geometrisi olmayan seri (58f, 68p, 78t-a Top/Side, MR …) "–".
   Sfw = (Sfg·Ag + Sff·Af)/(Ag+Af), Sff = 0 (URUN-KONFIG-SF0, Melih 19.10.2026: kasadan güneş kazancı yok sayılır; önceden αf·Uf/he = 0,5·Uf/25); Tlw = Tlg·σ, σ = Ag/(Ag+Af). */
const UW_GEO={"68s":{ag:1.252,l:4.572,af:0.598,df:0.120,bi:0.014},"78s":{ag:1.228,l:4.572,af:0.593,df:0.120,bi:0.014},"90s":{ag:1.228,l:4.572,af:0.593,df:0.120,bi:0.014},
  "68f":{ag:1.234,l:4.540,af:0.616,df:0.124,bi:0.014},"68m":{ag:1.237,l:4.588,af:0.584,df:0.118,bi:0.014},
  "78t":{ag:1.6447,l:5.128,af:0.6053,df:0.108,bi:0.014,w0:1.5,h0:1.5,afs:[0.13834,0.13837,0.16431,0.16431]},"78t-a Bal.Door":{ag:1.609,l:5.076,af:0.6415,df:0.108,bi:0.014,w0:1.5,h0:1.5,afs:[0.1415,0.1818,0.15905,0.15905]}, /* URUN-KONFIG-EU-BD (03.11.2026): Enes Uzun — 78t-a Bal.Door hesap ölçüsü 1500×1500 */"78a":{ag:1.3593,l:4.73,af:0.5607,df:0.108,bi:0.014,w0:1.2,h0:1.6,afs:[0.11981,0.11981,0.16053,0.16053]},"68k":{ag:1.282,l:4.668,af:0.539,df:0.108,bi:0.014},
  /* URUN-KONFIG-EU-TERMAL (27.10.2026): Enes Uzun tablosu (UW ve dB, 27.10.2026). w0×h0 = hesap ölçüsü (m), afs = kesit Af'leri (uf sırasıyla). 68p Df efektif (Ag'den). */
  "58f":{ag:1.2816,l:4.556,af:0.5386,df:0.108,bi:0.014,afs:[0.1328,0.273,0.1328]},
  "68p":{ag:1.213,l:6.4918,af:0.6111,df:0.1233,bi:0.014,afs:[0.113,0.0891,0.186,0.0566,0.0549,0.0566,0.0549]},
  "90f":{ag:1.2187,l:4.556,af:0.6017,df:0.122,bi:0.014,afs:[0.15006,0.15079,0.15006,0.15079]}, /* URUN-KONFIG-90F: kesit sırası üst, sol, alt, sağ */
  "68f Bal.Door":{ag:1.605,l:5.068,af:0.645,df:0.124,bi:0.014,w0:1.5,h0:1.5,afs:[0.186,0.15525,0.186,0.11774]},
  "78t Top Swing":{ag:1.6447,l:5.128,af:0.6053,df:0.108,bi:0.014,w0:1.5,h0:1.5,afs:[0.13834,0.13837,0.16431,0.16431]},
  "78t Side Hung":{ag:1.6447,l:5.128,af:0.6053,df:0.108,bi:0.014,w0:1.5,h0:1.5,afs:[0.13834,0.13837,0.16431,0.16431]},
  "78a Top Swing":{ag:1.3483,l:4.72,af:0.5717,df:0.11,bi:0.014,w0:1.2,h0:1.6,afs:[0.11937,0.11937,0.16649,0.16649]},
  "78a Side Hung":{ag:1.3593,l:4.73,af:0.5607,df:0.108,bi:0.014,w0:1.2,h0:1.6,afs:[0.11981,0.11981,0.16053,0.16053]}};
const SF_ALFA=0.4, SF_HE=25; /* URUN-KONFIG-EU-TERMAL (27.10.2026, Melih): Sff = αf·Uf/he = 0,4·Uf/25 (XP P50-777); önceden 0 */
let UK_W=1.23, UK_H=1.48;
function ufSayi(S){ if(typeof S.uf==="number") return S.uf; if(typeof S.uf==="string"){ const a=(S.uf.match(/\d+[.,]\d+/g)||[]).map(x=>+x.replace(",",".")), G0=UW_GEO[S.s];
  if(G0&&G0.afs&&G0.afs.length===a.length){ const t=G0.afs.reduce((p,q)=>p+q,0); return a.reduce((p,u,i)=>p+u*G0.afs[i],0)/t; } /* URUN-KONFIG-EU-TERMAL: kesit alanlarıyla ağırlıklı Uf */
  if(a.length) return a.reduce((p,q)=>p+q,0)/a.length; } return null; } /* URUN-KONFIG-UF-ESIT (19.10.2026, Melih): çok Uf'li seride Af·Uf = Σ Afi·Ufi, Afi şimdilik eşit → Uf = ortalama */
function geo(S){ const G=UW_GEO[S.s]; if(!G) return null; const W=UK_W, H=UK_H, d=G.df, c=G.df-G.bi;
  if(!(W>2*d+0.05&&H>2*d+0.05)) return null;
  const agF=(w,h)=>(w-2*d)*(h-2*d), lF=(w,h)=>2*(w+h-4*c), W0=G.w0||1.23, H0=G.h0||1.48; /* URUN-KONFIG-EU-TERMAL: serinin hesap ölçüsü */
  const ag=G.ag*agF(W,H)/agF(W0,H0), af=G.af*(W*H-agF(W,H))/(W0*H0-agF(W0,H0)), l=G.l*lF(W,H)/lF(W0,H0);
  return {ag,af,l,aw:W*H}; }
const psiOf=(S,C)=>C.y==="Üçlü"?S.p3:C.y==="Çift"?S.p2:C.y==="Tek"?0:null;
function uwHesap(S,C){ const G=geo(S), uf=ufSayi(S); if(!G||uf==null||C.ug==null) return null;
  const psi=psiOf(S,C); if(psi==null) return null;
  return (G.ag*C.ug+G.af*uf+G.l*psi)/G.aw; }
function uwHesapTip(S,C){ const G=geo(S), uf=ufSayi(S), psi=psiOf(S,C)||0;
  return "EN ISO 10077-1, "+Math.round(UK_W*1000)+"×"+Math.round(UK_H*1000)+" mm: ("+f(G.ag,3)+"×"+f(C.ug,2)+" + "+f(G.af,3)+"×"+f(uf,2)+" + "+f(G.l,3)+"×"+f(psi,4)+") / "+f(G.aw,4)+(typeof S.uf==="string"?" · Uf: "+S.uf+(UW_GEO[S.s]&&UW_GEO[S.s].afs?" (kesit alanlarıyla ağırlıklı)":" (eşit alan → ortalama)"):""); }
function swHesap(S,C){ const G=geo(S), uf=ufSayi(S); if(!G||uf==null||C.g==null) return null; const sf=SF_ALFA*uf/SF_HE; return (C.g*G.ag+sf*G.af)/(G.ag+G.af); }
function tlwHesap(S,C){ const G=geo(S); if(!G||C.tl==null) return null; return C.tl*G.ag/(G.ag+G.af); }
function swTip(S,C){ const G=geo(S), uf=ufSayi(S), sf=SF_ALFA*uf/SF_HE; return "Sfw = (Sfg·Ag + Sff·Af)/(Ag+Af) = ("+f(C.g,2)+"×"+f(G.ag,3)+" + "+f(sf,3)+"×"+f(G.af,3)+") / "+f(G.ag+G.af,3)+" · Sff = αf·Uf/he = 0,4×"+f(uf,2)+"/25 (XP P50-777)"; }
function tlwTip(S,C){ const G=geo(S); return "Tlw = Tlg·σ, σ = Ag/(Ag+Af) = "+f(G.ag,3)+" / "+f(G.ag+G.af,3)+" = "+f(G.ag/(G.ag+G.af),3); } /* NOTASYON-SFG-TLG (26.10.2026): Sfw/Sfg pencere/cam solar faktörü, Tlw/Tlg pencere/cam ışık geçirimi; Sff kasa */
const UGKEY={"1.1":"d","0.7":"t36","0.6":"t44"};
const num=v=>{ v=String(v==null?"":v).trim().replace(",","."); return v===""||isNaN(+v)?null:+v; };
const f=(v,d)=>v==null?"–":(+v).toFixed(d).replace(".",","); /* SERI-BICIM (12.10.2026): kalınlık 1 hane, ψg 4 hane, max cam tam sayı */
const AHSAP_AD={cam:"Çam / Lareks",mese:"Meşe / Okaliptüs"};
const sAd=r=>r.S.s+(r.ah?" "+AHSAP_AD[r.ah]:""); /* URUN-KONFIG-58F-AGAC (19.10.2026): 58f ağaç türüne göre iki seri (seçim + tablo) */ /* URUN-KONFIG-AHSAP: 58f her cam için iki ahşap satırı */
function ufHesap(S,C,ah){
  if(S.uf!=="ahsap") return S.uf;
  const t=UF58[ah||"cam"]; if(C.y==="Üçlü") return t.u; return C.k<30?t.c24:t.c36;
}
/* URUN-KONFIG-LISTE (19.10.2026, Melih): ürün değerleri camdan gelir — Uw camın Ug'sine, Ürün Rw+Ctr camın kendi Rw+Ctr'sine bağlıdır; g ve LT camınkiyle aynıdır.
   Hedef girildiğinde Cam Listesi'ndeki (cam_listesi, Cam Konfigürasyon ile aynı kaynak) tüm camlar değerlendirilir: Uw = serinin aynı Ug'li sertifika (referans) camının Uw'si (yoksa daha yüksek Ug'li olanınki, ≤),
   Ürün Rw+Ctr = o seride cam Rw+Ctr'si aynı ya da daha düşük sertifika camlarının en yüksek ürün değeri (aynısı yoksa ≥). Sertifikadaki cam satırı koyu (tr.sert). Hedef yoksa yalnız sertifika satırları. */
let LISTE=[];
const nrmAd=x=>String(x||"").split(", Ug=")[0].toLowerCase().replace(/akustik/g,"acoustic").replace(/ar we/g,"ar-we").replace(/\s+/g,"");
const nrmAd2=x=>nrmAd(x).replace(/low-e/g,"").replace(/n\(\d+\/\d+\)/g,"");
const parSil=c=>String(c||"").replace(/\([^)]*\)/g,""); /* URUN-KONFIG-PARANTEZ (22.10.2026): N(80/64) gibi parantez içi katman sayılmaz */
const yapiAd=c=>{ const n=parSil(c).split("/").length; return n===3?"Çift":n===5?"Üçlü":n===1?"Tek":"–"; };
/* URUN-KONFIG-KAL-TAHMIN (19.10.2026): kalınlık addan — '44.2' = 4+4 mm cam + 2×0,38 PVB; '1010.2' = 10+10; '810.2' = 8+10; boşluk sayısı (16 Ar-We) aynen. Seriye sığma (r.asim) kontrolü için. */
/* URUN-KONFIG-SECIMLER (22.10.2026, Melih): cam katmanları addan — çift sayılı parçalar cam ('44.2' = 4+4 mm cam, 2×0,38 PVB, lamine), tek sayılı parçalar boşluk; ilk cam dış, son cam iç. */
function camKat(C){ if(C._P!==undefined) return C._P; const P=[]; const pr=parSil(String(C.komb||C.c||"").split(", Ug=")[0]).split("/");
  for(let i=0;i<pr.length;i+=2){ const m=/^\s*(\d+)(?:\.(\d+))?/.exec(pr[i]); if(!m){ C._P=null; return null; } const a=m[1], n=m[2];
    if(n==null){ P.push({cam:+a,pvb:0,lam:false}); continue; }
    const g=a.length===2?[+a[0],+a[1]]:a.length===3?[+a[0],+a.slice(1)]:a.length===4?[+a.slice(0,2),+a.slice(2)]:null; if(!g){ C._P=null; return null; }
    P.push({cam:g[0]+g[1],kat:Math.min(g[0],g[1]),pvb:0.38*(+n),lam:true}); }
  C._P=P; return P; }
function ekSecim(){ return {alan:UK_W*UK_H, yng:$("f_yng").value, guv:$("f_guv").value, cgs:$("f_cgs").value /* URUN-KONFIG-CAM-GUV */, tmp:$("f_tmp").value, dog:$("f_dog").value}; }
/* Kurallar: cam alanı ≥ 2,6 m² → her cam katmanı ≥ 6 mm (lamine: her katman, ör. 66.2); EI30 → adında EI30 ya da EI60, EI60 → EI60; CR2/RC2 → en az bir lamine ≥ 0,76 mm PVB;
   Temper Var → adında temper, Yok → temper yok; Kapı ya da Bal.Door serisi → iç ve dış cam lamine. RC2N cam kısıtı yok; CR3/RC3 sertifika yok (liste boş, uyarı). */
function ekUygun(r,ek){ const C=r.C, ad=String(C.komb||C.c||""), P=camKat(C);
  { const G=geo(r.S), ca=G?G.ag:ek.alan; if(ca>=2.6-1e-9&&!(P&&P.length&&P.every(p=>(p.lam?p.kat:p.cam)>=6))) return false; } /* URUN-KONFIG-KATMAN6 (10.11.2026, Melih): lamine camda her katman ≥ 6 mm (44.2 olmaz, 66.2 olur) */ /* URUN-KONFIG-CAM-ALAN (10.11.2026, Melih): cam alanı (Ag, seri geometrisi ve girilen ebattan; geometri yoksa ürün alanı) ≥ 2,6 m² → her cam ≥ 6 mm */
  if(ek.yng==="e30"&&!/\b(E|EW|EI)\s*(30|45|60|90|120)\b/i.test(ad)) return false; /* URUN-KONFIG-E30 (27.10.2026): E30/EW30 -> adında E/EW/EI 30 ve üstü */
  if(ek.yng==="30"&&!/EI\s*(30|60)/i.test(ad)) return false;
  if(ek.yng==="60"&&!/EI\s*60/i.test(ad)) return false;
  if(ek.guv==="rc2"&&!(P&&P.some(p=>p.lam&&p.pvb>=1.52-1e-9))) return false; /* URUN-KONFIG-PSINIF (05.11.2026, Orhan Bulut): P4A = 1,52 mm (44.4) */ /* URUN-KONFIG-RC2-P4A (22.10.2026, Melih): CR2/RC2 → P4A, lamine ≥ 2,28 mm; RC2N kısıtsız */
  /* URUN-KONFIG-CAM-GUV (22.10.2026, Melih): EN 356 cam güvenlik sınıfı — P2A lamine ≥ 0,76 mm, P4A ≥ 2,28 mm, P5A ≥ 3,04 mm, P6B ≥ 3,04 mm ve o lamine camın her katı ≥ 6 mm */
  if(ek.cgs==="p2a2"){ if(!(P&&P.length>1&&[P[0],P[P.length-1]].every(p=>p.lam&&p.pvb>=0.76-1e-9))) return false; } /* URUN-KONFIG-P2A-IKI (02.12.2026, Melih): P2A iç ve dış → ilk ve son cam ikisi de lamine ≥ 0,76 mm PVB */
  else if(ek.cgs){ const t={p2a:0.76,p4a:1.52,p5a:2.28,p6b:3.04}[ek.cgs]; /* URUN-KONFIG-PSINIF: P2A 44.2 (0,76) · P4A 44.4 (1,52) · P5A 44.6 (2,28) · P6B x.8 (3,04) */
    if(!(P&&P.some(p=>p.lam&&p.pvb>=t-1e-9&&(ek.cgs!=="p6b"||p.kat>=6)))) return false; }
  if(ek.tmp==="1"&&!/temper/i.test(ad)) return false;
  if(ek.tmp==="0"&&/temper/i.test(ad)) return false;
  if((ek.dog==="kapi"||/Bal\.Door/i.test(r.S.s))&&!(P&&P.length&&P[0].lam&&P[P.length-1].lam)) return false;
  return true; }
function kalTahmin(ad){ let t=0; const P=parSil(String(ad||"").split(", Ug=")[0]).split("/"); /* URUN-KONFIG-PARANTEZ */ if(P.length<1) return null;
  for(const p of P){ const m=/^\s*(\d+)(?:\.(\d+))?/.exec(p); if(!m) return null; const a=m[1], n=m[2];
    if(n==null){ t+=+a; continue; }
    const g=a.length===2?[+a[0],+a[1]]:a.length===3?[+a[0],+a.slice(1)]:a.length===4?[+a.slice(0,2),+a.slice(2)]:null; if(!g) return null;
    t+=g[0]+g[1]+0.38*(+n); }
  return t>0?Math.round(t*100)/100:null; }
async function listeKur(){
  let L=window._LST||null;
  if(!L){ try{ const q=await camLstHepsi(ARB_ACTIVE,"sira,kombinasyon,ug,tl,rw,ctr,rw_ctr,sf,kalinlik,satis_eur"); if(!q.error&&q.data&&q.data.length) L=q.data; }catch(e){} }
  if(!L) return;
  const nn=v=>v==null||v===""||isNaN(+v)?null:+v;
  const G=L.map(r=>{ const ug=nn(r.ug), rwc=nn(r.rw_ctr)!=null?nn(r.rw_ctr):(nn(r.rw)!=null&&nn(r.ctr)!=null?nn(r.rw)+nn(r.ctr):null);
    const yz=v=>v!=null&&v>1?v/100:v; /* URUN-KONFIG-YUZDE (19.10.2026): listede yüzde yazılmış g/LT (ör. 42,7) kesire çevrilir; aksi hâlde fiyat modeli 0 € verir */
    const tl=yz(nn(r.tl)), k0=nn(r.kalinlik), k=k0>0?k0:kalTahmin(r.kombinasyon), /* URUN-KONFIG-KAL-TAHMIN: listede kalınlık yoksa addan */ ad=String(r.kombinasyon||"").split(", Ug=")[0].trim();
    return {c:ad,komb:r.kombinasyon,k:k>0?k:null,g:yz(nn(r.sf)),tl:tl==null?null:Math.round(tl*1000)/10,ug,y:yapiAd(ad),rwc,db:{},liste:true}; })
    .filter(x=>x.c&&(x.ug!=null||x.rwc!=null));
  const m1=new Map(), m2=new Map();
  G.forEach(x=>{ const a=nrmAd(x.c), b=nrmAd2(x.c); if(!m1.has(a)) m1.set(a,[]); m1.get(a).push(x); if(x.rwc!=null){ if(!m2.has(b)) m2.set(b,[]); m2.get(b).push(x); } });
  const ikiz=new Set();
  CAM.forEach(C=>{ const e=(m1.get(nrmAd(C.c))||[]); const t=e.find(x=>x.ug===C.ug)||e[0];
    if(t){ ikiz.add(t); if(t.rwc!=null) C.rwc=t.rwc; }
    if(C.rwc==null){ const e2=m2.get(nrmAd2(C.c))||[]; if(e2.length) C.rwc=e2[0].rwc; } });
  /* URUN-KONFIG-SADE: mükerrer cam engeli — aynı ad (boşluk/Akustik/Ar We farkı yok sayılır) + aynı Ug tek satır; sertifika camı önce, listede ilk sıradaki kalır */
  const gor=new Set(CAM.map(C=>nrmAd(C.c)+"|"+C.ug));
  /* URUN-KONFIG-HESAP (20.11.2026, Melih "a"): hesaplayıcı kombinasyonları (cam_konfig, kaynak ≠ Cam Listesi, tek cam hariç) da değerlendirilir; Cam Fiyat modelden (marka/terim nötr, CAM-TERIM-ONAY) */
  let H=window._HSP||null;
  if(!H){ H=[]; try{ for(let f0=0;;f0+=1000){ const q=await ARB_ACTIVE.from("cam_konfig").select("kaynak,kombinasyon,yapi,ug,lt,g,rw,ctr,kalinlik").neq("kaynak","Cam Listesi").neq("yapi","Tek").eq("aktif",true).order("id").range(f0,f0+999); if(q.error||!q.data) break; H=H.concat(q.data); if(q.data.length<1000) break; } }catch(e){} window._HSP=H; }
  const GH=H.map(r=>{ const ug=nn(r.ug), lt=nn(r.lt), rwc=nn(r.rw)!=null&&nn(r.ctr)!=null?nn(r.rw)+nn(r.ctr):null, k=nn(r.kalinlik);
    return {c:String(r.kombinasyon||"").trim(),komb:r.kombinasyon,k:k>0?k:null,g:nn(r.g),tl:lt==null?null:Math.round(lt*1000)/10,ug,y:r.yapi||yapiAd(r.kombinasyon),rwc,db:{},liste:true,hsp:r.kaynak}; })
    .filter(x=>x.c&&(x.ug!=null||x.rwc!=null));
  LISTE=G.concat(GH).filter(x=>{ const k=nrmAd(x.c)+"|"+x.ug; if(gor.has(k)) return false; gor.add(k); return true; }).concat(CAM);
}
const sertMi=(S,C)=>!C.liste&&(C.db[S.s]!=null||(C.ref&&S.uw[C.ref]!=null));
/* URUN-KONFIG-SERI-MIRAS (01.12.2026, Melih): 68s, 78s, 90s detayları çok yakın seriler — küçük serinin sertifika değeri (ör. akustik Ürün Rw+Ctr) büyük seri için de geçerli sayılır.
   Büyük serinin kendi değeri varsa o; yoksa küçük serilerin en yükseği (78s ← 68s; 90s ← 78s, 68s). r.dbS = değerin geldiği seri. */
const SERI_MIRAS={"78s":["68s"],"90s":["78s","68s"]};
function dbOf(S,C){ if(!C.db) return null; if(C.db[S.s]!=null) return {v:C.db[S.s],s:null};
  let b=null; (SERI_MIRAS[S.s]||[]).forEach(k=>{ const v=C.db[k]; if(v!=null&&(b==null||v>b.v)) b={v,s:k}; }); return b; }
function satirlar(genis){
  const R=[], REF=[[1.1,"d"],[0.7,"t36"],[0.6,"t44"]];
  SERI.forEach(S=>{
    const CS=CAM.filter(C=>dbOf(S,C)!=null&&C.rwc!=null); /* URUN-KONFIG-SERI-MIRAS */
    const U=genis&&LISTE.length?LISTE:CAM;
    U.forEach(C=>{
      const sert=sertMi(S,C); if(!genis&&!sert) return;
      /* Uw: aynı Ug'li sertifika camı; yoksa Ug'si daha yüksek en yakın sertifika camı -> üst sınır (≤) */
      let uwRef=null, uwUst=false;
      if(C.ug!=null){ const rf=REF.filter(x=>S.uw[x[1]]!=null&&x[0]>=C.ug-1e-9).sort((x,y)=>x[0]-y[0])[0]; if(rf){ uwRef=S.uw[rf[1]]; uwUst=rf[0]>C.ug+1e-9; } }
      /* Ürün Rw+Ctr: aynı cam Rw+Ctr'li sertifika camı; yoksa cam Rw+Ctr'si daha düşük sertifika camlarının en yükseği -> alt sınır (≥) */
      const d0=dbOf(S,C); let db=d0?d0.v:null, dbK=null, dbAlt=false, dbS=d0?d0.s:null; /* URUN-KONFIG-SERI-MIRAS */
      if(db==null&&C.rwc!=null){ CS.forEach(K=>{ const kv=dbOf(S,K); if(K.rwc<=C.rwc&&(db==null||kv.v>db||(kv.v===db&&K.rwc===C.rwc))){ db=kv.v; dbK=K; dbS=kv.s; } }); dbAlt=!!dbK&&dbK.rwc<C.rwc; }
      if(db==null&&uwRef==null&&uwHesap(S,C)==null) return; /* URUN-KONFIG-UWH-SUZ (19.10.2026): Hesaplanan Uw'si olan seride sertifika değeri olmayan camlar da listelenir */
      (S.uf==="ahsap"?["cam","mese"]:[null]).forEach(ah=>R.push( /* URUN-KONFIG-58F-AGAC: 58f Çam/Lareks ve Meşe/Okaliptüs ayrı satır */{S,C,ah,sert,dbK,dbAlt,dbS,uwUst,db:db==null?null:db,uw:uwRef,est:!C.ref&&uwRef!=null,asim:S.max!=null&&C.k!=null&&C.k>S.max,uf:ufHesap(S,C,ah),psi:C.y==="Üçlü"?S.p3:S.p2}));
    });
  });
  /* URUN-KONFIG-SADE: aynı seri + aynı cam (ad, Ug, LT, g, cam Rw+Ctr, kalınlık) bir kez; sertifika satırı öncelikli */
  const T=new Map(); R.forEach(r=>{ const C=r.C, k=[r.S.s,r.ah||"",nrmAd(C.c),C.ug,C.tl,C.g,C.rwc,C.k].join("|"), o=T.get(k); if(!o||(r.sert&&!o.sert)) T.set(k,r); });
  return [...T.values()];
}
/* SERI-CAM-FIYAT (12.10.2026): cam fiyatı = Cam Fiyatlandırma (../cam/) modeli (cam-konfig ile aynı yol; model o sayfadan çalışma anında okunur).
   Bağlam: düz, 10 adet / 10 m². Tablodaki "FE" Low-e, "acs." akustik; tüm camlar Argon + Warm Edge. TL/g tablodan; camın kendi Rw+Ctr'si cam listesinden (perf kuralı) — tablodaki dB pencere değeridir, fiyata girmez. */
let CAMM=null;
async function modelYukle(){
  try{
    const t=await (await fetch("../cam/index.html",{cache:"no-store"})).text();
    const ln=a=>{ const i=t.indexOf(a); if(i<0) throw new Error(a); const j=t.indexOf("\n",i); return t.slice(i,j<0?t.length:j); };
    const seg=(a,b)=>{ const i=t.indexOf(a); if(i<0) throw new Error(a); const j=t.indexOf(b,i); if(j<0) throw new Error(b); return t.slice(i,j+b.length); };
    const code=[t.slice(t.indexOf("const DB="),t.indexOf("const CAMF=(function(){")) /* CAM-MODEL-DB-BLOK (26.11.2026): DB.fiyat artık çok satırlı */,seg("const CAMF=(function(){","return{feats,catRow,coat,low};})();").replace("return{feats,catRow,coat,low};","return{feats,catRow,coat,low,normKomb};") /* URUN-KONFIG-TANIM */,ln("const LISTE_SNAP="),ln("const GADJ_NF="),ln("const KAT="),ln("const SEC_COAT=")].join("\n");
    CAMM=new Function(code+"\nreturn {DB,CAMF,LISTE_SNAP,GADJ_NF,KAT,SEC_COAT,SEC_K};")();
    let liste=CAMM.LISTE_SNAP;
    try{ const q=await camLstHepsi(ARB_ACTIVE,"sira,kombinasyon,ug,tl,rw,ctr,rw_ctr,sf,kalinlik,satis_eur"); if(!q.error&&q.data&&q.data.length) liste=q.data; }catch(e){}
    window._LST=liste; /* URUN-KONFIG-LISTE */
    CAMM.CAT=liste.map(CAMM.CAMF.catRow).filter(x=>x);
  }catch(e){ CAMM=null; console.warn("Cam fiyat modeli okunamadı",e); }
}
/* URUN-KONFIG-TANIM (01.12.2026, Melih): Konfigürasyon sütunu modeldeki cam tanımını gösterir (marka/terim nötr, CAM-TERIM-NORM); özgün ad hover'da */
function camTanim(k,sec){
  let s=String(k||"");
  try{ s=s.replace(/planitherm\s*(?:one|1[.,]0)(?:\s*(?:ii|t|fg))*/gi,"PLTONE").replace(/planitherm(?!\s*4\s?s)(?:\s*(?:xn|ultra\s?n|neo|lux|total\+?))?(?:\s*(?:ii|t|fg))*/gi,"PLTXN"); s=CAMM.CAMF.normKomb(s); }catch(e){ return String(k||""); }
  s=s.split("/").map(p=>{ let t=p.replace(/\(\s*\d{2}_\d{2}\s*\)/g," ").replace(/(Low-e|Reflektif Solar|PLTONE|PLTXN)((?:\s+(?:\d{2,3}(?:_\d{2})?[ST]?|II|NG|One|T|Amber|Bright Green|Neutral|Silver|Bronze|Royal Blue|Light Blue))+)(?=\s*[#&]|\s*$)/g,"$1").replace(/(Low-e)\s*&\s*Low-e/g,"$1");
    if(!/Low-e|Solar|PLT/.test(t)) t=t.replace(/\s*#\d(?:\s*\+\s*#\d)*/g,"");
    return t.replace(/(Low-e|Solar|PLTONE|PLTXN)(#\d)/g,"$1 $2").replace(/\s{2,}/g," ").trim(); }).join(" / ");
  if(sec===1) s=s.replace(/Solar Low-e/,"Seçici Solar Low-e");
  return s.replace(/PLTONE/g,"Planitherm One").replace(/PLTXN/g,"Planitherm XN");
}
function camTanimC(C){ if(!C.hsp||!CAMM) return C.c; if(C._t) return C._t; let sec=null; try{ const q=CAMM.CAMF.catRow({kombinasyon:C.komb||C.c,ug:C.ug,tl:C.tl==null?null:C.tl/100,sf:C.g}); sec=q&&q.secici; }catch(e){} return (C._t=camTanim(C.komb||C.c,sec)); }
function medianM(a){a=a.slice().sort((x,y)=>x-y);const n=a.length;return n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):null;}
function distM(q,C,t){const m=k=>C[k]!==q[k]?1:0,d=C.c[0]!==q.c[0]?1:0,i=C.c[C.c.length-1]!==q.c[q.c.length-1]?1:0;
  if(t==='ug')return 100*m('lowe')+100*m('tr')+3*m('ar')+Math.abs(C.cav-q.cav)/4+0.5*m('coat')+0.3*m('solar')+0.05*Math.abs(C.tg-q.tg)/4+0.2*m('fp');
  if(t==='tl'||t==='sf')return 100*m('lowe')+50*m('solar')+50*m('cool')+50*m('plan')+50*m('en')+5*m('coat')+3*m('sat')+1.5*m('xc')+1*m('tr')+Math.abs(C.tg-q.tg)/8+0.3*m('ac')+0.3*m('fp');
  return 100*m('tr')+3*m('ac')+1.5*d+1.5*i+Math.abs(C.tg-q.tg)/2+0.7*Math.abs(C.nlam-q.nlam)+Math.abs(C.cav-q.cav)/6+2*m('fp')+0.1*m('lowe');}
function perfM(q,t){let mn=1e9;const ds=[];for(const C of CAMM.CAT){if(C[t]==null)continue;const d=distM(q,C,t);ds.push([d,C[t]]);if(d<mn)mn=d;}return medianM(ds.filter(x=>x[0]<=mn+0.25).map(x=>x[1]));}
function camFiyat(C){
  if(!CAMM) return null; if(C._fy!==undefined) return C._fy;
  if(C._baz){ const b=camFiyat(C._baz); if(b==null&&!CAMM) return null; C._fy=b==null?null:b+C._ek; return C._fy; } /* URUN-KONFIG-VARYANT */ const rwctr=null;
  const komb=C.komb||C.c+", Ug=" /* SERI-AD: ad zaten Low-e/Akustik/Ar-We */+String(C.ug).replace(".",",");
  let q=null; try{ q=CAMM.CAMF.catRow({kombinasyon:komb,ug:C.ug,tl:C.tl==null?null:C.tl/100,sf:C.g}); }catch(e){}
  if(!q){ C._fy=null; return null; }
  const v={tl:C.tl!=null?C.tl/100:perfM(q,"tl"),sf:C.g!=null?C.g:perfM(q,"sf"),rw:rwctr!=null?rwctr:perfM(q,"rw")};
  const cl=x=>x?1:0, tp=cl(q.tp), we=q.we, M=CAMM.DB.coef, adet=10, m2=10;
  /* CAM-YANGIN-KALINLIK (05.11.2026): ../cam/ price() ile aynı — yangın tabakası 24 mm'den inceyse kalınlık etkisi yarıya */
  const _fm=q.fp?Math.max(0,...q.c.map(c=>String(c).replace(',','.')).filter(c=>!/^\d\d\.\d$/.test(c)).map(Number).filter(m=>m>=12)):0,_tg=q.fp&&_fm>0&&_fm<24?q.tg+(24-_fm)/2:q.tg;
  const X={tg:_tg,tg2:Math.pow(Math.min(q.tg,22)-14,2)/100,nlam:q.nlam,pvb4:q.pvb4,triple:q.tr,cav:q.cu,cav_dar:cl(q.cu<=12),cav_genis:cl(q.cu>=20),lowe:q.lowe,solar:q.solar,
    satin:q.sat,temper:tp,acoustic:q.ac,extraclear:q.xc,fireproof:q.fp,argon:q.ar,we,karolaj:0,egrisel:0,l_ortm2:Math.log(Math.min(Math.max(m2/adet,0.05),4)),
    tl:v.tl,rwctr:v.rw,sf:v.sf,l_m2:Math.log(Math.min(Math.max(m2,0.2),300)),kucuk_m2:0,kucuk_adet:0};
  /* CAM-KURAL (17.11.2026): fiyat ../cam/ DB.fiyat (EU kuralları + simetri + kardeş havuzu) */ const qr=Object.assign({},q,{c:q.c.slice().reverse()}),_d=t=>{const a=perfM(qr,t),b=perfM(q,t);return a==null||b==null?0:a-b;},vr=qr.c.join("/")!==q.c.join("/")?{tl:v.tl==null?null:v.tl+_d("tl"),sf:v.sf==null?null:v.sf+_d("sf"),rw:v.rw==null?null:v.rw+_d("rw")}:null;
  C._fy=CAMM.DB.fiyat(Object.assign({},q,{tp}),v,{frm:"duz",ort:m2/adet,m2,adet},vr,q.solar?(()=>{const qL=Object.assign({},q,{solar:0,coat:"",lowe:q.rf?q.lowe:1}); /* CAM-TERIM-ONAY */return {tl:perfM(qL,"tl"),sf:perfM(qL,"sf")};})():null).unit*CAMM.KAT; /* CAM-SOLAR-KURAL */ return C._fy;
}
let SORT={k:"fiyat",d:1}; /* URUN-KONFIG-FIYAT-SIRA: sıralama sabit, cam fiyatı artan */
const KOL=[
  {k:"seri",t:"Seri",l:1},{k:"cam",t:"Konfigürasyon (dıştan içe)",l:1},{k:"fiyat",t:"Cam Fiyat<br>€/m²"},{k:"yapi",t:"Yapı",l:1},
  {k:"kal",t:"Kalınlık<br>mm"},{k:"ug",t:"Ug<br>W/m²K"},{k:"uw",t:"Uw<br>W/m²K"},{k:"uwh",t:"Hesaplanan Uw<br>W/m²K"},{k:"tl",t:"Tlg<br>%"},{k:"tlw",t:"Tlw<br>%"},{k:"g",t:"Sfg<br>%"},{k:"sw",t:"Sfw<br>%"}, /* URUN-KONFIG-SG-TLG */{k:"rwc",t:"Cam Rw+Ctr<br>dB"},{k:"db",t:"Ürün Rw+Ctr<br>dB"} /* URUN-KONFIG-RW-SIRA (19.10.2026): Cam Rw+Ctr önce */ /* URUN-KONFIG-SADE (19.10.2026): Ahşap, Uf, ψg, Maks Cam sütunları kaldırıldı; Cam Rw+Ctr eklendi */
];
const deger=(r,k)=>({seri:SERI.indexOf(r.S),ah:r.ah?AHSAP_AD[r.ah]:null,aile:r.S.a,cam:r.C.c,yapi:r.C.y,kal:r.C.k,ug:r.C.ug,uw:r.uw,uwh:uwHesap(r.S,r.C),db:r.db,rwc:r.C.rwc,g:r.C.g,tl:r.C.tl,uf:typeof r.uf==="number"?r.uf:null,psi:r.psi,max:r.S.max,fiyat:camFiyat(r.C)})[k];
/* URUN-KONFIG-VARYANT (10.11.2026, Melih): Satine/Emaye seçilince Cam Listesi'ndeki her satine/emaye olmayan camın "(Satine)" / "(Opak)" varyantı üretilir.
   Varyantta Tlg/Sfg (dolayısıyla Tlw/Sfw) boş; Ug, kalınlık, Rw+Ctr, Uw ana camınki. Fiyat = ana cam fiyatı + VARY_EK (Cam Fiyat €/m², satış = alış farkı × KAT 2,5).
   VARY_EK kaynağı (10.11.2026): pencad_cam + cam_listesi alış fiyatları ve teklif grupları (Cam Fiyatlandırma DB.groups) — satine/satinesiz 84 çift, medyan alış farkı +9 €/m²; emaye/emalit/emayesiz 8 çift, medyan +30 €/m². */
const VARY_EK={sat:22.5,em:50}/* CAM-OPAK-SERI (01.12.2026, Melih): opak = model opak bileşeni 20 € alış × 2,5 */, VARY_AD={sat:"Satine",em:"Opak"};
function varyant(C,t){ C._vr=C._vr||{}; if(!C._vr[t]) C._vr[t]=Object.assign({},C,{c:C.c+" ("+VARY_AD[t]+")",komb:null,tl:null,g:null,_baz:C,_vt:t,_ek:VARY_EK[t],_fy:undefined,_vr:undefined,liste:true}); return C._vr[t]; }
function varyantEkle(R,t,ayir){ if(!t) return R; return R.concat(R.filter(r=>!ayir(r.C)).map(r=>Object.assign({},r,{C:varyant(r.C,t),sert:false}))); }
function ciz(){
  { const w=num($("f_gen").value), y=num($("f_yuk").value); UK_W=w>0?w/1000:1.23; UK_H=y>0?y/1000:1.48; } /* URUN-KONFIG-EBAT */
  const h={uw:num($("h_uw").value),ug:num($("h_ug").value) /* URUN-KONFIG-UG */,db:num($("h_db").value),g:num($("h_g").value),tl:num($("h_tl").value)};
  if(h.g!=null&&h.g>1) h.g=h.g/100;
  const seri=$("f_seri").value, satF=$("f_sat").value; const satMi=C=>/satin|kumlu|buzlu|frost/i.test(String(C.komb||C.c||"")), emMi=C=>/emay|emal|enamel|opak|opaque|spandrel/i.test(String(C.komb||C.c||"")); /* URUN-KONFIG-EMAYE (10.11.2026, Melih): Yok (varsayılan) → satine ve emaye hariç; Satine → yalnız satine; Emaye → yalnız emaye */ /* URUN-KONFIG-SATINE */ /* URUN-KONFIG-AHSAP: Yapı/Ahşap/Tahmini Uw seçimleri kaldırıldı; tahmini Uw her zaman kullanılır */
  const genis=true; /* URUN-KONFIG-HEP-LISTE (19.10.2026, Melih): hedef boşken de Cam Listesi'ndeki tüm camlar (sertifika dışındakiler gri) */ /* URUN-KONFIG-LISTE */
  let R=varyantEkle(satirlar(genis),satF,C=>satMi(C)||emMi(C)).filter( /* URUN-KONFIG-VARYANT */r=>!r.asim /* URUN-KONFIG-SADE: kalınlığı seriye sığmayan gösterilmez */&&AILE_SEC.has(r.S.a)&&(!seri||sAd(r)===seri)&&(satF==="sat"?satMi(r.C):satF==="em"?emMi(r.C):(!satMi(r.C)&&!emMi(r.C))));
  const ek=ekSecim(); /* URUN-KONFIG-SECIMLER */
  soCizK(); { const soEl=soEle(ek); window._SO_EL=[...new Set(R.filter(r=>soEl.has(r.S.s)).map(r=>r.S.s))]; R=R.filter(r=>!soEl.has(r.S.s)); } /* SERT-OZET: sertifikası olmayan seri elenir */
  if(ek.guv==="rc3"&&!SO_OK){ $("ozet").innerHTML='<div class="uyari">CR 3 / RC3 güvenlik sınıfı için sertifikamız yok.</div>'; $("res").innerHTML=""; window._SR=[]; return; }
  R=R.filter(r=>ekUygun(r,ek));
  if(satF){ h.tl=null; h.g=null; } /* URUN-KONFIG-SAT-UW (27.11.2026, Melih): Satine/Emaye modunda yalnız Tlg/Sfg boş; Uw ve Ug hedefleri uygulanır */ ["h_g","h_tl"].forEach(id=>{ const e=$(id); if(satF) e.value=""; e.disabled=!!satF; e.title=satF?"Satine/Emaye seçiliyken boş ve kilitli":""; }); /* URUN-KONFIG-VARYANT: Sfg/Tlg boş + kilitli */ /* URUN-KONFIG-SECIMLER: Satin Var → Uw, Ug, Tlg dikkate alınmaz */
  R.forEach(r=>{ const uwh=uwHesap(r.S,r.C), uw=uwh!=null?uwh:r.uw; const e={}; /* URUN-KONFIG-UWH-SUZ: Uw hedefi Hesaplanan Uw'ye göre (yoksa sertifika Uw'si) */
    if(h.uw!=null) e.uw=uw==null?1:Math.max(0,(uw-h.uw)/h.uw);
    if(h.ug!=null) e.ug=r.C.ug==null?1:Math.max(0,(r.C.ug-h.ug)/h.ug); /* URUN-KONFIG-UG (10.11.2026, Melih): cam Ug ≤ hedef */
    if(h.db!=null) e.db=r.db==null?1:Math.max(0,(h.db-r.db)/h.db);
    if(h.g!=null) e.g=r.C.g==null?1:Math.max(0,(r.C.g-h.g)/h.g);
    if(h.tl!=null) e.tl=r.C.tl==null?1:Math.max(0,(h.tl-r.C.tl)/h.tl);
    r.eks=e; r.skor=Object.values(e).reduce((a,b)=>a+b,0); r.ok=r.skor===0; r.uwG=r.uw; });
  let ok=R.filter(r=>r.ok), yakin=false;
  if(!ok.length&&R.length){ yakin=true; ok=R.slice().sort((a,b)=>a.skor-b.skor).slice(0,10); }
  const s=SORT;
  /* URUN-KONFIG-FIYAT-SIRA (19.10.2026, Melih): her zaman cam fiyatına göre artan (en yakın sonuçlarda da); fiyatı olmayan sona; eşitlikte sertifika camı, sonra seri sırası */
  const fy=r=>{ const v=camFiyat(r.C); return v==null?Infinity:v; };
  ok.sort((a,b)=>(fy(a)-fy(b)||0) || ((b.sert?1:0)-(a.sert?1:0)) || (SERI.indexOf(a.S)-SERI.indexOf(b.S)) || ((a.C.k||0)-(b.C.k||0)));
  const seriSay=new Set(ok.map(r=>sAd(r))).size;
  $("ozet").innerHTML=yakin?'<div class="uyari">Hedefleri tam karşılayan konfigürasyon yok — en yakın '+ok.length+' konfigürasyon gösteriliyor; karşılanmayan değerler kırmızı.</div>'
    :''; /* URUN-KONFIG-OZET-SADE (16.11.2026, Melih): sayı/seri/ilk 400 notu kaldırıldı, yalnız koyu yazı açıklaması */
  $("ozet").innerHTML+='<span class="sertlej" style="margin-left:0">Sertifikada geçen cam konfigürasyonları koyu renkte yazılmıştır.</span>';
  if(window._SO_EL&&_SO_EL.length) $("ozet").innerHTML+='<div class="uyari" style="margin-top:6px">Seçilen '+[ek.yng?"yangın dayanımı":"",ek.guv?"güvenlik sınıfı":""].filter(Boolean).join(" ve ")+' için geçerli sertifikası olmadığından elenen seriler: '+esc(_SO_EL.join(", "))+'</div>'; /* SERT-OZET */
  if(!ok.length){ $("res").innerHTML='<div class="bos">Seçilen süzgeçlere uyan veri yok.</div>'; return; }
  const TAVAN=400, topN=ok.length; if(ok.length>TAVAN){ ok=ok.slice(0,TAVAN); }
  const th=KOL.map(c=>'<th data-k="'+c.k+'" class="'+(c.l?"l":"")+'">'+c.t+(c.k==="fiyat"?" ▲":"")+'</th>').join("");
  window._SR=ok; /* SERI-AKTAR */
  const tb=ok.map((r,i)=>{ const e=r.eks||{}; const bad=k=>e[k]>0?" bad":"";
    const uwTxt=r.uwG==null?"–":(r.uwUst?"≤ ":"")+f(r.uwG,2); /* URUN-KONFIG-LISTE: Uw camın Ug'sine bağlı — tahmini değil */
    const ufTxt=r.uf==null?"–":(typeof r.uf==="number"?f(r.uf,2):esc(r.uf));
    return '<tr data-i="'+i+'" class="'+(yakin?"yakin":"")+(r.sert?" sert":"")+'" title="'+(r.sert?"Sertifikadaki cam":"")+'"><td class="l seri" title="'+esc(r.S.a)+'">'+esc(sAd(r))+'</td>'
      +'<td class="l cam"'+(r.C.hsp?' title="Modeldeki cam tanımı (marka/terim nötr). Hesaplayıcı: '+esc(r.C.hsp)+' · özgün ad: '+esc(r.C.c)+'"':'')+'>'+esc(camTanimC(r.C))+'</td><td class="fy" title="'+(r.C._baz?esc(VARY_AD[r.C._vt]+" varyantı: ana cam fiyatı + "+f(r.C._ek,2)+" €/m²"):"Cam Fiyatlandırma modeli: düz, 10 adet / 10 m²")+'">'+(camFiyat(r.C)==null?(CAMM?"–":"…"):f(camFiyat(r.C),2))+'</td><td class="l">'+r.C.y+'</td>'
      +'<td class="'+(r.asim?"kal-asim":"")+'" title="'+(r.asim?"Serinin max cam kalınlığını aşıyor":"")+'">'+f(r.C.k,1)+(r.asim?" ⚠":"")+'</td>'
      +'<td class="'+bad("ug")+'">'+f(r.C.ug,2)+'</td><td class="'+(r.est?"est":"")+(uwHesap(r.S,r.C)==null?bad("uw"):"")+'" title="'+(r.est?"Serinin "+(r.uwUst?"daha yüksek Ug'li":"aynı Ug'li")+" sertifika camının Uw'si"+(r.uwUst?" (üst sınır)":"")+"":"")+'">'+uwTxt+'</td>'+(function(){ const v=uwHesap(r.S,r.C); return '<td class="'+(v!=null&&h.uw!=null&&v>h.uw?"bad":"")+'" title="'+(v==null?"Bu seri için geometri/Uf yok":esc(uwHesapTip(r.S,r.C)))+'">'+(v==null?"–":f(v,2))+'</td>'; })()
      +'<td class="'+bad("tl")+'">'+(r.C.tl==null?"–":r.C.tl)+'</td>'+(function(){ const v=tlwHesap(r.S,r.C); return '<td title="'+(v==null?"":esc(tlwTip(r.S,r.C)))+'">'+(v==null?"–":f(v,0))+'</td>'; })()+'<td class="'+bad("g")+'">'+(r.C.g==null?"–":f(r.C.g*100,0))+'</td>'+(function(){ const v=swHesap(r.S,r.C); return '<td title="'+(v==null?"":esc(swTip(r.S,r.C)))+'">'+(v==null?"–":f(v*100,0))+'</td>'; })()+'<td>'+(r.C.rwc==null?"–":r.C.rwc)+'</td><td class="'+bad("db")+'" title="'+esc([r.dbK?"Sertifika camı: "+r.dbK.c+" · cam Rw+Ctr "+r.dbK.rwc+" dB (bu cam "+r.C.rwc+" dB)"+(r.dbAlt?" — alt sınır":""):"",r.dbS?r.dbS+" sertifikasından (68s-78s-90s yakın detay: küçük serinin değeri büyük seride geçerli)":""].filter(Boolean).join(" · "))+'">'+(r.db==null?"–":(r.dbAlt?"≥ ":"")+r.db)+'</td>'
      +'</tr>'; }).join("");
  $("res").innerHTML='<table><thead><tr>'+th+'</tr></thead><tbody>'+tb+'</tbody></table>';
  $("res").querySelectorAll("th[data-k]").forEach(t=>t.style.cursor="default"); /* URUN-KONFIG-FIYAT-SIRA: başlığa tıklayarak sıralama kapalı */
}
function seriTablo(){
  const u58=a=>{ const t=UF58[a]; return AHSAP_AD[a]+": "+f(t.c24,2)+" / "+f(t.c36,2)+" / "+f(t.u,2); };
  const rows=SERI.map(S=>{ const uf=S.uf==="ahsap"?u58("cam")+"<br>"+u58("mese")+" <span style='color:#8a97a4'>(24 / 36 mm / üçlü)</span>":(S.uf==null?"–":(typeof S.uf==="number"?f(S.uf,2):esc(S.uf)));
    const dbs=CAM.map(C=>C.db[S.s]).filter(v=>v!=null);
    return '<tr><td class="l seri">'+esc(S.s)+'</td><td class="l"><span class="etk '+esc(S.a)+'">'+esc(S.a)+'</span></td>'
      +'<td title="'+esc(S.maxNot||"")+'">'+(S.max==null?"–":f(S.max,0))+(S.maxNot?" *":"")+'</td><td class="l">'+uf+'</td>'
      +'<td>'+f(S.p2,4)+'</td><td>'+f(S.p3,4)+'</td>'
      +'<td>'+f(S.uw.d,2)+'</td><td>'+f(S.uw.t36,2)+'</td><td>'+f(S.uw.t44,2)+'</td>'
      +'<td>'+(dbs.length?Math.min(...dbs)+"–"+Math.max(...dbs):"–")+'</td></tr>'; }).join("");
  $("seriler").innerHTML='<table><thead><tr><th class="l">Seri</th><th class="l">Aile</th><th>Maks Cam mm</th><th class="l">Uf</th><th>ψg çift</th><th>ψg üçlü</th>'
    +'<th>Uw · Ug 1,1</th><th>Uw · Ug 0,7</th><th>Uw · Ug 0,6</th><th>Rw+Ctr aralığı</th></tr></thead><tbody>'+rows+'</tbody></table>';
  $("seriler").querySelectorAll("th").forEach(x=>x.style.cursor="default");
}
const AILE_SEC=new Set(); /* SERI-AILE-SECIM */
/* SERT-OZET (26.10.2026, Melih): ürün sertifika özeti — seri × ürün tipi × alt kategori. Kaynak: view urun_sertifika_ozet
   (edge sertifika-oku belgeleri okuyup sertifika_deger'e yazar; sertifika eklenince/değişince tetikleyiciyle kuyruğa girer, silinince verisi gider)
   ve genel_sertifika_ozet (Girdi/Genel sertifikaları: var/yok). Hücre = en iyi değer (Uw en düşük; dB ve sınıflar en yüksek), süresi dolmuşlar üstü çizili. */
var SO_KOL=[
  {k:"ak",b:"Akustik Rw+Ctr",alt:"Akustik",p:["Rw+Ctr","Rw"]},
  {k:"te",b:"Termal Uw",alt:"Termal",p:["Uw","Ud","Uf"]},
  {k:"hv",b:"Hava",alt:"Hava-Su-Rüzgar",p:["Hava"]},
  {k:"su",b:"Su",alt:"Hava-Su-Rüzgar",p:["Su"]},
  {k:"rz",b:"Rüzgar",alt:"Hava-Su-Rüzgar",p:["Rüzgar"]},
  {k:"gv",b:"Güvenlik",alt:"Güvenlik / Mekanik",p:["Güvenlik"],liste:true},
  {k:"me",b:"Mekanik",alt:"Güvenlik / Mekanik",p:["Mekanik dayanım","Kullanma kuvveti","Tekrarlı açma-kapama","Darbe","Statik"],liste:true},
  {k:"yn",b:"Yangın",alt:"Yangın",p:["Yangın"],liste:true},
  {k:"ce",b:"CE",alt:"CE / Uygunluk / Performans Beyanı",p:["CE beyanı"],var:true},
  {k:"td",b:"Teknik değ.",alt:"Teknik Değerlendirme",p:["Belge"],liste:true}];
var SO_GENEL=["Cam (CEKAL)","Alüminyum (Qualicoat, Qualanod)","Ahşap (FSC, PEFC)","Diğer Girdiler","Kalite Yönetim Sistemi"];
var SO_SERI=["56s","68s","78s","90s","58f","68f","90f","68m","78t","78a","56p","68c","78p","58e","68k","68p","MR","Cephe","Panel","Panjur"];
var SO_TIP=["Pencere","Sabit","Sürme","Balkon Kapısı","Giriş Kapısı","Cephe","Panjur","Panel"];
var SO_KIS={"Mekanik dayanım":"Mek.","Kullanma kuvveti":"Kul. kuv.","Tekrarlı açma-kapama":"Tekr. aç-kap.","Darbe":"Darbe","Statik":"Statik"};
var SO_V=[], SO_G=[], SO_OK=false;
async function soYukle(cli){ const out=[]; let from=0;
  while(true){ const q=await cli.from("urun_sertifika_ozet").select("*").range(from,from+999); if(q.error) throw q.error; out.push(...q.data); if(q.data.length<1000) break; from+=1000; }
  const g=await cli.from("genel_sertifika_ozet").select("*"); if(g.error) throw g.error;
  SO_V=out; SO_G=g.data||[]; SO_OK=true; }
function soFmt(p,v){ v=String(v); return (p==="Uw"||p==="Uf"||p==="Ud")?p+" "+v.replace(".",","):p==="Rw+Ctr"?v+" dB":p==="Rw"?"Rw "+v+" dB":v; }
function soHucre(R,c){
  const L=R.filter(x=>x.alt_kategori===c.alt&&c.p.includes(x.parametre));
  if(!L.length) return '<td class="so-yok" title="Sertifika yok">–</td>';
  const bel=[...new Set(L.flatMap(x=>x.belgeler))].sort((a,b)=>a-b);
  const gec=L.filter(x=>x.gecerli), K=gec.length?gec:L, dol=!gec.length; let t;
  if(c.var) t="✓";
  else if(c.liste) t=[...new Set(K.flatMap(x=>x.degerler.map(d=>(c.k==="me"?(SO_KIS[x.parametre]||x.parametre)+" ":"")+d)))].join(", ");
  else { const p=c.p.find(p=>K.some(x=>x.parametre===p)), P=K.filter(x=>x.parametre===p);
    const b=P.reduce((a,x)=>((x.sira==null?-1e9:+x.sira)>(a.sira==null?-1e9:+a.sira)?x:a),P[0]); t=soFmt(p,b.en_iyi); }
  const tip=L.map(x=>x.parametre+": "+x.degerler.join(", ")+(x.acilim?" ("+x.acilim+")":"")+(x.gecerli?"":" — süresi dolmuş")).join("\n")+"\nBelge nr: "+bel.join(", ");
  return '<td class="'+(dol?"so-dol":"so-var")+'" data-nr="'+bel.join(",")+'" title="'+esc(tip)+'">'+esc(t)+'</td>'; }
function soBas(ilk){ return '<tr>'+ilk+SO_KOL.map(c=>'<th title="'+esc(c.alt)+'">'+esc(c.b)+'</th>').join("")+'</tr>'; }
function soGenelHtml(){ return '<div class="so-gen"><b>Şirket ve girdi sertifikaları (tüm ürünler):</b> '+SO_GENEL.map(a=>{
    const g=SO_G.find(x=>x.alt_kategori===a), v=g&&g.gecerli_sayi>0, d=g&&!v;
    return '<span class="so-cip '+(v?"v":d?"d":"y")+'" title="'+esc(g?g.adlar:"Sertifika yok")+(d?" — süresi dolmuş":"")+'" data-nr="'+(g?g.belgeler.join(","):"")+'">'+(v?"✓ ":d?"⌛ ":"✗ ")+esc(a)+'</span>'; }).join(" ")+'</div>'; }
const SO_CSS=".so-t{border-collapse:collapse;font-size:11.5px;width:100%}.so-t th{background:#eef3f8;color:#16324f;font-weight:600;padding:3px 6px;text-align:left;white-space:nowrap;border-bottom:1px solid #dde6f0}"
 +".so-t td{padding:3px 6px;border-bottom:1px solid #eef1f5;white-space:nowrap}.so-t td.so-var{color:#0b1622;font-weight:600;cursor:pointer}.so-t td.so-dol{color:#9a3a00;text-decoration:line-through;cursor:pointer}"
 +".so-t td.so-yok{color:#b8c2cc}.so-t .so-ac{color:#8a97a4;font-size:10.5px}.so-gen{font-size:11.5px;margin:6px 0 2px;line-height:22px}"
 +".so-cip{display:inline-block;border-radius:5px;padding:0 6px;margin:1px 2px;background:#eef1f5;color:#8a97a4}.so-cip.v{background:#e7f5ef;color:#0b6b48;font-weight:600}.so-cip.d{background:#fdeee6;color:#9a3a00}"
 +".so-not{font-size:11px;color:#6b7a89;margin-top:4px}.so-kay{overflow:auto;max-height:420px}";
(function(){ const s=document.createElement("style"); s.textContent=SO_CSS; document.head.appendChild(s); })();
/* SERT-OZET (26.10.2026, Melih): Ürün Konfigürasyonu — Hedef değerler bloğunun üstünde seçili seri(ler)in sertifika özeti;
   Yangın / Güvenlik Sınıfı seçilince o sınıfta geçerli sertifikası olmayan seriler elenir (veri: urun_sertifika_ozet). */
function soKod(S){ return S.s.split(" ")[0].replace(/-a$/,""); }
function soSatir(S){ const kod=soKod(S), dog=$("f_dog").value;
  const tip=/Bal\.Door/i.test(S.s)?["Balkon Kapısı"]:dog==="kapi"?["Balkon Kapısı","Giriş Kapısı"]:dog==="cephe"?["Cephe"]:["Pencere","Sabit","Sürme"]; /* URUN-KONFIG-CEPHE (27.10.2026): Doğrama Tipi Cephe -> sertifika özeti yalnız Cephe ürünleri; cam kısıtı yok */
  const ac=/Top/i.test(S.s)?/top/i:/Side/i.test(S.s)?/side/i:null;
  return SO_V.filter(x=>x.seri.toLowerCase()===kod.toLowerCase()&&tip.includes(x.urun_tipi)&&(!ac||!x.acilim||ac.test(x.acilim))); }
function soSeriler(){ const seri=$("f_seri").value; return SERI.filter(S=>AILE_SEC.has(S.a)&&(!seri||seri===S.s||seri.indexOf(S.s+" ")===0)); }
function soEle(ek){ const el=new Set(); if(!SO_OK||(!ek.yng&&!ek.guv)) return el;
  const yRe=ek.yng==="60"?/EI\s*(60|90|120)/i:ek.yng==="e30"?/\b(E|EW|EI)\s*(30|45|60|90|120)\b/i:/EI\s*(30|45|60|90|120)/i;
  const gRe=ek.guv==="rc3"?/(RC|CR)\s*[3-6]/i:ek.guv==="rc2"?/(RC|CR)\s*[2-6](?!\s*N)/i:/(RC|CR)\s*[2-6]/i;
  SERI.forEach(S=>{ const R=soSatir(S).filter(x=>x.gecerli);
    if(ek.yng&&!R.some(x=>x.parametre==="Yangın"&&x.degerler.some(d=>yRe.test(d)))) el.add(S.s);
    if(ek.guv&&!R.some(x=>x.parametre==="Güvenlik"&&x.degerler.some(d=>gRe.test(d)))) el.add(S.s); });
  return el; }
/* SERT-OZET-KONF2 (27.10.2026, Melih): Dokümanlar'daki ürün sertifika özeti (SERT-OZET v3) burada da: satır = seri, alt satır = ürün/açılım,
   alt sütunlar, tüm değerler; değere tıklayınca belge açılır (birden çok belgede seçim listesi). Seçili seri ailesi ve seriye göre süzülür.
   Kaynak: sertifika_deger + dokuman (ad, geçerlilik, depo_yolu). Yangın/Güvenlik eleme (soEle) urun_sertifika_ozet ile aynı kalır. */
var DOKM=new Map();
const sdTrc=(a,b)=>String(a).localeCompare(String(b),"tr",{numeric:true});
const sdTarih=d=>d?d.slice(8,10)+"."+d.slice(5,7)+"."+d.slice(0,4):"";
var SD=[], SD_OK=false;
const SD_KOL=[
  {g:"Akustik",b:"Rw+Ctr",p:["Rw+Ctr"],t:"db"},{g:"Akustik",b:"Rw",p:["Rw"],t:"db"},
  {g:"Termal",b:"Uw",p:["Uw","Ud"],t:"u"},{g:"Termal",b:"Uf",p:["Uf"],t:"u"},
  {g:"Hava-Su-Rüzgar",b:"Hava",p:["Hava"]},{g:"Hava-Su-Rüzgar",b:"Su",p:["Su"]},{g:"Hava-Su-Rüzgar",b:"Rüzgar",p:["Rüzgar"]},
  {g:"Güvenlik",b:"PAS24",p:["Güvenlik"],f:/PAS/i},{g:"Güvenlik",b:"BR",p:["Güvenlik"],f:/^\s*(BR|FB)/i},{g:"Güvenlik",b:"RC",p:["Güvenlik"],f:/^\s*(RC|CR)\s*\d/i},
  {g:"Mekanik",b:"Kul. kuv.",p:["Kullanma kuvveti"]},{g:"Mekanik",b:"Mek. day.",p:["Mekanik dayanım","Tekrarlı açma-kapama","Darbe","Statik"]},
  {g:"Yangın",b:"Yangın",p:["Yangın"]},{g:"CE",b:"CE",p:["CE beyanı"],v:true},{g:"Teknik değ.",b:"Teknik değ.",p:["Belge"]}];
const SD_ON={"Tekrarlı açma-kapama":"Tekr. ","Darbe":"Darbe ","Statik":"Statik ","Ud":"Ud "};
async function sdYukle(cli){ const out=[]; let from=0;
  while(true){ const q=await cli.from("sertifika_deger").select("nr,seri,urun_tipi,acilim,alt_kategori,parametre,deger").order("nr").range(from,from+999);
    if(q.error) throw q.error; out.push(...q.data); if(q.data.length<1000) break; from+=1000; }
  const nrs=[...new Set(out.map(x=>x.nr))], dk=[];
  for(let i=0;i<nrs.length;i+=300){ const q=await cli.from("dokuman").select("nr,ad,gecerlilik,depo_yolu,dosya").in("nr",nrs.slice(i,i+300)); if(q.error) throw q.error; dk.push(...q.data); }
  dk.forEach(r=>DOKM.set(r.nr,r)); SD=out; SD_OK=true; }
function sdNorm(c,x){ let v=String(x.deger||"").trim();
  if(c.t==="db") v=v.replace(/\s*dB\s*$/i,"");
  else if(c.t==="u") v=v.replace(/\s*W\s*\/.*$/i,"").replace(/^(\d+)\.(\d*?)0*$/,(m,a,b)=>a+(b?","+b:",0")).replace(".",",");
  else v=v.replace(/^(Classe?|Sınıf)\s*/i,"Sınıf ");
  if(c.g==="Mekanik") v=v.replace(/^(\d)$/,"Sınıf $1");
  return (SD_ON[x.parametre]||"")+v; }
function sdGec(nr){ const r=DOKM.get(nr); return !r||!r.gecerlilik||new Date(r.gecerlilik+"T23:59:59")>=new Date(); }
function sdHucre(L,c){
  const M=new Map();
  L.forEach(x=>{ if(!c.p.includes(x.parametre)) return; if(c.f&&!c.f.test(x.deger||"")) return;
    const v=c.v?"✓":sdNorm(c,x); if(!M.has(v)) M.set(v,new Set()); M.get(v).add(x.nr); });
  if(!M.size) return '<td class="so-yok">–</td>';
  const sayi=v=>parseFloat(String(v).replace(/^\D+/,"").replace(",","."));
  const K=[...M.keys()].sort((a,b)=>{ const A=sayi(a),B=sayi(b);
    if(!isNaN(A)&&!isNaN(B)&&A!==B) return c.t==="u"?A-B:c.t==="db"?B-A:sdTrc(a,b); return sdTrc(a,b); });
  const ad=n=>{ const r=DOKM.get(n); return n+(r?" – "+r.ad+(r.gecerlilik?" (geçerlilik "+sdTarih(r.gecerlilik)+")":""):""); };
  const sp=K.map(v=>{ const N=[...M.get(v)].sort((a,b)=>a-b), dol=!N.some(sdGec);
    return '<span class="so-v'+(dol?" so-dv":"")+'" data-nr="'+N.join(",")+'" title="'+esc(v+"\n"+N.map(ad).join("\n")+(dol?"\nsüresi dolmuş":""))+'">'+esc(v)+'</span>'; });
  const tum=K.map(v=>v+"  →  belge "+[...M.get(v)].sort((a,b)=>a-b).join(", ")).join("\n");
  return '<td class="so-h" title="'+esc(c.b+":\n"+tum)+'">'+sp.join(", ")+'</td>'; }
function sdEtiket(t,a){ if(t==="Pencere") return a||"Pencere";
  if(!a||a===t||(t==="Cephe"&&a==="Sabit")) return t; return t+" · "+a; }
const SD_AC=["Tilt-Turn","Çift Kanat"/* SERT-CIFT-KANAT 01.12.2026 */,"Side Hung","Top Hung","Side Swing","Top Swing","Giyotin","Sabit","Sürme",""];
function soCizK(){ const k=$("soIc"); if(!k) return; if(!SD_OK){ return; }
  const kodlar=new Set(soSeriler().map(S=>soKod(S).toLowerCase()));
  const S=new Map();
  SD.forEach(x=>{ if(!x.seri||!kodlar.has(x.seri.toLowerCase())) return;
    if(!S.has(x.seri)) S.set(x.seri,new Map()); const m=S.get(x.seri), a=sdEtiket(x.urun_tipi,x.acilim||"");
    if(!m.has(a)) m.set(a,Object.assign([],{o:[x.urun_tipi==="Pencere"&&x.acilim==="Sabit"?"Sabit":x.urun_tipi,x.acilim||""]})); m.get(a).push(x); });
  const ix=(A,v)=>{ const i=A.indexOf(v); return i<0?99:i; };
  const seriler=[...S.keys()].sort((a,b)=>ix(SO_SERI,a)-ix(SO_SERI,b)||sdTrc(a,b));
  const PERF=SD_KOL.filter(c=>c.g!=="CE"&&c.g!=="Teknik değ."), YAN=SD_KOL.filter(c=>!PERF.includes(c));
  let gov="", h="";
  seriler.forEach(s=>{ const m=S.get(s);
    const var_=a=>PERF.some(c=>sdHucre(m.get(a),c).indexOf("so-yok")<0);
    [...m.keys()].filter(a=>!var_(a)).forEach(a=>{ const L=m.get(a), hedef=[...m.keys()].find(b=>b!==a&&m.get(b).o[0]===L.o[0]&&var_(b));
      if(hedef) L.forEach(x=>{ if(YAN.some(c=>c.p.includes(x.parametre))) m.get(hedef).push(x); }); m.delete(a); });
    const alt=[...m.keys()].sort((a,b)=>{ const A=m.get(a).o,B=m.get(b).o; return ix(SO_TIP,A[0])-ix(SO_TIP,B[0])||ix(SD_AC,A[1])-ix(SD_AC,B[1])||sdTrc(a,b); })
      .map(a=>({a,hc:SD_KOL.map(c=>sdHucre(m.get(a),c))})).filter(o=>o.hc.some(x=>x.indexOf("so-yok")<0));
    alt.forEach((o,i)=>{ gov+='<tr'+(i===0?' class="so-ilk"':'')+'>'+(i===0?'<td class="so-s" rowspan="'+alt.length+'"><b>'+esc(s)+'</b></td>':'')+'<td class="so-at">'+esc(o.a)+'</td>'+o.hc.join("")+'</tr>'; }); });
  if(gov){ const G=[]; SD_KOL.forEach(c=>{ const l=G[G.length-1]; if(l&&l.g===c.g) l.n++; else G.push({g:c.g,n:1}); });
    h+='<div class="so-kay"><table class="so-t so-t2"><thead><tr><th rowspan="2">Seri</th><th rowspan="2">Ürün / açılım</th>'
      +G.map(g=>g.n>1?'<th colspan="'+g.n+'" class="so-g">'+esc(g.g)+'</th>':'<th rowspan="2">'+esc(SD_KOL.find(c=>c.g===g.g).b)+'</th>').join("")+'</tr><tr>'
      +SD_KOL.filter(c=>G.find(g=>g.g===c.g).n>1).map(c=>'<th>'+esc(c.b)+'</th>').join("")+'</tr></thead><tbody>'+gov+'</tbody></table></div>'; }
  else h+='<div class="bos">Seçili serilerde ürün sertifikası verisi yok.</div>';
  k.innerHTML=h+soGenelHtml()+'<div class="so-not">Hücrede tüm değerler; değere tıklayınca sertifika açılır (aynı değer birden çok belgedeyse belge seçilir). Üzerine gelince tüm içerik ve belge numaraları. – sertifika yok · üstü çizili: süresi dolmuş. Konfigürasyon tablosundaki Uw, Sfg/Tlg ve Rw+Ctr değerleri cama göre aşağıda.</div>';
  sdDaralt(); }
function sdDaralt(){ const t=$("soIc").querySelector(".so-t2"); if(!t||!t.offsetWidth) return; const r=t.querySelector("tbody tr.so-ilk"); if(!r) return;
  const w=[...r.cells].map(c=>c.getBoundingClientRect().width), cg=document.createElement("colgroup");
  w.forEach((x,i)=>{ const c=document.createElement("col"); c.style.width=Math.round(i<2?x:Math.max(x*0.7,32))+"px"; cg.appendChild(c); });
  t.insertBefore(cg,t.firstChild); t.style.tableLayout="fixed"; t.style.width=Math.round(w.reduce((a,x,i)=>a+(i<2?x:Math.max(x*0.7,32)),0))+"px"; }
async function soAc(nr){ const r=DOKM.get(nr); if(!r) return;
  if(!r.depo_yolu){ alert("Nr "+nr+" 50 MB üstü; Dokümanlar formundan OneDrive klasöründen açılır:\n"+(r.dosya||r.ad)); return; }
  const w=window.open("about:blank","_blank");
  const {data,error}=await ARB_ACTIVE.storage.from("dokumanlar").createSignedUrl(r.depo_yolu,3600);
  if(error||!data){ if(w) w.close(); alert("Dosya açılamadı: "+((error&&error.message)||"")); return; }
  if(w) w.location=data.signedUrl; else location.href=data.signedUrl; }
const soMenu=document.createElement("div"); soMenu.id="soMenu"; document.body.appendChild(soMenu);
document.addEventListener("click",e=>{ if(!e.target.closest("#soMenu")&&!e.target.closest("#soKart [data-nr]")) soMenu.style.display="none"; });
$("soKart").addEventListener("click",e=>{
  const el=e.target.closest("[data-nr]"); if(!el||!el.dataset.nr) return;
  const N=el.dataset.nr.split(",").map(Number).filter(Boolean); if(!N.length) return;
  if(N.length===1){ soMenu.style.display="none"; return soAc(N[0]); }
  soMenu.innerHTML='<div class="mb">'+N.length+' belge — açmak için seçin</div>'+N.map(n=>{ const r=DOKM.get(n);
    return '<button type="button" data-ac="'+n+'"'+(sdGec(n)?'':' class="dv"')+'>'+n+' · '+esc(r?r.ad:"")+'</button>'; }).join("");
  soMenu.style.display="block"; const b=el.getBoundingClientRect(), w=soMenu.offsetWidth, h=soMenu.offsetHeight;
  soMenu.style.left=Math.max(4,Math.min(b.left,innerWidth-w-8))+"px"; soMenu.style.top=Math.max(4,(b.bottom+h+8<innerHeight?b.bottom+2:b.top-h-2))+"px"; });
soMenu.addEventListener("click",e=>{ const b=e.target.closest("button[data-ac]"); if(!b) return; soMenu.style.display="none"; soAc(+b.dataset.ac); });
(function(){ const s=document.createElement("style"); s.textContent=".so-t2 td{vertical-align:top;overflow:hidden;text-overflow:ellipsis}.so-t2 td.so-h{max-width:150px}.so-t2 th{white-space:normal;overflow:hidden;padding:3px 3px}.so-t2 td{padding:3px 4px}"
  +".so-t2 th{text-align:center}.so-t2 th.so-g{border-bottom:1px solid #c9d6e3}.so-t2 tr.so-ilk td{border-top:2px solid #dde6f0}.so-t2 td.so-s{background:#f7f9fb}"
  +".so-t2 td.so-at{color:#3b4a5a}.so-v{cursor:pointer;color:#0b1622;font-weight:600}.so-v:hover{text-decoration:underline;color:#1f5f99}.so-v.so-dv{color:#9a3a00;text-decoration:line-through}.so-cip[data-nr]:not([data-nr=\"\"]){cursor:pointer}"
  +"#soMenu{display:none;position:fixed;z-index:60;background:#fff;border:1px solid #c9d6e3;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:4px;max-width:520px;max-height:320px;overflow:auto;font-size:12px}"
  +"#soMenu .mb{color:#6b7a89;padding:4px 8px}#soMenu button{display:block;width:100%;text-align:left;border:0;background:none;padding:5px 8px;border-radius:5px;cursor:pointer;color:#0b1622}#soMenu button:hover{background:#eef3f8}#soMenu button.dv{color:#9a3a00;text-decoration:line-through}";
  document.head.appendChild(s); })();
(function init(){
  const aileler=[...new Set(SERI.map(S=>S.a))];
  /* SERI-AILE-SECIM (12.10.2026): aileler üstte tıklanır çipler (çoklu seçim), varsayılan hepsi seçili; "Tümü" hepsini seçer */
  aileler.forEach(a=>AILE_SEC.add(a));
  const seriDoldur=()=>{ const v=$("f_seri").value, L=SERI.filter(S=>AILE_SEC.has(S.a));
    $("f_seri").innerHTML='<option value="">Hepsi</option>'+L.flatMap(S=>S.uf==="ahsap"?["cam","mese"].map(a=>S.s+" "+AHSAP_AD[a]):[S.s]).map(n=>'<option'+(n===v?" selected":"")+'>'+esc(n)+'</option>').join(""); };
  const cipCiz=()=>{ const tum=AILE_SEC.size===aileler.length;
    $("f_aileler").innerHTML='<span class="al">Seri ailesi:</span><button type="button" class="ach tum'+(tum?" on":"")+'" data-a="">Tümü</button>'
      +aileler.map(a=>'<button type="button" class="ach'+(AILE_SEC.has(a)?" on":"")+'" data-a="'+esc(a)+'">'+esc(a)+'</button>').join(""); };
  $("f_aileler").addEventListener("click",e=>{ const b=e.target.closest("button.ach"); if(!b) return; const a=b.getAttribute("data-a");
    if(!a){ aileler.forEach(x=>AILE_SEC.add(x)); }
    else if(AILE_SEC.size===aileler.length){ AILE_SEC.clear(); AILE_SEC.add(a); }   /* hepsi seçiliyken tıklanan aile tek başına seçilir */
    else if(AILE_SEC.has(a)){ AILE_SEC.delete(a); if(!AILE_SEC.size) aileler.forEach(x=>AILE_SEC.add(x)); }
    else AILE_SEC.add(a);
    cipCiz(); seriDoldur(); ciz(); });
  cipCiz(); seriDoldur();
  ["h_uw","h_ug","h_db","h_g","h_tl","f_gen","f_yuk"].forEach(id=>$(id).addEventListener("input",ciz)); /* URUN-KONFIG-EBAT */
  ["f_seri","f_sat","f_yng","f_guv","f_cgs","f_tmp","f_dog"].forEach(id=>$(id).addEventListener("change",ciz)); /* URUN-KONFIG-SATINE */
  $("notlar").innerHTML='<b>Notlar:</b> Tüm camlar Argon dolgulu, Warm Edge (WE) çıtalı. Cam Listesi\'ndeki tüm camlar değerlendirilir: <b>Uw</b> serinin aynı Ug\'li sertifika camının Uw\'si, <b>Ürün Rw+Ctr</b> o seride cam Rw+Ctr\'si aynı olan sertifika camının test değeri (aynısı yoksa cam Rw+Ctr\'si daha düşük sertifika camınınki, <b>≥</b> ile; 68s-78s-90s detayları çok yakın olduğundan küçük serinin sertifika değeri büyük seride de geçerli: 78s ← 68s, 90s ← 78s/68s), Ug\'si sertifika camlarından düşükse Uw <b>≤</b> ile; Sfg ve Tlg camın kendi değeri. <b>Hesaplanan Uw, Sfw, Tlw</b> girilen ürün ebadına göre EN ISO 10077-1 ile: Uw = (Ag·Ug + Af·Uf + lg·ψg)/Aw, Sfw = (Sfg·Ag + Sff·Af)/(Ag+Af) (Sff = 0,4·Uf/25, XP P50-777), Tlw = Tlg·Ag/(Ag+Af). <b>Seçimler:</b> cam alanı (Ag; seri geometrisi yoksa ürün alanı) 2,6 m²\'ye ulaşır ya da geçerse yalnız her camı en az 6 mm olanlar (lamine camda her katman, ör. 66.2; 44.2 olmaz); EI30 → EI30 ve EI60 camlar, EI60 → EI60; CR2 / RC2 → P4A, en az 1,52 mm lamine; RC2N cam kısıtı yok; Yangın Dayanımı ve Güvenlik Sınıfı seçilince o sınıfta geçerli sertifikası olmayan seriler elenir (Ürün sertifika özeti); Cam Güvenlik Sınıfı (EN 356) P2A → lamine ≥ 0,76 mm (44.2), P4A → ≥ 1,52 mm (44.4), P5A → ≥ 2,28 mm (44.6), P6B → ≥ 3,04 mm (x.8) ve lamine camın her katı ≥ 6 mm; Temper Var/Yok; Kapı ve Bal.Door serileri → iç ve dış cam lamine; Satine/Emaye: Yok (varsayılan) satine ve emaye camları hariç tutar; Satine ya da Emaye seçilince listedeki satine/emaye camlarla birlikte her camın "(Satine)" / "(Opak)" varyantı da üretilir (Tlg, Tlw, Sfg, Sfw boş; fiyat = ana cam + 22,50 / 50,00 €/m²), Sfg ve Tlg kutuları boş ve kilitli olur; Uw ve Ug hedefleri uygulanır. Ug hedefi camın Ug\'sine göre, Uw hedefi Hesaplanan Uw\'ye göre süzülür (yoksa sertifika Uw\'si); Hesaplanan Uw\'si olan serilerde sertifika değeri olmayan camlar da listelenir. <b>Koyu renkli konfigürasyonlar</b> sertifikada geçen camlardır, diğerleri gri. '
    +'<b>Uw</b>: tabloda yalnız üç referans cam için verilmiştir (Ug 1,1 çift 4/16/4 · Ug 0,7 üçlü 4/12/4/12/4 · Ug 0,6 üçlü 4/16/4/16/4); diğer camlarda aynı Ug\'li referansın değeri kullanılır. '
    +'⚠ Kalınlık serinin max cam kalınlığını aşıyor (ör. 78s, max 40 mm). 58f max cam kalınlığı 51-52 mm (formda 52). '
    +'Uf: 58f (FTI testi), 68p, 68f Bal.Door, 78t / 78a Top Swing ve Side Hung\'da kesit alanlarıyla ağırlıklı (Enes Uzun, 27.10.2026; Top Swing ve Bal.Door hesap ölçüsü 1500×1500, 78a 1200×1600 mm, girilen ebada ölçeklenir); 78t (Top Swing değerleri), 78a (Side Hung değerleri) ve 78t-a Bal.Door\'da da kesit alanlarıyla ağırlıklı (03.11.2026). 78t Top Swing ve Side Hung tek testte, değerleri aynı. '
    +'<b>Cam fiyatı</b>: <a href="../cam/" target="_blank">Cam Fiyatlandırma</a> modeliyle (düz, 10 adet / 10 m²) €/m²; pencere fiyatı değildir. '
    +'Yangın dayanımı (E30 fire proof, PF 1/2h) için tabloda cam bilgisi henüz yok. Kaynak: <i>UW ve dB tablosu.xls</i>.';
  seriTablo(); ciz();
  modelYukle().then(listeKur).then(ciz); /* URUN-KONFIG-LISTE */
  sdYukle(ARB_ACTIVE).then(ciz).catch(e=>{ const k=$("soIc"); if(k) k.innerHTML='<div class="bos">Sertifika özeti okunamadı: '+esc(e.message||e)+'</div>'; }); /* SERT-OZET-KONF2 */
  soYukle(ARB_ACTIVE).then(ciz).catch(e=>{ const k=$("soIc"); if(k) k.innerHTML='<div class="bos">Sertifika özeti okunamadı: '+esc(e.message||e)+'</div>'; }); /* SERT-OZET */
})();
/* SERI-AKTAR (12.10.2026): satıra sağ tık -> "Cam konfigürasyona aktar": Cam Konfigürasyon formu yeni sekmede açılır,
   bu satırın camının değerleri URL ile aktarılır — SERI-AKTAR2 (12.10.2026): yalnız Ug ≤, LT ≥, g ≤, Rw+Ctr ≥ (camın kendi Rw+Ctr'si — AKTAR-CAM-RWCTR); yapı/kalınlık/PVB/akustik aktarılmaz. */
function aktarUrl(r){ const C=r.C, v=x=>String(x).replace(".",",");
  const p={kaynak:"seri",seri:sAd(r),cam:C.c,ug:v(C.ug)};
  /* AKTAR-CAM-RWCTR (19.10.2026): Rw+Ctr hedefi camın kendi Rw+Ctr'si (C.rwc); ürün (pencere) değeri Cam Konfigürasyon'da cam değeriyle kıyaslanınca aynı cam eleniyordu */
  if(C.tl!=null) p.lt=String(C.tl); if(C.g!=null) p.gmax=String(Math.round(C.g*100)); if(C.rwc!=null) p.rwctr=String(C.rwc);
  return "../cam-konfig/?"+new URLSearchParams(p).toString(); }
/* URUN-KONFIG-CAMFIYAT (23.10.2026, Melih): sağ tık -> "Cam fiyatı ve talimat": Cam Konfigürasyon'daki CAM-KONFIG-SAGTIK penceresi burada da açılır (aynı model: gizli iframe'de ../cam/). */
let CFW=null, CFP=null;
function cfYukle(){ if(CFP) return CFP;
  CFP=new Promise((ok,no)=>{ const f=document.createElement("iframe");
    f.style.cssText="position:absolute;left:-9999px;top:0;width:1200px;height:800px;visibility:hidden"; f.src="../cam/index.html";
    f.onload=()=>{ try{ const w=f.contentWindow, sp=w.Storage.prototype.setItem;
        w.Storage.prototype.setItem=function(k,v){ if(k==="arb_cam_form_v1") return; return sp.call(this,k,v); };
        if(window._LST){ w.__L=window._LST; try{ w.eval("CAT=buildCat(window.__L)"); }catch(e){} }
        CFW=w; ok(w); }catch(e){ no(e); } };
    f.onerror=no; document.body.appendChild(f); });
  return CFP; }
function cfIsle(w,r0){ const C0=r0.C, r={kombinasyon:C0.komb||C0.c,ug:C0.ug,lt:C0.tl==null?null:C0.tl/100,g:C0.g,_rwctr:C0.rwc}; const d=w.document, $w=id=>d.getElementById(id); w._OZEL_AD=String(r.kombinasyon||""); /* CAM-OZEL-PENCAD */
  const q=CAMM&&CAMM.CAMF.catRow({kombinasyon:r.kombinasyon,ug:r.ug,tl:r.lt,sf:r.g});
  if(!q) return false;
  const sel=(id,v)=>{ const e=$w(id); if(!e) return; v=String(v); if(![...e.options].some(o=>o.value===v)){ const o=d.createElement("option"); o.value=v; o.textContent=v; e.appendChild(o); } e.value=v; };
  const chk=(id,v)=>{ const e=$w(id); if(e) e.checked=!!v; };
  const tr=q.tr?1:0; sel("yapi",tr?"uclu":"cift"); sel("dis",q.c[0]); sel("ic",q.c[q.c.length-1]); if(tr&&q.c.length>2) sel("orta",q.c[1]);
  sel("cav",q.cu);
  sel("kap",!q.lowe?"yok":(q.solar?((q.cad||q.coat)&&/^n\d{4}$/.test(q.cad||q.coat)?"solar_"+(q.cad||q.coat):(q.secici===1?"solar_sec":q.secici===0?"solar_std":"solar"))/* CAM-KOD-AD CAM-SECICI-AD */:(q.nle>=2?"lowe2":"lowe"))); /* CAM-LOWE-CIFT (27.11.2026): dış + iç Low-E */
  sel("form","duz"); $w("adet").value="10"; $w("m2").value="10.0";
  chk("argon",q.ar); chk("we",q.we); chk("acoustic",q.ac); chk("temper",q.tp); chk("satin",q.sat); chk("extraclear",q.xc);
  const e30=/e[iıw]?\s?30|\bew\s?60\b|(?:contraflam|pyrostop|pyrobelite|pyrobel|pyroswiss|vetroflam)(?:\s*lite)?\s*-?\s*30\b|contraflam\s*lite\s*-?\s*60\b/i/* CAM-YANGIN-AD30 *//* CAM-EI60-BILESEN: EW30/EW60 EI30 sayılır */.test(String(r.kombinasyon||"")); chk("fireproof30",q.fp&&e30); chk("fireproof",q.fp&&!e30);
  const sv=(id,v,dg)=>{ $w(id).value=v==null?"":(+v).toFixed(dg); };
  sv("h_ug",r.ug,2); sv("h_tl",r.lt,2); sv("h_rw",r._rwctr,0); sv("h_sf",r.g,2);
  $w("pencad").value=""; $w("ref").value="";
  w.__KENDI=true; /* CAM-LISTE-KENDI: pencere her zaman camın kendisini fiyatlar */ w.__KENDI_V={ug:r.ug,tl:r.lt,sf:r.g,rw:r._rwctr}; w.__KENDI_PL={npo:q.npo||0,npx:q.npx||0}; /* CAM-PLANITHERM-BILESEN */ { const _pn=String(r.kombinasyon||"").split("|||")[0].split("/").filter((x,i)=>i%2===0), _si=_pn.findIndex(x=>/satin|kumlu|buzlu/i.test(x)); w.__KENDI_SATI=_si>=0?_si:null; } /* CAM-SATIN-YER */ /* CAM-KENDI-DEGER (27.11.2026): camın kendi Cam Listesi değerleri */ w.calc(); return true; }
const cfMmSil=s=>String(s).replace(/ · \d+(?:[.,]\d+)? mm/g,""); /* CFO-KALINLIK-YOK (17.11.2026, Melih): onay penceresinde toplam kalınlık gösterilmez */
function cfAlt(w){ const o=w.document.getElementById("out"); if(!o) return "";
  const hd=o.querySelector(".hdfw"); return cfMmSil((hd?hd.outerHTML:"")+[...o.querySelectorAll(".line.yk")].map(x=>x.outerHTML).join("")); }
function cfTalimat(w){ const d=w.document, o=d.getElementById("out"), ur=o&&o.querySelector(".unitrow");
  const ok=d.getElementById("pencadok"), rd=d.getElementById("refdif");
  $("cfUnit").innerHTML=ur?cfMmSil(ur.outerHTML):""; /* CFO-KALINLIK-YOK */
  $("cfDif").textContent=rd?rd.textContent:"–"; $("cfDif").className=rd?rd.className:"refdif";
  $("cfOk").style.display=ok&&ok.style.display!=="none"?"":"none";
  $("cfRef").disabled=true; $("cfPc").disabled=true; /* CFO-PENCAD-OTO */ cfOnayUygula(); }
/* CFO-PENCAD-OTO (09.12.2026, Melih): Pencad fiyatını kullanıcı girmez; form camın Ana Cam Listesi'ndeki güncel Pencad satış fiyatını kendisi alır */
function cfPencadBul(r){ const L=window._LST||(typeof CAMM!=="undefined"&&CAMM&&CAMM.LISTE)||[], C=(r&&r.C)||{};
  const nk=s=>String(s||"").split("|||")[0].split(", Ug=")[0].toLowerCase().replace(/akustik/g,"acoustic").replace(/\bar\s*we\b/g,"ar-we").replace(/\btemper(?:ed|li)?\b/g,"temper").replace(/[\s,]/g,"");
  const ugOf=x=>{ const v=x.ug!=null&&x.ug!==""?+x.ug:(/Ug=\s*([\d,.]+)/.exec(String(x.kombinasyon||""))||[])[1]; return v==null||v===""?null:+String(v).replace(",","."); };
  const sat=x=>{ const v=+x.satis_eur; return v>0?v:null; };
  /* CFO-PENCAD-REF (10.12.2026, Melih): eşleşen Pencad satırının stok referansı window._CFPC'ye yazılır; pencerede gösterilir, onay talebiyle gider */
  const ref=e=>{ window._CFPC=e?{stok:String(e.stok_kodu||"").trim()||null,ad:e.kombinasyon||null}:null; return e?sat(e):null; }; window._CFPC=null;
  if(C.komb){ const e=L.find(x=>String(x.kombinasyon||"")===String(C.komb)&&sat(x)); if(e) return ref(e); }
  const ad=nk(C.c||C.komb), ug=C.ug==null?null:+C.ug; if(!ad) return null;
  const A=L.filter(x=>nk(x.kombinasyon)===ad&&(ug==null||ugOf(x)==null||Math.abs(ugOf(x)-ug)<0.001));
  const e=A.find(x=>sat(x)); return ref(e||null); }
function cfKapat(){ const p=$("cfPop"); if(p) p.remove(); }
async function cfAc(r,onay){
  cfKapat(); window._CFR=r; window._CFONAY=onay||null; /* CAM-FIYAT-ONAY */
  const komb=esc(String(r.C.c||r.C.komb||"").replace(/Ar90\b/g,"Ar").replace(/\bacoustic\b/gi,"Akustik")); /* CAM-AKUSTIK-TEK (17.11.2026) */
  document.body.insertAdjacentHTML("beforeend",'<div id="cfPop"><div class="cfk"><div class="cfh"><div><div class="lbl">Cam Fiyatlandırma panosunda</div><b>'+komb+'</b> · '+esc(sAd(r))+'</div><button class="cfx" title="Kapat">✕</button></div>'
    +'<div id="cfAlt"><div class="lv">Hesaplanıyor…</div></div>'
    +'<button class="cfbtn" id="cfBtn">Fiyat kullanım talimatı al</button>'
    +'<div class="cft" id="cfT" style="display:none"><div class="cfrow"><div><label for="cfPc">Pencad\'de Fiyat Var mı?</label><select id="cfPc"><option value=""></option><option value="evet">Evet</option><option value="hayir">Hayır</option></select></div>'
    +'<div><label for="cfRef">Referans Fiyat (€/m²)</label><input id="cfRef" type="number" step="0.01" min="0" disabled title="Ana Cam Listesi\'ndeki güncel Pencad satış fiyatı (otomatik)"></div>'
    +'<span id="cfOk" class="pencadok" style="display:none">Pencad fiyatıyla devam ediniz!</span><span style="color:#cfe0f0;align-self:center">Birim fiyata göre fark</span><span id="cfDif" class="refdif" style="align-self:center">–</span></div>'
    +'<div id="cfUnit"></div></div></div></div>');
  const P=$("cfPop");
  P.addEventListener("click",e=>{ if(e.target===P||e.target.closest(".cfx")) cfKapat(); });
  let w; try{ w=await cfYukle(); }catch(e){ $("cfAlt").innerHTML='<div class="no">Cam Fiyatlandırma sayfası açılamadı.</div>'; return; }
  if(!$("cfPop")) return;
  if(!cfIsle(w,r)){ $("cfAlt").innerHTML='<div class="no">Bu kombinasyon Cam Fiyatlandırma formuna işlenemedi.</div>'; $("cfBtn").style.display="none"; return; }
  $("cfAlt").innerHTML=cfAlt(w);
  /* CAM-ONAY-SATIS (17.11.2026, Melih): onay kıyası yeniden girilen Pencad satış fiyatına göre (CAM-ONAY-ALIS25 geri alındı) */
  
  const gonder=()=>{ const d=w.document, pc=d.getElementById("pencad"), rf=d.getElementById("ref");
    pc.value=$("cfPc").value; if(pc.value!=="evet") $("cfRef").value="";
    rf.value=$("cfRef").value; rf.dispatchEvent(new w.Event("input",{bubbles:true})); w.refUpd(); cfTalimat(w); cfTalepZamanla(w); };
  const _pf=cfPencadBul(r); $("cfPc").value=_pf?"evet":"hayir"; $("cfRef").value=_pf?String(_pf):""; $("cfPc").disabled=true; $("cfRef").disabled=true; /* CFO-PENCAD-OTO */
  { const pr=document.createElement("div"); pr.id="cfPRef"; pr.style.cssText="margin:6px 0 2px;color:#cfe0f0;font-size:12.5px"; const P_=window._CFPC; pr.innerHTML=P_&&P_.stok?("Pencad cam referansı: <b>"+esc(P_.stok)+"</b> · "+esc(P_.ad||"")):"Pencad cam referansı: <b>listede yok</b>"; const T_=$("cfT"); if(T_) T_.insertBefore(pr,T_.firstChild); } /* CFO-PENCAD-REF */
  $("cfBtn").onclick=()=>{ $("cfT").style.display=""; $("cfBtn").style.display="none"; gonder(); }; if(!window._CFONAY){ $("cfT").style.display=""; $("cfBtn").style.display="none"; gonder(); } /* CFO-TALEP-OTO (09.12.2026, Melih): talimat ve gerekirse onay talebi pencere açılınca kendiliğinden; kullanıcı düğmeye basmaz */
  if(onay){ $("cfT").style.display=""; $("cfBtn").style.display="none"; $("cfPc").value="evet"; $("cfRef").value=_pf?String(_pf):(onay.durum==="yenilendi"?"":String(onay.pencad)); /* CFO-PENCAD-OTO */ /* CFO-PENCAD-HEP (10.12.2026, Melih): onay penceresinde de Referans Fiyat güncel Pencad fiyatı; yalnız Pencad listede yoksa talepteki değer */ gonder(); }
}
/* CAM-FIYAT-ONAY (06.11.2026, Melih): talimat "Onaysız Kullanmayınız" verince Melih'e onay talebi gider (edge cam-fiyat-onay → tablo
   cam_fiyat_onay + WhatsApp). Melih App › Giriş › "Cam Fiyat Onayı Ver" ile Pencad ya da Hesaplanan fiyatı onaylar; talep edenin bandında
   "Cam Fiyat Onayınız Var" belirir, basınca o camın penceresi açılır ve onaya göre yönlendirir. Talep, Referans Fiyat yazımı bittikten 2,5 sn sonra gider. */
const CFO_KISI=()=>{ if(ARB_EMAIL==="int@arbor.com.tr") return {kod:"MB",ad:"Melih Bilgili"}; const k=(window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null; return k?{kod:k.kod,ad:k.ad}:{kod:"",ad:""}; };
const cfoTr=v=>(+v).toFixed(2).replace(".",",");
let _cfoTm=null; const _cfoGiden=new Set();
function cfTalepZamanla(w){ clearTimeout(_cfoTm); if(window._CFONAY) return; _cfoTm=setTimeout(()=>cfTalepGonder(w),2500); }
async function cfTalepGonder(w){
  const r=window._CFR; if(!$("cfPop")||!r||window._CFONAY) return;
  const u=$("cfUnit"); if(!u||!u.querySelector(".bfwarn")) return;
  const birim=+w._BF, pencad=parseFloat(String($("cfRef").value).replace(",","."));
  if(!(birim>0&&pencad>0)) return;
  const komb=String(r.C.c||r.C.komb||"").replace(/Ar90\b/g,"Ar").replace(/\bacoustic\b/gi,"Akustik"), seri=sAd(r), key=komb+"|"+seri+"|"+pencad;
  if(_cfoGiden.has(key)) return; _cfoGiden.add(key);
  const o=w.document.getElementById("out"), tx=(x,s)=>{ const e=x.querySelector(s); return e?e.textContent.trim():""; };
  const satirlar=o?[...o.querySelectorAll(".line.yk")].map(x=>({lbl:tx(x,".ll"),fiyat:tx(x,".yp")||tx(x,".yl .lv"),deger:tx(x,".yl .lv"),komb:tx(x,".yr b")})):[];
  const bd=u.querySelector(".badge"), k=CFO_KISI(), C=r.C;
  const ex=$("cfTalepNot"); if(ex) ex.remove();
  const nt=document.createElement("div"); nt.className="cftalep"; nt.id="cfTalepNot"; nt.textContent="Onay talebi Melih Bilgili'ye iletiliyor…"; $("cfT").appendChild(nt);
  try{ const {data,error}=await ARB_ACTIVE.functions.invoke("cam-fiyat-onay",{body:{islem:"talep",kisi_kod:k.kod,kisi_ad:k.ad,seri,komb,
      cam:{c:C.c,komb:C.komb||null,ug:C.ug,tl:C.tl,g:C.g,rwc:C.rwc},birim:Math.round(birim*100)/100,pencad,pencad_stok:(window._CFPC&&window._CFPC.stok)||null,pencad_ad:(window._CFPC&&window._CFPC.ad)||null /* CFO-PENCAD-REF */,hesap:w._HESAP||"" /* CAM-ONAY-HESAP */,yakin:w._YAKIN||[] /* CAM-YAKIN-TEKLIF */,satirlar,rozet:bd?bd.textContent.trim():""}});
    if(error||!data||!data.ok) throw new Error((data&&data.hata)||(error&&error.message)||"hata");
    nt.textContent=data.tekrar?(data.durum==="bekliyor"?"Bu fiyat için onay talebiniz Melih Bilgili'de bekliyor.":"Bu fiyat için onay verildi: üst banttaki “Cam Fiyat Onayınız Var” düğmesine basınız.")
      :"Onay talebi Melih Bilgili'ye iletildi. Onay gelince üst bantta “Cam Fiyat Onayınız Var” düğmesi belirir.";
    if(data.tekrar&&data.durum!=="bekliyor") cfOnayKontrol();
    if(!data.tekrar&&data.id){ try{ await ARB_ACTIVE.rpc("cam_fiyat_onay_pencere",{p_id:data.id,p_html:cfPencereHtml()}); }catch(e){} } /* CAM-FIYAT-ONAY-PENCERE */
    if(data.id&&window._CFPC&&window._CFPC.stok){ try{ await ARB_ACTIVE.rpc("cam_fiyat_onay_ref",{p_id:data.id,p_stok:window._CFPC.stok,p_ad:window._CFPC.ad||""}); }catch(e){} } /* CFO-PENCAD-REF */
  }catch(e){ _cfoGiden.delete(key); nt.textContent="Onay talebi iletilemedi ("+e.message+"). Lütfen Melih Bilgili'ye bildiriniz."; }
}
/* CAM-FIYAT-ONAY-PENCERE (06.11.2026): talep anındaki fiyat penceresinin anlık görüntüsü (app'teki onay penceresinde aynen gösterilir) */
function cfPencereHtml(){ const k=$("cfPop")&&$("cfPop").querySelector(".cfk"); if(!k) return "";
  const c=k.cloneNode(true); c.querySelectorAll("#cfBtn,#cfTalepNot,#cfOnayBant,#cfOnayTamam,.cfx,script").forEach(x=>x.remove());
  const t=c.querySelector("#cfT"); if(t) t.style.display="";
  const sv=c.querySelector("#cfPc"); if(sv) [...sv.options].forEach(o=>{ if(o.value===$("cfPc").value) o.setAttribute("selected",""); else o.removeAttribute("selected"); });
  const rv=c.querySelector("#cfRef"); if(rv){ rv.setAttribute("value",$("cfRef").value); rv.removeAttribute("disabled"); }
  return c.outerHTML; }
function cfOnayUygula(){ const o=window._CFONAY, u=$("cfUnit"); if(!o||!u) return;
  u.querySelectorAll(".bfwarn").forEach(x=>x.remove()); u.querySelectorAll(".big.faded").forEach(x=>x.classList.remove("faded"));
  let b=$("cfOnayBant"); if(!b){ b=document.createElement("div"); b.id="cfOnayBant"; b.className="cfonaybant"; $("cfT").insertBefore(b,$("cfT").firstChild); }
  b.innerHTML=o.durum==="yenilendi"?"Melih Bilgili: <b>Pencad'e yeni fiyat işlendi. Yenilenen Pencad fiyatını kullanınız.</b>":o.durum==="pencad"?("Melih Bilgili onayı: <b>Pencad fiyatını ("+cfoTr(o.pencad)+" €/m²)</b> kullanınız.")
    :("Melih Bilgili onayı: <b>Hesaplanan fiyatı ("+cfoTr(o.birim)+" €/m²)</b> kullanınız; Pencad fiyatı ("+cfoTr(o.pencad)+" €/m²) kullanılmaz.");
  const ok=$("cfOk"); if(ok) ok.style.display=o.durum==="pencad"?"":"none";
  if(o.durum==="yenilendi") u.querySelectorAll(".big").forEach(x=>x.classList.add("faded")); /* CAM-FIYAT-ONAY-YENILENDI */ }
let _cfoListe=[];
async function cfOnayKontrol(){ const b=$("cfOnayBtn"); if(!b) return; const k=CFO_KISI();
  try{ let q=ARB_ACTIVE.from("cam_fiyat_onay").select("id,seri,komb,cam,birim,pencad,durum,karar_at").in("durum",["pencad","hesaplanan","yenilendi"]).eq("goruldu",false).order("karar_at",{ascending:true});
    if(k.kod) q=q.eq("kisi_kod",k.kod); const {data,error}=await q; if(error) throw error; _cfoListe=data||[]; }catch(e){ _cfoListe=[]; }
  b.style.display=_cfoListe.length?"":"none"; b.textContent="Cam Fiyat Onayınız Var"+(_cfoListe.length>1?" ("+_cfoListe.length+")":""); }
$("cfOnayBtn").onclick=()=>{ const o=_cfoListe[0]; if(!o) return;
  cfAc({C:o.cam||{c:o.komb},S:{s:o.seri,a:""},ah:null},o);
  setTimeout(()=>{ const t=$("cfT"); if(!t||$("cfOnayTamam")) return; const bt=document.createElement("button"); bt.id="cfOnayTamam"; bt.className="cfbtn"; bt.textContent="Anladım";
    bt.onclick=async()=>{ try{ await ARB_ACTIVE.functions.invoke("cam-fiyat-onay",{body:{islem:"goruldu",id:o.id}}); }catch(e){} cfKapat(); cfOnayKontrol(); }; t.appendChild(bt); },50); };
cfOnayKontrol(); setInterval(cfOnayKontrol,120000);
let _sm=null;
function smKapat(){ if(_sm){ _sm.remove(); _sm=null; } }
$("res").addEventListener("contextmenu",e=>{ const tr=e.target.closest("tbody tr[data-i]"); if(!tr) return;
  const r=(window._SR||[])[+tr.getAttribute("data-i")]; if(!r) return; e.preventDefault(); smKapat();
  _sm=document.createElement("div"); _sm.className="smenu"; _sm.innerHTML='<button type="button" data-cf="1">Cam fiyatı ve talimat</button><button type="button" data-ak="1">Cam konfigürasyona aktar</button>'
    +(sertKodlar(r).length?'<button type="button" data-sert="1">Sertifikalar ('+esc(sertKodlar(r).join(", "))+')</button>':''); /* URUN-KONFIG-SERTIFIKA */
  _sm.style.left=Math.max(4,Math.min(e.clientX,innerWidth-230))+"px"; _sm.style.top=Math.max(4,Math.min(e.clientY,innerHeight-90))+"px";
  _sm.querySelector("button[data-ak]").onclick=()=>{ window.open(aktarUrl(r),"_blank"); smKapat(); }; _sm.querySelector("button[data-cf]").onclick=()=>{ smKapat(); cfAc(r); }; /* URUN-KONFIG-CAMFIYAT */
  { const sb2=_sm.querySelector("button[data-sert]"); if(sb2) sb2.onclick=()=>{ smKapat(); sertAc(r); }; } /* URUN-KONFIG-SERTIFIKA */
  document.body.appendChild(_sm); });
document.addEventListener("click",e=>{ if(_sm&&!_sm.contains(e.target)) smKapat(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ smKapat(); cfKapat(); } });
window.addEventListener("scroll",smKapat,true);

/* URUN-KONFIG-SERTIFIKA (20.10.2026, Melih): sağ tık -> "Sertifikalar": Dokümanlar formundaki (tablo dokuman, tür Sertifika)
   bu serinin belgeleri; Görüntüle / İndir = Storage 'dokumanlar' imzalı bağlantı (1 saat); 50 MB üstü -> OneDrive paylaşım klasörü.
   Seri eşlemesi: satırın seri adındaki kod(lar) (78t-a … -> 78t + 78a; "58f Çam / Lareks" -> 58f). Satırın Ürün Rw+Ctr / Hesaplanan-sertifika Uw değerini adında taşıyan belge ★ ile üstte. */
const SERT_OD="https://1drv.ms/f/c/67beba4c65f73a19/IgDZFFLVqDQ9T4RgpLw9iM3FAQPNaSwzfdMuMhNSbxgMAbw?e=Gz3Hbj";
function sertKodlar(r){ const n=String(r&&r.S&&r.S.s||""); const m=/^(\d{2})([a-z])(?:-([a-z]))?/i.exec(n); if(!m) return [];
  const k=[m[1]+m[2].toLowerCase()]; if(m[3]) k.push(m[1]+m[3].toLowerCase()); return k; }
let _SERT=null;
async function sertYukle(){ if(_SERT) return _SERT;
  const {data,error}=await ARB_ACTIVE.from("dokuman").select("nr,ana,aile,seri,seri2,seri3,seri4,ad,dil,tur,gecerlilik,dosya,depo_yolu,boyut").eq("tur","Sertifika").order("nr");
  if(error) throw error; _SERT=data||[];
  /* URUN-KONFIG-SERT-ESLEME (20.10.2026, Melih): açık eşleme tablosu dokuman_cam (belge nr + seri + cam + deneme notu), ör. 68s Ginger raporu 7 cam */
  try{ const q=await ARB_ACTIVE.from("dokuman_cam").select("nr,seri,cam,tip,deger,not_"); window._DCAM=(!q.error&&q.data)?q.data:[]; }catch(e){ window._DCAM=[]; }
  return _SERT; }
(function(){ const st=document.createElement("style"); st.textContent=
  "#sertpan{position:fixed;inset:0;background:rgba(15,30,50,.35);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:40px 10px}"
 +"#sertpan .ic{background:#fff;border-radius:10px;max-width:860px;width:100%;max-height:calc(100vh - 80px);overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.25)}"
 +"#sertpan .bas{position:sticky;top:0;background:#16324f;color:#fff;padding:9px 14px;display:flex;align-items:center;gap:10px;font-weight:700}"
 +"#sertpan .bas span{font-weight:400;color:#c9dcf0;font-size:12px;flex:1}#sertpan .bas button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}"
 +"#sertpan h4{margin:10px 14px 4px;font-size:12.5px;color:#16324f}#sertpan table{border-collapse:collapse;width:100%;font-size:12px}"
 +"#sertpan td{padding:4px 14px;border-bottom:1px solid #eef1f5;vertical-align:top}#sertpan td.ad{white-space:normal}#sertpan td.dl{white-space:nowrap;color:#4a5a6b}"
 +"#sertpan td.bt{white-space:nowrap;text-align:right}#sertpan .yil{color:#0b6b48;font-weight:700}#sertpan .gec{color:#b40000;font-size:11px}"
 +"#sertpan button.sb{border:1px solid #cdd8e4;background:#fff;color:#16324f;border-radius:6px;padding:2px 8px;font-size:11.5px;cursor:pointer;margin-left:4px}"
 +"#sertpan .bos{padding:14px;color:#6b7a89}";
  document.head.appendChild(st); })();
function sertKapat(){ const p=document.getElementById("sertpan"); if(p) p.remove(); }
async function sertAc(r){
  sertKapat(); const kod=sertKodlar(r); const p=document.createElement("div"); p.id="sertpan";
  p.innerHTML='<div class="ic"><div class="bas">Sertifikalar — '+esc(kod.join(", "))+'<span>'+esc(sAd(r))+' · '+esc(r.C.c)+'</span><button type="button" title="Kapat">×</button></div><div class="gv"><div class="bos">Yükleniyor…</div></div></div>';
  p.addEventListener("click",e=>{ if(e.target===p||e.target.closest(".bas button")) sertKapat(); });
  document.body.appendChild(p);
  let L; try{ L=await sertYukle(); }catch(e){ p.querySelector(".gv").innerHTML='<div class="bos">Okunamadı: '+esc(e.message||e)+'</div>'; return; }
  L=L.filter(d=>[d.seri,d.seri2,d.seri3,d.seri4].some(x=>kod.includes(String(x||"").toLowerCase())));
  const ESN=new Map(); (window._DCAM||[]).forEach(x=>{ if((x.seri===r.S.s||(x.seri==="78t-a Side"&&/Side Hung/.test(r.S.s))||(x.seri==="78t-a Top"&&/Top Swing/.test(r.S.s))||kod.includes(String(x.seri||"").toLowerCase()))&&nrmAd2(x.cam)===nrmAd2(r.C.c)) ESN.set(x.nr,x.not_||""); }); /* URUN-KONFIG-SERT-ESLEME */ /* URUN-KONFIG-SERT-ESLEME2 (20.10.2026): seri tam adla da eşleşir (78t-a Side); akustik rapor YALNIZ eşleme tablosundan — addaki dB çoğu raporda Rw, Rw+Ctr değil */
  /* URUN-KONFIG-SERT-CAM (20.10.2026, Melih): yalnız bu camın bu seriyle test edildiği belge(ler) */
  { const Kc=(!r.C.liste&&r.C.db)?r.C:CAM.find(x=>nrmAd2(x.c)===nrmAd2(r.C.c)&&x.ug===r.C.ug)||CAM.find(x=>nrmAd2(x.c)===nrmAd2(r.C.c)); /* URUN-KONFIG-SERT-CAM2 */
    const kapi=/bal\.?door/i.test(r.S.s), dbV=(Kc&&Kc.db)?(Kc.db[r.S.s]??null):null, uwV=(Kc&&Kc.ref&&r.S.uw)?(r.S.uw[Kc.ref]??null):null;
    const nm=d=>String(d.ad||"").toLowerCase(), kapiDok=d=>/balcony|balkon|porte|door|kapı|kapi/.test(nm(d));
    const ses=d=>dbV!=null&&/(akusti|acousti|acoustique|db)/.test(nm(d))&&new RegExp("(^|[^0-9])"+dbV+"\\s*db").test(nm(d));
    const uwOf=d=>{ const m=/u[wf]\s*=\s*([0-9]+[.,][0-9]+)/.exec(nm(d)); return m?parseFloat(m[1].replace(",",".")):null; };
    const isiAday=L.filter(d=>uwV!=null&&uwOf(d)!=null&&Math.abs(uwOf(d)-uwV)<=0.035&&kapiDok(d)===kapi);
    const enY=isiAday.length?Math.min(...isiAday.map(d=>Math.abs(uwOf(d)-uwV))):null;
    L=L.filter(d=>ESN.has(d.nr)||isiAday.some(x=>x===d&&Math.abs(uwOf(d)-uwV)<=enY+0.0005));
    if(!L.length&&(dbV!=null||uwV!=null)){ p.querySelector(".gv").innerHTML='<div class="bos">Bu cam bu seriyle test edilmiş ('
      +[dbV!=null?'Ürün Rw+Ctr '+esc(dbV)+' dB':'',uwV!=null?'Uw '+String(uwV).replace(".",","):''].filter(Boolean).join(' · ')
      +'), ancak raporu Dokümanlar\'da bulunamadı.</div>'; return; } /* URUN-KONFIG-SERT-CAM2 */
    if(!L.length){ p.querySelector(".gv").innerHTML='<div class="bos">Bu cam bu seriyle test edilmemiş; sertifikası yok.'
      +(r.dbK?'<br>Ürün Rw+Ctr değeri ('+esc(r.db)+' dB) şu sertifika camından alındı: <b>'+esc(r.dbK.c)+'</b>'+(r.dbS?' ('+esc(r.dbS)+' sertifikası)':'')+'.':(r.dbS?'<br>Ürün Rw+Ctr değeri ('+esc(r.db)+' dB) '+esc(r.dbS)+' sertifikasından (68s-78s-90s yakın detay).':''))
      +(r.est&&r.uw!=null?'<br>Uw değeri ('+String(r.uw).replace(".",",")+') aynı Ug\'li referans camın sertifikasından.':'')+'</div>'; return; } }
  if(!L.length){ p.querySelector(".gv").innerHTML='<div class="bos">Bu seri için Dokümanlar\'da sertifika yok.</div>'; return; }
  const ad=d=>String(d.ad||"").toLowerCase();
  const grup=d=>/(akusti|acousti|ac.ustique|\bdb\b|\d\s*db)/.test(ad(d))?"Ses (Rw+Ctr)":(/(uw|uf|uc|therm|termal|ısı|isi)/.test(ad(d))?"Isı (Uw)":(/(air|hava|water|su |wind|rüzgar|luft|eau|vent)/.test(ad(d))?"Hava - Su - Rüzgar":"Diğer"));
  const dbS=r.db!=null?String(r.db):null; const uwv=(typeof uwHesap==="function"?uwHesap(r.S,r.C):null);
  const yil=d=>{ const n=ad(d).replace(/\s+/g,""); if(dbS&&grup(d)==="Ses (Rw+Ctr)"&&new RegExp("(^|[^0-9])"+dbS+"db").test(n)) return true;
    return false; };
  const DIL=["Türkçe","İngilizce","Fransızca","Almanca","İtalyanca"]; const di=d=>{ const i=DIL.indexOf(d.dil); return i<0?9:i; };
  const SIRA=["Ses (Rw+Ctr)","Isı (Uw)","Hava - Su - Rüzgar","Diğer"];
  const by={}; L.forEach(d=>{ (by[grup(d)]=by[grup(d)]||[]).push(d); });
  const bugun=new Date(); bugun.setHours(0,0,0,0);
  let h=""; SIRA.filter(g=>by[g]).forEach(g=>{ const A=by[g].sort((a,b)=>((yil(b)?1:0)-(yil(a)?1:0))||String(a.ad).localeCompare(String(b.ad),"tr",{numeric:true})||di(a)-di(b));
    h+='<h4>'+g+' <span style="font-weight:400;color:#8a97a4">('+A.length+')</span></h4><table>'+A.map(d=>{
      const gec=d.gecerlilik&&new Date(d.gecerlilik+"T00:00:00")<bugun;
      return '<tr><td class="ad">'+(ESN.has(d.nr)?'<span class="yil" title="Bu cam bu seriyle bu raporda test edildi">★ </span>':'')+esc(d.ad)+(ESN.get(d.nr)?' <span class="yil" style="font-weight:600">· '+esc(ESN.get(d.nr))+'</span>':'')+(gec?' <span class="gec">süresi geçmiş</span>':'')+'</td><td class="dl">'+esc(d.dil||"")+'</td>'
        +'<td class="bt">'+(d.depo_yolu?'<button type="button" class="sb" data-g="'+d.nr+'">Görüntüle</button><button type="button" class="sb" data-i="'+d.nr+'">İndir</button>'
          :'<button type="button" class="sb" data-o="'+d.nr+'" title="50 MB üstü: OneDrive klasöründen">OneDrive</button>')+'</td></tr>'; }).join("")+'</table>'; });
  h+='<div class="bos" style="font-size:11.5px">Yalnız bu camın bu seriyle test edildiği sertifikalar (URUN-KONFIG-SERT-CAM). Kaynak: <a href="../dokumanlar/" target="_blank">Dokümanlar</a>.</div>';
  p.querySelector(".gv").innerHTML=h;
  p.querySelector(".gv").addEventListener("click",async e=>{ const b=e.target.closest("button.sb"); if(!b) return;
    const nr=+(b.dataset.g||b.dataset.i||b.dataset.o); const d=L.find(x=>x.nr===nr); if(!d) return;
    if(b.dataset.o){ window.open(SERT_OD,"_blank","noopener"); try{ await navigator.clipboard.writeText(d.dosya); }catch(_){} return; }
    const w=b.dataset.g?window.open("about:blank","_blank"):null;
    const {data,error}=await ARB_ACTIVE.storage.from("dokumanlar").createSignedUrl(d.depo_yolu,3600,b.dataset.i?{download:d.dosya}:undefined);
    if(error||!data){ if(w) w.close(); alert("Dosya açılamadı: "+((error&&error.message)||"")); return; }
    if(w) w.location=data.signedUrl; else location.href=data.signedUrl; });
}
document.addEventListener("keydown",e=>{ if(e.key==="Escape") sertKapat(); });
