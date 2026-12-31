// HATA-DEFTERI: Teklif Hazırlama'daki saf işlevler, eskiden hata veren örneklerle (repo kökünde: node kod/denetim/form_test.js)
const fs=require("fs"), t=fs.readFileSync("app/soum/index.html","utf8"); const H=[];
const al=ad=>{ const m=t.match(new RegExp("^\\s*function "+ad+"\\(.*$","m")); if(!m) throw Error(ad+" bulunamadı"); return m[0]; };
try{
  const HDR=eval(t.match(/const HDR=(\/.*?\/);/)[1]);
  if(!HDR.test("1290mm x 2760.011mm")) H.push("pencad-raporu: ondalıklı ölçü okunmuyor (Ronceray poz 14)");
  if(!/\/\^toplam\/i/.test(t)) H.push("pencad-raporu: TOPLAM satırı büyük harfle tanınmıyor (Denfert)");
  const oneri=(S,Y)=>JSON.parse(new Function("S","Y","const syEkL=()=>[],syOpsDolu=()=>[];"+al("claudeSayimOneri")+";return claudeSayimOneri(Y);")(S,Y));
  let r=oneri({sayim:[{poz:"F1",kat:"R+1",bina:"A",db:""}]},[{poz:"F1",kat:"R+1",bina:"A",db:"35",adet:2}]);
  if(r[0].db!=="35") H.push("sayim-db-silindi: tabloda dB boşken önerideki dB siliniyor (Villejuif MLE)");
  r=oneri({sayim:[{poz:"F1",kat:"R+1",bina:"A",db:"32"}]},[{poz:"F1",kat:"R+1",bina:"A",db:"30",adet:2}]);
  if(r[0].db!=="32") H.push("sayim: çalışanın yazdığı dB öneriyle eziliyor");
  // GONDERIM-ONCESI (31.12.2026): Eversleigh «to be confirmed» / «not specified» notlarıyla müşteriye gitmek üzereydi
  const ga=new Function(t.match(/const ACIK_RE=.*$/m)[0]+"\n"+al("gonderimAcik")+";return gonderimAcik;")(), nt=(d,en,fr)=>({durum:d,en,fr});
  if(ga([nt("bekliyor","x"),nt("onaylandi","our offer includes glazing bars, to be confirmed on drawings"),nt("duzeltildi","spacer colour not specified"),nt("eklendi","","classement AEV non précisé dans la fiche")]).length!==4) H.push("gonderim-oncesi: açık aykırılık yakalanmıyor");
  if(ga([nt("cikarildi","to be confirmed"),nt("onaylandi","You requested 22 mm bars; our offer includes 22 mm bars.","Vous avez demandé 10 ans ; notre offre prévoit 7 ans.")]).length) H.push("gonderim-oncesi: kesin not açık sayılıyor");
  // PGD uyarıları (PGD-DAIRE-SIRA): Orly 8A poz 185/136, 8D D.5.26 ve D.4.24
  const g=fs.readFileSync("app/pgd/index.html","utf8"), kes=(a,b)=>g.slice(g.indexOf(a),g.indexOf(b,g.indexOf(a)));
  const dk=new Function(kes("function daireKat(","\nfunction ")+"\n"+kes("function katSira(","\nfunction ")+";return daireKat;")();
  const pr=(p,k,d,m,h)=>({"POZ NO":p,KAT:k,"DAİRE":d,"BİNA":"D","MÜŞTERİ POZ NO":m,MAHAL:h}), al2=S=>dk(S).map(u=>u.alan+":"+u.poz).join();
  if(!/DAİRE-KAT:185/.test(al2([1,2,3].map(p=>pr(p,"R+4","B.4.15","")).concat(pr(185,"R+5","B.4.15",""))))) H.push("pgd: daire-kat farkı uyarılmıyor");
  if(al2([pr(136,"R+2","B.2.8","type01 / 8A2.1.136")])!=="POZNO-KAT:136") H.push("pgd: müşteri poz no-kat farkı uyarılmıyor");
  if(!/DAİRE-SIRA/.test(al2([pr(1,"R+4","D.4.25",""),pr(2,"R+5","D.5.27","")]))) H.push("pgd: atlanan daire uyarılmıyor");
  if(!/ODA-SIRA/.test(al2(["CHAMBRE4","CHAMBRE 2","CHAMBRE1"].map((h,i)=>pr(i+1,"R+4","D.4.24","",h))))) H.push("pgd: atlanan oda uyarılmıyor");
  if(al2([pr(1,"R+4","D.4.24","","Chambre 1"),pr(2,"R+4","D.4.24","","Chambre 2"),pr(3,"R+4","D.4.25","","Séjour")])) H.push("pgd: doğru satıra uyarı çıkıyor");
  const yf=new Function(kes("function yukFark(","\nasync function ")+";return yukFark;")(), yr=(p,a,b)=>({"POZ NO":p,"REPER NUMARASI":"F-04","NET BETON YÜKSEKLİĞİ":a,"DOĞRAMA YÜKSEKLİĞİ":b});
  r=yf([yr(332,1240,"1170"),yr(352,"1240",1170),yr(9,1240,1240),yr(10,"",1170)]); if(r.length!==1||r[0].poz!=="332, 352") H.push("pgd: yükseklik farkı tip başına tek satır uyarılmıyor (Orly 2,5 F-04)");
  if(yf([yr(332,1240,1170)],{"F-04|1240|1170":{}}).length) H.push("pgd: «Doğru» denen yükseklik farkı yeniden çıkıyor");
  if(yf([yr(332,1300,1170)],{"F-04|1240|1170":{}}).length!==1) H.push("pgd: ölçü değişince yükseklik farkı yeniden çıkmıyor");
  // CAM-KAPI (31.12.2026): Sayım'da cam, kat/yangın/lamine şartlarıyla da denetlenir; elle yazılan cam değişmez
  if(!/tk_cam_satir/.test(t)||!/EK=await syCamSart\(w,L\)/.test(t)) H.push("sayim-cam: RDC, yangın ve lamine şartları denetlenmeden cam yazılıyor");
  // URUN-KONFIG-SABIT (30.12.2026): sabit pencerede 78t/78a sınırı 60 mm, kanatta değişmez
  const ss=fs.readFileSync("app/seri-secim/index.html","utf8"), sm=v=>new Function("$",ss.match(/function sMax\(S\)[^\n]*/)[0]+";return sMax;")(()=>({value:v})), s78={max:46,maxNot:"Sabit 60 / Kanat 46 mm"};
  if(sm("pencere")(s78)!==46||sm("sabit")(s78)!==60||sm("sabit")({max:54})!==54) H.push("urun-konfig: sabit pencere cam sınırı yanlış");
  // CAM-FR-PARANTEZ (31.12.2026): Fransızca cam adında kaplama kodu bölünmez (Melike Hanım, N(70 / 37))
  { const a=t.indexOf("function camFr("), cf=new Function(t.slice(a,t.indexOf("function camEn(",a))+";return camFr;")();
    if(cf("44.2 Solar Low-e N(70/37) / 16 Ar-We / 4 Temper, Ug=1,0")!=="44.2 Solar N(70/37) / 16 / 4 Temper FE, Argon, Warmedge, \nUg= 1,0"||cf("44.2 Satine / 16 Ar-We / 4 Temper Low-e").indexOf("44.2 Satine / 16 / 4 Temper FE")!==0) H.push("cam-fr: Fransızca cam adı yanlış"); }
  // CAM-PENCAD-AD (31.12.2026): formda cam Pencad adıyla görünür, onay anahtarı değişmez
  { const a=t.indexOf("function pgAd("), g=new Function("S","pgNo",t.slice(a,t.indexOf("\n",t.indexOf("function pgGrup(",a)))+";return pgGrup;")({poz:[{camFr:"44.2 Solar FE",camPdf:"44.2 Solar Low-e"},{camFr:"elle",camElle:1,camPdf:"x"}]},i=>i)({k:"cam",al:p=>p.camFr});
    if(g[0].ad!=="44.2 Solar Low-e"||g[0].vK!=="v|cam|44.2 Solar FE"||g[1].ad!=="elle") H.push("cam-ad: formda cam Pencad adıyla görünmüyor ya da onay anahtarı değişti"); }
  // CAM-KAL-YUVARLA (31.12.2026): kalınlık tam sayıya yuvarlanıp sınırla karşılaştırılır
  const as=ss.match(/asim:(sMax\(S\)!=null[^,/]*)/), af=as&&new Function("sMax","S","C","return "+as[1]);
  if(!af||af(()=>42,{},{k:42.06})||af(()=>42,{},{k:42.28})||!af(()=>42,{},{k:42.5})||af(()=>42,{},{k:null})) H.push("urun-konfig: cam kalınlığı yuvarlanmadan karşılaştırılıyor");
  // YD-BANT-CIP (29.12.2026): uyarılar başlıkta düğme; 0 olan görünmez; başka yere (ör. «Son bırakılanlar») tıklanınca kapanır
  const yz=fs.readFileSync("app/yazisma.js","utf8");
  if(/body\.insertBefore\(bant/.test(yz)) H.push("yd-bant: uyarı gövdeye bant olarak ekleniyor (cipYap kullanınız)");
  const dg=new Function("SRP","sruPrj","cipTus",yz.match(/var dg=function\(k[^\n]*/)[0]+";return dg;")(null,()=>1,()=>"DÜĞME");
  if(dg("sorulmadi","","",[],"")!==""||dg("soruldu","","",[1],"")!=="DÜĞME") H.push("yd-bant: sayısı 0 olan soru düğmesi görünüyor");
  // YD-SORU-HATIRLAT (30.12.2026): cevapsız soruda «Hatırlat» taslak açar, kendiliğinden göndermez
  if(/"Sorulmadı olarak geri al"/.test(yz)||!/b\("hatirlat","Hatırlat"/.test(yz)||!/b\("gerek_yok","Gerek kalmadı"/.test(yz)) H.push("yd-soru: cevapsız soru düğmeleri değişmiş");
  if(/islem:"gonder"/.test((yz.match(/if\(d\.srd==="hatirlat"\)[\s\S]*?YD-SORU-HATIRLAT/)||[""])[0])) H.push("yd-soru: «Hatırlat» mail gönderiyor");
  if(!/cipKap\(null\); \},true\)/.test(yz)) H.push("yd-bant: «Son bırakılanlar» açılınca uyarı listesi açık kalıyor");
  if(["1","2"].some(n=>!/id="yd-uyari"/.test(fs.readFileSync("app/satis-yd"+n+"/index.html","utf8")))||!/getElementById\("yd-uyari"\)/.test(yz)) H.push("yd-bant: uyarı düğmelerinin yeri (yd-uyari) kaybolmuş");
  if(["1","2"].some(n=>/karışık p\.b/.test(fs.readFileSync("app/satis-yd"+n+"/index.html","utf8")))) H.push("yd-bant: proje sayısı · net özeti başlığa geri gelmiş");
  global.window=globalThis; require("../../app/cam_kural.js"); [["4 / 16 Ar-We / 4 Low-e",760,2160,5],["4 / 16 Ar-We / 4 Low-e",990,1240,0],["44.2 / 16 / 44.2",2400,3000,66],["66.2 / 16 / 66.2",2400,3000,0],["6 / 16 / 6",2300,3000,0],["6 / 16 / 6",2400,3000,66],["6 / 8 / 6",1000,2600,12]].forEach(([a,w,h2,b])=>{ const x=camBoyut(a,w,h2); if(b?!x||!new RegExp("\\b"+b+"\\b").test(x.ger):x) H.push("cam-kalınlaştırma: "+a+" "+w+"×"+h2+" yanlış değerlendiriliyor (CAM-KALINLASTIRMA)"); });
  // CAM-KISA-KENAR (#82): kısa kenar < 700 mm → uzun kenar sınırı yok, alan sınırı var
  [["44.2 / 14 Ar-We / 4 Temper Low-e",458,2199,0],["4 / 16 Ar-We / 4 Low-e",362,2107,0],["4 / 16 Ar-We / 4 Low-e",699,2300,0],["4 / 16 Ar-We / 4 Low-e",700,2300,5],["4 / 16 Ar-We / 4 Low-e",859,2104,5],["6 / 16 / 6",690,3400,0],["3 / 16 / 3",690,2300,4],["4 / 16 / 4",690,3900,66]].forEach(([a,w,h2,b])=>{ const x=camBoyut(a,w,h2); if(b?!x||(b===66?x.t!==4:!new RegExp("\\b"+b+"\\b").test(x.ger)):x) H.push("cam-kısa-kenar: "+a+" "+w+"×"+h2+" yanlış değerlendiriliyor (CAM-KISA-KENAR)"); });
  // KANAT-SINIR
  [["tek",900,2200,90,{},null],["tek",1597,2021,103,{},"mammut"],["tek",984,2482,150,{},"mammut"],["tek",984,2482,150,{mam:1},null],["cift",1140,2220,124,{},"dt160"],["tek",1000,2700,90,{},"mammut"],["cift",1500,1500,90,{},"mammut"],["tek",1520,3590,173,{},"yok"],["tek",258,2485,23,{},null],["tek",258,2485,23,{min:1},"yok"],["tek",1200,700,25,{min:1},null],["tek",1400,700,25,{min:1},"yok"],["vasistas",2300,1100,70,{},null],["vasistas",1217,1570,78,{},"yok"],["hbsb",2000,2600,180,{araba:200},null],["hbsb",2000,2600,230,{araba:200},"yok"],["pas",1200,2200,120,{seri:"68s"},"yok"],["pas",1200,2200,120,{seri:"78s"},null],["giyotin",1000,1900,40,{},"yok"]].forEach(([k,e,b,kg,o,s])=>{ const x=kanatSinir(k,e,b,kg,o); if((x?x.seviye:null)!==s) H.push("kanat-sınır: "+k+" "+e+"×"+b+" "+kg+" kg → "+(x?x.seviye:null)+", beklenen "+s+" (KANAT-SINIR)"); });
  if(Math.abs(kanatKg("44.2 / 16 / 44.2",1000,2200)-90)>4) H.push("kanat-sınır: ağırlık yanlış "+kanatKg("44.2 / 16 / 44.2",1000,2200));
  { const k=new Function("nrmTxt","disaMi","window","kanatSinir","kanatKg",t.slice(t.indexOf("function kanatOlUyari("),t.indexOf("function camOlListe("))+";return kanatOlUyari;")(x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i"),p=>/^78[ta]/.test(p.seri),globalThis,kanatSinir,kanatKg), g=(en,cw,ch)=>({kl:[{en,cw,ch}]}), c="4 / 16 / 4";
    [["büyük kanat",{seri:"68s",acPdf:"T.K. Tek Açılım-SAĞ",camPdf:c,gs:g("Side Hung window",1467,1891)},1],["kepenk",{seri:"Kepenk",acPdf:"",camPdf:c,gs:g("Side Hung window",1467,1891)},0],["dışa açılım",{seri:"78t",acPdf:"Side Hung",camPdf:c,gs:g("Side Hung window",1467,1891)},0],["HBSB üst sabit",{seri:"68s Hebeschiebe",acPdf:"D SEMA HBSB - SAĞ",camOl:[{ad:c,w:2900,h:400}]},0],["PAS üst vasistas",{seri:"78s",acPdf:"PAS, Vasistas Üst",camOl:[{ad:c,w:900,h:400}],gs:g("Tilt window",900,400)},0],["karolaj bölünmesi",{seri:"68s",acPdf:"T.K. Tek Açılım",camPdf:c,gs:g("Side Hung window",128,2355)},0]].forEach(([a,p,b])=>{ if(k(p).length!==b) H.push("kanat-uyarı: "+a+" → "+JSON.stringify(k(p))+" (KANAT-SINIR)"); }); }
  // FR-GUVENLIK-CAMI (#83)
  { const fg=(ad,o)=>camGuvenFr(ad,o).length; [["44.2 / 16 Ar-We / 4 Low-e",{rdc:1},1],["44.2 / 16 Ar-We / 44.2 Low-e",{rdc:1},0],["44.2 / 16 Ar-We / 6 Temper Low-e",{rdc:1},0],["6 Temper / 16 / 6 Temper",{rdc:1},0],["44.2 / 16 / 4",{alt:1,alan:1},0],["44.1 / 16 / 4",{alt:1,alan:1},1],["6 Temper / 16 / 6 Temper",{alt:1,alan:1},1],["44.2 / 16 / 4",{alt:1,alan:2.4},1],["55.2 / 16 / 4",{alt:1,alan:2.4},0],["44.2 / 16 / 4",{dolasim:1},1],["44.2 / 12 / 4 / 12 / 44.2",{rdc:1},0],["44.2 / 16 / 4",{},0],["44.6 Satine Low-e / 16 Ar-We / 16 EI30 Fire Proof (PF 1/2h)",{rdc:1},0]].forEach(([a,o,b])=>{ if(fg(a,o)!==b) H.push("fr-güvenlik: "+a+" "+JSON.stringify(o)+" → "+fg(a,o)+", beklenen "+b); });
    const F=new Function("nrmTxt","esc","window",["frGuvMi","frGuvYer","frGuvPoz","frGuvListe"].map(al).map((x,i)=>i===2?t.slice(t.indexOf("function frGuvPoz("),t.indexOf("function frGuvListe(")):x).join("\n")+";return {frGuvMi,frGuvYer,frGuvListe};")(x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i"),x=>x,globalThis);
    if(F.frGuvMi("GB","fr")||F.frGuvMi("CH","fr")||!F.frGuvMi("FR","du")||!F.frGuvMi("","fr")) H.push("fr-güvenlik: ülke yanlış");
    const Y=k=>F.frGuvYer({kat:k}); if(!Y("RDC").rdc||!Y("N00").rdc||!Y("RDC–R+4").rdc||Y("R+10").rdc||!Y("R+10").ust||Y("").ust||Y("SS").ust) H.push("fr-güvenlik: kat yanlış okunuyor");
    if(F.frGuvYer({tip:"Fenêtre 2V sur allège"}).alt||!F.frGuvYer({tip:"Fenêtre 2V + allège vitrée fixe"}).alt) H.push("fr-güvenlik: dolu allège cam sayılıyor");
    const q={no:1,kod:"F1",camPdf:"44.2 / 16 / 4"}; if(F.frGuvListe([[q,{kat:"RDC"}],[q,{kat:"RDC"}],[q,{kat:"R+1"}]]).length!==1) H.push("fr-güvenlik: uyarı tek satırda toplanmıyor"); }
  // YANGIN-CAM-1B1 (31.12.2026)
  { const n=(a,o)=>camYangin(a,o).length, k={kapi:1}, c={cift:1}; [["44.2 / 16 Ar-We / 16 EI30 Fire Proof",k,0],["6 Temper / 14 / 16 Contraflam-30",k,0],["6 / 16 Ar-We / 16 EI30 Fire Proof",k,1],["44.2 / 12 Ar-We / 17 Pyrobel-16 EI30",k,1],["44.2 / 12 Ar-We / 17 Pyrobel-16 EI30",c,0],["44.2 / 12 Ar-We / 17 E30 Fire Proof",k,1],["44.2 / 16 / 27 Pyrobel-25 EI60",k,0],["16 EI30 Fire Proof / 16 / 44.2",k,1],["44.2 / 16 / 8 Pyrobelite 7 EW30",c,1],["46.2 / 16 / 6 EW30 Fire Proof (1/2h), Argon",k,1],["44.2 / 16 / 11 Contraflam Door Lite",k,1],["44.2 / 16 / 4",k,0],["6 / 16 / 16 EI30 Fire Proof",{},0]].forEach(([a,o,b])=>{ if(n(a,o)!==b) H.push("yangın-1b1: "+a+" "+JSON.stringify(o)+" → "+n(a,o)+", beklenen "+b); });
    const N=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i"), p1={no:1,kod:"A",camPdf:"44.2 / 12 / 17 E30 Fire Proof"}, p2={no:2,kod:"B",camPdf:"6 / 16 / 16 EI30 Fire Proof"}, Y=new Function("nrmTxt","window","S","uwKapi","camYangin",al("frGuvYer")+"\n"+t.slice(t.indexOf("function yngListe("),t.indexOf("function yngKayit("))+";return yngListe;")(N,globalThis,{poz:[p1,p2]},()=>false,camYangin);
    if(Y([[p1,{seri:"Giriş kapısı"}],[p2,{kat:"R+1"}]],true).length!==1||Y([[p2,{kat:"RDC"}]],true).length!==1||Y([[p2,{kat:"RDC"}]],false).length) H.push("yangın-1b1: kapı ya da Fransa RDC ayrımı yanlış");
    if(!/uyarilar:yngKayit\(\)/.test(t)||!/v\.uyarilar/.test(fs.readFileSync("app/projeler/index.html","utf8"))) H.push("yangın-1b1: uyarı proje penceresine gitmiyor"); }
  if(/style="[^"]*max-height[^"]*;columns:\d/.test(t)) H.push("gizli-poz: max-height + columns kutusu fazla satırı sağa taşırıp gizler (SOUM-261229-AYK-POZ); grid kullanınız");
  // YAZISMA-KOVA / YAZISMA-COK-REF (30.12.2026, Crimée #1188): yazisma/ yolu tk-arsiv kovasından okunur; «11297 / 11300» iki PDF'e dağılabilir
  { const my=fs.readFileSync("kod/edge_functions/musteri-yazisma/index.ts","utf8"), td=fs.readFileSync("kod/edge_functions/teklif-degerlendir/index.ts","utf8");
    const kb=new Function("yol","return "+my.match(/const kovaBul = \(yol: string\) => (.*);/)[1]); if(kb("yazisma/338/x/a.pdf")!=="tk-arsiv"||kb("pdf/1_a.pdf")!=="soum-teklif"||!/YAZISMA-KOVA/.test(td)) H.push("yazisma-kova: elle arşivlenen teklif PDF'i yanlış kovadan okunuyor");
    const rv=new Function("tx","p","return "+my.match(/const refVar = \(tx: string, p: string\) => (.*);/)[1]); if(!rv("REF 11297\nPROJET","11297")||!rv("x 11601 - 3 y","11601 -3")||rv("REF 112970","11297")||rv("REF 11297","11300")) H.push("yazisma-cok-ref: çok referanslı teklif eklerde bulunamıyor");
    if(!/kalan\.size < RP\.length\) throw/.test(my)||!/YAZISMA-ES-PDF/.test(td)||!/pdf === false && !eski\.sonuc\.kova/.test(td)) H.push("yazisma-es-pdf: iki PDF'li teklif eksik PDF'le gidebiliyor ya da PDF okunmadan değerlendiriliyor");
    if(!/if \(!K\.pdfVar\) return \{ durum: "yapilamadi"/.test(td)) H.push("ikinci-pdfsiz: ikinci okuma teklif PDF'i okunmadan sonuç veriyor");
    /* YAZISMA-YANIT-TASINMIS / YAZISMA-IC-ALINTI (31.12.2026, 15GA Petit) */
    if(/messages\/\$\{b\.yanit_graph_id\}/.test(my)||!/yid = await mesajBul\(/.test(my)||!/yanit_internet_id:CUR\.yanitIid/.test(yz)) H.push("yazisma-yanit-tasinmis: klasörü değişen maile yanıt 404 veriyor");
    if(!/icDeneme\(\{ to: \[q\.kimden/.test(my)||/y\.graph_id&&y\.conversation_id===x\.conversation_id/.test(yz)) H.push("yazisma-ic-alinti: şirket içi mail müşteriye alıntılanabiliyor");
    if(!/m\.isDraft\) return false/.test(my)||!/hasAttachments,isDraft"/.test(my)) H.push("yazisma-taslak: Outlook taslağı gelen mail sayılıyor"); }
  // SOUM-261230-PANJUR-MOTOR / KANAT-OKU (Aulnay 11663, 33 Rodier 11666)
  { const pv=new Function(al("panjurVar")+";return panjurVar;")(); [["","CK-PJ-12 Geplast",true],["Motorlu Geplast","CK-PJ-1",null],["Panjur Var","",true],["Panjur Yok","-PJ-",false],["","",false]].forEach(([a,m,b])=>{ if(b!==null&&!!pv(a,m)!==b) H.push("panjur-motor: «"+a+"» / «"+m+"» yanlış okunuyor"); });
    const YF=require("../../app/soum/yaklasik_fiyat.js"), KC=require("../../app/soum/kendi_cizim.js"), tp=(x,L,H2)=>{ const c=YF.cozumle({poz:"X",tip:x,L:L,H:H2,acilim:""},{}); return c.kisi||KC.yapi(c).kanat+"/"+KC.yapi(c).sabit; };
    if(tp("F bois 2 OF",1550,2370)!=="2/0"||tp("PF bois 1 fixe + 2 OF",2380,2280)!=="2/1"||tp("Fenêtre 1 vantail OF",900,1500)!=="1/0"||!/sığmıyor/.test(tp("F bois 4 OF asym.",1550,2750))) H.push("kanat-oku: «n OF» tipi yanlış kanat sayısıyla okunuyor");
    if(!/SOUM-261230-E30-SOLAR/.test(t)) H.push("e30-solar: solar kaplamalı E30 camlar alternatiflerde yok"); }
  // SOUM-261231-PENCAD-FARK (Villejuif MLE F1.B-OPALE, F9; Aulnay F01; Pedro 90f)
  { const YF=require("../../app/soum/yaklasik_fiyat.js"), f=(r,p,ps)=>YF.farkBul(Object.assign({L:"900",H:"2500"},r),[p],ps||"").map(x=>x.k).join(), P=(ac,s)=>({acPdf:ac,seri:s||"68s"});
    [[{tip:"Fenêtre 1V OF + allège fixe, dépoli",seri:"68s"},P("T.K.Çift Açılım-SAĞ"),"","acilim"],[{tip:"Fenêtre 1V OF + allège fixe",seri:"68s"},P("T.K. Tek Açılım-SAĞ"),"",""],[{tip:"Fenêtre 2 vantaux",acilim:"İçe – OB 1 kanat + OF 1 kanat",seri:"68s"},P("Fr. Aktif -Çift Açılım SAĞ"),"",""],
     [{tip:"Fenêtre 1V OF",seri:"68s"},P("13 AKS T.K. Tek Açılım-SAĞ","78s"),"","seri"],[{tip:"Fenêtre 1V OF"},P("13 AKS T.K. Tek Açılım-SAĞ","78s"),"68s-78s",""],[{tip:"Fenêtre 1V OF"},P("T.K. Tek Açılım-SAĞ","78s"),"68s","seri"],[{tip:"90f"},P("13 AKS T.K. Tek Açılım-SAĞ","90s"),"78a",""],[{tip:"Fenêtre 1V OF",seri:"68f"},P("T.K. Tek Açılım","58f"),"",""]].forEach(([r,p,ps,b],n)=>{ if(f(r,p,ps)!==b) H.push("pencad-fark: örnek "+(n+1)+" «"+f(r,p,ps)+"» (beklenen «"+b+"»)"); });
    if((t.match(/revEksik\(\)\|\|pcFarkDur\(\)\|\|notDur\(\)/g)||[]).length!==2) H.push("pencad-fark: PDF ya da Excel farkı denetlemeden oluşuyor"); }
  // TK-DOSYA-TARAYICI
  { const td=fs.readFileSync("app/tk_dosya.js","utf8"), F=new Function(td.slice(td.indexOf("  function agacKur("),td.indexOf("  function tarayici("))+";return {agacKur,icinde};")(); const D=[{klasor:"ETÜT/02-01 Reperaj"},{klasor:"ETÜT/02-01 Reperaj/P1"},{klasor:"ETÜT/02-01 Reperaj2"},{klasor:""}], K=F.agacKur(D);
    if(K.n!==4||K.alt["ETÜT"].n!==3||D.filter(d=>F.icinde(d,"ETÜT/02-01 Reperaj")).length!==2) H.push("dosya-tarayici: klasör süzgeci yanlış");
    // TK-KLASOR-SABLON: boş klasör ağaçta görünür, sayı şişmez
    const K2=F.agacKur(D,["ETÜT/02-01 Reperaj","ETÜT/02-04 Üretim Resmi/Part-1"]); if(K2.n!==4||K2.alt["ETÜT"].n!==3||!K2.alt["ETÜT"].alt["02-04 Üretim Resmi"].alt["Part-1"]||!/data-gen/.test(td)||!/data-dar/.test(td)) H.push("klasor-sablon: boş klasörler ağaçta yok"); }
  // TK-TARAYICI-5: arşiv ve zip içi listede gizli, aramada ad / no / uzantı, yalnız Etüt klasörüne sürükleme; PGD-LISTE-DAR
  { const td=fs.readFileSync("app/tk_dosya.js","utf8"), F=new Function(td.slice(td.indexOf("  function agacKur("),td.indexOf("  function tarayici("))+";return {agacKur,gorunur,bul,zipIci,yukHedef};")(), P="ETÜT/02-02 PGD", D=[{id:1,ad:"Plan İç.PDF",uzanti:"pdf",klasor:P},{id:2,ad:"b.pdf",klasor:P+"/0-Arşiv",dokuman_no:"AR-7"},{id:3,ad:"z.zip",uzanti:"zip",klasor:P},{id:4,ad:"c.dwg",klasor:P+"/z",zip_id:3},{id:5,ad:"d.dwg",klasor:P+"/y",zip_id:99}], n=x=>x.map(d=>d.id).join(), K=F.agacKur(D), z=F.zipIci(D);
    if(n(F.gorunur(D,null))!=="1,3,4,5"||n(F.gorunur(D,P+"/0-Arşiv"))!=="2"||K.n!==4||K.alt["ETÜT"].alt["02-02 PGD"].alt["0-Arşiv"].n!==1) H.push("tarayici-5: arşivdeki doküman klasöre basılmadan listede");
    if(n(D.filter(z))!=="4") H.push("tarayici-5: zip içi listede ya da zip'i olmayan dosya gizli"); if(n(F.bul(D,"plan ic"))!=="1"||n(F.bul(D,"ar-7"))!=="2"||n(F.bul(D,".zip"))!=="3") H.push("tarayici-5: arama yanlış");
    const E=[{ad:"02-02 PGD"},{ad:"00-Teknik Dökümanlar"}]; if(F.yukHedef(P+"/Part-1",E)!==P+"/Part-1"||F.yukHedef(P+"/0-Arşiv",E)||F.yukHedef("",E)||F.yukHedef("İlk temas",E)||F.yukHedef("00-Teknik Dökümanlar",E)!=="00-Teknik Dökümanlar") H.push("tarayici-5: sürükleme hedefi yanlış"); }
  // PGD-SATIR-TEK: her hücre tek satır, sığmayan içerik hücrede kaydırılır
  { const p=fs.readFileSync("app/pgd/index.html","utf8"), s=p.slice(p.indexOf("return '<tr data-id="),p.indexOf('Kayıt yok.')); if(!/\.hk\{height:22px;[^}]*white-space:nowrap;overflow-x:auto/.test(p)||(s.match(/<td/g)||[]).length-1!==(s.match(/hk\(/g)||[]).length) H.push("pgd-satir: liste satırı uzuyor ya da hücre kaydırılmıyor"); }
  // PGD-PENCERE-DAR: part PGD'sinde yazışma notu asıl proje adıyla aranır; proje adı pencereyi, Kaynak dosyayı açar
  { const p=fs.readFileSync("app/pgd/index.html","utf8"), s=p.indexOf("function anaAd(p)"), f=new Function(p.slice(s,p.indexOf("\n",s)).replace(/\/\*.*$/,"")+";return anaAd;")(); if(f({proje:"Orly Valophis 8A 8D — 8A"})!=="Orly Valophis 8A 8D"||f({proje:"GS Daumesnil"})!=="GS Daumesnil"||/ARB_YNOT\.(panel\(el,|notlar\()p\.proje/.test(p)) H.push("pgd-part-not: part PGD'sinde yazışma notları boş kalıyor"); if(!/data-ac="'\+p\.id/.test(p)||!/data-ky=/.test(p)||!/id="pd-prj"/.test(p)) H.push("pgd-pencere: proje adı, Kaynak ya da Proje bağlantısı yok"); }
  // TK-TOPLU-INDIR: ZIP içinde aynı ad çakışmaz; geçersiz karakter kalmaz
  { const td=fs.readFileSync("app/tk_dosya.js","utf8"), z=new Function(td.slice(td.indexOf("  function zipAdlari("),td.indexOf("  function gun("))+";return zipAdlari;")(); if(z([{ad:"a.pdf"},{ad:"A.pdf"},{ad:"a.pdf"},{ad:"x/y"}]).join("|")!=="a.pdf|A (2).pdf|a (3).pdf|x_y") H.push("toplu-indir: ZIP dosya adları çakışıyor"); }
  // SOUM-261230-CGV-SANSPOSE: Sans pose şart metni ayrı şablondan gelir
  if(!/f_mont"\)\.value==="0"\?"cgv0":"cgv"/.test(t)||!fs.existsSync("app/soum/sablon/cgv_fr_260925_sanspose.pdf")) H.push("cgv-sanspose: montajsız teklifte «avec pose uniquement» cümlesi çıkıyor");
  // SOUM-261231 (AYO/OKA): Membrane EPDM, Bavette Alu, manivelle de secours, iç denizlik birleştir
  { if(!/return r\("EPDM Membrane","Membrane EPDM"\)/.test(t)) H.push("epdm: Fransızca ad «Membrane EPDM» değil");
    const fm=new Function("kayitKilitli",al("frMan")+";return frMan;"), M=fm(()=>false), a=M({kodlar:["ERA-MH30"]},["Fenêtre VR.","Bavette Alu"]), b=M({kodlar:[]},["Fenêtre","avec manuel de séjours (Era Plus MH 30 nm 17 rpm)"]);
    if(a.join("|")!=="Fenêtre VR.|avec manivelle de secours|Bavette Alu"||b.join("|")!=="Fenêtre|avec manivelle de secours"||M({kodlar:["KERAFIX"]},["x"]).length!==1||fm(()=>true)({kodlar:["ERA-MH30"]},["x"]).length!==1) H.push("manivelle: ERA-MH30 açıklaması yanlış");
    const B=new Function("denIcMi","eMik","eTut","ekstraAd","fE","frN",al("ekBirlestir")+";return ekBirlestir;")(e=>e.ic,e=>e.mikElle!=null?e.mikElle:e.miktar,e=>e.tutar,e=>"PV ("+e.mikElle+")",String,String), x=(o,t2)=>({e:o,ad:"a",tutar:t2}), L=B([x({ic:1,birles:1,miktar:2,tutar:10,carpan:2},30),x({miktar:1,tutar:5},7),x({ic:1,birles:1,miktar:3,tutar:20,carpan:3},60)]);
    if(L.length!==2||L[0].tutar!==90||L[0].e.mikElle!==5||L[1].tutar!==7||B([x({ic:1,birles:1,miktar:1,tutar:1},1)])[0].ad!=="a") H.push("den-birlestir: tutar/metraj toplanmıyor"); }
  // SOUM-261231-DAP (Melih): İngiltere teklif şartlarında «DAP» geçmez
  { const d=new Function(al("dapYok")+";return dapYok;")(), sx=t.slice(t.indexOf("window.SOUM_SART_EN=")+20), T=JSON.parse(sx.slice(0,sx.search(/;?\s*(?:<\/script>|\n)/))), X=T.gruplar.flatMap(g=>g.b.flatMap(b=>b.m)); if(X.map(x=>d(x,true)).some(x=>/\bDAP\b/.test(x))||!X.map(x=>d(x,false)).some(x=>/\bDAP\b/.test(x))||!X.map(x=>d(x,true)).some(x=>/^The goods are placed at your disposal/.test(x))) H.push("dap: İngiltere teklifinde «Delivery DAP» yazıyor"); }
  // YD2-KAPANIS / YD2-DOK-EK / TN-TASLAKTA-VAR (31.12.2026, MKB); metin iki kaynakta aynı kalmalı
  { const yz=fs.readFileSync("app/yazisma.js","utf8"), td=fs.readFileSync("kod/edge_functions/teklif-degerlendir/index.ts","utf8"), kes=(a,b)=>yz.slice(yz.indexOf(a),yz.indexOf(b)), F=new Function("esc",kes("  var KAPANIS=","  function dilBul(row,d)")+";return {KAPANIS,yd2Kapanis,dokListe,notMetinde};")(x=>x);
    const kt=JSON.parse(td.match(/const KAPANIS: Record<string, string\[\]> = (\{.*\});/)[1]); if(JSON.stringify(kt)!==JSON.stringify(F.KAPANIS)) H.push("yd2-kapanis: formdaki ve edge'deki metin farklı");
    const k=F.yd2Kapanis("YD2","rev","en","Six Seven","Eversleigh Project"); if(!/Six Seven team on Eversleigh Project\. We/.test(k)||F.yd2Kapanis("YD1","ilk","fr","a","b")||F.yd2Kapanis("YD2","takip","en","a","b")) H.push("yd2-kapanis: ad doldurma ya da kapsam yanlış");
    const d=(u,p,t2,g)=>F.dokListe("YD2",u,p,t2,g).map(x=>x.yol).join(","); if(d("UK","","ilk")!=="985.pdf"||d("DE","","rev")!=="1067.pdf,9007.pdf,9005.pdf"||d("","London - X","rev")!=="985.pdf"||d("GR","","ilk")||d("UK","","takip")||d("UK","","rev",["ARBOR Warranty Terms and Product Maintenance.pdf"])) H.push("yd2-dok-ek: ülkeye göre belge listesi yanlış");
    if(!F.notMetinde("The glazing bars of the sash windows have been revised to 22 mm.","Please note: glazing bars on sash windows were revised to 22 mm as requested.")||F.notMetinde("The glazing bars of the sash windows have been revised to 22 mm.","Please note: glazing bars on sash windows were revised to 25 mm.")||F.notMetinde("White warm edge spacer can be supplied","We hope our quotation meets your requirements")) H.push("taslakta-var: not eşleşmesi yanlış"); }
  // SOUM-261231-ONAY-NEDEN: karara bağlanmış değerde menü nedeni yazar
  { const g=t.slice(t.indexOf("  function durAd(x)"),t.indexOf("  function gMenu(e,w)")), f=new Function(g+";return onayYok;")(); if(f({durum:"bekliyor"})!==""||!/Düzeltildi — MKB.*onay gerekmez/.test(f({durum:"duzeltildi",onay_kim:"MKB",onay_at:"2026-12-31T08:43:57Z"}))||!/Onaylandı/.test(f({durum:"onaylandi"}))) H.push("onay-neden: kapalı «Onayla» nedenini yazmıyor"); }
}catch(e){ H.push("test çalışmadı: "+e.message); }
if(H.length){ console.log(H.join("\n")); process.exit(1); }
