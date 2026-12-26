/* SOUM-261226-YAKLASIK-FIYAT (26.12.2026, Melih): Pencad çizimi yapılmadan Sayım'dan yaklaşık fiyat.
   Fiyat modeli Supabase tk_fiyat_model tablosundan okunur (repo herkese açık olduğundan bu dosyada fiyat yoktur). Yalnız gösterir: Pencad'e, Excel/PDF'e, kayda ve müşteriye hiçbir şey yazmaz.
   Hesap: kasa, kanat, orta kayıt ve çıta metresi + cam m² + donanım; modele geçmiş Pencad siparişlerinin birim fiyatları girer. */
(function(){
var DUZ=function(s){ return String(s==null?"":s).toLowerCase().replace(/ı/g,"i").replace(/i̇/g,"i").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim(); };
var SAY=function(v){ var m=String(v==null?"":v).replace(/\s/g,"").match(/\d+(?:[.,]\d+)?/); return m?+m[0].replace(",","."):null; };
/* ---- metin → bölmeler ---- */
var KISI=[[/celik/,"çelik doğrama"],[/mur.?rideau|cephe giydirme/,"mur rideau"],[/giyotin|guillotine|sash|\bhung\b.*\bhung\b/,"giyotin (68p dışı)"],[/surme|coulissant|sliding|galandage|hebe/,"sürme"],[/angle|kose/,"köşe doğrama"],[/kepenk|\bvolet battant|persienne/,"kepenk"],[/coupe.?feu|\bei ?\d+|pare.?flamme|yangin/,"yangına dayanıklı"],[/retour/,"dönüşlü ensemble"],[/opaque|opak|plein|dolu|panneau/,"opak/dolu bölme"],[/cintre|kemer|arc\b|oeil|rond|yuvarlak|trapez|biais|egik/,"kemerli/eğik"],[/ouvrant pompier|desenfumage|itfaiye/,"pompier / désenfumage"],[/pivot|bifold|accordeon|katlan/,"pivot / katlanır"],[/fanlight|giris kapisi/,"giriş kapısı"],[/grille/,"menfez ızgaralı"],[/carre/,"kare bölmeli"]];
function acTur(t){ return /soufflet|vasistas|abattant/.test(t)?"VAS":/oscillo|\bob\d?|\dv?ob\b|cift acilim|\bdk\b|tilt/.test(t)?"CA":"TA"; }
function kanatSay(t){ var m=t.match(/(\d+) ?(?:kapi |itfaiye |ice |of |ob )?kanat/)||t.match(/(\d+) ?(?:v\b|vant)/)||t.match(/\b(?:of|ob|pf|f)(\d) ?v\b/)||t.match(/\b(\d) ?v(?:of|ob|op)/); return m?+m[1]:0; }
function kapiMi(t){ return /porte vitree|porte d'entree|\bkapi|\bporte(?!.?fenetre)|\bpv ?\d/.test(t); }
/* «2 vasistas 1200x1000 + 2 içe kanat 1200x1850 + sabit»: kanatlar yazılan ölçüde, kalan alan kanat genişliğinde sütunlara bölünmüş sabit sayılır */
function olculu(ac,W,H){ var K=[], re=/(\d+)? ?([^\d+]*?)(\d{3,4}) ?x ?(\d{3,4})/g, m, i; while((m=re.exec(ac))){ var n=+(m[1]||1), w=m[3]/1000, h=m[4]/1000, t=/vasistas|soufflet/.test(m[2])?"VAS":/cift acilim|\bob\b/.test(m[2])?"CA":"TA"; if(/kapi/.test(m[2])) return {kisi:"bölme içinde kapı"}; if(n>12||w>W+.02||h>H+.02) return {kisi:"bölme ölçüleri tutmuyor"}; for(i=0;i<n;i++) K.push({t:t,n:1,w:w,h:Math.min(h,H)}); }
  if(!K.length) return {kisi:"bölme ölçüleri ayrı"}; var S=[]; K.sort(function(x,y){return y.h-x.h;}).forEach(function(k){ var s=S.filter(function(c){ return Math.abs(c.w-k.w)<.05&&Math.abs(c.d+k.h-H)<.12; })[0]; if(s){ s.L.push(k); s.d+=k.h; } else S.push({w:k.w,d:k.h,L:[k]}); });
  var tw=S.reduce(function(x,c){return x+c.w;},0); if(tw>W+.1) return {kisi:"bölme ölçüleri tutmuyor"}; var kal=W-tw, nk=kal>.3?Math.max(1,Math.round(kal/S[0].w)):0, B=[], R=[]; S.forEach(function(c){ c.L.forEach(function(k){ B.push(k); }); var u=H-c.d; if(u>.3){ B.push({t:"S",n:1,w:c.w,h:u}); R.push(Math.max(0,c.w-.16)); } R=R.concat(c.L.slice(1).map(function(){ return Math.max(0,c.w-.16); })); });
  for(i=0;i<nk;i++) B.push({t:"S",n:1,w:kal/nk,h:H}); for(i=1;i<S.length+nk;i++) R.push(H-.16); return {w:W,h:H,b:B,r:R,v:["sabit bölmeler kanat genişliğine göre bölündü"],ayri:1}; }
/* {b:[{t,n,w,h}], r:[kayıt boyu], v:[varsayımlar]} ya da {kisi:"neden"} */
function cozumle(r,O){ O=O||{}; var tip=DUZ(r.tip), ac=DUZ(String(r.acilim||"").split(" / ")[0]), hep=tip+" | "+ac, i, V=[];
  var W=SAY(r.L), H=SAY(r.H); if(!W||!H) return {kisi:"ölçü yok"}; W/=1000; H/=1000; if(W<.3||H<.3||W>14||H>6) return {kisi:"ölçü sınır dışı"};
  for(i=0;i<KISI.length;i++) if(KISI[i][0].test(hep)) return {kisi:KISI[i][1]};
  if(!tip&&!ac) return {kisi:"açılım yazılmamış"};
  var parca=(tip.match(/\bo[bf]\d?v?\b/)&&tip.indexOf("+")>0)?tip.split("+").map(function(x){return x.trim();}):null, L=[];
  if(/\d+ ?x ?\d+/.test(ac)) return olculu(ac,W,H);
  var kapi=kapiMi(tip)||/\(kapi\)|kapi kanadi/.test(ac), T=acTur(ac||tip); if(ac&&T==="TA") T=/\bob\b/.test(ac)?"CA":acTur(ac.indexOf("vasistas")>0&&/imposte/.test(tip)?ac.split("+")[0]:ac); if(!/\b(ob|of|vasistas|cift|kanat|yandan)\b/.test(ac)) T=acTur(tip);
  var ust=0, alt=0, ustT="S", yan=0, n=0;
  if(/imposte|ust sabit|ust vasistas/.test(hep)){ ust=1; if(/\+ ?vasistas/.test(ac)) ustT="VAS"; }
  if(/allege (vitree )?fixe|fixe (en )?allege|fixe sur allege|sous.?allege|alt sabit|allege vitree/.test(hep)) alt=1;
  if(/ vasistas/.test(" "+ac)&&!ust&&/\+ ?vasistas/.test(ac)&&/yandan|kanat/.test(ac)){ ust=1; ustT="VAS"; T="TA"; }
  var m;
  if(parca&&parca.length>1&&parca.every(function(x){return /^o[bf]\d? ?v|^o[bf]\d?v/.test(x);})){ parca.forEach(function(x){ L.push({t:/^ob/.test(x)?"CA":"TA",n:kanatSay(x)||1}); }); }
  else { var mt=tip.match(/fixes? ?x ?(\d)/);
    n=kanatSay(ac)||kanatSay(tip); if(ust&&ustT==="VAS"&&ac&&!n) n=kanatSay(tip)||1;
    m=ac.match(/\+ ?(\d+) ?sabit/); if(m) yan=+m[1]-(ust&&/ust sabit/.test(ac)?1:0); else if(/fixes? lateral|lateral fixe/.test(tip)) yan=1; else if(/\+ ?sabit/.test(ac)&&!ust&&!alt) yan=1; else if(/fixe \+ porte vitree \+ fixe/.test(tip)) yan=2;
    if(alt&&m&&!/lateral/.test(tip)&&/allege/.test(tip)) yan=Math.max(0,yan-1);
    if(mt){ yan=+mt[1]; n=0; } else if(!n&&/^sabit|^fixe?\b|chassis fixe|\bfixe$/.test(ac||tip)){ n=0; yan=yan||1; } else if(!n) n=/vasistas|soufflet|ouvrant|fenetre|pencere|yandan|cift acilim|porte|francaise|battante|\bob|\bof/.test(hep)?1:0;
    if(!n&&!yan) return {kisi:"açılım anlaşılamadı"}; if(n>6||yan>6) return {kisi:"çok bölmeli"};

    if((m=tip.match(/(\d) trames?/))&&!n&&yan<+m[1]) yan=+m[1];
    for(i=0;i<n;){ if(n-i>=2&&T!=="VAS"&&!(yan>=2&&n===yan)){ L.push({t:T,n:2}); i+=2; } else { L.push({t:T,n:1}); i++; } } for(i=0;i<yan;i++) L.push({t:"S",n:1}); if(n&&yan) V.push("yan sabit genişliği eşit bölündü"); }
  if(kapi&&T==="VAS") kapi=false;
  if(kapi) L.forEach(function(z){ if(z.t!=="S") z.t="K"; });
  var ha=0,hu=0; if(alt){ ha=O.alt||(H>=2.1?1.04:.54); if(ha>H*.6) ha=H*.35; V.push("alt sabit "+Math.round(ha*1000)+" mm"); } if(ust){ hu=O.ust||(H>=2.8?.6:.5); if(hu>H*.45) hu=H*.3; V.push("üst bölme "+Math.round(hu*1000)+" mm"); }
  var top=L.reduce(function(a,z){return a+z.n;},0), ho=H-ha-hu, B=[], R=[]; L.forEach(function(z){ B.push({t:z.t,n:z.n,w:W*z.n/top,h:ho}); });
  for(i=1;i<L.length;i++) R.push(ho-.16); if(ha){ B.push({t:"S",n:1,w:W,h:ha,alt:1}); R.push(W-.16); } if(hu){ B.push({t:ustT,n:1,w:W,h:hu}); R.push(W-.16); }
  return {w:W,h:H,b:B,r:R,v:V}; }
/* ---- ağaç, seri, cam ---- */
function agacBul(a){ var P=DUZ(a).replace(/\(([^)]*)\)/g,function(x){return x.replace(/[,;]/g," ");}).split(/[,;\/]/), t=P.filter(function(x){return /diger|geri kalan/.test(x);})[0]||P[0]||""; if(!t.trim()) return null; var c=/mese|chene|oak/.test(t)?"MEŞE":/okaliptus|eucalyptus/.test(t)?"OKALIPTÜS":/larex|meleze|larch/.test(t)?"LAREX":/sapelli/.test(t)?"SAPELLI":/meranti/.test(t)?"MERANTI":/cam|pin\b|pine/.test(t)?"ÇAM":null; if(!c) return null; return c+(/dkd/.test(t)?" DKD":" KKK"); }
function seriBul(s,M){ var L=(String(s||"").toLowerCase().match(/\d{2}[a-z](?![a-z0-9])/g)||[]).filter(function(x,i,a){return a.indexOf(x)===i;}); return /hebe|giyotin/i.test(s||"")||!L.length?null:L[0]; }
var CK=function(c){ return DUZ(c).replace(/\([^)]*\)/g,"").replace(/,? ?ug ?= ?[\d.,]+.*/,"").replace(/ (?:1[.,][01]|0[.,]\d)$/,"").replace(/ (?:1[.,][01])(?= \/|$)/g,"").replace(/-we|, .*$/g,function(x){return x==="-we"?"-we":"";}).replace(/\s*\/\s*/g," / ").trim(); };
function camBul(ad,M){ if(!ad) return null; if(!M._c){ M._c={}; M.cam.forEach(function(x){ var k=CK(x[0]); (M._c[k]=M._c[k]||[]).push(+x[1]); }); Object.keys(M._c).forEach(function(k){ var L=M._c[k].sort(function(a,b){return a-b;}); M._c[k]=L[L.length>>1]; }); } var v=M._c[CK(ad)]; return v==null?null:v; }
/* aynı yapıdaki camların (kalınlıklar, akustik, satine, temper, yangın) ortanca fiyatı */
function camImza(ad){ var H=CK(ad).split(" / "); if(H.length<3) return null; var c=H.filter(function(x,i){ return i%2===0; }); return c.map(function(x){ var m=x.match(/\d+(?:\.\d)?/); if(!m) return "?"; return m[0].replace(/\.[1-3]$/,".2").replace(/\.[4-8]$/,".6")+(/aku|aco/.test(x)?"A":"")+(/satin|opal|depoli/.test(x)?"S":"")+(/fire|ei ?\d|pyro/.test(x)?"F":"")+(/solar|sn ?\(?\d|cool/.test(x)?"G":""); }).sort().join("|"); }
function camYakin(ad,M){ var k=camImza(ad); if(!k) return null; if(!M._i){ M._i={}; M.cam.forEach(function(x){ var q=camImza(x[0]); if(q) (M._i[q]=M._i[q]||[]).push(+x[1]); }); } var f=function(q){ var L=M._i[q]; return L?L.slice().sort(function(a,b){return a-b;})[L.length>>1]:null; }; return f(k)||f(k.replace(/G/g,""))||null; }
/* ---- hesap: p={s,ag,w,h,b,r}, cam €/m² ---- */
function hesapla(M,p,cf){ var o=M.seri[p.s]; if(!o) return {kisi:(p.s||"seri")+" serisi henüz hesaplanamıyor"}; var e=[], P=2*(p.w+p.h), zay=0, ks=p.b.filter(function(z){return z.t!=="S";}), kp=ks.some(function(z){return z.t==="K";}), hata=null;
  function bf(ad,y){ var d=o.k[ad]||(y&&o.k[y])||{}, v=d[p.ag]; if(!v&&y&&o.k[y]) v=o.k[y][p.ag]; if(v) { if(v[1]<2) zay++; return v[0]; } var or=M.agac[p.ag], b=(o.k[ad]||{})["ÇAM KKK"]||(o.k[y]||{})["ÇAM KKK"]; if(or&&b){ zay+=2; return b[0]*or; } hata="fiyatı olmayan ağaç: "+(p.ag||"boş"); return 0; }
  function A(ad,y){ var v=(o.k[ad]||o.k[y]||{})["*"]; return v?v[0]:0; }
  function g(t){ var v=o.g[t]||(t==="KF"?o.g.F:t==="K"?o.g.T:null)||{}; if(v.cw==null||v.ch==null||v.qc==null){ var y=M.seri["68s"].g[t]||M.seri["68s"].g.F; zay++; return {cw:v.cw!=null?v.cw:y.cw,ch:v.ch!=null?v.ch:y.ch,qc:v.qc!=null?v.qc:y.qc,qs:v.qs!=null?v.qs:y.qs}; } return v; }
  var kt=kp?"K":ks.length?"P":"S", kasa=P*(bf("kasa"+kt,"kasaP")+A("kasaA"+kt,"kasaAP")), qs=0, kan=0, qc=0, m2=0, say={TA:0,CA:0,PAS:0,VAS:0,TOP:0,SAB:0,KA:0,KP:0};
  var cam=0; p.b.forEach(function(z){ var c=2*(z.w+z.h)+(z.n===2?2*z.h:0), t=z.t==="S"?"S":z.t==="K"?(z.n===2?"KF":"K"):z.n===2?"F":"T", a=g(t); qc+=c+a.qc; var q=(z.w-a.cw)*(z.h-a.ch); if(q<=0) hata="bölme çok küçük"; m2+=q; cam+=q*(z.alt&&p.altCf>cf?p.altCf:cf);
    if(z.t!=="S"){ var s=c+a.qs; qs+=s; kan+=s*(bf(z.t==="K"?"kanatK":z.n===2?"kanatF":"kanat","kanat")+A("kanatA")); if(z.t==="K"){ say.KA++; if(z.n===2) say.KP++; } else { say[z.t]++; if(z.n===2) say.PAS++; } } });
  var ro=p.r.reduce(function(a,b){return a+b;},0), d=o.d, don=d["1"]+d.P*P+(ks.length?0:(d.SBP||0)*P)+d.qs*qs+d.qo*ro; Object.keys(say).forEach(function(k){ don+=say[k]*(d[k]||0); if(say[k]&&(o.dn[k]||0)<2) zay+=2; });
  var kk=M.kayma||1, x={kasa:kasa,kanat:kan,orta:ro?ro*(bf("orta","kasaP")+A("ortaA")):0,cita:qc*bf("cita"),cam:cam,don:don,m2:m2}; if(!hata&&!["kasa","kanat","orta","cita","cam","don"].every(function(k){ return isFinite(x[k]); })) hata="bu tür için ölçü bilgisi yok"; if(hata) return {kisi:hata}; ["kasa","kanat","orta","cita","don"].forEach(function(k){ x[k]*=kk; }); x.top=x.kasa+x.kanat+x.orta+x.cita+x.cam+x.don; x.zayif=zay; return x; }
function LAM(t){ t=DUZ(t); if(!t||/^(yok|-|—)/.test(t)) return null; var iki=/iki (yuz|taraf)|2 face|deux face/.test(t), d=/66\.\d|p6b|sp ?6/.test(t)?"66.2":/44\.6|sp ?5|p5a/.test(t)?"44.6":/44\.2|33\.2|p2a|stadip/.test(t)?"44.2":null; return d?d+" / 16 Ar-We / "+(iki?"44.2":"4")+" Low-e":null; }
function camSec(M,r,O,V){ var ad=String(r.cam||"").trim(), cf=camBul(ad,M);

  var gc=LAM(r.mcam), zm=/^(rdc|rez|zemin|n00|r\+0|0$)/.test(DUZ(r.kat))?LAM(O.zemin):null;
  if(cf==null&&ad){ cf=camYakin(ad,M); if(cf!=null) V.push("camın fiyatı benzer camdan"); }
  if(cf==null){ var y=gc||zm||"6 / 16 Ar-We / 4 Low-e"; V.push(ad&&ad!=="uygun cam yok"?"camın fiyatı listede yok, "+y+" alındı":"cam "+y); cf=camBul(y,M); }
  [gc,zm].forEach(function(y){ var f=y&&camBul(y,M); if(f>cf){ cf=f; V.push("güvenlik camı "+y); } }); return {cf:cf}; }
/* 68p giyotin: ahşap = ağaç × (a·[1,W,H]), donanım = tür + W + H, cam m² ayrı. Tür: Y iki kanat hareketli, S bir kanat sabit, V vasistaslı (çift açılım) */
function giyotin(M,r,O){ var G=M.giyotin, t=DUZ((r.tip||"")+" | "+(r.acilim||"")); if(!G||!/giyotin|guillotine|sash/.test(t)||/kemer|arc\b|arch|egik|56p/.test(t+" "+DUZ(r.seri))) return null; var W=SAY(r.L), H=SAY(r.H); if(!W||!H) return {kisi:"ölçü yok"}; W/=1000; H/=1000; if(W<.3||W>2.2||H<.6||H>3.2) return {kisi:"ölçü sınır dışı"};
  var V=[], z=0, ag=agacBul(r.agac||O.agac); if(!ag){ ag="ÇAM KKK"; V.push("ağaç Çam KKK"); } var k=G.ag[ag]; if(!k){ k=M.agac[ag]; z=1; } if(!k) return {kisi:"fiyatı olmayan ağaç: "+ag};
  var tur=/vasistas|tilt|cift acilim/.test(t)?"V":/sabit|single hung|fixed|tek kanat/.test(t)?"S":"Y"; if(tur==="Y"&&!/iki|cift|double|her/.test(t)) V.push("iki kanat hareketli"); if(tur==="V") z=1;
  var c=camSec(M,r,O,V), kar=String(r.kar||"").trim()&&!/^(yok|hayir|-)/.test(DUZ(r.kar)), m2=G.c[0]*W*H+G.c[1]*W+G.c[2]*H+G.c[3], kk=M.kayma||1; if(!(m2>0)||!c.cf) return {kisi:"hesaplanamadı"};
  var f=kk*(k*(G.a[0]+G.a[1]*W+G.a[2]*H)+G.d[tur]+G.d.W*W+G.d.H*H)+m2*c.cf*(kar?1.2:1), ek=kar?{karolaj:G.kar*m2*kk}:{}; if(kar) V.push("karolaj ortalama"); return {f:f+(ek.karolaj||0),pencere:f,ek:ek,v:V,s:"68p",ag:ag,guven:z?0:1}; }
/* bir Sayım satırı → {f, ek:{…}, v, guven} ya da {kisi} */
function satir(M,r,O){ O=O||{}; var gy=giyotin(M,r,O); if(gy) return gy; var c=cozumle(r,O); if(c.kisi) return c; var s=seriBul(r.seri||O.seri,M), ag=agacBul(r.agac||O.agac), V=c.v.slice(), z=0; if(!s) return {kisi:"seri yok"}; if(/^78[at]$/.test(s)) c.b.forEach(function(q){ if(q.t==="VAS") q.t="TOP"; }); var kt=M.sinama&&c.b.filter(function(q){ var w=M.sinama[s+" "+q.t+q.n]; return w&&w[2]>.15; })[0]; if(kt) return {kisi:s+(kt.t==="K"?" kapı":kt.t==="S"?" sabit":" çift kanat")+" fiyatı henüz güvenilir değil"}; if(!ag){ ag="ÇAM KKK"; V.push("ağaç Çam KKK"); z++; }
  var cf=camSec(M,r,O,V).cf; var altCf=0; if(c.b.some(function(q){return q.alt;})){ var ay=LAM(O.camAlt); altCf=ay?camBul(ay,M):0; if(altCf>cf) V.push("alt cam "+ay); }
  var kar=String(r.kar||"").trim()&&!/^(yok|hayir|-)/.test(DUZ(r.kar)); if(kar){ cf*=1.2; altCf*=1.2; }
  var h=hesapla(M,{s:s,ag:ag,w:c.w,h:c.h,b:c.b,r:c.r,altCf:altCf},cf); if(h.kisi) return h; var ek={}, E=M.ek, ev=function(v){ return /^(x|✓|var|1|evet)/i.test(String(v||"").trim()); };
  if(ev(r.pj)||String(r.pjmotor||"").trim()){ var mt=DUZ(r.pjmotor), t=/manu/.test(mt)?"Manuel":/kumanda|somfy|radio|rts|io\b/.test(mt)&&!/buton|filaire/.test(mt)?"Kumandalı":"Butonlu", b=Math.ceil(c.h*5-1e-6)*200, f=E.panjur[t][b]; if(f){ ek.panjur=f*c.w+E.panjurAdet[t]; if(!mt) V.push("panjur butonlu"); } else return {kisi:"panjur boyu listede yok"}; }
  if(ev(r.menfez)||O.menfez) ek.menfez=E.menfezKanal; if(ev(r.balu)||O.balu){ ek.denizlik=E.denizlik300*c.w; V.push("alü denizlik 300 mm"); } if(ev(r.sove)||O.sove||ek.panjur){ ek.sove=E.sove*(2*c.h+c.w); V.push("söve dahil"); } if(kar){ ek.karolaj=E.karolaj*h.m2; }
  if(ev(r.bic)||ev(r.bbois)) V.push("ahşap denizlik hariç");
  var et=0; Object.keys(ek).forEach(function(k){ et+=ek[k]; }); return {f:h.top+et,pencere:h.top,ek:ek,parca:h,v:V,s:s,ag:ag,guven:c.ayri||h.zayif>=2||c.b.length>4||!sinama(M,s,c.b)?0:1}; }
function sinama(M,s,b){ if(!M.sinama) return true; return b.every(function(z){ var q=M.sinama[s+" "+z.t+z.n]; return !!q&&q[0]>=3&&q[1]>=.75; }); }
var YF={cozumle:cozumle,hesapla:hesapla,satir:satir,camBul:camBul,agacBul:agacBul,seriBul:seriBul}; if(typeof module!=="undefined"&&module.exports){ module.exports=YF; return; } window.YF=YF;
/* ---- ekran ---- */
var X=null, M=null, MB=null, ACIK=false, YAZ={}, T=null;
YF.kur=function(ctx){ X=ctx; };
function modelAl(){ if(M) return Promise.resolve(M); if(!MB) MB=X.sb().rpc("tk_fiyat_model_oku").then(function(r){ if(r.error) throw new Error(r.error.message); if(!r.data) throw new Error("model boş"); return M=r.data; }).catch(function(e){ MB=null; throw e; }); return MB; }
function pn(a){ var e=X.$(a), k=(X.S.kf||{})[a]; return String((k!=null&&k!==""?k:e&&e.value)||"").trim(); }
var VAR=function(v){ return /^var/i.test(v); };
function genel(R){ var bos=function(k){ return !R.some(function(r){ return String(r[k]||"").trim(); }); }, o={seri:pn("pn_seri"),agac:pn("pn_agac"),zemin:pn("pn_cam_zemin"),camAlt:pn("pn_cam_alt"),balu:bos("balu")&&VAR(pn("pn_balu")),menfez:bos("menfez")&&VAR(pn("pn_menfez")),sove:bos("sove")&&VAR(pn("pn_tapee"))}, y=X.S.yfOlcu||{}; if(y.alt) o.alt=y.alt/1000; if(y.ust) o.ust=y.ust/1000; return o; }
function carpan(brut){ var el=X.$("f_kat"); if(el&&el.dataset.elle&&+String(el.value).replace(",",".")>0) return +String(el.value).replace(",","."); var par=X.par, s=(X.$("f_sinif")||{}).value, m=s==="1"?par("s1_iskonto",.14):s==="2"?par("s2_iskonto",.05):0;
  var B=[[50000,par("buyukluk_50k",.45)],[250000,par("buyukluk_50_250k",.15)],[500000,par("buyukluk_250_500k",.10)],[1000000,par("buyukluk_500k",.05)],[Infinity,par("buyukluk_1m",0)]], sur=X.pick(B,brut), k=(1-par("baz_iskonto",.51))*(1-m)*(1+sur); if((X.$("f_reno")||{}).value==="1") k*=1+par("renovasyon",.10); var z=X.zorOran(); return z?Math.round(Math.round(k*100)/100*(1+z)*10000)/10000:Math.round(k*100)/100; }
function hesapTum(){ var R=(X.S.sayim||[]).filter(function(r){ return r&&String(r.poz||"").trim(); }), O=genel(R), o={L:[],top:0,adet:0,kisi:0,zayif:0,V:{}}; R.forEach(function(r){ var a=SAY(r.adet); a=a==null?1:a; var x; try{ x=satir(M,r,O); if(!x.kisi&&M.duz>0) x.f*=M.duz; /* geçmiş sapma düzeltmesi: tk_fiyat_duz() */ }catch(e){ x={kisi:"hesaplanamadı"}; } o.L.push({r:r,a:a,x:x}); if(x.kisi){ o.kisi+=a; return; } o.top+=x.f*a; o.adet+=a; if(!x.guven) o.zayif+=a; }); return o; }
function ciz(kutu){ if(!X||!kutu||!kutu.parentNode) return; var u=kutu.parentNode, d=u.querySelector("[data-yf]"); if(!d){ d=document.createElement("div"); d.setAttribute("data-yf",""); d.style.cssText="margin:10px 0;border:1px solid #cfd8e2;border-radius:8px;background:#f7f9fb;padding:8px 12px;font-size:12px"; var y=u.querySelector("[data-syuy]"); (y||kutu).insertAdjacentElement("afterend",d); }
  if(d.contains(document.activeElement)&&document.activeElement.tagName==="INPUT") return; var esc=X.esc, R=(X.S.sayim||[]).some(function(r){ return r&&String(r.poz||"").trim(); }); d.style.display=R?"":"none"; if(!R) return;
  if(!M){ d.innerHTML='<span class="mini">Yaklaşık fiyat hesaplanıyor…</span>'; modelAl().then(function(){ document.querySelectorAll("[data-sykutu]").forEach(ciz); }).catch(function(e){ d.innerHTML='<span class="mini">Yaklaşık fiyat hesaplanamadı: '+esc(e.message)+'</span>'; }); return; }
  var o=hesapTum(), k=carpan(o.top), gbp=X.GBP(), kr=gbp?X.kur():1, P=function(v){ return X.fN(v*k*kr,0)+(gbp?" £":" €"); }, L=function(v){ return X.fN(v,0)+" €"; }, S=X.S, y=S.yfOlcu||{};
  var h='<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><b>Yaklaşık fiyat</b><span>Pencad liste: <b>'+L(o.top)+'</b></span><span>× '+X.fN(k,2)+(gbp?" × "+X.fN(kr,4):"")+' = <b style="font-size:14px;color:#16324f">'+P(o.top)+'</b></span><span>'+X.fN(o.adet,0)+' adet</span>'+(o.kisi?'<span style="color:#b00020"><b>'+X.fN(o.kisi,0)+' adet hesaba girmedi</b></span>':'')+(o.zayif?'<span style="color:#8a5a00">'+X.fN(o.zayif,0)+' adedin sapması büyük olabilir</span>':'')+'<button type="button" class="btn2" data-yfac>'+(ACIK?"Ayrıntıyı kapat":"Ayrıntı")+'</button></div>';
  h+='<div class="mini" style="margin-top:4px">Montaj, nakliye, pervaz ve ahşap denizlik hariç. Teklif fiyatı değildir; kesin fiyat Pencad çiziminden gelir.</div>';
  var pc=(S.poz||[]).filter(function(p){ return p&&p.brut>0; }), pT=pc.reduce(function(a,p){ return a+p.brut*(p.F||0); },0), pA=pc.reduce(function(a,p){ return a+(+p.F||0); },0);
  if(pT>0){ var f=o.adet===pA&&!o.kisi?" (fark %"+X.fN((o.top/pT-1)*100,1)+")":""; h+='<div style="margin-top:4px">Pencad raporu: '+L(pT)+' · '+X.fN(pA,0)+' adet'+f+'</div>'; logla(o,pT,pA); }
  if(ACIK){ h+='<div style="margin:8px 0;display:flex;gap:14px;flex-wrap:wrap"><label>Alt sabit yüksekliği (mm) <input data-yfo="alt" value="'+esc(y.alt||"")+'" placeholder="540 / 1040" style="width:80px"></label><label>Üst bölme yüksekliği (mm) <input data-yfo="ust" value="'+esc(y.ust||"")+'" placeholder="500 / 600" style="width:80px"></label></div>';
    h+='<div style="max-height:360px;overflow:auto"><table style="border-collapse:collapse;font-size:12px"><thead><tr style="background:#eef2f6;position:sticky;top:0">'+["Poz","L × H","Adet","Liste birim","Birim","Toplam","Varsayım"].map(function(t){ return '<th style="padding:3px 8px;text-align:left">'+t+'</th>'; }).join("")+'</tr></thead><tbody>'+o.L.map(function(q){ var r=q.r, x=q.x, td=function(v,s){ return '<td style="padding:2px 8px;border-top:1px solid #e3e8ee;'+(s||"")+'">'+v+'</td>'; }, sg="text-align:right;white-space:nowrap;"; var b=td(esc(r.poz))+td(esc((r.L||"–")+" × "+(r.H||"–")),"white-space:nowrap")+td(X.fN(q.a,0),sg); return '<tr'+(x.kisi?' style="background:#fdecec"':x.guven?'':' style="background:#fff6e0"')+'>'+b+(x.kisi?'<td colspan="4" style="padding:2px 8px;border-top:1px solid #e3e8ee">Hesaba girmedi: '+esc(x.kisi)+'</td>':td(L(x.f),sg)+td(P(x.f),sg)+td(P(x.f*q.a),sg)+td(esc((x.guven?[]:["sapma büyük olabilir"]).concat(x.v).join(", "))))+'</tr>'; }).join("")+'</tbody></table></div>'; }
  if(d.__h===h) return; d.__h=h; d.innerHTML=h; d.querySelector("[data-yfac]").onclick=function(){ ACIK=!ACIK; document.querySelectorAll("[data-sykutu]").forEach(ciz); };
  d.querySelectorAll("[data-yfo]").forEach(function(i){ i.onchange=function(){ var v=SAY(i.value); X.S.yfOlcu=X.S.yfOlcu||{}; if(v>=200&&v<=2500) X.S.yfOlcu[i.dataset.yfo]=v; else delete X.S.yfOlcu[i.dataset.yfo]; i.blur(); d.__h=null; ciz(kutu); }; }); }
/* tahmin ile Pencad karşılaştırması bir kez yazılır (hesabı düzeltmek için; tk_fiyat_tahmin) */
function logla(o,pT,pA){ try{ var yd=X.ydId(), sp=String((X.$("f_ref")||{}).value||"").trim(); if(!yd||!o.adet) return; var iz=[yd,sp,Math.round(o.top),Math.round(pT)].join("|"); if(YAZ[iz]) return; YAZ[iz]=1; X.sb().rpc("tk_fiyat_tahmin_yaz",{p:{yd:+yd,siparis:sp,tahmin:Math.round(o.top/(M.duz>0?M.duz:1)),adet:o.adet,pencad:Math.round(pT),pencad_adet:pA,kisi_adet:o.kisi,ayrinti:o.L.slice(0,600).map(function(q){ return [q.r.poz,q.a,q.x.kisi||Math.round(q.x.f)]; }),kisi:X.kisi()||null}}).then(function(){},function(){}); }catch(e){} }
YF.ciz=function(){ clearTimeout(T); T=setTimeout(function(){ try{ document.querySelectorAll("[data-sykutu]").forEach(ciz); }catch(e){ console.warn("Yaklaşık fiyat",e); } },250); };
})();
