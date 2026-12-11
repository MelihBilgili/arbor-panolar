/* SOUM-FORM (20.10.2026, Melih): Teklif Hazırlama (Soum) — girdi: Pencad Rapor / Detaylı Rapor PDF'leri (+ OF'ye geçiş raporu),
   müşteri dokümanları (DPGF/Bordereau xlsx, CCTP pdf); çıktı: Soum Excel'i (Offre · Proje Notu · Uw · Sw-TLw).
   Kaynaklar: fiyat_parametre + fiyat_musteri_sinif (iskonto çarpanı), cam_listesi + Ürün Konfigürasyonu (../seri-secim/: SERI, CAM, UW_GEO →
   Ürün Rw+Ctr, Uw, Sg, Tlg), satis_yd_akis (müşteri / ilgili), musteri_firma.adres (müşteri adresi), personel_adlar() (PAR / hazırlayan). */
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
const SB=ARB_ACTIVE;
(function(){ if(typeof ARB_EMAIL==="undefined"||ARB_EMAIL==="int@arbor.com.tr") return; const k=(window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null; const l=$("rolLbl"); if(!l) return;
  l.innerHTML='<b style="color:#16324f;font-size:12.5px">Oturum: '+esc(k?k.kod+' — '+k.ad:'Teklif Hazırlama')+'</b>';
  const b=document.createElement("button"); b.textContent="Çıkış"; b.className="btn2"; b.style.marginLeft="8px"; b.onclick=async()=>{ await ARB_GATE_SB.auth.signOut(); location.reload(); }; l.appendChild(b); })();
const LIB=window.SOUM_LIB||{pdf:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",worker:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
  xlsx:"https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",exceljs:"https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js",jszip:"https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js",fonts:"https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/",asset:"./"};
const scr={};
function yukle(u){ if(scr[u]) return scr[u]; return scr[u]=new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=u; s.onload=ok; s.onerror=()=>no(new Error("Yüklenemedi: "+u)); document.head.appendChild(s); }); }
const n2=v=>Math.round((+v+Number.EPSILON)*100)/100;
const trNum=s=>{ s=String(s==null?"":s).replace(/[€\s]/g,""); if(!s) return null; if(/,\d{1,2}$/.test(s)) s=s.replace(/\./g,"").replace(",","."); else if(/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,""); const v=parseFloat(s); return isNaN(v)?null:v; };
const fE=v=>v==null||isNaN(v)?"–":(+v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
/* SOUM-EN (26.10.2026, Melih): teklif dili — fr (Fransa) / en (İngiltere vb.). Offre/PDF metinleri, notlar, antet ve son sayfa dile göre. */
const DIL=()=>{ const e=document.getElementById("f_dil"); return e&&e.value==="en"?"en":"fr"; };
/* SOUM-261209-MKB55-DE (09.12.2026, Melike Başaran; Melih onayı): YD2 ülkesi Almanya (DE) olan İngilizce tekliflerde «Excel (DE)» / «PDF (DE)» — Angebot şablonu (Angebot_Projekt_Kunde_Datum.xls) başlıkları ve sabit etiketler Almanca, antet ARBOR SAS Büro Deutschland; açıklamalar (Notes) ve şartlar İngilizce kalır. window.SOUM_DE yalnız indirme süresince 1. */
const DE_T={"No":"Nr.","Building":"Gebäude","Floor":"Etage","Facade":"Fassade","Fixing":"Befestigung","Outside View":"Frontsicht von außen","W (mm)":"L (mm)","Qty (pc)":"Menge (Stk.)","Area (m²)":"Fläche (m²)","Perimeter (m)":"Umfang (m)","Panel configuration":"Paneelkonfiguration","Panel<br>configuration":"Paneel-<br>konfiguration","Resistance class":"Widerstands-klasse","Resistance<br>class":"Widerstands-<br>klasse","Glazing specification":"Verglasung","Fanlight glazing":"Verglasung Oberlicht","Average Uw (W/m²K)":"Mittlerer Uw (W/m²K)","Average<br>Uw (W/m²K)":"Mittlerer<br>Uw (W/m²K)","Unit Price":"Einheitspreis","Total Price":"Gesamtpreis","Notes":"Bemerkungen",
  "CLIENT":"KUNDE","PROJECT":"PROJEKT","BY":"VON","DATE":"DATUM","TOTAL":"GESAMT","units":"Stk.","Offer":"Angebot","COMMERCIAL OFFER":"ANGEBOT","C O M M E R C I A L   O F F E R":"A N G E B O T","GLOSSARY":"GLOSSAR","dd/mm/yyyy":"dd.mm.yyyy",
  "Supply / design office 12% / transport":"Lieferung / Werkplanung 12 % / Transport","Installation":"Montage","Delivery by small truck":"Lieferung mit Kleintransporter","Mock-up + transport + installation":"Musterfenster + Transport + Montage","Show apartment + transport + installation":"Musterwohnung + Transport + Montage",
  "Discount":"Nachlass","Delivered to site":"Lieferung frei Baustelle","Total Delivered to Site":"Gesamt frei Baustelle","TOTAL\nexcl. VAT":"Gesamtsumme\nzzgl. MwSt","TOTAL<br>excl. VAT":"Gesamtsumme<br>zzgl. MwSt","Not included":"Nicht enthalten",
  "Option: accessible (PRM) handle":"Option: barrierefreier Griff","Option: metal crate":"Option: Metallgestell","Option: telehandler (Manitou)":"Option: Teleskoplader (Manitou)","Option: crane and scaffolding":"Option: Kran und Gerüst"};
const DE_RE=[[/^Option: glazing manifestation \((.*) lm\)$/,"Option: Glasmarkierung ($1 lfm)"],[/^Option: replacement of broken glazing on site \((\d+) units\)$/,"Option: Ersatz von Glasbruch auf der Baustelle ($1 Stk.)"],[/^Option: deduction for inward opening instead of tilt & turn \((\d+) u\)$/,"Option: Minderpreis Drehflügel statt Dreh-Kipp ($1 Stk.)"],[/ \/ unit$/," / Stk."],[/^Mock-up \+ transport \+ installation/,"Musterfenster + Transport + Montage"],[/^Show apartment \+ transport \+ installation/,"Musterwohnung + Transport + Montage"],[/ \((\d+) u\)$/," ($1 Stk.)"],[/^Extra:/,"Zusatz:"],[/^Option:/,"Option:"]];
const deT=s=>{ if(!window.SOUM_DE||typeof s!=="string") return s; if(Object.prototype.hasOwnProperty.call(DE_T,s)) return DE_T[s]; let t=s; DE_RE.forEach(([r,y])=>{ t=t.replace(r,y); }); return t; };
const ULKE_DE=/\b(almanya|deutschland|germany|allemagne|de|deu)\b/; const deUlke=()=>{ const y=S.ydSec||S.yd; return !!(y&&ULKE_DE.test(nrmTxt(y.ulke||""))); };
const tt=(fr,en)=>DIL()==="en"?deT(en):fr;
const dN=(v,d)=>v==null||isNaN(v)?"":(+v).toLocaleString(DIL()==="en"&&!window.SOUM_PDF_TR&&!window.SOUM_DE/* SOUM-261209-MKB55-DE */?"en-GB":"tr-TR",{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/\u202f/g,"\u00a0");
const dE=v=>v==null||isNaN(v)?"–":dN(v,2)+" €";
/* SOUM-UK (27.10.2026, Melih): İngilizce teklif £ (brüt € × kur, varsayılan 0,87), sütunlar Building/Ref./Resistance class/glazing birleşik, Rw başlığı,
   kapsam kalemleri (denizlik, menfez yuvası, menfez, iç denizlik tahtası, pervaz) formdan dahil/hariç; çizim "Outside View" (Pencad çizimi aynen: UK'de menteşe/kol ve iç/dış gösterimi birlikte ters, birbirini nötrler). */
const EN=()=>DIL()==="en"; /* SOUM-PARA-ULKE (26.11.2026, Melih): para birimi dilden ayrı — İngilizce teklifte GBP yalnız ülke İngiltere ise (YD2 satırı ulke); ülke başka ise EUR; ülke boşsa GBP, ancak müşteri sınıfı 5-6 (Almanya) ise EUR. Fransızca teklif her zaman EUR. SOUM-261130-MKB17 (30.11.2026, Melike Başaran): YD2 ulke GBR (ISO-3) de İngiltere sayılır; önceden EUR çıkıyordu. */ const ULKE_UK=/\b(ingiltere|birlesik krallik|united kingdom|uk|gb|gbr|great britain|england|scotland|wales|iskocya|galler|kuzey irlanda|northern ireland|london|londra)\b/; const GBP=()=>{ if(!EN()) return false; const y=S.ydSec||S.yd, u=nrmTxt(y&&y.ulke); if(u) return ULKE_UK.test(u); const fn=nrmTxt(($("f_firma")||{}).value), L=S.sinifL||[]; const sn=L.find(x=>nrmTxt(x.ad)===fn)||L.find(x=>fn&&nrmTxt(x.ad).startsWith(fn.split(" ")[0])&&fn.includes(nrmTxt(x.ad).split(" ")[0])); return !(sn&&(+sn.sinif===5||+sn.sinif===6)); }; 
const kur=()=>(S.kur&&S.kur.v)||0.87; /* SOUM-KUR-SABIT (24.11.2026, Melih): € → £ kuru yalnız ECB / kur önbelleğinden, elle değiştirilemez (kayıtlı formdaki elle kur da yok sayılır) */
/* SOUM-UK-KUR (27.10.2026, Melih): € → £ paritesi internetten güncel — edge arb-kur (ECB / frankfurter.app); olmazsa kur_son önbelleği (günlük), o da yoksa 0,87. Elle değiştirilebilir. */
async function kurAl(){ let o=null;
  try{ const r=await SB.functions.invoke("arb-kur",{body:{}}); const d=r&&r.data; if(d&&d.ok&&d.rates&&d.rates.GBP>0) o={v:+d.rates.GBP,tarih:d.tarih,kaynak:"ECB (güncel)"}; }catch(e){}
  if(!o){ try{ const r=await SB.from("kur_son").select("oran,kur_tarihi").eq("para_birimi","GBP").maybeSingle(); if(r&&r.data&&+r.data.oran>0) o={v:+r.data.oran,tarih:r.data.kur_tarihi,kaynak:"kur önbelleği"}; }catch(e){} }
  S.kur=o||{v:0.87,tarih:null,kaynak:"varsayılan (kur alınamadı)"}; kurYaz(); }
function kurYaz(){ const e=$("f_kur"); if(!e) return; delete e.dataset.elle; e.readOnly=true; e.style.background="#f2f4f7"; e.title="Kur otomatik (ECB); değiştirilemez"; if(S.kur) e.value=frN(S.kur.v,4); /* SOUM-KUR-SABIT */
  const h=$("f_kur_h"); if(h&&S.kur) h.textContent="Kur: 1 € = "+frN(S.kur.v,4)+" £ · "+S.kur.kaynak+(S.kur.tarih?" · "+S.kur.tarih.split("-").reverse().join("."):"")+(e.dataset.elle?" · elle değiştirildi":""); }
/* SOUM-UK-TERMIN (27.10.2026, Melih; Fransızca teklifte de "Délai de fabrication"): üretim süresi Ürün Fiyatlandırma'nın Termin (MVT) tablosundan — fiyat_termin, bölge Fransa → yd1, diğer → yd2;
   sütun: projede 68p/78t/78a varsa "68p/78t/78a içeren", yoksa "Std. dışı cam"; satır toplam adede göre (aralığı aşan adette son satır). */
function uretimHafta(){ const T=(S.termin||[]).filter(r=>(r.bolge||"yd1")===($("f_bolge").value==="fr"?"yd1":"yd2")); if(!T.length) return null;
  const adet=S.poz.reduce((a,p)=>a+(p.F||0),0), k68=S.poz.some(p=>/^(68p|78t|78a)/i.test(p.seri||""));
  const ar=r=>{ const m=String(r.aralik||"").match(/\d+/g)||[]; return [+(m[0]||0),+(m[1]||m[0]||0)]; };
  const sat=T.find(r=>{ const [a,b]=ar(r); return adet>=a&&adet<=b; })||T.slice().sort((x,y)=>ar(y)[1]-ar(x)[1])[0];
  const v=+String(k68?sat.ic_68:(sat.std_disi||sat.ic_68)).replace(",","."); return v>0?{v,sat,k68,adet}:null; }
function uretimYaz(){ const e=$("f_uretim"); if(!e||e.dataset.elle) return; const u=uretimHafta(); e.value=u?String(u.v):"10";
  e.title=u?"Termin tablosu: "+u.sat.aralik+" · "+(u.k68?"68p/78t/78a içeren":"Std. dışı cam")+" · toplam "+u.adet+" adet":"Termin tablosu okunamadı; varsayılan 10"; }
const fP=v=>v==null||isNaN(v)?"–":(+v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+(GBP()?" £":" €"); /* SOUM-PARA-ULKE */
const dP=v=>v==null||isNaN(v)?"–":GBP()?"£"+dN(v,2):dN(v,2)+" €"; const pE=(v,d)=>GBP()?"£"+dN(v,d):dN(v,d)+" €";
const fN=(v,d)=>v==null||isNaN(v)?"–":(+v).toLocaleString("tr-TR",{minimumFractionDigits:d,maximumFractionDigits:d});
const frN=(v,d)=>v==null||isNaN(v)?"":(+v).toFixed(d).replace(".",",");
const nrmTxt=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9]+/g," ").trim();
function durum(m,tip){ const e=$("durum"); e.className="durum"+(tip?" "+tip:""); e.innerHTML=m; }

/* ---------------- durum (state) ---------------- */
const S={dosya:[],poz:[],ekstra:[],ekstraTop:0,pdfTop:null,ofTop:null,ofEkstra:0,dpgf:null,cctpAdres:"",rapor:null,cizim:{},
  par:{},sinifL:[],cam:[],seri:null,yd:null,pers:[],firma:null,psi:null};

/* ---------------- Supabase verileri ---------------- */
/* CAM-LISTE-SAYFALI-2 (08.12.2026): cam_listesi 1000 satırı aştı (PostgREST sınırı) — tüm satırlar 1000'lik sayfalarla okunur */
var camLstHepsi=window.camLstHepsi||(window.camLstHepsi=async function(cli,sel,f){ let o=[]; for(let a=0;;a+=1000){ let qq=cli.from("cam_listesi").select(sel); if(f) qq=f(qq); const r=await qq.order("sira").order("id").range(a,a+999); if(r.error) return {data:null,error:r.error}; o=o.concat(r.data||[]); if(!r.data||r.data.length<1000) break; } return {data:o,error:null}; });
async function veriYukle(){
  const q=async(p)=>{ try{ const r=await p; return r&&!r.error?r.data:null; }catch(e){ return null; } };
  const [par,sinif,cam,pers,termin,pas]=await Promise.all([
    q(SB.from("fiyat_parametre").select("anahtar,baslik,fransa_deger,diger_deger")),
    q(SB.from("fiyat_musteri_sinif").select("sinif,ad")),
    q(camLstHepsi(SB,"sira,stok_kodu,kombinasyon,ug,tl,rw,ctr,rw_ctr,sf,kalinlik")),
    q(SB.rpc("personel_adlar")),
    q(SB.from("fiyat_termin").select("*").order("sira").order("id")),
    q(SB.rpc("soum_pas24"))]);
  (par||[]).forEach(r=>S.par[r.anahtar]=r); S.termin=termin||[]; S.pas=pas||[]; kurAl(); S.sinifL=sinif||[]; S.cam=cam||[];
  S.pers=(pers||[]).map(x=>typeof x==="string"?x:(x.ad||x.personel_adlar||"")).filter(Boolean).sort((a,b)=>a.localeCompare(b,"tr"));
  ["f_par","f_haz"].forEach(id=>{ const el=$(id), k="soum_"+id; let son=""; try{ son=localStorage.getItem(k)||""; }catch(e){}
    el.innerHTML='<option value="">— seçiniz —</option>'+S.pers.map(a=>'<option'+(a===son?' selected':'')+'>'+esc(a)+'</option>').join("");
    el.onchange=()=>{ try{ localStorage.setItem(k,el.value); }catch(e){} hesapla(); }; });
  await seriYukle();
  const eks=[]; if(!par) eks.push("fiyat parametreleri"); if(!cam||!cam.length) eks.push("cam listesi"); if(!S.seri) eks.push("Ürün Konfigürasyonu verisi");
  return eks;
}
/* Ürün Konfigürasyonu (seri-secim) sertifika verisi — sayfadan çalışma anında okunur (tek kaynak) */
async function seriYukle(){
  try{
    const t=await (await fetch("../seri-secim/index.html",{cache:"no-store"})).text();
    const blok=(a,son)=>{ const i=t.indexOf(a); if(i<0) throw new Error(a); const j=t.indexOf(son,i); if(j<0) throw new Error(son); return t.slice(i,j+son.length); };
    const code=[blok("const SERI=[","\n];"),blok("const CAM=[","\n];"),blok("const UW_GEO=","};")].join("\n");
    S.seri=new Function(code+"\nreturn {SERI,CAM,UW_GEO};")();
  }catch(e){ console.warn("Ürün Konfigürasyonu okunamadı",e); S.seri=null; }
}
const nrmAd=x=>String(x||"").split(", Ug=")[0].toLowerCase().replace(/akustik/g,"acoustic").replace(/ar we/g,"ar-we").replace(/\s+/g,"");
const nrmAd2=x=>nrmAd(x).replace(/low-e/g,"").replace(/n\(\d+\/\d+\)/g,"");
const nn=v=>v==null||v===""||isNaN(+v)?null:+v;
function camRwc(r){ return nn(r.rw_ctr)!=null?nn(r.rw_ctr):(nn(r.rw)!=null&&nn(r.ctr)!=null?nn(r.rw)+nn(r.ctr):null); }
let CAMRWC_HAZIR=false;
function sertRwcKur(){ if(CAMRWC_HAZIR||!S.seri) return; CAMRWC_HAZIR=true;
  const m1=new Map(), m2=new Map();
  S.cam.forEach(r=>{ const a=nrmAd(r.kombinasyon), b=nrmAd2(r.kombinasyon), rw=camRwc(r); if(!m1.has(a)) m1.set(a,[]); m1.get(a).push(r); if(rw!=null){ if(!m2.has(b)) m2.set(b,[]); m2.get(b).push(r); } });
  S.seri.CAM.forEach(C=>{ const e=m1.get(nrmAd(C.c))||[]; const t=e.find(x=>nn(x.ug)===C.ug)||e[0]; if(t&&camRwc(t)!=null) C.rwc=camRwc(t);
    if(C.rwc==null){ const e2=m2.get(nrmAd2(C.c))||[]; if(e2.length) C.rwc=camRwc(e2[0]); } }); }
/* Ürün değerleri (URUN-KONFIG-LISTE kuralı): Uw = serinin aynı (ya da daha yüksek en yakın) Ug'li sertifika Uw'si; Ürün Rw+Ctr = sertifika camıysa test değeri,
   değilse o seride cam Rw+Ctr'si ≤ olan sertifika camlarının en yükseği (≥); Sg ve Tlg camın kendisi. */
function urunDeger(seriKod,camRow){
  const o={ug:null,uw:null,rw:null,rwAlt:false,sg:null,tl:null,rwc:null};
  if(!camRow) return o;
  o.ug=nn(camRow.ug); o.rwc=camRwc(camRow);
  let sf=nn(camRow.sf); if(sf!=null&&sf>1) sf=sf/100; o.sg=sf;
  let tl=nn(camRow.tl); if(tl!=null&&tl<=1) tl=tl*100; o.tl=tl==null?null:Math.round(tl);
  if(!S.seri) return o; sertRwcKur();
  const Sx=S.seri.SERI.find(x=>x.s===seriKod); if(!Sx) return o;
  const REF=[[1.1,"d"],[0.7,"t36"],[0.6,"t44"]];
  if(o.ug!=null){ const rf=REF.filter(x=>Sx.uw[x[1]]!=null&&x[0]>=o.ug-1e-9).sort((x,y)=>x[0]-y[0])[0]; if(rf) o.uw=Sx.uw[rf[1]]; }
  const ikiz=S.seri.CAM.find(C=>nrmAd(C.c)===nrmAd(camRow.kombinasyon)&&(C.ug==null||o.ug==null||Math.abs(C.ug-o.ug)<1e-9));
  if(ikiz&&ikiz.db[seriKod]!=null){ o.rw=ikiz.db[seriKod]; }
  else if(o.rwc!=null){ let db=null,kr=null; S.seri.CAM.forEach(K=>{ const v=K.db[seriKod]; if(v==null||K.rwc==null) return; if(K.rwc<=o.rwc&&(db==null||v>db||(v===db&&K.rwc===o.rwc))){ db=v; kr=K.rwc; } });
    if(db!=null){ o.rw=db; o.rwAlt=kr<o.rwc; } }
  return o;
}
function seriGeo(seriKod){ const G=S.seri&&S.seri.UW_GEO[seriKod]; const Sx=S.seri&&S.seri.SERI.find(x=>x.s===seriKod);
  let uf=null; if(Sx){ if(typeof Sx.uf==="number") uf=Sx.uf; else if(typeof Sx.uf==="string"){ const a=(Sx.uf.match(/\d+[.,]\d+/g)||[]).map(x=>+x.replace(",",".")); if(a.length) uf=a.reduce((p,q)=>p+q,0)/a.length; } }
  return {df:G?G.df:0.12,bi:G?G.bi:0.014,uf,p2:Sx?Sx.p2:null}; }

/* ---------------- PDF okuma ---------------- */
async function pdfAc(file){
  await yukle(LIB.pdf); pdfjsLib.GlobalWorkerOptions.workerSrc=LIB.worker;
  const doc=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),standardFontDataUrl:LIB.fonts}).promise;
  const pages=[];
  for(let p=1;p<=doc.numPages;p++){ const pg=await doc.getPage(p); const vp=pg.getViewport({scale:1}); const tc=await pg.getTextContent();
    const items=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>({x:it.transform[4],y:vp.height-it.transform[5],h:it.height,w:it.width,s:it.str.trim()})).filter(i=>i.y>30&&i.y<vp.height-25); /* sayfa üst/alt bilgisi (tarih, about:blank, sayfa no) atlanır */
    pages.push({no:p,W:vp.width,H:vp.height,items}); }
  return {doc,pages};
}
const HDR=/^(\d{2,5})(?:[.,]\d+)?mm x (\d{2,5})(?:[.,]\d+)?mm/; /* SOUM-261211-MKB56-ONDALIK (Melike Başaran, form 613 poz 14): Pencad ölçüsü ondalıklı yazılabiliyor («2760.011mm») — tam kısmı alınır */
/* Pencad raporu (Rapor ya da Detaylı Rapor): pozlar, açıklama alanları, fiyat/adet, malzeme listesi (Detaylı), ekstra malzemeler, toplamlar */
function raporCoz(R){
  const poz=[]; let cur=null, ozet=false; const ekstraSat=[]; let exAcik=false; let top=null, alan=null, adetTop=null, baslik=[];
  R.pages.forEach(P=>{
    const it=P.items.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
    if(P.no===1){ baslik=it.filter(i=>i.x<200&&i.y>160&&i.y<200).map(i=>i.s); }
    /* SOUM-POZ-OKU (04.11.2026, Melih): ölçü başlığı iki satıra bölünmüş olabilir ("900mm x" / "1690mm(1.521 m²)"; uzun poz adlarında) → birleştirilir;
       poz numarası başlık hücresindeki 1, 2… sayısı; poz adı birden çok satırsa birleştirilir ("F1A6P-" + "F1A7P" → "F1A6P-F1A7P"). */
    const hdr=it.filter(i=>i.x<200&&HDR.test(i.s)).map(i=>({i,s:i.s,y2:i.y}));
    it.filter(i=>i.x<200&&/^\d{2,5}(?:[.,]\d+)?mm x\s*$/.test(i.s)).forEach(i=>{ const n=it.find(j=>j!==i&&j.x<220&&j.y>i.y&&j.y<i.y+16&&/^\d{2,5}(?:[.,]\d+)?mm/.test(j.s)); if(n) hdr.push({i,s:i.s.trim()+" "+n.s,y2:n.y}); });
    hdr.sort((a,b)=>a.i.y-b.i.y);
    const hs=hdr.map(({i:h,s,y2})=>{ const m=HDR.exec(s);
      const noI=it.filter(i=>i.x<100&&/^\d{1,3}$/.test(i.s)&&i.y<=h.y+2&&i.y>=h.y-22) /* SOUM-261126-MKB10-NO (26.11.2026, Melike Başaran): poz No'su uzun poz adlarında x≈76'ya kayıyor (Villa Blanche 8, 9) */.sort((a,b)=>b.y-a.y)[0];
      const kodL=it.filter(i=>i.x<75&&i.y>h.y+8&&i.y<h.y+62&&!/^\d+$/.test(i.s)&&i.h>=7).sort((a,b)=>a.y-b.y); /* SOUM-261130-F266 (30.11.2026, Melike Başaran): 3–4 satırlık uzun poz adları (THE CONVENT F-266: "WE-0.03a / WE-" + "0.03b / WE-0.5a/" + "WE-0.05b", 3. satır h.y+41) okunur */
      const kodI=kodL[0], kodS=kodL.reduce((a,i)=>a?(a.endsWith("-")?a+i.s:a+" "+i.s):i.s,"");
      const srI=it.find(i=>/^Arbor\//.test(i.s)&&Math.abs(i.y-h.y)<14);
      return {no:noI?+noI.s:null,kod:kodS,w:+m[1],h:+m[2],seri:srI?srI.s.replace(/^Arbor\//,"").trim():"",hy:h.y,hy2:y2,ky:kodI?kodI.y:h.y+26,kyAlt:kodL.length?kodL[kodL.length-1].y:h.y+26,page:P.no,items:[],blob:[]}; });
    hs.forEach(h=>poz.push(h));
    it.forEach(i=>{
      if(/^Özet( |$)/.test(i.s)) { ozet=true; }
      if(/^TOPLAM:/.test(i.s)){ let v=trNum(i.s.split(":")[1]); if(v==null){ const n=it.filter(j=>Math.abs(j.y-i.y)<3&&j.x>i.x&&/^€/.test(j.s)).sort((a,b)=>a.x-b.x)[0]; if(n) v=trNum(n.s); } if(v!=null) top=v; }
      if(/^Toplam Alan:?/.test(i.s)){ /* değer ayrı öğe */ }
      const h=hs.filter(x=>x.hy-2<=i.y).sort((a,b)=>b.hy-a.hy)[0]||(ozet?null:cur);
      if(h&&!ozet){ i._pg=P.no; h.items.push(i); h.blob.push(i.s); }
    });
    if(hs.length) cur=hs[hs.length-1];
    /* Toplam satırları */
    it.forEach((i,k)=>{ if(/^Toplam Alan:/.test(i.s)){ const n=it.find(j=>Math.abs(j.y-i.y)<3&&j.x>i.x&&/m²/.test(j.s)); if(n) alan=trNum(n.s.replace("m²","")); }
      if(/^Doğrama Adeti:/.test(i.s)){ const n=it.find(j=>Math.abs(j.y-i.y)<3&&j.x>i.x&&/^\d{1,3}(\.\d{3})*$/.test(j.s)); if(n) adetTop=+n.s.replace(/\./g,""); } /* SOUM-261126-MKB10-ADET: 1.576 biçimi */ });
    /* Özet Extra Malzemeler tablosu */
    const ex=it.filter(i=>/Özet Extra Malzemeler/.test(i.s)).map(e=>e.y); /* SOUM-EKSTRA-TUM (04.11.2026, Melih Başaran): tablonun tüm satırları; € olmayan satır kesmez (bölünen kod/ad birleşir), Toplam yoksa sonraki sayfada sürer */
    if(!ex.length&&exAcik) ex.push(-1e9); exAcik=false;
    ex.forEach(ey=>{ const sat=[]; let son=null, bitti=false; const e={y:ey};
      it.filter(i=>i.y>e.y+2).forEach(i=>{ const r=sat.find(r=>Math.abs(r.y-i.y)<3); if(r) r.c.push(i); else sat.push({y:i.y,c:[i]}); });
      for(const r of sat.sort((a,b)=>a.y-b.y)){ r.c.sort((a,b)=>a.x-b.x); const t=r.c.map(c=>c.s);
        if(/^Stok No/.test(t[0])) continue; if(t.some(x=>/^toplam/i.test(x))) { bitti=true; break; } /* SOUM-261208-OKA-EKSTRA (08.12.2026, Okan Altun / Melike Başaran, #492 Denfert - MR, Pencad 11530): Pencad tablo sonu artık «TOPLAM :» (büyük harf) — büyük/küçük harf duyarsız; yakalanmayınca sonraki sayfalardaki genel Özet (birim fiyata dahil malzemeler) ekstra okunuyordu */
        const eur=r.c.filter(c=>/^€/.test(c.s)); if(eur.length<2) { if(son===null){ if(ey<-1e8&&/^Özet$/.test(String(t[0]).trim())) { bitti=true; break; } continue; } /* SOUM-261208-OKA-EKSTRA: önceki sayfadan süren tablo genel «Özet» başlığına gelirse biter */ if(/Özet|Extra Malzemeler/.test(t.join(" "))) { bitti=true; break; }
          const k0=r.c[0]; if(son.kod.endsWith("-")&&k0.x<son._x+20) son.kod+=k0.s; else if(son._ax!=null&&r.c.some(c=>Math.abs(c.x-son._ax)<20)) son.ad+=" "+r.c.filter(c=>Math.abs(c.x-son._ax)<20).map(c=>c.s).join(" "); continue; }
        const kod=t[0], ad=r.c.filter(c=>c.x>r.c[0].x+20&&!/^[€\d]/.test(c.s)&&!/^(mt|Ad|m²|l|m)$/.test(c.s)).map(c=>c.s)[0]||"";
        const miktar=trNum((r.c.find(c=>/^\d+([.,]\d+)?$/.test(c.s)&&c.x>r.c[0].x+60)||{}).s);
        const birim=(r.c.find(c=>/^(mt|Ad|m²|l|m)$/.test(c.s))||{}).s||"";
        const adC=r.c.find(c=>c.x>r.c[0].x+20&&!/^[€\d]/.test(c.s)&&!/^(mt|Ad|m²|l|m)$/.test(c.s));
        son={kod,ad,miktar,birim,fiyat:trNum(eur[0].s),tutar:trNum(eur[eur.length-1].s)}; Object.defineProperty(son,"_x",{value:r.c[0].x,enumerable:false}); Object.defineProperty(son,"_ax",{value:adC?adC.x:null,enumerable:false}); ekstraSat.push(son); }
      if(!bitti&&son) exAcik=true;
    });
  });
  /* pozları ayrıştır */
  poz.forEach(p=>{
    const stokH=p.items.find(i=>/^Stok No$/.test(i.s)&&i._pg===p.page&&i.y>p.ky); const yEnd=stokH?stokH.y-4:1e9;
    const its=p.items.filter(i=>i._pg===p.page&&i.y<yEnd);
    const lab=its.filter(i=>/:$/.test(i.s)&&i.x>180&&i.x<300&&i.y>p.ky-30).sort((a,b)=>a.y-b.y);
    const val=its.filter(i=>i.x>=280&&i.x<405&&!/:$/.test(i.s)&&!/^€/.test(i.s)/* SOUM-261124-MKB7: fiyat sütunu değere karışmaz */&&i.h>=10&&!/^Arbor\//.test(i.s)&&!/^(Fiyat|Adet|Tutar)$/.test(i.s));
    const A={};
    lab.forEach((l,k)=>{ const ny=k<lab.length-1?lab[k+1].y:1e9; const v=val.filter(i=>i.y>=l.y-2&&i.y<ny-2).sort((a,b)=>a.y-b.y||a.x-b.x);
      let s=""; v.forEach(i=>{ s=s?(s.endsWith("-")?s+i.s:s+" "+i.s):i.s; });
      const key=l.s.replace(/:$/,"").trim().replace(/^.*valandırma$/,"Havalandırma"); if(!(key in A)) A[key]=s.trim(); });
    if(A.Cam!=null){ A.CamHam=A.Cam; A.Cam=camTemiz(A.Cam); } /* SOUM-261124-MKB7 */
    p.A=A;
    const eur=its.filter(i=>/^€[\d.,]+$/.test(i.s)&&i.x>355&&i.y>p.ky-40) /* SOUM-261126-MKB10-ADET (26.11.2026, Melike Başaran): büyük tutarlı satırda birim fiyat x≈391'e kayınca okunmuyor, adet 1 ve fiyat=tutar çıkıyordu (ÖZET_261126 poz 1: 1101 adet) */.sort((a,b)=>a.y-b.y||a.x-b.x);
    const satir=eur.length?eur.filter(e=>Math.abs(e.y-eur[0].y)<3).sort((a,b)=>a.x-b.x):[];
    p.fiyat=satir.length?trNum(satir[0].s):null; p.tutar=satir.length?trNum(satir[satir.length-1].s):null;
    const ad=satir.length?its.find(i=>/^\d+$/.test(i.s)&&Math.abs(i.y-satir[0].y)<3&&i.x>satir[0].x&&i.x<satir[satir.length-1].x):null;
    p.adet=ad?+ad.s:(p.fiyat&&p.tutar?Math.round(p.tutar/p.fiyat):null);
    /* çizim alanı: sol hücre (x 36–214), kod satırının altından çizim etiketlerinin sonuna */
    const ciz=its.filter(i=>i.x<214&&i.y>p.ky+4&&i.h<9);
    const ilkTablo=its.find(i=>/^Stok No$/.test(i.s));
    const cz=ciz.filter(i=>!ilkTablo||i.y<ilkTablo.y-4);
    const maxY=cz.length?Math.max(...cz.map(i=>i.y)):p.ky+150;
    p.bbox={page:p.page,x0:36,x1:214,y0:p.ky+6,y1:Math.min(maxY+7,(ilkTablo?ilkTablo.y-10:1e9))};
    /* SOUM-POZ-OKU: çizim, tablo çizgileriyle çerçevelenmiş sol hücreden alınır (başlık satırının altındaki ilk yatay çizgi → sonraki yatay çizgi, sol/sağ dikey çizgilerin içi) */
    p.cerceve={page:p.page,x0:28,x1:224,y0:Math.max(0,p.hy-24),y1:stokH?stokH.y-2:p.ky+560,ust:Math.max(p.kyAlt||0,p.hy2||p.hy)+1};
    p.metin=p.blob.join("\n");
  });
  return {poz,ekstra:ekstraSat,top,alan,adetTop,baslik};
}
async function cizimCerceve(R,b,olcek){ olcek=olcek||3;
  const cv=await sayfaCiz(R,b.page,olcek); const X=Math.round(b.x0*olcek), Y=Math.round(b.y0*olcek), W=Math.round((b.x1-b.x0)*olcek), Hh=Math.min(Math.round((b.y1-b.y0)*olcek),cv.height-Y); /* SOUM-KIRMIZI-SINIR: sayfa altını aşmaz */
  if(W<20||Hh<20) return null; const d=cv.getContext("2d").getImageData(X,Y,W,Hh).data, kara=k=>d[k]<140&&d[k+1]<140&&d[k+2]<140&&Math.max(d[k],d[k+1],d[k+2])-Math.min(d[k],d[k+1],d[k+2])<40; /* yalnız gri/siyah tablo çizgisi (mavi/kırmızı ölçü çizgileri değil) */
  const sat=[]; for(let y=0;y<Hh;y++){ let n=0; for(let x=0;x<W;x++) if(kara((y*W+x)*4)) n++; sat.push(n); } const mx=Math.max(...sat); if(mx<W*0.8) return null;
  const yat=[]; sat.forEach((n,y)=>{ if(n>=mx*0.97) yat.push(y); }); /* tablo çizgisi = en uzun yatay çizgi boyu (ölçü çizgileri daha kısa) */
  const gr=a=>a.reduce((g,v)=>{ const s=g[g.length-1]; if(s&&v-s[1]<=olcek*4) s[1]=v; else g.push([v,v]); return g; },[]); /* çift çizgili kenarlar tek sayılır */
  const ust=(b.ust-b.y0)*olcek, Y1=gr(yat).filter(s=>s[0]>ust); if(Y1.length<2) return null;
  let ya=Y1[0][1]+1, yb=Y1[1][0]-1, bh=yb-ya; if(bh<30) return null;
  const dik=[]; for(let x=0;x<W;x++){ let n=0; for(let y=ya;y<yb;y++) if(kara((y*W+x)*4)) n++; if(n>bh*0.85) dik.push(x); }
  const V=gr(dik); if(V.length<2) return null; let xa=V[0][1]+1, xb=V[V.length-1][0]-1; if(xb-xa<30) return null;
  { const bos=k=>d[k]>235&&d[k+1]>235&&d[k+2]>235, x0=xa+3*olcek, x1=xb-3*olcek; let son=-1; for(let y=yb-3*olcek;y>ya;y--){ let dolu=0; for(let x=x0;x<x1;x++) if(!bos((y*W+x)*4)){ dolu=1; break; } if(dolu){ son=y; break; } } if(son>ya&&son+10*olcek<yb) yb=son+10*olcek; } /* SOUM-261211-MKB56-ALTBOS (Melike Başaran, form 610 poz 11, 21 … 181): stok tablosu sonraki sayfaya geçince çizim hücresinin alt çizgisi sayfa sonunda kalıyor, görsel sayfa boyu boşlukla küçülüyordu — alttaki boş satırlar kırpılır */
  const s=3; const g=kirmiziSinir(cv,[X+xa+s,Y+ya+s,X+xb-s,Y+yb-s],olcek); return kirp(cv,g[0],g[1],g[2]-g[0],g[3]-g[1]); }
/* SOUM-KIRMIZI-REF (06.11.2026): kırmızı ölçü çizgileri referans — kırpma alanı tüm kırmızı çizgileri ve ölçü yazılarını içerecek kadar genişletilir */
function kirmiziGenislet(cv,r,a,olcek){ const ax0=Math.max(0,Math.round(a[0])), ay0=Math.max(0,Math.round(a[1])), ax1=Math.min(cv.width,Math.round(a[2])), ay1=Math.min(cv.height,Math.round(a[3])), aw=ax1-ax0, ah=ay1-ay0; if(aw<5||ah<5) return r;
  const d=cv.getContext("2d").getImageData(ax0,ay0,aw,ah).data; let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<ah;y++) for(let x=0;x<aw;x++){ const k=(y*aw+x)*4; if(d[k]>=170&&d[k+1]<=110&&d[k+2]<=110&&d[k]-d[k+1]>=90){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } }
  if(x1<0) return r; x0+=ax0; x1+=ax0; y0+=ay0; y1+=ay0; const m=Math.round(12*olcek), o=r.slice();
  if(x0<r[0]) o[0]=Math.max(ax0,x0-m); if(y0<r[1]) o[1]=Math.max(ay0,y0-m); if(x1>r[2]) o[2]=Math.min(ax1,x1+m); if(y1>r[3]) o[3]=Math.min(ay1,y1+m); return o; }
/* SOUM-KIRMIZI-SINIR (09.11.2026, Melike Başaran örnek Excel'i): görsel en dıştaki kırmızı ölçü çizgisinde biter — kırmızı çizgi ve üzerindeki ölçü yazısı kalır, dışındaki mavi ölçü çizgileri (ör. 2460 / 537) kesilir; çizim hücresi dışına taşma yok */
function kirmiziSinir(cv,r,olcek){ const x0=Math.max(0,Math.round(r[0])), y0=Math.max(0,Math.round(r[1])), x1=Math.min(cv.width,Math.round(r[2])), y1=Math.min(cv.height,Math.round(r[3])), w=x1-x0, h=y1-y0; if(w<20||h<20) return r;
  const d=cv.getContext("2d").getImageData(x0,y0,w,h).data, K=(x,y)=>(y*w+x)*4, dolu=k=>d[k]<235||d[k+1]<235||d[k+2]<235, kir=k=>d[k]>=170&&d[k+1]<=110&&d[k+2]<=110&&d[k]-d[k+1]>=90;
  let cx0=w,cy0=h,cx1=-1,cy1=-1; const kc=new Array(w).fill(0), kr=new Array(h).fill(0);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const k=K(x,y); if(dolu(k)){ if(x<cx0)cx0=x; if(x>cx1)cx1=x; if(y<cy0)cy0=y; if(y>cy1)cy1=y; } if(kir(k)){ kc[x]++; kr[y]++; } }
  if(cx1<0) return r; const cw=cx1-cx0+1, ch=cy1-cy0+1, o=[cx0,cy0,cx1+1,cy1+1];
  /* gövde: dolgu renkli pikseller (çerçeve/cam); kırmızı ölçü ve mavi ölçü çizgisi hariç */
  const mavi=k=>d[k+2]-d[k]>=40&&d[k+2]-d[k+1]>=20&&!(d[k]<100&&d[k+1]>190), pembe=k=>d[k]-d[k+1]>=40&&d[k]-d[k+2]>=40&&Math.abs(d[k+1]-d[k+2])<30, govde=k=>{ const mx=Math.max(d[k],d[k+1],d[k+2]), mn=Math.min(d[k],d[k+1],d[k+2]); return mx-mn>40&&!pembe(k)&&!mavi(k); };
  const gc=new Array(w).fill(0), gr=new Array(h).fill(0); for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(govde(K(x,y))){ gc[x]++; gr[y]++; }
  const esik=Math.max(3,Math.round(2*olcek)); let bx0=-1,bx1=-1,by0=-1,by1=-1; for(let x=0;x<w;x++) if(gc[x]>=esik){ if(bx0<0) bx0=x; bx1=x; } for(let y=0;y<h;y++) if(gr[y]>=esik){ if(by0<0) by0=y; by1=y; }
  const gv=bx0>=0&&bx1-bx0>20*olcek&&by1-by0>20*olcek;
  const gen=Math.round(35*olcek), bos=1;
  /* dikey kırmızı ölçü çizgileri (sol/sağ) */
  const dik=[]; for(let x=0;x<w;x++) if(kc[x]>=Math.min(ch*0.3,10*olcek)) dik.push(x);
  const yat=[]; for(let y=0;y<h;y++) if(kr[y]>=Math.min(cw*0.3,10*olcek)) yat.push(y);
  const kapsam=(dikey,p)=>{ let a=1e9,b=-1; if(dikey){ for(let y=0;y<h;y++) if(kir(K(p,y))){ if(y<a)a=y; if(y>b)b=y; } } else { for(let x=0;x<w;x++) if(kir(K(x,p))){ if(x<a)a=x; if(x>b)b=x; } } return [a,b]; };
  const kes=(dikey,p,yon)=>{ const s=kapsam(dikey,p), L=s[1]-s[0]; if(L<20) return null; const a=s[0]+Math.round(L*0.15), b=s[1]-Math.round(L*0.15), bant=b-a+1;
    let enk=null,enkN=1e9; for(let i=1;i<gen;i++){ const q=p+yon*i; if(q<0||q>=(dikey?w:h)) return q<0?0:(dikey?w:h); let n=0,m=0; for(let j=a;j<=b;j++){ const k=dikey?K(q,j):K(j,q); if(dolu(k)) n++; if(mavi(k)) m++; }
      if(m>=bant*0.5&&i>bos) return enk!=null?enk:q-yon; /* dıştaki mavi ölçü çizgisine gelindi: aradaki en boş sütunda kes */
      if(n===0&&i>bos) return q; if(i>bos&&n<enkN){ enkN=n; enk=q; } } return enk; };
  const ay=2*olcek, sol=dik.filter(x=>gv?x<bx0-ay:x<cx0+cw*0.3), sag=dik.filter(x=>gv?x>bx1+ay:x>cx1-cw*0.3), ust=yat.filter(y=>gv?y<by0-ay:y<cy0+ch*0.3), alt=yat.filter(y=>gv?y>by1+ay:y>cy1-ch*0.3); /* yalnız çizimin dış bandındaki uzun kırmızı çizgiler ölçü çizgisidir */
  if(sol.length){ const c=kes(true,Math.min(...sol),-1); if(c!=null&&c>o[0]) o[0]=c; }
  if(sag.length){ const c=kes(true,Math.max(...sag),1); if(c!=null&&c<o[2]) o[2]=c; }
  if(ust.length){ const c=kes(false,Math.min(...ust),-1); if(c!=null&&c>o[1]) o[1]=c; }
  if(alt.length){ const c=kes(false,Math.max(...alt),1); if(c!=null&&c<o[3]) o[3]=c; }
  return [x0+o[0],y0+o[1],x0+o[2],y0+o[3]]; }
async function sayfaCiz(R,page,olcek){ if(!R._cv) R._cv={}; const key=page+"@"+olcek;
  if(!R._cv[key]){ const pg=await R.doc.getPage(page); const vp=pg.getViewport({scale:olcek}); const cv=document.createElement("canvas"); cv.width=vp.width; cv.height=vp.height;
    const ctx=cv.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,cv.width,cv.height); await pg.render({canvasContext:ctx,viewport:vp}).promise; R._cv[key]=cv; } return R._cv[key]; }
function kirp(cv,x,y,w,h){ w=Math.round(w); h=Math.round(h); if(w<5||h<5) return null;
  const o=document.createElement("canvas"); o.width=w; o.height=h; o.getContext("2d").drawImage(cv,x,y,w,h,0,0,w,h);
  const c=o.getContext("2d"), d=c.getImageData(0,0,w,h).data; let x0=w,y0=h,x1=0,y1=0;
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ const k=(yy*w+xx)*4; if(d[k]<235||d[k+1]<235||d[k+2]<235){ if(xx<x0)x0=xx; if(xx>x1)x1=xx; if(yy<y0)y0=yy; if(yy>y1)y1=yy; } }
  if(x1<=x0||y1<=y0) return null;
  const p=6, q=document.createElement("canvas"); q.width=x1-x0+2*p; q.height=y1-y0+2*p; const qc=q.getContext("2d"); qc.fillStyle="#fff"; qc.fillRect(0,0,q.width,q.height);
  qc.drawImage(o,x0,y0,x1-x0+1,y1-y0+1,p,p,x1-x0+1,y1-y0+1); return {url:q.toDataURL("image/png"),w:q.width,h:q.height}; }
async function cizimAl(R,bbox,olcek){
  olcek=olcek||3; const key=bbox.page;
  if(!R._cv) R._cv={};
  if(!R._cv[key]){ const pg=await R.doc.getPage(bbox.page); const vp=pg.getViewport({scale:olcek}); const cv=document.createElement("canvas"); cv.width=vp.width; cv.height=vp.height;
    const ctx=cv.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,cv.width,cv.height); await pg.render({canvasContext:ctx,viewport:vp}).promise; R._cv[key]=cv; }
  const cv=R._cv[key]; const g=kirmiziSinir(cv,kirmiziGenislet(cv,[bbox.x0*olcek,bbox.y0*olcek,bbox.x1*olcek,bbox.y1*olcek],[28*olcek,bbox.y0*olcek,224*olcek,(bbox.y1+40)*olcek],olcek),olcek); const x=g[0], y=g[1], w=g[2]-g[0], h=g[3]-g[1];
  const o=document.createElement("canvas"); o.width=Math.round(w); o.height=Math.round(h); o.getContext("2d").drawImage(cv,x,y,w,h,0,0,w,h);
  /* beyaz kenarları kırp */
  const c=o.getContext("2d"), d=c.getImageData(0,0,o.width,o.height).data; let x0=o.width,y0=o.height,x1=0,y1=0;
  for(let yy=0;yy<o.height;yy++) for(let xx=0;xx<o.width;xx++){ const k=(yy*o.width+xx)*4; if(d[k]<235||d[k+1]<235||d[k+2]<235){ if(xx<x0)x0=xx; if(xx>x1)x1=xx; if(yy<y0)y0=yy; if(yy>y1)y1=yy; } }
  if(x1<=x0||y1<=y0) return null;
  const p=6, q=document.createElement("canvas"); q.width=x1-x0+2*p; q.height=y1-y0+2*p; const qc=q.getContext("2d"); qc.fillStyle="#fff"; qc.fillRect(0,0,q.width,q.height);
  qc.drawImage(o,x0,y0,x1-x0,y1-y0,p,p,x1-x0,y1-y0);
  return {url:q.toDataURL("image/png"),w:q.width,h:q.height};
}

/* ---------------- DPGF (Bordereau) ve CCTP ---------------- */
async function dpgfCoz(file){
  await yukle(LIB.xlsx);
  const wb=XLSX.read(new Uint8Array(await file.arrayBuffer()),{type:"array"});
  let out=null;
  wb.SheetNames.forEach(sn=>{ if(out) return; const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:"",raw:true});
    let hr=-1, col={};
    A.forEach((r,i)=>{ if(hr>=0) return; const t=r.map(x=>nrmTxt(x)); const pi=t.findIndex(x=>/type de pose/.test(x)); if(pi>=0){ hr=i; col.pose=pi; } });
    if(hr<0) return;
    const hdr2=(A[hr+1]||[]).map(nrmTxt), hdr1=A[hr].map(nrmTxt);
    const bul=(re,arr)=>arr.findIndex(x=>re.test(x));
    col.rep=bul(/^repere$/,hdr2); if(col.rep<0) col.rep=bul(/repere/,hdr1);
    col.L=bul(/^l$/,hdr1); col.H=bul(/^h$/,hdr1); col.Q=bul(/^q ?u$|^qte|^q$/,hdr1);
    col.comp=bul(/composition/,hdr1); col.div=bul(/divers/,hdr1); col.vit=bul(/nature du vitrage/,hdr1); col.occ=bul(/occ/,hdr1);
    col.uw=bul(/^uw$/,hdr1); const rws=hdr1.map((x,i)=>/rw ?ctr/.test(x)?i:-1).filter(i=>i>=0); col.rw=rws[0]; col.tl=bul(/^tl$/,hdr1); col.fs=bul(/^fs$|^sw$|^g$/,hdr1);
    const ust={}; A.slice(0,hr).forEach(r=>r.forEach((c,i)=>{ const t=nrmTxt(c); if(/^chantier/.test(t)) ust.chantier=String(r.slice(i+1).find(x=>String(x).trim())||"").trim(); if(/^acheteur/.test(t)) ust.acheteur=String(r.slice(i+1).find(x=>String(x).trim())||"").trim(); if(/^lot concern/.test(t)) ust.lot=String(r.slice(i+1).find(x=>String(x).trim())||"").trim(); }));
    const sat=[];
    for(let i=hr+2;i<A.length;i++){ const r=A[i]; const rep=String(r[col.rep]||"").trim(); const L=nn(r[col.L]); if(!rep||L==null) continue;
      const g=k=>col[k]>=0&&col[k]!=null?r[col[k]]:"";
      sat.push({rep,kod:rep.split(/\s+-\s+/)[0].trim(),L,H:nn(g("H")),Q:nn(g("Q")),pose:String(g("pose")).trim(),comp:String(g("comp")).trim(),div:String(g("div")).trim(),vit:String(g("vit")).trim(),occ:String(g("occ")).trim(),
        uw:nn(g("uw")),rw:nn(g("rw")),tl:nn(g("tl")),fs:nn(g("fs"))}); }
    if(sat.length) out={ust,sat,sayfa:sn,dosya:file.name};
  });
  return out;
}
async function cctpAdres(file){
  const R=await pdfAc(file); const t=R.pages.slice(0,8).map(p=>p.items.map(i=>i.s).join(" ")).join(" ").replace(/\s+/g," ");
  let m=/situ[ée]e\s+(?:au\s+|à\s+|en\s+)?((?:\d+[\s,]*)?(?:rue|boulevard|bd|avenue|av\.|place|quai|chemin|allée|impasse|route)\s[^,.;()]{2,60}?)\s+dans le\s+(\d+)\s*-?\s*[èe]me arrondissement de ([A-Z][a-zé]+)\s*\((\d{5})\)/i.exec(t);
  if(m){ const s=m[1].trim(); return s.charAt(0).toUpperCase()+s.slice(1)+", "+m[4]+" "+m[3]; }
  m=/situ[ée]e\s+(?:au\s+|à\s+|en\s+)?((?:\d+[\s,]*)?(?:rue|boulevard|bd|avenue|place|quai|chemin|allée|impasse|route)\s[^,.;()]{2,60}?)[^.]{0,80}?\((\d{5})\)/i.exec(t);
  if(m){ const s=m[1].trim(); return s.charAt(0).toUpperCase()+s.slice(1)+", "+m[2]; }
  return "";
}

/* SOUM-261113-GORSEL (13.11.2026, Melike Başaran): Pencad poz görselinden açılım tipi ve kanat sayısı (piksel analizi).
   Mavi (cam) alanlar ayrı bölge; bölgedeki kırmızı çizgi: yoksa sabit, bölgeyi kaplayan üçgen = kanat (tepe yanda → yana açılım, tepe üstte → vasistas, ikisi → çift açılım),
   dikey ok = giyotin kanadı, küçük + = sabit (giyotin görünümlü). Cam yoksa ve kırmızı üçgen varsa tek kanatlı kapı. Üst kenar eğimli/kemerli → Arched.
   Kanadın üstündeki sabit → üst ışıklık, altındaki → alt sabit. Kanat sayısı = kanat bölgeleri (kapı 1). Sonuç bulunamazsa null (Pencad metni kullanılır). */
async function gorselSinif(url){
  const im=new Image(); await new Promise((ok,no)=>{ im.onload=ok; im.onerror=no; im.src=url; });
  let W=im.naturalWidth, Hh=im.naturalHeight; if(W<20||Hh<20) return null; const sc=Math.min(1,700/Math.max(W,Hh)); W=Math.max(1,Math.round(W*sc)); Hh=Math.max(1,Math.round(Hh*sc));
  const cv=document.createElement("canvas"); cv.width=W; cv.height=Hh; const cx=cv.getContext("2d"); cx.fillStyle="#fff"; cx.fillRect(0,0,W,Hh); cx.drawImage(im,0,0,W,Hh);
  const d=cx.getImageData(0,0,W,Hh).data, N=W*Hh;
  const T=new Uint8Array(N); /* 0 diğer, 1 cam (mavi), 2 kırmızı, 3 geçiş (pembe/açık mavi kenar) */
  for(let i=0;i<N;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), s=mx?(mx-mn)/mx:0;
    let h=0; if(mx>mn){ if(mx===r) h=60*(((g-b)/(mx-mn))%6); else if(mx===g) h=60*((b-r)/(mx-mn)+2); else h=60*((r-g)/(mx-mn)+4); if(h<0) h+=360; }
    if(r>=170&&g<=110&&b<=110&&r-g>=90) T[i]=2; else if(h>=160&&h<=230&&s>=0.12&&mx>=150&&b>=r+25) T[i]=1; else if(s>=0.25&&(h>=285||h<=12)&&mx>=140) T[i]=3; }
  const L=new Int32Array(N).fill(-1), B=[]; const q=new Int32Array(N);
  for(let i=0;i<N;i++){ if(T[i]!==1||L[i]>=0) continue; const id=B.length; let qh=0,qt=0; q[qt++]=i; L[i]=id; const o={x0:W,x1:-1,y0:Hh,y1:-1,n:0,cam:0,kir:[],kenar:false};
    while(qh<qt){ const k=q[qh++], x=k%W, y=(k-x)/W; o.n++; if(T[k]===1) o.cam++; if(T[k]>=2) o.kir.push(k); if(x<o.x0)o.x0=x; if(x>o.x1)o.x1=x; if(y<o.y0)o.y0=y; if(y>o.y1)o.y1=y; if(x===0||y===0||x===W-1||y===Hh-1) o.kenar=true;
      const nb=[x>0?k-1:-1,x<W-1?k+1:-1,y>0?k-W:-1,y<Hh-1?k+W:-1]; for(const j of nb){ if(j>=0&&L[j]<0&&T[j]>0){ L[j]=id; q[qt++]=j; } } }
    B.push(o); }
  const C=B.filter(o=>!o.kenar&&o.cam>=Math.max(150,N*0.008)&&(o.x1-o.x0)>=10&&(o.y1-o.y0)>=10);
  const sinif=o=>{ const w=o.x1-o.x0+1, h=o.y1-o.y0+1; if(o.kir.length<Math.max(8,o.n*0.002)) return {t:"sabit"};
    let a=W,b2=-1,c=Hh,e=-1; o.kir.forEach(k=>{ const x=k%W, y=(k-x)/W; if(x<a)a=x; if(x>b2)b2=x; if(y<c)c=y; if(y>e)e=y; }); const rw=(b2-a+1)/w, rh=(e-c+1)/h;
    if(rw>0.5&&rh>0.5){ const z={sol:0,sag:0,ust:0,alt:0}, mx=Math.max(3,0.12*w), my=Math.max(3,0.12*h);
      o.kir.forEach(k=>{ const x=k%W-o.x0, y=(k-k%W)/W-o.y0; if(y>0.3*h&&y<0.7*h){ if(x<mx) z.sol++; if(x>w-1-mx) z.sag++; } if(x>0.3*w&&x<0.7*w){ if(y<my) z.ust++; if(y>h-1-my) z.alt++; } });
      const es=Math.max(3,Math.round(Math.min(w,h)*0.02)); return {t:"ucgen",sol:z.sol>=es,sag:z.sag>=es,ust:z.ust>=es,alt:z.alt>=es}; }
    let ort=0; const my2=Math.round((c+e)/2); o.kir.forEach(k=>{ const y=(k-k%W)/W; if(Math.abs(y-my2)<=1) ort++; }); /* artı: ortadaki yatay çizgi kırmızı alan eninin çoğunu kaplar; ok: ortada yalnız gövde */
    return ort>=0.6*(b2-a+1)?{t:"arti"}:{t:"ok"}; };
  C.forEach(o=>{ o.s=sinif(o); o.cy=(o.y0+o.y1)/2; o.cxx=(o.x0+o.x1)/2; });
  const kanatlar=C.filter(o=>o.s.t==="ucgen"||o.s.t==="ok"), sabitler=C.filter(o=>o.s.t==="sabit"||o.s.t==="arti");
  /* kemer: en üstteki cam bölgesinin üst kenarı yatay değil */
  let arched=false; const ust0=C.slice().sort((a,b)=>a.y0-b.y0)[0];
  if(ust0){ const w=ust0.x1-ust0.x0+1, h=ust0.y1-ust0.y0+1, id=B.indexOf(ust0), tY=f=>{ const x=Math.round(ust0.x0+f*(w-1)); for(let y=ust0.y0;y<=ust0.y1;y++) if(L[y*W+x]===id&&T[y*W+x]===1) return y; return null; }; /* SOUM-261116-GORSEL: yalnız cam (mavi) pikseli; üst profildeki kırmızı menteşe işareti/gri profil kemer sayılmaz */
    const v=[0.12,0.3,0.5,0.7,0.88].map(tY); if(v.every(x=>x!=null)){ const es=Math.max(4,0.05*h), art=v.every((x,i)=>!i||x>=v[i-1]-1), azl=v.every((x,i)=>!i||x<=v[i-1]+1); arched=(v[2]<Math.min(v[0],v[4])-es&&v[1]<v[0]&&v[3]<v[4])||(Math.abs(v[0]-v[4])>es&&(art||azl)); } }
  const r={kl:kanatlar.map(o=>{ const s=o.s, yan=s.sol||s.sag; return {a:(o.x1-o.x0+1)*(o.y1-o.y0+1),en:s.t==="ok"?"Sash window":yan&&(s.ust||s.alt)?"Tilt and turn window":yan?"Side Hung window":s.ust&&!s.alt?"Tilt window":""}; }) /* SOUM-261123-MKB5: kanat alanları ve tipleri (Kapı → en büyük kanat door) */,kanat:kanatlar.length,arched,ust:false,alt:false,tip:"",en:"",tr:"",sabitN:sabitler.length,vas:kanatlar.filter(o=>o.s.t==="ucgen"&&o.s.ust&&!o.s.alt&&!o.s.sol&&!o.s.sag).length}; /* SOUM-261123-MKB3: vasistas kanat sayısı */
  if(!C.length){ let n=0,a=W,b2=-1,c=Hh,e=-1; for(let i=0;i<N;i++) if(T[i]>=2){ n++; const x=i%W,y=(i-x)/W; if(x<a)a=x; if(x>b2)b2=x; if(y<c)c=y; if(y>e)e=y; }
    if(n>=20&&(b2-a)>0.35*W&&(e-c)>0.35*Hh) return Object.assign(r,{kanat:1,tip:"kapi",en:"Single door",tr:"Tek kanatlı kapı"}); return null; }
  const arti=sabitler.some(o=>o.s.t==="arti");
  if(arti&&kanatlar.some(o=>o.s.t==="ucgen")) Object.assign(r,{tip:"giyotinGor",en:"Sash appearance window",tr:"Üst sabit alt vasistas giyotin görünümlü"});
  else if(kanatlar.length&&kanatlar.every(o=>o.s.t==="ok")) Object.assign(r,{tip:"giyotin",en:"Sash Window",tr:kanatlar.length>=2?"İki kanatlı giyotin":"Giyotin"});
  else if(kanatlar.length===2&&kanatlar.every(o=>o.s.t==="ucgen")&&Math.abs(kanatlar[0].cy-kanatlar[1].cy)<0.25*Math.max(kanatlar[0].y1-kanatlar[0].y0,1)){ const [s1,s2]=kanatlar.slice().sort((a,b)=>a.cxx-b.cxx);
    if(s1.s.sag&&s2.s.sol) Object.assign(r,{tip:"fransiz",en:"French opening window",tr:"Fransız açılım"}); } /* SOUM-261123-MKB4-FRWIN (23.11.2026, Melike Başaran): EN French Window → French opening window */
  else if(kanatlar.length===1&&kanatlar[0].s.t==="ucgen"){ const s=kanatlar[0].s, yan=s.sol||s.sag;
    if(yan&&(s.ust||s.alt)) Object.assign(r,{tip:"cift",en:"Tilt and turn window",tr:"Çift açılım"}); else if(yan) Object.assign(r,{tip:"tek",en:"Side Hung window",tr:"Tek açılım"}); else if(s.ust&&!s.alt) Object.assign(r,{tip:"vasistas",en:"Tilt window",tr:"Vasistas"}); /* SOUM-261116-GORSEL (16.11.2026, Melike Başaran): mavi alanda tepesi üstte üçgen → vasistas (Tilt window) */ }
  else if(!kanatlar.length) Object.assign(r,{tip:"sabit",en:"Fixed window",tr:"Sabit"});
  if(!r.tip&&kanatlar.length&&kanatlar.every(o=>o.s.t==="ucgen"&&o.s.ust&&!o.s.alt&&!o.s.sol&&!o.s.sag)) Object.assign(r,{tip:"vasistas",en:"Tilt window",tr:kanatlar.length>=2?"İki kanatlı vasistas":"Vasistas"}); /* SOUM-261123-MKB4-VAS (23.11.2026, Melike Başaran): mavi alanda tepesi üstte üçgen = vasistas kanat; birden çok kanat yan yana da vasistas (FR Soufflet, EN Tilt window) */
  if(r.tip!=="giyotinGor"&&kanatlar.length){ const ky0=Math.min(...kanatlar.map(o=>o.y0)), ky1=Math.max(...kanatlar.map(o=>o.y1)); r.ust=sabitler.some(o=>o.cy<ky0); r.alt=sabitler.some(o=>o.cy>ky1);
    /* SOUM-YAN-SABIT (16.11.2026, Melike Başaran): kanadın solunda/sağında (aynı yükseklikte) sabit cam → sol/sağ sabit */ const kx0=Math.min(...kanatlar.map(o=>o.x0)), kx1=Math.max(...kanatlar.map(o=>o.x1)), yy=o=>o.cy>=ky0&&o.cy<=ky1; r.solS=sabitler.some(o=>yy(o)&&o.x1<=kx0+3); r.sagS=sabitler.some(o=>yy(o)&&o.x0>=kx1-3); }
  return r; }
const gsAd=p=>p.gs?[p.gs.arched?"Kemerli":"",p.gs.tr||"tip belirsiz",p.gs.ust?"üst ışıklık":"",p.gs.alt?"alt sabit":"",p.gs.solS?"sol sabit":"",p.gs.sagS?"sağ sabit":""].filter(Boolean).join(" · ")+" · "+p.gs.kanat+" kanat":"";

/* ---------------- dosya sınıflandırma ---------------- */
const ROLLER={detay:"Detaylı Rapor (Pencad)",rapor:"Rapor (Pencad)",ofdetay:"OF'ye geçiş Detaylı Rapor",ofrapor:"OF'ye geçiş Rapor",agac:"Ağaç farkı opsiyonu (Pencad raporu)",dpgf:"DPGF / Bordereau (xlsx)",cctp:"CCTP (proje adresi)",pnot:"Sayım/Proje Notu",yok:"Kullanılmaz"}; /* SOUM-261113-PNOT (13.11.2026, Melike Başaran): Sayım/Proje Notu dosyaları (birden çok) 6 · Proje Notu'nda indirilebilir */
function rolTahmin(f){ const ad=(f.webkitRelativePath||f.name), n=nrmTxt(f.name), pdf=/\.pdf$/i.test(f.name), xl=/\.xlsx?$/i.test(f.name);
  if(/^soum/i.test(f.name)) return "yok";
  if(/sayim|proje notu/.test(n)) return "pnot"; /* SOUM-261113-PNOT */
  const of=/of ?ye gec|of ye gecis|ofye/.test(n);
  if(pdf&&/detayl/.test(n)) return of?"ofdetay":"detay";
  if(pdf&&/rapor/.test(n)) return of?"ofrapor":"rapor";
  if(pdf&&/cctp/.test(n)) return "cctp";
  if(xl&&(/bordereau|dpgf|dqe|bpu/.test(n)||/m[uü]s[tş]eri/i.test(ad))) return "dpgf";
  return "yok"; }
function dosyaEkle(list){
  [...list].forEach(f=>{ if(!/\.(pdf|xlsx?|xlsm)$/i.test(f.name)) return; if(S.dosya.some(d=>d.f.name===f.name&&d.f.size===f.size)) return; S.dosya.push({f,rol:rolTahmin(f)}); });
  /* aynı rolden birden çok dosya varsa ilki */
  const gor={}; S.dosya.forEach(d=>{ if(d.rol==="yok"||d.rol==="pnot") return; if(gor[d.rol]) d.rol="yok"; else gor[d.rol]=1; });
  dosyaCiz();
}
function dosyaCiz(){
  const el=$("dosyalar");
  if(!S.dosya.length){ el.innerHTML='<div class="bos">Henüz dosya seçilmedi.</div>'; return; }
  el.innerHTML='<table><thead><tr><th class="l">Dosya</th><th class="l">Kullanım</th><th></th></tr></thead><tbody>'+S.dosya.map((d,i)=>'<tr><td class="l">'+esc(d.f.webkitRelativePath||d.f.name)+'</td><td class="l"><select data-i="'+i+'">'+Object.keys(ROLLER).map(k=>'<option value="'+k+'"'+(k===d.rol?' selected':'')+'>'+ROLLER[k]+'</option>').join("")+'</select></td><td><button class="btn2" data-sil="'+i+'">✕</button></td></tr>').join("")+'</tbody></table>';
  el.querySelectorAll("select").forEach(s=>s.onchange=()=>{ S.dosya[+s.dataset.i].rol=s.value; pnotCiz(); });
  el.querySelectorAll("[data-sil]").forEach(b=>b.onclick=()=>{ S.dosya.splice(+b.dataset.sil,1); dosyaCiz(); });
  pnotCiz();
}
/* SOUM-KESIF-XL (16.11.2026, Melike Başaran): Sayım/Proje Notu standart Excel'i (sayfalar Proje Notu · Sayım · Revizeler) okunur.
   Proje Notu: proje adresi, RAL, ağaç option, akustik, termal (AEV/Uw/Sw/Tlw/Ug), montaj tipi → 6 · Proje Notu (doluysa, elle değişmiş sayılır).
   Sayım: Cephe/Bina/Kat doluysa Pozlar'da poz numarasına göre Facade/Building sütununa (İngilizce: Facade = Cephe, Building = Bina / Kat; Fransızca: Facade sütununda hepsi) ve sütun başlığı buna göre;
   PMR ve Compas Limiteur = 1 → ilgili ekstra malzeme tikleri yalnız o pozlar. Revizeler › Yapılanlar → revizyon teklifinde Revizyon Notları. */
const KS=v=>String(v==null?"":v).trim();
async function kesifOku(){ const L=S.dosya.filter(d=>d.rol==="pnot"&&/\.(xlsx?|xlsm)$/i.test(d.f.name)); if(!L.length) return;
  const anah=L.map(d=>d.f.name+":"+d.f.size).join("|"); if(S.kesif&&S.kesif.anah===anah) return;
  try{ await yukle(LIB.xlsx); const K={anah,pn:{},say:[],rev:[],ok:false};
    for(const d of L){ const wb=XLSX.read(new Uint8Array(await d.f.arrayBuffer()),{type:"array"});
      wb.SheetNames.forEach(sn=>{ const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:"",raw:true}), n=nrmTxt(sn);
        if(/proje not/.test(n)) kesifPn(A,K.pn); else if(/sayim/.test(n)) K.say=K.say.concat(kesifSay(A)); else if(/revize/.test(n)) K.rev=K.rev.concat(kesifRev(A)); }); }
    S.kesif=K; kesifUygula(); }
  catch(e){ console.warn("kesif",e); durum("Sayım/Proje Notu Excel'i okunamadı: "+esc(e.message||e),"uyari"); } }
const KPN=[[/^proje adresi$/,"pn_padres"],[/^option$/,"pn_agac_op"],[/^ral( kodu)?$/,"pn_ral"],[/^akustik$/,"pn_akustik"],[/^aev$/,"pn_aev"],[/^uw$/,"pn_uw"],[/^(sw|sfw)$/,"pn_sfw"],[/^(sfg|sg)$/,"pn_sg"],[/^tlw$/,"pn_tlw"],[/^ug$/,"pn_ug"],[/^montaj tipi$/,"pn_pose"],
  [/^(proje ismi|musteri|firma|seri( taslak tipi)?|agac tipi|ana teklif|therm?al|termal( degerler)?|camlar|ground floor|bottom glass|yan sabit|wc|ekstra malzemeler|threshold|kanat kisitlayici|au cill|timber cill|safety)$/,""]];
const kpnBul=c=>{ const n=nrmTxt(c); if(!n) return null; const x=KPN.find(k=>k[0].test(n)); return x?x[1]:null; };
function kesifPn(A,pn){ let lim=99; A.forEach(r=>r.forEach((c,j)=>{ if(/musteriye bildiril|gorsel alani/.test(nrmTxt(c))&&j<lim) lim=j; }));
  A.forEach(r=>{ const h=r.slice(0,lim); h.forEach((c,j)=>{ const id=kpnBul(c); if(id==null||!id) return; let v="";
    for(let k=j+1;k<h.length;k++){ if(kpnBul(h[k])!=null) break; const t=KS(h[k]); if(!t||/^db$/i.test(t)) continue; v=typeof h[k]==="number"?String(h[k]).replace(".",","):t; break; }
    if(v&&id==="pn_akustik"&&/^[\d,\.]+$/.test(v)) v+=" dB"; if(v) pn[id]=v; }); }); }
function kesifSay(A){ const hi=A.findIndex(r=>r.some(c=>/^poz no/.test(nrmTxt(c)))); if(hi<0) return []; const h=A[hi].map(c=>nrmTxt(c)), ci=re=>h.findIndex(x=>re.test(x));
  const c={poz:ci(/^poz no/),cep:ci(/cephe|facade/),bina:ci(/bina|batiment/),kat:ci(/^kat\b|etage/),pmr:ci(/^pmr/),kk:ci(/compas|limiteur/)}, g=(r,k)=>c[k]>=0?KS(r[c[k]]):"", bir=v=>/^1([\.,]0+)?$/.test(v);
  return A.slice(hi+1).filter(r=>g(r,"poz")).map(r=>({poz:g(r,"poz"),cep:g(r,"cep"),bina:g(r,"bina"),kat:g(r,"kat"),pmr:bir(g(r,"pmr")),kk:bir(g(r,"kk"))})); }
function kesifRev(A){ const hi=A.findIndex(r=>r.some(c=>/yapilanlar/.test(nrmTxt(c)))); if(hi<0) return []; const h=A[hi].map(c=>nrmTxt(c)), ci=re=>h.findIndex(x=>re.test(x));
  const c={no:ci(/^no$/),tar:ci(/tarih/),kim:ci(/yapan/),yap:ci(/yapilanlar/)}, g=(r,k)=>c[k]>=0?r[c[k]]:"";
  const tf=v=>typeof v==="number"&&v>20000?new Date(Math.round((v-25569)*864e5)).toLocaleDateString("tr-TR"):KS(v);
  return A.slice(hi+1).map(r=>{ const y=KS(g(r,"yap")); if(!y) return ""; const no=KS(g(r,"no")), t=tf(g(r,"tar")), k=KS(g(r,"kim")); return "Rev "+(no||"?")+(t?" ("+t+")":"")+(k?" · "+k:"")+": "+y; }).filter(Boolean); }
function kesifUygula(){ const K=S.kesif; if(!K) return; const uy=[];
  if($("pnAlan").dataset.kuruldu) Object.keys(K.pn).forEach(id=>{ const e=$(id); if(e&&K.pn[id]){ e.value=K.pn[id]; e.dataset.elle=1; } });
  if(S.poz.length&&!K.ok&&K.say.length){ K.ok=true; const nk=x=>nrmTxt(String(x)).replace(/\s+/g,"");
    const bul=s=>{ const k=nk(s.poz); return S.poz.findIndex(p=>[p.no,p.kod,p.kodPdf].some(x=>x!=null&&x!==""&&(nk(x)===k||nk(String(x).split(/\s+-\s+/)[0])===k))); };
    const M=K.say.map(s=>({s,i:bul(s)})), Y=M.filter(x=>x.i<0); M.splice(0,M.length,...M.filter(x=>x.i>=0));
    if(Y.length) uy.push("Sayım'da Pozlar'la eşleşmeyen poz no: "+Y.map(x=>esc(x.s.poz)).join(", "));
    const vC=M.some(x=>x.s.cep), vB=M.some(x=>x.s.bina), vK=M.some(x=>x.s.kat), en=EN();
    if(vC||vB||vK){ M.forEach(({s,i})=>{ const p=S.poz[i]; if(en){ if(vC) p.facade=s.cep; if(vB||vK) p.bina=[s.bina,s.kat].filter(Boolean).join(" / "); } else p.facade=[s.cep,s.bina,s.kat].filter(Boolean).join(" / "); });
      if(en){ if(vC) BAS().fac="Facade"; if(vB||vK) BAS().bina=[vB&&"Building",vK&&"Floor"].filter(Boolean).join(" / "); }
      else BAS().fac=[vC&&"Façade",vB&&"Bâtiment",vK&&"Étage"].filter(Boolean).join(" / "); }
    const tikle=(f,k,ad)=>{ if(!M.some(x=>x.s[k])) return; const E=(S.ekstra||[]).filter(f); if(!E.length){ uy.push("Sayım'da "+ad+" işaretli, Pencad ekstra malzemelerinde karşılığı yok."); return; } E.forEach(e=>{ e.tik=M.filter(x=>x.s[k]).map(x=>x.i); }); };
    tikle(e=>/pmr|esik|seuil|threshold/.test(nrmTxt(e.ad+" "+e.kod)),"pmr","PMR"); tikle(kisitMi,"kk","Compas Limiteur");
    pozCiz(); hesapla(); }
  revNotYaz();
  kfUygula(); /* SOUM-KESIF-FORM: pencere değerleri Excel'in üzerine */
  if(uy.length) $("durum").insertAdjacentHTML("beforeend",'<div class="uy mini">'+uy.join("<br>")+'</div>'); }
/* SOUM-REVIZE-ARSIV (16.11.2026, Melike Başaran): 2 · Teklif bilgileri'ndeki Revize teklif seçimi kalktı; Teklif arşivinde "Revize" düğmesi kayıtlı formu açar, Ref'e -1, -2 … ekler,
   Revizyon notu zorunlu (Formu kaydet / Excel / PDF), not 6 · Proje Notu › Revizyon Notları'na yazılır; iskonto çarpanı ve montaj birim fiyatı önceki teklifle aynı kalır
   (ilk kayıttan 3 ay geçtiyse sorulur); form "…_Revizyon-N" adıyla yeni satır olarak kaydedilir, asıl form arşivde kalır. */
const revNo=()=>$("f_revize").value==="1"?((/-(\d+)$/.exec(String($("f_ref").value||"").trim())||[])[1]||""):"";
function revNotYaz(){ const t=$("pn_rev"); if(!t||$("f_revize").value!=="1") return; const n=revNo(), not=String(($("f_revnot")||{}).value||"").trim(), bas="Rev-"+n+" ";
  let L=String(t.value||"").split("\n").map(x=>x.trim()).filter(Boolean); ((S.kesif&&S.kesif.rev)||[]).forEach(x=>{ if(!L.includes(x)) L.push(x); });
  L=L.filter(x=>!x.startsWith(bas)); if(n&&not) L.push(bas+"("+new Date().toLocaleDateString("tr-TR")+"): "+not); t.value=L.join("\n"); }
function revEksik(){ if($("f_revize").value==="1"&&!String(($("f_revnot")||{}).value||"").trim()){ durum("Revizyon notu zorunludur (2 · Teklif bilgileri).","hata"); $("f_revnot").focus(); return true; } return false; }
async function revizeAc(r){ if(!r||!r.form_yolu) return; if(!await formAc(r)) return;
  const kok=String(r.ref||"").trim().replace(/-\d+$/,""), ayni=ARSIV.filter(x=>kok&&String(x.ref||"").trim().replace(/-\d+$/,"")===kok);
  const n=Math.max(0,...ayni.map(x=>+((/-(\d+)$/.exec(String(x.ref||"").trim())||[])[1]||0)))+1;
  $("f_ref").value=kok?kok+"-"+n:"-"+n; $("f_revize").value="1"; setTimeout(butonDurum,0); /* SOUM-261130-MKB19 */ $("f_revnot").value=""; $("f_tarih").value=new Date().toISOString().slice(0,10); /* SOUM-REV-TARIH (16.11.2026, Melike Başaran): revizyonda tarih bugün */
  /* SOUM-ISK-ONAY (24.11.2026, Melih): aynı proje + müşteri için son tekliften bu yana 35 günden az geçtiyse son teklifin iskonto çarpanı korunur, değilse ilk kez hazırlanan teklif gibi hesaplanır */
  { const np=nrmTxt(r.proje), nf=nrmTxt(r.firma), son=ARSIV.concat([r]).filter(x=>x.iskonto!=null&&nrmTxt(x.proje)===np&&nrmTxt(x.firma)===nf).sort((a,b)=>new Date(b.olusturma)-new Date(a.olusturma))[0], e=$("f_kat");
    S.iskId=null; S.iskAcik=""; S.fyBek=null; e.readOnly=false; if($("iskPanel")) $("iskPanel").dataset.acik="";
    if(son&&Date.now()-new Date(son.olusturma).getTime()<35*864e5){ e.value=iskF(+son.iskonto); e.dataset.elle="devir"; } else delete e.dataset.elle;
    S.rev={birim:H.birim||null,X2:e.dataset.elle?+son.iskonto:null}; }
  revGoster(); pozCiz(); hesapla(); notDoldur(); revNotYaz();
  durum("Revizyon "+n+" hazırlanıyor (Ref <b>"+esc($("f_ref").value)+"</b>). <b>Revizyon notu</b> zorunludur; <b>Formu kaydet</b> yeni kayıt olarak ekler, asıl form arşivde kalır.","ok"); $("f_revnot").focus(); }
function indirBlob(bl,ad){ const a=document.createElement("a"); a.href=URL.createObjectURL(bl); a.download=ad||"dosya"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000); }
/* SOUM-261120-PCINDIR (20.11.2026, Melike Başaran): forma yüklenen Pencad raporları (Detaylı Rapor / Rapor / OF'ye geçiş) 1 · Proje altında indirilebilir; Formu kaydet'te soum-teklif deposuna alınır, kayıtlı form açılınca da iner */
const PC_ROL=["detay","rapor","ofdetay","ofrapor","agac"]; /* SOUM-261211-MKB56-AGAC */
/* SOUM-261123-DSIL (23.11.2026, Melike Başaran): forma yüklenen dosyaların (Pencad raporları, Sayım / Proje Notu, kayıtlı formdan gelenler) yanında ✕ — basınca formdan çıkarılır */
const dsilB=a=>' <button type="button" '+a+' title="Dosyayı formdan çıkar" style="border:0;border-radius:50%;width:18px;height:18px;line-height:16px;background:#b00020;color:#fff;cursor:pointer;font-size:11px;padding:0;vertical-align:middle">✕</button>';
function dsilBagla(el){ el.querySelectorAll("[data-dsil]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.dsil; if(i>=0){ S.dosya.splice(i,1); dosyaCiz(); } });
  el.querySelectorAll("[data-pcs]").forEach(b=>b.onclick=()=>{ S.pcKayit=(S.pcKayit||[]).filter(k=>k.ad!==b.dataset.pcs); pnotCiz(); });
  el.querySelectorAll("[data-pns]").forEach(b=>b.onclick=()=>{ S.pnotKayit=(S.pnotKayit||[]).filter(k=>k.ad!==b.dataset.pns); pnotCiz(); }); }
/* SOUM-261127-PARCA (27.11.2026, Melih — Orhan Bulut talebi): soum-teklif deposu dosya sınırı 50 MB. Forma yüklenen dosya (Pencad raporu, Sayım / Proje Notu)
   45 MB'tan büyükse Formu kaydet'te 45 MB'lık parçalar hâlinde (<yol>.p0, .p1 …) yüklenir, kayıtta {ad,yol,parca,tip} tutulur; indirirken parçalar birleştirilip tek dosya iner. */
const DP_PARCA=45*1024*1024;
async function dpYukle(yol,f){ const tip=f.type||"application/octet-stream";
  if(f.size<=DP_PARCA){ const u=await SB.storage.from("soum-teklif").upload(yol,f,{upsert:false,contentType:tip}); if(u.error) throw u.error; return {yol}; }
  const n=Math.ceil(f.size/DP_PARCA);
  for(let i=0;i<n;i++){ try{ durum("Büyük dosya yükleniyor: "+f.name+" — parça "+(i+1)+"/"+n+"…"); }catch(_e){}
    const u=await SB.storage.from("soum-teklif").upload(yol+".p"+i,f.slice(i*DP_PARCA,Math.min(f.size,(i+1)*DP_PARCA)),{upsert:false,contentType:"application/octet-stream"}); if(u.error) throw u.error; }
  return {yol,parca:n,tip}; }
async function dpIndir(k){ if(!k.parca){ const r=await SB.storage.from("soum-teklif").download(k.yol); if(r.error) throw r.error; return r.data; }
  const P=[]; for(let i=0;i<k.parca;i++){ const r=await SB.storage.from("soum-teklif").download(k.yol+".p"+i); if(r.error) throw r.error; P.push(r.data); }
  return new Blob(P,{type:k.tip||"application/octet-stream"}); }
function pcCiz(){ const el=$("pcDosya"); if(!el) return; (S._pcU||[]).forEach(u=>URL.revokeObjectURL(u)); S._pcU=[];
  const L=(S.dosya||[]).filter(d=>PC_ROL.includes(d.rol)), K=(S.pcKayit||[]).filter(k=>!L.some(d=>d.f.name===k.ad));
  if(!L.length&&!K.length){ el.innerHTML=""; return; }
  el.innerHTML='<label>Pencad raporları <span class="mini">(tıklayınca iner)</span></label>'+L.map(d=>{ const u=URL.createObjectURL(d.f); S._pcU.push(u); return '<div><a href="'+u+'" download="'+esc(d.f.name)+'">'+esc(d.f.webkitRelativePath||d.f.name)+'</a>'+dsilB('data-dsil="'+S.dosya.indexOf(d)+'"')+'</div>'; }).join("")
    +K.map((k,j)=>'<div><a href="#" data-pck="'+j+'">'+esc(k.ad)+'</a> <span class="mini">(kayıtlı formdan)</span>'+dsilB('data-pcs="'+esc(k.ad)+'"')+'</div>').join(""); dsilBagla(el);
  el.querySelectorAll("[data-pck]").forEach(a=>a.onclick=async ev=>{ ev.preventDefault(); const k=K[+a.dataset.pck]; try{ indirBlob(await dpIndir(k),k.ad); }catch(e){ alert("Dosya indirilemedi: "+(e.message||e)); } }); }
function pnotCiz(){ try{ pcCiz(); }catch(_e){} kesifOku(); const el=$("pnDosya"); if(!el) return; (S._pnU||[]).forEach(u=>URL.revokeObjectURL(u)); S._pnU=[]; /* SOUM-261113-PNOT */
  const L=S.dosya.filter(d=>d.rol==="pnot"), K=(S.pnotKayit||[]).filter(k=>!L.some(d=>d.f.name===k.ad));
  if(!L.length&&!K.length){ el.innerHTML=""; return; }
  el.innerHTML='<label>Sayım / Proje Notu dosyaları <span class="mini">(tıklayınca iner)</span></label>'+L.map(d=>{ const u=URL.createObjectURL(d.f); S._pnU.push(u); return '<div><a href="'+u+'" download="'+esc(d.f.name)+'">'+esc(d.f.webkitRelativePath||d.f.name)+'</a>'+dsilB('data-dsil="'+S.dosya.indexOf(d)+'"')+'</div>'; }).join("")
    +K.map((k,j)=>'<div><a href="#" data-pnk="'+j+'">'+esc(k.ad)+'</a> <span class="mini">(kayıtlı formdan)</span>'+dsilB('data-pns="'+esc(k.ad)+'"')+'</div>').join(""); dsilBagla(el);
  el.querySelectorAll("[data-pnk]").forEach(a=>a.onclick=async ev=>{ ev.preventDefault(); const k=K[+a.dataset.pnk]; try{ indirBlob(await dpIndir(k),k.ad); }catch(e){ alert("Dosya indirilemedi: "+(e.message||e)); } }); }

/* ---------------- yorumlama kuralları ---------------- */
/* SOUM-261125-MKB8 (25.11.2026, Melike Başaran): Notes 1. satırında seri (aile) adından sonra malzeme — EN: 68s, 78s, 90s, 78t, 68p → timber; 78a, 78t-a, 58f, 68f → alu-clad. FR: aynı kural bois / bois-aluminium, SIMPLIST hariç. Alüminyum eşik yazılan pozda ayrıca denizlik satırı yazılmaz. */
const AILEK=(s,en)=>{ s=String(s||"").toLowerCase(); const a=/^(78a|78t-a|58f|68f)/.test(s), t=!a&&/^(68s|78s|90s|78t|68p)/.test(s); return a?(en?"Alu-clad":"Bois Alu"):t?(en?"Timber":"Bois"):""; }; /* SOUM-261208-MKB53-BUYUK (08.12.2026, Melike Başaran): EN Timber / Alu-clad baş harfi büyük */ /* SOUM-261125-MKB9: FR Bois Alu / Bois (25.11.2026, Melike Başaran) */
const DEN_EN=/^(Exterior Alu sill|Exterior timber sill|Interior timber sill|Timber sill)$/i, DEN_FR=/^(Bavette Alu|Bavette Bois|Tablette intérieure bois|Pièce d'appui bois)$/i;
const AILE=s0=>{ const s=String(s0||"").toLowerCase(); return /^(68s|78s|90s)/.test(s)||/simplist|(^|[^0-9])(68s|78s|90s)(?![0-9a-z])/.test(s)?"SIMPLIST":/^(58f|68f)/.test(s)?"FLAT":/^68m/.test(s)?"MINIMA":/^(78t|78a)/.test(s)?"CASEMENT":/^(68k|68p|58e|56)/.test(s)?"KLASIK":""; }; /* SOUM-261207-MKB52-NOTES (Notes kuralı 828, 07.12.2026): seri adında Simplist / 68s ortada geçse de (giriş kapısı) SIMPLIST */
function agacFr(a){ a=String(a||""); const t=nrmTxt(a); const tur=/cam/.test(t)?"Pin":/mese/.test(t)?"Chêne":/okaliptus/.test(t)?"Eucalyptus":/lareks/.test(t)?"Mélèze":/meranti/.test(t)?"Meranti":/iroko/.test(t)?"Iroko":/sapelli/.test(t)?"Sapelli":/accoya/.test(t)?"Accoya":a.split(/\s/)[0];
  const k=/dkd/.test(t)?"DKD":/kkk/.test(t)?"KKK":""; return (tur+" "+k).trim(); }
function camFr(c){ c=String(c||"").replace(/\s+/g," ").trim(); if(!c) return "";
  const m=/^(.*?),?\s*Ug\s*=\s*([\d,\.]+)\s*$/.exec(c); const ana=m?m[1]:c, ug=m?m[2].replace(".",","):"";
  let fe=/low-e/i.test(ana); const P=ana.split("/").map(x=>x.trim()).map((x,i,arr)=>{ if(i%2===1) return x.replace(/\s*Ar-?\s*We\b/i,"").replace(/\s*Ar\b/i,"").trim();
    return x.replace(/\s*Akustik/ig," acs.").replace(/\s*Low-e/ig,"").replace(/\s+/g," ").trim(); });
  return P.join(" / ")+(fe?" FE":"")+", Argon, Warmedge, \nUg= "+ug; }
function camEn(c){ c=String(c||"").replace(/\s+/g," ").trim(); if(!c) return ""; const m=/^(.*?),?\s*Ug\s*=\s*([\d,\.]+)\s*$/.exec(c); const ana=(m?m[1]:c), ug=m?m[2].replace(",","."):"";
  const t=ana.replace(/Akustik/ig,"Acoustic").replace(/Temperli/ig,"Toughened").replace(/Buzlu/ig,"Obscured").replace(/Lamine/ig,"Laminated").replace(/\s+/g," ").trim();
  return t+", Argon, Warmedge"+(ug?",\nUg= "+ug:""); }
/* EN 356 sınıfı: lamine camda PVB sayısı (x.y) → .1 P1A, .2 P2A, .3 P3A, .4 P4A, .6 P5A, .8 P6B; en yükseği */
/* SOUM-261207-MKB52-NOTES (Notes kuralı 1418, 07.12.2026, Melike Başaran): pozda üst ve alt cam ayrı yazılıysa ve yalnız alt (allège) cam güvenlikliyse sınıf «Vitrage Allège P2A»; yalnız üst güvenlikliyse «Vitrage Imposte …» */
function rcPoz(A){ A=A||{}; const ham=String(A.CamHam||A.Cam||""); let ust="", alt="";
  Object.keys(A).filter(k=>/cam/i.test(k)&&!/^(Cam|CamHam)$/.test(k)).forEach(k=>{ const n=nrmTxt(k); if(/(^|\s)(alt|allege)(\s|$)/.test(n)) alt+=" "+A[k]; else if(/(^|\s)(ust|isiklik|imposte|fanlight)(\s|$)/.test(n)) ust+=" "+A[k]; });
  if(!alt&&!ust){ const ma=/(?:^|[\s,;(+])(?:alt|allège)\s*(?:cam[ıi]?)?\s*:\s*(.+?)(?=(?:^|[\s,;(+])(?:üst|ust|ışıklık|imposte)\s*(?:cam[ıi]?)?\s*:|$)/i.exec(ham), mu=/(?:^|[\s,;(+])(?:üst|ust|ışıklık|imposte)\s*(?:cam[ıi]?)?\s*:\s*(.+?)(?=(?:^|[\s,;(+])(?:alt|allège)\s*(?:cam[ıi]?)?\s*:|$)/i.exec(ham); if(ma&&mu){ alt=ma[1]; ust=mu[1]; } }
  if(alt&&ust){ const ra=rcSinif(alt), ru=rcSinif(ust); if(ra&&!ru) return "Vitrage Allège "+ra; if(ru&&!ra) return "Vitrage Imposte "+ru; }
  return rcSinif(A.Cam); }
function rcSinif(c){ const S6=["","P1A","P2A","P3A","P4A","","P5A","","P6B"]; let mx=0; (String(c||"").match(/\b\d{2}\.(\d)\b/g)||[]).forEach(x=>{ const d=+x.split(".")[1]; if(S6[d]&&d>mx) mx=d; }); return mx?S6[mx]:""; }
function camBul(p){
  const ad=nrmAd(p.A.Cam), ug=(/Ug\s*=\s*([\d,\.]+)/.exec(p.A.Cam||"")||[])[1];
  const kodlar=new Map(); S.cam.forEach(r=>{ const k=String(r.stok_kodu||"").trim(); if(k) kodlar.set(k,r); });
  const kodR=p.items.map(i=>kodlar.get(i.s)).filter(Boolean);
  const k1=kodR.find(r=>nrmAd(r.kombinasyon)===ad); if(k1) return k1;
  const e=S.cam.filter(r=>nrmAd(r.kombinasyon)===ad); const e1=e.find(r=>ug&&Math.abs(nn(r.ug)-+ug.replace(",","."))<1e-9)||e[0];
  return e1||kodR[0]||null; }
const kodAd=(k,t)=>k; /* SOUM-261120-POZAD (20.11.2026, Melike Başaran): poz adı yalnız Pencad raporundaki ad; (PF-SACC)/(PF-ACC) eki yazılmaz */ /* SOUM-PF-AD: Pencad adında PF-ACC/PF-SACC varsa ek yazılmaz */
/* SOUM-261123-PROF (23.11.2026, Melike Başaran): "Toplam profil" — Pencad Detaylı Rapor malzeme tablosunda adında parantez içinde ağaç türü yazan ((ÇAM KKK 20) gibi)
   her elemanın metresi toplanır (satırdaki mt/m birimli miktar; mm ise /1000). Sütun başlığındaki "Birim fiyata yansıt" listesinden seçilen ekstra malzemenin Pencad birim fiyatı × metre birim fiyata eklenir. */
const AGAC_RE=/\([^()]*\b(cam|mese|okaliptus|lareks|meranti|iroko|sapelli|accoya|ladin|kestane|pine|oak)\b[^()]*\)/;
function profMetre(p,tst){ const its=(p.items||[]).filter(i=>i&&i.s!=null&&i.y!=null); if(!its.length) return null; const R=[];
  its.forEach(i=>{ const r=R.find(r=>r.pg===i._pg&&Math.abs(r.y-i.y)<3); if(r) r.c.push(i); else R.push({pg:i._pg,y:i.y,c:[i]}); });
  let top=0, n=0; R.forEach(r=>{ r.c.sort((a,b)=>a.x-b.x); const t=r.c.map(c=>c.s).join(" "); { const nt=t.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i"); if(tst?!tst(nt):!AGAC_RE.test(" "+nt+" ")) return; } if(/€/.test(t)&&!r.c.some(c=>/^(mt|m|mm)$/i.test(c.s))) return;
    const bi=r.c.findIndex(c=>/^(mt|m|mm)$/i.test(c.s)); let q=null, mm=false;
    const qN=(x,m)=>{ x=String(x); if(m||/^\d{1,3}(\.\d{3})+,\d+$/.test(x)) x=x.replace(/\.(?=\d{3}(\D|$))/g,""); return parseFloat(x.replace(",",".")); }; /* 2,860 → 2,86 m; 1.500 mm → 1500 */
    if(bi>0){ mm=/^mm$/i.test(r.c[bi].s); for(let k=bi-1;k>=0;k--){ if(/^\d+([.,]\d+)*$/.test(r.c[k].s)){ q=qN(r.c[k].s,mm); break; } } }
    if(q==null){ const m=/([\d.,]+)\s*(mt|m)\b/i.exec(t.replace(/\([^)]*\)/g," ")); if(m) q=qN(m[1],false); }
    if(q!=null&&!isNaN(q)){ top+=mm?q/1000:q; n++; } });
  if(!n&&!p._kume){ const q=profMetre(Object.assign({},p,{_kume:1,items:satirKume(p)})); if(q!=null) return q; } /* SOUM-261124-MKB7 */
  return n?Math.round(top*1000)/1000:null; }
/* SOUM-261130-MKB22-KASAKANAT (30.11.2026, Melike Başaran; ONAY-MKB-OTO): 3 · Pozlar'da «Toplam profil» yerine «Poz kasa profil» ve «Poz kanat profil» —
   Pencad Detaylı Rapor'da pozun altındaki malzemelerden adında «kasa» / «kanat» geçen ve parantez içinde ağaç türü yazan elemanların metre toplamı (çok satırlı adlar satirKume ile birleşir; fitil gibi ağaçsız kalemler girmez).
   Poz okunurken hesaplanıp pozda (pkKasa / pkKanat) saklanır; Formu kaydet ile korunur. «Birim fiyata yansıt» seçimi önceki gibi toplam profil (profM) üzerinden. */
function profKK(p,tur){ if(!p||!(p.items||[]).length) return null; const re=tur==="kasa"?/\bkasa/:/kanat/, tst=t=>re.test(t)&&AGAC_RE.test(" "+t+" ");
  try{ let v=profMetre(Object.assign({},p,{_kume:1,items:satirKume(p)}),tst); if(v==null) v=profMetre(Object.assign({},p,{_kume:1}),tst); return v; }catch(e){ return null; } }
/* SOUM-261124-MKB7 (24.11.2026, Melike Başaran): Pencad Detaylı Rapor'da malzeme satırı üç alt satıra bölünebiliyor (ad 1. satır + birim miktar / stok kodu / ad 2. satır + birim);
   y aralığı 10 pt'den küçük ardışık satırlar tek satır sayılır (aynı sayfada). Toplam profil önce eski yöntemle, bulunamazsa bununla hesaplanır. */
function satirKume(p){ const its=(p.items||[]).filter(i=>i&&i.s!=null&&i.y!=null).slice().sort((a,b)=>(a._pg-b._pg)||(a.y-b.y)); const K=[]; let k=null;
  its.forEach(i=>{ if(!k||k.pg!==i._pg||i.y-k.son>=10){ k={pg:i._pg,y0:i.y,son:i.y,c:[]}; K.push(k); } k.son=Math.max(k.son,i.y); k.c.push(i); });
  const out=[]; K.forEach(k=>k.c.forEach(i=>out.push(Object.assign({},i,{y:k.y0,_y:i.y})))); return out; }
/* SOUM-261124-MKB7: poz panel (Göbek …) ya da ızgara (… Izgara …) içeriyorsa malzeme adından "Panel / Izgara" metni; cam değerleri camdan */
function dolguBul(p){ const its=satirKume(p), R=[]; its.forEach(i=>{ let r=R.find(r=>r.pg===i._pg&&r.y===i.y); if(!r){ r={pg:i._pg,y:i.y,c:[]}; R.push(r); } r.c.push(i); });
  let panel=null, gril=null; R.forEach(r=>{ const ad=r.c.filter(c=>c.x>=150&&c.x<330).sort((a,b)=>a._y-b._y||a.x-b.x).map(c=>c.s).join(" ").replace(/\s+/g," ").trim(), n=nrmTxt(ad); if(!ad) return;
    if(!panel&&/^gobek|\bpanel\b|\bgobek\b/.test(n)&&!/kontrol panel/.test(n)) panel=ad; if(!gril&&/izgara/.test(n)) gril=ad; }); return {panel,gril}; }
function dolguMetin(d,en){ if(!d||(!d.panel&&!d.gril)) return ""; const S2=[];
  if(d.panel){ const pn=d.panel, ka=(/(\d{1,3})\s*mm/.exec(pn)||[])[1], kt=(/(\d+(?:\+\d+)+)\s*mm/.exec(pn)||[])[1], pa=(/\(([^()]*)\)/.exec(pn)||[])[1]||"", ag=agacFr(pa.split(/\s/)[0]), agE={"Pin":"pine","Chêne":"oak","Eucalyptus":"eucalyptus","Mélèze":"larch"}[ag]||ag.toLowerCase();
    S2.push(en?"Timber panel"+(ka?" "+ka+" mm":"")+(kt?" ("+agE+" plywood "+kt+" mm)":""):"Panneau bois"+(ka?" "+ka+" mm":"")+(kt?" (contreplaqué "+ag.toLowerCase()+" "+kt+" mm)":"")); }
  if(d.gril) S2.push(en?"Aluminium louvre grille":"Grille aluminium à lames"); return S2.join("\n"); }
const camYokMu=p=>/^\s*yok\b/i.test(String(p.camPdf||"")); /* SOUM-261127-MKB14-PANEL (27.11.2026, Melike Başaran): Pencad'de cam «Yok, Argon, Warmedge, Ug=» gelen pozda Panel sütununa otomatik Sandwich Panel / Panneau sandwich (elle değiştirilebilir) */
const panMetin=p=>p.panElle?(p.pan||""):[camYokMu(p)?(EN()?"Sandwich Panel":"Panneau sandwich"):"",dolguMetin(p.dolgu,EN())].filter(Boolean).join("\n");
const camTemiz=c=>{ c=String(c||"").replace(/\s+/g," ").trim().replace(/^[,\s]+|[,\s]+$/g,""); const m=/^(.*?Ug\s*=\s*\d+(?:[.,]\d+)?)(?!\d)\s*,\s*(?=\d+(?:\.\d)?\s+\D)/.exec(c); return m?m[1]:c; };
function profTh(tur){ const pk=BAS().profEk, E=S.ekstra||[]; if(tur==="kanat") return '<th title="Pencad Detaylı Rapor: pozun altında adında «kanat» yazan ahşap elemanların metre toplamı">Poz kanat profil</th>'; return '<th title="Pencad Detaylı Rapor: pozun altında adında «kasa» yazan ahşap elemanların metre toplamı">Poz kasa profil<div><select data-profek title="Seçilen ekstra malzemenin Pencad birim fiyatı × toplam profil metresi (ağaç türü yazan tüm elemanlar) birim fiyata eklenir" style="font-size:11px;max-width:18ch;padding:1px">'
  +'<option value="">'+(pk?'— yansıtma':'Birim fiyata yansıt…')+'</option>'+E.map(e=>'<option value="'+esc(e.kod)+'"'+(String(pk||"")===String(e.kod)?' selected':'')+'>'+esc(String(e.ad||e.kod).slice(0,32))+'</option>').join("")+'</select></div></th>'; }
/* SOUM-261123-SOVE (23.11.2026, Melike Başaran): söve ekstra malzemesinde toplam metretül iki şekilde — 1) genişlik × adet, 2) (genişlik + 2 × yükseklik) × adet; işaretlenen hesaba girer
   (4 · miktarı ve birim fiyat modunda poz başına uzunluk). İşaret yoksa eski hesap. */
const soveMl=e=>(e.tik||[]).reduce((a,i)=>{ const p=S.poz[i]; return a+(p?(+p.F||0)*((e.soveMod==="wh"?(+p.L||0)+2*(+p.H||0):(+p.L||0))/1000):0); },0);
function soveKutu(e,j){ const t=m=>(e.tik||[]).reduce((a,i)=>{ const p=S.poz[i]; return a+(p?(+p.F||0)*((m==="wh"?(+p.L||0)+2*(+p.H||0):(+p.L||0))/1000):0); },0);
  return [["w","L × adet"],["wh","(L + 2H) × adet"]].map(([m,ad])=>'<label class="mini" style="display:block;white-space:nowrap;text-align:left" title="İşaretlenen hesaba dahil edilir"><input type="checkbox" data-sovm="'+j+'" value="'+m+'" style="width:auto"'+(e.soveMod===m?' checked':'')+'> '+ad+': '+fN(t(m),2)+' ml</label>').join(""); }
/* SOUM-261127-MKB16-KORU (27.11.2026, Melike Başaran): Pencad yeniden yüklenince 3 · Pozlar ve 4 · ekstra malzemelerdeki elle düzenlemeler korunur.
   Eşleşme: Pencad poz no + poz kodu, sonra yalnız kod, sonra yalnız no. Elle alanlar (Facade, Bina, Ek sütun, Poz adı, Panel, Açıklamalar, Ekstra fiyat,
   Revize notu, kanat, PF tipi, ekstra tikleri/adetleri, fiyatlama/konum/prototip) her zaman korunur; ölçü, cam (+Ug/Rw/Uw/Sg/Tl/RC) ve brüt fiyat yalnız
   Pencad'de değişmediyse korunur, değiştiyse Pencad geçerli (uyarı). Yeni raporda olmayan poz kırmızı işaretle kalır (Sil düğmesi). Eşleşen poz eski pozların
   yarısından azsa başka proje sayılır, koruma yapılmaz. Elle eklenen ekstra satırlar (SOUM-261127-MKB16-ELLE) her yüklemede kalır. */
function pozKoru(eP,eE){
  const uy=[]; if(!eP||!eP.length) return uy;
  const nk=p=>String(p.noPdf!=null?p.noPdf:p.no), kk=p=>nrmTxt(p.kodPdf||""), N=S.poz, n0=N.length, kul=new Set(), es={};
  const bul=f=>eP.forEach((o,oi)=>{ if(es[oi]!=null) return; const j=N.findIndex((p,ni)=>!kul.has(ni)&&f(o,p)); if(j>=0){ es[oi]=j; kul.add(j); } });
  const f1=(o,p)=>nk(o)===nk(p)&&kk(o)===kk(p), f2=(o,p)=>!!kk(o)&&kk(o)===kk(p), f3=(o,p)=>nk(o)===nk(p);
  bul(f1); bul(f2); bul(f3);
  if(Object.keys(es).length<Math.ceil(eP.length/2)) return uy;
  eP.forEach((o,oi)=>{ const ni=es[oi]; if(ni==null) return; const p=N[ni], ad="Poz "+(o.no!=null?o.no:p.no);
    if(o.facade) p.facade=o.facade; ["bina","b3","notElle","ekF","revNot"].forEach(k=>{ if(o[k]!=null&&o[k]!=="") p[k]=o[k]; });
    if(o.panElle){ p.pan=o.pan; p.panElle=1; }
    if(o.no!=null&&String(o.no)!==nk(o)) p.no=o.no;
    if(o.kanatElle){ p.kanat=o.kanat; p.kanatElle=1; }
    if(o.pf&&p.pf&&o.pfTip&&o.pfTip!==p.pfTip) p.pfTip=o.pfTip;
    if(o.kodElle){ p.kod=o.kod; p.kodElle=1; } else if(p.pf) p.kod=kodAd(p.kodPdf,p.pfTip);
    if(o.olcuElle){ const lp=o.Lpdf!=null?o.Lpdf:p.L, hp=o.Hpdf!=null?o.Hpdf:p.H; if(lp===p.L&&hp===p.H){ p.L=o.L; p.H=o.H; p.olcuElle=1; } else uy.push(ad+": ölçü Pencad'de değişti ("+p.L+"×"+p.H+"); elle ölçü ("+o.L+"×"+o.H+") yerine Pencad alındı."); }
    if(nrmTxt(o.camPdf||"")===nrmTxt(p.camPdf||"")) ["camFr","camElle","ug","rw","rwAlt","uw","sg","tl","rc"].forEach(k=>{ if(o[k]!==undefined) p[k]=o[k]; });
    else if(o.camElle) uy.push(ad+": cam Pencad'de değişti; elle cam adı yerine Pencad camı alındı.");
    if(o.brutElle){ if(o.brutPdf!=null&&Math.abs(o.brutPdf-(p.brut||0))<0.005){ p.brutPdf=p.brut; p.brut=o.brut; p.brutElle=1; } else uy.push(ad+": brüt fiyat Pencad'de değişti; elle fiyat yerine Pencad fiyatı alındı."); }
  });
  const yok=[]; eP.forEach((o,oi)=>{ if(es[oi]!=null) return; es[oi]=N.length; N.push(Object.assign({},o,{pencadYok:1})); yok.push(o.no); });
  if(yok.length) uy.push("Yeni Pencad raporunda olmayan poz: "+yok.join(", ")+" — 3 · Pozlar'da kırmızı; gerekmiyorsa satırdaki Sil ile kaldırın.");
  const rm=a=>[...new Set((a||[]).map(i=>es[i]).filter(i=>i!=null))], rmAg=g=>{ const r={}; Object.keys(g||{}).forEach(k=>{ const n=es[+k]; if(n!=null) r[n]=g[k]; }); return r; };
  S.ekstra.forEach(e=>{ const o=(eE||[]).find(x=>!x.elle&&x.kod===e.kod); if(!o) return;
    ["mod","dahil","konum","protoDahil","soveMod"].forEach(k=>{ if(o[k]!==undefined) e[k]=o[k]; }); if(o.adOrj){ e.adOrj=o.adOrj; e.ad=o.ad; }
    if(o.mikElle!=null){ if(o.miktar===e.miktar) e.mikElle=o.mikElle; else uy.push("Ekstra "+e.kod+": Pencad miktarı değişti; elle miktar yerine Pencad alındı."); }
    e.tik=[...new Set(rm(o.tik).concat((e.tik||[]).filter(i=>i<n0&&!kul.has(i))))]; e.ag=rmAg(o.ag); });
  (eE||[]).filter(x=>x.elle).forEach(o=>S.ekstra.push(Object.assign({},o,{tik:rm(o.tik),ag:rmAg(o.ag)})));
  const dus=(eE||[]).filter(x=>!x.elle&&x.kod&&!S.ekstra.some(e=>e.kod===x.kod)); if(dus.length) uy.push("Yeni Pencad raporunda olmayan ekstra malzeme çıkarıldı: "+dus.map(x=>x.kod).join(", ")+".");
  return uy;
}
function pozSil(i){ S.poz.splice(i,1); (S.ekstra||[]).forEach(e=>{ e.tik=(e.tik||[]).filter(x=>x!==i).map(x=>x>i?x-1:x); if(e.ag){ const r={}; Object.keys(e.ag).forEach(k=>{ const n=+k; if(n!==i) r[n>i?n-1:n]=e.ag[k]; }); e.ag=r; } }); pozCiz(); hesapla(); }
/* SOUM-261127-MKB16-ELLE: 4 · Pencad ekstra malzemeleri — Pencad raporu yeniden yüklenmeden elle satır (stok, ad, birim, birim fiyat, miktar); çarpan 2,5, varsayılan Ekstra malzeme. */
function ekElleHucre(e,i,k){
  if(k==="kod") return '<input data-eek="kod" data-ei="'+i+'" value="'+esc(e.kod||"")+'" placeholder="Stok kodu" style="width:11ch"><button type="button" class="emb" data-eesil="'+i+'" style="color:#b00;margin-left:3px" title="Elle satırı sil">Sil</button>';
  if(k==="ad") return '<input data-eek="ad" data-ei="'+i+'" value="'+esc(e.ad||"")+'" placeholder="Malzeme adı" style="width:24ch"> <select data-eek="birim" data-ei="'+i+'" style="font-size:11px;padding:1px 3px">'+["ad","mt","m²"].map(b=>'<option value="'+b+'"'+(e.birim===b?' selected':'')+'>'+b+'</option>').join("")+'</select>'; /* SOUM-261207-MKB51-CAMM2: elle satırda m² birimi */
  return '<div class="mini" style="white-space:nowrap">Birim € <input data-eek="fiyat" data-ei="'+i+'" class="n" value="'+esc(frN(+e.fiyat||0,2))+'" style="width:9ch"></div>';
}
function pozYorumla(p,dp){
  const A=p.A, ac=A["Açılım"]||"", acik=A["Açıklama"]||"", m=p.metin||"";
  const ozl={sove:/HUS-KNTR|SOVE/i.test(m),bAlu:/ALU-PRF/i.test(m),bBois:/FJ-AHS-|MD-AHS-\s*DEN/i.test(m)||/ahsap denizlik/.test(nrmTxt(m)) /* SOUM-AHS-DEN (04.11.2026): stok adında Ahşap Denizlik ya da MD-AHS-DEN de ahşap denizlik */ /* SOUM-PF-AD: kod iki satıra bölünebiliyor (FJ-AHS- / DEN…) */,menfez:/\bMNF-/.test(m),esik:/Eşik|337\.106/i.test(m),panjur:/Panjur/i.test(A["Panjur"]||"")?/var/i.test(A["Panjur"]):/-PJ-/.test(m),
    motor:/motor/i.test(m)&&/-PJ-|panjur/i.test(m)};
  const iki=/\bFr\./.test(ac)||/Fransız|Çift Kanat/i.test(acik);
  const ob=/Çift Açılım/i.test(ac), of=/Tek Açılım/i.test(ac)&&!ob;
  const sabit=/Alt Sabit/i.test(acik);
  /* SOUM-PF (20.10.2026, Melih): alt sabiti olmayan ve H > 1800 mm olan poz PF. PF tipi: alu eşikli = standart (notta "seuil PMR", ada ek yok);
     eşiksiz = çıkışı olmayan (dışta korkuluk/küpeşte, ahşap profil) "(PF-SACC)"; denizlikli ve teras/balkona çıkışlı "(PF-ACC)". */
  const pf=!sabit&&p.h>1800;
  const akustik=/Akustik/i.test(A.Cam||"");
  let t=AILE(p.seri)+(AILE(p.seri)!=="SIMPLIST"&&AILEK(p.seri,false)?" "+AILEK(p.seri,false):"")/* SOUM-261125-MKB8 */+" "+agacFr(A["Ağaç Türü"])+". "+(pf?"PF":"Fenêtre")+" "+(iki?"2 vantaux":"1 vantail")+" "+(ob?"OB":of?"OF":"");
  const ek=[]; if(sabit) ek.push("allège fixe"); if(ozl.esik) ek.push("seuil PMR");
  let s=t.trim(); if(ek.length) s+=" avec "+ek.join(" et ");
  const nm=nrmTxt(m), gePl=/geplast butonlu panjur/.test(nm), mmM=/panjur motoru manuel motorlu/.test(nm), butM=/butonlu/.test(nm); /* SOUM-261126-MKB10-VR (26.11.2026, Melike Başaran): butonlu motorlu panjurda VR Motorisé Filaire */ /* SOUM-261119-VRFR (19.11.2026, Melike Başaran) */
  if(ozl.panjur&&!gePl){ s+=(ek.length?" et ":" avec ")+"VR "+(ozl.motor||butM?(butM?"Motorisé Filaire":"Motorisé"):"Manuel")+"."+(akustik?" (coffre acoustique)":""); } else s+=".";
  const sat=[s]; if(gePl) sat.push("avec VR motorisé filaire (coffre acoustique)"); if(mmM) sat.push("avec manuel de séjours (Era Plus MH 30 nm 17 rpm)"); if(ozl.sove) sat.push("Tapée Bois"); if(ozl.bAlu) sat.push("Bavette Alu"); if(ozl.bBois) sat.push("Bavette Bois"); if(ozl.menfez) sat.push("MORTAISE");
  const nf={aile:AILE(p.seri),agac:A["Ağaç Türü"]||"",pf,iki,ob,of,sabit,akustik,renk:Object.keys(A).filter(k=>/renk|ral|boya|colou?r/i.test(k)).map(k=>k+": "+A[k]).join(" | ")}; /* SOUM-261207-MKB52-NOTES (kural 1001): Pencad renk alanları */
  const cam=camBul(p), u=urunDeger(p.seri,cam);
  let facade=""; if(dp){ const ps=nrmTxt(dp.pose); facade=/^tunnel/.test(ps)?"Tunnel au nu intérieur":/applique int/.test(ps)?"App. Int.":/applique ext/.test(ps)?"App. Ext.":/feuillure/.test(ps)?"Feuillure":String(dp.pose).split("\n")[0].slice(0,28); }
  let pfTip=""; if(pf){ if(ozl.esik) pfTip="STD"; else { const dt=nrmTxt(dp?[dp.comp,dp.div,dp.pose,dp.rep].join(" "):""); pfTip=(ozl.bAlu||ozl.bBois)&&/balcon|terrasse|girondin/.test(dt)?"ACC":"SACC"; } }
  return {no:p.no,noPdf:p.no,Lpdf:p.w,Hpdf:p.h/* SOUM-261127-MKB16-KORU */,dolgu:dolguBul(p)/* SOUM-261124-MKB7 */,profM:profMetre(p),pkKasa:profKK(p,"kasa"),pkKanat:profKK(p,"kanat") /* SOUM-261130-MKB22-KASAKANAT */,kod:kodAd(p.kod,pfTip),pfTip,kodPdf:p.kod,L:p.w,H:p.h,F:p.adet,seri:p.seri,brut:p.fiyat,facade,camPdf:A.Cam||"",camFr:camFr(A.Cam),camEn:camEn(A.Cam),rc:rcPoz(A) /* SOUM-261207-MKB52-NOTES (kural 1418) */,bina:"",acPdf:ac,acikPdf:acik,kodlar:(p.items||[]).map(i=>i.s),satine:/satin/i.test(A.Cam||""),ei:((/\bEI\s*-?\s*(30|60)\b/i.exec(A.Cam||"")||[])[1]||""),cam,
    ug:u.ug,rw:u.rw,rwAlt:u.rwAlt,uw:u.uw,sg:u.sg,tl:u.tl,rwc:u.rwc,notSat:sat,nf,ozl,ob,of,iki,pf,akustik,dp,bbox:p.bbox,cerceve:p.cerceve,agac:A["Ağaç Türü"]||""};
}
function dpEsle(pozlar,dpgf){
  if(!dpgf) return pozlar.map(()=>null);
  const kul=new Set();
  return pozlar.map((p,i)=>{ const k=nrmTxt(p.kod); let j=dpgf.sat.findIndex((d,jj)=>!kul.has(jj)&&nrmTxt(d.kod)===k);
    if(j<0) j=dpgf.sat.findIndex((d,jj)=>!kul.has(jj)&&k.startsWith(nrmTxt(d.kod))&&nrmTxt(d.kod).length>2);
    if(j<0&&dpgf.sat.length===pozlar.length&&!kul.has(i)) j=i;
    if(j<0) return null; kul.add(j); return dpgf.sat[j]; });
}

/* ---------------- oku ---------------- */
async function oku(){ if(!ydZorunlu()) return; /* SOUM-261203-YDZORUNLU */
  const eskiPoz=(S.poz||[]).slice(), eskiEk=(S.ekstra||[]).slice(); /* SOUM-261127-MKB16-KORU */
  if(!(S.kaynak&&S.kaynak.pnSadece)) S.kaynak=null; /* SOUM-DUZENLEYEN */ /* SOUM-261130-MKB19: Pencad'siz kaydedilen Proje bilgileri formu Pencad okununca aynı kayıt olarak sürer */
  const d=r=>S.dosya.find(x=>x.rol===r);
  const kaynak=d("detay")||d("rapor");
  if(!kaynak){ durum("Detaylı Rapor ya da Rapor PDF'i seçilmedi.","hata"); return; }
  durum("Dosyalar okunuyor…"); if(S.kesif) S.kesif.ok=false; if($("f_revize").value!=="1") S.rev=null; /* SOUM-KESIF-XL */ S.indElle=null; /* SOUM-REMISE-ELLE */
  try{
    const R=await pdfAc(kaynak.f); const C=raporCoz(R); S.rapor=R;
    if(!C.poz.length) throw new Error("PDF'te poz bulunamadı ("+kaynak.f.name+").");
    let ekstra=C.ekstra, top=C.top;
    if(d("detay")&&d("rapor")){ const R2=await pdfAc(d("rapor").f); const C2=raporCoz(R2); ekstra=ekstra.concat(C2.ekstra); if(top==null) top=C2.top; if(C.adetTop==null) C.adetTop=C2.adetTop; } /* SOUM-EKSTRA-TUM: Rapor'daki Özet Extra Malzemeler kodları da eklenir */
    const uniq={}; ekstra.forEach(e=>{ if(!uniq[e.kod]) uniq[e.kod]=e; }); S.ekstra=Object.values(uniq).map(e=>Object.assign(e,{carpan:2.5 /* SOUM-EK-CARPAN-25 (24.11.2026, Melih): ekstra malzeme çarpanı sabit 2,5 */,dahil:true,mod:"birim"}));
    S.ekstraTop=S.ekstra.reduce((a,e)=>a+(e.tutar||0),0); S.pdfTop=top; S.adetTop=C.adetTop; S.baslik=C.baslik;
    S.psi=(()=>{ const m=/Psi\s*=\s*([\d,\.]+)/i.exec(C.poz.map(p=>p.metin).join("\n")); return m?+m[1].replace(",","."):null; })();
    S.of=null; const of=d("ofrapor")||d("ofdetay");
    if(of){ const Ro=await pdfAc(of.f); const Co=raporCoz(Ro); S.of={top:Co.top,ekstra:Co.ekstra.reduce((a,e)=>a+(e.tutar||0),0),poz:Co.poz}; }
    S.agacOp=null; { const ag=d("agac"); if(ag){ const Ra=await pdfAc(ag.f); const Ca=raporCoz(Ra), sy={}; Ca.poz.forEach(p=>{ const a=String((p.A||{})["Ağaç Türü"]||"").trim(); if(a) sy[a]=(sy[a]||0)+1; }); const agac=Object.keys(sy).sort((a,b)=>sy[b]-sy[a])[0]||""; S.agacOp={top:Ca.top,agac,ad:ag.f.name}; if(Ca.top==null) durum("Ağaç farkı raporunda TOPLAM okunamadı ("+esc(ag.f.name)+").","uyari"); } } /* SOUM-261211-MKB56-AGAC */
    S.dpgf=d("dpgf")?await dpgfCoz(d("dpgf").f):null;
    S.cctpAdres=d("cctp")?await cctpAdres(d("cctp").f):"";
    const dps=dpEsle(C.poz,S.dpgf);
    S.poz=C.poz.map((p,i)=>pozYorumla(p,dps[i]));
    S.ekstra.forEach(e=>{ e.pozda=S.poz.some(p=>(p.kodlar||[]).includes(e.kod)); }); /* SOUM-EKSTRA-POZDA */
    S.ekstra.forEach(e=>{ e.tik=S.poz.map((p,i)=>ekstraPozda(e,p)?i:-1).filter(i=>i>=0); }); /* SOUM-EKSTRA-MOD: Pozlar tablosundaki tik varsayılanı */
    durum("Çizimler hazırlanıyor…");
    for(const p of S.poz){ try{ p.img=(p.cerceve&&await cizimCerceve(R,p.cerceve,3))||await cizimAl(R,p.bbox,3); }catch(e){ p.img=null; } R._cv={}; } /* sayfa görüntüsü bellekten bırakılır */
    for(const p of S.poz){ try{ p.gs=p.img?await gorselSinif(p.img.url):null; }catch(e){ p.gs=null; } p.kanat=p.gs?p.gs.kanat:null; } /* SOUM-261113-GORSEL */
    const koruUy=pozKoru(eskiPoz,eskiEk); /* SOUM-261127-MKB16-KORU */
    baslikDoldur();
    pozCiz(); hesapla();
    const uy=koruUy.slice(); if(S.pdfTop!=null){ const t=S.poz.filter(p=>!p.pencadYok).reduce((a,p)=>a+(p.brut||0)*(p.F||0),0)+S.ekstraTop; if(Math.abs(t-S.pdfTop)>1) uy.push("PDF toplamı ("+fE(S.pdfTop)+") ile pozların brüt toplamı ("+fE(t)+") tutmuyor."); }
    S.poz.forEach(p=>{ if(!p.cam) uy.push("Poz "+p.no+": cam Cam Listesi'nde bulunamadı ("+esc(p.camPdf)+")."); if(p.rw==null&&p.cam) uy.push("Poz "+p.no+": "+esc(p.seri)+" serisinde Ürün Rw+Ctr bulunamadı."); });
    if(S.dpgf&&dps.some(x=>!x)) uy.push("DPGF'de karşılığı bulunamayan poz var (Facade boş kaldı).");
    durum("<b>"+S.poz.length+" poz</b> okundu"+(S.dpgf?" · DPGF "+S.dpgf.sat.length+" satır":"")+(S.of?" · OF'ye geçiş raporu":"")+"."+(uy.length?'<div class="uy">'+uy.join("<br>")+'</div>':""),uy.length?"uyari":"ok");
    $("sonuc").style.display="";
  }catch(e){ console.error(e); durum("Okuma hatası: "+esc(e.message||e),"hata"); }
}

/* ---------------- başlık alanları ---------------- */
async function baslikDoldur(){
  const b=S.baslik||[]; const musPdf=b[0]||"", projPdf=b[1]||"";
  const ref=(S.rapor.pages[0].items.find(i=>/^\d{4,6}$/.test(i.s)&&i.x>450&&i.y<175)||{}).s||"";
  $("f_ref").value=ref; $("f_proje").value=(S.dpgf&&S.dpgf.ust.chantier&&!projPdf?S.dpgf.ust.chantier:projPdf).toUpperCase();
  $("f_padres").value=S.cctpAdres||"";
  $("f_tarih").value=new Date().toISOString().slice(0,10);
  /* YD Akış kaydı + müşteri adresi (dar RPC: soum_proje_bilgi) */
  let yd=null;
  try{ const q=await SB.rpc("soum_proje_bilgi",{p_proje:projPdf.split(/\s/)[0]||""});
    if(!q.error&&q.data&&q.data.length) yd=q.data.find(r=>!musPdf||nrmTxt(r.musteri).includes(nrmTxt(musPdf).split(" ")[0]))||q.data[0]; }catch(e){}
  if(S.ydSec){ yd=S.ydSec; $("f_proje").value=String(S.ydSec.proje||"").toUpperCase(); } /* SOUM-YD-SECIM */ /* SOUM-261117-METIN: büyük harfte Türkçe karakter yok (BRIGHTON) */
  S.yd=yd;
  const ilg=yd&&yd.ilgili_ad?yd.ilgili_ad:(S.dpgf&&S.dpgf.ust.acheteur)||"";
  const tc=s=>s.toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu,(a,b,c)=>b+c.toUpperCase());
  $("f_ilgili").value=ilg?("M. "+tc(ilg)):"";
  $("f_firma").value=yd?yd.musteri:tc(musPdf);
  S.firma=yd&&yd.firma_id?{id:yd.firma_id,adres:yd.firma_adres||""}:null; $("f_madres").value=S.firma?S.firma.adres:"";
  /* müşteri sınıfı */
  const fn=nrmTxt($("f_firma").value); const s=S.sinifL.find(x=>nrmTxt(x.ad)===fn)||S.sinifL.find(x=>fn&&nrmTxt(x.ad).startsWith(fn.split(" ")[0])&&fn.includes(nrmTxt(x.ad).split(" ")[0]));
  if(s){ $("f_sinif").value=String(s.sinif%2===1?1:2); $("f_bolge").value=s.sinif<=2?"fr":"du"; if($("f_dil")) $("f_dil").value=(s.sinif===3||s.sinif===4)?"en":"fr"; } else $("f_sinif").value="0"; /* SOUM-EN: UK sınıfı (3-4) → İngilizce */
  const pc=(/\b(\d{5})\b/.exec($("f_padres").value)||[])[1]; if(pc) $("f_dep").value=pc.slice(0,2);
  if(S.poz.some(p=>p.facade==="App. Ext.")) $("f_disi").value="1";
  /* SOUM-UK: kapsam varsayılanları Pencad'den (denizlik, menfez yuvası, pervaz varsa dahil; menfez ve iç denizlik tahtası hariç) */
  const hv=f=>S.poz.some(f); kSet("den",[hv(p=>p.ozl.bAlu)&&"alu",hv(p=>p.ozl.bBois)&&"ahs"]); kSet("pervaz",[]); kSet("sove",[hv(p=>p.ozl.sove)&&"ic"]); /* SOUM-KAPSAM-COK */ /* SOUM-EN-KAPSAM2 (05.11.2026, Melike Başaran): denizlik alu dış/ahşap dış/iç, pervaz iç/dış, söve iç/dış/dahil değil; menfez yuvası ve iç denizlik tahtası seçimi kalktı */
  enGoster();
  $("f_proto").innerHTML=S.poz.length?S.poz.map((p,i)=>'<label style="display:block;margin:2px 0;white-space:normal"><input type="checkbox" value="'+i+'" style="width:auto;margin-right:5px">'+p.no+' · '+esc(p.kod)+' ('+p.L+'×'+p.H+' · '+(p.F||0)+' adet)</label>').join(""):'<span class="mini">Yok</span>'; /* SOUM-PROTO-COK */ /* SOUM-261130-MKB24-ADET: Prototip / Örnek daire'de ölçü yanında adet */
  $("f_temoin").innerHTML=$("f_proto").innerHTML; /* SOUM-261125-MKB3B */
  $("f_vitro").innerHTML=S.poz.length?S.poz.map((p,i)=>'<label style="display:block;margin:2px 0;white-space:normal"><input type="checkbox" value="'+i+'" style="width:auto;margin-right:5px">'+p.no+' · '+esc(p.kod)+' ('+p.L+'×'+p.H+' · '+(p.F||0)+' adet)</label>').join(""):'<span class="mini">Yok</span>'; /* SOUM-ETUT (12.11.2026, Melike Başaran): Vitrophanie pozları seçilebilir */ /* SOUM-261113-VITRO (13.11.2026, Melike Başaran): varsayılan hiçbiri seçili değil; tutar = 2 × L × adet × 35 €/ml */
  notDoldur();
  hesapla(); kesifUygula(); /* SOUM-KESIF-XL */
  sayimPoz(); /* SOUM-261118-SAYIMPOZ */
}

/* ---------------- poz tablosu ---------------- */
const KOL=[["no","No",1]/* SOUM-261126-MKB10-NO: Pencad'den okunur, elle düzeltilebilir */,["img","Kanat",0],["facade","Facade",1],["bina","Bina (EN)",1],["b3","Ek sütun",1]/* SOUM-261126-MKB9-B3 */,/* SOUM-261119-DOGRAMAYOK (19.11.2026, Melike Başaran): Doğrama tipi sütunu kaldırıldı; pfTip Pencad/DPGF'den otomatik */["kod","Poz adı",1],["L","L",1],["H","H",1],["S","Alan (m²)",0],["F","Adet",0],["seri","Seri",0],["camFr","Cam Kombinasyonu (İç)",1],["pan","Panel / Izgara",1]/* SOUM-261124-MKB7 */,["rc","Cam güvenlik sınıfı",1],
  ["ug","Ug",1],["rw","Rw+Ctr",1],["uw","Uw",1],["sg","Sg",1],["tl","Tl %",1],["brut","Brüt €",0],["Q","Birim fiyat",0],["R","Toplam fiyat",0],["notlar","Açıklamalar",1],["ekf","Ekstra",1],["pkasa","Poz kasa profil",0],["pkanat","Poz kanat profil",0] /* SOUM-261130-MKB22-KASAKANAT: «Toplam profil» yerine */,["revnot","Revize notu",1],["ops","Opsiyon",0]/* SOUM-261211-MKB56-OPS */]; /* SOUM-BASLIK-TR (17.11.2026, Melike Başaran): DPGF sütunu kaldırıldı; başlıklar Türkçe */ /* SOUM-EKFIYAT / SOUM-POZ-REVNOT (16.11.2026, Melike Başaran) */
/* SOUM-BASLIK-GIZ (16.11.2026, Melike Başaran): Pozlar'da Facade ve Bina başlıkları düzenlenebilir, PDF/Excel bu adı kullanır; "PDF'te gizle" tiki sütunu PDF ve Excel'den çıkarır (Formu kaydet ile saklanır) */
const BAS=()=>S.bas||(S.bas={});
const basAd=(k,def)=>{ const v=String(BAS()[k]||"").trim(); return v||def; };
function basTh(k){ const b=k[0]==="facade"?"fac":k[0]==="b3"?"b3":"bina", def=b==="fac"?(EN()?"Fixing":"Facade"):b==="b3"?"Başlık":"Building"; /* SOUM-261126-MKB9-B3 */
  return '<th class="l"><input data-bas="'+b+'" value="'+esc(BAS()[b]||"")+'" placeholder="'+def+'" title="PDF/Excel başlığı" style="width:10ch"></th>'; }
/* SOUM-EKFIYAT (16.11.2026, Melike Başaran): Notes yanında başlığı değiştirilebilir ekstra sütunu; poz başına girilen tutar birim fiyata (Prix unitaire) + olarak eklenir; "Notes'a ekle" tikliyse fiyat girilen pozların notunun en altına başlık adı */
const ekfAd=()=>String(BAS().ekf||"").trim()||"Ekstra";
function ekfTh(){ return '<th class="l"><input data-ekf="ekf" value="'+esc(BAS().ekf||"")+'" placeholder="Ekstra" title="Sütun başlığı" style="width:12ch"><label class="mini" style="display:block;white-space:nowrap"><input type="checkbox" data-ekf="ekfNot" style="width:auto"'+(BAS().ekfNot?" checked":"")+'> Açıklamaya ekle</label></th>'; }
/* SOUM-UW-MOD (16.11.2026, Melike Başaran): Uw başlığında "Uw Average" (sertifika Uw'si, varsayılan) ve "Uw" (EN ISO 10077-1 hesap değerleri Uw kutusunun altında) */
function uwTh(){ const m=S.uwMod==="hes"?"hes":"avg", b=(k,t)=>'<button type="button" class="emb'+(m===k?' on':'')+'" data-uwm="'+k+'" style="display:block;width:100%;margin:2px 0">'+t+'</button>'; return '<th>'+b("avg","Uw Standart") /* SOUM-261118-BASLIK (18.11.2026, Melike Başaran): Uw Average → Uw Standart, RC sınıfı (EN) → Cam güvenlik sınıfı, ekstra sütun başlıkları Türkçe, Facade/Bina "PDF'te gizle" yerine boşsa otomatik gizli, ekstra Notes adları EN/FR */+b("hes","Uw hesaplanan")+'</th>'; }
function uwHes(p){ const G=seriGeo(p.seri), psi=S.psi!=null?S.psi:G.p2, A=p.L/1000, B=p.H/1000, Ag=(A-2*G.df)*(B-2*G.df), Aw=A*B, Af=Aw-Ag, lg=2*((A-2*(G.df-G.bi))+(B-2*(G.df-G.bi)));
  return {Ag,Af,Aw,lg,uf:G.uf,psi,ug:p.ug,u:G.uf!=null&&p.ug!=null&&psi!=null?(Ag*p.ug+Af*G.uf+lg*psi)/Aw:null}; }
function uwDeger(p){ if(S.uwMod==="hes"){ const u=uwHes(p).u; if(u!=null) return Math.round(u*100)/100; } return p.uw; } /* SOUM-UW-HUCRE (16.11.2026, Melike Başaran): "Uw" seçiliyken Uw hücresi hesaplanan Uw'yi gösterir; Excel/PDF teklifi ve uygunluk bu değeri kullanır */
function pozCiz(){
  const el=$("pozlar");
  const EK=S.ekstra||[]; /* SOUM-EKSTRA-MOD (12.11.2026, Melike Başaran): tablonun sağında her Pencad ekstra malzemesi için tik sütunu, altta tikli pozların adet toplamı */
  /* SOUM-261113-EKBAS (13.11.2026, Melike Başaran): ekstra malzeme tik sütunları tablonun başında (No · Vue'den hemen sonra); kanat kısıtlayıcıda poz başına görselden sayılan kanat sayısı (×n) */
  const fbB3=S.poz.some(p=>String(p.b3||"").trim()), fbDolu=fbB3||S.poz.some(p=>String(p.facade||"").trim()||String(p.bina||"").trim()), fbMin=fbB3?3:fbDolu?2:0, fbN=Math.max(fbMin,S.fbN!=null?S.fbN:(S.fbAc?2:0)), fbAc=fbN>0; S.fbCur=fbN; S.fbMin=fbMin; /* SOUM-261126-MKB9-B3 (26.11.2026, Melike Başaran): gerektiğinde 3. sütun (başlığı serbest), dolu Facade/Building varken de eklenebilir */ /* SOUM-261120-MKB2-FB (20.11.2026, Melike Başaran): "+" her basışta boş başlıklı yeni bir sütun (1. Facade, 2. Building) */ /* SOUM-261119-POZDUZ (19.11.2026, Melike Başaran): Facade/Building boşken gizli, "+" ile açılır; Açıklamalar formda görselin yanında (indirilenlerde yeri aynı) */
  const KB=KOL.slice(0,2).concat(KOL.filter(k=>k[0]==="notlar")), KS=KOL.slice(2).filter(k=>k[0]!=="notlar"&&(k[0]!=="revnot"||$("f_revize").value==="1")&&(k[0]==="facade"?fbN>=1:k[0]==="bina"?fbN>=2:k[0]==="b3"?fbN>=3:k[0]==="pan"?S.poz.some(p=>panMetin(p)):true)), th=k=>(k[0]==="facade"||k[0]==="bina"||k[0]==="b3")?basTh(k):k[0]==="ekf"?ekfTh():k[0]==="pkasa"?profTh("kasa"):k[0]==="pkanat"?profTh("kanat"):k[0]==="uw"?uwTh():k[0]==="ops"?'<th title="İşaretli poz opsiyon sayılır: toplam fiyata girmez, diğer kurallar geçerli; PDF/Excel\'de açık renkli">Opsiyon</th>'/* SOUM-261211-MKB56-OPS */:k[0]==="revnot"?'<th class="l" title="Yalnız formda; Excel/PDF\'te yok">Poz revize notu<div class="mini">(indirilenlerde yok)</div></th>':'<th'+(/camFr|notlar|facade|kod|uyg/.test(k[0])?' class="l"':'')+'>'+k[1]+'</th>';
  el.innerHTML='<div style="margin:0 0 6px;display:flex;gap:6px;flex-wrap:wrap">'+'<button type="button" class="btn2" data-bdg title="Tüm pozların Notes metinlerinde bul / değiştir (Excel\'deki gibi)">Bul / Değiştir (Notes)</button>'/* SOUM-261126-MKB10-BD */+((fbN<3?'<button type="button" class="btn2" data-fbac title="Her basışta boş başlıklı yeni bir sütun eklenir (Facade, Building, sonra başlığı serbest ek sütun)">+ Sütun</button>':'')+(fbN>fbMin?'<button type="button" class="btn2" data-fbsil title="Son eklenen sütunu kaldır">− Sütun</button>':''))+'</div>'+(EK.length?'<div style="margin:0 0 6px"><button type="button" class="btn2" data-ekgiz title="Ekstra malzeme tik sütunlarını gizler / gösterir (seçimler korunur)">'+(S.ekGiz?'▸ Ekstra malzemeleri göster ('+EK.length+')':'▾ Ekstra malzemeleri gizle')+'</button></div><style>#pozlar table.ekgiz .ekc{display:none}</style>':'')+'<table'+(S.ekGiz?' class="ekgiz"':'')+'><thead><tr>'+KB.map(th) /* SOUM-261118-EKGIZ (18.11.2026, Melike Başaran): ekstra malzeme sütunlarını gizle/göster düğmesi */.join("")+EK.map((e,j)=>'<th class="ekc" title="'+esc(e.kod+' · '+e.ad)+'">'+esc(String(e.ad||"").slice(0,28))+'<label class="mini" style="display:block;white-space:nowrap" title="Tüm pozları seç / kaldır"><input type="checkbox" style="width:auto" data-tka="'+j+'"'+(S.poz.length&&S.poz.every((p,i)=>ekTik(e,i))?' checked':'')+'> Tümü</label></th>').join("")+KS.map(th).join("")+'</tr></thead><tbody>'+S.poz.map((p,i)=>'<tr data-i="'+i+'"'+(p.ops&&!p.pencadYok?' style="background:#ececec" title="Opsiyon: toplam fiyata girmez"':'')/* SOUM-261211-MKB56-OPS */+(p.pencadYok?' class="pcyok" style="background:#ffe1e1" title="Bu poz son yüklenen Pencad raporunda yok"':'')+'>'+KB.map(k=>hucre(p,k,i)).join("")+EK.map((e,j)=>'<td class="ekc"><input type="checkbox" style="width:auto" data-tk="'+j+'"'+(ekTik(e,i)?' checked':'')+'>'+(ekCarpanMi(e)?'<div class="mini" style="white-space:nowrap">×<input data-eag="'+j+'" value="'+ekAg(e,i)+'" readonly inputmode="numeric" style="width:3ch;border:0;cursor:pointer;background:'+(e.ag&&e.ag[i]!=null?'#fff3c4':'transparent')+'" title="Formülle hesaplanan çarpan (kanat / vasistas kanat sayısı, eker adedi vb.); değiştirmek için tıklayın (boş bırakılırsa formül değeri)"></div>':'')+'</td>').join("")+KS.map(k=>hucre(p,k,i)).join("")+'</tr>').join("")
    +(EK.length?'<tr class="ektop"><td class="l mini" colspan="'+KB.length+'">Ekstra toplamı (tikli pozların adedi)</td>'+EK.map((e,j)=>'<td class="ekc">'+(camEkMi(e)?'<span title="Σ tikli poz adedi × alan (m²)">'+fN(camEkM2(e),2)+' m²</span>':fN(ekAdet(e),0)) /* SOUM-261207-MKB51-CAMM2 */+(ekTur(e)==="sove"?soveKutu(e,j):ekerMi(e)?'<div class="mini" style="white-space:nowrap" title="Yatay: Σ tikli poz adedi × genişlik (m) × çarpan">Yatay '+fN((e.tik||[]).reduce((a,i)=>a+(S.poz[i]?(S.poz[i].F||0)*S.poz[i].L/1000*ekAg(e,i):0),0),2)+' ml</div><div class="mini" style="white-space:nowrap" title="Dikey: Σ tikli poz adedi × yükseklik (m) × çarpan">Dikey '+fN((e.tik||[]).reduce((a,i)=>a+(S.poz[i]?(S.poz[i].F||0)*S.poz[i].H/1000*ekAg(e,i):0),0),2)+' ml</div>' /* SOUM-261210-MKB54: eker / membran yatay ve dikey metretül */:mtMi(e)||kapamaMi(e)?'<div class="mini" style="white-space:nowrap" title="Σ tikli poz adedi × genişlik (m)">'+fN((e.tik||[]).reduce((a,i)=>a+(S.poz[i]?(S.poz[i].F||0)*S.poz[i].L/1000*(ekerMi(e)?ekAg(e,i):1):0),0),2)+' ml</div>':'')+'</td>').join("") /* SOUM-261118-EKTIK: toplam eker metretülü */+'<td colspan="'+KS.length+'"></td></tr>':'')+(function(){ const tA=S.poz.reduce((a,p)=>a+(+p.F||0),0), tS=S.poz.reduce((a,p)=>a+(+p.F||0)*(+p.L||0)*(+p.H||0)/1e6,0), tP=S.poz.reduce((a,p)=>a+(+p.F||0)*(+p.profM||0),0); return '<tr class="ektop"><td class="l" colspan="'+KB.length+'">Toplam</td>'+EK.map(()=>'<td class="ekc"></td>').join("")+KS.map(k=>k[0]==="brut"?'<td class="num" id="tBrut" title="Σ adet × brüt (ekstra dahil)">–</td>':k[0]==="R"?'<td class="num" id="tNet" title="Σ toplam fiyat (net)">–</td>':k[0]==="S"?'<td class="num" title="Σ adet × alan">'+fN(tS,2)+' m²</td>':k[0]==="F"?'<td class="num">'+fN(tA,0)+'</td>':(k[0]==="pkasa"||k[0]==="pkanat")?(function(){ const f=k[0]==="pkasa"?"pkKasa":"pkKanat", t=S.poz.reduce((a,p)=>{ if(p[f]===undefined) p[f]=profKK(p,f==="pkKasa"?"kasa":"kanat"); return a+(+p.F||0)*(+p[f]||0); },0); return t?'<td class="num" title="Σ adet × poz '+(f==="pkKasa"?"kasa":"kanat")+' profil">'+fN(t,2)+' m</td>':'<td></td>'; })():'<td></td>').join("")+'</tr>'; })() /* SOUM-261123-ALAN: toplam satırı (adet, m²) */+'</tbody></table>';
  el.querySelectorAll("[data-bas]").forEach(x=>x.onchange=()=>{ BAS()[x.dataset.bas]=x.value.trim(); }); /* SOUM-BASLIK-GIZ: tik kaldırıldı (SOUM-261118-BASLIK) */
  el.querySelectorAll("[data-kn]").forEach(x=>x.onchange=()=>{ const p=S.poz[+x.closest("tr").dataset.i], v=parseInt(String(x.value).replace(/\D/g,""),10); if(v>=0&&!isNaN(v)){ p.kanat=v; p.kanatElle=1; } /* SOUM-261123-KANAT0: 0 girilebilir (sabit) */ setTimeout(()=>{ pozCiz(); hesapla(); },0); }); /* SOUM-KANAT-ELLE */
  el.querySelectorAll("[data-ekf]").forEach(x=>x.onchange=()=>{ BAS()[x.dataset.ekf]=x.type==="checkbox"?x.checked:x.value.trim(); setTimeout(()=>{ pozCiz(); hesapla(); },0); }); /* SOUM-EKFIYAT */
  el.querySelectorAll("[data-uwm]").forEach(b=>b.onclick=()=>{ S.uwMod=b.dataset.uwm; pozCiz(); hesapla(); }); /* SOUM-UW-MOD */
  el.querySelectorAll("[data-sovm]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.sovm]; e.soveMod=c.checked?c.value:null; pozCiz(); hesapla(); try{ ekstraCiz(); }catch(_e){} }); /* SOUM-261123-SOVE */
  { const pe=el.querySelector("[data-profek]"); if(pe) pe.onchange=()=>{ BAS().profEk=pe.value||null; pozCiz(); hesapla(); }; } /* SOUM-261123-PROF */
  { const g=el.querySelector("[data-bdg]"); if(g) g.onclick=()=>bulDegistir(); } /* SOUM-261126-MKB10-BD */
  el.querySelectorAll("[data-ops]").forEach(c=>c.onchange=()=>{ const p=S.poz[+c.closest("tr").dataset.i]; if(!p) return; p.ops=c.checked?1:0; setTimeout(()=>{ pozCiz(); hesapla(); },0); }); /* SOUM-261211-MKB56-OPS */
  { const g=el.querySelector("[data-ekgiz]"); if(g) g.onclick=()=>{ S.ekGiz=!S.ekGiz; pozCiz(); hesapla(); }; } /* SOUM-261118-EKGIZ */
  { const g=el.querySelector("[data-fbac]"); if(g) g.onclick=()=>{ S.fbN=Math.min(3,(S.fbCur||0)+1); const b=S.fbN===1?"fac":S.fbN===2?"bina":"b3", B=BAS(); if(!String(B[b]||"").trim()) B[b]=" "; pozCiz(); hesapla(); const i=el.querySelector('[data-bas="'+b+'"]'); if(i){ if(i.value===" ") i.value=""; i.focus(); } }; const s=el.querySelector("[data-fbsil]"); if(s) s.onclick=()=>{ S.fbN=Math.max(S.fbMin||0,(S.fbCur||0)-1); S.fbAc=S.fbN>0; pozCiz(); hesapla(); }; } /* SOUM-261119-POZDUZ */
  el.querySelectorAll("[data-tka]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.tka]; e.tik=c.checked?S.poz.map((p,i)=>i):[]; pozCiz(); hesapla(); }); /* SOUM-EK-TUMU (16.11.2026, Melike Başaran): ekstra malzeme başlığında Tümü tiki */
  el.querySelectorAll("[data-eag]").forEach(x=>{ x.onclick=()=>{ if(!x.readOnly) return; x.readOnly=false; x.style.border="1px solid #8a99a8"; x.style.background="#fff"; x.select(); }; x.onblur=()=>{ x.readOnly=true; x.style.border="0"; }; }); /* SOUM-261118-EKTIK (18.11.2026, Melike Başaran): ×n yalnız tıklanınca düzenlenir */
  el.querySelectorAll("[data-eag]").forEach(x=>x.onchange=()=>{ const e=S.ekstra[+x.dataset.eag], i=+x.closest("tr").dataset.i, t=String(x.value).replace(/\D/g,""); e.ag=Object.assign({},e.ag||{}); if(t==='') delete e.ag[i]; else e.ag[i]=parseInt(t,10); setTimeout(()=>{ pozCiz(); hesapla(); },0); }); /* SOUM-261118-MENTESE */
  el.querySelectorAll("[data-tk]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.tk], i=+c.closest("tr").dataset.i; e.tik=(e.tik||[]).filter(x=>x!==i); if(c.checked) e.tik.push(i); pozCiz(); hesapla(); });
  el.querySelectorAll("[data-k]").forEach(inp=>{ inp.onchange=()=>{ const p=S.poz[+inp.closest("tr").dataset.i], k=inp.dataset.k; let v=inp.value;
    if(["ug","uw","sg","rw","tl"].includes(k)){ v=v.trim()===""?null:+v.replace(",","."); if(k==="rw") p.rwAlt=false; }
    if(k==="L"||k==="H"){ const x=+String(v).replace(/\s/g,"").replace(",","."); v=x>0?Math.round(x):p[k]; p.olcuElle=1; } /* SOUM-261113-OLCU (13.11.2026, Melike Başaran): L/H Pencad'den gelir, elle düzeltilebilir */
    if(k==="brut"){ const x=trNum(v); if(x==null||isNaN(x)) { inp.value=frN(p.brut,2); return; } if(p.brutPdf==null) p.brutPdf=p.brut; p.brut=x; p.brutElle=Math.abs(x-p.brutPdf)>1e-9?1:0; hesapla(); return; } /* SOUM-BRUT-ELLE */
    if(k==="ekf"){ const x=String(v).trim()===""?null:trNum(v); p.ekF=x==null||isNaN(x)?null:x; hesapla(); return; } /* SOUM-EKFIYAT */
    if(k==="revnot"){ p.revNot=v; return; } /* SOUM-POZ-REVNOT */
    if(k==="camFr"){ p.camElle=1; } if(k==="pan"){ p.panElle=1; } /* SOUM-261124-MKB7 */ if(k==="notlar"){ p.notElle=v; } else if(k==="pfTip"){ p.pfTip=v; if(!p.kodElle) p.kod=kodAd(p.kodPdf,v); pozCiz(); } else { if(k==="kod") p.kodElle=1; p[k]=v; } hesapla(); }; });
  try{ pozFiltreKur(el); }catch(e){ console.warn(e); } /* SOUM-261127-MKB13 */
  el.querySelectorAll("tr.pcyok").forEach(tr=>{ const i=+tr.dataset.i, td=tr.querySelector("td"); if(!td||td.querySelector(".pcsil")) return; const b=document.createElement("button"); b.type="button"; b.className="emb pcsil"; b.textContent="Sil"; b.title="Pencad'de olmayan pozu kaldır"; b.style.cssText="display:block;margin-top:3px;color:#b00"; b.onclick=()=>{ if(confirm("Poz "+S.poz[i].no+" Pozlar'dan kaldırılsın mı?")) pozSil(i); }; td.appendChild(b); }); /* SOUM-261127-MKB16-KORU */
  notGerekceBagla(el); /* SOUM-NOTES-GEREKCE */
}
/* SOUM-261127-MKB13 (27.11.2026, Melike Başaran): 3 · Pozlar'da Sayım'daki gibi Excel benzeri başlık filtreleri — her sütunda (Tümü) / değerler / (Boş); seçilen filtre sarı.
   Yalnız görünümü süzer (veri, toplamlar, Excel/PDF değişmez). Filtre sütun başlığına göre saklanır; tablo yeniden çizilince korunur. */
S.pzF={};
function pzDeger(td){ if(!td) return ""; const cb=td.querySelector('input[type=checkbox][data-tk]'); if(cb) return cb.checked?"✓":""; const f=td.querySelector("textarea,select,input:not([type=checkbox])"); let v=f?(f.tagName==="SELECT"?((f.options[f.selectedIndex]||{}).text||""):f.value):td.textContent; return String(v||"").replace(/\s+/g," ").trim().slice(0,80); }
function pozFiltre(el){ const tb=el.querySelector("table>tbody"), hr=el.querySelector("table>thead>tr"); if(!tb||!hr) return; const ad=c=>(hr.cells[c]?hr.cells[c].textContent.replace(/\s+/g," ").trim():"")||("#"+c);
  tb.querySelectorAll("tr[data-i]").forEach(tr=>{ let g=true; for(let c=0;c<tr.cells.length&&g;c++){ const f=S.pzF[ad(c)]; if(!f) continue; const v=pzDeger(tr.cells[c]); g=f==="\u0001"?!v:v===f; } tr.style.display=g?"":"none"; }); }
function pozFiltreKur(el){ const tb=el.querySelector("table>tbody"), hr=el.querySelector("table>thead>tr"); if(!tb||!hr||hr.parentNode.querySelector("tr[data-pzf]")) return; const n=hr.cells.length, ad=c=>(hr.cells[c].textContent.replace(/\s+/g," ").trim())||("#"+c);
  const fr=document.createElement("tr"); fr.setAttribute("data-pzf","1");
  for(let c=0;c<n;c++){ const th=document.createElement("th"); if(hr.cells[c].classList.contains("ekc")) th.className="ekc"; const s=document.createElement("select"); s.style.cssText="width:100%;min-width:6ch;font-size:11px;padding:1px"; s.title="Excel gibi başlık filtresi"; const k=ad(c);
    const doldur=()=>{ const V=[...new Set([...tb.querySelectorAll("tr[data-i]")].map(tr=>pzDeger(tr.cells[c])).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"tr",{numeric:true})), f=S.pzF[k]||"";
      const h='<option value="">(Tümü)</option>'+V.map(v=>'<option value="'+esc(v)+'"'+(v===f?' selected':'')+'>'+esc(v.slice(0,40))+'</option>').join("")+'<option value="\u0001"'+(f==="\u0001"?' selected':'')+'>(Boş)</option>'; if(s._h!==h){ s.innerHTML=h; s._h=h; } s.style.background=f?"#fff3c4":""; }; /* SOUM-261202-MKB42-FILTRE: liste değişmediyse açılırken yeniden kurulmaz (açılan liste kapanıp seçim düşmesin) */
    s._d=doldur; doldur(); s.onfocus=doldur; s.onmousedown=doldur; s.onchange=()=>{ if(s.value) S.pzF[k]=s.value; else delete S.pzF[k]; s.style.background=s.value?"#fff3c4":""; pozFiltre(el); };
    th.appendChild(s); fr.appendChild(th); }
  hr.after(fr); tb.addEventListener("change",e=>{ if(e.target&&e.target.closest&&e.target.closest("tr[data-pzf]")) return; fr.querySelectorAll("select").forEach(x=>{ try{ x._d&&x._d(); }catch(_){} }); }); /* SOUM-261202-MKB42-FILTRE: veri değişince filtre listeleri önceden yenilenir */ const ust=()=>{ const h=hr.getBoundingClientRect().height; fr.querySelectorAll("th").forEach(t=>t.style.top=h+"px"); }; ust(); el.addEventListener("scroll",ust,{once:true}); pozFiltre(el); }
/* SOUM-261126-MKB10-BD (26.11.2026, Melike Başaran): Notes metinlerinde Excel benzeri bul / değiştir (büyük/küçük harf duyarlı, tüm pozlar) */
function bulDegistir(){ const b=prompt("Notes'ta aranacak metin:"); if(b==null||b==="") return; const y=prompt("«"+b+"» yerine yazılacak metin (boş = sil):",""); if(y==null) return; let n=0, pz=0;
  S.poz.forEach(p=>{ const t=String(notMetin(p)||""); const c=t.split(b).length-1; if(!c) return; const yeni=t.split(b).join(y); if(xlYasakMi()){ try{ gerekceKaydet(p,{g:"Bul / Değiştir: «"+b+"» → «"+y+"»",eski:t},yeni); }catch(e){} } p.notElle=yeni; n+=c; pz++; });
  pozCiz(); hesapla(); alert(n?pz+" pozda "+n+" yer değiştirildi.":"«"+b+"» bulunamadı."); }
function hucre(p,k,i){
  const v=p[k[0]];
  if(k[0]==="img") return '<td>'+(p.img?'<img class="ciz" src="'+p.img.url+'">':'–')+(p.gs?'<div class="mini">'+esc(gsAd(p))+'</div>':'')+'<div class="mini" style="white-space:nowrap">Kanat <input data-kn="1" value="'+(p.kanat!=null?p.kanat:(p.iki?2:1))+'" inputmode="numeric" style="width:4ch'+(p.kanatElle?';background:#fff3c4':'')+'" title="Elle düzeltilebilir; kanat sayısına bağlı ekstralar (kısıtlayıcı, kapı stoperi, kapı kapatıcı) buna göre"></div></td>'; /* SOUM-261113-GORSEL */ /* SOUM-KANAT-ELLE */
  if(k[0]==="notlar") return '<td class="l"><textarea data-k="notlar" rows="5">'+esc(notMetin(p))+'</textarea></td>';
  if(k[0]==="pan") return '<td class="l"><textarea data-k="pan" rows="3">'+esc(panMetin(p))+'</textarea>'+(p.dolgu&&(p.dolgu.panel||p.dolgu.gril)?'<div class="mini">'+esc([p.dolgu.panel,p.dolgu.gril].filter(Boolean).join(" · "))+'</div>':'')+'</td>'; /* SOUM-261124-MKB7 */
  if(k[0]==="camFr") return '<td class="l"><textarea data-k="camFr" rows="3">'+esc(p.camFr)+'</textarea><div class="mini">'+esc(p.camPdf)+(p.cam&&p.cam.stok_kodu?' · '+esc(p.cam.stok_kodu):'')+'</div></td>';
  if(k[0]==="Q") return '<td class="num"><span id="q'+i+'">–</span></td>'; /* SOUM-261118-SAYIM (18.11.2026, Melike Başaran): ekstra malzeme formülü Brüt € altında */ if(k[0]==="R") return '<td class="num" id="r'+i+'">–</td>';
  if(k[0]==="pfTip") return '<td class="l">'+(p.pf?'<select data-k="pfTip">'+[["STD","Standart (alu eşik)"],["SACC","SACC (çıkışsız)"],["ACC","ACC (teras/balkon)"]].map(o=>'<option value="'+o[0]+'"'+(o[0]===p.pfTip?' selected':'')+'>'+o[1]+'</option>').join("")+'</select>':'–')+'</td>';
  if(k[0]==="brut") return '<td class="num"><input data-k="brut" class="n" value="'+esc(frN(p.brut,2))+'"'+(fiyatIzin()?'':' readonly')+' style="width:9ch'+(p.brutElle?';background:#fff3c4':'')+(fiyatIzin()?'':';background:#eef1f4;cursor:not-allowed')+'" title="'+(fiyatIzin()?'Pencad raporundan; elle düzeltilebilir':'Birim fiyatı yalnız Enes Uzun ve Hilal Ölker değiştirebilir')+'">'+(p.brutElle&&p.brutPdf!=null?'<div class="mini">Pencad '+fN(p.brutPdf,2)+'</div>':'')+'<div class="mini" id="b'+i+'"></div><div class="mini" id="qf'+i+'" style="text-align:left;white-space:nowrap;font-weight:400"></div></td>'; /* SOUM-261118-SAYIM: formül Brüt € altında */ /* SOUM-EKSTRA-MOD: Birim fiyat ekstraları hesapla()'da eklenir */ /* SOUM-BRUT-ELLE (16.11.2026, Melike Başaran): brüt elle düzeltilebilir */
  if(k[0]==="ekf") return '<td><input data-k="ekf" class="n" value="'+esc(p.ekF==null?"":frN(p.ekF,2))+'" style="width:9ch" title="Birim fiyata + olarak eklenir"></td>'; /* SOUM-EKFIYAT */
  if(k[0]==="ops") return '<td><input type="checkbox" data-ops="1" style="width:auto"'+(p.ops?' checked':'')+' title="Opsiyon: toplam fiyata girmez"></td>'; /* SOUM-261211-MKB56-OPS */
  if(k[0]==="revnot") return '<td class="l"><textarea data-k="revnot" rows="3" placeholder="Revize notu">'+esc(p.revNot||"")+'</textarea></td>'; /* SOUM-POZ-REVNOT */
  if(k[0]==="uw"&&S.uwMod==="hes"){ const h=uwHes(p), d3=v=>frN(v,3); return '<td><input data-k="uw" value="'+esc(h.u==null?"":frN(h.u,2))+'" class="n" readonly style="background:#fff3c4" title="Hesaplanan Uw (EN ISO 10077-1); elle düzeltmek için Uw Standart seçiniz"><div class="mini" style="text-align:left;white-space:nowrap">Ag '+d3(h.Ag)+' · Ug '+frN(h.ug,2)+'<br>Af '+d3(h.Af)+' · Uf '+d3(h.uf)+'<br>lg '+d3(h.lg)+' · Ψg '+d3(h.psi)+'<br>Aw '+d3(h.Aw)+'<br><b>Uw = '+(h.u==null?"–":frN(h.u,2))+'</b></div></td>'; } /* SOUM-UW-MOD */
  if(k[0]==="S") return '<td class="num">'+fN((+p.L||0)*(+p.H||0)/1e6,2)+'</td>'; /* SOUM-261123-ALAN */ if(k[0]==="pkasa"||k[0]==="pkanat"){ const f=k[0]==="pkasa"?"pkKasa":"pkKanat"; if(p[f]===undefined) p[f]=profKK(p,f==="pkKasa"?"kasa":"kanat"); const v=p[f]; return '<td class="num" title="Pencad Detaylı Rapor: bu pozun altında adında «'+(f==="pkKasa"?"kasa":"kanat")+'» yazan ahşap elemanların metre toplamı">'+(v!=null?fN(v,2)+' m':'–')+'</td>'; } /* SOUM-261130-MKB22-KASAKANAT */
  if(k[0]==="uyg") return '<td class="l mini" id="u'+i+'">'+uygun(p)+'</td>';
  if(k[2]){ const d=["ug","uw","sg"].includes(k[0])?2:0; const val=v==null?"":(typeof v==="number"?frN(v,d):v);
    return '<td'+(k[0]==="rw"&&p.rwAlt?' title="Sertifika yok: o seride cam Rw+Ctr\'si daha düşük sertifika camının değeri (alt sınır, ≥)"':'')+'><input data-k="'+k[0]+'" value="'+esc(val)+'" class="'+(/facade|kod|bina|b3/.test(k[0])?'w':'n')+(k[0]==="rw"&&p.rwAlt?' alt':'')+'"></td>'; }
  return '<td>'+esc(v==null?"–":v)+'</td>';
}
function uygun(p){ const d=p.dp; if(!d) return S.dpgf?'<span class="kirmizi">eşleşme yok</span>':'';
  const r=[]; const kt=(ad,b,ist,ok)=>r.push('<span class="'+(ok?'yesil':'kirmizi')+'">'+ad+' '+b+(ist!=null?' / '+ist:'')+'</span>');
  if(d.rw!=null&&p.rw!=null) kt("dB",p.rw,d.rw,p.rw>=d.rw);
  { const uv=uwDeger(p); if(d.uw!=null&&uv!=null) kt("Uw",frN(uv,2),frN(d.uw,2),uv<=d.uw+1e-9); }
  if(d.tl!=null&&p.tl!=null) kt("Tl",p.tl,Math.round(d.tl*(d.tl<=1?100:1)),p.tl>=d.tl*(d.tl<=1?100:1));
  if(d.fs!=null&&p.sg!=null) kt("Sg",frN(p.sg,2),frN(d.fs,2),p.sg>=d.fs-1e-9);
  return r.join("<br>")+'<div class="mini">'+esc(d.rep)+(d.pose?' · '+esc(d.pose.split("\n")[0]):'')+'</div>'; }
function agacEn(a){ const t=nrmTxt(a); const tur=/cam/.test(t)?"Pine":/mese/.test(t)?"Oak":/okaliptus/.test(t)?"Eucalyptus":/lareks/.test(t)?"Larch":/meranti/.test(t)?"Meranti":/iroko/.test(t)?"Iroko":/sapelli/.test(t)?"Sapele":/accoya/.test(t)?"Accoya":String(a||"").split(/\s/)[0];
  const k=/dkd/.test(t)?"DKD":/kkk/.test(t)?"KKK":""; return (tur+" "+k).trim(); }
/* SOUM-NOT-EN3 (02.11.2026, Melih): İngilizce notun 1. satırı — [Arched] Aile · Ağaç (Pin/Oak/Eucalyptus + KKK/DKD) · yön (CASEMENT outward opening; SIMPLIST, FLAT inward opening; KLASIK yok) ·
   tip (Açılım ya da Açıklama: Vasistaslı Giyotin → Sash Window Bottom sash inward tilt; Giyotin → Sash Window; Fr./Fransız/Çift Kanat → French Window; Çift Açılım → Tilt and turn window; Tek Açılım → Side Hung window)
   + ", bottom sash fixed" (Alt Sabit) + ", upper sash fixed" (Üst Sabit); eşik ayrı satır; pozun ekstra malzemeleri en altta, stok adının İngilizcesiyle. */
function agacEn3(a){ const t=nrmTxt(a); const tur=/cam/.test(t)?"Pine":/mese/.test(t)?"Oak":/okaliptus/.test(t)?"Eucalyptus":/lareks/.test(t)?"Larch":/meranti/.test(t)?"Meranti":/iroko/.test(t)?"Iroko":/sapelli/.test(t)?"Sapele":/accoya/.test(t)?"Accoya":String(a||"").split(/\s/)[0];
  const k=/dkd/.test(t)?"DKD":/kkk/.test(t)?"KKK":""; return (tur+" "+k).trim(); }
function stokEn(ad){ { const c=ekCeviri(ad,true); if(c) return c; } /* SOUM-261118-EKAD */ if(/kap[ıi]\s*kapat[ıi]c[ıi]/i.test(ad||"")&&/gizli/i.test(ad||"")) return "Concealed door closer"; /* SOUM-OPSIYON-SEC: Kapı Kapatıcı (Gizli) ITS 96 3-6 */
  let s=" "+String(ad||"")+" "; s=s.replace(/Kap[ıi]\s*Kapat[ıi]c[ıi]/gi,"Door closer").replace(/PMR\s*KOL/gi,"PRM handle").replace(/\bZ\s*Kol\b/gi,"Z handle"); /* SOUM-POZ-OKU */ [[/Paslanmaz Çelik/gi,"stainless steel"],[/Alt Boy Eker/gi,"Bottom sill extension"],[/Eker/gi,"sill extension"],[/Pencere Kolu/gi,"window handle"],[/Kapı Kolu/gi,"door handle"],[/Kolu\b/gi,"handle"],
  [/Kanat Kısıtlayıcı/gi,"Sash restrictor"],[/Kısıtlayıcı/gi,"restrictor"],[/Menfez/gi,"trickle vent"],[/Eşik/gi,"threshold"],[/Kilit/gi,"lock"],[/Silindir/gi,"cylinder"],[/Menteşe/gi,"hinge"],[/Söve/gi,"Window jamb"],[/Kapama/gi,"Window jamb"],[/Pervaz/gi,"Timber trim"],[/Denizlik/gi,"sill"],
  [/Kapı/gi,"door"],[/Pencere/gi,"window"],[/Kanat/gi,"sash"],[/Kasa/gi,"frame"],[/Ahşap/gi,"timber"],[/Alüminyum/gi,"aluminium"],[/Beyaz/gi,"white"],[/Siyah/gi,"black"],[/Gri/gi,"grey"],[/Alt/g,"bottom"],[/Üst/g,"top"]].forEach(([r,v])=>{ s=s.replace(r,v); });
  s=s.replace(/\s+/g," ").trim(); return s.charAt(0).toUpperCase()+s.slice(1); }
function notEn(p){ const f=p.nf||{}, o=p.ozl, t=(p.acPdf||"")+" "+(p.acikPdf||""), n=nrmTxt(t);
  const yon=f.aile==="CASEMENT"?"outward opening":/^(SIMPLIST|FLAT)$/.test(f.aile)?"inward opening":"";
  const bk=/balkon kapisi/.test(n); /* SOUM-NOT-EN3: Balkon Kapısı → balcony door */
  const vg=/vasistasli giyotin/.test(n), gy=/giyotin/.test(n), sbt=nrmTxt(p.acPdf)==="yok"||/sabit pencere/.test(n), sga=/sabit kanat/.test(n)&&/vasistas ust/.test(n), hb=/\bhbsb\b/.test(nrmTxt(p.acPdf)); /* SOUM-EN-HBSB (09.11.2026, Melike Başaran): Açılım'da HBSB → Hebeschiebe Window; yön satırı (inward/outward opening) yok */ /* SOUM-EN-SABIT (06.11.2026, Melike Başaran): Açılım "Yok" ya da Açıklama "Sabit Pencere" → Fixed window; "Sabit Kanat, Vasistas Üst" (giyotin görünümlü kasa) → Sash appearance window; ikisinde yön satırı yok */ /* SOUM-EN-YON (05.11.2026, Melike Başaran): yön ayrı satırda, büyük harfle, noktasız; giyotinde yön yok; "Bottom sash inward tilt", "Bottom/Upper sash fixed" ayrı satır; 1. satır noktasız */
  let tip0=hb?"Hebeschiebe Window":sga?"Sash appearance window":sbt?"Fixed window":vg?"Sash Window":gy?"Sash Window":(/\bFr\./.test(t)||/fransiz|cift kanat/.test(n))?"French opening window":/cift acilim/.test(n)?"Tilt and turn window":/tek acilim/.test(n)?"Side Hung window":"";
  const G=p.gs&&p.gs.en&&!hb?p.gs:null; if(G) tip0=G.en==="Tilt window"?"Top hung window":G.en; /* SOUM-261207-MKB51-NOTES (Notes kuralı 1003): vasistas → Top hung */ if(G&&tip0&&(G.solS||G.sagS)) tip0=(G.solS&&G.sagS?"Both sides fixed ":G.solS?"Left side fixed ":"Right side fixed ")+tip0.charAt(0).toLowerCase()+tip0.slice(1);
  const usAd=!!(G&&tip0&&!/^(sabit|giyotin|giyotinGor)$/.test(G.tip)&&(G.ust||G.alt)); /* SOUM-261120-USTALT (20.11.2026, Melike Başaran): kanatların üstünde sabit → standart "Upper fixed …", altında sabit → "Bottom fixed …" (tüm açılım tiplerinde; sabit/giyotin hariç) */ if(usAd) tip0=(G.ust&&G.alt?"Upper and bottom fixed ":G.ust?"Upper fixed ":"Bottom fixed ")+tip0.charAt(0).toLowerCase()+tip0.slice(1); /* SOUM-261120-TIPAD (20.11.2026, Melike Başaran): üstte/altta sabit + Fransız / çevirmeli-düşer → "Upper fixed french window", "Upper fixed right side fixed tilt and turn window", "Bottom fixed tilt and turn window" … */ /* SOUM-YAN-SABIT */ /* SOUM-261113-GORSEL (13.11.2026, Melike Başaran): tip (SIMPLIST Pine KKK … Inward opening arası) poz görselinden; görsel tanınmazsa Pencad metni */
  const kp=!bk&&/kapi/.test(nrmTxt(p.acPdf)); /* SOUM-EN-KAPI (05.11.2026, Melike Başaran): Açılım'da Kapı → window yerine door */
  const KL=kp&&p.gs&&Array.isArray(p.gs.kl)&&p.gs.kl.length>1&&p.gs.kl.every(k=>k.en)&&new Set(p.gs.kl.map(k=>k.en)).size>1?p.gs.kl:null, bz=KL&&KL.reduce((a,b)=>b.a>a.a?b:a), dk=KL?[...new Set(KL.filter(k=>k!==bz&&k.en!==bz.en).map(k=>k.en))]:[]; /* SOUM-261123-MKB5 (23.11.2026, Melike Başaran): Açılımda Kapı → yalnız en büyük alanlı kanat door; farklı tipteki diğer kanatlar window olarak ayrı satır */
  const tip=bk?(tip0?tip0.replace(/window/i,"balcony door"):"balcony door"):KL?bz.en.replace(/window/i,"door"):kp?(tip0?tip0.replace(/window/i,m=>m[0]==="W"?"Door":"door"):"Door"):tip0;
  const s=[AILE(p.seri)||f.aile/* SOUM-261207-MKB52-NOTES (kural 828) */,AILEK(p.seri,true)/* SOUM-261125-MKB8 */,agacEn3(f.agac),(/kemerli/.test(n)||(p.gs&&p.gs.arched))?"Arched":"",tip].filter(Boolean).join(" "); /* SOUM-EN-DUZ (05.11.2026, Melike Başaran): Arched tipten önce ("KLASIK Oak DKD Arched Sash Window"); eşik "Aluminum door threshold"; menfez "Trickle vent" */
  const sat=[s].concat(dk); const gyok=G?/^(sabit|giyotin|giyotinGor)$/.test(G.tip):(gy||sbt||sga||hb);
  if(G?G.tip==="giyotinGor":vg) sat.push("Bottom sash inward tilt"); if(yon&&!gyok) sat.push(yon.charAt(0).toUpperCase()+yon.slice(1));
  if(G){ if(G.tip==="giyotinGor") sat.push("Upper sash fixed"); if(G.ust&&!usAd) sat.push("Fixed fanlight"); if(G.alt&&!usAd) sat.push("Bottom sash fixed"); }
  else { if(/alt sabit/.test(n)) sat.push("Bottom sash fixed"); if(/ust sabit/.test(n)) sat.push("Upper sash fixed"); } if(renkFarkli(p)) sat.push("Different internal and external colours finish"); /* SOUM-261207-MKB52-NOTES (kural 1001) */ if(o.esik) sat.push("Aluminum door threshold"); if(p.pf){ const PT={STD:"Aluminum door threshold"}[p.pfTip]; if(PT) sat.push(PT); } /* SOUM-261118-EKTIK (18.11.2026, Melike Başaran): Pencad'den okunan denizlik (PF SACC/ACC) ayrı satır yazılmaz; denizlik yalnız Denizlik (çoklu) seçiminden */ /* SOUM-PF-NOT (16.11.2026, Melike Başaran): PF tipi Standart → alu eşik, SACC → denizlik, ACC → alüminyum denizlik notu */ { const SV={ic:"Interior window jamb",dis:"Exterior window jamb"}, DN={alu:"Exterior Alu sill",ahs:"Exterior timber sill",ic:"Interior timber sill"}, PV={ic:"Interior timber trim",dis:"Exterior Timber trim"}; kSecL("sove").forEach(v=>SV[v]&&sat.push(SV[v])); if(!/door/i.test(tip)||p.pf) kSecL("den").forEach(v=>DN[v]&&sat.push(DN[v])); /* SOUM-KAPI-DENYOK (06.11.2026, Melike Başaran): notta door geçen pozda denizlik satırı yok */ kSecL("pervaz").forEach(v=>PV[v]&&sat.push(PV[v])); } /* SOUM-KAPSAM-COK: çoklu seçim */ /* SOUM-EN-KAPSAM2: söve/denizlik/pervaz notu formdaki seçimden, tüm pozlarda */
  if(o.menfez&&kapsam("myuva")) sat.push("Trickle vent"); else if(mKanal(p)) sat.push("Trickle vent slot + fitting"); /* SOUM-261207-MKB51-MENFEZ */
  const eks=[]; (S.ekstra||[]).filter(e=>e.mod==="birim"&&!firinMi(e)&&!denMi(e)&&!macoMi(e)&&ekTik(e,S.poz.indexOf(p))).forEach(e=>{ const x=ekKonAd(e,true)||stokEn(e.ad); if(!eks.includes(x)) eks.push(x); }); /* SOUM-261120-MKB2-EK */
  const LL=[...new Set(sat.concat(notEk(p,true,true),eks))]; return (LL.some(x=>/threshold/i.test(x))?LL.filter(x=>!DEN_EN.test(x)):LL).join("\n"); } /* SOUM-261125-MKB8: eşik varsa denizlik satırı yok */
/* SOUM-NOT2 (27.10.2026, Melih): notlara Satine cam (Vitrage Satiné / Satin glass), EI30/EI60 cam, pozun Pencad ekstra malzemeleri (dahil olanlar; Özet Extra Malzemeler
   poz bazlı olmadığından pozlara ekstraPozAdet kuralıyla dağıtılır: kol her ürün, kısıtlayıcı OF, eker alu denizlikli pencere) ve İngilizcede geçerli PAS 24 sertifikası (soum_pas24: seri × ürün tipi × açılım). */
/* SOUM-261118-EKAD (18.11.2026, Melike Başaran): Pencad ekstra malzemelerinin Notes adları (İngilizce / Fransızca) */
function ekCeviri(ad,en){ const n=nrmTxt(ad), r=(a,b)=>en?a:b;
  if(/menfez kanali acilacak/.test(n)) return r("Trickle vent slot + fitting","Mortaise entrée d'air + Pose"); /* SOUM-261209-MKB54-MENFEZ (09.12.2026, Melike Başaran, #485 Cap Satory): «Yalnızca menfez kanalı açılacaktır» da FR Mortaise entrée d'air + Pose / EN Trickle vent slot + fitting (Türkçe ad çıkmaz) */ /* SOUM-261208-MKB53-MENFEZEK (08.12.2026, Melike Başaran): Pencad ekstra malzemesi «Menfez kanalı açılacaktır» → FR Mortaise entrée d'air + Pose */
  if(!en&&/\bz kol\b|pmr kol/.test(n)) return "Poignée PMR"; /* SOUM-261120-EKAD (20.11.2026, Melike Başaran): Z KOL (PMR KOL) → Poignée PMR */
  if(/itfaiye acilim kilid/.test(n)) return r("Fire brigade square key","Carré pompier"); /* SOUM-261202-MKB40-EKAD (02.12.2026, Melike Başaran): İtfaiye açılım kilidi → Carré pompier (Villejuif MLE) */
  if(/panjur miknatisli kol tutamag|miknatisli kol tutamag/.test(n)) return r("Magnetic crank holder for roller shutter","Support Magnétique de Manivelle Pour VR"); /* SOUM-261202-MKB40-EKAD: Manuel Panjur Mıknatıslı Kol Tutamağı */
  if(/ahsap denizlik profil/.test(n)) return r("Timber sill","Pièce d'appui bois"); /* SOUM-261120-EKAD: Ahşap Denizlik Profili 30*120 mm */
  if(/hoppe/.test(n)&&/kilitli/.test(n)) return r("Key lock handle","Poignée à clé"); /* SOUM-261120-EKAD: Hoppe-Amsterdam Kilitli Pencere Kolu */
  if(/kanat kisitlayici/.test(n)) return r("Leaf Restrictor","Limiteur de vantail");
  if(/gizli mentese/.test(n)) return r("Concealed Hinge","Paumelle cachée"); /* SOUM-261207-MKB51-NOTES (07.12.2026, Melike Başaran; Notes kuralı 1117–1211): Paumelle invisible → Paumelle cachée */
  if(/pencere kilid/.test(n)) return r("Window restrictor","Entrebâilleur"); /* SOUM-261118-EKTIK (18.11.2026, Melike Başaran): pencere kilidi; kanat sayısı kadar */
  if(/\b(sove|kapama)\b/.test(n)) return r("Window jamb","Finition bois entre plafond et coffre de VR"); /* SOUM-261118-KAPAMA-FR (18.11.2026, Melike Başaran) */
  if(/parmak sikisma/.test(n)) return r("Finger Guard","Protège-doigts");
  if(/kapi kapatici/.test(n)&&/gizli/.test(n)) return r("Concealed Door Closer","Ferme-porte encastré");
  if(/kanat secici/.test(n)) return r("Sash Selector","Sélecteur de vantail");
  if(/kapi stoper/.test(n)) return r("Door Stopper","Butée de porte");
  if(/inox kol/.test(n)&&/pencere/.test(n)) return r("Stainless steel window handle","Poignée inox pour fenêtre"); /* SOUM-261123-MKB3 (23.11.2026, Melike Başaran) */
  if(/inox kol/.test(n)&&/kapi/.test(n)) return r("Stainless steel door handle","Poignée inox pour porte");
  if(/duman tahliye/.test(n)&&/kontrol panel/.test(n)) return r("Smoke ventilation control panel","Boîtier de contrôle désenfumage");
  if(/duman tahliye/.test(n)) return r("Motorised smoke ventilation","Désenfumage");
  if(/vasistas manuel|\bf200\b/.test(n)) return r("Manual fanlight opener","Ferme imposte Manuel F200"); /* SOUM-261208-OKA-ACIKLAMA (08.12.2026, Okan Altun; Melih onayı): FR Ferme imposte → Ferme imposte Manuel F200 */
  if(/\bz kol\b|pmr kol/.test(n)) return r("PRM handle","Poignée PMR");
  if(/\bhorn\b/.test(n)) return r("Horn","Corne");
  if(/kepenk tutucu/.test(n)) return r("Shutter stay","Arrêt de volet"); /* SOUM-261127-MKB13 (27.11.2026, Melike Başaran): Kepenk tutucu GR2 */
  if(/merkezi sistem panjur kumanda/.test(n)) return r("Centralised roller shutter control","Centralisation"); /* SOUM-261127-MKB13: Nice-Merkezi Sistem Panjur Kumandası (6 Alıcılı) */
  if(/ventlock/.test(n)) return r("Locking Ventlock","Ventlock verrouillable");
  if(/\bepdm\b/.test(n)) return r("EPDM Membrane","EPDM Membrane"); /* SOUM-261208-OKA-ACIKLAMA (08.12.2026, Okan Altun; Melih onayı): EPDM Membran → EPDM Membrane */
  if(/\ba2p\b/.test(n)) return "A2P*"; /* SOUM-261130-MKB25-A2P (30.11.2026, Melike Başaran): Pencad «PV A2P* Kapı Kilit Sistemi» → formlarda «A2P*» */
  return ""; }
function ekstraKisa(e,en){ const k=String(e.kod), n=nrmTxt(e.ad); { const c=ekKonAd(e,en,!en); if(c) return c; } /* SOUM-261120-MKB2-EK */ { const c=ekCeviri(e.ad,en); if(c) return c; }
  if(/^AR-EK/i.test(k)||/eker/.test(n)) return en?"Continuous sill angle":"Equerre filante";
  if(/^Fa183/i.test(k)||/kisitlayici|limitor/.test(n)) return en?"Window restrictor":"Compas limiteur";
  if(/hoppe/.test(n)) return en?"Hoppe Amsterdam handle":"Poignée Hoppe Amsterdam";
  if(/kapi stoper/.test(n)) return en?"Door Stopper":"Butée de porte"; /* SOUM-EK-AD (16.11.2026, Melike Başaran): ekstra malzemelerin Notes adları */
  if(/vasistas manuel|f200/.test(n)) return en?"Manual Fanlight Opener":"Ferme imposte Manuel F200"; /* SOUM-261208-OKA-ACIKLAMA */
  if(/kanat secici/.test(n)) return en?"Door Leaf Selector":"Sélecteur sur vantail";
  if(/kapi kapatici/.test(n)) return /gizli/.test(n)?(en?"Concealed Door Closer":"Ferme-porte encastré"):(en?"Door Closer":"Ferme-porte");
  return e.ad; }
function notEk(p,en,ekstraYok){ const r=[];
  if(!ekstraYok) (S.ekstra||[]).filter(e=>e.mod==="birim"&&!firinMi(e)&&!denMi(e)&&!macoMi(e)&&ekTik(e,S.poz.indexOf(p))).forEach(e=>{ const t=ekstraKisa(e,en); if(!r.includes(t)) r.push(t); });
  if(p.satine) r.push(en?"Satin glass":"Vitrage Satiné"); if(p.ei) r.push("EI"+p.ei);
  if(en&&($("f_pas")||{}).value==="1"){ const ps=pas24(p); if(ps) r.push(ps+" certified"); }
  if(BAS().ekfNot&&+p.ekF) r.push(ekfAd()); /* SOUM-EKFIYAT: notun en altına */ return r; } /* SOUM-PAS-TERMIN: PAS 24 notu yalnız İngilizcede "PAS 24 = Evet" ise */
function pas24(p){ if(!S.pas||!S.pas.length) return ""; const tip=p.pf?"Balkon Kapısı":"Pencere", t=nrmTxt((p.acPdf||"")+" "+(p.acikPdf||"")), cift=p.iki||p.kanat>1||/fransiz|cift kanat/.test(t);
  const ac=p.ob?"Tilt-Turn":/giyotin/.test(t)?"Giyotin":/vasistas|top hung|top swing/.test(t)&&/swing|pivot|donme/.test(t)?"Top Swing":/vasistas|top hung/.test(t)?"Top Hung":(/yan|side|tek acilim/.test(t)||(p.of&&!cift))?"Side Hung":p.of?"Çift Kanat"/* SERT-CIFT-KANAT 01.12.2026 */:""; /* SOUM-261120-MKB2-PAS (20.11.2026, Melike Başaran): tek kanatlı OF = Side Hung (78a/78t sertifikası); önceden OF hep "Fransız" sayılıp eşleşmiyordu */
  const s=String(p.seri||"").toLowerCase(); const r=S.pas.find(x=>s.startsWith(String(x.seri).toLowerCase())&&x.urun_tipi===tip&&(!x.acilim||x.acilim===ac)); return r?r.deger:""; }
const kapsam=k=>{ const e=document.getElementById("f_k_"+k); return !e||e.value!=="0"; };
const kSecL=k=>[...document.querySelectorAll("#f_k_"+k+" input:checked")].map(x=>x.value); /* SOUM-KAPSAM-COK (05.11.2026, Melike Başaran): denizlik/pervaz/söve çoklu seçim */
const kSet=(k,L)=>document.querySelectorAll("#f_k_"+k+" input").forEach(x=>x.checked=L.includes(x.value));
const protoSec=()=>[...document.querySelectorAll("#f_proto input:checked")].map(x=>+x.value); /* SOUM-PROTO-COK */
/* SOUM-261130-MKB19-PROTOSUT (30.11.2026, Melike Başaran): 4 · Pencad ekstra malzemelerinde seçilen her prototip ve her Örnek daire / Témoin için ayrı "birim fiyatına dahil" sütunu;
   ekstra malzeme yalnız işaretlendiği prototipin / Témoin'in fiyatına girer (eski kayıtlarda tek protoDahil işareti hepsi için geçerli sayılır). */
const ekPD=(e,tip,i)=>{ const v=e.protoD&&e.protoD[tip+i]; return v!=null?!!v:!!e.protoDahil; };
const ekPTsut=()=>protoSec().map(i=>["p",i,"Prototip "+((S.poz[i]||{}).no||"")+" · "+((S.poz[i]||{}).kod||"")]).concat(temSec().map(i=>["t",i,"Témoin "+((S.poz[i]||{}).no||"")+" · "+((S.poz[i]||{}).kod||"")]));
const temSec=()=>[...document.querySelectorAll("#f_temoin input:checked")].map(x=>+x.value); /* SOUM-261125-MKB3B: Örnek daire (Témoin), prototip mantığı × 2 */
const vitSec=()=>[...document.querySelectorAll("#f_vitro input:checked")].map(x=>+x.value); /* SOUM-ETUT */
const ekerMi=e=>/^AR-EK/i.test(String(e.kod))||/eker|membran/.test(nrmTxt(e.ad)); /* SOUM-ETUT */ /* SOUM-261210-MKB54 (10.12.2026, Melike Başaran): membran da eker kurallarıyla (metretül, ×adet) */
const firinMi=e=>/firin/.test(nrmTxt(e.ad)); const macoMi=e=>/maco/.test(nrmTxt(e.ad))&&/mentese/.test(nrmTxt(e.ad)); /* SOUM-261119-MACONOT (19.11.2026, Melike Başaran): Maco Ekstra Menteşe Açıklamalar'a yazılmaz (fiyata girer) */
const denMi=e=>/denizlik|bavette/.test(nrmTxt(e.ad))||/ALU-PRF|AHS-?\s*DEN/i.test(String(e.kod||"")); /* SOUM-261118-DUZ (18.11.2026, Melike Başaran): Pencad'deki denizlik ekstra malzemesi Açıklamalar'a yazılmaz; denizlik notu yalnız Denizlik (çoklu) seçiminden */
const kapamaMi=e=>/\b(sove|kapama)\b/.test(nrmTxt(e.ad))&&(!e.konum||e.konum==="kapama"); /* SOUM-261120-MKB2-EK: söve iç/dış seçilirse kapama kuralları uygulanmaz */
/* SOUM-261120-MKB2-EK (20.11.2026, Melike Başaran): 4 · ekstra malzemelerde pervaz → İç/Dış, denizlik → İç/Dış (adı İç denizlik / Dış denizlik), söve → İç/Dış/Kapama (Kapama: kapama kuralları) */
const ekTur=e=>{ const n=nrmTxt((e.adOrj||e.ad)+" "); return /pervaz|habillage|chambranle/.test(n)?"pervaz":/denizlik|bavette|tablette/.test(n)?"den":/\b(sove|kapama|tapee)\b/.test(n)?"sove":""; };
const denFrDis=e=>{ const m=nrmTxt((e.adOrj||e.ad)+" "+(e.kod||"")); return /\balu|aluminyum|aluminium/.test(m)?"Bavette alu":/ahsap|\bbois\b|\bwood/.test(m)?"Bavette bois":"Bavette extérieure"; }; /* SOUM-261126-BAVETTE (26.11.2026, Melike Başaran): ekstra malzemelerdeki alüminyum dış denizlik FR'de Bavette alu, ahşap dış denizlik Bavette bois */
const ekKonAd=(e,en,fr)=>{ const t=ekTur(e), k=e.konum; if(!t||!k) return ""; if(t==="den") return k==="ic"?(en?"Interior sill":fr?"Tablette intérieure":"İç denizlik"):k==="dis"?(en?"Exterior sill":fr?denFrDis(e):"Dış denizlik"):"";
  if(t==="pervaz") return k==="ic"?(en?"Interior architrave":fr?"Habillage intérieur":"İç pervaz"):k==="dis"?(en?"Exterior architrave":fr?"Habillage extérieur":"Dış pervaz"):"";
  if(t==="sove") return k==="ic"?(en?"Interior jamb lining":fr?"Tapée intérieure":"İç söve"):k==="dis"?(en?"Exterior jamb lining":fr?"Tapée extérieure":"Dış söve"):""; return ""; }; /* SOUM-261118-DUZ: ekstra söve → adı Kapama; birim fiyatta genişlik (m) × Pencad metre fiyatı */
const kapamaAd=e=>{ if(kapamaMi(e)&&/s[öo]ve/i.test(e.ad||"")&&!e.adOrj) e.adOrj=e.ad; if(e.adOrj&&e.konum&&e.konum!=="kapama"){ e.ad=e.adOrj; return; } if(kapamaMi(e)&&/s[öo]ve/i.test(e.ad||"")) e.ad=String(e.ad).replace(/SÖVE|SOVE/g,"KAPAMA").replace(/S[öo]ve/g,"Kapama").replace(/s[öo]ve/g,"kapama"); }; /* SOUM-261113-FIRIN (13.11.2026, Melike Başaran): "Fırın bedeli" ekstra malzemesi poz notlarına yazılmaz (fiyata girmeye devam eder) */
const refAd=p=>EN()&&!p.kodElle?p.kodPdf:p.kod; /* İngilizcede (PF-SACC)/(PF-ACC) eki yazılmaz */
const camMetin=p=>EN()&&!p.camElle?p.camEn:p.camFr;
/* SOUM-261113-DEN: Fransız notunda Bavette satırları denizlik seçimine göre — işareti kaldırılan tip yazılmaz; Pencad'de hiç bulunmayan tip işaretlenirse (ve İç denizlik) kapı olmayan tüm pozlara eklenir */
function frDen(p,L){ const sec=kSecL("den"), DN={alu:"Bavette Alu",ahs:"Bavette Bois"}, kapi=/kapi/.test(nrmTxt((p.acPdf||"")+" "+(p.acikPdf||"")));
  let o=L.filter(x=>!(x==="Bavette Alu"&&!sec.includes("alu"))&&!(x==="Bavette Bois"&&!sec.includes("ahs")));
  if(!kapi){ const ek=[]; [["alu","bAlu"],["ahs","bBois"]].forEach(([v,k])=>{ if(sec.includes(v)&&!S.poz.some(q=>q.ozl&&q.ozl[k])&&!o.includes(DN[v])) ek.push(DN[v]); }); if(sec.includes("ic")) ek.push("Tablette intérieure bois");
    const mi=o.indexOf("MORTAISE"); if(mi>=0) o.splice(mi,0,...ek); else o=o.concat(ek); }
  return o; }
/* SOUM-FR-PF (16.11.2026, Melike Başaran): Fransız notunda PF tipi — Standart → Seuil alu PMR (ilk satırda yoksa), SACC → Pièce d'appui bois, ACC → Bavette Alu */
function frPf(p,L){ if(!p.pf||(p.kanat!=null&&+p.kanat===0)||(p.gs&&p.gs.tip==="sabit")||(p.gs&&p.gs.alt)/* SOUM-261207-MKB52-NOTES (kural 780) */) return L; /* SOUM-261123-KANAT0 */ const PT={STD:"Seuil alu PMR",SACC:"Pièce d'appui bois",ACC:"Bavette Alu"}[p.pfTip]; if(!PT) return L; if(p.pfTip==="ACC"&&!kSecL("den").includes("alu")) return L; if(p.pfTip==="SACC") return L; /* SOUM-261120-DEN (20.11.2026, Melike Başaran, Melih onayı): Pencad'deki denizlik ayrıca Pièce d'appui bois yazılmaz; denizlik yalnız Denizlik (çoklu) seçiminden (frDen) */ /* SOUM-261118-EKTIK: Bavette yalnız Denizlik (çoklu) seçimine göre */ if(p.pfTip==="STD"&&/seuil PMR/i.test(L[0]||"")) return L; if(L.includes(PT)) return L; return [L[0],PT].concat(L.slice(1)); }
/* SOUM-261116-GORSEL (16.11.2026, Melike Başaran): poz görseli kuralları Fransızca notta da — 1. satırdaki "Fenêtre/PF n vantail(x) OB/OF" görselden: tek → OF, çift → OB, vasistas → Soufflet,
   Fransız → 2 vantaux, sabit → fixe, giyotin → guillotine, giyotin görünümlü → aspect guillotine (soufflet bas); kemer → cintrée; üst ışıklık → imposte fixe, alt sabit → allège fixe. Görsel tanınmazsa Pencad metni. */
function frGs(p,L){ const G=p.gs; if(!G||!G.tip||G.tip==="kapi"||!L||!L.length) return L; let s=L[0]; const m=/(Fenêtre|PF) (1 vantail|2 vantaux)( (OB|OF))?/.exec(s); if(!m) return L;
  const ad=(m[1]==="PF"&&G.alt?"Fenêtre":m[1])/* SOUM-261207-MKB52-NOTES (kural 780): PF'de alt sabit cam (allège) varsa Fenêtre */+(G.arched?" cintrée":""), v2=(G.kanat||1)>=2?"2 vantaux":"1 vantail", ac=m[4]||"";
  const yeni={tek:ad+" "+v2+" OF",cift:ad+" "+v2+" OB",vasistas:ad+" "+v2+" Soufflet",fransiz:ad+" 2 vantaux"+(ac?" "+ac:""),sabit:ad+" fixe",giyotin:ad+" guillotine"+((G.kanat||1)>=2?" 2 vantaux":""),giyotinGor:ad+" aspect guillotine, soufflet bas"}[G.tip];
  const acilir=/^(tek|cift|vasistas|fransiz|giyotin|giyotinGor)$/.test(G.tip)||!!(p.nf&&(p.nf.ob||p.nf.of)); /* SOUM-261207-MKB52-NOTES (kural 784): açılır kanatlı (OB/OF) pozda Châssis fixe yazılmaz; yalnız tamamen sabitte */
  if(G.tip==="sabit"&&acilir) return L; const fix0=!acilir&&(G.tip==="sabit"||(p.kanat!=null&&+p.kanat===0)), sN=+(G.sabitN||1); /* SOUM-261123-KANAT0 (23.11.2026, Melike Başaran): kanat 0 → PF/Fenêtre yazılmaz; görselde tek sabit → Châssis fixe, birden fazla → Châssis fixes */
  if(fix0){ s=s.replace(m[0],(sN>1?"Châssis fixes":"Châssis fixe")+(G.arched?(sN>1?" cintrés":" cintré"):"")); return [s].concat(L.slice(1)); }
  if(!yeni) return L; s=s.replace(m[0],yeni);
  const ekle=t=>{ if(s.includes(t)) return; s=/ avec /.test(s)?s.replace(" avec "," avec "+t+" et "):s.replace(/\.?$/," avec "+t+"."); };
  if(G.ust) ekle("imposte fixe"); if(G.alt) ekle("allège fixe"); if(G.solS&&G.sagS) ekle("fixes latéraux"); else if(G.solS||G.sagS) ekle("latéral fixe"); /* SOUM-YAN-SABIT */ /* SOUM-261207-MKB51-NOTES (Notes kuralı 1237, 1416): tek yanda sabit → «latéral fixe» (sağ/sol yazılmaz) */ return [s].concat(L.slice(1)); }
/* SOUM-261207-MKB51-MENFEZ (07.12.2026, Melike Başaran): Pencad poz detayında menfez (MNF-) ve «yalnızca menfez kanalı açılacaktır» yok, yalnız «menfez kanalı açılacaktır» varsa FR «Mortaise entrée d'air + Pose», EN «Trickle vent slot + fitting»; menfez varsa önceki kural */
/* SOUM-261207-MKB52-NOTES (Notes kuralı 796, 07.12.2026): kapı pozlarına PF / Fenêtre yazılmaz → Porte (balkon kapısı hariç) */
const kapiMi=p=>{ const a=nrmTxt(p.acPdf||""), tt=nrmTxt((p.acPdf||"")+" "+(p.acikPdf||"")); return !/balkon kapisi/.test(tt)&&(/kapi/.test(a)||!!(p.gs&&p.gs.tip==="kapi")); };
function frPorte(p,L){ if(!L||!L.length||!kapiMi(p)) return L; const s=String(L[0]).replace(/\. (PF|Fenêtre)( cintrée)?(?=[\s.,]|$)/,(x,a,c)=>". Porte"+(c||"")); return s===L[0]?L:[s].concat(L.slice(1)); }
/* SOUM-261207-MKB52-NOTES (Notes kuralı 1001): iç ve dış renk farklıysa İngilizce notta «Different internal and external colours finish» — Proje Notu RAL kodu + Pencad renk alanları */
const renkFarkli=p=>{ const pr=(document.getElementById("pn_ral")||{}).value||""; const t=String(pr+" | "+((p.nf&&p.nf.renk)||"")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9\/,;|]+/g," ");
  const ral=[...new Set((t.match(/ral\s*\d{4}/g)||[]).map(x=>x.replace(/\s/g,"")))]; if(ral.length>=2) return true;
  if(/bicolou?re?|cift renk|iki renk|farkli renk|different (internal|colour)/.test(t)) return true;
  const IC="ic|int|interieur|internal|inside", DI="dis|ext|exterieur|external|outside", rx=(k,o)=>new RegExp("(?:^|[^a-z])(?:"+k+")\\s+(?!(?:"+o+")(?:\\s|$))([a-z0-9 ]+?)\\s*(?=[\\/,;|]|$|(?:^|\\s)(?:"+o+")(?:\\s|$))"), ic=rx(IC,DI).exec(t), di=rx(DI,IC).exec(t);
  return !!(ic&&di&&ic[1].trim()&&di[1].trim()&&ic[1].trim()!==di[1].trim()); };
const mKanal=p=>{ if(!p||(p.ozl&&p.ozl.menfez)) return false; const n=nrmTxt(p.metin||""); return /menfez kanali acilacak/.test(n)&&!/yalnizca menfez kanali/.test(n); };
function notMetin(p){ if(p.notElle!=null) return p.notElle; if(DIL()==="en"&&p.nf) return notEn(p); const mt=$("f_mont").value==="1"?"Mortaise entrée d'air + Pose":"Mortaise entrée d'air"; const LF=frPorte(p,frPf(p,frDen(p,frGs(p,p.notSat)))).map(x=>x==="MORTAISE"?mt:x).concat(mKanal(p)?["Mortaise entrée d'air + Pose"]:[]).concat(notEk(p,false)); /* SOUM-261207-MKB51-MENFEZ */ return (LF.some(x=>/seuil/i.test(x))?LF.filter(x=>!DEN_FR.test(x)):LF).join("\n"); } /* SOUM-261125-MKB8 */
const FACADE_EN={"Tunnel au nu intérieur":"In reveal, flush inside","App. Int.":"Internal face fix","App. Ext.":"External face fix","Feuillure":"Rebate"};
/* SOUM-261209-MKB54-UK (09.12.2026, Melike Başaran): İngilizce teklifte (Excel, PDF, Price Offer) müşteri yetkilisinin başındaki «M.» yazılmaz; önce şirket, sonra yetkili */
const musSira=()=>{ const i=String($("f_ilgili").value||"").trim(), f=String($("f_firma").value||"").trim(); return EN()?[f,i.replace(/^(?:M|Mr|Mme|Mrs|Ms)\.?\s+/,"")]:[i,f]; };
const facadeAd=p=>DIL()==="en"?(FACADE_EN[p.facade]||p.facade):p.facade;

/* ---------------- hesap ---------------- */
const ppct=s=>{ const m=String(s||"").replace(",",".").match(/-?\d+(\.\d+)?/); return m?parseFloat(m[0])/100:0; };
function par(k,def){ const r=S.par[k]; if(!r) return def; return ppct($("f_bolge").value==="fr"?r.fransa_deger:r.diger_deger); }
function pick(arr,x){ for(const [lim,v] of arr){ if(x<=lim) return v; } return arr[arr.length-1][1]; }
let H={};
function hesapla(){
  if(!S.poz.length) return; (S.ekstra||[]).forEach(kapamaAd); /* SOUM-261118-DUZ */ sinifZorla(); dilBolgeZorla(); /* SOUM-FIYAT-ONAY */ /* SOUM-DILBOLGE-ZORLA */ (S.ekstra||[]).forEach(e=>{ e.carpan=2.5; }); /* SOUM-EK-CARPAN-25: kayıtlı formlarda da 2,5 */
  const fr=$("f_bolge").value==="fr";
  const brutPoz=S.poz.reduce((a,p)=>a+(p.brut||0)*(p.F||0),0), brut=brutPoz+S.ekstraTop;
  const sinif=$("f_sinif").value, musk=sinif==="1"?par("s1_iskonto",0.14):sinif==="2"?par("s2_iskonto",0.05):0;
  const brk=[[50000,par("buyukluk_50k",0.45)],[250000,par("buyukluk_50_250k",0.15)],[500000,par("buyukluk_250_500k",0.10)],[1000000,par("buyukluk_500k",0.05)],[Infinity,par("buyukluk_1m",0)]];
  const sur=pick(brk,brut); let kat=(1-par("baz_iskonto",0.51))*(1-musk)*(1+sur); if($("f_reno").value==="1") kat*=(1+par("renovasyon",0.10));
  const katR=Math.round(kat*100)/100;
  $("f_kat_h").textContent="Hesaplanan: "+fN(kat,4)+" → "+fN(katR,2)+" (baz −%"+fN(par("baz_iskonto",0.51)*100,0)+", müşteri −%"+fN(musk*100,0)+", büyüklük +%"+fN(sur*100,0)+" · brüt "+fE(brut)+")";
  if(!$("f_kat").dataset.elle) $("f_kat").value=frN(katR,2);
  const X2o=+String($("f_kat").value).replace(",",".")||katR; S.iskHes=katR; /* SOUM-ISK-ONAY */
  /* SOUM-261207-ONAY-REMISE (07.12.2026, Melih): yönetim onaylı iskonto hesaplanandan düşükse birim fiyatlar hesaplanan çarpanla, aradaki fark Remise/Discount satırında; toplam onaylı tutar */
  const onR=!S.iskOnayIc&&$("f_kat").dataset.elle==="onay"&&!iskOnayBozuk(brut)&&X2o<katR-0.00005; let OI=null;
  if(onR){ const sS=S.iskSessiz; S.iskOnayIc=1; S.iskSessiz=1; try{ hesapla(); OI={genel:H.genel,insOto:S.insOto}; } finally{ S.iskOnayIc=0; S.iskSessiz=sS; } }
  const X2=OI?katR:X2o;
  uretimYaz(); kurYaz();
  const K=GBP()?kur():1; /* SOUM-PARA-ULKE */
  let HT=0, m2=0, adet=0, vitMl=0;
  S.poz.forEach((p,i)=>{ p.ekB=0; p.ekFm=[]; }); (S.ekstra||[]).filter(e=>e.mod==="birim").forEach(e=>{ const n=ekAdet(e); if(n>0) (e.tik||[]).forEach(i=>{ const pp=S.poz[i]; if(!pp) return; const c=+e.carpan||1, cx=c!==1?" × "+frN(c,2):"", ad=String(e.ad||"").slice(0,28);
    if(ekerMi(e)||kapamaMi(e)){ const bf=e.fiyat!=null?e.fiyat:(e.miktar?(e.tutar||0)/e.miktar:0), lm=(ekTur(e)==="sove"&&e.soveMod==="wh"?pp.L+2*pp.H:pp.L)/1000*(ekerMi(e)?ekAg(e,i):1), v=lm*bf*c; pp.ekB+=v; pp.ekFm.push(ad+": "+frN(lm,2)+" m × "+frN(bf,2)+cx+" = "+frN(v,2)); }
    else { const ag=ekAg(e,i), bu=eTut(e)/n, v=bu*c*ag; pp.ekB+=v; pp.ekFm.push(ad+": "+ag+" × "+frN(bu,2)+cx+" = "+frN(v,2)); } }); }); /* SOUM-261118-EKTIK: poz başına formül */ /* SOUM-261113-ADET */ /* SOUM-ETUT: Eker birim fiyatta genişlik/1000 × Pencad birim fiyatı */ /* SOUM-EKSTRA-MOD: Birim fiyat → Pencad tutarı tikli pozların adedine bölünüp brüt poz fiyatına eklenir */
  { const pk=BAS().profEk, e=pk?(S.ekstra||[]).find(x=>String(x.kod)===String(pk)):null; if(e){ const bf=e.fiyat!=null?e.fiyat:(e.miktar?(e.tutar||0)/e.miktar:0), c=+e.carpan||1; S.poz.forEach(pp=>{ const m=+pp.profM||0; if(!m) return; const v=m*bf*c; pp.ekB+=v; pp.ekFm.push("Toplam profil · "+String(e.ad||"").slice(0,24)+": "+frN(m,2)+" m × "+frN(bf,2)+(c!==1?" × "+frN(c,2):"")+" = "+frN(v,2)); }); } } /* SOUM-261123-PROF: seçilen ekstra malzeme × toplam profil metresi birim fiyata */
  S.poz.forEach((p,i)=>{ const bE=(p.brut||0)+(p.ekB||0); p.brutE=bE; const be=$("b"+i); if(be) be.innerHTML=p.ekB?'+ ekstra '+fN(p.ekB,2)+' = '+fN(bE,2):''; const Q=bE*X2*K+(+p.ekF||0), R=(p.F||0)*n2(Q); p.Q=Q; p.R=R; if(!p.ops) HT+=R; /* SOUM-261211-MKB56-OPS: opsiyon poz toplama girmez */ m2+=p.L*p.H/1e6*(p.F||0); adet+=(p.F||0); if(vitSec().includes(i)) vitMl+=2*p.L/1000*(p.F||0);
    const q=$("q"+i), r=$("r"+i); if(q) q.textContent=fP(Q); { const qf=$("qf"+i); if(qf) qf.innerHTML=p.ekFm&&p.ekFm.length?p.ekFm.map(esc).join("<br>")+"<br>("+frN(p.brut||0,2)+" + "+frN(p.ekB,2)+") × "+frN(X2,2)+(K!==1?" × "+frN(K,2):"")+(+p.ekF?" + "+frN(+p.ekF,2):"")+" = "+frN(Q,2):""; } /* SOUM-261118-EKTIK */ if(r) r.textContent=fP(R);
    const ta=document.querySelector('tr[data-i="'+i+'"] textarea[data-k="notlar"]'); if(ta&&p.notElle==null) ta.value=notMetin(p); });
  { const tb=$("tBrut"), tn=$("tNet"); if(tb) tb.innerHTML=fE(S.poz.reduce((a,p)=>a+(+p.F||0)*(p.brutE||0),0))+'<div class="mini">brüt</div>'; if(tn) tn.innerHTML=fP(HT)+'<div class="mini">net</div>'; } /* SOUM-261126-MKB9-TOP (26.11.2026, Melike Başaran): Pozlar toplam satırında toplam brüt ve net, para birimiyle */
  /* montaj (Ürün Fiyatlandırma ile aynı kural) */
  const mont=fr?[[50,160],[150,125],[300,105],[500,95],[Infinity,90]]:[[50,190],[150,180],[300,170],[500,160],[Infinity,150]];
  const birim=(S.rev&&S.rev.birim)||pick(mont,adet) /* SOUM-REVIZE-ARSIV */, dep=+$("f_dep").value||75, uzak=fr&&!((dep>=75&&dep<=78)||(dep>=91&&dep<=95));
  let pose=m2*birim*K; const mf=[]; if($("f_disi").value==="1"){ pose*=(1+par("duvar_disi",0.40)); mf.push("duvar dışı +%"+fN(par("duvar_disi",0.4)*100,0)); }
  if(uzak){ pose*=(1+par("uzak_montaj",0.65)); mf.push("uzak bölge +%"+fN(par("uzak_montaj",0.65)*100,0)); }
  pose=Math.ceil(pose-1e-9); /* SOUM-EKSTRA-MOD: montaj tutarı tam sayıya yukarı yuvarlanır */
  const montDahil=$("f_mont").value==="1";
  { const du=$("f_disi_uy"); if(du) du.style.display=$("f_disi").value==="1"?"":"none"; } /* SOUM-ETUT */
  /* SOUM-TRANSPORT-ADET (12.11.2026, Melike Başaran): kamyon varsayılanı Pencad raporundaki Doğrama Adeti / 50 (yoksa poz adetleri toplamı) */ const trAdet=S.adetTop||adet; if(!$("f_kamyon").dataset.elle) $("f_kamyon").value=Math.ceil(trAdet/50); const kamyon=Math.max(1,+$("f_kamyon").value||Math.ceil(trAdet/50));
  const transport=kamyon*2*1000*K, petit=$("f_petit").value==="1";
  /* ekstralar */
  /* SOUM-OPSIYON-SEC (04.11.2026, Melih): Pencad ekstra malzemesi "Dahil" → yalnız ilgili pozların notunda, toplamda/opsiyonda satır yok; "Dahil" değil → notta yok, toplamın altında ayrı opsiyon satırı */
  /* SOUM-EKSTRA-MOD (12.11.2026, Melike Başaran): her ekstra için Birim fiyat (pozun notu + brüt poz fiyatı) · Ekstra malzeme (Delivered to site üstünde satır, toplama girer) · Opsiyon (Total Delivered to Site altında) */
  const ekT=e=>({e,ad:ekstraAd(e),tutar:eTut(e)*X2*(+e.carpan||1)*K}); /* SOUM-261113-ADET */
  const ekL=S.ekstra.filter(e=>e.mod==="ekstra").map(e=>{ const x=ekT(e); x.ad=x.ad /* SOUM-261119-OPTYOK (19.11.2026, Melike Başaran): Ekstra malzeme satırında "Option" öneki yok */; return x; }), ekO=S.ekstra.filter(e=>e.mod==="opsiyon").map(ekT);
  const vitTut=vitMl*35*K, vitDahil=vitTut>0; /* SOUM-ETUT: Vitrophanie Total Delivered to Site altında opsiyon */
  /* prototip */
  const hazL=(sec,carp,tip)=>sec.map(i=>{ const p=S.poz[i]; const pm2=p.L*p.H/1e6; const pay=m2?pm2/m2:0; /* SOUM-PROTO-COK (05.11.2026, Melike Başaran): birden fazla prototip, toplamı hesaba */
    const birimEk=S.ekstra.filter(e=>ekPD(e,tip,i)).reduce((a,e)=>{ const adetPoz=ekerMi(e)?(ekstraPozAdet(e,p)||p.L/1000)*ekAg(e,i):ekstraPozAdet(e,p)||(ekCarpanMi(e)?ekAg(e,i):(mtMi(e)||ekerMi(e)||kapamaMi(e))?p.L/1000:1); return a+(adetPoz?eBF(e)*X2*(+e.carpan||1)*K*adetPoz:0); },0); /* SOUM-261120-MKB2-PROTO (20.11.2026, Melike Başaran): prototip seçilince her ekstra malzeme için "birim fiyata dahil" sorusu; Evet → ürün başına adet × Pencad birim fiyatı prototip fiyatına */
    const tp=pay*((montDahil?pose:0)+transport);
    return {p,tutar:(n2(p.Q)+tp+birimEk)*carp,pay,tp,birimEk}; }); /* SOUM-ETUT: prototip × 1,5 */
  const protoL=hazL(protoSec(),1.5,"p"), temL=hazL(temSec(),2,"t"); /* SOUM-261130-MKB19-PROTOSUT */ /* SOUM-261125-MKB3B: Témoin × 2 */
  const proto=protoL.length?{L:protoL,tutar:protoL.reduce((a,x)=>a+x.tutar,0)}:null;
  const temoin=temL.length?{L:temL,tutar:temL.reduce((a,x)=>a+x.tutar,0)}:null;
  /* SOUM-PRORATA (27.10.2026, Melih): Insertion süresi (saat) varsayılanı = (Livré sur chantier (insertion hariç, €) × 0,3 × 0,1) / 35,5, 0,1 saate yuvarlanır, elle değiştirilebilir;
     Insertion tutarı = süre × 35,5 €/saat (İngilizcede × kur), toplamın içinde; Prorata = oran × Livré sur chantier, ayrı satır */
  const taban=HT+(montDahil?pose:0)+(petit?transport:0)+(proto?proto.tutar:0)+(temoin?temoin.tutar:0)+ekL.reduce((a,x)=>a+x.tutar,0);
  const se=$("f_ins_sure"); S.insOto=OI?OI.insOto:Math.round(taban/K*0.3*0.1/35.5*10)/10; /* SOUM-261207-ONAY-REMISE */ /* SOUM-FIYAT-ONAY */ if(!se.dataset.elle) se.value=frN(S.insOto,1);
  const insS=+String(se.value||"").replace(",",".")||0, ins=n2(insS*35.5*K), insAd=tt("Heures d'insertion ("+frN(insS,1).replace(/,0$/,"")+" h)","Insertion hours ("+dN(insS,1).replace(/\.0$/,"")+" h)");
  $("f_ins_tut").value=ins?fP(ins):"";
  let toplam=taban; /* SOUM-INDIRIM (12.11.2026, Melike Başaran): Insertion toplamda değil, opsiyon (f_op_ins Yok → hiç yok); Prorata altında Remise/Discount = Livré sur chantier'ın
     <10.000 son 1, <100.000 son 2, diğer son 3 hanesi; Total Delivered to Site = Livré + Prorata − Remise */
  const prO=+String($("f_pror").value||"").replace(",",".")||0, pror=prO>0?{oran:prO,tutar:toplam*prO/100}:null;
  /* SOUM-ETUT (12.11.2026, Melike Başaran): Insertion hours Prorata altında toplama girer (f_op_ins Yok → yok); Remise yuvarlaması Total Delivered to Site (Livré + Prorata + Insertion) üzerinden;
     Prorata ve Insertion 0 ise Remise Delivered to site'ın üstünde, Total Delivered to Site satırı yok */
  const opIns=$("f_op_ins").value==="1"&&ins>0, ara=toplam+(pror?pror.tutar:0)+(opIns?ins:0), tdYok=!pror&&!opIns;
  const adm=ara<10000?10:ara<100000?100:1000, indOto=Math.max(0,n2(ara-Math.floor((ara+1e-9)/adm)*adm)), ind=OI?Math.max(0,n2(ara-OI.genel)):S.indElle!=null?n2(S.indElle):indOto, genel=OI?OI.genel:ara-ind; /* SOUM-261207-ONAY-REMISE */ /* SOUM-REMISE-ELLE (16.11.2026, Melike Başaran): Remise aynı kuralla gelir, elle düzeltilebilir */
  /* opsiyonlar */
  const obAdet=S.poz.filter(p=>p.ob).reduce((a,p)=>a+(p.F||0),0);
  const mv=S.of&&S.pdfTop!=null&&S.of.top!=null?((S.pdfTop-S.ekstraTop)-(S.of.top-S.of.ekstra))*X2*2*K:null;
  const brutPozE=S.poz.reduce((a,p)=>a+(p.brutE||0)*(p.F||0),0);
  const agacOp=S.agacOp&&S.agacOp.top!=null&&S.pdfTop!=null?{tutar:(S.agacOp.top-S.pdfTop)*X2*K,agac:S.agacOp.agac}:null; /* SOUM-261211-MKB56-AGAC (11.12.2026, Melike Başaran): ağaç farkı opsiyonu = (seçenek raporu TOPLAM − ana rapor TOPLAM) × iskonto */
  H={agacOp,indOto,opIns,ara,tdYok,brutPozE,ekO,K,X2,ins,insAd,insS,ind,adm,genel,pror,HT,m2,adet,vitMl,vitTut,vitDahil,pose,birim,mf,montDahil,kamyon,transport,petit,ekL,proto,temoin,toplam,obAdet,mv,brut,brutPoz,uzak,dep};
  if(OI){ H.X2=X2o; H.onayRemise=1; } /* SOUM-261207-ONAY-REMISE: arşiv/talep/Excel onaylı çarpanı görür */
  if(!S.iskSessiz){ ozetCiz(); iskUI(); } /* SOUM-ISK-ONAY: maktu indirim → iskonto hesabında sessiz */
}
const prorAd=h=>tt("Prorata ("+frN(h.pror.oran,2).replace(/,00$/,"")+" %)","Prorata ("+dN(h.pror.oran,2).replace(/\.00$/,"")+"%)");
function revGoster(){ const w=$("w_pn_rev"); if(w) w.style.display=$("f_revize").value==="1"?"":"none"; const r=$("w_revnot"); if(r) r.style.display=$("f_revize").value==="1"?"":"none"; }
function ekstraAd(e){ const k=String(e.kod), n=nrmTxt(e.ad), en=DIL()==="en";
  if(/^AR-EK/i.test(k)||/eker/.test(n)){ const ml=/alt boy/.test(n)?(eMik(e)||e.miktar||0):S.poz.filter(p=>p.ozl.bAlu&&!p.pf).reduce((a,p)=>a+p.L/1000*(p.F||0),0); /* SOUM-261120-ALTBOY (20.11.2026, Melike Başaran): Alt boy eker → Pencad ekstra malzemelerindeki toplam metretül */ return en?"Extra: continuous sill angle ("+dN(ml||e.miktar,2)+" lm)":"PV Equerre filante ("+frN(ml||e.miktar,2)+" ml)"; }
  const mk=eMik(e); /* SOUM-261113-ADET */
  if(/^Fa183/i.test(k)||/kisitlayici|limitor/.test(n)) return en?"Extra: window restrictors ("+dN(mk,0)+" u)":"PV Compas limiteur ("+fN(mk,0)+"-u)";
  if(/hoppe/.test(n)&&!/kilitli/.test(n)) return en?"Extra: Hoppe Amsterdam handles ("+dN(mk,0)+" u)":"PV Poignée Hoppe Amsterdam ("+fN(mk,0)+"-u)";
  { const c=ekKonAd(e,en,!en)||ekCeviri(e.ad,en); /* SOUM-261120-MKB2-EK */ if(c) return en?"Extra: "+c+" ("+dN(mk,mtMi(e)?2:0)+(mtMi(e)?" lm":" u")+")":"PV "+c+" ("+(mtMi(e)?frN(mk,2)+" ml":fN(mk,0)+"-u")+")"; } /* SOUM-261119-EKAD2 (19.11.2026, Melike Başaran): opsiyon/ekstra satırında da Notes adı (ör. Kapama → Finition bois…, Pencere Kilidi → Entrebâilleur) */
  const adY=String(e.ad).replace(/^\s*(?:(?:Option|Extra)\s*(?:PV|MV)?\s*[:\-\u2013]?\s*|PV\s+)+/i,""); /* SOUM-261209-MKB54-OPT (09.12.2026, Melike Başaran): Pencad adı zaten «Option PV …» ise önek tekrarlanmaz */
  return en?"Extra: "+adY+" ("+dN(mk,mtMi(e)?2:0)+(mtMi(e)?" lm":" u")+")":"PV "+adY+" ("+(mtMi(e)?frN(mk,2)+" ml":fN(mk,0)+"-u")+")"; }
/* ekstra kalemin bir üründeki adedi (prototip için): kol 1/ürün; kısıtlayıcı OF'de kanat sayısı; eker ürün genişliği */
/* SOUM-EKSTRA-POZDA (02.11.2026, Melih): Pencad Detaylı Rapor'da ekstra malzeme bir pozun malzeme listesinde (poz numarasının altında) geçiyorsa ayrı "Extra/PV" satırı yok,
   yalnız o pozların notunda stok adı (İngilizcede stokEn); pozda geçmeyen ekstralar eskisi gibi ayrı satır + kuralla pozlara dağıtılan not. */
const ekstraPozda=(e,p)=>e.pozda?(p.kodlar||[]).includes(e.kod):ekstraPozAdet(e,p)>0;
const ekTik=(e,i)=>e.tik?e.tik.includes(i):(S.poz[i]?ekstraPozda(e,S.poz[i]):false); /* SOUM-EKSTRA-MOD */
const kisitMi=e=>/^Fa183/i.test(String(e.kod))||/kisitlayici|limitor/.test(nrmTxt(e.ad)); /* SOUM-261113-KANAT */
const kanatMi=e=>kisitMi(e)||/pencere kilid|entrebailleur|stop+er|kapi stop|door stop|butoir|kapi kapatici|ferme porte|door closer|mentese|paumelle|hinge|kanat secici|selecteur/.test(nrmTxt(e.ad)); /* SOUM-261207-MKB51-SECICI (07.12.2026, Melike Başaran): kanat seçici de kanat sayısı kadar */ /* SOUM-261118-MENTESE (18.11.2026, Melike Başaran): Gizli Menteşe (tek/çift açılım) ve Maco Ekstra Menteşe de kanat sayısı kadar */ /* SOUM-KANAT-ELLE (16.11.2026, Melike Başaran): kapı stoperi ve kapı kapatıcı da kanat sayısı kadar */
const inoxPenMi=e=>{ const n=nrmTxt(e.ad); return /inox kol/.test(n)&&/pencere/.test(n); }, vasMi=e=>/vasistas manuel|\bf200\b/.test(nrmTxt(e.ad)); /* SOUM-261123-MKB3 (23.11.2026, Melike Başaran): İnox Kol (pencere) kanat sayısı kadar, Fransız açılımda 1; Vasistas manuel açılım f200 vasistas kanat sayısı kadar */
const ekAgOzel=(e,p)=>{ const t=(p.acPdf||"")+" "+(p.acikPdf||""), n=nrmTxt(t); if(inoxPenMi(e)){ const fr=(p.gs&&p.gs.tip==="fransiz")||/\bFr\./.test(t)||/fransiz|cift kanat/.test(n); return fr?1:(p.kanat>0?p.kanat:(p.iki?2:1)); } if(p.gs){ if(p.gs.vas!=null) return p.gs.vas; return (p.gs.tip==="vasistas"||p.gs.tip==="giyotinGor")?1:0; } return /vasistas/.test(n)?1:0; };
const ekAg=(e,i)=>{ const p=S.poz[i]; if(!p) return 0; if(inoxPenMi(e)||vasMi(e)) return (e.ag&&e.ag[i]!=null)?e.ag[i]:ekAgOzel(e,p); if(!kanatMi(e)) return (e.ag&&e.ag[i]!=null)?e.ag[i]:1; /* SOUM-261123-MKB4-CARPAN */ if(e.ag&&e.ag[i]!=null) return e.ag[i]; return p.kanat>0?p.kanat:(p.iki?2:1); }; /* SOUM-261118-MENTESE: ekstra malzeme × poz kanat çarpanı elle (e.ag[poz]) */ /* SOUM-261118-DUZ: kapı kapatıcı vb. kanat sayısı kadar; görselden 0 kanat okunursa 1 (Fransız 2) */ /* kanat kısıtlayıcı: pozun görselinden sayılan kanat sayısı (görsel okunamazsa 1 / Fransız 2) */
const ekCarpanMi=e=>kisitMi(e)||ekerMi(e)||!(mtMi(e)||kapamaMi(e)||ekTur(e)==="sove"); /* SOUM-261123-MKB6 (23.11.2026, Melike Başaran): eker ve kanat kısıtlayıcıda da ×adet girişi (eker: poz başına eker adedi, varsayılan 1) */ /* SOUM-261123-MKB4-CARPAN (23.11.2026, Melike Başaran): formüller aynen; adet bazlı her ekstra malzemede Pozlar tik sütununda ×çarpan gösterilir, tıklanınca elle düzeltilir */
/* SOUM-261207-MKB51-CAMM2 (07.12.2026, Melike Başaran): ekstra malzemelerden eklenen cam (birim m² ya da adında cam/vitrage/glass) toplamı m² gösterilir */
const camEkMi=e=>/^m(²|2)$/i.test(String(e.birim||"").trim())||/\b(cam|vitrage|glass|glazing)\b/.test(nrmTxt(e.ad)), camEkM2=e=>(e.tik||[]).reduce((a,i)=>{ const p=S.poz[i]; return a+(p?(+p.F||0)*(+p.L||0)*(+p.H||0)/1e6:0); },0);
const ekAdet=e=>(e.tik||[]).reduce((a,i)=>a+((S.poz[i]&&S.poz[i].F)||0)*ekAg(e,i),0);
/* SOUM-261113-ADET (13.11.2026, Melike Başaran): 4 · Pencad ekstra malzemeleri miktarı = Pozlar'daki tikli pozların adet toplamı (metre birimli kalemde Pencad miktarı), elle düzeltilebilir;
   miktar Pencad'den farklıysa tutar = Pencad birim fiyatı × miktar */
const mtMi=e=>/^(mt|m|m²|l)$/i.test(String(e.birim||""));
const eMik=e=>e.mikElle!=null?e.mikElle:(ekTur(e)==="sove"&&e.soveMod)?soveMl(e):((mtMi(e)||e.mod!=="birim")&&e.miktar!=null?e.miktar:ekAdet(e)); /* SOUM-261119-EKMIK (19.11.2026, Melike Başaran): Ekstra malzeme / Opsiyon satırında miktar (parantez içi) Pencad miktarı; Birim fiyatta tikli poz adedi */
const eBF=e=>e.fiyat!=null?e.fiyat:(e.miktar?(e.tutar||0)/e.miktar:0);
const eTut=e=>{ const m=eMik(e); return (m==null||(e.miktar!=null&&Math.abs(m-e.miktar)<1e-9))?(e.tutar||0):eBF(e)*m; };
function ekstraPozAdet(e,p){ const n=nrmTxt(e.ad);
  if(inoxPenMi(e)||vasMi(e)) return ekAgOzel(e,p); /* SOUM-261123-MKB3 */ if(/hoppe|kol/.test(n)) return 1; if(/kisitlayici|limitor/.test(n)) return p.of?(p.kanat>0?p.kanat:(p.iki?2:1)):0; if(/eker/.test(n)) return p.ozl.bAlu&&!p.pf?p.L/1000:0; return 0; }
function ozetCiz(){
  const h=H, sat=[];
  const kx=GBP()?" × kur "+frN(h.K,2):"";
  sat.push([tt("Fourniture / Bureau d'étude 12% / transport","Supply / design office 12% / transport"),h.HT,"Pozlar toplamı"]);
  if(h.montDahil) sat.push([tt("Pose","Installation"),h.pose,fN(h.m2,2)+" m² × "+h.birim+" €/m²"+kx+(h.mf.length?" · "+h.mf.join(" · "):"")+" (departman "+h.dep+")"]);
  if(h.petit) sat.push([tt("Livraison en petit porteur","Delivery by small truck"),h.transport,h.kamyon+" kamyon × 2 × 1.000 €"+kx]);
  const hzSat=(o,tip,fr,en,c)=>{ if(!o) return; const L=o.L, n=L.length; sat.push([tt(fr+" — "+L.map(x=>x.p.kod).join(" + ")+" ("+n+"-u)",en+" — "+L.map(x=>refAd(x.p)).join(" + ")+" ("+n+" u)"),o.tutar,L.map(x=>x.p.kod+": (birim fiyat "+fP(n2(x.p.Q))+" + "+fN(x.pay*100,2)+"% × (pose"+(h.montDahil?"":" yok")+" + transport "+fP(h.transport)+") = "+fP(x.tp)+(x.birimEk?" + aksesuar "+fP(x.birimEk):"")+") × "+c).join(" · "),tip,{p:L[0].p,L,n,fr,en}]); };
  hzSat(h.proto,"proto","PV Prototype + Transport + Pose","Mock-up + transport + installation","1,5"); /* SOUM-PROTO-COK + SOUM-261125-MKB3B: birden fazla prototip tek satır (birim fiyatlar toplanır) */
  hzSat(h.temoin,"temoin","Logement témoin + Transport + Pose","Show apartment + transport + installation","2"); /* SOUM-261125-MKB3B */
  h.ekL.forEach(x=>sat.push([x.ad,x.tutar,fE(x.e.tutar)+" × "+frN(h.X2,2)+(+x.e.carpan!==1?" × "+x.e.carpan:"")+kx+" (Pencad ekstra, Ekstra malzeme)"])); /* SOUM-EKSTRA-MOD: Delivered to site'ın hemen üstünde */
  const op=[]; if(h.agacOp) op.push([tt("Option "+agacFr(h.agacOp.agac),"Option "+agacEn3(h.agacOp.agac)),h.agacOp.tutar,"(ağaç farkı raporu TOPLAM − Pencad TOPLAM) × "+frN(h.X2,2)+kx,"agac"]); /* SOUM-261211-MKB56-AGAC: Toplam'ın hemen altında */ if(h.vitDahil) op.push([tt("Option PV Vitrophanie ("+frN(h.vitMl,2)+" ml)","Option: glazing manifestation ("+dN(h.vitMl,2)+" lm)"),h.vitTut,"2 × L × adet × 35 €/ml (seçili pozlar)"+kx,"vitro"]); /* SOUM-ETUT: Insertion toplamda (Prorata altında); Vitrophanie opsiyon */
  { const ct=h.HT*0.02, cE=ct/(h.K||1), cn=cE<=5000?10:cE<=10000?20:30; /* SOUM-EKSTRA-MOD: kırık cam adedi tutara göre (≤5.000 € 10, ≤10.000 € 20, üstü 30) */
    op.push([tt("Option Remplacement vitrage cassé sur chantier ("+cn+" vitrages)","Option: replacement of broken glazing on site ("+cn+" units)"),ct,"HT × %2 · "+cn+" cam (≤5.000 € 10, ≤10.000 € 20, üstü 30)","cam"]); }
  (h.ekO||[]).forEach(x=>op.push([tt("Option "+x.ad,x.ad.replace(/^Extra:/,"Option:")),x.tutar,fE(x.e.tutar)+" × "+frN(h.X2,2)+(+x.e.carpan!==1?" × "+x.e.carpan:"")+kx+" (Pencad ekstra, Opsiyon)","ek"]));
  if(h.mv!=null) op.push([tt("Option MV Passage OB à OF ("+h.obAdet+"-u)","Option: deduction for inward opening instead of tilt & turn ("+h.obAdet+" u)"),h.mv,"(Pencad toplamı − ekstralar − OF'ye geçiş toplamı) × "+frN(h.X2,2)+" × 2"+kx,"mv"]);
  op.push([tt("Option Poignée PMR","Option: accessible (PRM) handle"),tt(frN(210.12*h.X2,2).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" € / unité",pE(210.12*h.X2*h.K,2)+" / unit"),"210,12 € × "+frN(h.X2,2)+kx,"pmr"]);
  op.push([tt("Option Cage Métallique","Option: metal crate"),tt("3250 € / unité",pE(3250*h.K,2)+" / unit"),"3.250 €"+kx,"cage"]); op.push([tt("Option Manitou","Option: telehandler (Manitou)"),h.adet/50*3000*h.K,"adet / 50 × 3.000 €"+kx,"manitou"]); /* SOUM-ETUT */ op.push([tt("Option Grue et échafaudage","Option: crane and scaffolding"),tt("Non Compris","Not included"),"","grue"]);
  H.sat=sat; H.op=op.filter(o=>{ const e=document.getElementById("f_op_"+o[3]); return !e||e.value==="1"; }); const op0=op; /* SOUM-OPSIYON-SEC: Hayır seçilen opsiyon Excel/PDF/özette yok */ if(!EN()) H.op.forEach(o=>{ o[0]=String(o[0]).replace(/^Option (?!PV )/,"Option PV "); }); /* SOUM-ETUT: Fransızcada tüm opsiyonlar "Option PV …" */
  $("ozet").innerHTML='<table><tbody>'+sat.map(s=>'<tr><td class="l">'+esc(s[0])+'</td><td class="num b">'+fP(s[1])+'</td><td class="l mini">'+esc(s[2])+'</td></tr>').join("")
    +(function(){ const dS='<tr><td class="l" style="font-weight:800">Maktu indirim</td><td class="num" style="color:#c00;font-weight:800">− <input id="f_remise" class="n" value="'+esc(frN(h.ind,2))+'" style="width:10ch;color:#c00;font-weight:800'+(S.indElle!=null?';background:#fff3c4':'')+'" title="Tutar girilirse maktu indirim yapılmaz; aynı toplamı veren iskonto çarpanı hesaplanıp İskonto çarpanı kutusuna yazılır (yönetim onayı gerekir). Boş bırakılırsa kurala döner."></td><td class="l mini">'+(S.indElle!=null?'Maktu indirim iskontoya çevrildi (kural: '+fP(h.indOto)+') · <a href="#" id="f_remiseOto">kurala dön</a>':(h.tdYok?'Şantiyeye ulaşım':'Genel toplam')+' son '+(String(h.adm).length-1)+' hanesi sıfır olacak şekilde')+'</td></tr>'; /* SOUM-REMISE-ELLE: formda satır her zaman görünür */
      const ls=v=>'<tr class="top"><td class="l">'+tt("Livré sur chantier","Delivered to site")+'</td><td class="num">'+fP(v)+'</td><td class="l mini">'+fN(h.adet,0)+' ürün · '+fN(h.m2,2)+' m² · iskonto çarpanı '+frN(h.X2,2)+(h.tdYok&&h.ind?' · maktu indirim sonrası':'')+'</td></tr>';
      if(h.tdYok) return dS+ls(h.genel); /* SOUM-ETUT: Prorata ve Insertion 0 → Remise üstte, Total Delivered to Site yok */
      return ls(h.toplam)+(h.pror?'<tr><td class="l">'+esc(prorAd(h))+'</td><td class="num b">'+fP(h.pror.tutar)+'</td><td class="l mini">Şantiyeye ulaşım × %'+frN(h.pror.oran,2)+'</td></tr>':'')
        +(h.opIns?'<tr><td class="l">'+esc(h.insAd)+'</td><td class="num b">'+fP(h.ins)+'</td><td class="l mini">süre × 35,5 €/saat'+kx+' (varsayılan süre = Şantiyeye ulaşım × 0,3 × 0,1 / 35,5)</td></tr>':'')
        +dS
        +'<tr class="top"><td class="l">'+tt("Total livré sur chantier","Total Delivered to Site")+'</td><td class="num">'+fP(h.genel)+'</td><td class="l mini">Şantiyeye ulaşım'+(h.pror?' + Prorata':'')+(h.opIns?' + Insertion':'')+(h.ind?' − İndirim':'')+'</td></tr>'; })() /* SOUM-ETUT */
    +H.op.map(s=>'<tr class="opt"><td class="l">'+esc(s[0])+'</td><td class="num">'+(typeof s[1]==="number"?fP(s[1]):esc(s[1]))+'</td><td class="l mini">'+esc(s[2])+'</td></tr>').join("")+'</tbody></table>';
  $("ekstralar").innerHTML=(S.ekstra.length?'<table><thead><tr><th>Fiyatlama</th><th class="l">Stok</th><th class="l">Ad</th><th>Miktar</th><th>Pencad tutarı</th><th>Çarpan</th><th class="l">Açıklama</th>'+(ekPTsut().length?ekPTsut().map(c=>'<th title="Bu ekstra malzeme bu '+(c[0]==="p"?"prototipin":"örnek dairenin (Témoin)")+' birim fiyatına dahil mi? (ürün başına adet × Pencad birim fiyatı × iskonto çarpanı × çarpan)">'+esc(c[2])+'</th>').join(""):'')+(false?'<th title="Prototip birim fiyatına dahil mi? (3 · Pozlar\'daki birim fiyat mantığı: ürün başına adet × Pencad birim fiyatı × iskonto çarpanı × çarpan)">Prototip birim fiyatına dahil</th>':'')+'</tr></thead><tbody>'+S.ekstra.map((e,i)=>'<tr><td style="white-space:nowrap">'+[["birim","Birim fiyat"],["ekstra","Ekstra malzeme"],["opsiyon","Opsiyon"]].map(m=>'<button type="button" class="emb'+(e.mod===m[0]?' on':'')+'" data-em="'+i+'" data-m="'+m[0]+'">'+m[1]+'</button>').join("")+'</td><td class="l">'+(e.elle?ekElleHucre(e,i,"kod"):esc(e.kod))+'</td><td class="l">'+(e.elle?ekElleHucre(e,i,"ad"):esc(ekKonAd(e)||e.ad))+(ekTur(e)?'<div><select data-ekon="'+i+'" title="Konum" style="font-size:11px;padding:1px 3px;margin-top:2px">'+[["","— konum"],["ic","İç"],["dis","Dış"]].concat(ekTur(e)==="sove"?[["kapama","Kapama"]]:[]).map(([v,t])=>'<option value="'+v+'"'+((e.konum||(ekTur(e)==="sove"&&e.adOrj?"kapama":""))===v?' selected':'')+'>'+t+'</option>').join("")+'</select></div>':'')+'</td><td style="white-space:nowrap"><input class="n" style="width:62px'+(e.mikElle!=null?';background:#fff3c4':'')+'" data-emk="'+i+'" value="'+esc(frN(eMik(e),mtMi(e)?2:0))+'" title="Boş bırakılırsa: Birim fiyatta Pozlar tablosundaki tikli adet toplamı, Ekstra malzeme / Opsiyonda Pencad miktarı"> '+esc(e.birim)+(e.elle?'<div class="mini">Elle satır</div>':'<div class="mini">Pencad '+fN(e.miktar,mtMi(e)?2:0)+'</div>')+'</td><td class="num">'+(e.elle?ekElleHucre(e,i,"fiyat"):'')+fE(eTut(e))+(Math.abs(eTut(e)-(e.tutar||0))>0.005?'<div class="mini">Pencad '+fE(e.tutar)+'</div>':'')+'</td><td class="num" title="Ekstra malzeme çarpanı sabit 2,5; değiştirilemez">'+frN(e.carpan,2)+'</td><td class="l">'+(e.mod==="birim"?'<i>Birim fiyata dahil · tikli pozların notunda ('+fN(eMik(e),mtMi(e)?2:0)+' '+(mtMi(e)?esc(e.birim):'adet')+')</i>':e.mod==="ekstra"?esc(ekstraAd(e))+' <i class="mini">(Delivered to site üstünde)</i>':esc(tt("Option "+ekstraAd(e),ekstraAd(e).replace(/^Extra:/,"Option:")))+' <i class="mini">(Total Delivered to Site altında)</i>')+'</td>'+ekPTsut().map(c=>'<td><label style="white-space:nowrap"><input type="checkbox" data-epd="'+i+'" data-ept="'+c[0]+c[1]+'" style="width:auto"'+(ekPD(e,c[0],c[1])?' checked':'')+'> Evet</label></td>').join("") /* SOUM-261130-MKB19-PROTOSUT */+'</tr>').join("")+'</tbody></table>':'<div class="bos">Raporda ekstra malzeme yok.</div>')+'<button type="button" class="emb" id="ekElleBtn" style="margin-top:6px" title="Pencad raporunu yeniden yüklemeden ekstra malzeme ekler">+ Elle ekstra malzeme</button>'; /* SOUM-261127-MKB16-ELLE */
  { const tb=$("ekTopBas"); if(tb){ const ml=S.ekstra.filter(mtMi).reduce((a,e)=>a+(+eMik(e)||0),0), ad=S.ekstra.filter(e=>!mtMi(e)).reduce((a,e)=>a+(+eMik(e)||0),0); tb.textContent=S.ekstra.length?"— toplam "+[ml?frN(ml,2)+" ml":"",ad?fN(ad,0)+" adet":""].filter(Boolean).join(" · "):""; } } /* SOUM-261119-EKTOP (19.11.2026, Melike Başaran): mt birimlilerin toplam metretülü, adet birimlilerin toplam adedi */
  { const ri=$("f_remise"); if(ri) ri.onchange=()=>{ const t=String(ri.value).trim(), x=t===""?null:Math.abs(trNum(t)); if(x==null||isNaN(x)){ S.indElle=null; setTimeout(hesapla,0); return; } setTimeout(()=>iskMaktuCevir(x),0); }; /* SOUM-ISK-ONAY: maktu indirim elle → iskonto */ const ro=$("f_remiseOto"); if(ro) ro.onclick=e=>{ e.preventDefault(); S.indElle=null; hesapla(); }; } /* SOUM-REMISE-ELLE */
  document.querySelectorAll("[data-em]").forEach(c=>c.onclick=()=>{ const e=S.ekstra[+c.dataset.em]; e.mod=c.dataset.m; e.dahil=e.mod==="birim"; hesapla(); }); /* SOUM-EKSTRA-MOD */
  document.querySelectorAll("[data-ekon]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.ekon]; e.konum=c.value||undefined; kapamaAd(e); pozCiz(); hesapla(); }); /* SOUM-261120-MKB2-EK */
  document.querySelectorAll("[data-epd]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.epd]; if(!e.protoD) e.protoD={}; e.protoD[c.dataset.ept]=c.checked; hesapla(); }); /* SOUM-261120-MKB2-PROTO */ /* SOUM-261130-MKB19-PROTOSUT: prototip / Témoin başına ayrı */
  document.querySelectorAll("[data-ec]").forEach(c=>c.onchange=()=>{ S.ekstra[+c.dataset.ec].carpan=+c.value.replace(",",".")||1; hesapla(); });
  document.querySelectorAll("[data-emk]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.emk], v=String(c.value).trim().replace(/\s/g,"").replace(",","."); if(e.elle){ e.miktar=v===""||isNaN(+v)?0:+v; delete e.mikElle; e.tutar=(+e.fiyat||0)*e.miktar; hesapla(); return; } /* SOUM-261127-MKB16-ELLE */ if(v===""||isNaN(+v)) delete e.mikElle; else e.mikElle=+v; hesapla(); }); /* SOUM-261113-ADET */
  document.querySelectorAll("[data-eek]").forEach(c=>c.onchange=()=>{ const e=S.ekstra[+c.dataset.ei], k=c.dataset.eek; if(!e) return; if(k==="fiyat"){ const x=trNum(c.value); e.fiyat=x==null||isNaN(x)?0:x; } else e[k]=String(c.value).trim(); e.tutar=(+e.fiyat||0)*(+e.miktar||0); hesapla(); pozCiz(); }); /* SOUM-261127-MKB16-ELLE */
  document.querySelectorAll("[data-eesil]").forEach(c=>c.onclick=()=>{ S.ekstra.splice(+c.dataset.eesil,1); pozCiz(); hesapla(); });
  { const b=$("ekElleBtn"); if(b) b.onclick=()=>{ S.ekstra.push({kod:"",ad:"",miktar:1,birim:"ad",fiyat:0,tutar:0,carpan:2.5,dahil:false,mod:"ekstra",tik:[],elle:1,pozda:false}); hesapla(); }; }
  S.poz.forEach((p,i)=>{ const u=$("u"+i); if(u) u.innerHTML=uygun(p); });
}

/* ---------------- Proje Notu ---------------- */
/* SOUM-PN2 (27.10.2026, Melih): Proje Notu konuları UK referans teklifinin Proje Notu ile birleştirildi (RAL, ana teklif/option ağaç, Sfw/Tlw, cam yerleri, Safety; sabit uyarı + görsel alanı). */
const PN=[["Proje ismi","pn_proje"],["Proje adresi","pn_padres"],["Müşteri","pn_musteri"],["Firma","pn_firma"],["Bina durumu","pn_bina"],["Revizyon Notları","pn_rev"],["Seri - taslak tipi","pn_seri"],["RAL kodu","pn_ral"],["Ağaç tipi — ana teklif","pn_agac"],["Ağaç tipi — option","pn_agac_op"],["Akustik","pn_akustik"],
  ["Termal Değerler / AEV","pn_aev"],["Uw","pn_uw"],["Sfg","pn_sg"],["Tlg","pn_tl"],["Sfw","pn_sfw"],["Tlw","pn_tlw"],["Ug","pn_ug"],["Prorata","pn_prorata"],["Termin (hafta)","pn_termin"],["Montaj Tipi","pn_pose"],["Söve / Tapée","pn_tapee"],["Eker","pn_eker"],["Pervaz / Habillage","pn_hab"],["Prototip","pn_proto"],
  /* SOUM-BASLIK-TR: Protection satırı kaldırıldı (standart) */ /* SOUM-261118-SAYIMPOZ: Şantiye Temizliği / Nettoyage satırı kaldırıldı */["Camlar","pn_camlar"],["Camlar — zemin kat","pn_cam_zemin"],["Camlar — alt cam","pn_cam_alt"],["Camlar — yan sabit","pn_cam_yan"],["Camlar — WC (buzlu)","pn_cam_wc"],["Safety (PAS 24)","pn_safety"],
  ["PMR eşik","pn_pmr"],["Kanat kısıtlayıcı","pn_kk"],["Alu Denizlik / Bavette Alu","pn_balu"],["Ahşap Denizlik / Bavette Bois","pn_bbois"],["Menfez delikleri","pn_menfez"],["Panjur VR","pn_vr"],["Ahşap kepenk","pn_kepenk"]]; /* SOUM-KESIF-FORM: Ahşap kepenk */
const MONTAJ=["İç montaj","Dış montaj","Tünel montaj","Montaj dahil değil"]; /* SOUM-261120-MONTAJ (20.11.2026, Melike Başaran) */ const BINA=["Renovasyon","Yeni Bina"]; /* SOUM-261120-BINA */ /* SOUM-261118-SAYIM: Montaj tipi seçenekleri */
const PN_UYARI="Motorlu ferme imposte fiyatlandırıldığında kontrol paneli kesinlikle fiyata dahil edilecek.";
function notDoldur(){
  const el=$("pnAlan"); if(!el.dataset.kuruldu){ el.innerHTML=PN.map(x=>'<div id="w_'+x[1]+'"><label for="'+x[1]+'">'+x[0]+'</label>'+(x[1]==="pn_rev"?'<textarea id="pn_rev" rows="3"></textarea>':'<input id="'+x[1]+'"'+(x[1]==="pn_pose"?' list="dl_pose" title="İç montaj / Dış montaj / Tünel montaj / Montaj dahil değil seçilebilir"':x[1]==="pn_bina"?' list="dl_bina" title="Renovasyon / Yeni Bina"':'')+'>')+'</div>').join("")+'<datalist id="dl_pose">'+MONTAJ.map(x=>'<option value="'+x+'">').join("")+'</datalist><datalist id="dl_bina">'+BINA.map(x=>'<option value="'+x+'">').join("")+'</datalist>'; el.dataset.kuruldu=1; /* SOUM-261118-SAYIM */ }
  revGoster();
  const v=(id,x)=>{ const e=$(id); if(e&&!e.dataset.elle) e.value=x||""; };
  const P=S.poz, has=f=>P.some(f), dp=S.dpgf?S.dpgf.sat:[];
  const mx=(k)=>{ const a=dp.map(d=>d[k]).filter(x=>x!=null); return a.length?a:null; };
  const pr=String($("f_pror").value||"").trim(); v("pn_prorata",(+pr.replace(",","."))>0?pr.replace(".",",")+" %":""); /* SOUM-KAPSAM-COK: oran 0 ise Proje Notu'nda da yok */
  /* SOUM-PAS-TERMIN (02.11.2026, Melih): Proje Notu'nda seçili bölgenin Ürün Fiyatlandırma termin süresi (uygulanan satır/sütun) + Excel'de bölgenin termin tablosu */
  uretimYaz(); const tu=uretimHafta(), tb=$("f_bolge").value==="fr"?"Yurt Dışı 1":"Yurt Dışı 2";
  v("pn_termin",(String($("f_uretim").value||"").trim()||(tu?tu.v:""))+" hafta üretim + 1–2 hafta teslim · "+tb+(tu?" · "+tu.sat.aralik+" · "+(tu.k68?"68p/78t/78a içeren":"Std. dışı cam"):""));
  v("pn_proje",$("f_proje").value); v("pn_padres",$("f_padres").value);
  v("pn_musteri",[$("f_ilgili").value,S.yd&&S.yd.ilgili_mail,S.yd&&S.yd.ilgili_tel].filter(Boolean).join(" · ")); v("pn_firma",$("f_firma").value);
  v("pn_seri",[...new Set(P.map(p=>p.seri))].join(", ")); v("pn_agac",[...new Set(P.map(p=>p.agac))].join(", "));
  const rw=mx("rw"); v("pn_akustik",rw?"DPGF: "+Math.min(...rw)+"–"+Math.max(...rw)+" dB":"");
  const uw=mx("uw"), fs=mx("fs"), tl=mx("tl"); v("pn_uw",uw?"≤ "+frN(Math.min(...uw),2):""); v("pn_sg",fs?frN(Math.max(...fs),2):""); v("pn_tl",tl?frN(Math.max(...tl),2):"");
  v("pn_ug",[...new Set(P.map(p=>frN(p.ug,1)).filter(Boolean))].join(", "));
  v("pn_pose",[...new Set(dp.map(d=>d.pose.split("\n")[0]))].join(" · ")); v("pn_tapee",has(p=>p.ozl.sove)?"Var":"Yok"); v("pn_eker",S.ekstra.some(e=>/eker/i.test(e.ad))?"Var":"Yok");
  v("pn_proto",protoSec().length?"Var":""); v("pn_pmr",has(p=>p.ozl.esik)?"Var ("+P.filter(p=>p.ozl.esik).map(p=>p.kod).join(", ")+")":"Yok");
  v("pn_kk",S.ekstra.some(e=>/kısıtlayıcı|limit/i.test(e.ad))?"Var":"Yok"); v("pn_balu",has(p=>p.ozl.bAlu)?"Var":"Yok"); v("pn_bbois",has(p=>p.ozl.bBois)||S.ekstra.some(e=>/ahsap denizlik/.test(nrmTxt(e.ad))||/AHS-?\s*DEN/i.test(e.kod))?"Var":"Yok"); v("pn_menfez",has(p=>p.ozl.menfez)?"Var":"Yok");
  v("pn_vr",has(p=>p.ozl.panjur)?"Var ("+(has(p=>p.ozl.motor)?"motorlu":"manuel")+")":"Yok");
  v("pn_camlar",[...new Set(dp.map(d=>d.vit).filter(Boolean))].join(" · "));
  v("pn_kepenk","Yok"); /* SOUM-KESIF-FORM */
  document.querySelectorAll("#pnAlan input").forEach(i=>i.oninput=()=>{ i.dataset.elle=1; });
  kfUygula(); /* SOUM-KESIF-FORM */
}

/* ---------------- Excel ---------------- */
async function resimB64(u){ const r=await fetch(u); const b=await r.blob(); return await new Promise(ok=>{ const fr=new FileReader(); fr.onload=()=>ok(fr.result); fr.readAsDataURL(b); }); }
/* SOUM-HUCREYE-YERLESTIR (09.11.2026, Melike/Melih): poz görselleri Excel "Hücreye Yerleştir" ile (görsel hücre değeri; richData/metadata, XlsxWriter embed_image yapısı). ExcelJS desteklemediği için yazılan xlsx JSZip ile sonradan işlenir; hücreye önce yer tutucu sayı yazılır. */
/* SOUM-261209-MKB54-XLAD (09.12.2026, Melike Başaran): Excel'de poz adı PDF'teki gibi görselin altında, sola yaslı kalın — hücreye yerleştirilen görsel hücrede yazıya izin vermediğinden ad görselin altına çizilir (ayrı Repère sütunu yok) */
function resimAdli(src,ad){ return new Promise((ok,no)=>{ const im=new Image(); im.onload=()=>{ const w=im.naturalWidth||im.width, h=im.naturalHeight||im.height, fs=Math.max(12,Math.round(Math.max(w,h)*0.085)), sh=Math.round(fs*1.6), cv=document.createElement("canvas"); cv.width=w; cv.height=h+sh; const g=cv.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,cv.width,cv.height); g.drawImage(im,0,0,w,h); g.fillStyle="#000"; g.font="bold "+fs+"px Arial, Helvetica, sans-serif"; g.textBaseline="middle"; let f2=fs; while(f2>8&&g.measureText(ad).width>w-4){ f2--; g.font="bold "+f2+"px Arial, Helvetica, sans-serif"; } g.fillText(ad,2,h+sh/2,w-4); ok(cv.toDataURL("image/png")); }; im.onerror=()=>no(new Error("görsel yüklenemedi")); im.src=String(src).startsWith("data:")?src:"data:image/png;base64,"+src; }); }
async function hucreyeResim(buf,HC){
  if(!HC.length) return buf;
  await yukle(LIB.jszip); const z=await JSZip.loadAsync(buf);
  const SY="xl/worksheets/sheet1.xml"; let sx=await z.file(SY).async("string");
  const NS="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata", XH='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  let n=0;
  HC.forEach((h,i)=>{ const re=new RegExp('<c r="'+h.adr+'"([^>]*)><v>'+h.ph+'</v></c>');
    if(!re.test(sx)) return; n++;
    sx=sx.replace(re,(m,a)=>'<c r="'+h.adr+'"'+a.replace(/\s+t="[^"]*"/,"").replace(/\s+vm="[^"]*"/,"")+' t="e" vm="'+n+'"><v>#VALUE!</v></c>');
    h.n=n; });
  for(const h of HC){ if(!h.n) continue; let b=h.b64; if(h.ad){ try{ b=await resimAdli(h.b64,h.ad); }catch(e){ console.warn("MKB54-XLAD",e); } } z.file("xl/media/soum_hc_"+h.n+".png",String(b).replace(/^data:[^,]*,/,""),{base64:true}); }
  if(!n) return buf;
  const sira=[...Array(n).keys()];
  z.file(SY,sx);
  z.file("xl/metadata.xml",XH+'<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:xlrd="'+NS+'"><metadataTypes count="1"><metadataType name="XLRICHVALUE" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1"/></metadataTypes><futureMetadata name="XLRICHVALUE" count="'+n+'">'+sira.map(k=>'<bk><extLst><ext uri="{3e2802c4-a4d2-4d8b-9148-e3be6c30e623}"><xlrd:rvb i="'+k+'"/></ext></extLst></bk>').join("")+'</futureMetadata><valueMetadata count="'+n+'">'+sira.map(k=>'<bk><rc t="1" v="'+k+'"/></bk>').join("")+'</valueMetadata></metadata>');
  z.file("xl/richData/rdrichvalue.xml",XH+'<rvData xmlns="'+NS+'" count="'+n+'">'+sira.map(k=>'<rv s="0"><v>'+k+'</v><v>5</v></rv>').join("")+'</rvData>');
  z.file("xl/richData/rdrichvaluestructure.xml",XH+'<rvStructures xmlns="'+NS+'" count="1"><s t="_localImage"><k n="_rvRel:LocalImageIdentifier" t="i"/><k n="CalcOrigin" t="i"/></s></rvStructures>');
  z.file("xl/richData/rdRichValueTypes.xml",XH+'<rvTypesInfo xmlns="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata2" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="x" xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><global><keyFlags><key name="_Self"><flag name="ExcludeFromFile" value="1"/><flag name="ExcludeFromCalcComparison" value="1"/></key>'+["_DisplayString","_Flags","_Format","_SubLabel","_Attribution","_Icon","_Display","_CanonicalPropertyNames","_ClassificationId"].map(k=>'<key name="'+k+'"><flag name="ExcludeFromCalcComparison" value="1"/></key>').join("")+'</keyFlags></global></rvTypesInfo>');
  z.file("xl/richData/richValueRel.xml",XH+'<richValueRels xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/richvaluerel" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'+sira.map(k=>'<rel r:id="rId'+(k+1)+'"/>').join("")+'</richValueRels>');
  z.file("xl/richData/_rels/richValueRel.xml.rels",XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sira.map(k=>'<Relationship Id="rId'+(k+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/soum_hc_'+(k+1)+'.png"/>').join("")+'</Relationships>');
  const WR="xl/_rels/workbook.xml.rels"; let wr=await z.file(WR).async("string");
  wr=wr.replace("</Relationships>",[["http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata","metadata.xml"],["http://schemas.microsoft.com/office/2022/10/relationships/richValueRel","richData/richValueRel.xml"],["http://schemas.microsoft.com/office/2017/06/relationships/rdRichValue","richData/rdrichvalue.xml"],["http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueStructure","richData/rdrichvaluestructure.xml"],["http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueTypes","richData/rdRichValueTypes.xml"]].map((x,k)=>'<Relationship Id="rIdSoumHc'+(k+1)+'" Type="'+x[0]+'" Target="'+x[1]+'"/>').join("")+"</Relationships>");
  z.file(WR,wr);
  const CT="[Content_Types].xml"; let ct=await z.file(CT).async("string");
  if(!/Extension="png"/i.test(ct)) ct=ct.replace(/(<Types[^>]*>)/,'$1<Default Extension="png" ContentType="image/png"/>');
  ct=ct.replace("</Types>",[["/xl/metadata.xml","application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml"],["/xl/richData/rdRichValueTypes.xml","application/vnd.ms-excel.rdrichvaluetypes+xml"],["/xl/richData/rdrichvalue.xml","application/vnd.ms-excel.rdrichvalue+xml"],["/xl/richData/rdrichvaluestructure.xml","application/vnd.ms-excel.rdrichvaluestructure+xml"],["/xl/richData/richValueRel.xml","application/vnd.ms-excel.richvaluerel+xml"]].map(x=>'<Override PartName="'+x[0]+'" ContentType="'+x[1]+'"/>').join("")+"</Types>");
  z.file(CT,ct);
  return await z.generateAsync({type:"arraybuffer",compression:"DEFLATE"});
}
async function excelYap(){ if(xlYasakMi()) return; /* SOUM-XL-YETKI */ if(revEksik()) return; /* SOUM-REVIZE-ARSIV */
  if(!S.poz.length) return;
  durum("Excel hazırlanıyor…");
  try{
  await yukle(LIB.exceljs); hesapla();
  const wb=new ExcelJS.Workbook(); wb.creator="Arbor"; wb.created=new Date();
  const en=EN();
  const ws=wb.addWorksheet(en?deT("Offer"):"Offre",{pageSetup:{paperSize:9,orientation:"portrait",fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:0.2,right:0.2,top:0.3,bottom:0.3,header:0,footer:0}},views:[{showGridLines:false}]});
  const YESIL="FF2B4714", ACIK="FFD9EACA";
  /* SOUM-UK: sütun düzeni dile göre [anahtar, başlık, genişlik, gizli]; harfler anahtardan hesaplanır. İngilizcede boş kalan Building / Fixing / Resistance class gizlenir. */
  const bosmu=f=>S.poz.every(p=>!String(f(p)==null?"":f(p)).trim());
  const KO=en?[["no","No",5.1],["bina",basAd("bina","Building"),11,bosmu(p=>p.bina)],["ref","Ref.",16,true/* SOUM-261202-MKB45 (02.12.2026, Melike Başaran): İngilizce Excel'de Ref. sütunu gizli (poz adı görselin altında) */],["fac",basAd("fac","Fixing"),7.9,bosmu(p=>p.facade)],["b3",basAd("b3",""),11,bosmu(p=>p.b3)]/* SOUM-261126-MKB9-B3 */,["img","Outside View",37],["L","W (mm)",13],["H","H (mm)",13],["F","Qty (pc)",7.4],["S","Area (m²)",8.2],["P","Perimeter (m)",13.1]/* SOUM-261202-MKB48-SABLON: Excel genişlikleri MKB örnek tablosundan */,
      ["pan","Panel configuration",15.8,!S.poz.some(p=>panMetin(p))]/* SOUM-261124-MKB7: panel/ızgara varsa görünür */ /* SOUM-261127-MKB14-PANEL: Panel sütunu güvenlik sınıfından önce */,["rc","Resistance class",13],["cam","Glazing specification",30],["camU","Fanlight glazing",13,true],["ug","Ug",9.1],["rw","Rw (dB)",13],["uw","Average Uw (W/m²K)",11],["sg","Sfg",7.2],["tl","Tlg (%)",7.5],["Q","Unit Price",22.4],["R","Total Price",30.5],["n1","Notes",9.4],["n2","",36.4]]
    :[["no","No",5.1],["fac",basAd("fac","Facade"),7.9,bosmu(p=>p.facade)],["b3",basAd("b3",""),11,bosmu(p=>p.b3)],["img","Vue Interne",37],["L","L (mm)",13],["H","H (mm)",13],["F","Unité (pc)",7.4],["S","Surface (m2)",9.4],["P","Pourtour (m)",13],["pan","Configuration du Panneaux",20,!S.poz.some(p=>panMetin(p))]/* SOUM-261127-MKB14-PANEL */,["rc","Classe de résistance",12],["cam","Configuration du Vitrage Principal ",30,true],["camU","Configuration du Vitrage Imposte ",13,true],
      ["ug","Ug",9.1],["rw","RW+Ctr (dB)",9.1],["uw","Uw moyen (W/m2K)",11],["sg","Sfg",7.2],["tl","Tlg (%)",7.5],["Q","Prix Unitaire",22.4],["R","Prix Total",30.5],["n1","Notes",9.4],["n2","",36.4]];
  if(window.SOUM_DE) KO.forEach(k=>{ k[1]=deT(k[1]); }); /* SOUM-261209-MKB55-DE */
  const XL=n=>{ let s=""; while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s; };
  const ix={}; KO.forEach((k,i)=>ix[k[0]]=i+1); const C=k=>XL(ix[k]); const NL=KO.length, LAST=XL(NL), IC=o=>XL(NL+1+o);
  KO.forEach((k,i)=>{ const col=ws.getColumn(i+1); col.width=k[2]; if(k[3]) col.hidden=true; }); [12,4,16,16,16,18].forEach((w,o)=>ws.getColumn(NL+1+o).width=w);
  const visW=KO.filter(k=>!k[3]).reduce((a,k)=>a+k[2],0), oran=visW/234.7;
  const ince={style:"thin",color:{argb:"FF000000"}}, kenar={top:ince,left:ince,bottom:ince,right:ince};
  const st=(c,o)=>{ const x=ws.getCell(c); if(o.v!==undefined) x.value=o.v; x.font=Object.assign({name:"Arial",size:12},o.f||{}); x.alignment=Object.assign({vertical:"middle",horizontal:"center",wrapText:true},o.a||{}); if(o.fill) x.fill={type:"pattern",pattern:"solid",fgColor:{argb:o.fill}}; if(o.b!==false) x.border=kenar; if(o.nf) x.numFmt=o.nf; return x; };
  const EUR='#,##0.00 "€"', PB=GBP()?'"£"#,##0.00':EUR;
  /* başlık */
  /* SOUM-ANTET (20.10.2026): antet resim değil hücre — A1:G1 yeşil zemin + logo, H1:son sütun şirket bilgisi (beyaz, sağa yaslı), altta açık yeşil şerit */
  ws.getRow(1).height=78; ws.mergeCells("A1:G1"); ws.mergeCells("H1:"+LAST+"1");
  const yesilZ={type:"pattern",pattern:"solid",fgColor:{argb:"FF086324"}}, serit={style:"thick",color:{argb:"FF7AC142"}};
  for(let k=1;k<=NL;k++){ const x=ws.getCell(1,k); x.fill=yesilZ; x.border={bottom:serit}; }
  const h1=ws.getCell("H1"); const AN=antet(); h1.value={richText:AN.map((t,i)=>({text:t+(i<AN.length-1?"\n":""),font:{name:"Calibri",size:i===0?20:14,bold:i===0,color:{argb:"FFFFFFFF"}}}))};
  h1.alignment={horizontal:"right",vertical:"middle",wrapText:true,indent:1};
  const logo=wb.addImage({base64:en?window.SOUM_IMG.logoEn:window.SOUM_IMG.logo,extension:"png"});
  ws.addImage(logo,{tl:{col:0.12,row:0.08},ext:{width:250,height:94}});
  ws.mergeCells("A2:"+LAST+"2"); st("A2",{v:tt("O F F R E   C O M M E R C I A L E","C O M M E R C I A L   O F F E R"),f:{size:36,bold:true,color:{argb:YESIL}}}); ws.getRow(2).height=55;
  const pA=XL(ix.P+1), pZ=XL(ix.Q-1);
  [3,4].forEach(r=>{ ws.mergeCells("A"+r+":"+C("P")+r); ws.mergeCells(pA+r+":"+pZ+r); ws.mergeCells(C("n1")+r+":"+C("n2")+r); });
  [["A3",deT("CLIENT")],[pA+"3",tt("PROJET","PROJECT")],[C("Q")+"3","REF"],[C("R")+"3",tt("PAR","BY")],[C("n1")+"3",deT("DATE")]].forEach(([c,t])=>st(c,{v:t,f:{size:20,bold:true,color:{argb:YESIL}}}));
  ws.getRow(3).height=37;
  st("A4",{v:musSira().concat([$("f_madres").value]).filter(Boolean).join("\n"),f:{name:"Arial",size:16,bold:true}});
  st(pA+"4",{v:[$("f_proje").value,$("f_padres").value].filter(Boolean).join("\n"),f:{size:16,bold:true}});
  st(C("Q")+"4",{v:isNaN(+$("f_ref").value)?$("f_ref").value:+$("f_ref").value,f:{size:16}}); st(C("R")+"4",{v:parAd($("f_par").value),f:{size:16}});
  const tar=$("f_tarih").value?new Date($("f_tarih").value+"T12:00:00"):new Date(); st(C("n1")+"4",{v:tar,nf:tt("dd.mm.yyyy","dd/mm/yyyy"),f:{size:16}}); ws.getRow(4).height=99;
  [3,4].forEach(r=>{ for(let k=1;k<=NL;k++){ const x=ws.getCell(r,k); if(!x.border||!x.border.top) x.border=kenar; } });
  const hz=$("f_haz").value; if(hz){ const u=ws.getCell(IC(0)+"1"); u.value=hz; u.font={name:"Arial",size:11,bold:true}; u.alignment={vertical:"top",horizontal:"center"}; }
  /* iskonto çarpanı (iç) + İngilizcede kur */
  ws.mergeCells(IC(3)+"2:"+IC(5)+"2"); st(IC(2)+"2",{v:"İskonto Çarpanı",f:{size:16,bold:true,color:{argb:"FFFF6600"}}}); st(IC(3)+"2",{v:H.X2,f:{size:22,bold:true,color:{argb:"FFFF6600"}},nf:"0.00"});
  const XK="$"+IC(3)+"$2", KK="$"+IC(3)+"$3";
  if(GBP()){ ws.mergeCells(IC(3)+"3:"+IC(5)+"3"); st(IC(2)+"3",{v:"Kur € → £",f:{size:16,bold:true,color:{argb:"FFFF6600"}}}); st(IC(3)+"3",{v:H.K,f:{size:22,bold:true,color:{argb:"FFFF6600"}},nf:"0.00"}); }
  /* sütun başlıkları */
  KO.forEach((k,i)=>{ const c=ws.getCell(5,i+1); c.value=k[1]; c.font={name:"Arial",size:12,color:{argb:YESIL}}; c.alignment={vertical:"middle",horizontal:"center",wrapText:true}; c.border=kenar; if(k[0]==="Q"||k[0]==="R") c.fill={type:"pattern",pattern:"solid",fgColor:{argb:ACIK}}; });
  ws.mergeCells(C("n1")+"5:"+C("n2")+"5"); ws.getRow(5).height=46.5;
  [[0,"Seri"],[2,"Montaj m²"],[3,"Vitrophanie €"],[4,"Brüt Fiyat €"],[5,"Brüt Total €"]].forEach(([o,t])=>st(IC(o)+"5",{v:t,f:{size:11,bold:true}}));
  /* pozlar */
  const r0=6, HC=[]; /* SOUM-HUCREYE-YERLESTIR */
  for(let i=0;i<S.poz.length;i++){ const p=S.poz[i], r=r0+i, row=ws.getRow(r); row.height=187.5;
    const cAt=(col,v,o)=>{ const x=ws.getCell(col+r); x.value=v; x.font={name:"Arial",size:14}; x.alignment={vertical:"middle",horizontal:"center",wrapText:true}; x.border=kenar; Object.assign(x,o||{}); return x; }, c=(key,v,o)=>cAt(C(key),v,o);
    const L=C("L")+r, Hh=C("H")+r, F=C("F")+r, Sx=C("S")+r;
    c("no",p.no); /* SOUM-261209-MKB54-XLAD: poz adı No yanında değil, görselin altında (PDF gibi) */ /* SOUM-HUCREYE-YERLESTIR: FR'de kod görsel hücresinden No hücresine */ if(ix.bina) c("bina",p.bina||"");
    c("fac",facadeAd(p),{alignment:{vertical:"middle",horizontal:"center",textRotation:90,wrapText:true}}); if(ix.b3) c("b3",p.b3||""); /* SOUM-261126-MKB9-B3 */
    if(en){ c("ref",refAd(p),{font:{name:"Arial",size:14,bold:true}}); c("img",""); }
    else c("img",p.kod,{alignment:{vertical:"bottom",horizontal:"left"},font:{name:"Arial",size:14,bold:true}});
    c("L",p.L); c("H",p.H); c("F",p.F); c("S",{formula:L+"*"+Hh+"/1000000",result:p.L*p.H/1e6},{numFmt:"0.00"}); c("P",{formula:"("+L+"+"+Hh+")*2/1000",result:(p.L+p.H)*2/1000},{numFmt:"0.0"});
    c("rc",p.rc||""); /* SOUM-FR-RC */
    c("cam",camMetin(p),en?{alignment:{vertical:"middle",horizontal:"left",wrapText:true},font:{name:"Arial",size:12}}:undefined); c("camU",""); c("pan",panMetin(p)); /* SOUM-261124-MKB7 */
    c("ug",p.ug,{numFmt:"0.0"}); c("rw",p.rw); c("uw",uwDeger(p),{numFmt:"0.00"}); c("sg",p.sg,{numFmt:"0.00"}); c("tl",p.tl);
    const B=IC(4)+r, Q=C("Q")+r;
    c("Q",{formula:B+"*"+XK+(GBP()?"*"+KK:"")+(+p.ekF?"+"+(+p.ekF):""),result:p.Q},{numFmt:PB,font:{name:"Arial",size:16},fill:{type:"pattern",pattern:"solid",fgColor:{argb:ACIK}}});
    c("R",{formula:F+"*ROUND("+Q+",2)",result:p.R},{numFmt:PB,font:{name:"Arial",size:16},fill:{type:"pattern",pattern:"solid",fgColor:{argb:ACIK}}});
    ws.mergeCells(C("n1")+r+":"+C("n2")+r); c("n1",notMetin(p),{alignment:{vertical:"middle",horizontal:"left",wrapText:true},font:{name:"Arial",size:16}});
    cAt(IC(0),p.seri,{font:{name:"Arial",size:12}}); cAt(IC(2),{formula:F+"*"+Sx,result:(p.F||0)*p.L*p.H/1e6},{numFmt:"0.00",font:{name:"Arial",size:12}});
    cAt(IC(3),vitSec().includes(i)?{formula:"((("+L+"*2)*(25*1.4))/1000)*"+F,result:2*p.L*35/1000*(p.F||0)}:0,{numFmt:EUR,font:{name:"Arial",size:12}});
    cAt(IC(4),p.brutE!=null?n2(p.brutE):p.brut,{numFmt:EUR,font:{name:"Arial",size:12}}); cAt(IC(5),{formula:B+"*"+F,result:(p.brutE!=null?n2(p.brutE):(p.brut||0))*(p.F||0)},{numFmt:EUR,font:{name:"Arial",size:12}});
    if(p.ops) for(let k=1;k<=NL;k++){ const x=ws.getCell(r,k); x.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFE9E9E9"}}; } /* SOUM-261211-MKB56-OPS: opsiyon poz açık gri */
    if(p.img){ const ph=9876500+HC.length; HC.push({adr:C("img")+r,ph,b64:p.img.url,ad:String(refAd(p)||"")}); /* SOUM-261209-MKB54-XLAD */ const gx=ws.getCell(C("img")+r); gx.value=ph; gx.alignment={vertical:"middle",horizontal:"center"}; }
  }
  const rl=r0+S.poz.length-1, rt=rl+1;
  ws.mergeCells("A"+rt+":"+XL(ix.F-1)+rt); st("A"+rt,{v:deT("TOTAL"),f:{size:14,bold:true,color:{argb:YESIL}},a:{horizontal:"left"}});
  st(C("F")+rt,{v:{formula:"SUM("+C("F")+r0+":"+C("F")+rl+")",result:H.adet},f:{size:14,bold:true}}); st(C("S")+rt,{v:tt("unités","units"),f:{size:10}});
  ws.mergeCells(C("P")+rt+":"+C("tl")+rt); ws.getCell(C("P")+rt).border=kenar;
  st(IC(2)+rt,{v:{formula:"SUM("+IC(2)+r0+":"+IC(2)+rl+")",result:H.m2},nf:"0.00",f:{size:12,bold:true}}); st(IC(3)+rt,{v:{formula:"SUM("+IC(3)+r0+":"+IC(3)+rl+")",result:H.vitTut/(H.K||1)},nf:EUR,f:{size:12,bold:true}});
  st(IC(5)+rt,{v:{formula:"SUM("+IC(5)+r0+":"+IC(5)+rl+")",result:H.brutPozE!=null?H.brutPozE:H.brutPoz},nf:EUR,f:{size:12,bold:true}}); /* SOUM-EKSTRA-MOD */
  /* toplam bloğu: birim fiyat sütunu etiket, toplam fiyat sütunu tutar, notlar açıklama */
  const cQ=C("Q"), cR=C("R"), cN1=C("n1"), cN2=C("n2");
  let r=rt; const satirlar=[];
  satirlar.push({t:H.sat[0][0],f:"SUM("+cR+r0+":"+cR+rl+")"+S.poz.map((p,i)=>p.ops?"-"+cR+(r0+i):"").join(""),v:H.HT,ana:true}); /* SOUM-261211-MKB56-OPS */
  H.sat.slice(1).forEach(s=>{ let f=null; if(s[3]==="vitro") f=IC(3)+rt+(GBP()?"*"+KK:""); satirlar.push({t:s[0],v:s[1],f,tip:s[3],pr:s[4]}); });
  const ilk=r; satirlar.forEach((s,k)=>{ const rr=r+k; ws.getRow(rr).height=s.t.length>60?80:s.t.length>30?64:48.6;
    st(cR+rr,{v:s.f?{formula:s.f,result:s.v}:n2(s.v),nf:PB,f:{size:18,bold:true},fill:ACIK}); ws.mergeCells(cN1+rr+":"+cN2+rr); st(cN1+rr,{v:s.t,f:{size:18,bold:true,color:{argb:YESIL}},a:{horizontal:"left"}});
    if(s.pr&&(s.tip==="proto"||s.tip==="temoin")){ const L=(s.pr.L||[s.pr]).map(x=>x.p), im=L.filter(p=>p.img); ws.getRow(rr).height=130; ws.getCell(cN1+rr).value=tt((s.pr.fr||"PV Prototype + Transport + Pose")+"\n"+L.map(p=>p.kod).join(" + ")+" ("+L.length+"-u)",(s.pr.en||"Mock-up + transport + installation")+"\n"+L.map(p=>refAd(p)).join(" + ")+" ("+L.length+" u)"); ws.getCell(cN1+rr).alignment={vertical:"middle",horizontal:"left",wrapText:true,indent:im.length?Math.min(8*im.length,24):0}; /* SOUM-PROTO-YAN: çizim solda, metin sağda; SOUM-261125-MKB3B: tüm prototip çizimleri yan yana */
      let ox=0.05; im.slice(0,3).forEach(pp=>{ const id=wb.addImage({base64:pp.img.url,extension:"png"}); const k=Math.min(90/pp.img.w,150/pp.img.h); ws.addImage(id,{tl:{col:ix.n1-1+ox,row:rr-1+0.08},ext:{width:pp.img.w*k,height:pp.img.h*k}}); ox+=0.95; }); } });
  /* SOUM-ETUT (12.11.2026, Melike Başaran): Livré → Prorata → Insertion → Remise → Total Delivered to Site; Prorata ve Insertion yoksa Remise Livré'nin üstünde, Total yok */
  const rowS=(rr,v,t,o)=>{ o=o||{}; ws.getRow(rr).height=48.6; st(cR+rr,{v,nf:PB,f:{size:o.buyuk?22:18,bold:true,color:o.kirmizi?{argb:"FFC00000"}:undefined},fill:ACIK}); ws.mergeCells(cN1+rr+":"+cN2+rr); st(cN1+rr,{v:t,f:{size:o.buyuk?24:18,bold:true,color:o.kirmizi?undefined:{argb:YESIL}},a:{horizontal:"left"}}); };
  let tR;
  if(H.tdYok){ const dR=H.ind?r+satirlar.length:null; if(dR) rowS(dR,-n2(H.ind),tt("Remise","Discount"),{kirmizi:true});
    tR=r+satirlar.length+(dR?1:0); rowS(tR,{formula:"SUM("+cR+ilk+":"+cR+(tR-1)+")",result:n2(H.genel)},tt("Livré sur chantier","Delivered to site"),{buyuk:true}); }
  else { const rLs=r+satirlar.length; rowS(rLs,{formula:"SUM("+cR+ilk+":"+cR+(rLs-1)+")",result:n2(H.toplam)},tt("Livré sur chantier","Delivered to site"),{buyuk:true});
    let q=rLs+1; const prR=H.pror?q++:null; if(prR) rowS(prR,{formula:cR+rLs+"*"+(H.pror.oran/100),result:n2(H.pror.tutar)},prorAd(H));
    const inR=H.opIns?q++:null; if(inR) rowS(inR,n2(H.ins),H.insAd);
    const dR=H.ind?q++:null; if(dR) rowS(dR,-n2(H.ind),tt("Remise","Discount"),{kirmizi:true});
    tR=q; rowS(tR,{formula:cR+rLs+(prR?"+"+cR+prR:"")+(inR?"+"+cR+inR:"")+(dR?"+"+cR+dR:""),result:n2(H.genel)},tt("Total livré sur chantier","Total Delivered to Site"),{buyuk:true}); }
  const opB=tR+1;
  H.op.forEach((o,k)=>{ const rr=opB+k; ws.getRow(rr).height=o[0].length>40?72:48.6; const sayi=typeof o[1]==="number";
    st(cR+rr,{v:sayi?(o[3]==="cam"?{formula:cR+ilk+"*0.02",result:n2(o[1])}:n2(o[1])):o[1],nf:sayi?PB:undefined,f:{size:18,bold:true},fill:ACIK}); ws.mergeCells(cN1+rr+":"+cN2+rr); st(cN1+rr,{v:o[0],f:{size:18,bold:true,color:{argb:YESIL}},a:{horizontal:"left"}}); });
  const rSon=opB+H.op.length-1;
  ws.mergeCells(cQ+rt+":"+cQ+rSon); st(cQ+rt,{v:tt("TOTAL HT","TOTAL\nexcl. VAT"),f:{size:24,bold:true},fill:ACIK});
  ws.getCell(cN1+rt).font={name:"Arial",size:18,bold:true,color:{argb:YESIL}};
  /* SOUM-SARTLAR2 (26.10.2026, Melih): Glossaire + Dimensions standard toplam bloğunun solundaki boşlukta (A…Tl sütunu, satır rt+1…rSon); panjur varsa tablier yükseklikleri
     Dimensions standard'da. Altta üst başlıklar ve bölümler (sartGruplar). Sertifika logoları (Présentation ARBOR arka kapağı) sayfanın en altında. */
  const SR=en?window.SOUM_SART_EN:window.SOUM_SART, vrVar=S.poz.some(p=>p.ozl.panjur), GZ=C("tl");
  const yG=(t,genis)=>Math.max(18,Math.ceil(String(t).length/genis)*17+5);
  const rh=k=>ws.getRow(k).height||15;
  const gSat=SR.glossaire.map(x=>[x[0],x[1]]), VRD=SR.dimensions.vr, dSat=SR.dimensions.m.concat(vrVar&&VRD.m.length?[{ters:VRD.bas}].concat(VRD.m.map(x=>["   "+x[0],x[1]])):[]);
  const KAL={name:"Calibri",size:11,bold:true,color:{argb:YESIL}}, NOR={name:"Calibri",size:11};
  const rich=(arr)=>({richText:arr.flatMap((x,i)=>{ const son=i<arr.length-1?"\n":""; return x.ters?[{text:x.ters[0],font:NOR},{text:x.ters[1]+son,font:KAL}]:[{text:x[0]+"  ",font:KAL},{text:x[1]+son,font:NOR}]; })}); /* SOUM-VR-DIM */
  const blokBas=(k,t,ana)=>{ ws.mergeCells("A"+k+":"+GZ+k); const c=ws.getCell("A"+k); c.value=t; c.font={name:"Arial",size:ana?14:12,bold:true,color:{argb:ana?"FFFFFFFF":YESIL}};
    c.fill={type:"pattern",pattern:"solid",fgColor:{argb:ana?"FF2B4714":ACIK}}; c.alignment={vertical:"middle",horizontal:"left",indent:1}; c.border=kenar; };
  const blokMetin=(k1,k2,arr)=>{ ws.mergeCells("A"+k1+":"+GZ+k2); const c=ws.getCell("A"+k1); c.value=rich(arr); c.alignment={vertical:"top",horizontal:"left",wrapText:true,indent:1}; c.border=kenar; };
  const g1=rt+1, gSon=rSon, gerekG=gSat.length*15+8, gerekD=dSat.length*15+8;
  let solaSigdi=false;
  if(gSon-g1>=3){ let k=g1+1, top=0; while(k<gSon-1&&top<gerekG){ top+=rh(k); k++; } const gBit=k-1;
    let dTop=0; for(let q=k+1;q<=gSon;q++) dTop+=rh(q);
    if(top>=gerekG&&dTop>=gerekD*0.8){ blokBas(g1,tt("GLOSSAIRE","GLOSSARY"),true); blokMetin(g1+1,gBit,gSat); blokBas(gBit+1,SR.dimensions.t,false); blokMetin(gBit+2,gSon,dSat); solaSigdi=true; } }
  let r2=rSon+1;
  const baslik=(t,alt)=>{ ws.mergeCells("A"+r2+":"+LAST+r2); const c=ws.getCell("A"+r2); c.value=t; c.font={name:"Arial",size:alt?13:15,bold:true,color:{argb:alt?YESIL:"FFFFFFFF"}};
    c.fill={type:"pattern",pattern:"solid",fgColor:{argb:alt?ACIK:"FF2B4714"}}; c.alignment={vertical:"middle",horizontal:"left",indent:1}; c.border=kenar; ws.getRow(r2).height=alt?22:26; r2++; };
  const madde=(t)=>{ ws.mergeCells("A"+r2+":"+LAST+r2); const c=ws.getCell("A"+r2); c.value="•  "+t; c.font={name:"Calibri",size:12}; c.alignment={vertical:"top",horizontal:"left",wrapText:true,indent:1};
    c.border={left:ince,right:ince}; ws.getRow(r2).height=yG(t,Math.round(190*oran)); r2++; };
  if(!solaSigdi){ baslik(tt("GLOSSAIRE","GLOSSARY")); ws.mergeCells("A"+r2+":"+LAST+r2); const c=ws.getCell("A"+r2); c.value=rich(gSat); c.alignment={vertical:"top",wrapText:true,indent:1}; c.border=kenar; ws.getRow(r2).height=gerekG; r2++;
    baslik(SR.dimensions.t,true); ws.mergeCells("A"+r2+":"+LAST+r2); const d=ws.getCell("A"+r2); d.value=rich(dSat); d.alignment={vertical:"top",wrapText:true,indent:1}; d.border=kenar; ws.getRow(r2).height=gerekD; r2++; }
  sartGruplar().forEach(g=>{ baslik(g.t); g.b.forEach(b=>{ baslik(b.t,true); b.m.forEach(madde); }); });
  for(let k=1;k<=NL;k++){ const x=ws.getCell(r2-1,k); x.border=Object.assign({},x.border||{},{bottom:ince}); }
  ws.getRow(r2).height=8; r2++;
  ws.mergeCells("A"+r2+":"+LAST+r2); ws.getRow(r2).height=62*oran;
  const sert=wb.addImage({base64:window.SOUM_IMG.sertifika,extension:"jpeg"}); ws.addImage(sert,{tl:{col:1.2,row:r2-1+0.1},ext:{width:1150*oran,height:102*oran}}); r2++;
  const rEnd=r2-1;
  ws.pageSetup.printArea="A$1:"+LAST+"$"+rEnd;
  /* Proje Notu */
  const pn=wb.addWorksheet("Proje Notu"); pn.getColumn(1).width=24; pn.getColumn(2).width=60; pn.getColumn(4).width=4; pn.getColumn(5).width=90;
  pn.getCell("A1").value="PROJE NOTU — "+$("f_proje").value; pn.getCell("A1").font={bold:true,size:14,color:{argb:YESIL}};
  PN.filter(x=>x[1]!=="pn_rev"||$("f_revize").value==="1").forEach((x,k)=>{ const a=pn.getCell(k+3,1), b=pn.getCell(k+3,2); a.value=x[0]; b.value=($(x[1])||{}).value||""; a.font={bold:true}; [a,b].forEach(q=>{ q.border=kenar; q.alignment={vertical:"top",wrapText:true}; }); });
  pn.getCell("E2").value="Müşteriye bildirilecek notlar - Mail'de eklenecek bilgiler"; pn.getCell("E2").font={bold:true,color:{argb:YESIL}};
  const uy=pn.getCell("E3"); uy.value=PN_UYARI; uy.font={bold:true,color:{argb:"FFB00020"}}; uy.alignment={wrapText:true,vertical:"top"}; uy.border=kenar;
  const pnn=String($("pn_notlar").value||"").split(/\n+/).filter(x=>x.trim()); pnn.forEach((t,k)=>{ const q=pn.getCell(k+4,5); q.value=t.trim(); q.alignment={wrapText:true,vertical:"top"}; q.border=kenar; });
  { pn.getColumn(7).width=70; const g=pn.getCell("G2"); g.value="Teklifle ilgili bildirilmesi gereken notlar"; /* SOUM-261127-MKB13 */ g.font={bold:true,color:{argb:YESIL}}; String(($("pn_etut")||{}).value||"").split(/\n+/).filter(x=>x.trim()).forEach((t,k)=>{ const q=pn.getCell(k+3,7); q.value=t.trim(); q.alignment={wrapText:true,vertical:"top"}; q.border=kenar; }); } /* SOUM-ETUT */
  { const T=(S.termin||[]).filter(r=>(r.bolge||"yd1")===($("f_bolge").value==="fr"?"yd1":"yd2")); let rr=PN.length+5;
    const th=pn.getCell(rr,1); th.value="Termin (hafta) — Ürün Fiyatlandırma, "+($("f_bolge").value==="fr"?"Yurt Dışı 1":"Yurt Dışı 2"); th.font={bold:true,color:{argb:YESIL}}; rr++;
    T.forEach(r=>{ const a=pn.getCell(rr,1), b=pn.getCell(rr,2); a.value=r.aralik||""; b.value="68p/78t/78a içeren: "+(r.ic_68||"–")+" · Numune (std. cam): "+(r.numune||"–")+" · Std. dışı cam: "+(r.std_disi||"–"); [a,b].forEach(q=>{ q.border=kenar; q.alignment={vertical:"top",wrapText:true}; }); rr++; }); }
  const gA=Math.max(pnn.length+6,12), gB=gA+22; pn.getCell(gA-1,5).value="Görsel alanı"; pn.getCell(gA-1,5).font={bold:true,color:{argb:YESIL}}; pn.mergeCells(gA,5,gB,5); pn.getCell(gA,5).border=kenar;
  /* Uw ve Sw-TLw */
  const uwS=wb.addWorksheet("Uw"), swS=wb.addWorksheet("Sfw-Tlw");
  const hdr=(sh,arr,r)=>arr.forEach((t,i)=>{ const q=sh.getCell(r,i+1); q.value=t; q.font={bold:true,color:{argb:"FFFFFFFF"}}; q.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF16324F"}}; q.alignment={horizontal:"center",vertical:"middle",wrapText:true}; q.border=kenar; });
  uwS.getCell("A1").value=tt("NOTE DE CALCUL PERFORMANCE THERMIQUE Uw (EN ISO 10077-1)","THERMAL PERFORMANCE CALCULATION Uw (EN ISO 10077-1)"); uwS.getCell("A1").font={bold:true,size:13};
  swS.getCell("A1").value=tt("NOTE DE CALCUL PERFORMANCE THERMIQUES Sw et Tlw","SOLAR FACTOR AND LIGHT TRANSMISSION CALCULATION Sfw and Tlw"); swS.getCell("A1").font={bold:true,size:13};
  hdr(uwS,[tt("N° de chassis","Window ref."),"Seri",tt("A-Largeur (m)","A-Width (m)"),tt("B-Hauteur (m)","B-Height (m)"),"Df","Bini","Ag","Ug","Af","Uf","lg","Ψg","Aw","Uw","Adet","Uw × Adet"],3);
  hdr(swS,[tt("N° de chassis","Window ref."),"Seri",tt("A-Largeur (m)","A-Width (m)"),tt("B-Hauteur (m)","B-Height (m)"),"Df","Bini","Ag","Sfg","Tlg","Af","Aw","Sff","σ = Ag/Aw","Sfw","Tlw","Adet","Sw × Adet","Tlw × Adet"],3);
  S.poz.forEach((p,i)=>{ const r=4+i, G=seriGeo(p.seri), psi=S.psi!=null?S.psi:G.p2;
    const A=p.L/1000, B=p.H/1000, Ag=(A-2*G.df)*(B-2*G.df), Aw=A*B, Af=Aw-Ag, lg=2*((A-2*(G.df-G.bi))+(B-2*(G.df-G.bi)));
    const uw=G.uf!=null&&p.ug!=null&&psi!=null?(Ag*p.ug+Af*G.uf+lg*psi)/Aw:null;
    const vals=[p.kod,p.seri,A,B,G.df,G.bi,{formula:`(C${r}-2*E${r})*(D${r}-2*E${r})`,result:Ag},p.ug,{formula:`C${r}*D${r}-G${r}`,result:Af},G.uf,{formula:`2*((C${r}-2*(E${r}-F${r}))+(D${r}-2*(E${r}-F${r})))`,result:lg},psi,{formula:`C${r}*D${r}`,result:Aw},
      {formula:`(G${r}*H${r}+I${r}*J${r}+K${r}*L${r})/M${r}`,result:uw},p.F,{formula:`N${r}*O${r}`,result:uw!=null?uw*(p.F||0):null}];
    vals.forEach((v,k)=>{ const q=uwS.getCell(r,k+1); q.value=v; q.border=kenar; if(k>=2) q.numFmt=k===14?"0":"0.000"; });
    const tl=p.tl!=null?p.tl/100:null, sw=p.sg!=null?p.sg*Ag/Aw:null, tlw=tl!=null?tl*Ag/Aw:null;
    const v2=[p.kod,p.seri,A,B,G.df,G.bi,{formula:`(C${r}-2*E${r})*(D${r}-2*E${r})`,result:Ag},p.sg,tl,{formula:`K${r}-G${r}`,result:Af},{formula:`C${r}*D${r}`,result:Aw},0,{formula:`G${r}/K${r}`,result:Ag/Aw},
      {formula:`(H${r}*G${r}+L${r}*J${r})/K${r}`,result:sw},{formula:`M${r}*I${r}`,result:tlw},p.F,{formula:`N${r}*P${r}`,result:sw!=null?sw*(p.F||0):null},{formula:`O${r}*P${r}`,result:tlw!=null?tlw*(p.F||0):null}];
    v2.forEach((v,k)=>{ const q=swS.getCell(r,k+1); q.value=v; q.border=kenar; if(k>=2) q.numFmt=k===15?"0":"0.000"; }); });
  const rs=4+S.poz.length;
  uwS.getCell(rs+1,13).value="Uw Moyenne"; uwS.getCell(rs+1,13).font={bold:true}; uwS.getCell(rs+1,14).value={formula:`SUM(P4:P${rs-1})/SUM(O4:O${rs-1})`}; uwS.getCell(rs+1,14).numFmt="0.00"; uwS.getCell(rs+1,14).font={bold:true};
  swS.getCell(rs+1,13).value="Moyenne"; swS.getCell(rs+1,13).font={bold:true}; swS.getCell(rs+1,14).value={formula:`SUM(Q4:Q${rs-1})/SUM(P4:P${rs-1})`}; swS.getCell(rs+1,15).value={formula:`SUM(R4:R${rs-1})/SUM(P4:P${rs-1})`}; [14,15].forEach(k=>{ swS.getCell(rs+1,k).numFmt="0.000"; swS.getCell(rs+1,k).font={bold:true}; });
  uwS.getCell(rs+3,1).value="Df/Bini/Uf: Ürün Konfigürasyonu seri tablosu · Ψg: "+(S.psi!=null?"Pencad raporu (Warm Edge)":"seri tablosu")+" · Ug: Cam Listesi"; swS.getCell(rs+3,1).value="Sff = 0 (kasadan güneş kazancı yok sayılır) · Sfg, Tlg: Cam Listesi";
  [uwS,swS].forEach(sh=>{ sh.getColumn(1).width=20; for(let k=2;k<=18;k++) sh.getColumn(k).width=11; }); uwS.getColumn(16).hidden=true; uwS.getColumn(6).hidden=true; swS.getColumn(6).hidden=true; swS.getColumn(17).hidden=true; swS.getColumn(18).hidden=true; /* SOUM-PERF-PDF3: × Adet sütunları Excel'de gizli */
  const buf=await hucreyeResim(await wb.xlsx.writeBuffer(),HC);
  const yy=tar.toISOString().slice(2,10).replace(/-/g,"");
  const ad=("Excel_"+(S.baslik[1]||$("f_proje").value)+"_"+(S.baslik[0]||$("f_firma").value)+"_"+yy+(DIL()==="en"?(window.SOUM_DE?"_DE":"_EN"):"")).replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g,"_")+".xlsx";
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})); a.download=ad; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000);
  window._SON_EXCEL={ad,buf};
  if(!window.SOUM_DE) arsivKaydet(ad,buf,tar); /* SOUM-ARSIV */ /* SOUM-261209-MKB55-DE: Almanca kopya arşive ayrıca yazılmaz (aynı teklif) */
  /* müşteri adresi musteri_firma'ya (yeniden kullanım için) */
  const ma=$("f_madres").value.trim(); if(S.firma&&ma&&ma!==(S.firma.adres||"")){ try{ await SB.rpc("musteri_adres_yaz",{p_id:S.firma.id,p_adres:ma}); S.firma.adres=ma; }catch(e){} }
  durum("Excel indirildi: <b>"+esc(ad)+"</b>","ok");
  }catch(e){ console.error(e); durum("Excel hatası: "+esc(e.message||e),"hata"); }
}
function parAd(s){ s=String(s||"").trim(); if(!s) return ""; const p=s.split(/\s+/); return p.length>1?p.slice(0,-1).join(" ")+" "+p[p.length-1].toLocaleUpperCase("tr-TR"):s; }

const ANTET_EN=["ARBOR Windows Ltd","206 Colourworks, 22-24 Ashwin Street, London E8 3DL / UK","T: +44 20 8075 6690  /  enquiries@arborwindows.co.uk","www.arborwindows.co.uk"]; /* SOUM-EN: arborwindows.co.uk iletişim sayfası */
const ANTET_DE=["ARBOR SAS Büro Deutschland","Kopernikusstraße 21, 50126 Bergheim / DEUTSCHLAND","T: +49 (0)162 189 45 47","www.holzfenstertueren.de"]; /* SOUM-261209-MKB55-DE: Melike Başaran imzasındaki Büro Deutschland */
const antet=()=>DIL()==="en"?(window.SOUM_DE?ANTET_DE:ANTET_EN):ANTET;
const ANTET=["ARBOR SAS","16 Rue Séjourné 94000 Créteil / FRANCE","SIRET: 834 761 769 00027  /  TVA: FR41 834 761769","T: +33 (0) 1 43 77 56 36  /  www.arborfenetres.fr"];

/* ---------------- olaylar ---------------- */
/* SOUM-KLASOR2 (20.10.2026, Melih): OneDrive/Claude Proje kısıtı kaldırıldı — herkes kendi bilgisayarından proje klasörünü seçer.
   Chrome/Edge: showDirectoryPicker (id ile son konum hatırlanır, ilk açılış Belgeler); diğer tarayıcılar: <input webkitdirectory>. Alt klasörler dahil PDF/Excel toplanır. */
async function klasorTopla(dir,yol,out){ for await (const [n,h] of dir.entries()){ if(h.kind==="directory"){ if(!/^[_.]/.test(n)) await klasorTopla(h,yol+n+"/",out); }
  else if(/\.(pdf|xlsx?|xlsm)$/i.test(n)){ const f=await h.getFile(); try{ Object.defineProperty(f,"webkitRelativePath",{value:yol+n}); }catch(x){} out.push(f); } } return out; }
async function klasorSec(){
  if(!window.showDirectoryPicker){ $("inKlasor").click(); return; }
  let h; try{ h=await window.showDirectoryPicker({id:"soumproje",mode:"read",startIn:"documents"}); }catch(e){ return; }
  S.dosya=[]; dosyaCiz(); durum("Klasör okunuyor…");
  try{ const fs=await klasorTopla(h,h.name+"/",[]); dosyaEkle(fs); $("kokDurum").textContent="Seçili klasör: "+h.name;
    durum(fs.length?fs.length+" dosya bulundu. Kullanımları kontrol edip <b>Oku</b>'ya basınız.":"Klasörde PDF/Excel dosyası bulunamadı.",fs.length?"":"uyari"); }
  catch(e){ durum("Klasör okunamadı: "+esc(e.message||e),"hata"); } }
/* SOUM-YD-SECIM (17.11.2026, Melike Başaran talebi, Melih onayı): yeni teklif öncesi YD1/YD2 "Teklif Bekleniyor" proje seçimi (RPC soum_yd_bekleyen);
   seçilen satır Proje ismi/Şirket/ilgili alanlarını doldurur ve arşive yd_satir_id olarak yazılır. Seçim tıklaması klasör seçiciyi de açar (kullanıcı hareketi korunur). */
S.ydSec=null; S.ydIdK=null;
/* SOUM-261203-YDZORUNLU (03.12.2026, Melih): teklif sıfırdan oluşturulamaz; her kayıt/okuma/Excel bir YD1/YD2 satırına bağlı olmalı (seçim ya da arşivden açılan kaydın yd_satir_id'si). */
function ydId(){ return (S.ydSec&&S.ydSec.id)||S.ydIdK||null; }
function ydZorunlu(){ if(ydId()) return true; durum("Teklif yalnız YD Satış 1/2'deki bir proje satırı için hazırlanabilir. Açılan listeden projeyi seçiniz; listede yoksa önce YD Satış formunda proje satırını açtırınız.","hata"); ydSecAc(); return false; }
/* SOUM-261118-NGKORU (18.11.2026, Melike Başaran): kayıtlı/devam eden formda (pozlar dolu) aynı proje yeniden seçilirse (ör. Pencad'i yeniden okumak için) not görselleri, Sayım ve Proje bilgileri silinmez;
   yalnız yeni ya da farklı proje seçiminde sıfırlanır. YD seçimi Formu kaydet JSON'una (ydSec) girer, Formu aç ile geri gelir. */
function ydSifir(id){ const ayni=((S.poz&&S.poz.length)||(S.kaynak&&S.kaynak.pnSadece))&&(S.ydSec?String(S.ydSec.id)===String(id):true); /* SOUM-261130-MKB19 */ if(ayni) return; S.kf=null; S.kfSon={}; /* SOUM-261210-MKB54-MONT */ S.sayim=[]; S.notGorsel={notlar:[],etut:[]}; S.camSecim=null; try{ csCiz(); }catch(e){} /* SOUM-261130-MKB20 */ }
async function ydSecAc(){
  let L=[]; try{ const q=await SB.rpc("soum_yd_bekleyen"); if(!q.error) L=q.data||[]; }catch(e){}
  const ov=document.createElement("div"); ov.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;z-index:10003";
  ov.innerHTML='<div style="background:#fff;border-radius:10px;padding:14px 16px;width:min(820px,95vw);max-height:85vh;display:flex;flex-direction:column"><div style="display:flex;align-items:center;margin-bottom:8px"><b>Teklif hazırlanacak proje (Teklif Bekleniyor)</b><span style="flex:1"></span><button type="button" data-x style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div>'
   +'<input data-q placeholder="Proje, müşteri…" style="padding:6px 8px;border:1px solid #cdd6df;border-radius:6px;margin-bottom:8px;font:inherit"><div data-l style="overflow:auto;flex:1"></div>'
   +'<div class="mini" style="margin-top:8px">Proje listede yoksa önce YD Satış 1/2 formunda proje satırını açtırınız; teklif sıfırdan oluşturulamaz.</div></div>'; /* SOUM-261203-YDZORUNLU */
  document.body.appendChild(ov); const kap=()=>ov.remove(); ov.querySelector("[data-x]").onclick=kap;
  const q=ov.querySelector("[data-q]"), Lel=ov.querySelector("[data-l]");
  const ciz=()=>{ const w=nrmTxt(q.value).split(" ").filter(Boolean); const M=L.filter(r=>{ const t=nrmTxt([r.blok,r.proje,r.musteri].join(" ")); return w.every(k=>t.includes(k)); });
    Lel.innerHTML=M.length?'<table style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr style="text-align:left;background:#f2f5f8"><th style="padding:4px">Blok</th><th>Proje</th><th>Müşteri</th><th></th></tr></thead><tbody>'+M.map(r=>'<tr style="border-top:1px solid #e3e8ee"><td style="padding:4px">'+esc(r.blok)+'</td><td>'+esc(r.proje||"")+'</td><td>'+esc(r.musteri||"")+'</td><td style="text-align:right"><button type="button" class="btn2" data-s="'+r.id+'">Seç</button></td></tr>').join("")+'</tbody></table>':'<div class="mini">"Teklif Bekleniyor" durumunda proje yok.</div>';
    Lel.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ ydSifir(b.dataset.s); S.ydSec=L.find(r=>String(r.id)===b.dataset.s)||null; S.ydIdK=null; ngCiz(); kap(); kfAc(true); /* SOUM-261118-NGKORU */ /* SOUM-KESIF-FORM */ }); };
  q.oninput=ciz; ciz(); q.focus();
}
$("btnKlasor").onclick=ydSecAc; $("btnKlasorSec").onclick=()=>{ try{ if(S.pbYaz) S.pbYaz(); }catch(e){} klasorSec(); }; $("btnPbKaydet").onclick=async()=>{ if(S.pbKaydet) await S.pbKaydet(); else await formKaydet({pb:1}); }; /* SOUM-261202-MKB39 */
$("btnKesifForm").onclick=()=>kfAc(false,"pb",1); /* SOUM-KESIF-FORM */ $("btnSayim").onclick=()=>kfAc(false,"sayim",1); setTimeout(()=>{ const k=$("kfInline"); if(k&&!k.firstChild) kfAc(false); },0); /* SOUM-261120-MKB2-KF */ /* SOUM-261118-SAYIM */
$("inKlasor").onchange=e=>{ S.dosya=[]; const fs=[...e.target.files].filter(f=>!/(^|\/)[_.][^\/]*\//.test(f.webkitRelativePath||"")); dosyaEkle(fs); const r=(fs[0]&&fs[0].webkitRelativePath||"").split("/")[0]; $("kokDurum").textContent=r?"Seçili klasör: "+r:""; durum(fs.length+" dosya bulundu. Kullanımları kontrol edip <b>Oku</b>'ya basınız."); };
/* SOUM-PN-ZORUNLU (16.11.2026, Melike Başaran): Excel / PDF / Uw / Sfw – Tlw / Etüt Tutanak indirilmeden önce 6 · Proje Notu'ndaki görünen tüm alanlar dolu olmalı (uygulanmıyorsa "-" yazılır). */
function pnEksik(){ try{ notDoldur(); }catch(e){} const a=$("pnAlan"), k=a&&a.closest(".kart"); if(!k) return [];
  if(!k.dataset.pnz){ k.dataset.pnz=1; k.addEventListener("input",e=>{ if(e.target&&e.target.style) e.target.style.outline=""; }); }
  return [...k.querySelectorAll("input,textarea")].filter(e=>e.offsetParent!==null&&!String(e.value||"").trim()); }
function pnKapi(f){ return function(){ if(S.poz.length){ const L=pnEksik(); if(L.length){ L.forEach(e=>e.style.outline="2px solid #b00020");
  const ad=L.map(e=>{ const l=document.querySelector('label[for="'+e.id+'"]'); return l?l.textContent.trim():e.id; });
  durum("İndirmeden önce 6 · Proje Notu'ndaki tüm alanlar doldurulmalı (uygulanmıyorsa \"-\" yazınız). Boş: "+ad.map(esc).join(", "),"hata");
  alert("İndirmeden önce 6 · Proje Notu'ndaki tüm alanlar doldurulmalı (uygulanmıyorsa \"-\" yazınız).\n\nBoş alanlar: "+ad.join(", "));
  L[0].scrollIntoView({block:"center"}); L[0].focus(); return; } } return f.apply(this,arguments); }; }
/* SOUM-261207-PCAPI (07.12.2026, Melih): "PenCAD'den rapor üret" — Pencad sipariş no ile PenCAD API'den (edge pencad-api, islem:"rapor") siparişin en yeni teklifi okunur;
   Pencad "Rapor" PDF'i ile aynı yerleşimde (poz no / ölçü / Arbor/seri / kod; Alan, Ağaç Türü, Cam, Açılım, Panjur, Açıklama; Fiyat-Adet-Tutar; çizim; TOPLAM, Doğrama Adeti, Toplam Alan)
   PDF üretilir, "Rapor (Pencad)" olarak dosyalara eklenir (Formu kaydet'te Pencad raporları arasında saklanır) ve Detaylı Rapor seçili değilse Oku kendiliğinden çalışır.
   Kısıt (ABT API): kalemlerin stok adları gelmediği için Detaylı Rapor malzeme listesi yok; Panjur Var/Yok malzeme türünden (materialID 135/921);
   butonlu/motorlu panjur, sineklik ve havalandırma bilgisi yok. Kombine pozun parçaları ayrı poz olarak yazılır (aynı poz no). */
const PCAPI={W:594.96,H:814.08,PANJUR:[135,921]};
const pcTr=(v,d)=>(+v||0).toLocaleString("tr-TR",{minimumFractionDigits:d,maximumFractionDigits:d});
const pcEur=v=>"€"+pcTr(v,2);
const pcTarih=s=>{ if(!s) return ""; const d=new Date(s); return isNaN(d)?String(s):d.toLocaleDateString("tr-TR"); };
const pcMik=v=>{ const r=Math.round((+v||0)*100)/100; return String(r).replace(".",","); };
async function pcSvgPng(svg){ if(!svg||typeof document==="undefined") return null;
  let s=String(svg); const tag=(/<svg[^>]*>/i.exec(s)||[""])[0]; let w=0,h=0;
  const vb=/viewBox\s*=\s*"([^"]+)"/i.exec(tag); if(vb){ const a=vb[1].trim().split(/[\s,]+/).map(Number); if(a[2]>0&&a[3]>0){ w=a[2]; h=a[3]; } }
  if(!w){ const ww=/\swidth\s*=\s*"([\d.]+)(px)?"/i.exec(tag), hh=/\sheight\s*=\s*"([\d.]+)(px)?"/i.exec(tag); if(ww&&hh){ w=+ww[1]; h=+hh[1]; } }
  if(!w){ w=800; h=600; }
  const sc=Math.min(6,1800/Math.max(w,h)), W=Math.max(1,Math.round(w*sc)), H=Math.max(1,Math.round(h*sc));
  let t2=tag.replace(/\swidth\s*=\s*"[^"]*"/i,"").replace(/\sheight\s*=\s*"[^"]*"/i,"").replace(/<svg/i,'<svg width="'+W+'" height="'+H+'"'+(vb?'':' viewBox="0 0 '+w+' '+h+'"'));
  if(!/xmlns\s*=/.test(t2)) t2=t2.replace(/<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');
  s=s.replace(tag,t2);
  const u=URL.createObjectURL(new Blob([s],{type:"image/svg+xml"}));
  try{ const im=new Image(); await new Promise((ok,no)=>{ im.onload=ok; im.onerror=()=>no(new Error("çizim açılamadı")); im.src=u; });
    const c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,W,H); g.drawImage(im,0,0,W,H);
    return {u:c.toDataURL("image/png"),w:W,h:H}; } finally{ URL.revokeObjectURL(u); } }
async function pcPdf(R,ortam){ ortam=ortam||{};
  if(!ortam.jsPDF) await pdfvHazir();
  const jsPDF=ortam.jsPDF||window.jspdf.jsPDF, F=ortam.font||window.ARB_PDF_FONT, PW=PCAPI.W, PH=PCAPI.H;
  const d=new jsPDF({unit:"pt",format:[PW,PH],orientation:"portrait",compress:true});
  d.addFileToVFS("ArbR.ttf",F.r); d.addFont("ArbR.ttf","ArbPdf","normal"); d.addFileToVFS("ArbB.ttf",F.b); d.addFont("ArbB.ttf","ArbPdf","bold");
  const o=R.siparis||{}, q=R.teklif||{}, no=String(o.orderNo||""), now=new Date(), ts=now.toLocaleDateString("tr-TR")+" "+now.toTimeString().slice(0,5);
  d.setProperties({title:"Rapor_PenCAD_"+no});
  const T=(s,x,y,sz,b,al)=>{ s=String(s==null?"":s); if(!s) return; d.setFont("ArbPdf",b?"bold":"normal"); d.setFontSize(sz); d.setTextColor(0); d.text(s,x,y,al?{align:al}:undefined); };
  const sayfaBas=()=>{ T(ts,24,22,8); T("Selectron Elektrokimya San. ve Tic. Ltd. Şti. - "+no,252,22,8); };
  sayfaBas();
  T("Selectron Elektrokimya San. ve Tic. Ltd. Şti.",162,90,12,1);
  T("Atatürk Bulvarı Köstemir Cad. No: 74/ P.K. 34570 Silivri Istanbul/Turkey",151,101,9);
  T("www.arbor.com.tr-satis@arbor.com.tr",219,122,9);
  T("PenCAD API · teklif #"+(q.id||"")+" · "+pcTarih(q.createDate)+(q.priceListName?" · "+q.priceListName:""),38,142,7);
  T(no,515,163,14,1);
  T((o.customer&&o.customer.name)||"-",38,179,9,1); T(o.projectName||"-",38,190,9,1);
  T("Teklif/Sipariş",249,187,14,1); T("Sipariş Tarihi: "+pcTarih(o.orderDate),409,185,9,1);
  /* SOUM-261207-PCAPI-KOMBINE: kombine pozun parçaları (aynı poseNo, partNo 2+) tek poz: tutar/birim fiyat toplamı, adlar birleşik, çizim 1. parçanın (bütünü gösterir); ölçü tahmini — hepsi aynı yükseklikte ise genişlik toplamı; hepsi aynı genişlikte ise farklı yükseklikler üst üste; değilse en yüksek parça + yandakiler */
  const GR={}; (q.poses||[]).forEach(p=>{ (GR[p.poseNo]=GR[p.poseNo]||[]).push(p); });
  const POZ=Object.keys(GR).map(Number).sort((a,b)=>a-b).map(k=>{ const a=GR[k].slice().sort((x,y)=>x.partNo-y.partNo), p0=a[0]; if(a.length===1) return p0;
    const ws=a.map(x=>+x.width||0), hs=a.map(x=>+x.height||0); let W,H;
    if(hs.every(h=>h===hs[0])){ W=ws.reduce((t,v)=>t+v,0); H=hs[0]; }
    else if(ws.every(w=>w===ws[0])){ const dh=[...new Set(hs)]; H=dh.reduce((t,v)=>t+v,0); W=ws[0]*Math.max(1,Math.round(a.length/dh.length)); }
    else { const mh=Math.max(...hs), ana=a.filter(x=>+x.height===mh), yan=a.filter(x=>+x.height!==mh); const yh=yan.reduce((t,x)=>t+(+x.height||0),0);
      W=ana.reduce((t,x)=>t+(+x.width||0),0)+(yh>mh*1.02?yan.reduce((t,x)=>t+(+x.width||0),0):Math.max(0,...yan.map(x=>+x.width||0))); H=mh; }
    if(+p0.combinedWidth>0&&+p0.combinedHeight>0){ W=+p0.combinedWidth; H=+p0.combinedHeight; } /* SOUM-261210-PCAPI-ABT: ABT birleşik dış ölçü (combinedWidth/Height; ara kayıt payı dahil, 11525 poz 9/19 +80 mm) — varsa tahmin yerine */
    const adlar=[...new Set(a.map(x=>String(x.name||"").trim()).filter(Boolean))];
    return Object.assign({},p0,{width:W,height:H,name:adlar.join(","),unitPrice:a.reduce((t,x)=>t+(+x.unitPrice||0),0),amount:a.reduce((t,x)=>t+(+x.amount||0),0),
      mats:[...new Set([].concat(...a.map(x=>x.mats||[])))],hasShutter:a.some(x=>x.hasShutter===true)?true:(a.every(x=>x.hasShutter===false)?false:null),shutterType:a.map(x=>x.shutterType).find(Boolean)||null,shutterControl:a.map(x=>x.shutterControl).find(Boolean)||null,items:[].concat(...a.map(x=>x.items||[])),openings:[...new Set(a.map(x=>String(x.openings||"").trim()).filter(Boolean))].join(", "),
      remarks:[...new Set(a.map(x=>String(x.remarks||"").trim()).filter(Boolean))].join(" / "),kombine:a.length}); });
  let Y=206, adetTop=0, alanTop=0; const gorPoz=new Set();
  for(const p of POZ){
    let img=null; try{ img=ortam.img?ortam.img(p):await pcSvgPng(p.image); }catch(e){ img=null; }
    const piece=+p.piece||1, alan=(+p.width||0)*(+p.height||0)/1e6*piece; alanTop+=alan;
    if(!gorPoz.has(p.poseNo)){ gorPoz.add(p.poseNo); adetTop+=piece*(p.kombine||1); } /* Pencad Doğrama Adeti kombine parçaları ayrı sayar (11525: 7.366) */
    const lab=[["Alan:",alan.toFixed(3)+" m²"],["Ağaç Türü:",p.woodType||p.frameColor||""],["Cam:",String(p.glass||"").trim()],["Açılım:",String(p.openings||"").trim()],
      ["Panjur:",(typeof p.hasShutter==="boolean"?p.hasShutter:(p.mats||[]).some(m=>PCAPI.PANJUR.includes(+m)))?"Var":"Yok"]/* SOUM-261210-PCAPI-ABT: hasShutter (yoksa malzeme türü) */,["Açıklama:",String(p.remarks||"").trim()]].filter(l=>l[1]);
    d.setFont("ArbPdf","normal"); d.setFontSize(10);
    const L=lab.map(l=>[l[0],d.splitTextToSize(l[1],104)]), nSat=L.reduce((a,l)=>a+l[1].length,0);
    const iW=178, iH=img?Math.min(190,iW*img.h/img.w):0, BH=Math.max(176,62+nSat*12,52+iH+8);
    if(Y+BH>PH-40){ d.addPage([PW,PH],"portrait"); sayfaBas(); Y=38; }
    d.setDrawColor(70,70,70); d.setLineWidth(0.75); d.rect(28,Y,539,BH); d.line(28,Y+44,567,Y+44); d.line(224,Y+44,224,Y+BH); d.line(405,Y,405,Y+BH);
    T(p.poseNo,53,Y+13,12,1);
    T((+p.width||0)+"mm x "+(+p.height||0)+"mm("+alan.toFixed(3)+" m²)",85,Y+27,9,1);
    T((p.brand||"Arbor")+"/"+(p.system||""),292,Y+32,9,1);
    T("Fiyat",445,Y+32,9,1,"right"); T("Adet",482,Y+32,9,1,"right"); T("Tutar",562,Y+32,9,1,"right"); /* SOUM-261207-PCAPI-SUTUN: sağa yaslı, aralarında ≥9 pt (bitişik yazılar tek öğe okunuyordu) */
    T(String(p.name||"").slice(0,34),41,Y+40,9,1);
    let ly=Y+60; L.forEach(([k,v])=>{ T(k,295,ly,10,1,"right"); v.forEach(s=>{ T(s,297,ly,10); ly+=12; }); });
    const py=Y+44+Math.round((BH-44)/2);
    T(pcEur(p.unitPrice),445,py,10,0,"right"); T(String(piece),482,py,10,0,"right"); T(pcEur(p.amount!=null?p.amount:(+p.unitPrice||0)*piece),562,py,10,0,"right");
    if(img){ const w=img.w>=img.h*iW/iH?iW:iH*img.w/img.h; d.addImage(img.u,"PNG",36+(iW-w)/2,Y+50,w,iH); }
    Y+=BH+12;
  }
  /* Özet Extra Malzemeler — SOUM-261207-MKB53-EKSTRA (07.12.2026, Melike Başaran): yalnız siparişin ekstraları (q.extras = Pencad'de seçilen ekstralar; gerçek Pencad Rapor'uyla tutar eşleşmesi 4/4, 8/8, 6/6). Pozların showSeparately aksesuarları ekstra sayılmaz. */
  const ex=[]; [{piece:1,items:q.extras||[]}].forEach(p=>(p.items||[]).forEach(i=>{ const k=i.stockNo||("#"+i.stockID), pr=+i.netPrice||+i.price||0; let e=ex.find(z=>z.k===k&&Math.abs(z.f-pr)<1e-6);
    if(!e) ex.push(e={k,ad:i.stockName||"",b:i.unit||"",f:pr,m:0,t:0}); const n=+p.piece||1; e.m+=(+i.quantity||0)*n; e.t+=(+i.amount||0)*n; }));
  const gerek=(ex.length?40+ex.length*12:0)+80;
  if(Y+gerek>PH-40){ d.addPage([PW,PH],"portrait"); sayfaBas(); Y=38; }
  if(ex.length){ Y+=10; T("Özet Extra Malzemeler",250,Y,8.2,1); Y+=12;
    [["Stok No",50],["Stok Adı",178],["Miktar",300],["Birim",339],["Fiyat",375],["Tutar",419],["İndirim",464],["Net Fiyat",510]].forEach(([s,x])=>T(s,x,Y,8.2,1)); Y+=12;
    ex.forEach(e=>{ T(e.k,48,Y,8.2); T(String(e.ad||e.k).slice(0,30),152,Y,8.2); T(pcMik(e.m),309,Y,8.2); T(e.b,345,Y,8.2); T(pcEur(e.f),372,Y,8.2); T(pcEur(e.t),412,Y,8.2); T("0",477,Y,8.2); T(pcEur(e.t),511,Y,8.2); Y+=12; });
    T("Toplam : "+pcEur(ex.reduce((a,e)=>a+e.t,0)),466,Y,8.2,1); Y+=14; }
  Y+=6;
  const net=+q.netAmount>0?+q.netAmount:POZ.reduce((a,p)=>a+(+p.amount||0),0)+ex.reduce((a,e)=>a+e.t,0), brt=+q.totalAmount||0; /* SOUM-261210-PCAPI-ABT: netAmount/taxRate ABT'den */ /* totalAmount KDV dahil (11525: 9.986.551,89 × 1,2) */
  T("TOPLAM:",414,Y,8.2,1); T(pcEur(net),512,Y,8.2);
  if(brt>net+0.01){ T("KDV ("+(+q.taxRate>0?+q.taxRate:Math.round((brt/net-1)*100))+"%):",400,Y+22,8.2,1); T(pcEur(brt-net),512,Y+22,8.2); T("G.Tutar:",404,Y+34,11.2,1); T(pcEur(brt),495,Y+34,11.2); }
  T("Poz Adeti: "+gorPoz.size,99,Y,8.2,1);
  T("Doğrama Adeti:",76,Y+10,8.2,1); T(pcTr(adetTop,0),142,Y+10,8.2,1);
  T("Toplam Alan:",229,Y+10,8.2,1); T(pcTr(alanTop,2)+" m²",298,Y+10,8.2,1);
  const N=d.getNumberOfPages(); for(let i=1;i<=N;i++){ d.setPage(i); T("PenCAD API",24,800,8); T(i+"/"+N,556,800,8); }
  return d.output("blob");
}
async function pcApiUret(){ const no=String(($("pcNo")||{}).value||"").replace(/\D/g,""); if(!no){ durum("Pencad sipariş no yazınız.","hata"); return; }
  const b=$("btnPcApi"); if(b) b.disabled=true;
  try{ durum("PenCAD'den "+no+" numaralı siparişin teklifi okunuyor… (PenCAD dakikada 10 istek kabul ediyor; 10–60 sn sürebilir)");
    const {data,error}=await SB.functions.invoke("pencad-api",{body:{islem:"rapor",siparisNo:no}});
    if(error){ let m=error.message||String(error); try{ const j=await error.context.json(); if(j&&j.hata) m=j.hata; }catch(e){} throw new Error(m); }
    if(!data||!data.ok) throw new Error((data&&data.hata)||"boş cevap");
    durum("Rapor PDF'i hazırlanıyor ("+((data.teklif&&data.teklif.poses)||[]).length+" poz)…");
    const blob=await pcPdf(data);
    const f=new File([blob],"Rapor_PenCAD_"+no+".pdf",{type:"application/pdf"});
    S.dosya=S.dosya.filter(x=>x.f.name!==f.name); S.dosya.forEach(x=>{ if(x.rol==="rapor") x.rol="yok"; });
    S.dosya.push({f,rol:"rapor"}); dosyaCiz();
    const not="PenCAD API · sipariş "+no+" · teklif #"+data.teklif.id+" ("+pcTarih(data.teklif.createDate)+(data.teklifSayisi>1?"; en yenisi, "+data.teklifSayisi+" teklif var":"")+")."; /* SOUM-261210-PCAPI-ABT: panjur/ölçü/net-KDV artık ABT alanlarından */
    if(S.dosya.some(x=>x.rol==="detay")){ durum(esc(not)+" Detaylı Rapor da seçili; <b>Oku</b>'ya basınız.","uyari"); return; }
    await oku(); const e=$("durum"); if(e) e.insertAdjacentHTML("beforeend",'<div class="uy">'+esc(not)+'</div>');
  }catch(e){ console.error(e); durum("PenCAD raporu üretilemedi: "+esc(e.message||e),"hata"); } finally{ if(b) b.disabled=false; } }
if($("btnPcApi")) $("btnPcApi").onclick=pcApiUret; /* SOUM-261207-PCAPI */
$("btnOku").onclick=oku; { const xh=pnKapi(iskKapi(excelYap)); $("btnExcel").onclick=function(){ if(!ydZorunlu()) return; return xh.apply(this,arguments); }; } /* SOUM-261203-YDZORUNLU */ /* SOUM-ISK-ONAY */
/* SOUM-XL-YETKI (17.11.2026, Melih onayı; Melike Başaran talebi 16.11): "Excel'i indir" ve arşivdeki "Excel" düğmesi AN Ayşe Nurçin, AYO Ayşenur Özdemir, OKA Okan Altun'da gizli (yalnız arayüz kısıtı). */
var XL_YASAK=["AN","AYO","OKA"];
function xlKisi(){ try{ return (typeof ARB_EMAIL!=="undefined"&&window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null; }catch(e){ return null; } }
function xlYasakMi(){ const k=xlKisi(); return !!(k&&XL_YASAK.includes(String(k.kod||"").toUpperCase())); }
/* SOUM-FIYAT-YETKI (17.11.2026, Melike Başaran talebi, Melih onayı): poz birim fiyatını (Brüt €) yalnız EU ve HÖ değiştirir; kişi bilinmiyorsa (int@) serbest. Yalnız arayüz. */
var FIYAT_IZIN=["EU","HÖ"];
function fiyatIzin(){ const k=xlKisi(); return !k||FIYAT_IZIN.includes(String(k.kod||"").toLocaleUpperCase("tr")); }
if(xlYasakMi()&&$("btnExcel")) $("btnExcel").style.display="none";
/* SOUM-NOTES-GEREKCE (17.11.2026, Melih onayı; Melike Başaran talebi 16.11): bu üç kullanıcı Pozlar'da Notes'u düzenlemeden önce gerekçe yazar; soum_notes_gerekce tablosuna aday kural olarak kaydedilir (otomatik kural olmaz), Cuma 17:00 raporuyla Melike Başaran'a gider. */
var NOT_GRK=new WeakMap();
function gerekceSor(p,ta){ const o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:9999;display:flex;align-items:center;justify-content:center";
  o.innerHTML='<div style="background:#fff;border-radius:10px;padding:18px;width:min(460px,92vw);box-shadow:0 8px 30px rgba(0,0,0,.25)"><div style="font-weight:600;margin-bottom:6px">Poz '+esc(p.no||p.kod||"")+' · Notes</div><div style="margin-bottom:8px">Bu düzenlemeyi neden yapıyorsunuz?</div><textarea rows="4" style="width:100%;box-sizing:border-box"></textarea><div class="mini" style="color:#b00020;min-height:1.2em"></div><div style="text-align:right;margin-top:8px"><button class="btn2" data-x="0">Vazgeç</button> <button class="btn" data-x="1">Devam</button></div></div>';
  document.body.appendChild(o); const t=o.querySelector("textarea"); t.focus();
  o.querySelector('[data-x="0"]').onclick=()=>o.remove();
  o.querySelector('[data-x="1"]').onclick=()=>{ const g=t.value.trim(); if(!g){ o.querySelector(".mini").textContent="Gerekçe yazınız."; t.focus(); return; } NOT_GRK.set(p,{g:g,eski:ta.value}); o.remove(); ta.focus(); }; }
async function gerekceKaydet(p,r,yeni){ if(String(yeni)===String(r.eski)) return; const k=xlKisi();
  try{ const q=await SB.from("soum_notes_gerekce").insert({kisi_kod:k?k.kod:"",kisi_ad:k?k.ad:"",proje:($("f_proje")||{}).value||"",poz:String(p.no||p.kod||""),eski_not:r.eski,yeni_not:yeni,gerekce:r.g}); if(q.error) throw q.error; }
  catch(e){ alert("Notes gerekçesi kaydedilemedi: "+(e.message||e)); } }
/* SOUM-DUZENLEYEN (17.11.2026, Melih onayı; Melike Başaran talebi 16.11): arşivden açılan formu oluşturandan başka biri kaydederse Oluşturan korunur, Düzenleyen yazılır ve değişiklikler oluşturana mail ile bildirilir (soum_kisi_mail RPC + arbor-mail). */
function duzBilgi(){ const k=xlKisi(), ben=k?(k.kod+" — "+k.ad):(typeof ARB_EMAIL!=="undefined"?ARB_EMAIL:""), bkod=String(k?k.kod:ben).trim().toUpperCase(), K=S.kaynak;
  if(K&&K.olusturan){ const okod=String(K.olusturan).split(/\s+[—-]\s+/)[0].trim().toUpperCase(); if(okod&&okod!==bkod) return {olusturan_kisi:K.olusturan,duzenleyen:ben,kaynak_id:K.id}; }
  return {olusturan_kisi:ben,duzenleyen:null}; }
function duzFark(A,B,K){ const L=[], a=A||{}, b=B||{}, v=x=>x==null||x===""?"—":esc(x);
  const lab=id=>{ const l=document.querySelector('label[for="'+id+'"]'); return l?l.textContent.trim():id; };
  const ea=a.alan||{}, eb=b.alan||{}; new Set([...Object.keys(ea),...Object.keys(eb)]).forEach(id=>{ const x=(ea[id]||{}).v, y=(eb[id]||{}).v; if(String(x??"")!==String(y??"")) L.push(esc(lab(id))+": "+v(x)+" → "+v(y)); });
  const pa=(a.S||{}).poz||[], pb=(b.S||{}).poz||[], key=p=>String(p.no??""), ma=new Map(pa.map(p=>[key(p),p])), mb=new Map(pb.map(p=>[key(p),p]));
  pb.forEach(p=>{ if(!ma.has(key(p))) L.push("Poz "+v(p.no)+" eklendi ("+v(p.kod)+")"); });
  pa.forEach(p=>{ if(!mb.has(key(p))) L.push("Poz "+v(p.no)+" silindi ("+v(p.kod)+")"); });
  const F=[["kod","Kod"],["L","L"],["H","H"],["F","Adet"],["camFr","Cam"],["brut","Brüt €"],["notElle","Notes"],["ekF","Ekstra fiyat"],["revNot","Revize notu"]];
  pb.forEach(p=>{ const q=ma.get(key(p)); if(!q) return; F.forEach(([k,ad])=>{ if(String(q[k]??"")!==String(p[k]??"")) L.push("Poz "+v(p.no)+" · "+ad+": "+v(q[k])+" → "+v(p[k])); }); });
  const ek=x=>JSON.stringify(((x.S||{}).ekstra||[]).map(e=>[e.ad,e.mod,(e.tik||[]).slice().sort()])); if(ek(a)!==ek(b)) L.push("Ekstra malzeme seçimleri / modları değişti");
  const f2=x=>x==null||x===""?"—":(+x).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
  if(K&&K.toplam!=null&&Math.abs((+K.toplam)-(+n2(H.toplam)))>0.005) L.push("Toplam: "+f2(K.toplam)+" → "+f2(n2(H.toplam)));
  if(K&&String(K.iskonto??"")!==String(H.X2??"")) L.push("İskonto çarpanı: "+v(K.iskonto)+" → "+v(H.X2)); /* SOUM-ISK-ONAY */
  return L; }
async function duzBildir(rec,J){ const yaz=(t,h)=>$("durum").insertAdjacentHTML("beforeend",' <span class="mini"'+(h?' style="color:#b00020"':'')+'>· '+t+'</span>');
  try{ const K=S.kaynak; if(!K) return; const okod=String(rec.olusturan_kisi).split(/\s+[—-]\s+/)[0].trim();
    const m=await SB.rpc("soum_kisi_mail",{p_kod:okod}); if(m.error) throw m.error; const to=m.data; if(!to) throw new Error("oluşturanın e-postası bulunamadı ("+okod+")");
    const L=duzFark(K.J,J,K), z=new Date().toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
    const html='<p>'+esc(rec.proje||rec.dosya_adi||"")+' teklif formu düzenlendi.</p>'+(L.length?'<ul>'+L.map(x=>'<li>'+x+'</li>').join("")+'</ul>':'<p>Alanlarda ve pozlarda değişiklik bulunamadı.</p>')+'<p>Düzenleyen: '+esc(rec.duzenleyen)+' · '+z+'</p><p>Melih Bilgili</p>';
    const r=await SB.functions.invoke("arbor-mail",{body:{to,subject:"Teklif Hazırlama: "+(rec.proje||"")+" formu düzenlendi",html}}); if(r.error) throw r.error;
    yaz("Düzenleme oluşturana ("+esc(okod)+") bildirildi."); }
  catch(e){ console.warn("duzBildir",e); yaz("Oluşturana bildirim gönderilemedi: "+esc(e.message||e),1); } }
function notGerekceBagla(el){ if(!xlYasakMi()) return;
  el.querySelectorAll('textarea[data-k="notlar"]').forEach(ta=>{
    ta.addEventListener("focus",()=>{ const p=S.poz[+ta.closest("tr").dataset.i]; if(!p||NOT_GRK.has(p)) return; NOT_GRK.set(p,{g:"—",eski:ta.value}); }); /* SOUM-261126-MKB9-NOT (26.11.2026, Melike Başaran): zorunlu gerekçe penceresi kaldırıldı; değişiklik gerekçesiz kaydedilir, öneriler formun altındaki alandan */
    ta.addEventListener("change",()=>{ const p=S.poz[+ta.closest("tr").dataset.i]; const r=p&&NOT_GRK.get(p); if(!r) return; NOT_GRK.delete(p); gerekceKaydet(p,r,ta.value); }); }); }

async function nkGonder(sessiz){ const t=$("nk_metin"), d=$("nk_durum"); if(!t) return; const L=String(t.value||"").split(/\n+/).map(x=>x.trim()).filter(Boolean), NG=(S.notGorsel&&S.notGorsel.nk)||[]; if(!L.length&&!NG.length){ if(!sessiz&&d) d.textContent="Yazılı madde yok."; return; } /* SOUM-261130-MKB19-NKGORSEL */ const k=xlKisi(), pr=($("f_proje")||{}).value||"";
  try{ const GY=[]; { const z=new Date(), kok="nk/"+z.toISOString().slice(0,7).replace("-","/")+"/"+z.getTime(); for(let i=0;i<NG.length;i++){ const b=await (await fetch(NG[i].d)).blob(), yol=kok+"_g"+(i+1)+".jpg"; const u=await SB.storage.from("soum-teklif").upload(yol,b,{upsert:false,contentType:"image/jpeg"}); if(u.error) throw u.error; GY.push({yol,n:String(NG[i].n||"").trim()}); } }
    const SR=(L.length?L:["(görsel)"]).map((g,i)=>({kisi_kod:k?k.kod:"",kisi_ad:k?k.ad:"",proje:pr,poz:"Genel",gerekce:g,gorseller:i===0&&GY.length?GY:null}));
    const q=await SB.from("soum_notes_gerekce").insert(SR); if(q.error) throw q.error; t.value=""; if(S.notGorsel) S.notGorsel.nk=[]; ngCiz(); /* SOUM-261130-MKB19-NKGORSEL */ if(d) d.textContent=L.length+" madde iletildi (Melike Başaran'a mail ile gider)."; }
  catch(e){ if(d) d.textContent="İletilemedi: "+(e.message||e); } } /* SOUM-261126-MKB9-NOT: formun altındaki Notes geri bildirim alanı → soum_notes_gerekce (haftalık rapor maili) */
if($("nk_gonder")) $("nk_gonder").onclick=()=>nkGonder(false);
if($("ng_nk")) $("ng_nk").addEventListener("paste",e=>ngYapistir("nk",e)); if($("nk_metin")) $("nk_metin").addEventListener("paste",e=>ngYapistir("nk",e)); /* SOUM-261130-MKB19-NKGORSEL */
function enGoster(){ const en=EN(), a=$("enAlan"), dn=$("f_k_den"); a.style.display=""; [...a.children].forEach(c=>{ c.style.display=((en&&(GBP()||!c.contains($("f_kur"))))||c.contains(dn))?"":"none"; }); /* SOUM-PARA-ULKE: EUR'lu İngilizce teklifte kur alanı yok */ } /* SOUM-261113-DEN (13.11.2026, Melike Başaran): Denizlik seçimi Fransızcada da görünür */
["f_dil","f_bolge","f_sinif","f_reno","f_mont","f_disi","f_dep","f_petit","f_proto","f_temoin","f_vitro","f_k_den","f_k_pervaz","f_k_sove","f_pas","f_op_ins","f_op_cam","f_op_mv","f_op_pmr","f_op_cage","f_op_manitou","f_op_grue"].forEach(id=>$(id).onchange=()=>{ if(id==="f_dil") enGoster(); hesapla(); if(id==="f_proto"||id==="f_temoin"||id==="f_bolge") notDoldur(); if(id==="f_disi"&&$("f_disi").value==="1") alert("Duvar dışı montaj seçildi — Eker eklendi mi?"); /* SOUM-ETUT */ });
$("f_revize").onchange=()=>{ revGoster(); pozCiz(); hesapla(); butonDurum(); }; /* SOUM-261130-MKB19 */ $("f_revnot").oninput=revNotYaz; /* SOUM-REVIZE-ARSIV */
$("f_ins_sure").oninput=()=>{ $("f_ins_sure").dataset.elle=1; hesapla(); }; $("f_insSifirla").onclick=e=>{ e.preventDefault(); delete $("f_ins_sure").dataset.elle; hesapla(); };
$("f_pror").oninput=()=>{ hesapla(); notDoldur(); };
$("f_kur").oninput=()=>{ kurYaz(); }; /* SOUM-KUR-SABIT */ $("f_kurSifirla").onclick=e=>{ e.preventDefault(); delete $("f_kur").dataset.elle; kurAl().then(hesapla); };
$("f_uretim").oninput=()=>{ $("f_uretim").dataset.elle=1; notDoldur(); }; $("f_uretimSifirla").onclick=e=>{ e.preventDefault(); delete $("f_uretim").dataset.elle; uretimYaz(); notDoldur(); };
$("f_kat").oninput=()=>{ const e=$("f_kat"); if(e.dataset.elle==="bekliyor") return; S.iskId=null; e.dataset.elle="1"; hesapla(); }; $("f_katSifirla").onclick=e=>{ if(e) e.preventDefault(); iskDon(); }; /* SOUM-ISK-ONAY */
/* SOUM-ISK-ONAY (24.11.2026, Melih): standart dışı iskonto yönetim onayına bağlı. f_kat dataset.elle: ""=hesaplanan · "devir"=revizyonda aynı proje+müşterinin
   son teklifinden (<35 gün) devralınan · "1"=elle (onay istenmedi) · "bekliyor"=onay bekliyor (kırmızı, kilitli) · "onay"=yönetim onayladı / yeni değer belirledi.
   "1" ve "bekliyor"da Excel / PDF / Projeyi mail at kapalı. Talep → edge soum-iskonto-onay (tablo soum_iskonto_onay; WhatsApp Melih'e);
   karar app Giriş › "İskonto Onayı Ver" (edge karar → talep edene bilgi maili). Form dakikada bir ve odaklanınca kararı okur; başlıkta bekleyen talep sayısı. */
function iskF(v){ return v==null||isNaN(v)?"":String(+(+v).toFixed(8)).replace(".",","); }
function iskKisi(){ try{ return (typeof ARB_EMAIL!=="undefined"&&window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null; }catch(e){ return null; } }
function iskKod(){ const k=iskKisi(); return k&&k.kod?k.kod:(typeof ARB_EMAIL!=="undefined"&&ARB_EMAIL==="int@arbor.com.tr"?"MB":""); }
/* SOUM-FIYAT-ONAY (24.11.2026, Melih): fiyatı düşüren elle değişiklikler de yönetim onayına bağlı — poz brüt fiyatının Pencad'in altına
   indirilmesi, eksi ek fiyat (Ekstra sütunu), ekstra malzeme çarpanının 1'in altı, Insertion süresinin hesaplananın altı. Onaylanan liste S.fyOnay,
   bekleyen S.fyBek (imza = değişiklik satırları); onaysız değişiklik varken PDF / Excel / Projeyi mail at kapalı. Talep iskonto talebiyle aynı kayıt
   (soum_iskonto_onay.degisiklikler). Müşteri sınıfı müşteri listesinden gelir, değiştirilemez (int@ hariç). */
function fyListe(){ const L=[]; if(!S.poz||!S.poz.length) return L;
  S.poz.forEach((p,i)=>{ const pn=String(p.kod||p.no||(i+1));
    if(p.brutPdf!=null&&(+p.brut||0)<p.brutPdf-0.005) L.push("Poz "+pn+" brüt "+frN(p.brutPdf,2)+" → "+frN(p.brut,2)+" €");
    if(p.ekF!=null&&p.ekF<0) L.push("Poz "+pn+" "+ekfAd()+" "+frN(p.ekF,2)+" €"); });
  (S.ekstra||[]).forEach(e=>{ const c=+e.carpan||1; if(c<1) L.push("Ekstra "+String(e.ad||e.kod||"").slice(0,40)+" çarpanı "+frN(c,2)); });
  /* SOUM-INS-SERBEST (24.11.2026, Melih): Insertion süresi kullanıcı tarafından serbestçe düzenlenir, onaya bağlı değil */
  return L; }
function fyImza(){ return fyListe().join(" | "); }
function fyAcik(){ const i=fyImza(); return !!i&&i!==(S.fyOnay||"")&&i!==(S.fyBek||""); }
function fyBekliyor(){ const i=fyImza(); return !!S.fyBek&&i===S.fyBek; }
/* SOUM-DILBOLGE-ZORLA (26.11.2026, Melih): Teklif dili, bölge ve para birimi elle seçilemez; formu belirler. YD1 → Fransızca / Fransa / EUR, YD2 → İngilizce / Diğer ülkeler / GBP (YD seçimi ya da Pencad eşleşmesi); YD yoksa müşteri listesindeki sınıftan (1-2 Fransa, 3-4 İngiltere). Kayıtlı form açılınca da düzeltilir. */ function dilBolgeZorla(){ const d=$("f_dil"), b=$("f_bolge"); if(!d||!b) return false; const blok=String((S.ydSec&&S.ydSec.blok)||(S.yd&&S.yd.blok)||"").toUpperCase(); let bl=null, dl=null; if(blok==="YD1"){ bl="fr"; dl="fr"; } else if(blok==="YD2"){ bl="du"; dl="en"; } else if(S.sinifL&&S.sinifL.length){ const fn=nrmTxt($("f_firma").value); const s=S.sinifL.find(x=>nrmTxt(x.ad)===fn)||S.sinifL.find(x=>fn&&nrmTxt(x.ad).startsWith(fn.split(" ")[0])&&fn.includes(nrmTxt(x.ad).split(" ")[0])); if(s){ bl=s.sinif<=2?"fr":"du"; dl=(s.sinif===3||s.sinif===4)?"en":"fr"; } } const dD=!!dl&&d.value!==dl, bD=!!bl&&b.value!==bl; if(dl) d.value=dl; if(bl) b.value=bl; d.disabled=b.disabled=true; d.title=b.title="Teklif dili, bölge ve para birimi YD1/YD2 seçiminden (yoksa müşteri listesinden) gelir; YD2'de para birimi YD2 formundaki Ülke'den (İngiltere GBP, diğer EUR); değiştirilemez"; if(typeof enGoster==="function") enGoster(); if(bD&&typeof notDoldur==="function"&&S.poz&&S.poz.length) notDoldur(); return dD||bD; } setTimeout(()=>{ try{ dilBolgeZorla(); }catch(e){} },0); /* SOUM-DILBOLGE-ZORLA */ function sinifZorla(){ const sel=$("f_sinif"); if(!sel) return; const mb=iskKod()==="MB"; sel.disabled=!mb; sel.title=mb?"":"Müşteri sınıfı müşteri listesinden gelir; değiştirilemez";
  if(mb||!S.sinifL||!S.sinifL.length) return; const fn=nrmTxt($("f_firma").value);
  const s=S.sinifL.find(x=>nrmTxt(x.ad)===fn)||S.sinifL.find(x=>fn&&nrmTxt(x.ad).startsWith(fn.split(" ")[0])&&fn.includes(nrmTxt(x.ad).split(" ")[0]));
  sel.value=s?String(s.sinif%2===1?1:2):"0"; }
function fyGeriAl(){ S.poz.forEach(p=>{ if(p.brutPdf!=null&&(+p.brut||0)<p.brutPdf-0.005){ p.brut=p.brutPdf; p.brutElle=0; } if(p.ekF!=null&&p.ekF<0) p.ekF=null; });
  (S.ekstra||[]).forEach(e=>{ if((+e.carpan||1)<1) e.carpan=1; });
  if(S.fyBek&&S.iskId&&($("f_kat").dataset.elle||"")!=="bekliyor") SB.functions.invoke("soum-iskonto-onay",{body:{islem:"iptal",id:S.iskId}}).then(iskBantYenile).catch(()=>{});
  if(($("f_kat").dataset.elle||"")!=="bekliyor"){ S.fyBek=null; if(!S.fyOnay) S.iskId=null; }
  pozCiz(); hesapla(); durum("Fiyatı düşüren elle değişiklikler geri alındı.","ok"); }
/* SOUM-261207-ONAYBRUT (07.12.2026, Melih): onaydan sonra brüt tutar değişirse (kalem, adet, kur) onay düşer; yeniden yönetim onayı ya da hesaplanan iskontoya dönüş gerekir */
function iskOnayBozuk(b){ const x=b!=null?b:(typeof H!=="undefined"&&H?H.brut:null); return ($("f_kat")||{dataset:{}}).dataset.elle==="onay"&&S.iskOnayBrut!=null&&x!=null&&Math.abs(n2(x)-S.iskOnayBrut)>0.01; }
function iskKilitli(){ const m=($("f_kat")||{dataset:{}}).dataset.elle||""; return m==="1"||m==="bekliyor"||iskOnayBozuk()||fyAcik()||fyBekliyor(); }
function iskKapi(f){ return function(){ if(iskKilitli()){ const m=$("f_kat").dataset.elle;
  durum(m==="bekliyor"||fyBekliyor()?"Özel iskonto / fiyat talebi yönetim onayı bekliyor; onaylanana kadar PDF / Excel / Projeyi mail at kapalı.":"Elle girilen iskonto ya da fiyat değişikliği için önce <b>Yönetim Onayı İste</b>'ye basınız ya da değişikliği geri alınız.","hata"); $("f_kat").scrollIntoView({block:"center"}); return; } return f.apply(this,arguments); }; }
function iskUI(){ if(S.iskSessiz) return; const e=$("f_kat"), P=$("iskPanel"); if(!e||!P) return;
  let m=e.dataset.elle||""; const v=+String(e.value).replace(",",".");
  if(m==="onay"&&S.iskId&&S.iskOnayBrut==null&&!S.iskOBY){ S.iskOBY=1; SB.from("soum_iskonto_onay").select("brut,durum").eq("id",S.iskId).maybeSingle().then(r=>{ if(r&&r.data&&r.data.brut!=null&&(r.data.durum==="onaylandi"||r.data.durum==="yeni")){ S.iskOnayBrut=+r.data.brut; hesapla(); } }).catch(()=>{}); } /* SOUM-261207-ONAYBRUT: eski kayıtlarda onaylı brüt talepten */
  const oB=iskOnayBozuk(); if(oB) m="1"; /* SOUM-261207-ONAYBRUT */
  if(m==="1"&&S.iskHes!=null&&isFinite(v)&&Math.abs(v-S.iskHes)<0.00005&&P.dataset.acik!=="1"){ delete e.dataset.elle; m=""; }
  const FL=fyListe(), fyA=fyAcik(), fyB=fyBekliyor(), iste=m==="1"||(fyA&&m!=="bekliyor");
  const kilit=iste||m==="bekliyor"||fyA||fyB, kirmizi=m==="bekliyor"||(m==="1"&&P.dataset.acik==="1");
  e.style.color=kirmizi?"#c62828":""; e.style.fontWeight=kirmizi?"800":""; e.readOnly=kirmizi;
  ["btnExcel","btnPdf","btnProjeMail"].forEach(id=>{ const b=$(id); if(!b) return; b.disabled=kilit; b.style.opacity=kilit?".45":""; b.style.cursor=kilit?"not-allowed":""; b.title=kilit?"Özel iskonto / fiyat yönetim onayına bağlı":""; });
  const kD=iskKontrolde(), bt=(k,t,c)=>'<button type="button" class="btn" data-isk="'+k+'" style="margin:3px 4px 2px 0;padding:5px 10px;font-size:12px;background:'+c+(k==="iste"&&!kD?';opacity:.45;cursor:not-allowed" title="Yönetim onayı «Kontrol İste» aşamasında istenir: önce Formu kaydet, sonra Kontrol İste':'')+'">'+t+'</button>'+(k==="iste"&&!kD?'<div class="mini" style="white-space:normal;color:#c62828">Önce <b>Formu kaydet</b>, sonra <b>Kontrol İste</b>; yönetim onayı kontrol aşamasında istenir.</div>':''); /* SOUM-261210-MKB54 */
  const liste=FL.length?'<div class="mini" style="white-space:normal;margin:3px 0"><b>Fiyat değişiklikleri:</b> '+FL.map(esc).join(" · ")+'</div>':'';
  /* sağ altta sabit kutu: Pozlar / ekstra tablosundayken de görünür */
  let K=$("fyKutu"); if(!K){ K=document.createElement("div"); K.id="fyKutu"; K.style.cssText="position:fixed;right:16px;bottom:16px;z-index:60;max-width:420px;background:#fff;border:2px solid #c62828;border-radius:10px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.2);font-size:12.5px;display:none"; document.body.appendChild(K); }
  const kAnah=(fyA?"a":"")+(fyB?"b":"")+(kD?"k":"")+"|"+FL.join("|"); /* SOUM-261210-MKB54 */ if(K.dataset.anah!==kAnah){ K.dataset.anah=kAnah;
    if(fyA){ K.innerHTML='<b style="color:#c62828">Onaysız fiyat değişikliği</b><div style="margin:4px 0">'+FL.map(x=>'<div>'+esc(x)+'</div>').join("")+'</div>'+bt("iste","Yönetim Onayı İste","#c62828")+bt("fygeri","Değişiklikleri Geri Al","#16324f")+'<div class="mini">Onay alınmadan PDF / Excel / Projeyi mail at kapalı.</div>'; K.style.display=""; }
    else if(fyB){ K.innerHTML='<b style="color:#c62828">Fiyat değişikliği yönetim onayı bekliyor</b> (talep #'+(S.iskId||"?")+')'+'<div style="margin:4px 0">'+FL.map(x=>'<div>'+esc(x)+'</div>').join("")+'</div>'+bt("fygeri","Değişiklikleri Geri Al","#16324f"); K.style.display=""; }
    else { K.innerHTML=""; K.style.display="none"; }
    K.querySelectorAll("[data-isk]").forEach(b=>b.onclick=()=>iskEylem(b.dataset.isk,b)); }
  const anah=m+"|"+(kD?"k":"")+"|"+(P.dataset.acik||"")+"|"+(S.iskId||"")+"|"+frN(S.iskHes,2)+"|"+(iste?1:0)+"|"+FL.join("|"); if(P.dataset.anah===anah) return; P.dataset.anah=anah;
  const kutu="background:#fff;border:1px solid #e3b4b4;border-radius:8px;padding:8px;box-shadow:0 6px 18px rgba(0,0,0,.15);margin-top:4px;font-size:12px;width:380px";
  const adIste=m==="1"?"Özel İskonto İçin Yönetim Onayı İste":"Fiyat Değişikliği İçin Yönetim Onayı İste";
  const donB=(m==="1"||m==="bekliyor"?bt("don","Hesaplanan İskontoya Dön","#16324f"):"")+(fyA||fyB?bt("fygeri","Fiyat Değişikliklerini Geri Al","#16324f"):"");
  if(iste) P.innerHTML='<div style="'+kutu+'">'+liste+(P.dataset.acik==="1"
      ?'<label for="iskAcik" style="color:#c62828;font-weight:700;white-space:normal">Özel iskonto / fiyat açıklaması (zorunlu)</label><textarea id="iskAcik" rows="3" style="width:100%"></textarea><div>'+bt("gonder","Talebi gönder","#c62828")+donB+'</div>'
      :bt("iste",adIste,"#c62828")+donB)
    +'<div class="mini" style="margin-top:3px;white-space:normal">'+(oB?'<b style="color:#c62828">Onaydan sonra brüt tutar değişti ('+frN(S.iskOnayBrut,2)+' → '+frN(n2(H.brut),2)+' €); yeniden yönetim onayı gerekir.</b> ':'')+'Hesaplanan çarpan '+frN(S.iskHes,2)+'. Onay alınmadan PDF / Excel / Projeyi mail at kapalı.</div></div>';
  else if(m==="bekliyor"||fyB) P.innerHTML='<div style="'+kutu+'"><b style="color:#c62828">Yönetim onayı bekleniyor</b> (talep #'+(S.iskId||"?")+')'+liste+(S.iskAcik?'<div class="mini" style="white-space:pre-wrap;margin:3px 0">'+esc(S.iskAcik)+'</div>':'')+'<div>'+donB+'</div></div>';
  else if(m==="onay") P.innerHTML='<div class="mini" style="color:#0b5d2a;font-weight:700;margin-top:2px">Yönetim onaylı</div>';
  else if(m==="devir") P.innerHTML='<div class="mini" style="color:#16324f;margin-top:2px;white-space:nowrap">Son tekliften devralındı (35 gün)</div>';
  else P.innerHTML="";
  P.querySelectorAll("[data-isk]").forEach(b=>b.onclick=()=>iskEylem(b.dataset.isk,b)); }
/* SOUM-261210-MKB54 (10.12.2026, Melike Başaran; ONAY-MKB-OTO): özel iskonto / fiyat değişikliği için «Yönetim Onayı İste» yalnız form Kontrol İste (kontrol) durumundayken çalışır; PDF / Excel / Projeyi mail at onaya kadar kapalı kalır. Onaylanınca açıklama «Teklifle ilgili bildirilmesi gereken notlar»a yazılır (Formu kaydet ile saklanır). */
function iskKontrolde(){ return !!(S.kaynak&&S.kaynak.durum==="kontrol"); }
function iskNotYaz(id,t){ t=String(t||"").trim(); const e=$("pn_etut"); if(!t||!e) return; const sat="Özel iskonto / fiyat (yönetim onaylı"+(id?" #"+id:"")+"): "+t.replace(/\s*\n\s*/g," "); if(String(e.value||"").indexOf(sat)>=0) return; e.value=(String(e.value||"").replace(/\s+$/,"")+(e.value.trim()?"\n":"")+sat); try{ e.dispatchEvent(new Event("input",{bubbles:true})); }catch(_e){} }
function iskEylem(k,b){ const P=$("iskPanel");
  if(k==="iste"&&!iskKontrolde()){ durum("Yönetim onayı «Kontrol İste» aşamasında istenir: önce <b>Formu kaydet</b>, sonra <b>Kontrol İste</b>'ye basınız. Onaya kadar PDF / Excel / Projeyi mail at kapalı.","hata"); return; } /* SOUM-261210-MKB54 */
  if(k==="iste"){ P.dataset.acik="1"; P.dataset.anah=""; iskUI(); $("f_kat").scrollIntoView({block:"center"}); const a=$("iskAcik"); if(a) a.focus(); return; }
  if(k==="don") return iskDon();
  if(k==="fygeri") return fyGeriAl();
  if(k==="gonder") return iskTalepGonder(b); }
function iskDon(){ const e=$("f_kat"), P=$("iskPanel"); if(!e) return;
  if(e.dataset.elle==="bekliyor"&&S.iskId) SB.functions.invoke("soum-iskonto-onay",{body:{islem:"iptal",id:S.iskId}}).then(iskBantYenile).catch(()=>{});
  if(e.dataset.elle==="bekliyor") S.fyBek=null;
  delete e.dataset.elle; e.readOnly=false; S.iskId=null; S.iskAcik=""; S.indElle=null; S.iskOnayBrut=null; S.iskOBY=0; /* SOUM-261207-ONAYBRUT */ if(P) P.dataset.acik=""; hesapla(); iskBantYenile(); }
async function iskTalepGonder(b){ if(!iskKontrolde()){ durum("Yönetim onayı «Kontrol İste» aşamasında istenir: önce <b>Formu kaydet</b>, sonra <b>Kontrol İste</b>'ye basınız.","hata"); return; } /* SOUM-261210-MKB54 */ const a=$("iskAcik"), t=String((a&&a.value)||"").trim(); if(!t){ if(a){ a.style.outline="2px solid #b00020"; a.focus(); } durum("Özel iskonto / fiyat için açıklama yazınız.","hata"); return; }
  if(!S.poz.length||!H||H.X2==null){ durum("Önce Pencad raporunu okutunuz.","hata"); return; }
  if(b) b.disabled=true; durum("Onay talebi gönderiliyor…");
  const m=iskOnayBozuk()?"1":($("f_kat").dataset.elle||""), FL=fyListe(); /* SOUM-261207-ONAYBRUT */
  const body={islem:"talep",kisi_kod:iskKod(),kisi_ad:(iskKisi()||{}).ad||"",proje:$("f_proje").value,firma:$("f_firma").value,ilgili:$("f_ilgili").value,ref:$("f_ref").value,yd_satir_id:ydId(),
    para_birimi:GBP()?"GBP":"EUR",kur:H.K,brut:n2(H.brut),hesaplanan:S.iskHes,talep:H.X2,toplam:n2(H.genel),aciklama:t,onceki_id:S.iskId||null,degisiklikler:FL};
  try{ const {data,error}=await SB.functions.invoke("soum-iskonto-onay",{body}); if(error||!data||!data.ok) throw new Error((data&&data.hata)||(error&&error.message)||"bilinmeyen hata");
    S.iskId=data.id; S.iskAcik=t; S.fyBek=FL.length?FL.join(" | "):null; $("iskPanel").dataset.acik=""; if(m==="1"||m==="bekliyor") $("f_kat").dataset.elle="bekliyor"; hesapla(); iskBantYenile();
    durum("Onay talebi yönetime iletildi (#"+data.id+"). Onaylanana kadar PDF / Excel / Projeyi mail at kapalı; <b>Formu kaydet</b> ile formu arşive alabilirsiniz.","ok");
  }catch(e){ if(b) b.disabled=false; durum("Onay talebi gönderilemedi: "+esc(e.message||e),"hata"); } }
async function iskKontrol(){ const e=$("f_kat"); if(!e) return; await iskOnayBagla(); /* SOUM-261210-MKB55 */ if(!S.iskId||(e.dataset.elle!=="bekliyor"&&!S.fyBek)) return;
  const r=await SB.from("soum_iskonto_onay").select("id,durum,talep,onay_carpan,brut,aciklama").eq("id",S.iskId).maybeSingle(); if(r.error||!r.data||r.data.durum==="bekliyor") return; if(r.data.durum==="onaylandi"||r.data.durum==="yeni") iskNotYaz(r.data.id,r.data.aciklama||S.iskAcik); /* SOUM-261210-MKB54 */ const d=r.data, bek=e.dataset.elle==="bekliyor"; if(d.durum==="onaylandi"||d.durum==="yeni"){ S.iskOnayBrut=d.brut!=null?+d.brut:null; S.iskOBY=1; } /* SOUM-261207-ONAYBRUT */
  if(d.durum==="onaylandi"){ if(bek){ e.value=iskF(d.talep); e.dataset.elle="onay"; } if(S.fyBek) S.fyOnay=S.fyBek; durum("Özel iskonto / fiyat talebiniz onaylandı. PDF / Excel / Projeyi mail at açıldı.","ok"); }
  else if(d.durum==="yeni"){ e.value=iskF(d.onay_carpan); e.dataset.elle="onay"; S.indElle=null; if(S.fyBek) S.fyOnay=S.fyBek; durum("Yönetim yeni iskonto çarpanı belirledi: <b>"+iskF(d.onay_carpan)+"</b>. PDF / Excel / Projeyi mail at açıldı.","ok"); }
  else { if(bek) delete e.dataset.elle; S.iskId=null; S.iskAcik=""; durum("Onay talebi iptal edilmiş.","uyari"); }
  S.fyBek=null; e.readOnly=false; hesapla(); iskBantYenile(); if(d.durum!=="iptal") SB.functions.invoke("soum-iskonto-onay",{body:{islem:"goruldu",id:d.id}}).catch(()=>{}); }
/* SOUM-261210-MKB55 (10.12.2026, Melike Başaran): elle iskonto («1»/«bekliyor») kayıtlı formda, aynı ref+firma+brüt+çarpan için onaylanmış talep (başka kullanıcıdan da) varsa forma bağlanır; Kontrol edildi onay sorgusunu bekler; kilit nedeni yazılır. */
async function iskOnayBagla(){ const e=$("f_kat"); if(!e||!H||H.brut==null) return; const m=e.dataset.elle||""; if(m!=="1"&&m!=="bekliyor") return; const ref=String(($("f_ref")||{}).value||"").trim(); if(!ref) return; const v=+String(e.value).replace(",","."); if(!isFinite(v)) return;
  try{ const r=await SB.from("soum_iskonto_onay").select("id,durum,talep,onay_carpan,brut,aciklama,firma").eq("ref",ref).in("durum",["onaylandi","yeni"]).order("id",{ascending:false}); if(r.error||!r.data) return; const nf=nrmTxt(($("f_firma")||{}).value||"");
    const d=r.data.find(x=>nrmTxt(x.firma||"")===nf&&x.brut!=null&&Math.abs(+x.brut-n2(H.brut))<=0.01&&Math.abs(+(x.durum==="yeni"?x.onay_carpan:x.talep)-v)<0.00005); if(!d) return;
    if(m==="bekliyor"&&S.iskId&&S.iskId!==d.id){ const q=await SB.from("soum_iskonto_onay").select("durum").eq("id",S.iskId).maybeSingle(); if(q.data&&q.data.durum==="bekliyor") return; }
    S.iskId=d.id; S.iskAcik=d.aciklama||S.iskAcik; e.dataset.elle="bekliyor"; }catch(_e){} }
function iskNeden(){ const e=$("f_kat")||{dataset:{}}, m=e.dataset.elle||""; if(iskOnayBozuk()) return "onaydan sonra brüt tutar değişti ("+frN(S.iskOnayBrut,2)+" → "+frN(n2(H.brut),2)+"); yeniden Yönetim Onayı İste gerekir"; if(m==="bekliyor") return "iskonto talebi (#"+(S.iskId||"?")+") henüz onaylanmamış"; if(m==="1") return "elle girilen iskonto ("+e.value+") için onaylanmış talep bulunamadı (aynı brüt ve çarpanla)"; if(fyBekliyor()) return "fiyat değişikliği onayı bekliyor"; if(fyAcik()) return "onaylanmamış fiyat değişikliği var: "+fyListe().join(" | "); return ""; }
async function iskBantYenile(){ const el=$("iskBant"); if(!el) return; const kod=iskKod(); if(!kod){ el.textContent=""; return; }
  try{ const r=await SB.from("soum_iskonto_onay").select("id",{count:"exact",head:true}).eq("durum","bekliyor").eq("kisi_kod",kod); const n=r.error?0:(r.count||0);
    el.textContent=n?"Onay bekleyen "+n+" adet iskonto talebiniz var":""; }catch(e){} }
/* Maktu indirim elle girilince: o indirimle oluşacak toplamı maktu indirimsiz veren iskonto çarpanı (ikiye bölme) → elle iskonto, onay istenmemiş */
function iskMaktuCevir(x){ const e=$("f_kat"); if(!S.poz.length||!e||H.ara==null) return;
  if(e.dataset.elle==="bekliyor"){ durum("Bekleyen iskonto talebi varken maktu indirim değiştirilemez; önce kararı bekleyiniz ya da hesaplanan iskontoya dönünüz.","hata"); hesapla(); return; }
  const T=n2(H.ara-x), x0=H.X2, e0=e.dataset.elle||""; if(!(x>0)){ S.indElle=null; hesapla(); return; }
  const f=v=>{ e.value=String(v); e.dataset.elle="1"; S.indElle=0; hesapla(); return H.ara; };
  let lo=0.0001, hi=x0, ok=true; S.iskSessiz=1;
  try{ if(f(lo)>T) ok=false; else for(let i=0;i<60&&hi-lo>1e-9;i++){ const mid=(lo+hi)/2; if(f(mid)>T) hi=mid; else lo=mid; } } finally{ S.iskSessiz=0; }
  if(!ok){ e.value=iskF(x0); if(e0) e.dataset.elle=e0; else delete e.dataset.elle; S.indElle=null; hesapla(); durum("Bu maktu indirim iskontoyla karşılanamıyor (toplamın iskontoya bağlı olmayan kısmından büyük).","hata"); return; }
  let v=+lo.toFixed(8), fv; S.iskSessiz=1; try{ fv=Math.abs(f(v)-T); const v2=+hi.toFixed(8), f2=Math.abs(f(v2)-T); if(f2<fv){ v=v2; fv=f2; } } finally{ S.iskSessiz=0; } /* poz fiyatları kuruşa yuvarlandığı için en yakın değer */
  e.value=iskF(v); e.dataset.elle="1"; S.iskId=null; S.indElle=0; hesapla();
  e.scrollIntoView({block:"center"}); e.focus(); const fk=n2(H.genel-T);
  durum("Maktu indirim yerine aynı toplamı ("+fP(T)+") veren iskonto çarpanı <b>"+iskF(v)+"</b> İskonto çarpanı kutusuna yazıldı"+(Math.abs(fk)>=0.01?" (kuruş yuvarlaması nedeniyle toplam "+fP(H.genel)+")":"")+". Yönetim onayı isteyiniz ya da hesaplanan iskontoya dönünüz.","uyari"); }
setTimeout(iskBantYenile,1500); setInterval(()=>{ iskKontrol(); iskBantYenile(); },60000); window.addEventListener("focus",()=>{ iskKontrol(); iskBantYenile(); });
$("f_kamyon").oninput=()=>{ $("f_kamyon").dataset.elle=1; hesapla(); };
["f_padres","f_proje","f_ilgili","f_firma"].forEach(id=>$(id).addEventListener("change",notDoldur));
dosyaCiz();
/* SOUM-ARSIV (05.11.2026, Melih): indirilen her Excel teklif Supabase'e kaydedilir (tablo soum_teklif + depo soum-teklif, yol YYYY/MM/<zaman>_<dosya>);
   formun başındaki "Teklif arşivi" bölümünde aranır ve indirilir. Kayıt başarısız olursa indirme yine yapılır, durum satırında uyarı çıkar. */
/* YD-ARSIV-SECIM (16.11.2026, Melih): arşiv satırına Ağaç (Pencad Ağaç Türü, tekil) ve Montaj Hariç Net Tutar (Total Delivered to Site − montaj tutarı, montaj dahilse) yazılır;
   Yurt Dışı Satış formları bu üç bilgiyi (Net Tutar, Ağaç, İskonto) yalnız buradan seçer. İskonto % = (1 − İskonto çarpanı) × 100. */
function arsivAgac(){ return [...new Set(S.poz.map(p=>String(p.agac||"").trim()).filter(Boolean))].join(", ")||null; }
function arsivNet(){ const g=+H.genel; if(!isFinite(g)) return null; return n2(g-(H.montDahil?(+H.pose||0):0)); }
async function arsivKaydet(ad,buf,tar){
  try{ if(!SB.storage) return; const z=new Date(), yol=z.toISOString().slice(0,7).replace("-","/")+"/"+z.getTime()+"_"+ad;
    const up=await SB.storage.from("soum-teklif").upload(yol,new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),{upsert:false}); if(up.error) throw up.error;
    const k=(typeof ARB_EMAIL!=="undefined"&&window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null;
    const rec={...duzBilgi(),proje:$("f_proje").value,firma:$("f_firma").value,ilgili:$("f_ilgili").value,ref:$("f_ref").value,
      dil:DIL(),bolge:$("f_bolge").value,tarih:tar.toISOString().slice(0,10),par:$("f_par").value,hazirlayan:$("f_haz").value,revize:($("f_revize")||{}).value==="1",
      poz_adet:S.poz.length,urun_adet:H.adet,m2:n2(H.m2),toplam:n2(H.toplam),para_birimi:GBP()?"GBP":"EUR",iskonto:H.X2,agac:arsivAgac(),net_montaj_haric:arsivNet(),yd_satir_id:ydId(),dosya_adi:ad,depo_yolu:yol};
    const r=await SB.from("soum_teklif").insert(rec); if(r.error) throw r.error;
    $("durum").insertAdjacentHTML("beforeend",' <span class="mini">· Teklif arşivine kaydedildi.</span>'); if($("arsivIc").style.display!=="none") arsivYukle();
  }catch(e){ console.warn("arşiv",e); $("durum").insertAdjacentHTML("beforeend",' <span class="mini" style="color:#b00020">· Arşive kaydedilemedi: '+esc(e.message||e)+'</span>'); } }
let ARSIV=[];
/* SOUM-261126-ARSIV-DURUM (26.11.2026, Melike Başaran; Melih onayı 1a/2a/3a): arşiv satırında durum daireleri (Hazırlanan beyaz · Kontrol bekleyen sarı · Müşteriye gönderilen mavi · Onaylanan yeşil · İptal edilecek kırmızı);
   Onaylanan yalnız OBL, MN, MKB (soum_durum_ata RPC de denetler); YD satırına işlenen teklif otomatik mavi (DB tetikleyicisi); aynı içerik 60 sn içinde ikinci kez kaydedilmez (form + DB tetikleyicisi);
   aynı proje adıyla ikinci kayıtta hangilerinin geçerli olduğu sorulur (soum_gecerli_ata); geçersizler gizlenir, "Geçerli olmayanları göster" ile görünür ve yeniden geçerliye alınabilir. */
/* SOUM-261126-ARSIV-KATEGORI (26.11.2026, Melike Başaran; Melih onayı): arşiv YD formları gibi kategorilere ayrılır — 1 Müşteriye Gönderilen (yeşil, YD satırına işlenince otomatik) · 2 Kontrol Bekleyen (sarı, "Kontrol İste") · 3 Teklif Bekleniyor (beyaz) · 4 Revizyon İstendi (turuncu, YD otomatik) · 5 İptal (kırmızı, YD otomatik; yalnız "Geçerli olmayanları göster" işaretliyken). Daireler ve Onaylanan kalktı; ✕ (geçersiz yap) / Geçerliye al yalnız formu hazırlayana. */
/* SOUM-261126-MKB11 (26.11.2026, Melike Başaran): arşiv satırları YD formları gibi kategori tonuyla boyanır (Durum yazı sütunu kalktı); Sayım'a dB yanına L ve H (3 · Pozlar L/H ile farkta uyarı); Sde-Sdb ve Cuisine ekstra malzeme sütunu olmaktan çıktı, ekstra malzemelerden önce Banyo ve Mutfak adıyla. */
/* SOUM-261127-MKB14 (27.11.2026, Melike Başaran; ONAY-MKB-OTO): "Müşteriye Gönderilen" teklifler arşivin altında katlanır "Tamamlanan Teklifler" bölümünde; yeni kategori "Teklif Müşteriye Gönderilmeyi Bekliyor" (gonderilecek, mavi) — Kontrol Bekleyen satırındaki "Kontrol edildi" düğmesi (OBL, MN, MKB) formu açar, teklif PDF'ini "Projeyi mail at" ile mail olarak gönderir ve satırı bu kategoriye alır; bu durumdaki formda "PDF oluştur" kapalı. */
const DURUM_BG={yonetim:"#efe3fb",gonderilecek:"#dcecfb",gonderildi:"#e0f5e0",kontrol:"#fff6cc",hazirlandi:"#ffffff",revizyon:"#ffe5cc",iptal:"#fadcdc"};
const DURUM_L=[["gonderilecek","Teklif Müşteriye Gönderilmeyi Bekliyor","#2d7fc1"],["yonetim","Yönetim Onayı Bekliyor","#8e44ad"], /* SOUM-261130-MKB19-YONETIM */["gonderildi","Müşteriye Gönderilen","#27ae60"],["kontrol","Kontrol Bekleyen","#f2c94c"],["hazirlandi","Teklif Bekleniyor","#ffffff"],["revizyon","Revizyon İstendi","#f2994a"],["iptal","İptal","#eb5757"]];
function durumKat(r){ const d=r.durum||"hazirlandi"; return d==="onaylandi"?"gonderildi":(DURUM_L.some(x=>x[0]===d)?d:"hazirlandi"); }
function kontrolYetki(){ return true; } /* SOUM-261127-MKB14 */ /* SOUM-261127-MKB15: Kontrol edildi herkes tarafından işaretlenebilir (27.11.2026, MKB) */
/* SOUM-261130-MKB19-YONETIM (30.11.2026, Melike Başaran; Melih: onay AYO): YD1 revizyon teklifi Kontrol edildi'den sonra mail gitmeden «Yönetim Onayı Bekliyor»a düşer, AYO'ya bildirim maili gider;
   AYO «Yönetim onayı ver» ile onaylayınca önizleme + gönderim onayı → proje maili → «Teklif Müşteriye Gönderilmeyi Bekliyor». */
/* SOUM-261130-MKB21 (30.11.2026, Melike Başaran; ONAY-MKB-OTO): yönetim onayı AYO yerine MK Mehmet Konak. */ const YONETIM_KOD="MK", YONETIM_AD="Mehmet Konak";
function ayoMi(){ const k=xlKisi(); return !!(k&&String(k.kod||"").toUpperCase()===YONETIM_KOD); }
async function kontrolEdildi(r,yon){ if(!r) return; if(yon&&!ayoMi()){ alert("Yönetim onayını yalnız "+YONETIM_AD+" verebilir."); return; }
  if(yon){ if(!confirm("#"+formNo(r)+" "+(r.proje||"")+"\n\nYönetim onayı verilecek; teklif PDF'i ve notlar önizlenip gönderimi onaylarsanız proje maili gidecek ve kayıt «Teklif Müşteriye Gönderilmeyi Bekliyor» başlığına geçecek. Devam edilsin mi?")) return;
    if(!(await formAc(r))) return; await new Promise(z=>setTimeout(z,400)); try{ await S.iskKP; }catch(_e){} /* SOUM-261210-MKB55 */ if(iskKilitli()){ durum("Özel iskonto / fiyat onayı beklendiği için mail gönderilmedi. Neden: "+esc(iskNeden()),"hata"); return; }
    const ok=await projeMail({oto:1}); if(ok===false) return; if(!ok){ durum("Proje maili gönderilemediği için kayıt Yönetim Onayı Bekliyor'da kaldı.","hata"); return; }
    const x=await SB.rpc("soum_durum_ata",{p_id:+r.id,p_durum:"gonderilecek",p_kisi:dzKisi(r)}); /* SOUM-261202-MKB38 */ if(x.error){ alert("Durum kaydedilemedi: "+x.error.message); return; }
    if(S.kaynak) S.kaynak.durum="gonderilecek"; $("durum").insertAdjacentHTML("beforeend",' <span class="mini">· Yönetim onayı verildi; kayıt «Teklif Müşteriye Gönderilmeyi Bekliyor» başlığına alındı.</span>'); arsivYukle(); return; } if(!kontrolYetki()){ alert("Kontrol edildi yalnız OBL, MN ve MKB içindir."); return; } if(!r.form_yolu){ alert("Bu kaydın formu yok; önce formu kaydediniz."); return; }
  if(!confirm("#"+formNo(r)+" "+(r.proje||"")+"\n\nTeklif kontrol edildi olarak işaretlenecek, teklif PDF'i proje maili ile gönderilecek ve kayıt «Teklif Müşteriye Gönderilmeyi Bekliyor» başlığına geçecek. Devam edilsin mi?")) return;
  if(!(await formAc(r))) return; await new Promise(z=>setTimeout(z,400)); try{ await S.iskKP; }catch(_e){} /* SOUM-261210-MKB55 */
  if(iskKilitli()){ durum("Özel iskonto / fiyat onayı beklendiği için mail gönderilmedi; kayıt Kontrol Bekleyen'de kaldı. Neden: "+esc(iskNeden()),"hata"); return; }
  { const E=pnEksik(); if(E.length){ E.forEach(e=>e.style.outline="2px solid #b00020"); durum("Proje bilgilerinde zorunlu alanlar eksik; mail gönderilmedi, kayıt Kontrol Bekleyen'de kaldı.","hata"); return; } }
  { const bl=String((S.ydSec&&S.ydSec.blok)||(S.yd&&S.yd.blok)||"").toUpperCase(); if(bl==="YD1"&&(r.revize||$("f_revize").value==="1"||(S.kaynak&&S.kaynak.revize))){ /* SOUM-261130-MKB19-YONETIM */
    const x=await SB.rpc("soum_durum_ata",{p_id:+r.id,p_durum:"yonetim",p_kisi:dzKisi(r)}); /* SOUM-261202-MKB38 */ if(x.error){ alert("Durum kaydedilemedi: "+x.error.message); return; }
    let mb=""; try{ const k=xlKisi(), q=await SB.functions.invoke("soum-proje-mail",{body:{mod:"yonetim",blok:bl,proje:$("f_proje").value,firma:$("f_firma").value,ref:$("f_ref").value,form_no:String(formNo(r)||r.id),gonderen:k?(k.kod+" — "+k.ad):""}}); mb=!q.error&&q.data&&q.data.ok?" "+YONETIM_AD+"'a bildirim maili gönderildi.":" ("+YONETIM_AD+" bildirim maili gönderilemedi.)"; }catch(e){ mb=" ("+YONETIM_AD+" bildirim maili gönderilemedi.)"; }
    if(S.kaynak) S.kaynak.durum="yonetim"; durum("YD1 revizyon teklifi kontrol edildi; kayıt «Yönetim Onayı Bekliyor» başlığına alındı."+mb,"ok"); arsivYukle(); return; } }
  const ok=await projeMail({oto:1}); if(ok===false) return; if(!ok){ durum("Proje maili gönderilemediği için kayıt Kontrol Bekleyen'de kaldı.","hata"); return; }
  const x=await SB.rpc("soum_durum_ata",{p_id:+r.id,p_durum:"gonderilecek",p_kisi:dzKisi(r)}); /* SOUM-261202-MKB38 */ if(x.error){ alert("Durum kaydedilemedi: "+x.error.message); return; }
  if(S.kaynak) S.kaynak.durum="gonderilecek"; $("durum").insertAdjacentHTML("beforeend",' <span class="mini">· Kayıt «Teklif Müşteriye Gönderilmeyi Bekliyor» başlığına alındı.</span>'); arsivYukle(); }
function hazirlayanMi(r){ const k=xlKisi(); if(!k||!k.kod) return false; const ok=String(r.olusturan_kisi||"").split(/\s+[—-]\s+/)[0].trim().toUpperCase(); return !!ok&&ok===String(k.kod).toUpperCase(); }
const ONAY_IZIN=["OBL","MN","MKB"];
function onayIzin(){ const k=xlKisi(); return !!(k&&ONAY_IZIN.includes(String(k.kod||"").toUpperCase())); }
function benAd(){ const k=xlKisi(); return k?(k.kod+" — "+k.ad):(typeof ARB_EMAIL!=="undefined"?ARB_EMAIL:""); }
function arsivUst(){ return new Set(ARSIV.filter(x=>x.kaynak_id&&x.form_yolu).map(x=>{ const k=ARSIV.find(y=>y.id===x.kaynak_id); return k&&(String(k.ref||"")===String(x.ref||"")||!(+k.poz_adet>0))?x.kaynak_id:null; }).filter(v=>v!=null)); }
function durumHtml(r){ const d=durumKat(r), x=DURUM_L.find(y=>y[0]===d); return '<span title="'+esc(x[1])+(r.durum_kisi?" · "+esc(r.durum_kisi):"")+'" style="display:inline-block;white-space:nowrap;padding:1px 7px;border-radius:9px;font-size:11px;border:1px solid #999;background:'+x[2]+';color:'+(d==="iptal"||d==="gonderildi"?"#fff":"#222")+'">'+x[1]+'</span>'; }
async function durumAta(id,d){ if(d==="onaylandi"&&!onayIzin()){ alert("Onaylanan durumunu yalnız OBL, MN ve MKB seçebilir."); return; }
  const r=await SB.rpc("soum_durum_ata",{p_id:+id,p_durum:d,p_kisi:d==="hazirlandi"?benAd():dzKisi(ARSIV.find(y=>String(y.id)===String(id)))}); /* SOUM-261202-MKB38 */ if(r.error){ alert("Durum kaydedilemedi: "+r.error.message); return; } arsivYukle(); }
async function gecerliAta(ge,gz){ const r=await SB.rpc("soum_gecerli_ata",{p_gecerli:ge||[],p_gecersiz:gz||[]}); if(r.error){ alert("Geçerlilik kaydedilemedi: "+r.error.message); return false; } if($("arsivIc").style.display!=="none") arsivYukle(); return true; }
async function gecerliSor(yeniId,proje){ try{ const p=nrmTxt(proje||""); if(!p) return;
  const q=await SB.from("soum_teklif").select("*").order("olusturma",{ascending:false}).limit(500); if(q.error) throw q.error; ARSIV=q.data||[];
  const ust=arsivUst(), L=ARSIV.filter(x=>!ust.has(x.id)&&nrmTxt(x.proje||"")===p); if(L.length<2) return;
  const tf=d=>d?new Date(d).toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
  const para=(v,pb)=>v==null?"":(+v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+(pb==="GBP"?" £":" €");
  const o=document.createElement("div"); o.id="gecerliPen"; o.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:9999;display:flex;align-items:center;justify-content:center";
  o.innerHTML='<div style="background:#fff;border-radius:8px;padding:16px 18px;max-width:760px;width:92%;max-height:80vh;overflow:auto;box-shadow:0 6px 24px rgba(0,0,0,.25)"><div style="font-weight:600;margin-bottom:6px">Arşivde aynı proje adıyla ('+esc(proje)+') '+(L.length-1)+' başka kayıt var. Hangileri geçerli?</div>'
   +'<div class="mini" style="margin-bottom:8px">Geçerli olmayanlar arşivde gizlenir; "Geçerli olmayanları göster" ile görünür ve yeniden geçerliye alınabilir.</div><table style="width:100%"><thead><tr><th></th><th>No</th><th class="l">Oluşturma</th><th>Ref</th><th class="l">Firma</th><th>Tutar</th><th class="l">Oluşturan</th></tr></thead><tbody>'
   +L.map(r=>'<tr><td><input type="checkbox" data-gs="'+r.id+'" style="width:auto"'+(r.id===yeniId||r.gecerli!==false?" checked":"")+'></td><td><b>#'+formNo(r)+'</b>'+(r.id===yeniId?' <span class="mini">(yeni)</span>':'')+'</td><td class="l">'+tf(r.olusturma)+'</td><td>'+esc(r.ref)+'</td><td class="l">'+esc(r.firma)+'</td><td class="num">'+para(r.toplam,r.para_birimi)+'</td><td class="l mini">'+esc(r.olusturan_kisi)+'</td></tr>').join("")
   +'</tbody></table><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn2" data-gk="hepsi">Hepsi geçerli</button><button class="btn2" data-gk="son">Yalnız son kayıt geçerli</button><button class="btn2" data-gk="sec"><b>Seçilenleri kaydet</b></button><button class="btn2" data-gk="kapat" style="margin-left:auto">Şimdi değil</button></div></div>';
  document.body.appendChild(o);
  o.querySelectorAll("[data-gk]").forEach(b=>b.onclick=async()=>{ const t=b.dataset.gk; if(t==="kapat"){ o.remove(); return; }
    const ids=L.map(r=>r.id); let ge;
    if(t==="hepsi") ge=ids; else if(t==="son") ge=[yeniId]; else ge=[...o.querySelectorAll("[data-gs]:checked")].map(x=>+x.dataset.gs);
    if(!ge.length){ alert("En az bir kayıt geçerli olmalıdır."); return; }
    if(await gecerliAta(ge,ids.filter(i=>!ge.includes(i)))){ o.remove(); durum("Geçerlilik kaydedildi: "+ge.length+" geçerli, "+(ids.length-ge.length)+" geçersiz (arşivde gizlendi).","ok"); } });
 }catch(e){ console.warn("geçerlilik",e); } }

function dzMi(r){ let x=r, g=0; while(x&&g++<50){ if(/düzeltme/i.test(x.durum_kisi||"")) return true; if(!x.kaynak_id) break; const k=ARSIV.find(y=>y.id===x.kaynak_id); if(!k||(String(k.ref||"")!==String(x.ref||"")&&+k.poz_adet>0)) break; x=k; } return false; } /* SOUM-261202-MKB38 (02.12.2026, Melike Başaran): düzeltme görmüş form, Kontrol İste / Kontrol edildi / gönderim sonrasında da arşivde «(düzeltme)» ile görünür */
function dzKisi(r){ return benAd()+(r&&(/düzeltme/i.test(r.durum_kisi||r.durumKisi||"")||(r.durum_kisi!==undefined&&dzMi(r)))?" · düzeltme":""); } /* SOUM-261202-MKB38 */
function formNo(r){ return r?r.id:null; } /* SOUM-261203-KAYITNO (03.12.2026, Melih): form numarası (zincirin ilk kaydı) kaldırıldı; her yerde kayıt numarası (#id) gösterilir */ /* SOUM-261126-MKB9-FNO (26.11.2026, Melike Başaran): form numarası = formun arşivdeki ilk kaydının no'su; aynı formun yeniden kaydı aynı numarayı taşır */
async function arsivYukle(){ $("arsivDurum").textContent="Yükleniyor…";
  try{ const r=await SB.from("soum_teklif").select("*").order("olusturma",{ascending:false}).limit(500); if(r.error) throw r.error; ARSIV=r.data||[]; $("arsivDurum").textContent=ARSIV.length+" teklif"; arsivCiz(); try{ bagsizSay(); }catch(e){} /* SOUM-261209-YDBAGLA */ }
  catch(e){ $("arsivDurum").textContent="Arşiv okunamadı: "+(e.message||e); } }
function arsivCiz(){ const ust=new Set(ARSIV.filter(x=>x.kaynak_id&&x.form_yolu).map(x=>{ const k=ARSIV.find(y=>y.id===x.kaynak_id); return k&&(String(k.ref||"")===String(x.ref||"")||!(+k.poz_adet>0))?x.kaynak_id:null; }).filter(v=>v!=null)); /* SOUM-261123-UZERINE: yerine yeni kayıt gelen eski sürümler listede gizli */ const q=nrmTxt($("arsivAra").value), L=ARSIV.filter(r=>!ust.has(r.id)).filter(r=>!!r.form_yolu) /* SOUM-261130-MKB25-ARSIV (30.11.2026, Melike Başaran): formu olmayan arşiv kayıtları (Excel indirmeleri, «(elle, PDF)» kayıtları) listede ayrı satır olarak gösterilmez; kayıtlar DB'de kalır */.filter(r=>r.gecerli!==false||($("arsivGecersiz")||{}).checked).filter(r=>!q||nrmTxt(["#"+formNo(r),r.proje,r.firma,r.ref,r.hazirlayan,r.par,r.olusturan_kisi,r.duzenleyen,r.dosya_adi].join(" ")).includes(q));
  const tf=d=>d?new Date(d).toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
  const para=(v,p)=>v==null?"":(+v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+(p==="GBP"?" £":" €");
  $("arsivListe").innerHTML=L.length?'<table><thead><tr><th>No</th><th class="l">Oluşturma</th><th class="l">Proje</th><th class="l">Firma</th><th>Ref</th><th>Dil</th><th>Poz</th><th>Ürün</th><th>Livré / Delivered</th><th class="l">Hazırlayan</th><th class="l">Oluşturan</th><th class="l">Düzenleyen</th><th></th></tr></thead><tbody>'
    +DURUM_L.filter(([k])=>k!=="gonderildi").concat([["gonderildi","Müşteriye Gönderilen","#27ae60"]]).filter(([k])=>k!=="iptal"||($("arsivGecersiz")||{}).checked).map(([k,ad,c])=>{ const LK=L.filter(r=>durumKat(r)===k), tam=k==="gonderildi", tamAc=!!window.SOUM_TAM_AC; return LK.length?(tam?'<tr><td colspan="13" class="l" data-tam="1" style="cursor:pointer;background:#eef3ee;color:#1d5e2e;font-weight:700;border-top:3px double #555">'+(tamAc?"▾":"▸")+' Tamamlanan Teklifler ('+LK.length+') <span class="mini" style="font-weight:400">— müşteriye gönderilenler; açmak/kapatmak için tıklayınız</span></td></tr>':'')+((tam&&!tamAc)?'':'<tr><td colspan="13" class="l" style="background:'+c+';color:'+(k==="iptal"||k==="gonderildi"||k==="gonderilecek"||k==="yonetim"?"#fff":"#222")+';font-weight:600;border-top:2px solid #555">'+ad+' ('+LK.length+')</td></tr>'+LK.map(r=>'<tr style="background:'+DURUM_BG[k]+(r.gecerli===false?';opacity:.55" title="Geçerli değil"':'" title="'+esc(ad)+(r.durum_kisi?' · '+esc(r.durum_kisi):'')+'"')+'><td><b>#'+formNo(r)+'</b>'+(r.gecerli===false?' <span class="mini">(geçersiz)</span>':'')+'</td><td class="l">'+tf(r.olusturma)+'</td><td class="l">'+esc(r.proje)+(r.revize?' <span class="mini">(revize)</span>':'')+(dzMi(r)?' <span class="mini" style="color:#c0392b;font-weight:700">(düzeltme)</span>':'') /* SOUM-261202-MKB36-DUZELTME */ /* SOUM-261202-MKB38: kontrol edildikten sonra da kalır */+'</td><td class="l">'+esc(r.firma)+'</td><td>'+esc(r.ref)+'</td><td>'+(r.dil==="en"?"EN":"FR")+'</td><td>'+(r.poz_adet??"")+'</td><td>'+(r.urun_adet??"")+'</td><td class="num">'+para(r.toplam,r.para_birimi)+'</td><td class="l">'+esc(r.hazirlayan)+'</td><td class="l mini">'+esc(r.olusturan_kisi)+'</td><td class="l mini">'+esc(r.duzenleyen||"")+'</td><td style="white-space:nowrap">'+(r.depo_yolu&&!xlYasakMi()?'<button class="btn2" data-ai="'+r.id+'">Excel</button>':'')+(r.form_yolu?' <button class="btn2" data-af="'+r.id+'">Formu aç</button>'+(tam?' <button class="btn2" data-arv="'+r.id+'" title="Kayıtlı formu revizyon olarak aç">Revize</button>':'') /* SOUM-261202-MKB37: Revize yalnız Müşteriye Gönderilen formlarda */:'')+(hazirlayanMi(r)?' <button class="btn2" data-agc="'+r.id+'" title="'+(r.gecerli===false?'Geçerliye al':'Geçersiz yap')+' (yalnız hazırlayan)">'+(r.gecerli===false?'Geçerliye al':'✕')+'</button>':'')+(k==="yonetim"?(ayoMi()?' <button class="btn2" data-ayo="'+r.id+'" title="Yönetim onayı verir; teklif PDF\'i ve notlar önizlenip onaylanınca proje maili gider" style="background:#8e44ad;color:#fff">Yönetim onayı ver</button>':' <span class="mini">'+YONETIM_AD+' onayı bekleniyor</span>'):'')+(k==="kontrol"&&kontrolYetki()?' <button class="btn2" data-ake="'+r.id+'" title="Teklifi Teklif Müşteriye Gönderilmeyi Bekliyor\'a alır ve teklif PDF\'ini proje maili ile gönderir" style="background:#2d7fc1;color:#fff">Kontrol edildi</button>':'')+'</td></tr>').join("")):""; }).join("")+'</tbody></table>'
    :'<div class="bos">'+(ARSIV.length?"Aramaya uyan teklif yok.":"Henüz kayıtlı teklif yok.")+'</div>';
  document.querySelectorAll("[data-ai]").forEach(b=>b.onclick=async()=>{ const r=ARSIV.find(x=>String(x.id)===b.dataset.ai); if(!r) return;
    try{ const d=await SB.storage.from("soum-teklif").download(r.depo_yolu); if(d.error) throw d.error; const a=document.createElement("a"); a.href=URL.createObjectURL(d.data); a.download=r.dosya_adi||"teklif.xlsx"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000); }
    catch(e){ alert("İndirilemedi: "+(e.message||e)); } });
  document.querySelectorAll("[data-af]").forEach(b=>b.onclick=()=>formAc(ARSIV.find(x=>String(x.id)===b.dataset.af))); /* SOUM-261113-KAYDET */
  document.querySelectorAll("[data-arv]").forEach(b=>b.onclick=()=>revizeAc(ARSIV.find(x=>String(x.id)===b.dataset.arv))); /* SOUM-REVIZE-ARSIV */
  document.querySelectorAll("[data-tam]").forEach(b=>b.onclick=()=>{ window.SOUM_TAM_AC=!window.SOUM_TAM_AC; arsivCiz(); }); /* SOUM-261127-MKB14 */
  document.querySelectorAll("[data-ake]").forEach(b=>b.onclick=()=>kontrolEdildi(ARSIV.find(x=>String(x.id)===b.dataset.ake))); /* SOUM-261127-MKB14 */
  document.querySelectorAll("[data-ayo]").forEach(b=>b.onclick=()=>kontrolEdildi(ARSIV.find(x=>String(x.id)===b.dataset.ayo),true)); /* SOUM-261130-MKB19-YONETIM */
  document.querySelectorAll("[data-agc]").forEach(b=>b.onclick=()=>{ const id=+b.dataset.agc, r=ARSIV.find(x=>x.id===id); if(r&&!hazirlayanMi(r)){ alert("Yalnız formu hazırlayan değiştirebilir."); return; } if(r) gecerliAta(r.gecerli===false?[id]:[],r.gecerli===false?[]:[id]); }); /* SOUM-261126-ARSIV-DURUM */ }
/* SOUM-261209-YDBAGLA (09.12.2026, Melih): YD satırına bağlı olmayan eski arşiv kayıtları (Excel, geçersiz dahil) «YD'ye bağlı olmayanlar» penceresinde listelenir;
   «YD satırına bağla» tüm YD1/YD2 satırlarından (her durum) seçtirir, RPC soum_yd_bagla kaydı + zincirini + aynı ref ve proje adlı bağsız kayıtları bağlar. Yeni kayıt DB'de YD satırsız eklenemez (trg_soum_teklif_yd_zorunlu). */
async function bagsizSay(){ const b=$("arsivBagsiz"); if(!b) return; try{ const r=await SB.from("soum_teklif").select("id",{count:"exact",head:true}).is("yd_satir_id",null); const n=r.count||0; b.style.display=n?"":"none"; b.textContent="YD'ye bağlı olmayanlar ("+n+")"; }catch(e){} }
async function bagsizAc(){
  const kisi=((iskKod()||"")+((iskKisi()||{}).ad?" — "+iskKisi().ad:"")).trim();
  const ov=document.createElement("div"); ov.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;z-index:10003";
  ov.innerHTML='<div style="background:#fff;border-radius:10px;padding:14px 16px;width:min(980px,96vw);max-height:88vh;display:flex;flex-direction:column"><div style="display:flex;align-items:center;margin-bottom:6px"><b>YD Satış satırına bağlı olmayan arşiv kayıtları</b><span style="flex:1"></span><button type="button" data-x style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div>'
   +'<div class="mini" style="margin-bottom:8px">Her kayıt için «YD satırına bağla»ya basıp teklifin ait olduğu YD Satış 1/2 projesini seçiniz. Aynı ref ve proje adlı diğer bağsız kayıtlar ve revizyon zinciri birlikte bağlanır. Proje YD formunda yoksa önce YD Satış formunda satırını açtırınız.</div>'
   +'<div data-l style="overflow:auto;flex:1">Yükleniyor…</div></div>';
  document.body.appendChild(ov); const kap=()=>{ ov.remove(); bagsizSay(); }; ov.querySelector("[data-x]").onclick=kap; const Lel=ov.querySelector("[data-l]");
  const tf=d=>d?new Date(d).toLocaleDateString("tr-TR"):"";
  const yukle=async()=>{ const r=await SB.from("soum_teklif").select("id,olusturma,proje,firma,ref,hazirlayan,olusturan_kisi,gecerli,form_yolu,toplam,para_birimi").is("yd_satir_id",null).order("proje").order("olusturma"); if(r.error){ Lel.textContent="Okunamadı: "+r.error.message; return; }
    const L=r.data||[]; if(!L.length){ Lel.innerHTML='<div class="bos">Bağlanacak kayıt kalmadı. Teşekkürler.</div>'; return; }
    Lel.innerHTML='<table style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr style="text-align:left;background:#f2f5f8"><th style="padding:4px">No</th><th>Tarih</th><th>Proje</th><th>Firma</th><th>Ref</th><th>Oluşturan</th><th>Tür</th><th></th></tr></thead><tbody>'
     +L.map(x=>'<tr style="border-top:1px solid #e3e8ee'+(x.gecerli===false?';color:#777':'')+'"><td style="padding:4px">#'+x.id+'</td><td>'+tf(x.olusturma)+'</td><td>'+esc(x.proje||"")+'</td><td>'+esc(x.firma||"")+'</td><td>'+esc(x.ref||"")+'</td><td class="mini">'+esc(x.olusturan_kisi||"")+'</td><td class="mini">'+(x.form_yolu?"Form":"Excel")+(x.gecerli===false?" · geçersiz":"")+'</td><td style="text-align:right;white-space:nowrap"><button type="button" class="btn2" data-b="'+x.id+'">YD satırına bağla</button></td></tr>').join("")+'</tbody></table>';
    Lel.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>secAc(L.find(x=>String(x.id)===b.dataset.b))); };
  const secAc=async(t)=>{ if(!kisi){ alert("Önce kişi seçiniz (formun üstündeki kullanıcı)."); return; }
    let Y=[]; try{ const q=await SB.rpc("soum_yd_tum"); if(q.error) throw q.error; Y=q.data||[]; }catch(e){ alert("YD satırları okunamadı: "+(e.message||e)); return; }
    const o2=document.createElement("div"); o2.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;z-index:10004";
    o2.innerHTML='<div style="background:#fff;border-radius:10px;padding:14px 16px;width:min(860px,95vw);max-height:85vh;display:flex;flex-direction:column"><div style="display:flex;align-items:center;margin-bottom:8px"><b>#'+t.id+' '+esc(t.proje||"")+' ('+esc(t.firma||"")+') — YD satırı seçiniz</b><span style="flex:1"></span><button type="button" data-x style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div>'
     +'<input data-q placeholder="Proje, müşteri…" style="padding:6px 8px;border:1px solid #cdd6df;border-radius:6px;margin-bottom:8px;font:inherit"><div data-l style="overflow:auto;flex:1"></div></div>';
    document.body.appendChild(o2); const k2=()=>o2.remove(); o2.querySelector("[data-x]").onclick=k2;
    const q=o2.querySelector("[data-q]"), L2=o2.querySelector("[data-l]"); q.value=String(t.proje||"").replace(/\s*-\s*(REVIZE|WINDOWS).*$/i,"").split(/\s+/).slice(0,2).join(" ");
    const ciz=()=>{ const w=nrmTxt(q.value).split(" ").filter(Boolean); const M=Y.filter(r=>{ const s2=nrmTxt([r.blok,r.proje,r.musteri,r.durum].join(" ")); return w.every(k=>s2.includes(k)); });
      L2.innerHTML=M.length?'<table style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr style="text-align:left;background:#f2f5f8"><th style="padding:4px">Blok</th><th>Proje</th><th>Müşteri</th><th>Durum</th><th>Gelen</th><th></th></tr></thead><tbody>'+M.map(r=>'<tr style="border-top:1px solid #e3e8ee"><td style="padding:4px">'+esc(r.blok)+'</td><td>'+esc(r.proje||"")+'</td><td>'+esc(r.musteri||"")+'</td><td class="mini">'+esc(r.durum||"")+'</td><td class="mini">'+tf(r.gelen_tarih)+'</td><td style="text-align:right"><button type="button" class="btn2" data-s="'+r.id+'">Bağla</button></td></tr>').join("")+'</tbody></table>':'<div class="mini">Aramaya uyan YD satırı yok. Aramayı kısaltınız; proje YD formunda yoksa önce satırını açtırınız.</div>';
      L2.querySelectorAll("[data-s]").forEach(b=>b.onclick=async()=>{ const y=Y.find(r=>String(r.id)===b.dataset.s); if(!confirm("#"+t.id+" "+(t.proje||"")+" → "+y.blok+" "+(y.proje||"")+" ("+(y.musteri||"")+") bağlansın mı?")) return;
        try{ const r=await SB.rpc("soum_yd_bagla",{p_id:t.id,p_yd:y.id,p_kisi:kisi}); if(r.error) throw r.error; k2(); durum(r.data+" arşiv kaydı "+esc(y.blok+" "+(y.proje||""))+" satırına bağlandı.","ok"); await yukle(); try{ arsivYukle(); }catch(e){} }
        catch(e){ alert("Bağlanamadı: "+(e.message||e)); } }); };
    q.oninput=ciz; ciz(); q.focus(); };
  await yukle(); }
if($("arsivBagsiz")) $("arsivBagsiz").onclick=bagsizAc;
/* SOUM-261113-KAYDET (13.11.2026, Melike Başaran): "Formu kaydet" — formun tüm durumu (pozlar, görseller, ekstra seçimleri, alanlar, Sayım/Proje Notu dosyaları) soum-teklif deposuna JSON
   (form/YYYY/MM/…) ve Teklif arşivine satır (soum_teklif.form_yolu); arşivde "Formu aç" kaydedildiği hâliyle yükler. Her kayıt yeni satırdır (eski sürümler kalır). */
const FORM_GRUP=["f_proto","f_temoin","f_vitro","f_k_den","f_k_pervaz","f_k_sove"];
const dosyaTem=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/[^\w.\-]+/g,"_").slice(0,80);
async function formKaydet(o){ o=o||{}; if(!ydZorunlu()) return; /* SOUM-261203-YDZORUNLU */ if(revEksik()) return; if(kayitKilitli()){ durum("Bu teklif müşteriye gönderildi (Tamamlanan Teklifler); revizyon açılmadan yeniden kaydedilemez. Değişiklik için arşivde <b>Revize</b> ile açınız.","uyari"); return; } /* SOUM-261130-MKB19 */ /* SOUM-REVIZE-ARSIV */ nkGonder(true); /* SOUM-261126-MKB9-NOT */
  if(!S.poz.length&&!o.pb){ durum("Önce Pencad raporunu okuyunuz ya da arşivden bir form açınız.","hata"); return; }
  if(!S.poz.length){ const K=S.kf||{}, y=S.ydSec||{}; if(!$("f_proje").value) $("f_proje").value=K.pn_proje||String(y.proje||"").toUpperCase(); if(!$("f_firma").value) $("f_firma").value=K.pn_firma||y.musteri||""; if(!$("f_proje").value){ durum("Proje ismi boş; Proje bilgilerinde Proje ismini doldurunuz.","hata"); return; } } /* SOUM-261130-MKB19: Pencad'siz Proje bilgileri kaydı */
  hesapla(); /* SOUM-261126-ARSIV-DURUM: mükerrer kayıt engeli */ if(S.kaydKilit){ durum("Kayıt sürüyor, lütfen bekleyiniz…","uyari"); return; } const kSig=[$("f_proje").value,$("f_firma").value,$("f_ref").value,n2(H.toplam),arsivNet()].join("|"); if(S.sonKayit&&S.sonKayit.sig===kSig&&Date.now()-S.sonKayit.t<60000){ durum("Bu form az önce aynı içerikle kaydedildi (<b>#"+S.sonKayit.no+"</b>); yeni kayıt açılmadı.","uyari"); return; } S.kaydKilit=1; { const bK=$("btnKaydet"); if(bK) bK.disabled=true; } durum("Form kaydediliyor…");
  try{ if(!SB.storage) throw new Error("depo yok");
    const z=new Date(), kok="form/"+z.toISOString().slice(0,7).replace("-","/")+"/"+z.getTime(), pnot=[];
    for(const d of S.dosya.filter(d=>d.rol==="pnot")){ const yol=kok+"_d"+pnot.length+"_"+dosyaTem(d.f.name); pnot.push(Object.assign({ad:d.f.name},await dpYukle(yol,d.f))); }
    (S.pnotKayit||[]).forEach(k=>{ if(!pnot.some(x=>x.ad===k.ad)) pnot.push(k); });
    const pencad=[]; for(const d of S.dosya.filter(d=>PC_ROL.includes(d.rol))){ const yol=kok+"_p"+pencad.length+"_"+dosyaTem(d.f.name); pencad.push(Object.assign({ad:d.f.name},await dpYukle(yol,d.f))); }
    (S.pcKayit||[]).forEach(k=>{ if(!pencad.some(x=>x.ad===k.ad)) pencad.push(k); }); /* SOUM-261120-PCINDIR */
    const alan={}; document.querySelectorAll("#sonuc input[id],#sonuc select[id],#sonuc textarea[id]").forEach(e=>{ if(e.type==="file"||e.type==="checkbox") return; alan[e.id]={v:e.value,e:e.dataset.elle||""}; });
    const grup={}; FORM_GRUP.forEach(g=>grup[g]=[...document.querySelectorAll("#"+g+" input:checked")].map(x=>x.value));
    const J={v:1,kayit:z.toISOString(),S:{poz:S.poz,ekstra:S.ekstra.map(e=>Object.assign({},e)),ekstraTop:S.ekstraTop,pdfTop:S.pdfTop,of:S.of?{top:S.of.top,ekstra:S.of.ekstra}:null,agacOp:S.agacOp||null /* SOUM-261211-MKB56-AGAC */,dpgf:S.dpgf,cctpAdres:S.cctpAdres,adetTop:S.adetTop,baslik:S.baslik,psi:S.psi,yd:S.yd,firma:S.firma,bas:S.bas||{},rev:S.rev||null,indElle:S.indElle==null?null:S.indElle,isk:{id:S.iskId||null,acik:S.iskAcik||"",fyOnay:S.fyOnay||null,fyBek:S.fyBek||null,onayBrut:S.iskOnayBrut!=null?S.iskOnayBrut:null},uwMod:S.uwMod||"avg",dip:S.dip||null},alan,grup,pnot,pencad,notGorsel:S.notGorsel||{notlar:[],etut:[]},kf:S.kf||null,sayim:(S.sayim||[]).filter(sayimDolu),ydSec:S.ydSec||null,camSecim:S.camSecim||null /* SOUM-261130-MKB20 */}; /* SOUM-261118-NGKORU */ /* SOUM-261118-SAYIM */ /* SOUM-NOT-GORSEL / SOUM-KESIF-FORM */ /* SOUM-REMISE-ELLE / SOUM-UW-MOD / SOUM-DIPNOT */
    const tar=$("f_tarih").value?new Date($("f_tarih").value+"T12:00:00"):z, yy=tar.toISOString().slice(2,10).replace(/-/g,"");
    const ad=("Form_"+$("f_proje").value+"_"+$("f_firma").value+"_"+yy+(EN()?"_EN":"")+(revNo()?"_Revizyon-"+revNo():"")).replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g,"_")+".json", yol=kok+"_"+dosyaTem(ad);
    const up=await SB.storage.from("soum-teklif").upload(yol,new Blob([JSON.stringify(J)],{type:"application/json"}),{upsert:false,contentType:"application/json"}); if(up.error) throw up.error;
    const k=(typeof ARB_EMAIL!=="undefined"&&window.ARB_KISI_AL&&ARB_KISI_AL(ARB_EMAIL))||null;
    const rec={...duzBilgi(),proje:$("f_proje").value,firma:$("f_firma").value,ilgili:$("f_ilgili").value,ref:$("f_ref").value,
      dil:DIL(),bolge:$("f_bolge").value,tarih:tar.toISOString().slice(0,10),par:$("f_par").value,hazirlayan:$("f_haz").value,revize:($("f_revize")||{}).value==="1",
      poz_adet:S.poz.length,urun_adet:H.adet,m2:n2(H.m2),toplam:n2(H.toplam),para_birimi:GBP()?"GBP":"EUR",iskonto:H.X2,agac:arsivAgac(),net_montaj_haric:arsivNet(),yd_satir_id:ydId(),dosya_adi:ad,form_yolu:yol};
    let K0=S.kaynak, uzr=!!(K0&&K0.id&&(String(K0.ref||"")===String(rec.ref||"")||K0.pnSadece)), otoUzr=false; /* SOUM-261130-MKB19 */ if(!uzr&&String(rec.ref||"").trim()){ try{ const q=await SB.from("soum_teklif").select("id,durum,durum_kisi,olusturan_kisi,ref,gecerli").eq("ref",rec.ref).eq("dil",rec.dil).not("form_yolu","is",null).order("id",{ascending:false}).limit(1); const d=q.data&&q.data[0]; if(d&&d.gecerli!==false&&(d.durum||"hazirlandi")==="hazirlandi"&&/düzeltme/i.test(d.durum_kisi||"")){ const a=ARSIV.find(y=>y.id===d.id); K0={id:d.id,formNo:a?formNo(a):d.id,ref:d.ref,durum:"hazirlandi",durumKisi:d.durum_kisi}; uzr=true; otoUzr=true; if(d.olusturan_kisi){ const okod=String(d.olusturan_kisi).split(/\s+[—-]\s+/)[0].trim().toUpperCase(), bkod=String(benAd()).split(/\s+[—-]\s+/)[0].trim().toUpperCase(); rec.olusturan_kisi=d.olusturan_kisi; rec.duzenleyen=okod&&okod!==bkod?benAd():null; } } }catch(e){ console.warn("dzOto",e); } } /* SOUM-261202-MKB38-DUZELTME-UZERINE (02.12.2026, Melike Başaran): düzeltmedeki (Teklif Bekleniyor · düzeltme) formla aynı Ref ve dilde kaydedilen form, arşivden açılmamış olsa da yeni form açmaz, düzeltme formunun üstüne kaydedilir (aynı Form No) */ if(uzr) rec.kaynak_id=K0.id; if(uzr&&K0.durum==="hazirlandi"&&/düzeltme/i.test(K0.durumKisi||"")) rec.durum_kisi=K0.durumKisi; /* SOUM-261202-MKB36-DUZELTME: düzeltme işareti yeni kayda taşınır, Kontrol İste ile kalkar */ /* SOUM-261123-UZERINE (23.11.2026, Melike Başaran): aynı form (aynı Ref) yeniden kaydedilince arşivde yeni satır görünmez, önceki kaydın yerine geçer (eski sürüm veritabanında kalır, listede gizlenir); başkası düzenlediyse Düzenleyen'de görünür */
    const r=await SB.from("soum_teklif").insert(rec).select("id").single(); if(r.error) throw r.error;
    if(rec.duzenleyen&&!otoUzr) duzBildir(rec,J); /* SOUM-DUZENLEYEN */ /* SOUM-261202-MKB38 */ S.kaynak={formNo:(r.data&&r.data.id)||(uzr&&K0.id),id:r.data&&r.data.id,olusturan:rec.olusturan_kisi,toplam:rec.toplam,iskonto:rec.iskonto,J,ref:rec.ref||""};
    S.kaynak.pnSadece=!S.poz.length; S.kaynak.durum=(K0&&uzr&&K0.durum)||""; S.kaynak.durumKisi=rec.durum_kisi||""; setTimeout(butonDurum,0); /* SOUM-261202-MKB36-DUZELTME */ kaydetTik(true); /* SOUM-261130-MKB19 */ S.pnotKayit=pnot; S.pcKayit=pencad; S.sonKayit={sig:kSig,t:Date.now(),no:S.kaynak.formNo}; if(!uzr&&r.data) gecerliSor(r.data.id,rec.proje); /* SOUM-261126-ARSIV-DURUM */ durum("Form Teklif arşivine kaydedildi (Kayıt No <b>#"+S.kaynak.formNo+"</b>): <b>"+esc(ad)+"</b> (arşivde <b>Formu aç</b> ile kaydedildiği hâliyle açılır)"+(uzr?"; önceki kaydın yerine geçti":"")+".","ok"); if($("arsivIc").style.display!=="none") arsivYukle();
  }catch(e){ console.error(e); const mk=/MUKERRER:(\d+)/.exec(String(e.message||e)); if(mk){ const kx=ARSIV.find(x=>String(x.id)===mk[1]); durum("Bu form az önce aynı içerikle kaydedildi (<b>#"+(kx?formNo(kx):mk[1])+"</b>); yeni kayıt açılmadı.","uyari"); } else durum("Form kaydedilemedi: "+esc(e.message||e),"hata"); kaydetTik(false); } finally{ S.kaydKilit=0; const bK=$("btnKaydet"); if(bK) bK.disabled=false; } } /* SOUM-261126-ARSIV-DURUM */
async function formAc(r){ if(!r||!r.form_yolu) return; durum("Kayıtlı form açılıyor…");
  try{ const d=await SB.storage.from("soum-teklif").download(r.form_yolu); if(d.error) throw d.error; const jt=await d.data.text(); formYukle(JSON.parse(jt)); S.kaynak={formNo:formNo(r),id:r.id,olusturan:r.olusturan_kisi||"",toplam:r.toplam,iskonto:r.iskonto,J:JSON.parse(jt),ref:r.ref||"",durum:r.durum||"",durumKisi:r.durum_kisi||"" /* SOUM-261202-MKB36-DUZELTME */,pnSadece:!(+r.poz_adet>0),revize:!!r.revize}; S.ydIdK=r.yd_satir_id||null; /* SOUM-261203-YDZORUNLU */ setTimeout(butonDurum,0); /* SOUM-261130-MKB19 */ /* SOUM-DUZENLEYEN */ /* SOUM-261127-MKB14 durum */
    durum("Kayıtlı form açıldı: <b>"+esc(r.proje||r.dosya_adi||"")+"</b> · "+esc(new Date(r.olusturma).toLocaleString("tr-TR"))+". Değişiklikten sonra yeniden <b>Formu kaydet</b>'e basınız (arşivdeki kaydın yerine geçer).","ok"); ((($("basGit")||{}).closest&&$("basGit").closest(".kart"))||$("sonuc")).scrollIntoView({behavior:"smooth",block:"start"}); /* SOUM-261202-MKB40-BASGIT (02.12.2026, Melike Başaran): arşivden açılan form «Başlıklara git»ten itibaren gösterilir */ return true; }
  catch(e){ console.error(e); durum("Form açılamadı: "+esc(e.message||e),"hata"); } }
function formYukle(J){ const X=J.S||{};
  Object.assign(S,{poz:X.poz||[],ekstra:X.ekstra||[],ekstraTop:X.ekstraTop||0,pdfTop:X.pdfTop==null?null:X.pdfTop,of:X.of||null,agacOp:X.agacOp||null /* SOUM-261211-MKB56-AGAC */,dpgf:X.dpgf||null,cctpAdres:X.cctpAdres||"",adetTop:X.adetTop==null?null:X.adetTop,baslik:X.baslik||[],psi:X.psi==null?null:X.psi,yd:X.yd||null,firma:X.firma||null,bas:X.bas||{},rev:X.rev||null,indElle:X.indElle==null?null:X.indElle,iskId:(X.isk&&X.isk.id)||null,iskAcik:(X.isk&&X.isk.acik)||"",fyOnay:(X.isk&&X.isk.fyOnay)||null,fyBek:(X.isk&&X.isk.fyBek)||null,iskOnayBrut:(X.isk&&X.isk.onayBrut!=null)?+X.isk.onayBrut:null,iskOBY:0,uwMod:X.uwMod||"avg",dip:X.dip||null,kesif:null,rapor:null,pnotKayit:J.pnot||[],pcKayit:J.pencad||[],notGorsel:J.notGorsel||{notlar:[],etut:[]},kf:J.kf||null,sayim:J.sayim||[],ydSec:J.ydSec||null}); /* SOUM-261118-NGKORU */ /* SOUM-261118-SAYIM */ ngCiz(); /* SOUM-NOT-GORSEL */ kfAc(false); /* SOUM-261120-MKB2-KF */ S.camSecim=J.camSecim||null; csCiz(); /* SOUM-261130-MKB20 */
  S.dosya=[]; dosyaCiz(); $("kokDurum").textContent="";
  $("sonuc").style.display="";
  const pl=sec=>S.poz.map((p,i)=>'<label style="display:block;margin:2px 0;white-space:normal"><input type="checkbox" value="'+i+'" style="width:auto;margin-right:5px">'+p.no+' · '+esc(p.kod)+' ('+p.L+'×'+p.H+' · '+(p.F||0)+' adet'/* SOUM-261130-MKB24-ADET */+')</label>').join("")||'<span class="mini">Yok</span>';
  $("f_proto").innerHTML=pl(false); $("f_temoin").innerHTML=pl(false); $("f_vitro").innerHTML=pl(true); /* SOUM-261125-MKB3B */
  notDoldur();
  Object.keys(J.alan||{}).forEach(id=>{ const e=$(id), a=J.alan[id]; if(!e||!a) return; e.value=a.v; if(a.e) e.dataset.elle=a.e; else delete e.dataset.elle; });
  FORM_GRUP.forEach(g=>{ const L=(J.grup||{})[g]||[]; document.querySelectorAll("#"+g+" input").forEach(x=>x.checked=L.includes(x.value)); });
  { const P=$("iskPanel"); if(P){ P.dataset.acik=""; P.dataset.anah=""; } $("f_kat").readOnly=false; } /* SOUM-ISK-ONAY */
  S.kfSon={}; kfForm(true); /* SOUM-261210-MKB54-MONT */
  enGoster(); revGoster(); pozCiz(); hesapla(); notDoldur(); pnotCiz(); dipCiz(); S.iskKP=iskKontrol(); /* SOUM-261210-MKB55 */ }
$("arsivBas").onclick=()=>{ const ic=$("arsivIc"), ac=ic.style.display==="none"; ic.style.display=ac?"":"none"; $("arsivBas").firstChild.textContent=(ac?"▾":"▸")+" Teklif arşivi "; if(ac&&!ARSIV.length) arsivYukle(); };
$("arsivYenile").onclick=arsivYukle; $("arsivAra").oninput=arsivCiz;
setTimeout(dipCiz,0); /* SOUM-DIPNOT */
veriYukle().then(eks=>{ setTimeout(ydUrlAc,0); /* SOUM-YD-AC */ durum(eks.length?"Yüklenemeyen veri: "+eks.join(", ")+".":"Proje klasörünü (ya da dosyaları) seçip <b>Oku</b>'ya basınız.",eks.length?"uyari":""); });

async function ydUrlAc(){ /* SOUM-YD-AC (26.11.2026, Melih): YD1/YD2 formunda satıra sağ tık → "Teklifi Teklif Hazırlama'da aç" bu sayfayı ?teklif=<soum_teklif id>&yd=<satış satırı id> ile açar; satıra işlenmiş arşiv kaydı (yoksa satıra bağlı en son kayıt) yüklenir, indirme düğmelerine kaydırılır; formu olmayan (yalnız Excel) kayıtta Excel indirilir. */
  const q=new URLSearchParams(location.search), tid=q.get("teklif"), yid=q.get("yd"); if(!tid&&!yid) return;
  try{ let r=null;
    if(tid){ const a=await SB.from("soum_teklif").select("*").eq("id",tid).maybeSingle(); if(a.error) throw a.error; r=a.data; }
    if(!r&&yid){ const a=await SB.from("soum_teklif").select("*").eq("yd_satir_id",yid).neq("gecerli",false).not("form_yolu","is",null).order("olusturma",{ascending:false}).limit(1); if(a.error) throw a.error; r=(a.data||[])[0]||null; } /* SOUM-261203-YDAC-FORM (03.12.2026, Melih): YD satırından açılınca arşivde görünen kayıt (formu olan en son geçerli kayıt) gelir; Excel indirme kaydı (form_yolu boş) değil */
    if(!r&&yid){ const a=await SB.from("soum_teklif").select("*").eq("yd_satir_id",yid).order("olusturma",{ascending:false}).limit(1); if(a.error) throw a.error; r=(a.data||[])[0]||null; }
    if(!r){ durum("Bu satış satırına bağlı kayıtlı teklif bulunamadı (Teklif arşivinde yok).","uyari"); return; }
    if(r.form_yolu){ await arsivYukle(); if(await formAc(r)){ $("durum").insertAdjacentHTML("beforeend",' <span class="mini">· Satış formundan açıldı (#'+esc(formNo(r)||r.id)+'). İndirmek için <b>Excel\'i indir</b> / <b>PDF oluştur</b>.</span>'); setTimeout(()=>{ const b=$("btnPdf"); if(b) b.scrollIntoView({behavior:"smooth",block:"center"}); },600); } return; }
    if(r.depo_yolu&&!xlYasakMi()){ const d=await SB.storage.from("soum-teklif").download(r.depo_yolu); if(d.error) throw d.error; const a=document.createElement("a"); a.href=URL.createObjectURL(d.data); a.download=r.dosya_adi||"teklif.xlsx"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000);
      durum("Bu teklifin kayıtlı formu yok; arşivdeki Excel'i indirildi: <b>"+esc(r.dosya_adi||"")+"</b>.","uyari"); return; }
    durum("Bu teklifin kayıtlı formu yok"+(r.depo_yolu?"; Excel'i indirme yetkiniz yok.":"."),"uyari");
  }catch(e){ console.error(e); durum("Teklif açılamadı: "+esc(e.message||e),"hata"); } }
/* ---------------- PDF (SOUM-PDF, 20.10.2026): Offre sayfasının yazdırma görünümü → tarayıcının "PDF olarak kaydet"i (vektör metin, A4) ---------------- */
/* SOUM-261130-MKB25-PDF (30.11.2026, Melike Başaran; ONAY-MKB-OTO): PDF'te logo ile OFFRE/COMMERCIAL OFFER arasında boşluk yok; Notes başlığı Unit/Total Price gibi yeşil; sertifika görseli üstteki tablo çizgilerinin devamı çerçeveli; poz adları («WE - A7») tire/boşlukta bölünmez, yalnız «/» sonrasında alt satıra geçer */
const vgB=s=>String(s).replace(/,(?!\d)/g,",<wbr>"); /* SOUM-261202-MKB44: PDF'te virgülden sonra alt satıra geçilebilir (1,94 gibi sayılar bölünmez) */
const refNw=s=>String(s==null?"":s).split("/").map(x=>'<span style="white-space:nowrap">'+esc(x).replace(/\([^()]*\)/g,m=>'<span class="rp">'+m+'</span>')+'</span>').join("/<wbr>"); /* SOUM-261207-AN-POZAD: parantez içi kısım .rp (sığmazsa küçültülür) */
function pdfYap(Y){ Y=Y&&Y.yakala?Y:null; /* SOUM-PROJE-MAIL: Y.yakala → HTML yakalanır, pencere açılmaz */ if(revEksik()) return; /* SOUM-REVIZE-ARSIV */
  if(!S.poz.length) return;
  const w=Y?{document:{open(){},write(x){ Y.html=x; },close(){}}}:window.open("","_blank"); if(!w){ durum("Açılır pencere engellendi; tarayıcıda bu siteye açılır pencere izni veriniz.","hata"); return; }
  hesapla(); const h=H; window.SOUM_PDF_TR=1; setTimeout(()=>{ window.SOUM_PDF_TR=0; },0); /* SOUM-261127-PDFVEKTOR (MKB): PDF'te sayılar ve tarih Excel gibi (1,94 · 25.11.2026) — İngilizcede de */
  const eu=v=>typeof v==="number"?dP(n2(v)):esc(v), en=EN(); const pdP=v=>en&&GBP()&&v!=null&&!isNaN(v)?'<div class="gbp"><span>£</span><span>'+dN(v,2)+'</span></div>':dP(v); /* SOUM-261130-MKB18: İngilizce £ fiyatlar Excel muhasebe biçimi — £ solda, tutar sağda */
  /* SOUM-UK: PDF sütunları dile göre; İngilizcede boş Building / Fixing / Resistance class gösterilmez */
  const bosmu=f=>S.poz.every(p=>!String(f(p)==null?"":f(p)).trim());
  const PK=(en?[["no","No"],["fac",basAd("fac","Fixing"),bosmu(p=>p.facade)],["bina",({"Kat":"Floor","Bina":"Building","Cephe":"Facade"})[basAd("bina","Building")]||basAd("bina","Building"),bosmu(p=>p.bina)],["ref","Ref.",true/* SOUM-261202-MKB45 (02.12.2026, Melike Başaran): İngilizce PDF'te Ref. sütunu yok; poz adı görselin altında */],["img","Outside View"],["L","W (mm)"],["H","H (mm)"],["F","Qty (pc)"],["S","Area (m²)"],["P","Perimeter (m)"],["b3",basAd("b3",""),bosmu(p=>p.b3)]/* SOUM-261130-MKB18 (30.11.2026, Melike Başaran): İngilizce PDF sütun sırası No · Facade · Floor · Ref. · Outside View · W · H · Qty · Area · Perimeter · Panel configuration · Resistance class · Ug · Rw · Uw · Sfg · Tlg · Unit · Total · Notes */,["pan","Panel<br>configuration",!S.poz.some(p=>panMetin(p))]/* SOUM-261127-MKB14-PANEL */,["rc","Resistance<br>class"],/* SOUM-261123-MKB3: başlık iki satır */ /* SOUM-RC-GORUN (16.11.2026, Melike Başaran): Resistance class PDF ve Excel'de her zaman görünür */ /* SOUM-261113-PDFCAM: cam sütunu (Vitrage / Glazing specification) PDF'te yok */["ug","Ug"],["rw","Rw (dB)"],["uw","Average<br>Uw (W/m²K)"/* SOUM-261202-MKB44 */],["sg","Sfg"],["tl","Tlg (%)"],["Q","Unit Price"],["R","Total Price"],["not","Notes"]]
    :[["no","No"],["fac",basAd("fac","Facade"),bosmu(p=>p.facade)],["b3",basAd("b3",""),bosmu(p=>p.b3)],["img","Vue Interne"],["L","L (mm)"],["H","H (mm)"],["F","Unité (pc)"],["S","Surface (m2)"],["P","Pourtour (m)"],["pan","Configuration<br>du panneau",!S.poz.some(p=>panMetin(p))]/* SOUM-261127-MKB14-PANEL */,["rc","Classe de<br>résistance"],/* SOUM-FR-RC (16.11.2026, Melike Başaran): Fransızcada da RC sütunu her zaman */["ug","Ug"],["rw","RW+Ctr (dB)"],["uw","Uw moyen (W/m2K)"],["sg","Sfg"],["tl","Tlg (%)"],["Q","Prix Unitaire"],["R","Prix Total"],["not","Notes"]]).filter(k=>!k[2]); if(window.SOUM_DE) PK.forEach(k=>{ k[1]=deT(k[1]); }); /* SOUM-261209-MKB55-DE */
  const PV={no:p=>p.no,bina:p=>vgB(esc(p.bina||"")),b3:p=>vgB(esc(p.b3||"")),ref:p=>'<b>'+refNw(refAd(p))+'</b>',fac:p=>'<div>'+vgB(esc(facadeAd(p)))+'</div>',img:p=>(p.img?'<img src="'+p.img.url+'">':'')+'<b>'+refNw(p.kod)+'</b>'/* SOUM-261202-MKB44: İngilizcede de poz adı görselin altında (Fransızca gibi) */,L:p=>p.L,H:p=>p.H,F:p=>p.F||0,S:p=>dN(p.L*p.H/1e6,2),P:p=>dN((p.L+p.H)*2/1000,1),
    pan:p=>esc(panMetin(p)).replace(/\n/g,"<br>"),rc:p=>esc(p.rc||""),cam:p=>esc(camMetin(p)).replace(/\n/g,"<br>"),ug:p=>dN(p.ug,1),rw:p=>esc(p.rw==null?"":p.rw),uw:p=>dN(uwDeger(p),2),sg:p=>dN(p.sg,2),tl:p=>esc(p.tl==null?"":p.tl),Q:p=>pdP(n2(p.Q)),R:p=>pdP(p.R),not:p=>vgB(esc(notMetin(p))).replace(/\n/g,"<br>")};
  const PC={fac:"fac",img:"vue",Q:"pr",R:"pr",not:"not",cam:"cm"}; const EQK=k=>["L","H","F","S","ug","rw","sg","tl"].includes(k); /* SOUM-261201-MKB29-ESIT2 (01.12.2026, Melike Başaran; ONAY-MKB-OTO): W, H, Qty, Area, Ug, Rw, Sfg, Tlg birbirine eşit genişlikte; Unit Price ve Total Price birbirine eşit genişlikte */ /* SOUM-261123-ESITKOL */ /* SOUM-261201-MKB28-ESITYOK (01.12.2026, Melike Başaran; ONAY-MKB-OTO): PDF'te sayısal sütunları eşit genişliğe zorlama kaldırıldı; her sütun kendi içeriği kadar */
  const iF=PK.findIndex(k=>k[0]==="F");
  const tar=$("f_tarih").value?new Date($("f_tarih").value+"T12:00:00"):new Date();
  const yy=tar.toISOString().slice(2,10).replace(/-/g,"");
  const adP=s=>!en?String(s||""):String(s||"").split(/\s+/).filter(Boolean).map(w=>/[a-zçğıöşü]/.test(w)?w:w.charAt(0)+w.slice(1).toLowerCase()).join("") /* SOUM-261130-MKB18: İngilizce dosya adı Offer_Strout'sPlace_AlexanderJames_261130 — boşluksuz, büyük harfli kelimeler baş harfi büyük */;
  const ad=((DIL()==="en"?(window.SOUM_DE?"Angebot_":"Offer_"):"Soum_")+adP((S.baslik&&S.baslik[1])||$("f_proje").value)+"_"+adP((S.baslik&&S.baslik[0])||$("f_firma").value)+"_"+yy) /* SOUM-261123-MKB5 (23.11.2026, Melike Başaran): İngilizce PDF (indirilen ve mailde giden) adı Offer_Proje_Şirket_Tarih */.replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g,"_");
  const satir=S.poz.map(p=>'<tr class="poz'+(p.ops?' ops':'')+'">'/* SOUM-261211-MKB56-OPS */+PK.map(k=>'<td'+(PC[k[0]]?' class="'+PC[k[0]]+'"':(EQK(k[0])?' class="eq"':''))+'>'+PV[k[0]](p)+'</td>').join("")+'</tr>').join("");
  const top=[[h.sat[0][0],h.HT]].concat(h.sat.slice(1).map(x=>[x[0],x[1],x[3],x[4]]));
  const blok=top.map(x=>'<tr><td class="pr b">'+eu(x[1])+'</td><td class="lb">'+(x[3]&&(x[2]==="proto"||x[2]==="temoin")?'<div class="proto">'+(im=>'<div class="pimgs">'+im.map(y=>'<img class="pimg" style="height:'+(im.length<=2?70:Math.max(28,Math.round(150/im.length)))+'px" src="'+y.p.img.url+'">').join("")+'</div>')((x[3].L||[x[3]]).filter(y=>y.p.img))/* SOUM-261202-MKB43: prototip görselleri çoğaldıkça küçülür, tek satırda kalır; hücre uzamaz (Melike Başaran, VILLEJUIF MLE) */+'<div>'+tt(x[3].fr||"PV Prototype + Transport + Pose",x[3].en||"Mock-up + transport + installation")+'<br>'+esc((x[3].L||[x[3]]).map(y=>refAd(y.p)).join(" + "))+tt(" ("+(x[3].n||1)+"-u)"," ("+(x[3].n||1)+" u)")+'</div></div>':esc(x[0]))+'</td></tr>').join("")
    +(function(){ const dS=h.ind?'<tr><td class="pr b" style="color:#c00">-'+eu(h.ind)+'</td><td class="lb">'+tt("Remise","Discount")+'</td></tr>':'';
      if(h.tdYok) return dS+'<tr class="ls"><td class="pr">'+eu(h.genel)+'</td><td class="lb">'+tt("Livré sur chantier","Delivered to site")+'</td></tr>';
      return '<tr class="ls"><td class="pr">'+eu(h.toplam)+'</td><td class="lb">'+tt("Livré sur chantier","Delivered to site")+'</td></tr>'
        +(h.pror?'<tr><td class="pr b">'+eu(h.pror.tutar)+'</td><td class="lb">'+esc(prorAd(h))+'</td></tr>':'')
        +(h.opIns?'<tr><td class="pr b">'+eu(h.ins)+'</td><td class="lb">'+esc(h.insAd)+'</td></tr>':'')+dS
        +'<tr class="ls"><td class="pr">'+eu(h.genel)+'</td><td class="lb">'+tt("Total livré sur chantier","Total Delivered to Site")+'</td></tr>'; })() /* SOUM-ETUT */
    +h.op.map(x=>'<tr><td class="pr b">'+eu(x[1])+'</td><td class="lb">'+esc(x[0])+'</td></tr>').join("");
  const nl=t=>esc(t).replace(/\n/g,"<br>");
  const html='<!doctype html><html lang="'+DIL()+'"><head><meta charset="utf-8"><title>'+esc(ad)+'</title><style>'
  +'tr.ops td{background:#e9e9e9!important}'/* SOUM-261211-MKB56-OPS */
  +'@page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000;font-size:8.5px;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
  +'.antet{display:flex;align-items:center;justify-content:space-between;background:#086324;border-bottom:5px solid #7AC142;color:#fff;padding:6px 10px}.antet img{height:52px}.antet .t{text-align:right;font-family:Calibri,Arial;font-size:10px;line-height:1.35}.antet .t b{font-size:13px}'
  +'h1{margin:0;text-align:center;color:#2B4714;font-size:22px;letter-spacing:6px;border:1px solid #000;padding:4px}'
  +'table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:2px 3px;text-align:center;vertical-align:middle}'
  +'.ust th{color:#2B4714;font-size:12px}.ust td{font-weight:normal;font-size:10px;height:48px}'
  +'.ana th{color:#2B4714;font-weight:normal;font-size:7.5px}.ana th.pr,.ana td.pr{background:#D9EACA}.ana tr.poz{page-break-inside:avoid}'
  +'.fac div{transform:rotate(-90deg);white-space:nowrap;font-size:8px}.fac{width:22px}.vue{width:118px;text-align:left;vertical-align:bottom}.vue img{display:block;max-width:112px;max-height:92px;margin:2px auto}'
  +'.not{text-align:left;width:150px;font-size:8px}.cm{text-align:left;font-size:7px;width:78px}.ana.en td,.ana.en th{font-size:7px;padding:2px}.ana.en .fac div{transform:none;white-space:normal}.ana.en .fac{width:auto}.ana.en td,.ana.en th,.ana.en .eq{word-break:normal!important;overflow-wrap:normal!important;hyphens:none}.gbp{display:flex;justify-content:space-between;gap:3px}/* SOUM-261130-MKB18: İngilizcede Facade yatay, hücrede kelime bölünmez */.ana.en .vue{width:104px}.ana.en .vue img{max-width:98px}.ana.en .not{width:118px;font-size:7px}.pr{white-space:nowrap}'
  +'.alt{display:flex;align-items:flex-start;gap:6px;margin-top:-1px;page-break-inside:avoid}.alt .glos{flex:1;margin-top:0}.alt .glos .gl{grid-template-columns:auto 1fr;font-size:7.5px}.sertalt{display:block;width:100%;margin-top:-1px;border:1px solid #000}.vrb{padding:3px 7px 0}.vrb b{color:#2B4714}.gl.vr{padding:1px 7px 4px 16px}.gl.vr span{white-space:nowrap}.blok{width:60%;margin:0;page-break-inside:avoid}.blok td{height:22px}.blok td.pr{background:#D9EACA;text-align:right;width:32%;font-size:10px}.blok td.tv{background:#D9EACA;width:20%;text-align:center;font-weight:bold;font-size:13px;line-height:1.25}.blok td.lb{text-align:left;color:#2B4714;font-weight:bold;font-size:10px}.blok tr.ls td{font-size:14px;font-weight:bold}.pimg{max-height:70px}.proto{flex-wrap:nowrap}.proto .pimgs{display:flex;flex:none;align-items:center;gap:4px;min-width:auto}.proto>div:last-child{flex:1}.proto>div{min-width:0;overflow-wrap:anywhere}/* SOUM-261127-MKB13B: prototip metni hücreden taşmaz */.proto{display:flex;align-items:center;gap:10px}.proto{display:block!important}.proto .pimgs{display:flex;flex-wrap:wrap;align-items:flex-end;gap:4px;margin:0 0 3px}.proto .pimg{max-width:100%}.proto>div:last-child{overflow-wrap:break-word}.ana.en th{color:#000;padding-top:4px;padding-bottom:4px}.ana.en th.pr{color:#2B4714}/* SOUM-261202-MKB44 (02.12.2026, Melike Başaran; ONAY-MKB-OTO): prototip/Témoin hücresinde görseller üstte (sığmazsa alt satıra), yazı altta ve hücre içinde; İngilizce PDF başlıkları Excel gibi siyah (fiyat başlıkları yeşil), üst-alt boşluklu */'
  +'.sart{border:1px solid #000;margin-top:6px;page-break-inside:auto;font-family:Calibri,Arial;font-size:8.5px;line-height:1.35}.sart h2{margin:0;background:#2B4714;color:#fff;font-size:10.5px;padding:3px 7px;letter-spacing:.5px}.sart h3{margin:0;background:#D9EACA;color:#2B4714;font-size:9.5px;padding:2px 7px;border-top:1px solid #9bb98a}'
  +'.sart ul{margin:3px 0 4px;padding-left:20px}.sart li{margin:1px 0;page-break-inside:avoid}.sart .gl{display:grid;grid-template-columns:62px 1fr;gap:1px 8px;padding:4px 7px}.sart .gl b{color:#2B4714}.sart .ust{display:flex;gap:8px;align-items:flex-start}.sart .ust .gl{flex:1}.sart .sert{width:40%;margin:6px 7px 0 0}'
  +'.sart table{width:auto;margin:3px 7px 6px}.sart td,.sart th{font-size:8.5px;padding:2px 10px}.sart th{background:#F2F6EE}'
  +'</style></head><body>'
  +'<div class="antet"><img src="'+(DIL()==="en"?window.SOUM_IMG.logoEn:window.SOUM_IMG.logo)+'"><div class="t"><b>'+esc(antet()[0])+'</b><br>'+antet().slice(1).map(esc).join("<br>")+'</div></div>'
  +'<h1>'+tt("OFFRE COMMERCIALE","COMMERCIAL OFFER")+'</h1>'
  +'<table class="ust"><tr><th style="width:30%">'+deT("CLIENT")+'</th><th style="width:30%">'+tt("PROJET","PROJECT")+'</th><th style="width:13.33%">REF</th><th style="width:13.33%">'+tt("PAR","BY")+'</th><th style="width:13.33%">'+deT("DATE")+'</th></tr><tr><td>'+nl(musSira().concat([$("f_madres").value]).filter(Boolean).join("\n"))+'</td><td>'+nl([$("f_proje").value,$("f_padres").value].filter(Boolean).join("\n"))+'</td><td>'+esc($("f_ref").value)+'</td><td>'+esc(parAd($("f_par").value))+'</td><td>'+tar.toLocaleDateString("tr-TR")+'</td></tr></table>'
  +'<table class="ana'+(en?' en':'')+'"><thead><tr>'+PK.map(k=>'<th data-k="'+k[0]+'"'+(k[0]==="Q"||k[0]==="R"||k[0]==="not"?' class="pr"':(EQK(k[0])?' class="eq"':''))+'>'+String(k[1]).replace(/\s*(\([^)]*\))\s*$/,"<br>$1") /* SOUM-261201-MKB28-BIRIM: başlıktaki birim «(mm)», «(m²)», «(W/m²K)» alt satırda */+'</th>').join("")+'</tr></thead><tbody>'+satir
  +'<tr><td colspan="'+iF+'" style="text-align:left;color:#2B4714;font-weight:bold">'+deT("TOTAL")+'</td><td><b>'+fN(h.adet,0)+'</b></td><td colspan="'+(PK.length-iF-1)+'" style="text-align:left">'+tt("unités","units")+'</td></tr></tbody></table>'
  +'<div class="alt">'+glosHtml()+'<table class="blok">'+blok.replace(/^<tr([^>]*)>/,(m,a)=>'<tr'+a+'><td class="tv" rowspan="'+((blok.match(/<tr/g)||[]).length)+'">'+tt("TOTAL<br>HT","TOTAL<br>excl. VAT")+'</td>')+'</table></div>' /* SOUM-261123-MKB5: toplam bloğu solda birleşik TOTAL excl. VAT / TOTAL HT hücresi */
  +sartHtml()
  +'<script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script></body></html>';
  w.document.open(); w.document.write(html); w.document.close();
  if(Y){ Y.ad=ad; return; }
  durum("PDF görünümü yeni sekmede açıldı: yazdırma penceresinde <b>PDF olarak kaydet</b>'i seçiniz (dosya adı: "+esc(ad)+".pdf).","ok");
}
/* SOUM-UK: son sayfa bölümleri — panjur bölümü yalnız panjur varsa; {KASA} metal kasa tutarı (£ / €); İngilizcede "Scope" formdaki dahil/hariç kalemlerinden */
/* SOUM-DIPNOT (16.11.2026, Melike Başaran): Dipnotlar listesi — tikli kalemler "Compris :", tiksizler "Non compris :" (Fransızca); birim fiyattakiler ve protection/silicones/mise en benne varsayılan tikli */
const DIP=[["bavettes bois",1],["mortaises d'entrée d'air",1],["protection intérieure par film (vitrage + dormant)",1],["silicones standards",1],["mise en benne en cas de dépose",1],["nettoyage",0],["bâtons de maréchal",0],["ferme-portes hydrauliques",0],["silicones extérieurs acryliques",0],["châssis de désenfumage",0],["appuis bois",0],["crémones pompiers et accessoires non indiqués",0],["finitions au-dessus des coffres de VR",0],["tapées (dans le prix unitaire)",1],["bavettes aluminium",1],["La dépose est incluse dans notre offre.",-1]]; /* SOUM-261211-MKB56-DEPOSE (11.12.2026, Melike Başaran): 15 = dépose dahil cümlesi; varsayılan renovasyon «Evet» ise tikli, Compris/Non compris listesine girmez, tikliyse ayrı satır */ /* SOUM-261130-MKB22-BAVETTE (30.11.2026, Melike Başaran): «bavettes bois et aluminium» ikiye: 0 = bavettes bois, 14 = bavettes aluminium (kayıtlı formlarla uyum için sonda) */
/* SOUM-261127-MKB14B (27.11.2026, Melike Başaran): "mortaises d'entrée d'air" ve "tapées (dans le prix unitaire)" ayrı dipnot maddesi; yeni madde kayıtlı formlarla uyum için dizinin sonunda, sıra DIP_SIRA ile */
const DIP_SIRA=[0,14,1,13,2,3,4,5,6,7,8,9,10,11,12,15];
const dipSec=()=>DIP.map((d,i)=>S.dip&&S.dip[i]!=null?!!S.dip[i]:d[1]===-1?(($("f_reno")||{}).value==="1"):!!d[1]); /* SOUM-261211-MKB56-DEPOSE */
function dipCiz(){ const el=$("dipnot"); if(!el) return; const T=dipSec();
  el.innerHTML='<div style="columns:2;max-width:900px">'+DIP_SIRA.map(i=>[DIP[i],i]).map(([d,i])=>'<label style="display:block;margin:2px 0;white-space:normal"><input type="checkbox" data-dip="'+i+'" style="width:auto;margin-right:6px"'+(T[i]?' checked':'')+'>'+esc(d[0])+'</label>').join("")+'</div><div class="mini" style="margin-top:4px"><a href="#" id="dipVars">varsayılana dön</a></div>';
  el.querySelectorAll("[data-dip]").forEach(c=>c.onchange=()=>{ S.dip=dipSec(); S.dip[+c.dataset.dip]=c.checked; });
  $("dipVars").onclick=e=>{ e.preventDefault(); S.dip=null; dipCiz(); };
  { const fr=$("f_reno"); if(fr&&!fr.dataset.dipDep){ fr.dataset.dipDep="1"; fr.addEventListener("change",()=>{ if(S.dip) S.dip[15]=null; dipCiz(); }); } } /* SOUM-261211-MKB56-DEPOSE: renovasyon değişince varsayılan yenilenir */ }
function dipMetin(){ const T=dipSec(), cap=x=>x.charAt(0).toUpperCase()+x.slice(1), d=DIP_SIRA.filter(i=>T[i]&&DIP[i][1]!==-1).map(i=>DIP[i][0]), h=DIP_SIRA.filter(i=>!T[i]&&DIP[i][1]!==-1).map(i=>DIP[i][0]); /* SOUM-261211-MKB56-DEPOSE */
  if(!(H&&H.opIns)) h.push("heures d'insertion"); if(!(H&&H.pror)) h.push("proratas");
  return (d.length?["Compris : "+d.join(", ")+"."]:[]).concat(h.length?["Non compris : "+h.join(", ")+"."]:[]).concat(T[15]?[DIP[15][0]]:[]); } /* SOUM-261211-MKB56-DEPOSE */
/* SOUM-261127-KAROLAJ (27.11.2026, Melih): YD formunda kemer/karolaj "Yalnız karolaj" ya da "Hepsi" ve proje Fransa'da (YD1 ya da ülke FR) ise Fransızca teklifte mevcut bölümlerin üstünde "NOTES SPÉCIFIQUES À L'OFFRE" › "Vitrages à petits bois" notu (PDF + Excel). Kaynak: RPC soum_yd_bekleyen / soum_proje_bilgi.kemer_karolaj. */
function karolajNot(en){ const y=S.ydSec||S.yd; if(en||!y) return []; const kk=nrmTxt(y.kemer_karolaj||""), fr=String(y.blok||"").toUpperCase()==="YD1"||/^fr/i.test(String(y.ulke||"").trim());
  if(!fr||!/karolaj|hepsi/.test(kk)) return [];
  return [{t:"NOTES SPÉCIFIQUES À L'OFFRE",b:[{t:"Vitrages à petits bois",m:["Nous rappelons que les vitrages à petits bois de notre offre comportent des croisillons rapportés uniquement sur les faces intérieure et extérieure du vitrage. Aucun petit bois n'est intégré dans le double vitrage, ni au niveau de l'intercalaire ni par une autre baguette de séparation. Cette précision vise à éviter toute ambiguïté."]}]}]; }
function sartGruplar(){ const en=EN(), SR=en?window.SOUM_SART_EN:window.SOUM_SART, vrVar=S.poz.some(p=>p.ozl.panjur), K=GBP()?kur():1;
  const kasa=en?pE(3250*K,0):"3 250 €", ur=String(($("f_uretim")||{}).value||"").trim()||"10";
  return karolajNot(en).concat(SR.gruplar.map(g=>({t:g.t,b:g.b.filter(b=>!b.vr||vrVar).map(b=>{ let m=b.m.map(t=>t.replace("{KASA}",kasa).replace("{URETIM}",ur));
    if(!en&&m.some(t=>/^Compris :/.test(t))) return {t:b.t,m:m.filter(t=>!/^(Non c|C)ompris :/.test(t)).concat(dipMetin())}; /* SOUM-DIPNOT */
    /* SOUM-INDIRIM: insertion opsiyon, hariçlerde kalır */ if(!en&&H&&H.pror) m=m.map(t=>t.replace(" proratas,","")); if(!en&&H&&H.opIns) m=m.map(t=>t.replace(" heures d'insertion,","")); /* SOUM-ETUT */
    if(b.kapsam&&SR.kapsam){ const Kp=SR.kapsam, d=Kp.dahil_sabit.slice(), h=Kp.haric_sabit.slice(); /* SOUM-EN-KAPSAM2: denizlik/pervaz/söve seçime göre; menfez yuvası Pencad'den; iç denizlik tahtası denizlik "İç" değilse hariç */
      const sec={den:{alu:"external aluminium sills",ahs:"external timber sills",ic:"internal timber sills"},pervaz:{ic:"internal timber trims",dis:"external timber trims"},sove:{ic:"internal window jambs",dis:"external window jambs"}}, kal=Object.assign({},Kp.kalem,{sove:Kp.kalem.sove||"window jambs"});
      Object.keys(kal).forEach(k=>{ if(sec[k]){ const L=kSecL(k).map(v=>sec[k][v]).filter(Boolean); if(L.length) d.push(...L); else h.push(kal[k]); } else if(k==="myuva"||k==="menfez") (S.poz.some(p=>p.ozl.menfez)?d:h).push(kal[k]); /* SOUM-KAPSAM-COK: menfez seçimi kalktı, Pencad MNF'den */ else if(k==="icden"){ if(!kSecL("den").includes("ic")) h.push(kal[k]); } else (kapsam(k)?d:h).push(kal[k]); });
      const cap=x=>x.charAt(0).toUpperCase()+x.slice(1); m=[Kp.dahil_bas+cap(d.join(", "))+".",Kp.haric_bas+cap(h.join(", "))+"."]; }
    return {t:b.t,m}; })})).filter(g=>g.b.length)); } /* SOUM-261127-KAROLAJ */
function sartHtml(){ const ul=a=>'<ul>'+a.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>';
  let h=''; sartGruplar().forEach(g=>{ const bl=g.b; h+='<div class="sart"><h2>'+esc(g.t)+'</h2>'+bl.map(b=>'<h3>'+esc(b.t)+'</h3>'+ul(b.m)).join("")+'</div>'; });
  return h+'<img class="sertalt" src="'+window.SOUM_IMG.sertifika+'">'; }
function glosHtml(){ const SR=DIL()==="en"?window.SOUM_SART_EN:window.SOUM_SART, vrVar=S.poz.some(p=>p.ozl.panjur), gl=a=>'<div class="gl">'+a.map(x=>'<b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span>').join("")+'</div>';
  return '<div class="sart glos"><h2>'+tt("GLOSSAIRE","GLOSSARY")+'</h2>'+gl(SR.glossaire)+'<h3>'+esc(SR.dimensions.t)+'</h3>'+gl(SR.dimensions.m)+(vrVar&&SR.dimensions.vr.m.length?'<div class="vrb">'+esc(SR.dimensions.vr.bas[0])+'<b>'+esc(SR.dimensions.vr.bas[1])+'</b></div><div class="gl vr">'+SR.dimensions.vr.m.map(x=>'<b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span>').join("")+'</div>':'')+'</div>'; }
$("btnPdf").onclick=pnKapi(iskKapi(pdfIndir)); /* SOUM-261202-MKB46-PDFAC (02.12.2026, Melike Başaran; ONAY-MKB-OTO): «Teklif Müşteriye Gönderilmeyi Bekliyor» durumundaki formda da «PDF oluştur» açık (MKB14 kapatması kaldırıldı) */ /* SOUM-261127-MKB14 */ /* SOUM-ISK-ONAY */ /* SOUM-PN-ZORUNLU */ /* SOUM-261120-PDFAYNI (20.11.2026, Melike Başaran): "PDF oluştur" mailde giden PDF ile aynı (html2pdf) dosyayı indirir; yazdırma penceresindeki kalın çizgi / eksik sağ kenar sorunu yok */
/* SOUM-261209-MKB55-DE: Almanca indirme — bayrak yalnız indirme süresince; düğmeler yalnız İngilizce teklif + YD2 ülkesi DE iken görünür */
async function deIndir(f){ window.SOUM_DE=1; try{ await f(); } finally{ window.SOUM_DE=0; try{ hesapla(); }catch(e){} } }
{ const xd=pnKapi(iskKapi(()=>deIndir(excelYap))); $("btnExcelDe").onclick=function(){ if(!ydZorunlu()) return; return xd.apply(this,arguments); }; $("btnPdfDe").onclick=pnKapi(iskKapi(()=>deIndir(pdfIndir)));
  const deGoster=()=>{ let g=false; try{ g=EN()&&deUlke(); }catch(e){} const bx=$("btnExcelDe"), bp=$("btnPdfDe"); if(bx) bx.style.display=g&&!xlYasakMi()&&$("btnExcel").style.display!=="none"?"":"none"; if(bp) bp.style.display=g?"":"none"; ["btnExcel","btnPdf"].forEach((id,i)=>{ const b=$(id), d=[bx,bp][i]; if(b&&d){ d.disabled=b.disabled; d.style.opacity=b.style.opacity; d.style.cursor=b.style.cursor; } }); };
  setInterval(deGoster,1500); setTimeout(deGoster,0); }
async function pdfIndir(){ if(!S.poz.length){ pdfYap(); return; } const Y={yakala:1}; pdfYap(Y); if(!Y.html) return; durum("PDF hazırlanıyor…");
  try{ const b=await cgvEkle(await pdfBlob(Y)), a=document.createElement("a"); /* SOUM-261130-MKB19-CGV */ a.href=URL.createObjectURL(b); a.download=Y.ad+".pdf"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000); durum("PDF indirildi: "+esc(Y.ad)+".pdf","ok"); }
  catch(e){ console.error(e); durum("PDF dosyası oluşturulamadı ("+esc(e.message||e)+"); yazdırma penceresi açılıyor.","hata"); pdfYap(); } }
/* SOUM-PERF-PDF (16.11.2026, Melike Başaran): Uw ve Sfw – Tlw düğmeleri — Excel'deki "Uw" / "Sfw-Tlw" sayfalarının PDF çıktısı (hesap Excel ile aynı: EN ISO 10077-1, Sff = 0) */
const PERF_PENCERE='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 500" width="96" height="150" fill="none" stroke="#000" stroke-width="1.5"><rect x="30" y="35" width="210" height="390"/><rect x="62" y="58" width="146" height="334"/><rect x="68" y="64" width="134" height="322"/><path d="M202 64 L68 225 L202 386 M68 386 L135 64 L202 386" stroke-width="1"/><rect x="42" y="210" width="12" height="35" stroke-width="1.5"/><path d="M48 225 v30" stroke-width="3"/><path d="M15 470 H255 M15 455 v25 M255 455 v25 M290 20 V440 M280 20 h20 M280 440 h20" stroke-width="1"/><text x="128" y="494" font-family="Arial" font-size="24" fill="#000" stroke="none">A</text><text x="296" y="240" font-family="Arial" font-size="24" fill="#000" stroke="none" transform="rotate(90 300 232)">B</text></svg>'; /* SOUM-PERF-PDF3 (16.11.2026, Melike Başaran): Uw / Sfw – Tlw PDF'inde önce pencere görseli (A × B) ve formüller, sonra tablo, altta notlar; × Adet sütunları yok */
function perfPdf(tur){
  if(!S.poz.length){ durum("Önce pozları okuyunuz.","uyari"); return; }
  const w=window.open("","_blank"); if(!w){ durum("Açılır pencere engellendi; tarayıcıda bu siteye açılır pencere izni veriniz.","hata"); return; }
  hesapla(); const uw=tur==="uw", d3=v=>dN(v,3);
  let tA=0,tX=0,tY=0;
  const rows=S.poz.map(p=>{ const G=seriGeo(p.seri), psi=S.psi!=null?S.psi:G.p2;
    const A=p.L/1000, B=p.H/1000, Ag=(A-2*G.df)*(B-2*G.df), Aw=A*B, Af=Aw-Ag, lg=2*((A-2*(G.df-G.bi))+(B-2*(G.df-G.bi))), n=+p.F||0;
    if(uw){ const u=G.uf!=null&&p.ug!=null&&psi!=null?(Ag*p.ug+Af*G.uf+lg*psi)/Aw:null; if(u!=null){ tA+=n; tX+=u*n; }
      return [esc(p.kod),esc(p.seri),dN(A,2),dN(B,2),d3(G.df),d3(G.bi),d3(Ag),dN(p.ug,2),d3(Af),d3(G.uf),d3(lg),d3(psi),d3(Aw),'<b>'+dN(u,2)+'</b>',n,d3(u!=null?u*n:null)]; }
    const tl=p.tl!=null?p.tl/100:null, sw=p.sg!=null?p.sg*Ag/Aw:null, tlw=tl!=null?tl*Ag/Aw:null; if(sw!=null||tlw!=null){ tA+=n; tX+=(sw||0)*n; tY+=(tlw||0)*n; }
    return [esc(p.kod),esc(p.seri),dN(A,2),dN(B,2),d3(G.df),d3(G.bi),d3(Ag),dN(p.sg,2),dN(tl,2),d3(Af),d3(Aw),"0",d3(Ag/Aw),'<b>'+d3(sw)+'</b>','<b>'+d3(tlw)+'</b>',n,d3(sw!=null?sw*n:null),d3(tlw!=null?tlw*n:null)]; });
  const bas=uw?[tt("N° de chassis","Window ref."),"Seri",tt("A-Largeur (m)","A-Width (m)"),tt("B-Hauteur (m)","B-Height (m)"),"Df","Bini","Ag","Ug","Af","Uf","lg","Ψg","Aw","Uw","Adet","Uw × Adet"]
    :[tt("N° de chassis","Window ref."),"Seri",tt("A-Largeur (m)","A-Width (m)"),tt("B-Hauteur (m)","B-Height (m)"),"Df","Bini","Ag","Sfg","Tlg","Af","Aw","Sff","σ = Ag/Aw","Sfw","Tlw","Adet","Sw × Adet","Tlw × Adet"];
  /* SOUM-PERF-PDF2: Excel'de gizli sütunlar (Seri, Df, Adet) PDF'te de yok; başlık satırı açık yeşil, Uw/Sfw/Tlw hücreleri sarı */
  const GIZ=uw?[1,4,5,14,15]:[1,4,5,15,16,17], YS=uw?[10]:[10,11] /* SOUM-BINI-GIZLI: Bini sütunu Uw ve Sfw – Tlw raporlarında gizli (17.11.2026, Melike Başaran) */, gz=a=>a.filter((_,i)=>!GIZ.includes(i));
  const rowsG=rows.map(gz), basG=gz(bas);
  const grp=uw?[["",1],[tt("Dimensions","Dimension"),2],[tt("Vitrage","Glass"),2],[tt("Cadre","Frame"),2],["Intercalaire",2],[tt("Menuiserie","Joinery"),2]]
    :[["",1],[tt("Dimensions","Dimension"),2],[tt("Vitrage","Glass"),3],[tt("Cadre","Frame"),4],[tt("Menuiserie","Joinery"),2]];
  const top=uw?'<tr class="tp"><td colspan="10">'+tt("Uw Moyenne","Uw Total")+'</td><td>'+dN(tA?tX/tA:null,2)+'</td></tr>'
    :'<tr class="tp"><td colspan="10">'+tt("Moyenne","Total")+'</td><td>'+d3(tA?tX/tA:null)+'</td><td>'+d3(tA?tY/tA:null)+'</td></tr>';
  const baslik=uw?tt("NOTE DE CALCUL PERFORMANCE THERMIQUE Uw (EN ISO 10077-1)","THERMAL PERFORMANCE CALCULATION NOTE Uw (EN ISO 10077-1)"):tt("NOTE DE CALCUL PERFORMANCE THERMIQUES Sw et Tlw","THERMAL PERFORMANCE CALCULATION NOTE Sw and Tlw");
  const dip=uw?tt("Valeur Uw déclarée selon EN ISO 10077-1 · Df/Bini/Uf : caractéristiques de la gamme · Ψg : ","Declared Uw value according to EN ISO 10077-1 · Df/Bini/Uf: window range data · Ψg: ")+(S.psi!=null?"Warm Edge":tt("gamme","window range"))
    :tt("Sff = 0 (apport solaire du cadre négligé) · Sfg, Tlg : caractéristiques du vitrage","Sff = 0 (solar gain through the frame neglected) · Sfg, Tlg: glazing data");
  const tar=$("f_tarih").value?new Date($("f_tarih").value+"T12:00:00"):new Date(), yy=tar.toISOString().slice(2,10).replace(/-/g,"");
  const ad=((uw?"Uw_":"Sfw-Tlw_")+((S.baslik&&S.baslik[1])||$("f_proje").value)+"_"+((S.baslik&&S.baslik[0])||$("f_firma").value)+"_"+yy+(EN()?"_EN":"")).replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g,"_");
  const html='<!doctype html><html lang="'+DIL()+'"><head><meta charset="utf-8"><title>'+esc(ad)+'</title><style>'
  +'@page{size:A4 landscape;margin:8mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000;font-size:9px;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
  +'.antet{display:flex;align-items:center;justify-content:space-between;background:#086324;border-bottom:5px solid #7AC142;color:#fff;padding:6px 10px}.antet img{height:52px}.antet .t{text-align:right;font-family:Calibri,Arial;font-size:10px;line-height:1.35}.antet .t b{font-size:13px}'
  +'h1{margin:8px 0 2px;text-align:center;color:#2B4714;font-size:15px}.pr{text-align:center;margin:0 0 6px;font-size:10px}'
  +'table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:3px 4px;text-align:center;vertical-align:middle}tr{page-break-inside:avoid}'
  +'th{background:#9BBB59;color:#fff;font-size:8.5px}td.y{background:#FFFFCC}tr.gr th{background:#D9EACA;color:#2B4714;font-size:9.5px}tr.gr th.b{background:#fff;border:none}td:first-child{text-align:left;white-space:nowrap}'
  +'tr.tp td{font-weight:bold;font-size:10.5px;background:#D9EACA}tr.tp td:first-child{text-align:right}.dip{margin-top:6px;font-size:8.5px}.gors{display:flex;align-items:center;justify-content:center;gap:48px;margin:4px 0 10px}.frm{font-family:"Times New Roman",serif;font-style:italic;font-size:15px;line-height:2.1}'
  +'</style></head><body>'
  +'<div class="antet"><img src="'+(EN()?window.SOUM_IMG.logoEn:window.SOUM_IMG.logo)+'"><div class="t"><b>'+esc(antet()[0])+'</b><br>'+antet().slice(1).map(esc).join("<br>")+'</div></div>'
  +'<h1>'+baslik+'</h1><p class="pr">'+esc([$("f_proje").value,$("f_ref").value?"Ref. "+$("f_ref").value:"",tar.toLocaleDateString(EN()?"en-GB":"tr-TR")].filter(Boolean).join(" · "))+'</p>'
  +'<div class="gors">'+PERF_PENCERE+'<div class="frm">'+(uw?['U<sub>w</sub> = (A<sub>g</sub>·U<sub>g</sub> + A<sub>f</sub>·U<sub>f</sub> + l<sub>g</sub>·Ψ<sub>g</sub>) / A<sub>w</sub>']:['S<sub>w</sub> = (S<sub>g</sub>·A<sub>g</sub> + S<sub>f</sub>·A<sub>f</sub>) / (A<sub>g</sub> + A<sub>f</sub>)','Tl<sub>w</sub> = Tl<sub>g</sub> · σ','σ = A<sub>g</sub> / (A<sub>g</sub> + A<sub>f</sub>)']).map(f=>'<div>'+f+'</div>').join("")+'</div></div>'
  +'<table><thead><tr class="gr">'+grp.map(g=>'<th colspan="'+g[1]+'"'+(g[0]?'':' class="b"')+'>'+g[0]+'</th>').join("")+'</tr><tr>'+basG.map(b=>'<th>'+b+'</th>').join("")+'</tr></thead><tbody>'
  +rowsG.map(r=>'<tr>'+r.map((v,i)=>'<td'+(YS.includes(i)?' class="y"':'')+'>'+v+'</td>').join("")+'</tr>').join("")+top+'</tbody></table>'
  +'<p class="dip">'+['*'+tt("Selon le rapport d'essai n° ","According to test report No: ")+'13-000237-PR02 (PB-K20-06-de-01)','**'+(uw?tt("Valeur Uw déclarée selon EN 10077-1","Declared Uw value according to EN 10077-1"):tt("Uw déclaré selon EN 10077-1","Declared Uw according to EN 10077-1")),dip].map(esc).join('<br>')+'</p>'
  +'<script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script></body></html>';
  w.document.open(); w.document.write(html); w.document.close();
  durum((uw?"Uw":"Sfw – Tlw")+" PDF görünümü yeni sekmede açıldı: yazdırma penceresinde <b>PDF olarak kaydet</b>'i seçiniz (dosya adı: "+esc(ad)+".pdf).","ok");
}
$("btnUwPdf").onclick=pnKapi(()=>perfPdf("uw")); $("btnSwPdf").onclick=pnKapi(()=>perfPdf("sw")); /* SOUM-PN-ZORUNLU */
/* SOUM-ETUT (12.11.2026, Melike Başaran): Etüt Tutanak PDF'i — Arbor antetli; Proje Notu + Aksesuarlar (Pencad ekstra malzemeleri) + Camlar + poz tablosu (poz no, görsel, cam, ekstra malzeme seçimleri) */
function tutanakYap(){
  if(!S.poz.length){ durum("Önce Pencad raporunu yükleyiniz.","hata"); return; }
  const w=window.open("","_blank"); if(!w){ durum("Açılır pencere engellendi; tarayıcıda bu siteye açılır pencere izni veriniz.","hata"); return; }
  hesapla(); notDoldur();
  const nl=t=>esc(t).replace(/\n/g,"<br>"), satL=id=>String(($(id)||{}).value||"").split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const tar=$("f_tarih").value?new Date($("f_tarih").value+"T12:00:00"):new Date(), yy=tar.toISOString().slice(2,10).replace(/-/g,"");
  const ad=("Etut_Tutanak_"+$("f_proje").value+"_"+yy).replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g,"_");
  const pn=PN.filter(x=>x[1]!=="pn_rev"||$("f_revize").value==="1").map(x=>[x[0],String(($(x[1])||{}).value||"").trim()]).filter(x=>x[1]);
  const modAd={birim:"Birim fiyat",ekstra:"Ekstra malzeme",opsiyon:"Opsiyon"};
  const EK=S.ekstra||[];
  const aks=EK.length?'<table><thead><tr><th>Stok</th><th>Ad</th><th>Miktar</th><th>Fiyatlama</th><th>Pozlar</th></tr></thead><tbody>'+EK.map((e,j)=>'<tr><td>'+esc(e.kod)+'</td><td class="l">'+esc(e.ad)+'</td><td>'+fN(eMik(e),mtMi(e)?2:0)+' '+esc(e.birim||"")+'</td><td>'+(modAd[e.mod]||"")+'</td><td class="l">'+S.poz.map((p,i)=>ekTik(e,i)?p.no:null).filter(x=>x!=null).join(", ")+'</td></tr>').join("")+'</tbody></table>':'<p>Ekstra malzeme yok.</p>';
  const camG={}; S.poz.forEach(p=>{ const c=String(p.camFr||p.camPdf||"").trim()||"—"; (camG[c]=camG[c]||[]).push(p.no); });
  const cam='<table><thead><tr><th class="l">Cam</th><th>Pozlar</th></tr></thead><tbody>'+Object.keys(camG).map(c=>'<tr><td class="l">'+nl(c)+'</td><td class="l">'+camG[c].join(", ")+'</td></tr>').join("")+'</tbody></table>';
  const poz='<table class="poz"><thead><tr><th>No</th><th>Repère</th><th>Görsel</th><th>L × H (mm)</th><th>Adet</th><th class="l">Cam</th>'+EK.map(e=>'<th class="ek">'+esc(ekstraKisa(e,false))+'</th>').join("")+'</tr></thead><tbody>'
    +S.poz.map((p,i)=>'<tr><td>'+esc(p.no)+'</td><td><b>'+esc(p.kod)+'</b></td><td class="im">'+(p.img?'<img src="'+p.img.url+'">':'')+'</td><td>'+p.L+' × '+p.H+'</td><td>'+(p.F||0)+'</td><td class="l cm">'+nl(p.camFr||p.camPdf||"")+'</td>'+EK.map(e=>'<td>'+(ekTik(e,i)?'✓':'')+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
  const ul=a=>a.length?'<ul>'+a.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>':'<p>—</p>', ulG=(a,k)=>{ const g=ngLi(k); return a.length||g?'<ul>'+a.map(t=>'<li>'+esc(t)+'</li>').join("")+g+'</ul>':'<p>—</p>'; }; /* SOUM-261118-SAYIM */
  const html='<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>'+esc(ad)+'</title><style>'
  +'@page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000;font-size:9px;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
  +'.antet{display:flex;align-items:center;justify-content:space-between;background:#086324;border-bottom:5px solid #7AC142;color:#fff;padding:6px 10px}.antet img{height:52px}.antet .t{text-align:right;font-family:Calibri,Arial;font-size:10px;line-height:1.35}.antet .t b{font-size:13px}'
  +'h1{margin:6px 0;text-align:center;color:#2B4714;font-size:20px;letter-spacing:4px;border:1px solid #000;padding:4px}h2{margin:8px 0 3px;background:#2B4714;color:#fff;font-size:11px;padding:3px 7px}'
  +'table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:2px 4px;text-align:center;vertical-align:middle}th{background:#D9EACA;color:#2B4714}.l{text-align:left}'
  +'.pn td:first-child{font-weight:bold;width:32%;text-align:left;background:#F2F6EE}.pn td{text-align:left}.poz tr{page-break-inside:avoid}.im img{max-width:90px;max-height:80px;display:block;margin:auto}.cm{font-size:8px;width:120px}.ek{font-size:7.5px;max-width:60px}.uy{color:#b00020;font-weight:bold;margin:4px 0}ul{margin:3px 0;padding-left:18px}'
  +'</style></head><body>'
  +'<div class="antet"><img src="'+window.SOUM_IMG.logo+'"><div class="t"><b>'+esc(ANTET[0])+'</b><br>'+ANTET.slice(1).map(esc).join("<br>")+'</div></div>'
  +'<h1>ETÜT TUTANAĞI</h1>'
  +'<table><tr><th>Proje</th><th>Müşteri</th><th>Ref</th><th>Hazırlayan</th><th>Tarih</th></tr><tr><td>'+nl([$("f_proje").value,$("f_padres").value].filter(Boolean).join("\n"))+'</td><td>'+nl([$("f_firma").value,$("f_ilgili").value].filter(Boolean).join("\n"))+'</td><td>'+esc($("f_ref").value)+'</td><td>'+esc($("f_haz").value||parAd($("f_par").value))+'</td><td>'+tar.toLocaleDateString("tr-TR")+'</td></tr></table>'
  +'<h2>Proje Notu</h2><table class="pn"><tbody>'+pn.map(x=>'<tr><td>'+esc(x[0])+'</td><td>'+nl(x[1])+'</td></tr>').join("")+'</tbody></table>'
  +'<div class="uy">'+esc(PN_UYARI)+'</div>'
  +'<h2>Teklifle ilgili bildirilmesi gereken notlar</h2>' /* SOUM-261127-MKB13 */+ulG(satL("pn_etut"),"etut")
  +'<h2>Müşteriye bildirilecek notlar</h2>'+ulG(satL("pn_notlar"),"notlar")
  +sayimTablo() /* SOUM-261118-SAYIM */
  +'<h2>Aksesuarlar</h2>'+aks
  +'<h2>Camlar</h2>'+cam
  +'<h2>Pozlar — cam ve ekstra malzeme seçimleri</h2>'+poz
  +'<script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script></body></html>';
  w.document.open(); w.document.write(html); w.document.close();
  durum("Etüt Tutanak görünümü yeni sekmede açıldı: yazdırma penceresinde <b>PDF olarak kaydet</b>'i seçiniz (dosya adı: "+esc(ad)+".pdf).","ok");
}
$("btnTutanak").onclick=pnKapi(tutanakYap); /* SOUM-PN-ZORUNLU */
$("btnKaydet").onclick=()=>formKaydet(); /* SOUM-261113-KAYDET */
/* SOUM-261130-MKB19 (30.11.2026, Melike Başaran; ONAY-MKB-OTO): müşteriye gönderilmiş (Tamamlanan) formlar revizyon açılmadan kaydedilemez ve "Formu kaydet" gizli;
   "Etüt Tutanak PDF'i oluştur" yalnız müşteriye gönderilen formlarda; kayıttan sonra düğme yanında ✓ (form değişince kalkar). */
function kayitKilitli(){ const d=S.kaynak&&S.kaynak.durum; return (d==="gonderildi"||d==="onaylandi")&&$("f_revize").value!=="1"; }
function butonDurum(){ setTimeout(()=>{ try{ iskUI(); }catch(e){} },0); /* SOUM-261210-MKB54 */ const d=S.kaynak&&S.kaynak.durum, tam=d==="gonderildi"||d==="onaylandi"; { const bKo=$("btnKontrol"), bDz=$("btnDuzeltme"); if(bKo) bKo.style.display=(d==="kontrol"||tam)?"none":""; { const bA=$("btnKontrolAta"); if(bA){ bA.style.display=d==="kontrol"?"":"none"; bA.textContent=S.kaynak&&S.kaynak.kontrolSorumlu?"Kontrol sorumlusu: "+S.kaynak.kontrolSorumlu:"Kontrol sorumlusu ata"; } } /* SOUM-261208-MKB53-KONTROLATA */ /* SOUM-261202-MKB37: Tamamlanan (Müşteriye Gönderilen) tekliflerde Kontrol İste gizli */ if(bDz) bDz.style.display=d==="kontrol"?"":"none"; } /* SOUM-261202-MKB36-DUZELTME */ const bK=$("btnKaydet"); if(bK) bK.style.display=kayitKilitli()?"none":""; const bT=$("btnTutanak"); if(bT) bT.style.display=tam?"":"none"; if(kayitKilitli()) kaydetTik(false); }
/* TT-DIL-TUR (03.12.2026, Melih): teklif toplantısı tutanakları buradan indirilir — YD satırı (ydId) seçiliyse ve o satıra/projeye bağlı tür=teklif tutanak varsa düğme görünür; tıklayınca tutanak listesi (projeye ve teklif türüne süzülü; tek tutanaksa doğrudan açılır, PDF orijinal/TR) */
let TT_YD=null;
async function ttSoumKontrol(){ const y=ydId(), b=$("btnTT"); if(!b) return; if(String(y)===String(TT_YD)) return; TT_YD=y;
  if(!y){ b.style.display="none"; return; }
  try{ const pr=String((S.ydSec&&S.ydSec.proje)||"").trim();
    let q=SB.from("toplanti_tutanak").select("id",{count:"exact",head:true}); /* TT-SOUM-TUM (03.12.2026, Melih): YD satırının tüm tutanakları (teklif + satış) */
    q=pr?q.or("satir_id.eq."+(+y)+",proje.ilike.\""+pr.replace(/["\\%_*]/g,"")+"\""):q.eq("satir_id",+y);
    const r=await q; const n=(r&&r.count)||0;
    b.textContent="Toplantı tutanakları ("+n+")"; b.style.display=n?"":"none";
    b.onclick=()=>window.open("../tutanak/?satir="+encodeURIComponent(y),"_blank");
  }catch(e){ b.style.display="none"; } }
setInterval(ttSoumKontrol,3000); setTimeout(ttSoumKontrol,800);
function kaydetTik(v){ const t=$("kaydetOk"); if(!t) return; t.textContent=v?"✓":""; t.title=v?"Kaydedildi · "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):""; }
["input","change"].forEach(ev=>$("sonuc").addEventListener(ev,e=>{ if(e.isTrusted) kaydetTik(false); }));
setTimeout(butonDurum,0);
/* SOUM-261130-MKB19-BASGIT: "Başlıklara git" — formdaki tüm başlıklara atlama */
const BAS_GIT=[["Proje bilgileri",()=>document.querySelector("#kfInline [data-t1]")||$("kfInline")],["Sayım",()=>document.querySelector("#kfInline [data-t2]")],["Cam Seçimi",()=>$("camSecim")] /* SOUM-261130-MKB20 */,["Teklif arşivi",()=>$("arsivKart")],["2 · Teklif bilgileri",()=>$("f_ilgili")],["3 · Pozlar",()=>$("pozlar")],["4 · Pencad ekstra malzemeleri",()=>$("ekstralar")],["5 · Toplamlar ve opsiyonlar",()=>$("ozet")],["Dipnotlar",()=>$("dipnot")],["6 · Proje Notu",()=>$("pnAlan")],["Açıklamalar (Notes) geri bildirimi",()=>$("nk_metin")],["Düğmeler (Excel / PDF / Kaydet)",()=>$("btnExcel")]];
(function(){ const w=$("basGit"); if(!w) return; w.innerHTML=BAS_GIT.map((b,i)=>'<a href="#" data-bg="'+i+'" style="padding:2px 9px;border:1px solid #cdd6df;border-radius:10px;text-decoration:none;color:#16324f;background:#f4f7fa;font-size:12px">'+esc(b[0])+'</a>').join("");
  w.querySelectorAll("[data-bg]").forEach(a=>a.onclick=e=>{ e.preventDefault(); const el=BAS_GIT[+a.dataset.bg][1](); if(!el){ durum("Bu başlık henüz yok.","uyari"); return; }
    if($("sonuc").contains(el)&&$("sonuc").style.display==="none"){ durum("Bu başlık Pencad raporu okunduktan ya da arşivden form açıldıktan sonra görünür.","uyari"); return; }
    if(el===$("arsivKart")&&$("arsivIc").style.display==="none") $("arsivBas").click();
    const hd=(el.closest(".kart")&&el.closest(".kart")!==$("arsivKart")&&!el.closest("#kfInline")&&el.tagName!=="BUTTON"?el.closest(".kart"):el); try{ hd.scrollIntoView({behavior:"smooth",block:"start"}); }catch(_e){ hd.scrollIntoView(true); }
    setTimeout(()=>{ const t=hd.getBoundingClientRect().top; if(Math.abs(t)>60) window.scrollTo(0,(window.pageYOffset||document.documentElement.scrollTop||0)+t-8); },700); /* SOUM-261211-MKB56-BASGIT: yumuşak kaydırma çalışmayan tarayıcıda doğrudan konuma gider */ }); })();
$("btnDuzeltme").onclick=async()=>{ /* SOUM-261202-MKB36-DUZELTME (02.12.2026, Melike Başaran): Kontrol Bekleyen formda Kontrol İste yerine Düzeltme; basılınca kayıt Teklif Bekleniyor'a döner, arşivde proje adının yanında (düzeltme) yazar; düzeltme Formu kaydet ile kaydedilip yeniden Kontrol İste yapılır */ const id=S.kaynak&&(S.kaynak.id||S.kaynak.formNo); if(!id){ alert("Önce formu arşivden açın."); return; } if(!confirm("Form düzeltme için «Teklif Bekleniyor» başlığına geri alınacak. Düzeltmeyi yapıp Formu kaydet ile kaydettikten sonra yeniden Kontrol İste'ye basınız. Devam edilsin mi?")) return; const kisi=benAd()+" · düzeltme"; const r=await SB.rpc("soum_durum_ata",{p_id:+id,p_durum:"hazirlandi",p_kisi:kisi}); if(r.error){ alert("Düzeltmeye alınamadı: "+r.error.message); return; } if(r.data){ S.kaynak.durum="hazirlandi"; S.kaynak.durumKisi=kisi; butonDurum(); } durum(r.data?"Form düzeltme için «Teklif Bekleniyor» başlığına alındı. Düzeltmeyi yapıp Formu kaydet, ardından Kontrol İste'ye basınız.":"Bu formun durumu değişmedi.",r.data?"ok":"uyari"); if($("arsivIc")&&$("arsivIc").style.display!=="none") arsivYukle(); };
$("btnKontrol").onclick=async()=>{ /* SOUM-261126-ARSIV-KATEGORI */ const id=S.kaynak&&(S.kaynak.id||S.kaynak.formNo); if(!id){ alert("Önce formu kaydedin ya da arşivden açın."); return; } const r=await SB.rpc("soum_durum_ata",{p_id:+id,p_durum:"kontrol",p_kisi:dzKisi(S.kaynak)}); /* SOUM-261202-MKB38 */ if(r.error){ alert("Kontrol istenemedi: "+r.error.message); return; } if(r.data&&S.kaynak){ S.kaynak.durum="kontrol"; S.kaynak.durumKisi=benAd(); butonDurum(); } /* SOUM-261202-MKB36-DUZELTME */ durum(r.data?"Form Kontrol Bekleyen olarak işaretlendi.":"Bu form müşteriye gönderilmiş/revizyonda/iptal; durumu değişmedi.",r.data?"ok":"uyari"); if($("arsivIc")&&$("arsivIc").style.display!=="none") arsivYukle(); };
/* SOUM-261208-MKB53-KONTROLATA (08.12.2026, Melike Başaran; ONAY-MKB-OTO): Kontrol İste'den sonra «Kontrol sorumlusu ata» — Hazırlayan'daki şirket listesinden seçilen kişi
   soum_teklif.kontrol_sorumlu'ya yazılır (RPC soum_kontrol_ata) ve kişiye edge soum-proje-mail mod:"kontrol" ile «takip görevin var» maili gider. */
$("btnKontrolAta").onclick=()=>{ const id=S.kaynak&&(S.kaynak.id||S.kaynak.formNo); if(!id){ alert("Önce formu kaydedin ya da arşivden açın."); return; }
  const eski=document.getElementById("kaPop"); if(eski) eski.remove();
  const b=document.createElement("div"); b.id="kaPop"; b.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:10060;display:flex;align-items:center;justify-content:center";
  b.innerHTML='<div style="background:#fff;border-radius:10px;padding:16px 18px;min-width:320px;box-shadow:0 8px 30px rgba(0,0,0,.25)"><b>Kontrol sorumlusu ata</b><div class="mini" style="margin:4px 0 8px">Seçilen kişiye «takip görevin var» maili gider.</div><select id="kaSec" style="width:100%;padding:5px 6px;font:inherit"><option value="">— seçiniz —</option>'+(S.pers||[]).map(a=>'<option'+(S.kaynak&&S.kaynak.kontrolSorumlu===a?' selected':'')+'>'+esc(a)+'</option>').join("")+'</select><div style="margin-top:12px;text-align:right"><button type="button" class="btn" id="kaVaz" style="background:#8a97a4">Vazgeç</button> <button type="button" class="btn" id="kaOk" style="background:#8a6d00">Ata ve mail gönder</button></div></div>';
  document.body.appendChild(b); b.onclick=e=>{ if(e.target===b) b.remove(); }; $("kaVaz").onclick=()=>b.remove();
  $("kaOk").onclick=async()=>{ const kisi=$("kaSec").value; if(!kisi){ $("kaSec").style.outline="2px solid #b00020"; return; } $("kaOk").disabled=true;
    const k=xlKisi(), atayan=k?(k.kod+" — "+k.ad):benAd();
    const r=await SB.rpc("soum_kontrol_ata",{p_id:+id,p_sorumlu:kisi,p_atayan:atayan});
    if(r.error){ $("kaOk").disabled=false; alert("Kontrol sorumlusu atanamadı: "+r.error.message); return; }
    if(!r.data){ b.remove(); durum("Bu form Kontrol Bekleyen değil; kontrol sorumlusu atanmadı.","uyari"); return; }
    let mb=""; try{ const bl=((S.ydSec&&S.ydSec.blok)||(S.yd&&S.yd.blok)||"").toUpperCase(); const q=await SB.functions.invoke("soum-proje-mail",{body:{mod:"kontrol",kisi,blok:bl,proje:$("f_proje").value,firma:$("f_firma").value,ref:$("f_ref").value,form_no:String(formNo(S.kaynak)||id),gonderen:atayan}}); mb=!q.error&&q.data&&q.data.ok?" "+kisi+" kişisine takip görevi maili gönderildi.":" (Takip görevi maili gönderilemedi"+(q.data&&q.data.hata?": "+q.data.hata:"")+".)"; }catch(e){ mb=" (Takip görevi maili gönderilemedi.)"; }
    if(S.kaynak) S.kaynak.kontrolSorumlu=kisi; b.remove(); butonDurum(); durum("Kontrol sorumlusu: "+esc(kisi)+"."+esc(mb),"ok"); }; };
$("btnProjeMail").onclick=pnKapi(iskKapi(projeMail)); /* SOUM-ISK-ONAY */ /* SOUM-PROJE-MAIL */
/* SOUM-KESIF-FORM (18.11.2026, Melike Başaran talebi, Melih onayı): YD projesi seçilince (ya da "Listede yok") Keşif Excel'indeki Proje Notu alanlarından oluşan
   "Proje bilgileri" penceresi açılır; Proje ismi doluyken "Proje klasörü seç" görünür. Değerler 6 · Proje Notu'na yazılır (Sayım/Proje Notu Excel'inden okunanların
   üzerine; elle düzeltilen alan pencere değerinden çıkar). Panjur alt alanları tek "Panjur VR" satırında birleşir. "Proje bilgileri" düğmesi pencereyi o anki
   Proje Notu değerleriyle (Excel yüklenmişse onlarla) ön dolu yeniden açar. */
const KF=[["Proje",[["Proje ismi","pn_proje"],["Proje adresi","pn_padres"],["Müşteri","pn_musteri"],["Firma","pn_firma"],["Bina durumu","pn_bina"]]], /* SOUM-261120-BINA (20.11.2026, Melike Başaran): Bina durumu Renovasyon / Yeni Bina */
  ["Ürün",[["Seri - taslak tipi","pn_seri"],["Ağaç tipi — ana teklif","pn_agac"],["Ağaç tipi — option","pn_agac_op"],["RAL kodu","pn_ral"]]],
  ["Akustik ve termal",[["Akustik (dB)","pn_akustik"],["AEV","pn_aev"],["Uw","pn_uw"],["Sw (Sfw)","pn_sfw"],["Tlw","pn_tlw"],["Ug","pn_ug"]]],
  ["Ticari",[["Prorata","pn_prorata"]]],
  ["Poz tipi",[["Montaj tipi","pn_pose"],["Söve / Tapée","pn_tapee"],["Eker","pn_eker"],["Kaplama / Pervaz","pn_hab"],["Prototip","pn_proto"]]],
  ["Camlar",[["Zemin kat (RDC)","pn_cam_zemin"],["Alt cam (allège)","pn_cam_alt"],["Yan sabit","pn_cam_yan"],["WC (buzlu)","pn_cam_wc"]]],
  ["Ekstra malzemeler",[["PMR eşik","pn_pmr"],["Kanat kısıtlayıcı","pn_kk"],["Alu denizlik","pn_balu"],["Ahşap denizlik","pn_bbois"],["Menfez","pn_menfez"]]],
  ["Panjur (VR)",[["VR kutu","vr_kutu"],["Lamel","vr_lamel"],["Tür","vr_tur"],["Montaj","vr_montaj"],["Akustik / termik","vr_akt"],["Tavan","vr_tavan"]]],
  ["Ahşap kepenk",[["Ahşap kepenk","pn_kepenk"]]]];
S.kf=null;
function kfVr(o){ if(o.vr_var==="Yok") return "Yok"; /* SOUM-261118-SAYIMPOZ: Panjur Var/Yok */ const L=KF[7][1].map(([ad,id])=>String(o[id]||"").trim()?ad+": "+String(o[id]).trim():"").filter(Boolean); return L.length?"Var ("+L.join(" · ")+")":(o.vr_var==="Var"?"Var":""); }
function kfVrIlk(K,ilk){ if(K.vr_var) return K.vr_var; if(KF[7][1].some(([,id])=>String(ilk(id)||"").trim())) return "Var"; return /^\s*(yok|non|no|-)?\s*$/i.test(String(ilk("pn_vr")||""))?"Yok":"Var"; } /* SOUM-261118-SAYIMPOZ */
/* SOUM-261120-MKB2-PB (20.11.2026, Melike Başaran): Proje bilgilerine girilen değerler formun ilgili alanlarını da doldurur — Proje ismi → Proje, Firma → Firma,
   Bina durumu → Renovasyon (Renovasyon = Evet, Yeni Bina = Hayır), Montaj tipi → Montaj (Montaj dahil değil = Hariç, diğerleri Dahil) ve Dış montaj → Dışarıdan montaj Evet */
/* SOUM-261210-MKB54-MONT (10.12.2026, Melike Başaran): Proje bilgilerindeki değer forma yalnız o değer DEĞİŞTİĞİNDE yazılır (S.kfSon); kullanıcı sonradan Montaj Hariç vb. seçerse her kfUygula'da ezilmez; kayıtlı form açılınca o anki değerler uygulanmış sayılır */
function kfForm(kayit){ const K=S.kf; if(!K) return; let d=0; S.kfSon=S.kfSon||{}; const set=(id,v)=>{ if(v==null) return; const sv=String(v); if(kayit||S.kfSon[id]===sv){ S.kfSon[id]=sv; return; } S.kfSon[id]=sv; const e=$(id); if(!e||String(e.value)===sv) return; if(e.tagName==="SELECT"&&![...e.options].some(o=>o.value===String(v))) return; e.value=v; d=1; };
  if(K.pn_proje&&!S.ydSec) set("f_proje",String(K.pn_proje).toUpperCase()); if(K.pn_firma&&!S.ydSec) set("f_firma",K.pn_firma);
  if(K.pn_bina) set("f_reno",K.pn_bina==="Renovasyon"?"1":K.pn_bina==="Yeni Bina"?"0":null);
  if(K.pn_pose){ set("f_mont",K.pn_pose==="Montaj dahil değil"?"0":"1"); if(K.pn_pose==="Dış montaj") set("f_disi","1"); }
  if(K.pn_padres) set("f_padres",K.pn_padres); if(K.pn_musteri&&!S.ydSec) set("f_ilgili",String(K.pn_musteri).split(/\s+·\s+/)[0].trim()); if(K.pn_prorata){ const x=parseFloat(String(K.pn_prorata).replace("%","").replace(",",".")); if(!isNaN(x)) set("f_pror",String(x)); } /* SOUM-261123-PB (23.11.2026, Melike Başaran): Proje adresi, Müşteri (yetkili) ve Prorata da 2 · Teklif bilgileri'ne */
  if(d) try{ hesapla(); }catch(e){} }
function kfUygula(){ kfForm(); /* SOUM-261120-MKB2-PB */ try{ csCiz(); }catch(e){} /* SOUM-261130-MKB20 */ const K=S.kf, el=$("pnAlan"); if(!K||!el||!el.dataset.kuruldu) return; const o=Object.assign({},K), vr=kfVr(K); if(vr) o.pn_vr=vr;
  Object.keys(o).forEach(id=>{ if(/^vr_/.test(id)) return; const e=$(id), v=String(o[id]||"").trim(); if(!e||!v) return; e.value=v; e.dataset.elle=1;
    if(!e.dataset.kfb){ e.dataset.kfb=1; e.addEventListener("input",()=>{ if(!S.kf) return; if(id==="pn_vr"){ KF[7][1].forEach(x=>delete S.kf[x[1]]); delete S.kf.vr_var; } else delete S.kf[id]; }); } }); }
/* SOUM-261118-SAYIM (18.11.2026, Melike Başaran): "Proje bilgileri" penceresinde "Sayım" sekmesi (ayrıca üstte "Sayım" düğmesi). Sütunlar Sayım.xlsx başlıkları;
   son satıra yazılınca altına yeni boş satır eklenir. Formu kaydet JSON'una (sayim) ve Etüt Tutanak PDF'ine girer. Montaj tipi: İç/Dış/Tünel montaj seçimi. */
const SAYIM0=[["poz","Poz No."],["cephe","Cephe"],["bina","Bina"],["kat","Kat"],["tip","Tipoloji"],["adet","Adet"],["db","dB"],["L","L"],["H","H"],["sde","Banyo"],["cuisine","Mutfak"]], SYEK0=[["pmr","PMR"],["kk","Kanat Kısıtlayıcı"]]; /* SOUM-261126-MKB11 */
/* SOUM-261120-MKB2-SY (20.11.2026, Melike Başaran): Sayım başlıkları alttaki hücrelere göre ortalı; Cephe/Bina/Kat başlıkları değiştirilebilir (Pozlar Facade/Building başlığına da o ad yazılır);
   PMR / Sde-Sdb / Cuisine / Kanat Kısıtlayıcı başlıkları değiştirilebilir ve "+" ile çoğaltılabilir — dolu hücreler 3 · Pozlar'da eşleşen Pencad ekstra malzemesinin tikine yazılır,
   başlık bir ekstra malzemeyle eşleşmezse başlığın altında "hangi ekstra malzeme?" seçimi çıkar; Poz No. Pencad poz numaralarında yoksa, Adet Pencad adedinden farklıysa uyarı (hücre kırmızı). */
const syEkL=()=>{ const B=BAS(); if(!Array.isArray(B.syEk)) B.syEk=SYEK0.map(([k,t])=>({k,ad:t})); if(B.syEk.some(x=>x.k==="sde"||x.k==="cuisine")) B.syEk=B.syEk.filter(x=>x.k!=="sde"&&x.k!=="cuisine"); /* SOUM-261126-MKB11 */ return B.syEk; };
const syAd=(k,t)=>{ const v=String(((BAS().syAd)||{})[k]||"").trim(); return v||t; };
const SAYIMg=()=>SAYIM0.concat(syEkL().map(x=>[x.k,x.ad]));
const SAYIM=new Proxy([],{get:(o,p)=>{ const L=SAYIMg(); const v=L[p]; return typeof v==="function"?v.bind(L):v; }});
const SY_DUZ=["cephe","bina","kat"];
function syEkEs(x){ const B=BAS(), M=B.syMap||{}; if(M[x.k]!=null){ const e=(S.ekstra||[]).find(e=>String(e.kod)===String(M[x.k])); if(e) return e; }
  const n=nrmTxt(x.ad||""); if(!n) return null; const E=S.ekstra||[];
  const kur={pmr:/pmr|z kol/,kk:/kisitlayici|limitor|fa183/,sde:/\bsde\b|sdb|salle|banyo|buzlu|satine/,cuisine:/cuisine|mutfak/}; let re=null;
  if(/pmr/.test(n)) re=kur.pmr; else if(/kisitlayici|limiteur|restrictor/.test(n)) re=kur.kk; else if(/cuisine|mutfak/.test(n)) re=kur.cuisine; else if(/sde|sdb/.test(n)) re=kur.sde;
  return E.find(e=>re?re.test(nrmTxt(e.ad+" "+e.kod)):nrmTxt(e.ad).includes(n))||null; }
const syEvet=v=>{ v=String(v||"").trim(); return !!v&&!/^(0|-|yok|hayir|non|no)$/i.test(nrmTxt(v)); };
function syEkUygula(){ if(!S.poz||!S.poz.length||!(S.ekstra||[]).length) return; const nk=x=>nrmTxt(String(x)).replace(/\s+/g,"");
  const bul=v=>{ const k=nk(v); return S.poz.findIndex(p=>[p.no,p.kod,p.kodPdf].some(x=>x!=null&&x!==""&&(nk(x)===k||nk(String(x).split(/\s+-\s+/)[0])===k))); };
  syEkL().forEach(x=>{ const R=(S.sayim||[]).filter(r=>String(r.poz||"").trim()&&syEvet(r[x.k])); if(!R.length) return; const e=syEkEs(x); if(!e) return;
    const T=[...new Set(R.map(r=>bul(r.poz)).filter(i=>i>=0))]; if(T.length) e.tik=T.sort((a,b)=>a-b); }); }
function syUyari(kutu){ const u=kutu&&kutu.parentNode&&kutu.parentNode.querySelector("[data-syuy]"); if(!u) return; const tb=kutu.querySelector("tbody"); if(tb) tb.querySelectorAll("input[data-sy]").forEach(i=>{ i.style.background=""; i.title=""; });
  if(!S.poz||!S.poz.length){ u.innerHTML=""; return; } const nk=x=>nrmTxt(String(x)).replace(/\s+/g,""), T=x=>String(x||"").trim(), L=[];
  const bul=v=>{ const k=nk(v); return S.poz.findIndex(p=>[p.no,p.kod,p.kodPdf].some(x=>x!=null&&x!==""&&(nk(x)===k||nk(String(x).split(/\s+-\s+/)[0])===k))); };
  const top={}; (S.sayim||[]).forEach((r,i)=>{ if(!r||!T(r.poz)) return; const j=bul(r.poz); if(j<0){ L.push("Poz No. «"+esc(T(r.poz))+"» Pencad raporundaki poz numaralarında yok."); const c=tb&&tb.querySelector('[data-sy="'+i+'"][data-syk="poz"]'); if(c){ c.style.background="#ffd6d6"; c.title="Pencad'de yok"; } return; }
    [["L","L"],["H","H"]].forEach(([k,ad])=>{ const v=T(r[k]); if(!v) return; const a=+v.replace(",","."), b=+S.poz[j][k]||0; if(isNaN(a)||Math.abs(a-b)>0.5){ L.push("Poz "+esc(S.poz[j].no)+" ("+esc(S.poz[j].kod)+"): Sayım "+ad+" "+esc(v)+", 3 · Pozlar "+ad+" "+fN(b,0)+"."); const c=tb&&tb.querySelector('[data-sy="'+i+'"][data-syk="'+k+'"]'); if(c){ c.style.background="#ffd6d6"; c.title="3 · Pozlar "+ad+" "+fN(b,0); } } }); /* SOUM-261126-MKB11: L/H farkı */
    { const v=T(r.db); if(v){ const a=+(v.replace(",",".").match(/\d+(\.\d+)?/)||[NaN])[0], b=S.poz[j].rw; if(!isNaN(a)&&(b==null||b===""||+b<a)){ L.push("Poz "+esc(S.poz[j].no)+" ("+esc(S.poz[j].kod)+"): Sayım dB "+esc(v)+", 3 · Pozlar Rw "+(b==null||b===""?"yok":esc(b))+" dB."); const c=tb&&tb.querySelector('[data-sy="'+i+'"][data-syk="db"]'); if(c){ c.style.background="#ffd6d6"; c.title="3 · Pozlar Rw "+(b==null?"yok":b)+" dB"; } } } } /* SOUM-261127-MKB12: dB uyarısı */
    if(syEvet(r.sde)){ const p=S.poz[j]; if(!(p.satine||/satin/i.test(String(p.camFr||"")+" "+String(p.camPdf||"")))){ L.push("Poz "+esc(p.no)+" ("+esc(p.kod)+"): Sayım'da Banyo işaretli, 3 · Pozlar camı satin değil."); const c=tb&&tb.querySelector('[data-sy="'+i+'"][data-syk="sde"]'); if(c){ c.style.background="#ffd6d6"; c.title="3 · Pozlar camı satin değil"; } } } /* SOUM-261127-MKB12: Banyo satin */
    if(T(r.adet)){ top[j]=top[j]||{n:0,i:[]}; top[j].n+=+String(r.adet).replace(",",".")||0; top[j].i.push(i); } });
  Object.keys(top).forEach(j=>{ const p=S.poz[j], a=top[j].n; if(Math.abs(a-(+p.F||0))>1e-9){ L.push("Poz "+esc(p.no)+" ("+esc(p.kod)+"): Sayım adedi "+fN(a,0)+", Pencad adedi "+fN(+p.F||0,0)+"."); top[j].i.forEach(i=>{ const c=tb&&tb.querySelector('[data-sy="'+i+'"][data-syk="adet"]'); if(c){ c.style.background="#ffd6d6"; c.title="Pencad adedi "+(p.F||0); } }); } });
  syEkL().forEach(x=>{ if(!(S.sayim||[]).some(r=>r&&syEvet(r[x.k]))) return; if(!syEkEs(x)) L.push("«"+esc(x.ad||"(başlıksız)")+"» sütunu bir Pencad ekstra malzemesiyle eşleşmedi; başlığın altından hangi ekstra malzeme olduğunu seçiniz."); });
  u.innerHTML=L.length?'<div style="margin-top:6px;padding:6px 8px;background:#fff3f3;border:1px solid #f0b4b4;border-radius:6px;color:#b00020;font-size:12px">'+L.map(x=>'• '+x).join("<br>")+'</div>':""; }
S.sayim=[];
const sayimDolu=r=>!!r&&SAYIM.some(([k])=>String(r[k]||"").trim());
function sayimKur(kutu){ if(!kutu) return; S.sayim=(S.sayim||[]).filter(sayimDolu);
  const sat=(r,i)=>'<tr><td style="padding:2px 4px;color:#6b7c8d">'+(i+1)+'</td>'+SAYIM.map(([k])=>'<td style="padding:2px"><input data-sy="'+i+'" data-syk="'+k+'" value="'+esc(r[k]||"")+'" style="width:100%;min-width:'+(k==="tip"?"12ch":"7ch")+';padding:3px 5px;border:1px solid #cdd6df;border-radius:4px;font:inherit;font-size:12px"></td>').join("")+'</tr>';
  const EKK=syEkL().map(x=>x.k), Es=S.ekstra||[];
  const thH=([k,t])=>{ const ek=EKK.includes(k), x=ek?syEkL().find(y=>y.k===k):null; if(!ek&&!SY_DUZ.includes(k)) return '<th style="padding:4px;white-space:nowrap;text-align:center">'+esc(t)+'</th>';
    const v=ek?x.ad:syAd(k,t), es=ek&&Es.length&&(S.sayim||[]).some(r=>r&&syEvet(r[k]))?syEkEs(x):null, mp=(BAS().syMap||{})[k];
    return '<th style="padding:4px;text-align:center;vertical-align:top"><input data-syh="'+k+'" value="'+esc(v)+'" placeholder="'+esc(ek?"Başlık":t)+'" title="Başlık değiştirilebilir" style="width:100%;min-width:7ch;text-align:center;font-weight:bold;font-size:12px;border:1px dashed #b8c4cf;border-radius:4px;background:#fff;padding:2px">'
      +(ek&&Es.length?'<select data-sym="'+k+'" title="Bu sütun hangi Pencad ekstra malzemesi?" style="width:100%;font-size:10px;margin-top:2px'+((S.sayim||[]).some(r=>r&&syEvet(r[k]))&&!es?';background:#ffd6d6':'')+'"><option value="">'+(es&&mp==null?'oto: '+esc(String(es.ad).slice(0,18)):'— ekstra malzeme?')+'</option>'+Es.map(e=>'<option value="'+esc(e.kod)+'"'+(String(mp)===String(e.kod)?' selected':'')+'>'+esc(String(e.ad).slice(0,30))+'</option>').join("")+'</select>':'')+'</th>'; };
  kutu.innerHTML='<table style="border-collapse:collapse;width:100%;font-size:12px"><thead><tr style="background:#f2f5f8;text-align:center"><th style="padding:4px"><button type="button" data-syek title="PMR / Sde-Sdb / Cuisine / Kanat Kısıtlayıcı gibi yeni ekstra malzeme sütunu ekle" style="border:0;border-radius:4px;background:#16324f;color:#fff;cursor:pointer;padding:1px 6px">+</button></th>'+SAYIM.map(thH).join("")+'</tr><tr style="background:#f2f5f8"><th class="mini" style="padding:2px 4px" title="Excel gibi başlık filtresi">▼</th>'+SAYIM.map(([k])=>'<th style="padding:2px"><select data-syf="'+k+'" style="width:100%;font-size:11px;padding:1px"><option value="">(Tümü)</option></select></th>').join("")+'</tr></thead>' /* SOUM-261118-SYFILTRE */+'<tbody>'+S.sayim.concat([{}]).map(sat).join("")+'</tbody><tfoot><tr style="background:#f2f5f8;font-weight:bold"><td style="padding:3px 4px">Σ</td>'+SAYIM.map(([k])=>k==="adet"?'<td data-sytop style="padding:3px 6px;text-align:center"></td>':k==="poz"?'<td style="padding:3px 6px">Toplam</td>':'<td></td>').join("")+'</tr></tfoot></table>'; /* SOUM-261123-SYTOP (23.11.2026, Melike Başaran): Sayım altında toplam adet */
  const tb=kutu.querySelector("tbody");
  const bag=sc=>sc.querySelectorAll("[data-sy]").forEach(inp=>inp.oninput=()=>{ const i=+inp.dataset.sy; S.sayim[i]=S.sayim[i]||{}; S.sayim[i][inp.dataset.syk]=inp.value;
    if(i===tb.rows.length-1&&String(inp.value).trim()){ tb.insertAdjacentHTML("beforeend",sat({},i+1)); bag(tb.rows[tb.rows.length-1]); } });
  bag(tb); syFiltreKur(kutu); { const tp=()=>{ const c=kutu.querySelector("[data-sytop]"); if(c) c.textContent=fN((S.sayim||[]).reduce((a,r)=>a+(r&&String(r.poz||"").trim()?(+String(r.adet||"").replace(",",".")||0):0),0),0); }; tp(); kutu.addEventListener("input",tp); } /* SOUM-261123-SYTOP */
  { if(!kutu.parentNode.querySelector("[data-syuy]")) kutu.insertAdjacentHTML("afterend",'<div data-syuy></div>'); const yen=()=>{ syEkUygula(); syUyari(kutu); };
    kutu.querySelectorAll("[data-syh]").forEach(h=>h.onchange=()=>{ const k=h.dataset.syh, v=h.value.trim(), x=syEkL().find(y=>y.k===k); if(x){ x.ad=v; } else { const B=BAS(); B.syAd=B.syAd||{}; B.syAd[k]=v; } sayimKur(kutu); sayimPoz(); });
    kutu.querySelectorAll("[data-sym]").forEach(sl=>sl.onchange=()=>{ const B=BAS(); B.syMap=B.syMap||{}; if(sl.value) B.syMap[sl.dataset.sym]=sl.value; else delete B.syMap[sl.dataset.sym]; yen(); try{ pozCiz(); hesapla(); }catch(e){} sayimKur(kutu); });
    const pb=kutu.querySelector("[data-syek]"); if(pb) pb.onclick=()=>{ const L=syEkL(); let n=1; while(L.some(y=>y.k==="ek"+n)) n++; L.push({k:"ek"+n,ad:""}); sayimKur(kutu); const h=kutu.querySelector('[data-syh="ek'+n+'"]'); if(h) h.focus(); };
    tb.addEventListener("change",()=>{ syUyari(kutu); }); kutu.addEventListener("focusout",e=>{ if(e.target&&e.target.dataset&&e.target.dataset.sy!=null){ syEkUygula(); syUyari(kutu); } }); syUyari(kutu); } }
/* SOUM-261118-SYFILTRE (18.11.2026, Melike Başaran): Sayım sekmesinde Excel gibi başlık filtreleri — her sütunda (Tümü) / değerler / (Boş); seçilen filtre sarı.
   Yalnız görünümü süzer (veri, Formu kaydet ve PDF değişmez); yazma için son boş satır her zaman görünür. */
S.syF={};
function syFiltre(kutu){ const tb=kutu.querySelector("tbody"); if(!tb) return; [...tb.rows].forEach((tr,i)=>{ if(i===tb.rows.length-1){ tr.style.display=""; return; } const r=S.sayim[i]||{};
  tr.style.display=Object.keys(S.syF).every(k=>{ const f=S.syF[k], v=String(r[k]||"").trim(); return !f||(f==="\u0001"?!v:v===f); })?"":"none"; }); }
function syFiltreKur(kutu){ kutu.querySelectorAll("[data-syf]").forEach(s=>{ const k=s.dataset.syf;
  const doldur=()=>{ const V=[...new Set((S.sayim||[]).map(r=>String((r||{})[k]||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"tr",{numeric:true})), f=S.syF[k]||"";
    const h='<option value="">(Tümü)</option>'+V.map(v=>'<option value="'+esc(v)+'"'+(v===f?' selected':'')+'>'+esc(v)+'</option>').join("")+'<option value="\u0001"'+(f==="\u0001"?' selected':'')+'>(Boş)</option>'; if(s._h!==h){ s.innerHTML=h; s._h=h; } s.style.background=f?"#fff3c4":""; }; /* SOUM-261202-MKB42-FILTRE */
  s._d=doldur; doldur(); s.onfocus=doldur; s.onmousedown=doldur; s.onchange=()=>{ S.syF[k]=s.value; s.style.background=s.value?"#fff3c4":""; syFiltre(kutu); }; });
  const tb=kutu.querySelector("tbody"); if(tb&&!tb._syfD){ tb._syfD=1; tb.addEventListener("change",()=>kutu.querySelectorAll("[data-syf]").forEach(x=>{ try{ x._d&&x._d(); }catch(_){} })); } /* SOUM-261202-MKB42-FILTRE */
  syFiltre(kutu); }
function sayimTablo(){ const R=(S.sayim||[]).filter(sayimDolu); if(!R.length) return "";
  return '<h2>Sayım</h2><table><thead><tr>'+SAYIM.map(([k,t])=>'<th>'+esc(SY_DUZ.includes(k)?syAd(k,t):t)+'</th>').join("") /* SOUM-261120-MKB2-SY */+'</tr></thead><tbody>'+R.map(r=>'<tr>'+SAYIM.map(([k])=>'<td>'+esc(r[k]||"")+'</td>').join("")+'</tr>').join("")+'</tbody></table>'; }
/* SOUM-261130-MKB22-SYPDF (30.11.2026, Melike Başaran; ONAY-MKB-OTO): Proje bilgileri / Sayım altında Kaydet yanında «Sayım PDF» — Sayım tablosu Arbor antetli PDF olarak iner.
   Dil, antet ve logo seçili projeye göre (YD1 → Fransızca, ARBOR SAS; YD2 → İngilizce, ARBOR Windows Ltd; dilBolgeZorla ile aynı kural); sütun başlıkları o dilde
   (Sayım'da elle değiştirilmiş başlık varsa o yazılır). Vektör PDF (pdfBlob); olmazsa yazdırma penceresi açılır. */
const SY_CEV={poz:["Repère","Ref."],cephe:["Façade","Facade"],bina:["Bâtiment","Building"],kat:["Étage","Floor"],tip:["Typologie","Type"],adet:["Qté","Qty"],db:["dB","dB"],L:["L","W"],H:["H","H"],sde:["Salle de bain","Bathroom"],cuisine:["Cuisine","Kitchen"],pmr:["PMR","PMR"],kk:["Limiteur de vantail","Leaf restrictor"]};
async function sayimPdf(){ const R=(S.sayim||[]).filter(sayimDolu); if(!R.length){ durum("Sayım tablosu boş; PDF oluşturulmadı.","uyari"); return; }
  try{ dilBolgeZorla(); }catch(e){} const en=EN(), K=en?1:0, AN=en?ANTET_EN:ANTET, T=x=>String(x==null?"":x).trim(), kf=S.kf||{}, y=S.ydSec||S.yd||{};
  const def={}; SAYIM0.forEach(([k,t])=>def[k]=t); SYEK0.forEach(([k,t])=>def[k]=t);
  const bas=([k,t])=>{ const ad=SY_DUZ.includes(k)?syAd(k,t):t, c=SY_CEV[k]; return c&&(ad===def[k]||!T(ad))?c[K]:(T(ad)||(c?c[K]:k)); };
  const proje=T(($("f_proje")||{}).value)||T(kf.pn_proje)||T(y.proje), firma=T(($("f_firma")||{}).value)||T(kf.pn_firma)||T(y.musteri);
  const tar=new Date(), yy=tar.toISOString().slice(2,10).replace(/-/g,""), tarS=tar.toLocaleDateString(en?"en-GB":"fr-FR");
  const ad=((en?"Schedule_":"Metre_")+(proje||"Projet")+"_"+yy).replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g,"_");
  const cols=SAYIM.filter(([k])=>R.some(r=>T(r[k]))||k==="poz"||k==="adet"), top=R.reduce((a,r)=>a+(T(r.poz)?(+String(r.adet||"").replace(",",".")||0):0),0), ia=cols.findIndex(([k])=>k==="adet");
  const html='<!doctype html><html lang="'+(en?"en":"fr")+'"><head><meta charset="utf-8"><title>'+esc(ad)+'</title><style>'
   +'@page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000;font-size:9px;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
   +'.antet{display:flex;align-items:center;justify-content:space-between;background:#086324;border-bottom:5px solid #7AC142;color:#fff;padding:6px 10px}.antet img{height:52px}.antet .t{text-align:right;font-family:Calibri,Arial;font-size:10px;line-height:1.35}.antet .t b{font-size:13px}'
   +'h1{margin:8px 0;text-align:center;color:#2B4714;font-size:18px;letter-spacing:3px;border:1px solid #000;padding:4px}'
   +'table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:3px 4px;text-align:center;vertical-align:middle}th{background:#D9EACA;color:#2B4714}.bil{margin-bottom:8px}.bil th{width:18%;text-align:left}.bil td{text-align:left}tr{page-break-inside:avoid}tfoot td{font-weight:bold;background:#F2F6EE}'
   +'</style></head><body>'
   +'<div class="antet"><img src="'+(en?window.SOUM_IMG.logoEn:window.SOUM_IMG.logo)+'"><div class="t"><b>'+esc(AN[0])+'</b><br>'+AN.slice(1).map(esc).join("<br>")+'</div></div>'
   +'<h1>'+(en?"WINDOW SCHEDULE":"RELEVÉ DES MENUISERIES")+'</h1>'
   +'<table class="bil"><tr><th>'+(en?"Project":"Projet")+'</th><td>'+esc(proje)+'</td><th>'+(en?"Client":"Client")+'</th><td>'+esc(firma)+'</td><th>Date</th><td>'+esc(tarS)+'</td></tr></table>'
   +'<table><thead><tr><th>#</th>'+cols.map(c=>'<th>'+esc(bas(c))+'</th>').join("")+'</tr></thead><tbody>'
   +R.map((r,i)=>'<tr><td>'+(i+1)+'</td>'+cols.map(([k])=>'<td>'+esc(T(r[k]))+'</td>').join("")+'</tr>').join("")+'</tbody>'
   +(ia>=0?'<tfoot><tr><td colspan="'+(ia+1)+'" style="text-align:right">'+(en?"Total":"Total")+'</td><td>'+fN(top,0)+'</td>'+(cols.length-ia-1>0?'<td colspan="'+(cols.length-ia-1)+'"></td>':'')+'</tr></tfoot>':'')+'</table>'
   +'<script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script></body></html>';
  durum("Sayım PDF'i hazırlanıyor…");
  try{ const b=await pdfBlob({html,ad}), a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=ad+".pdf"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000); durum("Sayım PDF'i indirildi: "+esc(ad)+".pdf","ok"); }
  catch(e){ console.error(e); const w=window.open("","_blank"); if(!w){ durum("Sayım PDF'i oluşturulamadı ve açılır pencere engellendi.","hata"); return; } w.document.open(); w.document.write(html); w.document.close(); durum("Sayım PDF'i dosya olarak oluşturulamadı; yazdırma penceresinde «PDF olarak kaydet»i seçiniz.","uyari"); } }
/* SOUM-261118-SAYIMPOZ (18.11.2026, Melike Başaran): Sayım'da Cephe/Bina/Kat dolu satırlar, Poz No. ile eşleşen pozun 3 · Pozlar Facade/Building hücresine yazılır
   (Keşif Sayım Excel'iyle aynı kural: FR Façade / Bâtiment / Étage tek sütun; EN Facade + Building / Floor). Pencere kapanınca ve Pencad okununca uygulanır. */
function sayimPoz(){ if(!S.poz||!S.poz.length) return; { const n=JSON.stringify((S.ekstra||[]).map(e=>e.tik)); syEkUygula(); if(JSON.stringify((S.ekstra||[]).map(e=>e.tik))!==n){ pozCiz(); hesapla(); } } /* SOUM-261120-MKB2-SY */ const T=x=>String(x||"").trim(), nk=x=>nrmTxt(String(x)).replace(/\s+/g,"");
  const R=(S.sayim||[]).filter(r=>T(r.poz)&&(T(r.cephe)||T(r.bina)||T(r.kat))); if(!R.length) return;
  const bul=r=>{ const k=nk(r.poz); return S.poz.findIndex(p=>[p.no,p.kod,p.kodPdf].some(x=>x!=null&&x!==""&&(nk(x)===k||nk(String(x).split(/\s+-\s+/)[0])===k))); };
  const M=R.map(r=>({s:{cep:T(r.cephe),bina:T(r.bina),kat:T(r.kat)},i:bul(r)})).filter(x=>x.i>=0); if(!M.length) return;
  const vC=M.some(x=>x.s.cep), vB=M.some(x=>x.s.bina), vK=M.some(x=>x.s.kat), en=EN();
  M.forEach(({s,i})=>{ const p=S.poz[i]; if(en){ if(s.cep) p.facade=s.cep; if(s.bina||s.kat) p.bina=[s.bina,s.kat].filter(Boolean).join(" / "); } else p.facade=[s.cep,s.bina,s.kat].filter(Boolean).join(" / "); });
  const sA=(k,d)=>{ const v=String(((BAS().syAd)||{})[k]||"").trim(); return v||d; }; /* SOUM-261120-MKB2-SY: değiştirilen Cephe/Bina/Kat başlığı Pozlar başlığına */
  if(en){ if(vC) BAS().fac=sA("cephe","Facade"); if(vB||vK) BAS().bina=[vB&&sA("bina","Building"),vK&&sA("kat","Floor")].filter(Boolean).join(" / "); } else BAS().fac=[vC&&sA("cephe","Façade"),vB&&sA("bina","Bâtiment"),vK&&sA("kat","Étage")].filter(Boolean).join(" / ");
  pozCiz(); hesapla(); }
/* SOUM-261123-VY (23.11.2026, Melike Başaran): Proje bilgilerinde Söve / Tapée, Eker, Kaplama / Pervaz, Prototip, PMR eşik, Kanat kısıtlayıcı, Alu denizlik, Ahşap denizlik, Menfez,
   Ahşap kepenk için Var / Yok düğmesi; seçilince yanında not alanı. Değer "Var", "Yok" ya da "Var – not" olarak 6 · Proje Notu'na yazılır. */
const KF_VY=["pn_tapee","pn_eker","pn_hab","pn_proto","pn_pmr","pn_kk","pn_balu","pn_bbois","pn_menfez","pn_kepenk"];
const vyCoz=v=>{ v=String(v||"").trim(); const m=/^(Var|Yok)(?:\s*[–-]\s*([\s\S]*))?$/i.exec(v); return m?{s:m[1].charAt(0).toUpperCase()+m[1].slice(1).toLowerCase(),n:(m[2]||"").trim()}:{s:"",n:v}; };
function kfVY(id,v){ const o=vyCoz(v), b=t=>'<button type="button" data-vys="'+t+'" style="border:0;padding:3px 10px;cursor:pointer;font:inherit;font-size:12px;border-radius:'+(t==="Var"?'5px 0 0 5px':'0 5px 5px 0')+';background:'+(o.s===t?'#16324f':'#eef2f6')+';color:'+(o.s===t?'#fff':'#16324f')+'">'+t+'</button>';
  return '<span data-vy="'+id+'" style="display:flex;gap:6px;align-items:center;margin-top:2px"><span style="display:inline-flex">'+b("Var")+b("Yok")+'</span><input data-vyn placeholder="Not" value="'+esc(o.n)+'" style="flex:1;min-width:0;padding:4px 6px;border:1px solid #cdd6df;border-radius:5px;font:inherit;'+(o.s||o.n?'':'display:none')+'"><input type="hidden" data-kf="'+id+'" value="'+esc(v||"")+'"></span>'; }
function kfVYBagla(ov){ ov.querySelectorAll("[data-vy]").forEach(w=>{ const h=w.querySelector("[data-kf]"), n=w.querySelector("[data-vyn]"); let sel=vyCoz(h.value).s;
  const yaz=()=>{ const t=n.value.trim(); h.value=sel?(sel+(t?" – "+t:"")):t; h.dispatchEvent(new Event("change",{bubbles:true})); };
  w.querySelectorAll("[data-vys]").forEach(bt=>bt.onclick=()=>{ sel=sel===bt.dataset.vys?"":bt.dataset.vys; w.querySelectorAll("[data-vys]").forEach(x=>{ const a=x.dataset.vys===sel; x.style.background=a?"#16324f":"#eef2f6"; x.style.color=a?"#fff":"#16324f"; }); n.style.display=sel||n.value.trim()?"":"none"; if(sel) n.focus(); yaz(); });
  n.oninput=()=>{ const t=n.value.trim(); h.value=sel?(sel+(t?" – "+t:"")):t; }; n.onchange=yaz; }); }
const kfSecim=(id,v)=>{ v=String(v||"").trim(); const SL=id==="pn_bina"?BINA:MONTAJ; /* SOUM-261120-BINA */ const o=!v||SL.includes(v)?SL:[v].concat(SL); return '<select data-kf="'+id+'" style="display:block;width:100%;padding:4px 6px;border:1px solid #cdd6df;border-radius:5px;font:inherit"><option value="">—</option>'+o.map(x=>'<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>').join("")+'</select>'; };
function kfAc(klasor,sekme,odak){ const el=$("pnAlan"), kur=el&&el.dataset.kuruldu, K=S.kf||{}, y=S.ydSec||null, X=(S.kesif&&S.kesif.pn)||{};
  const ilk=id=>{ if(K[id]!=null) return K[id]; if(y){ const yv=id==="pn_proje"?String(y.proje||"").toUpperCase():id==="pn_firma"?(y.musteri||""):id==="pn_musteri"?[y.ilgili_ad,y.ilgili_mail,y.ilgili_tel].filter(Boolean).join(" · "):""; if(yv) return yv; } /* SOUM-261118-SAYIM: Proje ismi/Müşteri/Firma YD seçiminden (Excel'den önce) */ if(/^vr_/.test(id)) return ""; const e=kur&&$(id); if(e&&String(e.value||"").trim()) return e.value; if(X[id]) return X[id];
    if(y){ if(id==="pn_proje") return String(y.proje||"").toUpperCase(); if(id==="pn_firma") return y.musteri||""; if(id==="pn_musteri") return [y.ilgili_ad,y.ilgili_mail,y.ilgili_tel].filter(Boolean).join(" · "); } return ""; };
  const inl=$("kfInline")||null; /* SOUM-261120-MKB2-KF (20.11.2026, Melike Başaran): Proje bilgileri + Sayım her zaman 1 · Proje başlığı altında, ayrı sekme değil aynı görünümde alt alta */ /* SOUM-261120-KFINLINE (20.11.2026, Melike Başaran): YD satış formundan proje seçilince Proje bilgileri + Sayım ayrı pencere değil, 1 · Proje başlığında formun başlangıç alanları */
  const ov=document.createElement("div"); ov.style.cssText=inl?"margin:8px 0;border:1px solid #cdd6df;border-radius:8px":"position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;z-index:10003";
  ov.innerHTML='<div style="background:#fff;border-radius:10px;padding:14px 16px;width:min(900px,96vw);max-height:90vh;display:flex;flex-direction:column"><div style="display:flex;align-items:center;margin-bottom:6px"><b>Proje bilgileri'+(y?' · '+esc(y.blok||"")+' · '+esc(y.proje||""):'')+'</b><span style="flex:1"></span><button type="button" data-x style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div>'
   +'<div data-tabbar style="display:flex;gap:4px;margin-bottom:8px"><button type="button" data-tab="pb" style="border:0;border-radius:6px;padding:5px 12px;cursor:pointer;font:inherit">Proje bilgileri</button><button type="button" data-tab="sayim" style="border:0;border-radius:6px;padding:5px 12px;cursor:pointer;font:inherit">Sayım</button></div>' /* SOUM-261118-SAYIM */
   +'<div data-t1 style="overflow:auto;flex:1"><div class="mini" style="margin-bottom:6px">Değerler 6 · Proje Notu\'na yazılır; uygulanmayan alanı boş bırakabilir ya da "-" yazabilirsiniz.</div>'
   +KF.map(([g,L],gi)=>'<div style="margin:6px 0 2px;font-weight:bold;color:#16324f">'+esc(g)+(gi===7?'<span style="font-weight:normal;margin-left:10px"><button type="button" data-vrb="Var" style="border:0;border-radius:5px 0 0 5px;padding:2px 10px;cursor:pointer;font:inherit;font-size:12px">Var</button><button type="button" data-vrb="Yok" style="border:0;border-radius:0 5px 5px 0;padding:2px 10px;cursor:pointer;font:inherit;font-size:12px">Yok</button><input type="hidden" data-kf="vr_var" value="'+esc(kfVrIlk(K,ilk))+'"></span>':'')+'</div><div'+(gi===7?' data-vrg':'')+' style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px 10px">'
     +L.map(([ad,id])=>'<label style="font-size:12px">'+esc(ad)+(KF_VY.includes(id)?kfVY(id,ilk(id)):id==="pn_pose"||id==="pn_bina"?kfSecim(id,ilk(id)):'<input data-kf="'+id+'" value="'+esc(ilk(id))+'" style="display:block;width:100%;padding:4px 6px;border:1px solid #cdd6df;border-radius:5px;font:inherit">')+'</label>').join("")+'</div>').join("")
   +'<div style="margin:10px 0 2px;font-weight:bold;color:#16324f">Müşteriye bildirilecek notlar <span class="mini" style="font-weight:normal">— mail\'de eklenecek bilgiler (her satır bir not); görsellerle birlikte 6 · Proje Notu\'ndaki aynı başlığa yazılır</span></div><textarea data-pbnot rows="5" style="width:100%;box-sizing:border-box"></textarea><div data-pbng tabindex="0" contenteditable="true" style="margin-top:4px;padding:6px 8px;border:1px dashed #9aa9b8;border-radius:6px;color:#6b7c8d;font-size:12px;min-height:30px;caret-color:transparent">Görsel eklemek için buraya tıklayıp Ctrl+V</div><div data-ngl2="notlar"></div>' /* SOUM-261127-MKB13 */+'<div style="margin:10px 0 2px;font-weight:bold;color:#16324f">Teklifle ilgili bildirilmesi gereken notlar <span class="mini" style="font-weight:normal">— her satır bir not; görsellerle birlikte 6 · Proje Notu\'ndaki aynı başlığa yazılır</span></div><textarea data-pbetut rows="4" style="width:100%;box-sizing:border-box"></textarea><div data-pbng2 tabindex="0" contenteditable="true" style="margin-top:4px;padding:6px 8px;border:1px dashed #9aa9b8;border-radius:6px;color:#6b7c8d;font-size:12px;min-height:30px;caret-color:transparent">Görsel eklemek için buraya tıklayıp Ctrl+V</div><div data-ngl2="etut"></div>' /* SOUM-261130-MKB19-PBETUT */+'</div><div data-t2 style="overflow:auto;flex:1;display:none"><div data-syb style="display:none;margin:10px 0 2px;font-weight:bold;color:#16324f">Sayım</div><div class="mini" style="margin-bottom:6px">Son satıra yazınca altına yeni satır eklenir; değerler Formu kaydet ve Etüt Tutanak PDF\'ine girer.</div><div data-sykutu></div><div style="margin-top:6px;display:flex;gap:8px;align-items:center"><button type="button" class="btn2" data-syoku>Yeniden oku</button><span class="mini">Poz numaralarını düzelttikten sonra Sayım bilgilerini (Cephe/Bina/Kat, ekstra malzeme tikleri) Pozlar\'a yeniden uygular.</span></div></div>'
   +'<div style="margin-top:10px;display:flex;gap:8px;align-items:center"><span class="mini" data-uy style="color:#b00020"></span><span style="flex:1"></span>'
   +(inl?'':klasor?'<button type="button" class="btn" data-pbk style="background:#7a4b00">Kaydet</button> <button type="button" class="btn2" data-k style="display:none">Proje klasörü seç (Pencad raporu)</button>':'<button type="button" class="btn" data-s style="background:#7a4b00">Kaydet</button> <button type="button" class="btn2" data-yds>Proje klasörü seç</button>')/* SOUM-261202-MKB39: satır içi görünümde Kaydet / Proje klasörü seç Oku'nun yanında */+' <button type="button" class="btn2" data-sypdf title="Sayım tablosu Arbor antetli PDF olarak iner (başlıklar ve antet proje diline göre)">Sayım PDF</button>'+ /* SOUM-261130-MKB19-PBKAYDET */ /* SOUM-261130-MKB22-BANT */ /* SOUM-261130-MKB22-SYPDF */'</div></div>';
  kfVYBagla(ov); /* SOUM-261123-VY */
  { const b=ov.querySelector("[data-yds]"); if(b) b.onclick=ydSecAc; const p2=ov.querySelector("[data-sypdf]"); if(p2) p2.onclick=()=>sayimPdf(); } /* SOUM-261130-MKB22-BANT / SYPDF */
  { const t=ov.querySelector("[data-pbnot]"), p=$("pn_notlar"), g=ov.querySelector("[data-pbng]"); /* SOUM-261127-MKB13 (27.11.2026, Melike Başaran): Proje bilgilerinde Müşteriye bildirilecek notlar — 6 · Proje Notu pn_notlar ve görselleriyle aynı alan */
    if(t&&p){ t.value=p.value; t.addEventListener("focus",()=>{ t.value=p.value; }); t.addEventListener("input",e=>{ e.stopPropagation(); p.value=t.value; p.dispatchEvent(new Event("input",{bubbles:true})); }); t.addEventListener("change",e=>{ e.stopPropagation(); p.dispatchEvent(new Event("change",{bubbles:true})); }); t.addEventListener("paste",e=>ngYapistir("notlar",e));
      if(!p.dataset.pbs){ p.dataset.pbs=1; p.addEventListener("input",()=>{ document.querySelectorAll("[data-pbnot]").forEach(x=>{ if(x!==document.activeElement) x.value=p.value; }); }); } }
    if(g){ g.addEventListener("paste",e=>{ e.stopPropagation(); ngYapistir("notlar",e); }); g.onkeydown=e=>{ if(!(e.ctrlKey||e.metaKey)) e.preventDefault(); }; g.oninput=()=>{ g.textContent="Görsel eklemek için buraya tıklayıp Ctrl+V"; }; }
    setTimeout(()=>{ try{ ngCiz(); }catch(e){} },0); }
  { const t=ov.querySelector("[data-pbetut]"), p=$("pn_etut"), g=ov.querySelector("[data-pbng2]"); /* SOUM-261130-MKB19-PBETUT (30.11.2026, Melike Başaran): Teklifle ilgili bildirilmesi gereken notlar Proje bilgilerinde de; 6 · Proje Notu pn_etut ve görselleriyle aynı alan */
    if(t&&p){ t.value=p.value; t.addEventListener("focus",()=>{ t.value=p.value; }); t.addEventListener("input",e=>{ e.stopPropagation(); p.value=t.value; p.dispatchEvent(new Event("input",{bubbles:true})); }); t.addEventListener("change",e=>{ e.stopPropagation(); p.dispatchEvent(new Event("change",{bubbles:true})); }); t.addEventListener("paste",e=>ngYapistir("etut",e));
      if(!p.dataset.pbs2){ p.dataset.pbs2=1; p.addEventListener("input",()=>{ document.querySelectorAll("[data-pbetut]").forEach(x=>{ if(x!==document.activeElement) x.value=p.value; }); }); } }
    if(g){ g.addEventListener("paste",e=>{ e.stopPropagation(); ngYapistir("etut",e); }); g.onkeydown=e=>{ if(!(e.ctrlKey||e.metaKey)) e.preventDefault(); }; g.oninput=()=>{ g.textContent="Görsel eklemek için buraya tıklayıp Ctrl+V"; }; } }
  if(inl){ inl.innerHTML=""; inl.appendChild(ov); const ic=ov.firstElementChild; if(ic){ ic.style.width="auto"; ic.style.maxHeight="none"; } } else document.body.appendChild(ov); const kap=()=>{ ov.remove(); sayimPoz(); }; ov.querySelector("[data-x]").onclick=kap; /* SOUM-261118-SAYIMPOZ */
  sayimKur(ov.querySelector("[data-sykutu]")); { const b=ov.querySelector("[data-syoku]"); if(b) b.onclick=()=>{ const k=ov.querySelector("[data-sykutu]"); if(!S.poz||!S.poz.length){ durum("Önce Pencad raporunu okuyunuz ya da kayıtlı formu açınız.","hata"); return; } syEkUygula(); sayimPoz(); pozCiz(); hesapla(); sayimKur(k); durum("Sayım bilgileri Pozlar'a yeniden uygulandı.","ok"); }; } /* SOUM-261123-SYOKU (23.11.2026, Melike Başaran) */ { const sek=t=>{ ov.querySelector("[data-t1]").style.display=t==="sayim"?"none":""; ov.querySelector("[data-t2]").style.display=t==="sayim"?"":"none"; ov.querySelectorAll("[data-tab]").forEach(b=>{ const a=b.dataset.tab===t; b.style.background=a?"#16324f":"#eef2f6"; b.style.color=a?"#fff":"#16324f"; }); }; ov.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>sek(b.dataset.tab)); sek(sekme==="sayim"?"sayim":"pb"); if(inl){ ov.querySelector("[data-t1]").style.display=""; ov.querySelector("[data-t2]").style.display=""; ov.querySelector("[data-tabbar]").style.display="none"; ov.querySelector("[data-syb]").style.display=""; } } /* SOUM-261118-SAYIM */
  { const h=ov.querySelector('[data-kf="vr_var"]'), g=ov.querySelector("[data-vrg]"), vg=v=>{ h.value=v; g.style.display=v==="Yok"?"none":""; ov.querySelectorAll("[data-vrb]").forEach(b=>{ const a=b.dataset.vrb===v; b.style.background=a?"#16324f":"#eef2f6"; b.style.color=a?"#fff":"#16324f"; }); };
    if(h&&g){ ov.querySelectorAll("[data-vrb]").forEach(b=>b.onclick=()=>vg(b.dataset.vrb)); vg(h.value==="Var"?"Var":"Yok"); } } /* SOUM-261118-SAYIMPOZ: Panjur Var/Yok; Yok ise ayrıntılar gizli */
  const al=()=>{ const o={}; ov.querySelectorAll("[data-kf]").forEach(i=>{ const v=String(i.value||"").trim(); if(v) o[i.dataset.kf]=v; }); if(o.vr_var==="Yok") KF[7][1].forEach(([,id])=>delete o[id]); return o; };
  const yaz=()=>{ S.kf=al(); kfUygula(); };
  if(klasor&&ov.querySelector("[data-k]")){ const b=ov.querySelector("[data-k]"), pi=ov.querySelector('[data-kf="pn_proje"]'), gos=()=>{ const ok=!!String(pi.value||"").trim(); b.style.display=ok?"":"none"; ov.querySelector("[data-uy]").textContent=ok?"":"Proje ismi doldurulunca \"Proje klasörü seç\" görünür."; };
    pi.addEventListener("input",gos); gos(); b.onclick=()=>{ yaz(); if(inl) sayimPoz(); else kap(); klasorSec(); };
    }
  { const pbK=async()=>{ yaz(); sayimPoz(); await formKaydet({pb:1}); }; /* SOUM-261130-MKB19-PBKAYDET (30.11.2026, Melike Başaran): Proje bilgilerinde Kaydet dosya seçme ekranı açmaz; form Pencad raporu olmadan Teklif arşivine kaydedilir, Pencad sonra yüklenir */
    const bpk=ov.querySelector("[data-pbk]"); if(bpk) bpk.onclick=pbK; if(inl){ const bs=ov.querySelector("[data-s]"); if(bs) bs.onclick=pbK; S.pbKaydet=pbK; S.pbYaz=yaz; } }
  if(inl&&!klasor){ ov.addEventListener("focusin",e=>{ const t=e.target; if(!t||!t.matches||!t.matches("[data-kf],[data-pbnot],[data-pbetut]")) return; if(S.ydSorBitti||S.ydSec||(S.poz&&S.poz.length)||(S.kaynak&&(S.kaynak.id||S.kaynak.pnSadece))) return; S.ydSorBitti=1; t.blur(); ydSecAc(); }); } /* SOUM-261202-MKB39: «Teklif hazırlanacak proje» ekranı 1 · Proje'de ilk alan doldurulmaya başlanınca bir kez sorulur */
  if(inl){ ov.addEventListener("change",()=>{ S.kf=al(); kfUygula(); }); ov.addEventListener("focusout",()=>sayimPoz()); } /* SOUM-261120-MKB2-KF: düğmeyle açılan satır içi görünümde de */ /* SOUM-261120-KFINLINE: alanlar değiştikçe Proje Notu'na yazılır */
  else ov.querySelector("[data-s]").onclick=()=>{ yaz(); if(inl) sayimPoz(); else kap(); durum("Proje bilgileri 6 · Proje Notu'na yazıldı"+(kur?"":" (Pencad raporu okununca)")+".","ok"); };
  if(odak&&inl){ const h=sekme==="sayim"?ov.querySelector("[data-t2]"):inl; h.scrollIntoView({behavior:"smooth",block:"start"}); } if(!inl||odak){ const f=sekme==="sayim"?ov.querySelector("[data-sykutu] input"):ov.querySelector("[data-kf]"); if(f) f.focus({preventScroll:!!inl}); } }
/* SOUM-NOT-GORSEL (18.11.2026, Melike Başaran talebi, Melih onayı): "Müşteriye bildirilecek notlar" ve "Etüte bildirilecek notlar" alanlarına Ctrl+V ile görsel
   yapıştırılır (metin kutusuna ya da altındaki yapıştırma kutusuna). Görseller en çok 1600 px JPEG'e küçültülür; Formu kaydet JSON'una (soum-teklif deposu),
   Etüt Tutanak PDF'ine ve (yalnız müşteri notu görselleri) "Projeyi mail at" mailine ek olarak girer. */
S.notGorsel={notlar:[],etut:[]};
function ngKucult(f){ return new Promise((ok,no)=>{ const fr=new FileReader(); fr.onerror=()=>no(new Error("görsel okunamadı")); fr.onload=()=>{ const im=new Image(); im.onerror=()=>no(new Error("görsel açılamadı"));
  im.onload=()=>{ const m=1600, r=Math.min(1,m/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r);
    const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); ok(c.toDataURL("image/jpeg",0.85)); }; im.src=fr.result; }; fr.readAsDataURL(f); }); }
function gorselBuyut(src){ const o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:10000;display:flex;align-items:center;justify-content:center;cursor:zoom-out"; o.innerHTML='<img src="'+src+'" style="max-width:95vw;max-height:95vh;background:#fff;box-shadow:0 8px 30px rgba(0,0,0,.4)">'; const k=e=>{ if(e.key==="Escape") kapat(); }, kapat=()=>{ o.remove(); document.removeEventListener("keydown",k); }; o.onclick=kapat; document.addEventListener("keydown",k); document.body.appendChild(o); } /* SOUM-261126-MKB9-ZOOM (26.11.2026, Melike Başaran): not görseli tıklanınca büyür */
function ngCiz(){ ["notlar","etut","nk"].forEach( /* SOUM-261130-MKB19: nk = Açıklamalar (Notes) geri bildirimi görselleri */k=>[$("ngL_"+k)].concat([...document.querySelectorAll('[data-ngl2="'+k+'"]')]).forEach(L=>{ if(!L) return; /* SOUM-261127-MKB13: Proje bilgilerindeki kopya liste de */ const A=(S.notGorsel&&S.notGorsel[k])||[];
  L.innerHTML=A.map((g,i)=>'<div style="display:flex;gap:8px;align-items:flex-start;margin:6px 0 0"><b style="padding-top:2px">•</b><span style="display:inline-block;position:relative;flex:none"><img src="'+g.d+'" class="ngz" data-ngz="1" title="Büyütmek için tıklayın" style="height:70px;border:1px solid #cdd6df;border-radius:4px"><button type="button" data-ngs="'+i+'" title="Sil" style="position:absolute;top:-6px;right:-6px;border:0;border-radius:50%;width:18px;height:18px;line-height:16px;background:#b00020;color:#fff;cursor:pointer;font-size:11px">✕</button></span><textarea data-ngn="'+i+'" rows="3" placeholder="Görselle ilgili not (Etüt Tutanak PDF\'inde ve proje mailinde bu maddeye yazılır)" style="flex:1;font:inherit;font-size:12px">'+esc(g.n||"")+'</textarea></div>').join(""); L.querySelectorAll("[data-ngn]").forEach(t=>t.oninput=()=>{ A[+t.dataset.ngn].n=t.value; }); /* SOUM-261118-SAYIM: görsel = madde satırı + not */
  L.querySelectorAll("[data-ngz]").forEach(im=>im.onclick=()=>gorselBuyut(im.src)); /* SOUM-261126-MKB9-ZOOM */
  L.querySelectorAll("[data-ngs]").forEach(b=>b.onclick=()=>{ A.splice(+b.dataset.ngs,1); ngCiz(); }); L.querySelectorAll("[data-ngn]").forEach(t=>t.addEventListener("change",()=>{ document.querySelectorAll('[data-ngn="'+t.dataset.ngn+'"]').forEach(x=>{ if(x!==t&&x.closest("[data-ngl2],#ngL_"+k)) x.value=t.value; }); })); })); }
async function ngYapistir(k,ev){ const cd=ev.clipboardData||{}, I=[...(cd.items||[])].filter(x=>/^image\//.test(x.type));
  if(!I.length){ const h=cd.getData?cd.getData("text/html"):"", U=[...String(h||"").matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map(m=>m[1]); const kutu=ev.currentTarget&&ev.currentTarget.id==="ng_"+k; /* SOUM-261119-NGPASTE */
    if(!U.length){ if(kutu){ ev.preventDefault(); durum("Panoda görsel bulunamadı. Görseli Ekran Alıntısı ya da sağ tık › Görüntüyü kopyala ile kopyalayınız veya \"Dosyadan görsel ekle\"yi kullanınız.","hata"); } return; }
    ev.preventDefault(); if(!S.notGorsel) S.notGorsel={notlar:[],etut:[]}; if(!S.notGorsel[k]) S.notGorsel[k]=[]; let ok=0;
    for(const u of U){ try{ const r=await fetch(u); if(!r.ok) throw new Error(r.status); const b=await r.blob(); if(!/^image\//.test(b.type)) throw new Error("görsel değil"); S.notGorsel[k].push({ad:"gorsel_"+(S.notGorsel[k].length+1)+".jpg",d:await ngKucult(b)}); ok++; }catch(e){ console.warn(e); } }
    ngCiz(); if(ok<U.length) durum((U.length-ok)+" görsel panodan alınamadı (kaynak izin vermiyor). Görseli dosya olarak kaydedip \"Dosyadan görsel ekle\" ile ekleyiniz.","hata"); else durum(ok+" görsel eklendi.","ok"); return; }
  ev.preventDefault();
  if(!S.notGorsel) S.notGorsel={notlar:[],etut:[]}; if(!S.notGorsel[k]) S.notGorsel[k]=[];
  for(const it of I){ try{ const f=it.getAsFile(); if(!f) continue; S.notGorsel[k].push({ad:"gorsel_"+(S.notGorsel[k].length+1)+".jpg",d:await ngKucult(f)}); }catch(e){ durum("Görsel eklenemedi: "+esc(e.message||e),"hata"); } }
  ngCiz(); }
["notlar","etut"].forEach(k=>{ const t=$("pn_"+k), b=$("ng_"+k); if(t) t.addEventListener("paste",e=>ngYapistir(k,e)); if(b) b.addEventListener("paste",e=>ngYapistir(k,e));
  if(b&&!b.dataset.dosya){ b.dataset.dosya=1; const f=document.createElement("input"); f.type="file"; f.accept="image/*"; f.multiple=true; f.style.display="none"; const a=document.createElement("button"); a.type="button"; a.className="btn2"; a.textContent="Dosyadan görsel ekle"; a.style.cssText="margin-top:4px;font-size:12px";
    a.onclick=()=>f.click(); f.onchange=async()=>{ if(!S.notGorsel) S.notGorsel={notlar:[],etut:[]}; if(!S.notGorsel[k]) S.notGorsel[k]=[]; for(const x of [...f.files]){ try{ S.notGorsel[k].push({ad:"gorsel_"+(S.notGorsel[k].length+1)+".jpg",d:await ngKucult(x)}); }catch(e){ durum("Görsel eklenemedi: "+esc(e.message||e),"hata"); } } f.value=""; ngCiz(); };
    b.addEventListener("drop",async e=>{ const F=[...((e.dataTransfer||{}).files||[])].filter(x=>/^image\//.test(x.type)); e.preventDefault(); if(!F.length) return; if(!S.notGorsel[k]) S.notGorsel[k]=[]; for(const x of F){ try{ S.notGorsel[k].push({ad:"gorsel_"+(S.notGorsel[k].length+1)+".jpg",d:await ngKucult(x)}); }catch(er){} } ngCiz(); }); b.addEventListener("dragover",e=>e.preventDefault());
    b.after(a,f); } }); /* SOUM-261119-NGPASTE: dosyadan / sürükle-bırak ile görsel */
const ngLi=k=>((S.notGorsel&&S.notGorsel[k])||[]).map(g=>'<li>'+esc(String(g.n||"").trim()).replace(/\n/g,"<br>")+'<img src="'+g.d+'" style="max-width:100%;max-height:120mm;margin:4px 0;display:block;border:1px solid #ccc"></li>').join(""); const ngHtml=ngLi; /* SOUM-261118-SAYIM: görseller madde satırı */
/* SOUM-PROJE-MAIL (18.11.2026, Melike Başaran talebi, Melih onayı): "Projeyi mail at" — Müşteriye bildirilecek notlar (+ görselleri) ve "PDF oluştur" ile aynı PDF
   (tarayıcıda html2pdf ile üretilir) ekli mail; alıcı blok (YD Akış seçimi): YD1 → MN, YD2 → MKB, cc OBL (adresler Personel / kisiler, edge soum-proje-mail).
   Dosyalar soum-teklif deposuna mail/YYYY/MM/… olarak yüklenir. Blok yoksa (YD projesi seçilmemiş) düğme uyarır. */
/* SOUM-261127-PDFVEKTOR (27.11.2026, Melike Başaran; ONAY-MKB-OTO): "PDF oluştur" ve "Projeyi mail at" PDF'i resim değil vektör — yerleşim aynı iframe'de kurulur, sonra DOM jsPDF ile doğrudan çizilir:
   yazılar gömülü Liberation Sans (Arial metrikli, seçilebilir metin), tüm hücre çizgileri tek kalınlık (0,2 mm), arka planlar dolgu, görseller kendi çözünürlüğünde.
   Kütüphane ve yazı tipi bu klasörde (jspdf.umd.min.js 4.2.1, pdf_font.js). Herhangi bir hata olursa eski html2pdf (resim) yolu yedek olarak çalışır. */
const PDFV={yuk:{}};
function pdfvYukle(src,chk){ if(chk()) return Promise.resolve(); if(PDFV.yuk[src]) return PDFV.yuk[src];
  return PDFV.yuk[src]=new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=new URL(src,location.href).href; s.onload=()=>chk()?ok():no(new Error(src+" yüklenemedi")); s.onerror=()=>{ delete PDFV.yuk[src]; no(new Error(src+" yüklenemedi")); }; document.head.appendChild(s); }); }
async function pdfvHazir(){ await pdfvYukle("pdf_font.js?v=261127",()=>window.ARB_PDF_FONT); await pdfvYukle("jspdf.umd.min.js?v=421",()=>window.jspdf&&window.jspdf.jsPDF); }
async function pdfvFont(d){ const F=window.ARB_PDF_FONT, st=d.createElement("style");
  st.textContent='@font-face{font-family:ArbPdf;font-weight:400;src:url(data:font/ttf;base64,'+F.r+') format("truetype")}@font-face{font-family:ArbPdf;font-weight:700;src:url(data:font/ttf;base64,'+F.b+') format("truetype")}*{font-family:ArbPdf!important;font-style:normal!important}';
  d.head.appendChild(st); if(d.fonts){ await d.fonts.load('400 10px ArbPdf'); await d.fonts.load('700 10px ArbPdf'); await d.fonts.ready; } }
async function pdfvResim(img){ const s=img.currentSrc||img.src; if(!s) return null; let u=s;
  if(!/^data:/.test(s)){ const r=await fetch(s,{mode:"cors"}); if(!r.ok) throw new Error("görsel alınamadı: "+r.status); const b=await r.blob(); u=await new Promise((ok,no)=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.onerror=no; f.readAsDataURL(b); }); }
  const m=/^data:image\/(png|jpe?g)/i.exec(u); if(m) return {u,f:/png/i.test(m[1])?"PNG":"JPEG"};
  const im=new Image(); await new Promise((ok,no)=>{ im.onload=ok; im.onerror=no; im.src=u; }); const w=Math.min(2000,im.naturalWidth||img.naturalWidth||400), h=Math.round(w*((im.naturalHeight||1)/(im.naturalWidth||1)));
  const c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(im,0,0,w,h); return {u:c.toDataURL("image/png"),f:"PNG"}; }
async function pdfvCiz(d,ad){ { const im=d.querySelector("img.sertalt"), pv=im&&im.previousElementSibling; if(im&&pv){ const g=im.getBoundingClientRect().top-pv.getBoundingClientRect().bottom; if(Math.abs(g)>0.1&&Math.abs(g)<20){ const m0=parseFloat(d.defaultView.getComputedStyle(im).marginTop)||0; im.style.setProperty("margin-top",(m0-g)+"px","important"); } } } /* SOUM-261130-MKB27-SERT: sertifika görseli son şartlar kutusuna boşluksuz; iki çizgi üst üste tek çizgi */ const {jsPDF}=window.jspdf, F=window.ARB_PDF_FONT, win=d.defaultView, PH=Math.floor(733*3*281/194)/3, K=194/733, MG=8, LW=(d.documentElement.lang==="en"?0.13:0.2); /* SOUM-261130-MKB18: İngilizce PDF çizgileri Excel çıktısı kadar ince (0,13 mm) */
  const doc=new jsPDF({unit:"mm",format:"a4",orientation:"portrait",compress:true}); doc.setProperties({title:ad||"Offre"});
  doc.addFileToVFS("ArbR.ttf",F.r); doc.addFont("ArbR.ttf","ArbPdf","normal"); doc.addFileToVFS("ArbB.ttf",F.b); doc.addFont("ArbB.ttf","ArbPdf","bold");
  const b0=d.body.getBoundingClientRect(), X=x=>MG+(x-b0.left)*K, Yp=y=>y-b0.top, TH=Math.max(d.body.scrollHeight,d.documentElement.scrollHeight), NP=Math.max(1,Math.ceil((TH-2)/PH));
  for(let i=1;i<NP;i++) doc.addPage();
  const sayfa=y=>Math.min(NP-1,Math.max(0,Math.floor(y/PH))), YY=(y,p)=>MG+(y-p*PH)*K;
  const rgb=c=>{ const m=String(c||"").match(/rgba?\(([^)]+)\)/); if(!m) return null; const a=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); if(a.length>3&&a[3]===0) return null; return a.slice(0,3); };
  const ST={}, AP={}, sp=p=>{ doc.setPage(p+1); const a=AP[p]||(AP[p]={}); for(const k in ST){ const v=String(ST[k]); if(a[k]!==v){ a[k]=v; if(k==='f') doc.setFillColor(...ST[k]); else if(k==='d') doc.setDrawColor(...ST[k]); else doc.setLineWidth(ST[k]); } } }; /* jsPDF dolgu/çizgi rengi o anki sayfaya yazılır: önce sayfa, sonra durum */
  const parca=(t,z)=>{ const L=[]; let y=t, g=0; while(y<z-0.05&&g++<200){ const p=sayfa(y+0.05), e=Math.min(z,(p+1)*PH); L.push([p,y,e]); y=e; } return L; };
  const els=[...d.body.querySelectorAll("*")], CS=new Map(), cs=e=>{ let s=CS.get(e); if(!s){ s=win.getComputedStyle(e); CS.set(e,s); } return s; }, gor=e=>{ const s=cs(e); return s.display!=="none"&&s.visibility!=="hidden"; };
  for(const e of els){ if(!gor(e)) continue; const c=rgb(cs(e).backgroundColor); if(!c) continue; const r=e.getBoundingClientRect(); if(r.width<0.5||r.height<0.5) continue;
    ST.f=c; for(const [p,a,z] of parca(Yp(r.top),Yp(r.bottom))){ sp(p); doc.rect(X(r.left),YY(a,p),r.width*K,(z-a)*K,"F"); } }
  const RC=new Map();
  for(const e of d.body.querySelectorAll("img")){ if(!gor(e)) continue; const r=e.getBoundingClientRect(); if(r.width<1||r.height<1) continue; let R=RC.get(e.src);
    if(R===undefined){ R=await pdfvResim(e); /* görsel alınamazsa hata → resim (html2pdf) yoluna geçilir, görsel eksik PDF çıkmaz */ RC.set(e.src,R); } if(!R) continue;
    const y=Yp(r.top), p=sayfa(y+r.height/2); doc.setPage(p+1); doc.addImage(R.u,R.f,X(r.left),YY(y,p),r.width*K,r.height*K,"im"+[...RC.keys()].indexOf(e.src),"FAST"); }
  ST.d=[0,0,0]; ST.w=LW;
  const cizgi=(p,x1,y1,x2,y2)=>{ sp(p); doc.line(x1,y1,x2,y2); };
  for(const e of els){ if(!gor(e)) continue; const r=e.getBoundingClientRect(); if(r.width<0.5||r.height<0.5) continue; const s=cs(e);
    if(e.matches("td,th,h1,.sart,img.sertalt")){ /* SOUM-261130-MKB26-SERT */ const P=parca(Yp(r.top),Yp(r.bottom)), x1=X(r.left), x2=X(r.right);
      P.forEach(([p,a,z],i)=>{ const ya=YY(a,p), yz=YY(z,p); cizgi(p,x1,ya,x1,yz); cizgi(p,x2,ya,x2,yz); if(i===0) cizgi(p,x1,ya,x2,ya); if(i===P.length-1) cizgi(p,x1,yz,x2,yz); }); continue; }
    for(const [k,yon] of [["Top",0],["Bottom",1],["Left",2],["Right",3]]){ const w=parseFloat(s["border"+k+"Width"])||0, c=rgb(s["border"+k+"Color"]); if(w<0.3||!c||s["border"+k+"Style"]==="none") continue;
      ST.f=c; const t=Yp(r.top), z=Yp(r.bottom);
      if(yon<2){ const y=yon?z-w:t, p=sayfa(y+w/2); sp(p); doc.rect(X(r.left),YY(y,p),r.width*K,Math.max(LW,w*K),"F"); }
      else for(const [p,a,zz] of parca(t,z)){ sp(p); doc.rect(yon===2?X(r.left):X(r.right)-w*K,YY(a,p),Math.max(LW,w*K),(zz-a)*K,"F"); } } }
  const donuk=el=>{ for(let x=el;x&&x!==d.body&&!x.matches("td,th");x=x.parentElement){ const m=/matrix\(([^)]+)\)/.exec(cs(x).transform||""); if(m){ const a=m[1].split(",").map(Number); if(Math.abs(a[1]+1)<0.01) return x; } } return null; };
  const rg=d.createRange(), tw=d.createTreeWalker(d.body,4), bitti=new Set(), dil=d.documentElement.lang||"fr"; let n;
  const yaz=(s,r,o)=>{ if(!s) return; const y=Yp(r.top), p=sayfa(y+r.height/2), base=Yp(r.top)+r.height*0.905/1.117; doc.setPage(p+1); doc.text(s,X(r.left),YY(base,p),o); };
  while((n=tw.nextNode())){ const t=n.nodeValue; if(!t||!t.trim()) continue; const el=n.parentElement; if(!el||el.closest("script,style,title")||!gor(el)) continue;
    const s=cs(el), fs=parseFloat(s.fontSize)||8, bold=(parseInt(s.fontWeight,10)||400)>=600, c=rgb(s.color)||[0,0,0], up=s.textTransform==="uppercase", ls=parseFloat(s.letterSpacing)||0, o={baseline:"alphabetic"}; if(ls) o.charSpace=ls*K;
    doc.setFont("ArbPdf",bold?"bold":"normal"); doc.setFontSize(fs*K*72/25.4); doc.setTextColor(c[0],c[1],c[2]);
    const dn=donuk(el); if(dn){ if(bitti.has(dn)) continue; bitti.add(dn); const r=dn.getBoundingClientRect(), y=Yp(r.bottom), p=sayfa(Yp(r.top)+r.height/2), tx=dn.textContent.trim(); doc.setPage(p+1); doc.text(up?tx.toLocaleUpperCase(dil):tx,X(r.left+r.width/2+fs*0.35),YY(y,p),{angle:90,baseline:"alphabetic"}); continue; }
    const re=/\S+/g; let m;
    while((m=re.exec(t))){ rg.setStart(n,m.index); rg.setEnd(n,m.index+m[0].length); const R=[...rg.getClientRects()].filter(q=>q.width>0.1); if(!R.length) continue;
      if(R.length===1){ yaz(up?m[0].toLocaleUpperCase(dil):m[0],R[0],o); continue; }
      for(let i=0;i<m[0].length;i++){ rg.setStart(n,m.index+i); rg.setEnd(n,m.index+i+1); const q=rg.getClientRects()[0]; if(q&&q.width>0.1) yaz(up?m[0][i].toLocaleUpperCase(dil):m[0][i],q,o); } } }
  return new Blob([doc.output("arraybuffer")],{type:"application/pdf"}); }
async function pdfBlob(Y){ const ifr=document.createElement("iframe"); ifr.style.cssText="position:fixed;left:-10000px;top:0;width:733px;height:1123px;border:0;visibility:hidden"; document.body.appendChild(ifr);
  try{ const h=String(Y.html).replace(/<script>window\.onload=function\(\)\{setTimeout\(function\(\)\{window\.print\(\);\},300\);\};<\/script>/,"");
    const d=ifr.contentDocument; d.open(); d.write(h); d.close(); { const tw0=d.createTreeWalker(d.body,4), L0=[], re0=/\S+(?:\s?[-\u2010\u2011\u2013]\s?\S+)+/g; let n0; while((n0=tw0.nextNode())){ const pe=n0.parentElement; if(pe&&!pe.closest("script,style,title")&&/\S\s?[-\u2010\u2011\u2013]\s?\S/.test(n0.nodeValue)) L0.push(n0); } L0.forEach(t=>{ const sv=t.nodeValue, fr=d.createDocumentFragment(); let i=0, m; re0.lastIndex=0; while((m=re0.exec(sv))){ if(m.index>i) fr.appendChild(d.createTextNode(sv.slice(i,m.index))); m[0].split("/").forEach((x,j)=>{ if(j){ fr.appendChild(d.createTextNode("/")); fr.appendChild(d.createElement("wbr")); } if(x){ const sp=d.createElement("span"); sp.style.whiteSpace="nowrap"; sp.textContent=x; fr.appendChild(sp); } }); i=m.index+m[0].length; } if(i<sv.length) fr.appendChild(d.createTextNode(sv.slice(i))); t.parentNode.replaceChild(fr,t); }); } /* SOUM-261130-MKB26-TIRE (30.11.2026, Melike Başaran; ONAY-MKB-OTO): PDF'teki TÜM yazılarda tire («WE - A7», «Saint-Denis») satır sonu sayılmaz; tireli kelime öbeği tek satırda kalır, uzun öbek yalnız «/» sonrasında alt satıra geçer */ let V=0; try{ await pdfvHazir(); await pdfvFont(d); V=1; }catch(e){ console.warn("vektör PDF hazırlığı",e); } if(V){ const s0=d.createElement("style"); s0.textContent=".alt{margin-top:0!important}img.sertalt{border:0!important;margin-top:0!important}" /* SOUM-261130-MKB26-SERT: vektör PDF'te sertifika çerçevesi tablo çizgisi kalınlığında (LW) ayrı çizilir, son şartlar kutusuna boşluksuz bitişik */; d.head.appendChild(s0); } /* SOUM-261130-PDFCIFT (30.11.2026, Melike Başaran): vektör PDF'te hücre çizgileri kendi kenarlarında çizildiği için .alt'ın -1px bindirmesi TOTAL ile toplam bloğu arasında çift çizgi yapıyordu; bindirme kaldırıldı, tek çizgi */ /* SOUM-261127-PDFVEKTOR */ { const st=d.createElement("style"); st.textContent="table{border-collapse:separate!important;border-spacing:0!important;border:0!important}td,th{border:0!important;box-shadow:inset -.5px -.5px 0 0 #000}tr>:first-child{box-shadow:inset 1px 0 0 0 #000,inset -.5px -.5px 0 0 #000}table>thead>tr:first-child>*,table:not(:has(>thead))>tbody:first-of-type>tr:first-child>*{box-shadow:inset 0 .5px 0 0 #000,inset -.5px -.5px 0 0 #000}table>thead>tr:first-child>:first-child,table:not(:has(>thead))>tbody:first-of-type>tr:first-child>:first-child{box-shadow:inset .5px .5px 0 0 #000,inset -.5px -.5px 0 0 #000}h1,.sart{border:0!important;box-shadow:inset 0 0 0 .5px #000}.sertalt{border:.5px solid #000!important;margin-top:-.5px!important}" /* SOUM-261130-MKB26-SERT: resim PDF yolunda da sertifika çerçevesi 0,5px */; /* SOUM-261123-PDFSAYFA: tablo sol/üst kenarı hücrelerden (table gölgesi html2canvas'ta çizilmiyordu) */ d.head.appendChild(st); } /* SOUM-261123-PDFCIZGI2 (23.11.2026, Melike Başaran): 1px kenar html2canvas×2 ile kalın çıkıyordu; kenarlar 0,5px iç gölge (kıl çizgi, Excel çıktısındaki kalınlık) */
    { const gen=()=>Math.max(d.documentElement.scrollWidth,d.body.scrollWidth); [".ana td,.ana th,.ana .not{font-size:6.5px!important;padding:1px 2px!important}",".ana .vue{width:90px!important}.ana .vue img{max-width:86px!important}.ana td,.ana th{word-break:break-word}",".ana{table-layout:fixed!important}"].forEach(c=>{ if(gen()>735){ const x=d.createElement("style"); x.textContent=c; d.head.appendChild(x); } }); } /* SOUM-261123-PDFSAG: tablo sayfa genişliğini (733px) aşarsa sağ kenar kesilmesin diye kademeli küçültme */
    const h2p=()=>new Promise((ok,no)=>{ const s=d.createElement("script"); s.src="https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js"; s.onload=ok; s.onerror=()=>no(new Error("PDF kütüphanesi yüklenemedi")); d.head.appendChild(s); }); if(!V) await h2p(); /* SOUM-261127-PDFVEKTOR: html2pdf yalnız yedek yolda */
    await Promise.all([...d.images].map(i=>i.complete?0:new Promise(r=>{ i.onload=i.onerror=r; }))); if(d.fonts&&d.fonts.ready) await d.fonts.ready;
    { const PH=Math.floor(733*3*281/194)/3 /* SOUM-261123-MKB5: html2pdf'in gerçek dilim yüksekliği (canvas px/3); 281*733/194 ile html2pdf__page-break'in 1062 px dolgusu her sayfada ~0,3 px kayıyor, 28. sayfada satır bölünüyordu */, y0=()=>d.body.getBoundingClientRect().top, ust=e=>e.getBoundingClientRect().top-y0(), alt=e=>e.getBoundingClientRect().bottom-y0(), kes=e=>Math.floor((ust(e)+1)/PH)!==Math.floor((alt(e)-1)/PH), br=()=>{ const x=d.createElement("div"); x.className="sb5"; x.style.cssText="display:block;margin:0;padding:0;border:0;height:0"; return x; }, dol=()=>d.querySelectorAll("div.sb5:not([data-h])").forEach(x=>{ const u=ust(x), k=Math.ceil((u-0.5)/PH)*PH; x.style.height=Math.max(0,k-u)+"px"; x.dataset.h=1; });
      let t=d.querySelector("table.ana"), g=0; if(t&&t.tHead){ const st2=d.createElement("style"); st2.textContent=".ana .eq{overflow-wrap:anywhere}.ana td,.ana th,.ana .not{padding-left:4px!important;padding-right:4px!important}" /* SOUM-261201-MKB32-BOSLUK (01.12.2026, Melike Başaran; ONAY-MKB-OTO): hücre yazısının başında ve sonunda birer boşluk payı (yatay dolgu 2 → 4 px) */; d.head.appendChild(st2); const cg=d.createElement("colgroup"), hc=[...t.tHead.rows[0].cells], E=hc.map(c=>c.classList.contains("eq")), W=hc.map(c=>c.getBoundingClientRect().width); if(E.some(Boolean)){ const mc=c=>{ const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;width:min-content;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=x.getBoundingClientRect().width+1; x.remove(); return w; }, n=E.filter(Boolean).length, sm=W.reduce((a,w,i)=>a+(E[i]?w:0),0), av=sm/n, ni=hc.findIndex(c=>c.classList.contains("not")), bos=ni<0?0:Math.max(0,W[ni]-70), M=Math.max(...hc.map((c,i)=>E[i]?Math.max(...[...t.rows].map(r=>r.cells.length===hc.length?mc(r.cells[i]):0)):0)), ew=Math.max(av,Math.min(M,av+bos/n)); W.forEach((w,i)=>{ if(E[i]) W[i]=ew; }); if(ni>=0) W[ni]-=(ew-av)*n; } { const P=hc.map(c=>c.classList.contains("pr")); if(P.filter(Boolean).length>1){ const pm=Math.max(...W.filter((w,i)=>P[i])), ek=W.reduce((a,w,i)=>a+(P[i]?pm-w:0),0); W.forEach((w,i)=>{ if(P[i]) W[i]=pm; }); const ni=hc.findIndex(c=>c.classList.contains("not")); if(ni>=0) W[ni]=Math.max(48,W[ni]-ek); } } /* SOUM-261201-MKB29-ESIT2: Unit Price = Total Price genişliği */ { const hm=c=>{ const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;width:min-content;white-space:normal;word-break:normal;overflow-wrap:normal;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+2; x.remove(); return w; }, HB=hc.map(hm), ix=hc.findIndex(c=>c.classList.contains("not")), iv=hc.findIndex(c=>c.classList.contains("vue")), me=Math.max(0,...hc.map((c,i)=>E[i]?HB[i]:0)), Pp=hc.map(c=>c.classList.contains("pr")), mp=Math.max(0,...hc.map((c,i)=>Pp[i]?HB[i]:0)) /* SOUM-261201-MKB29-ESIT2 */; let ek=0; W.forEach((w,i)=>{ const h=E[i]?me:(Pp[i]?mp:HB[i]); if(h>w+0.5){ ek+=h-w; W[i]=h; } }); if(ek>0){ for(const i of [ix,iv].filter(i=>i>=0).sort((x,y)=>W[y]-W[x])){ const al=Math.min(ek,Math.max(0,W[i]-(i===ix?70:60))); W[i]-=al; ek-=al; if(ek<=0) break; } } } /* SOUM-261130-MKB27-BASLIK (Melike Başaran): başlık sütuna sığmazsa yazı küçültülmez, sütun genişletilir (eşit sütunlar birlikte); pay Notes / Outside View sütunundan alınır */ { const Kk=hc.map(c=>c.dataset.k), nw=i=>Math.max(0,...[...t.tBodies[0].rows].map(r=>{ const c=r.cells.length===hc.length?r.cells[i]:null; if(!c||!c.textContent.trim()) return 0; const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;width:max-content;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+3; x.remove(); return w; })), iN=Kk.indexOf("not"), iQ=Kk.indexOf("Q"), iR=Kk.indexOf("R"), iF=Kk.indexOf("ref"); for(const k of ["bina","b3"]){ const i=Kk.indexOf(k); if(i<0) continue; const h0=nw(i), h=Math.min(h0,220); if(h>W[i]) W[i]=h; if(h0<=220) [...t.rows].forEach(r=>{ if(r.cells.length===hc.length) r.cells[i].style.whiteSpace="nowrap"; }); } /* SOUM-261201-MKB31-BINA (01.12.2026, Melike Başaran; ONAY-MKB-OTO): Building/Typ. sütun sınırı 120 → 220 px, içerik tek satırda (nowrap) */ if(iN>=0&&iQ>=0){ /* SOUM-261201-MKB33-NOTES: Notes eski (doğal) genişliğinde */ const av=Math.max(300,Math.min(d.body.clientWidth||733,733)); let bs=av-W.reduce((a,b)=>a+b,0); if(bs>0&&iF>=0){ const h=Math.min(nw(iF),140); if(h>W[iF]){ const a=Math.min(bs,h-W[iF]); W[iF]+=a; bs-=a; } } if(bs>0) W[iN]+=bs; /* SOUM-261201-MKB33-NOTES: artan pay Notes'a */ } } /* SOUM-261201-MKB30-GENIS (01.12.2026, Melike Başaran; ONAY-MKB-OTO): PDF'te Building ve Typ. sütunları içerik tek satıra sığacak kadar geniş (en çok 120 px); Notes sütunu Unit Price ile eşit genişlikte; artan pay önce Ref. sütununa (tek satır, en çok 140 px), kalanı Unit Price / Total Price / Notes'a eşit dağıtılır */ { const av=Math.max(300,Math.min(d.body.clientWidth||733,733)); let tp=W.reduce((a,b)=>a+b,0); const Kz=hc.map(c=>c.dataset.k), PZ=["bina","b3"].map(k=>Kz.indexOf(k)).filter(i=>i>=0&&[...t.rows].some(r=>r.cells.length===hc.length&&r.cells[i].style.whiteSpace==="nowrap")); if(tp>av+0.5){ const ix=hc.findIndex(c=>c.classList.contains("not")), iv=hc.findIndex(c=>c.classList.contains("vue")); for(const i of [iv,ix].filter(i=>i>=0)){ const al=Math.min(tp-av,Math.max(0,W[i]-(i===ix?48:44))); W[i]-=al; tp-=al; if(tp<=av+0.5) break; } if(tp>av+0.5){ const sp=PZ.reduce((a,i)=>a+W[i],0); if(av-sp>100){ const f=(av-sp)/(tp-sp); W.forEach((w,i)=>{ if(!PZ.includes(i)) W[i]=w*f; }); } else { const f=av/tp; W.forEach((w,i)=>{ W[i]=w*f; }); PZ.forEach(i=>[...t.rows].forEach(r=>{ if(r.cells.length===hc.length) r.cells[i].style.whiteSpace="normal"; })); } } } { const iQ=Kz.indexOf("Q"), iR=Kz.indexOf("R"), iN=Kz.indexOf("not"); if(iQ>=0&&iR>=0){ const e=(W[iQ]+W[iR])/2; W[iQ]=W[iR]=e; if(iN>=0){ /* SOUM-261201-MKB34-EXCEL (01.12.2026, Melike Başaran; ONAY-MKB-OTO): Unit Price / Total Price / Notes Excel çıktısındaki oranda — toplam genişliğin %27 / %27 / %46; fiyatlar tek satıra sığmazsa fiyat sütunları genişler, Notes en az 48 px */ const S=W[iQ]+W[iR]+W[iN], mw=i=>Math.max(0,...[...t.rows].map(r=>{ const c=r.cells.length===hc.length?r.cells[i]:null; if(!c||!c.textContent.trim()) return 0; const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;width:max-content;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+3; x.remove(); return w; })), q=Math.min(Math.max(mw(iQ),mw(iR),S*0.27),(S-48)/2); W[iQ]=W[iR]=q; W[iN]=S-2*q; } } /* SOUM-261201-MKB33-NOTES (01.12.2026, Melike Başaran; ONAY-MKB-OTO): yalnız Unit Price = Total Price; Notes eski hâline döndü */ } } /* SOUM-261201-MKB32-ESIT (01.12.2026, Melike Başaran; ONAY-MKB-OTO): sığdırmada tek satır Building/Typ. sütunları daraltılmaz (yazı yan hücreye taşmaz; yer yoksa satır kaydırılır); Outside View, sonra Notes daraltılır; sonunda Unit Price = Total Price = Notes genişliği */ /* SOUM-261201-MKB28-SIGDIR (01.12.2026, Melike Başaran; ONAY-MKB-OTO): poz tablosu sayfa genişliğini aşarsa önce Notes / Outside View daraltılır, yetmezse tüm sütunlar orantılı küçültülür; Notes sütunu kesilmez */ { const s7=d.createElement("style"); s7.textContent=".ana .vue{width:auto!important}.ana .vue img{max-width:100%!important;width:auto!important;height:auto!important}"; d.head.appendChild(s7); const Kk=hc.map(c=>c.dataset.k), TK=["no","L","H","F","S","P","rc","ug","rw","uw","sg","tl"], TI=TK.map(k=>Kk.indexOf(k)).filter(i=>i>=0), BR=[...t.tBodies[0].rows].filter(r=>r.cells.length===hc.length), nwr=i=>Math.max(0,...BR.map(r=>{ const c=r.cells[i]; if(!c||!c.textContent.trim()) return 0; const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;width:max-content;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+2; x.remove(); return w; })); let ek=0; TI.forEach(i=>{ const h=nwr(i); BR.forEach(r=>{ r.cells[i].style.whiteSpace="nowrap"; }); if(h>W[i]){ ek+=h-W[i]; W[i]=h; } }); if(ek>0){ const iN=Kk.indexOf("not"), iV=hc.findIndex(c=>c.classList.contains("vue")); for(const [i,mn] of [[iN,60],[iV,44]]){ if(i<0) continue; const a=Math.min(ek,Math.max(0,W[i]-mn)); W[i]-=a; ek-=a; if(ek<=0) break; } if(ek>0){ const O=W.map((w,i)=>i).filter(i=>!TI.includes(i)), so=O.reduce((a,i)=>a+W[i],0); if(so>0){ const mcw=i=>Math.max(0,...[...t.rows].map(r=>{ const c=r.cells.length===hc.length?r.cells[i]:null; if(!c||!c.textContent.trim()) return 0; const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;width:min-content;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+2; x.remove(); return w; })), MN=O.map(i=>[i,hc[i].classList.contains("vue")?44:Math.min(W[i],mcw(i))]), sl=MN.reduce((a,[i,m])=>a+Math.max(0,W[i]-m),0); if(sl>0){ const f=Math.min(1,ek/sl); MN.forEach(([i,m])=>{ W[i]-=Math.max(0,W[i]-m)*f; }); } O.forEach(i=>{ if(BR.some(r=>r.cells[i].style.whiteSpace==="nowrap")&&nwr(i)>W[i]+0.5) BR.forEach(r=>{ r.cells[i].style.whiteSpace="normal"; }); }); /* SOUM-261202-MKB45 (Melike Başaran, WHARTON ROAD Floor): tek satır (nowrap) tutulan Floor/Building sütunu daraltıldıysa yazı hücre içinde alt satıra geçer, hücre dışına taşmaz */ } /* SOUM-261202-MKB44 (Melike Başaran, WHARTON ROAD): pay alınan sütunlar (Floor/Facade/Ref./Notes…) içeriklerinin en dar genişliğinin altına inmez; yazı hücre dışına taşmaz */ } } } /* SOUM-261202-MKB41-SIGMA (02.12.2026, Melike Başaran; ONAY-MKB-OTO; Villejuif MLE PDF): No, L/W, H, adet, alan, çevre, RC, Ug, Rw, Uw, Sfg, Tlg değerleri tek satırda ve hücre içinde (sütun en az içerik genişliğinde; pay önce Notes (en az 60 px), sonra görsel sütunundan, yetmezse diğer sütunlardan orantılı); görseller sütun genişliğine küçülür, hücreden taşmaz */ { const hb=c=>{ const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;width:min-content;white-space:normal;word-break:normal;overflow-wrap:normal;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+8; x.remove(); return w; }, bw=i=>Math.max(0,...[...t.tBodies[0].rows].map(r=>{ const c=r.cells.length===hc.length?r.cells[i]:null; if(!c||!c.textContent.trim()) return 0; const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;width:"+(c.style.whiteSpace==="nowrap"?"max-content;white-space:nowrap":"min-content")+";font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+2; x.remove(); return w; })), iN=hc.findIndex(c=>c.classList.contains("not")), iV=hc.findIndex(c=>c.classList.contains("vue")), MB=hc.map((c,i)=>i===iN||i===iV?0:hb(c)), G=W.map(()=>0); let ek=0; MB.forEach((m,i)=>{ if(m>W[i]+0.5){ G[i]=m-W[i]; ek+=G[i]; W[i]=m; } }); if(ek>0){ for(const [i,mn] of [[iN,60],[iV,44]]){ if(i<0||ek<=0) continue; const a=Math.min(ek,Math.max(0,W[i]-mn)); W[i]-=a; ek-=a; } if(ek>0){ const FL=W.map((w,i)=>G[i]>0||i===iN||i===iV?w:Math.max(MB[i],bw(i))), O=W.map((w,i)=>i).filter(i=>W[i]-FL[i]>0.5), sl=O.reduce((a,i)=>a+W[i]-FL[i],0); if(sl>0){ const f=Math.min(1,ek/sl); O.forEach(i=>{ const a=(W[i]-FL[i])*f; W[i]-=a; ek-=a; }); } } if(ek>0.5){ const sg=G.reduce((a,b)=>a+b,0); if(sg>0) G.forEach((g,i)=>{ W[i]-=g*Math.min(1,ek/sg); }); } } } /* SOUM-261202-MKB47 (02.12.2026, Melike Başaran; ONAY-MKB-OTO): PDF'te her sütun başlığı (Perimeter (m), Average Uw (W/m²K), Rw (dB), Panel configuration, Resistance class…) tüm daraltmalardan sonra yazı + hücre dolgusu + her iki yanda 4 px pay genişliğinin altına inmez; pay önce Notes (en az 60 px) ve Outside View (en az 44 px), sonra içeriği daha dar olan sütunlardan alınır, sayfa genişliği aşılmaz */ { const W0=W.slice(); try{ /* SOUM-261202-MKB48-SABLON (02.12.2026, Melike Başaran; ONAY-MKB-OTO): PDF poz tablosu dil başına sabit sütun şablonuyla çizilir (MKB'nin EN/FR örnek tabloları: Excel sütun genişlikleri); boş/gizli sütunların payı orantılı dağılır; hiçbir yazı hücre dışına çıkmaz: sütun yazı + her iki yanda 4 px payın altına inmez (pay önce Notes, sonra Outside View/Vue Interne, sonra boşluğu olan sütunlardan alınır), yine sığmazsa başlık dikey yazılır, en son orantılı küçültülür ve yazı alt satıra geçer */ const TPL=EN()?{no:5.1,bina:11,ref:16,fac:7.9,b3:11,img:37,L:13,H:13,F:7.44,S:8.22,P:13.1,pan:15.8,rc:13,cam:30,camU:13,ug:9.1,rw:13,uw:11,sg:7.2,tl:7.44,Q:22.4,R:30.4,not:45.9}:{no:5.1,fac:7.9,b3:11,img:37,L:13,H:13,F:7.44,S:9.44,P:13,pan:20,rc:12,cam:30,camU:13,ug:9.1,rw:13,uw:11,sg:7.2,tl:7.44,Q:22.4,R:30.4,not:48.2}, Kk=hc.map(c=>c.dataset.k), av=Math.max(300,Math.min(d.body.clientWidth||733,733)), T=Kk.map(k=>TPL[k]||10), tT=T.reduce((a,b)=>a+b,0), BR=[...t.tBodies[0].rows].filter(r=>r.cells.length===hc.length), iN=Kk.indexOf("not"), iV=hc.findIndex(c=>c.classList.contains("vue")), NW=["no","L","H","F","S","P","rc","ug","rw","uw","sg","tl","Q","R"], olc=(c,mod)=>{ const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;"+mod+";word-break:normal;overflow-wrap:normal;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";line-height:"+cs.lineHeight+";padding:"+cs.padding; x.innerHTML=c.innerHTML; x.querySelectorAll("img").forEach(m=>m.remove()); d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width); x.remove(); return w; }, hMin=i=>olc(hc[i],"width:min-content;white-space:normal")+8, dikM=i=>{ const fs=parseFloat(getComputedStyle(hc[i]).fontSize)||7; return Math.ceil(fs*1.25)+16; }, bMin=i=>Math.max(0,...BR.map(r=>{ const c=r.cells[i]; if(!c||!c.textContent.trim()) return 0; return olc(c,NW.includes(Kk[i])?"width:max-content;white-space:nowrap":"width:min-content;white-space:normal")+8; })), BM=Kk.map((k,i)=>i===iV?44:bMin(i)), HM=Kk.map((k,i)=>hMin(i)), M=Kk.map((k,i)=>Math.max(BM[i],HM[i],i===iN?60:0,i===iV?44:0)); W.forEach((w,i)=>{ W[i]=T[i]*av/tT; }); const dag=()=>{ W.forEach((w,i)=>{ if(M[i]>W[i]) W[i]=M[i]; }); let ek=W.reduce((a,b)=>a+b,0)-av; if(ek<=0){ if(iN>=0) W[iN]-=ek; return 0; } for(const i of [iN,iV]){ if(i<0||ek<=0) continue; const a=Math.min(ek,Math.max(0,W[i]-M[i])); W[i]-=a; ek-=a; } if(ek>0){ const O=W.map((w,i)=>i).filter(i=>W[i]-M[i]>0.5), sl=O.reduce((a,i)=>a+W[i]-M[i],0); if(sl>0){ const f=Math.min(1,ek/sl); O.forEach(i=>{ const a=(W[i]-M[i])*f; W[i]-=a; ek-=a; }); } } return ek; }; let kal=dag(); if(kal>0.5){ const O=W.map((w,i)=>i).filter(i=>W[i]-HM[i]>0.5&&i!==iN), sl=O.reduce((a,i)=>a+W[i]-HM[i],0); if(sl>0){ const f=Math.min(1,kal/sl); O.forEach(i=>{ const a=(W[i]-HM[i])*f; W[i]-=a; kal-=a; if(W[i]<BM[i]-0.5) BR.forEach(r=>{ r.cells[i].style.whiteSpace="normal"; r.cells[i].style.overflowWrap="anywhere"; }); }); } } /* SOUM-261202-MKB49-DIKEY (02.12.2026, Melike Başaran; ONAY-MKB-OTO): başlıklar hiçbir zaman dikey çevrilmez; sütun başlık genişliğinde kalır, yer diğer sütunların gövde payından alınır (gövde yazısı hücre içinde alt satıra geçer) */ if(false&&kal>0.5){ const AD=Kk.map((k,i)=>[i,Math.max(BM[i],dikM(i))]).filter(([i,hv])=>i!==iN&&i!==iV&&Kk[i]!=="no"&&M[i]===HM[i]&&HM[i]>hv+0.5).sort((x,y)=>(HM[y[0]]-y[1])-(HM[x[0]]-x[1])); let ka=kal; for(const [i,hv] of AD){ if(ka<=0.5) break; ka-=HM[i]-hv; const c=hc[i], fs=parseFloat(getComputedStyle(c).fontSize)||7, tx=c.innerHTML.replace(/<br\s*\/?>/gi," ").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim(), lh=Math.ceil(fs*1.25); c.textContent=tx; const Ln=olc(c,"width:max-content;white-space:nowrap")+2; c.innerHTML='<div style="position:relative;width:'+lh+'px;height:'+Ln+'px;margin:0 auto"><span style="position:absolute;left:50%;top:50%;width:'+Ln+'px;white-space:nowrap;text-align:center;line-height:'+lh+'px;transform:translate(-50%,-50%) rotate(-90deg)">'+tx.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</span></div>'; c.style.verticalAlign="middle"; M[i]=hv; } kal=dag(); } if(kal>0.5){ const tp=W.reduce((a,b)=>a+b,0), f=av/tp; W.forEach((w,i)=>{ W[i]=w*f; if(W[i]<M[i]-0.5) BR.forEach(r=>{ r.cells[i].style.whiteSpace="normal"; r.cells[i].style.overflowWrap="anywhere"; }); }); } BR.forEach(r=>Kk.forEach((k,i)=>{ const c=r.cells[i]; if(NW.includes(k)){ if(W[i]>=BM[i]-0.5) c.style.whiteSpace="nowrap"; } else if(c.style.whiteSpace==="nowrap"&&c.textContent.trim()&&olc(c,"width:max-content;white-space:nowrap")+8>W[i]+0.5) c.style.whiteSpace="normal"; })); }catch(e){ console.warn("MKB48",e); W0.forEach((w,i)=>{ W[i]=w; }); } } { const Kk=hc.map(c=>c.dataset.k), iN=Kk.indexOf("not"), iR=Kk.indexOf("R"), iQ=Kk.indexOf("Q"), iV=hc.findIndex(c=>c.classList.contains("vue")), hd=()=>Math.max(1.5*W[iR],iQ>=0?2*W[iQ]:0) /* SOUM-261202-MKB50-NOTES (02.12.2026, Melike Başaran; ONAY-MKB-OTO): Notes en az 2 × Unit Price (ve en az 1,5 × Total Price) */; if(iN>=0&&iR>=0&&W[iN]<hd()-0.5){ let ek=hd()-W[iN]; const ad=[iV,...W.map((w,i)=>i).filter(i=>i!==iN&&i!==iR&&i!==iQ&&i!==iV).sort((x,y)=>W[y]-W[x])].filter(i=>i>=0); const HB=i=>{ const c=hc[i], cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;width:min-content;white-space:normal;word-break:normal;overflow-wrap:normal;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+8; x.remove(); return Math.max(w,i===iV?44:0); }; for(const i of ad){ if(ek<=0.5) break; const a=Math.min(ek,Math.max(0,W[i]-HB(i)-Math.max(0,(W[i]-HB(i))*0.5))); W[i]-=a; W[iN]+=a; ek-=a; } if(W[iN]<hd()-0.5){ if(iQ>=0){ const s=W[iN]+W[iR]+W[iQ], r=Math.max(HB(iR),HB(iQ),s/4); W[iR]=r; W[iQ]=r; W[iN]=s-2*r; } else { const s=W[iN]+W[iR], r=Math.max(HB(iR),s/2.5); W[iR]=r; W[iN]=s-r; } } } } /* SOUM-261202-MKB50-NOTES */ { /* SOUM-261207-AN-PRIX (07.12.2026, Ayşe Nurçin; Melih onayı): PDF'te Prix Total / Total Price (ve eşit Prix Unitaire / Unit Price) tutarı tek satırda kalır: sütun tutar + 8 px payın altına inmez; pay önce Notes'tan (Notes ≥ 2 × Unit Price korunur), sonra Vue Interne / Outside View'dan (en az 44 px), sonra Notes'tan (en az 60 px) */ const Kk=hc.map(c=>c.dataset.k), iQ=Kk.indexOf("Q"), iR=Kk.indexOf("R"), iN=Kk.indexOf("not"), iV=hc.findIndex(c=>c.classList.contains("vue")), BR=[...t.tBodies[0].rows].filter(r=>r.cells.length===hc.length), nw=i=>i<0?0:Math.max(0,...BR.map(r=>{ const c=r.cells[i]; if(!c||!c.textContent.trim()) return 0; const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;width:max-content;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; x.innerHTML=c.innerHTML; d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width)+8; x.remove(); return w; })); if(iR>=0){ const need=Math.max(nw(iR),nw(iQ)), cur=iQ>=0?Math.min(W[iQ],W[iR]):W[iR]; if(need>cur+0.5){ const hd=iQ>=0?Math.max(need,W[iQ],W[iR]):need; let ek=(hd-W[iR])+(iQ>=0?hd-W[iQ]:0); W[iR]=hd; if(iQ>=0) W[iQ]=hd; const al=(i,mn)=>{ if(i<0||ek<=0) return; const a=Math.min(ek,Math.max(0,W[i]-mn)); W[i]-=a; ek-=a; }; al(iN,Math.max(60,iQ>=0?2*W[iQ]:1.5*W[iR])); al(iV,44); al(iN,60); if(ek>0.5){ const k=iQ>=0?2:1; W[iR]-=ek/k; if(iQ>=0) W[iQ]-=ek/k; } } BR.forEach(r=>[iQ,iR].forEach(i=>{ if(i>=0&&W[i]>=need-0.5) r.cells[i].style.whiteSpace="nowrap"; })); } } /* SOUM-261207-AN-PRIX */ { /* SOUM-261209-MKB54-NOTES (09.12.2026, Melike Başaran, #485 Cap Satory): tüm daraltmalardan sonra Notes en az 2 × Unit Price ve 1,5 × Total Price, ayrıca toplam bloğundaki opsiyon etiketlerinin en uzun kelimesi sığar; pay Notes/fiyat/görsel dışındaki sütunların başlık ve içerik payından orantılı alınır (sütunlar başlık/içerik genişliğinin altına inmez) */ try{ const Kk=hc.map(c=>c.dataset.k), iQ=Kk.indexOf("Q"), iR=Kk.indexOf("R"), iN=Kk.indexOf("not"), iV=hc.findIndex(c=>c.classList.contains("vue")), BR=[...t.tBodies[0].rows].filter(r=>r.cells.length===hc.length), NW=["no","L","H","F","S","P","rc","ug","rw","uw","sg","tl"], ol=(c,mod,tx)=>{ const cs=getComputedStyle(c), x=d.createElement("div"); x.style.cssText="position:absolute;visibility:hidden;"+mod+";word-break:normal;overflow-wrap:normal;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight+";letter-spacing:"+cs.letterSpacing+";padding:"+cs.padding; if(tx!=null) x.textContent=tx; else { x.innerHTML=c.innerHTML; x.querySelectorAll("img").forEach(m=>m.remove()); } d.body.appendChild(x); const w=Math.ceil(x.getBoundingClientRect().width); x.remove(); return w; };
        if(iN>=0&&iR>=0){ const lb=[...d.querySelectorAll(".alt .blok td.lb")], kel=Math.max(0,...lb.map(c=>Math.max(0,...c.textContent.split(/\s+/).filter(Boolean).map(w=>ol(c,"white-space:nowrap;width:max-content;padding:0",w)+12)))), hd=Math.max(iQ>=0?2*W[iQ]:0,1.5*W[iR],kel);
          if(W[iN]<hd-0.5){ const ek=hd-W[iN], MN=W.map((w,i)=>{ if(i===iN||i===iQ||i===iR||i===iV) return w; const h=ol(hc[i],"width:min-content;white-space:normal")+8, b=Math.max(0,...BR.map(r=>{ const c=r.cells[i]; if(!c||!c.textContent.trim()) return 0; return ol(c,NW.includes(Kk[i])?"width:max-content;white-space:nowrap":"width:min-content;white-space:normal")+8; })); return Math.min(w,Math.max(h,b)); }), sl=W.reduce((a,w,i)=>a+(w-MN[i]),0); if(sl>0.5){ const f=Math.min(1,ek/sl); W.forEach((w,i)=>{ const a=(w-MN[i])*f; if(a>0){ W[i]-=a; W[iN]+=a; } }); } } } }catch(e){ console.warn("MKB54-NOTES",e); } } /* SOUM-261209-MKB54-NOTES */ /* SOUM-261202-MKB49-NOTES (02.12.2026, Melike Başaran; ONAY-MKB-OTO): PDF'te Notes sütunu Total Price sütununun en az 1,5 katı; pay önce Outside View, sonra diğer sütunların boşluğundan, yetmezse Total Price'tan alınır */ try{ if(!t.classList.contains("en")){ const FRW={no:10.3,img:75,L:26.4,H:26.6,F:15,S:19.2,P:26.2,pan:40.8,rc:24.2,ug:18.6,rw:18.4,uw:22.6,sg:14.4,tl:15.3,Q:45.5,R:61.5,not:93.5}, Kf=hc.map(c=>c.dataset.k); if(Kf.includes("img")&&Kf.includes("not")&&Kf.every(k=>FRW[k]!=null||k==="fac"||k==="b3")){ const top=W.reduce((a,b)=>a+b,0), sabit=Kf.reduce((a,k,i)=>a+(FRW[k]==null?W[i]:0),0), oran=Kf.reduce((a,k)=>a+(FRW[k]||0),0), f=(top-sabit)/oran; Kf.forEach((k,i)=>{ if(FRW[k]!=null) W[i]=FRW[k]*f; }); { const NWK=["no","L","H","F","S","P","ug","rw","uw","sg","tl","Q","R"], iN=Kf.indexOf("not"), olc=c=>{ const cs=getComputedStyle(c), x=d.createElement("span"); x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight; x.textContent=c.textContent.trim(); d.body.appendChild(x); const w=x.getBoundingClientRect().width+(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0)+2; x.remove(); return w; }; Kf.forEach((k,i)=>{ if(!NWK.includes(k)) return; const m=Math.max(0,...[...t.tBodies[0].rows].map(r=>r.cells.length===hc.length&&r.cells[i].textContent.trim()?olc(r.cells[i]):0)); if(m>W[i]+0.3&&iN>=0&&W[iN]-(m-W[i])>=70){ W[iN]-=m-W[i]; W[i]=m; } }); } /* SOUM-261211-MKB56-NOWRAP (Melike Başaran, form 610): sayısal sütunlarda (No, Sfg …) değer alt satıra kaymaz; pay Notes'tan */ const s7=d.createElement("style"); s7.textContent=".ana .vue{vertical-align:bottom}.ana .vue img{max-width:100%!important;max-height:96px!important;margin:2px 0 3px!important}.ana .vue b{display:block;text-align:left}.blok td.lb{background:#D9EACA}"; d.head.appendChild(s7); } } }catch(e){ console.warn("MKB54-FRW",e); } /* SOUM-261210-MKB54-FRW (10.12.2026, Melike Başaran; Denfert-MR 526 düzeltilmiş PDF'i): Fransızca indirilen PDF'te poz tablosu sütun genişlikleri sabit oranda (No 10,3 · Vue Interne 75 · L 26,4 · H 26,6 · Unité 15 · Surface 19,2 · Pourtour 26,2 · Configuration 40,8 · Classe 24,2 · Ug 18,6 · RW 18,4 · Uw 22,6 · Sfg 14,4 · Tlg 15,3 · Prix Unitaire 45,5 · Prix Total 61,5 · Notes 93,5); görsel hücreyi doldurur, poz adı altında solda; toplam bloğu etiketleri Prix Total renginde */ { const al=d.querySelector(".alt"), bl=al&&al.querySelector(".blok"), gl=al&&al.querySelector(".glos"), Kk=hc.map(c=>c.dataset.k), iQ=Kk.indexOf("Q"), iR=Kk.indexOf("R"), iN=Kk.indexOf("not");
        if(bl&&iQ>0&&iR===iQ+1&&iN===iR+1){ const ol=(c,tx)=>{ const cs=getComputedStyle(c), x=d.createElement("span"); x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;font-family:"+cs.fontFamily+";font-size:"+cs.fontSize+";font-weight:"+cs.fontWeight; x.textContent=tx; d.body.appendChild(x); const w=x.getBoundingClientRect().width; x.remove(); return w; },
            sum=(a,b)=>W.slice(a,b).reduce((x,y)=>x+y,0), need=Math.max(0,...[...bl.querySelectorAll("td.pr")].map(c=>ol(c,c.textContent)+10)), tvNeed=Math.max(0,...[...bl.querySelectorAll("td.tv")].map(c=>Math.max(0,...c.textContent.split(/\s+/).map(w=>ol(c,w)+8))));
          if(W[iQ]+W[iR]<need&&W[iN]-(need-W[iQ]-W[iR])>=Math.max(90,2*(Math.max(W[iQ],W[iR])+(need-W[iQ]-W[iR])/2)) /* SOUM-261202-MKB50-NOTES (önceki MKB49: 1,5 × Total) */){ /* SOUM-261201-MKB33-NOTES: Notes'tan pay aktarımı yeniden açık */ const ih=need-W[iQ]-W[iR]; W[iQ]+=ih/2; W[iR]+=ih/2; W[iN]-=ih; /* SOUM-261201-MKB29-ESIT2: Unit/Total eşit kalır */ }
          let tA=-1,tB=-1,pA=-1,pB=-1; if(W[iR]>=need&&W[iQ]>=tvNeed){ tA=iQ; tB=iQ+1; pA=iR; pB=iR+1; } else if(W[iQ]+W[iR]>=need){ pA=iQ; pB=iR+1; tB=iQ; tA=iQ-1; while(tA>0&&sum(tA,tB)<tvNeed) tA--; }
          if(pA>=0&&sum(tA,tB)>=tvNeed){ const x0=sum(0,tA), s6=d.createElement("style"); s6.textContent=".alt{gap:0!important}.blok td{width:auto!important}.blok{table-layout:fixed!important}"; d.head.appendChild(s6);
            if(gl){ gl.style.flex="none"; gl.style.width=x0+"px"; } else bl.style.marginLeft=x0+"px"; bl.style.width=(sum(tA,tB)+sum(pA,pB)+W[iN])+"px"; const c2=d.createElement("colgroup"); [sum(tA,tB),sum(pA,pB),W[iN]].forEach(w=>{ const k=d.createElement("col"); k.style.width=w+"px"; c2.appendChild(k); }); bl.insertBefore(c2,bl.firstChild); } } } /* SOUM-261127-PDFVEKTOR (MKB): toplam bloğu poz tablosunun sütun çizgileriyle aynı ızgarada — TOTAL Unit Price, tutarlar Total Price, etiketler Notes sütununda; Total Price dar kalırsa Notes'tan pay alınır */
      hc.forEach((c,i)=>{ const k=d.createElement("col"); k.style.width=W[i]+"px"; k.span=c.colSpan||1; cg.appendChild(k); }); t.insertBefore(cg,t.firstChild); t.style.tableLayout="fixed"; try{ const u=d.querySelector("table.ust"), ks=hc.map(c=>c.dataset.k), iP=ks.indexOf("P"), iQ2=ks.indexOf("Q"), iR2=ks.indexOf("R"); if(u&&iP>=0&&iQ2>iP+1&&iR2===iQ2+1&&iR2<W.length-1){ const sm=(a,b)=>W.slice(a,b).reduce((x,y)=>x+y,0), c3=d.createElement("colgroup"); [sm(0,iP+1),sm(iP+1,iQ2),W[iQ2],W[iR2],sm(iR2+1,W.length)].forEach(w=>{ const k=d.createElement("col"); k.style.width=w+"px"; c3.appendChild(k); }); [...u.rows[0].cells].forEach(c=>{ c.style.width=""; }); u.insertBefore(c3,u.firstChild); u.style.tableLayout="fixed"; u.style.width=sm(0,W.length)+"px"; } }catch(e){ console.warn("ust başlık hizası",e); } /* SOUM-261208-OKA-PDFBASLIK (08.12.2026, Okan Altun; Melih onayı): indirilen PDF'te CLIENT · PROJET · REF · PAR · DATE başlık hücreleri poz tablosunun sütun çizgileriyle hizalı — CLIENT No…Pourtour, PROJET sonraki sütunlar…Tlg, REF = Prix Unitaire, PAR = Prix Total, DATE = Notes (Excel düzeni gibi) */ try{ d.querySelectorAll(".ana td.vue b > span").forEach(sp=>{ const R=[...sp.querySelectorAll(".rp")]; if(!R.length) return; const td=sp.closest("td"), cs=getComputedStyle(td), av=td.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0); let fs=parseFloat(getComputedStyle(R[0]).fontSize)||8.5; while(sp.getBoundingClientRect().width>av+0.5&&fs>4){ fs=Math.max(4,fs-0.25); R.forEach(x=>{ x.style.fontSize=fs+"px"; }); } if(sp.getBoundingClientRect().width>av+0.5){ sp.style.whiteSpace="normal"; R.forEach(x=>{ x.style.whiteSpace="normal"; }); } }); }catch(e){ console.warn("AN-POZAD",e); } /* SOUM-261208-MKB53-POZAD (08.12.2026, Melike Başaran): parantez içi en az 4 px; yine sığmazsa hücre içinde alt satıra geçer (taşmaz) */ /* SOUM-261207-AN-POZAD (07.12.2026, Ayşe Nurçin; Melih onayı): PDF'te poz adı hücreye sığmazsa yalnız parantez içindeki kısmın puntosu küçültülür (en az 5,5 px); parantez dışı yazı aynı kalır */ { const u=d.querySelector("table.ust"), K=hc.map(c=>c.dataset.k), sn=["H","ug","sg","R"].map(k=>K.indexOf(k)); if(u&&sn.every((x,j)=>x>=0&&(!j||x>sn[j-1]))&&u.rows[0].cells.length===5){ const top=a=>a.reduce((x,y)=>x+y,0), b=[0].concat(sn.map(x=>x+1),[W.length]), gw=[0,1,2,3,4].map(j=>top(W.slice(b[j],b[j+1]))); [...u.rows[0].cells].forEach((c,j)=>{ c.style.width=gw[j]+"px"; }); u.style.tableLayout="fixed"; } } /* SOUM-261123-MKB5 (Melike Başaran): CLIENT/PROJECT/REF/BY/DATE sütun çizgileri alttaki poz tablosunun çizgileriyle aynı hizada (H | Qty, Ug | Rw, Sfg | Tlg, Total Price | Notes) */ { const s5=d.createElement("style"); s5.textContent=".ana th{overflow-wrap:normal!important;word-break:normal!important;hyphens:none}"; d.head.appendChild(s5); [...t.tHead.rows[0].cells].forEach(c=>{ let fs=parseFloat(getComputedStyle(c).fontSize)||7, g=0; while(c.scrollWidth>c.clientWidth+0.5&&fs>4&&g++<20){ fs-=0.25; c.style.setProperty("font-size",fs+"px","important"); } }); } /* SOUM-261123-MKB5: başlık (Resistance class / Classe de résistance) hücresine sığmazsa yazı küçültülür, kelime bölünmez */ } /* SOUM-261123-ESITKOL */
      while(t&&g++<300){ const R=[...t.tBodies[0].rows], r=R.find(kes); if(!r) break; const i=R.indexOf(r);
        if(i===0){ if(t.tHead&&!t.dataset.kir){ t.dataset.kir=1; t.before(br()); dol(); continue; } break; }
        const t2=t.cloneNode(false), tb=d.createElement("tbody"); if(t.querySelector("colgroup")) t2.appendChild(t.querySelector("colgroup").cloneNode(true)); t2.appendChild(tb); R.slice(i).forEach(x=>tb.appendChild(x)); t.after(t2); t.after(br()); dol(); t=t2; }
      d.querySelectorAll(".alt,.sart:not(.glos)").forEach(s=>{ if(kes(s)&&alt(s)-ust(s)<=PH-4){ s.before(br()); dol(); } }); } /* SOUM-261127-PDFVEKTOR: toplam bloğu + sözlük (.alt) sayfa sonunda bölünmez */ /* SOUM-261123-PDFSAYFA (23.11.2026, Melike Başaran): sayfa sonunda poz satırı bölünmez — tablo bölünür, alttaki boş çizgiler yok, yeni sayfadaki ilk pozun üst çizgisi var; şart grubu (COMMERCIAL / TECHNICAL TERMS) sayfaya sığmıyorsa başlığıyla birlikte yeni sayfaya */
    if(V){ try{ return await pdfvCiz(d,Y.ad); }catch(e){ console.warn("vektör PDF çizilemedi, resim yoluna geçiliyor",e); await h2p(); } } /* SOUM-261127-PDFVEKTOR */
    const o=ifr.contentWindow.JSON.parse(JSON.stringify({margin:[8,8,8,8],filename:Y.ad+".pdf",image:{type:"jpeg",quality:0.98},html2canvas:{scale:3,useCORS:true,windowWidth:733},jsPDF:{unit:"mm",format:"a4",orientation:"portrait"},pagebreak:{mode:["css"]}})); /* SOUM-PROJE-MAIL-FIX (19.11.2026): seçenek dizileri iframe ortamında üretilmezse html2pdf "Invalid margin array" verip mail hiç gitmiyordu */
    const b=await ifr.contentWindow.html2pdf().set(o).from(d.body).outputPdf("blob"); return new Blob([await b.arrayBuffer()],{type:"application/pdf"}); }
  finally{ ifr.remove(); } }
/* SOUM-261130-MKB19 (30.11.2026, Melike Başaran; ONAY-MKB-OTO): şablon PDF'ler (app/soum/sablon; büyükler parça parça .p0…) + pdf-lib.
   15: Fransa (bölge Fransa, Fransızca) tekliflerinde indirilen / maile eklenen teklif PDF'inin sonuna "Conditions générales de vente ARBOR 260925".
   14: İngiltere (GBP) ilk gönderimde "ARBOR Price Offer_<YYMMDD>.pdf" — s.6 tablosu: Client, Project, Reference, Estimated by (Par), Date, Grand total.
   16: Fransa ilk gönderimde "ARBOR Offre de prix_<YYMMDD>.pdf" — s.2 tablosu: Client, Projet, Réf, Par, Date, Total quantité, Pose = pose fiyatı,
       Livré sur chantier = formdaki Livré sur chantier, Fourniture & Bureau d'étude = Livré sur chantier − pose. İlk gönderim = revizyon değil. */
async function pdfLibAl(){ if(window.PDFLib) return window.PDFLib; await new Promise((ok,no)=>{ const s=document.createElement("script"); s.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"; s.onload=ok; s.onerror=()=>no(new Error("pdf-lib yüklenemedi")); document.head.appendChild(s); }); if(!window.PDFLib) throw new Error("pdf-lib yüklenemedi"); return window.PDFLib; }
const SABLON={cgv:["cgv_fr_260925.pdf",0],po:["price_offer_en.pdf",4],odp:["offre_de_prix_fr.pdf",16]};
async function sablonAl(k){ const [ad,n]=SABLON[k], al=u=>fetch(new URL("sablon/"+u+"?v=261130",location.href)).then(x=>{ if(!x.ok) throw new Error("Şablon okunamadı: "+u+" ("+x.status+")"); return x.arrayBuffer(); });
  const L=n?await Promise.all([...Array(n).keys()].map(i=>al(ad+".p"+i))):[await al(ad)], u=new Uint8Array(L.reduce((a,b)=>a+b.byteLength,0)); let o=0; L.forEach(b=>{ u.set(new Uint8Array(b),o); o+=b.byteLength; }); return u; }
const frTeklif=()=>!EN()&&$("f_bolge").value==="fr";
async function cgvEkle(b){ if(!frTeklif()) return b; try{ const P=await pdfLibAl(), d=await P.PDFDocument.load(await b.arrayBuffer()), c=await P.PDFDocument.load(await sablonAl("cgv")); (await d.copyPages(c,c.getPageIndices())).forEach(p=>d.addPage(p)); return new Blob([await d.save()],{type:"application/pdf"}); }
  catch(e){ console.warn("CGV",e); durum("Conditions générales de vente PDF'e eklenemedi: "+esc(e.message||e),"uyari"); return b; } }
const waT=s=>String(s==null?"":s).replace(/[şŞğĞıİ]/g,c=>({"ş":"s","Ş":"S","ğ":"g","Ğ":"G","ı":"i","İ":"I"})[c]).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,"-").replace(/[^\x20-\x7e\u00a0-\u00ff\u20ac\u2022]/g,"");
async function ozetPdf(){ const uk=GBP(), fr=frTeklif(); if(!uk&&!fr) return null; hesapla(); const h=H, P=await pdfLibAl(), d=await P.PDFDocument.load(await sablonAl(uk?"po":"odp")), f=await d.embedFont(P.StandardFonts.Helvetica), pg=d.getPage(uk?5:1), PH=pg.getHeight(), siyah=P.rgb(0,0,0);
  const z=new Date(), yy=String(z.getFullYear()).slice(2)+String(z.getMonth()+1).padStart(2,"0")+String(z.getDate()).padStart(2,"0"), ad=(uk?"ARBOR Price Offer_":"ARBOR Offre de prix_")+yy+".pdf";
  const tarih=(()=>{ const v=$("f_tarih").value; return v?v.split("-").reverse().join("."):z.toLocaleDateString("tr-TR"); })(), sig=(t,sz,w)=>{ t=waT(t); while(t&&f.widthOfTextAtSize(t,sz)>w) t=t.slice(0,-1); return t; };
  const hucre=(L,x0,x1,t0,t1,sz,hz)=>{ L=L.map(waT).filter(Boolean); { const mx=x1-x0-8, sg=t=>f.widthOfTextAtSize(t,sz)<=mx, Y=[]; L.forEach(t=>{ if(sg(t)){ Y.push(t); return; } let P=[t]; const m=t.match(/^(.*?\s[–—-])\s+(.+)$/); if(m) P=[m[1],m[2]]; P.forEach(q=>{ if(sg(q)){ Y.push(q); return; } let c=""; q.split(/\s+/).forEach(w=>{ const n=c?c+" "+w:w; if(c&&!sg(n)){ Y.push(c); c=w; } else c=n; }); if(c) Y.push(c); }); }); L=Y; } /* SOUM-261202-MKB49-PROJE (02.12.2026, Melike Başaran; ONAY-MKB-OTO): «ARBOR Price Offer» / «Offre de prix» hücresine sığmayan yazı kesilmez; önce « – » / « - » işaretinden sonra, yetmezse kelime sınırından alt satıra geçer */ const lh=sz*1.22, y0=PH-((t0+t1)/2)+(L.length*lh)/2-sz*0.95;
    L.forEach((t,i)=>{ t=sig(t,sz,x1-x0-8); const w=f.widthOfTextAtSize(t,sz), x=hz==="l"?x0+12:hz==="r"?x1-6-w:(x0+x1)/2-w/2; pg.drawText(t,{x,y:y0-i*lh,size:sz,font:f,color:siyah}); }); };
  const para=v=>(uk?"£ ":"")+fN(v||0,2)+(uk?"":" €"), livre=h.genel /* SOUM-261202-MKB46 (02.12.2026, Melike Başaran; ONAY-MKB-OTO): Fransa ilk gönderim «ARBOR Offre de prix» — Livré sur chantier = formdaki Total livré sur chantier, Fourniture & Bureau d'étude = Total livré sur chantier − pose, Pose = pose */, pose=h.montDahil?(+h.pose||0):0;
  if(uk){ hucre(musSira(),70.9,411,73.8,122.9,10.5); hucre([$("f_proje").value],411,598.1,73.8,122.9,10.5); hucre([$("f_ref").value],598.1,785.2,73.8,122.9,10.5);
    hucre([$("f_par").value],70.9,411,156.7,205.7,10.5); hucre([tarih],411,598.1,156.7,205.7,10.5); hucre([para(h.genel)],598.1,785.2,156.7,205.7,10.5); }
  else { const adr=String($("f_madres").value||"").split(/\s*[,\n]\s*/).filter(Boolean); hucre([$("f_ilgili").value,$("f_firma").value].concat(adr).slice(0,5),73.1,332.5,75.5,130.8,9,"l");
    hucre([$("f_proje").value],332.5,476.1,75.5,130.8,9.5); hucre([$("f_ref").value],476.1,581,75.5,130.8,9.5);
    if($("f_par").value){ pg.drawRectangle({x:582,y:PH-129.5,width:103,height:52,color:P.rgb(1,1,1)}); hucre([$("f_par").value],581,686,75.5,130.8,9.5); }
    hucre([tarih],686,784.9,75.5,130.8,9.5); { const t=fN(h.adet||0,0), w=f.widthOfTextAtSize(t,10); pg.drawText(t,{x:247-w,y:PH-152.6,size:10,font:f,color:siyah}); }
    hucre([para(livre-pose)],209.7,292.1,186.2,215.6,10,"r"); hucre([para(pose)],209.7,292.1,215.6,241.9,10,"r"); hucre([para(livre)],209.7,292.1,241.9,268.2,10,"r"); }
  return {blob:new Blob([await d.save()],{type:"application/pdf"}),ad}; }
/* SOUM-261130-MKB19-ONIZLE: gönderilecek PDF'ler ve müşteriye bildirilecek notlar (düzenlenmiş + çeviri) gösterilir, "Gönderimi onaylıyor musunuz?" */
function gonderOnay(o){ return new Promise(son=>{ const U=[], url=b=>{ const u=URL.createObjectURL(b); U.push(u); return u; }, ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10010;display:flex;align-items:center;justify-content:center";
  const N=o.hz?o.hz.tr:o.not, C=o.hz&&o.hz.ceviri, li=a=>a&&a.length?'<ul style="margin:4px 0 8px 18px;padding:0">'+a.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':'<div class="mini">—</div>';
  ov.innerHTML='<div style="background:#fff;border-radius:10px;padding:14px 16px;width:min(1100px,97vw);height:92vh;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center"><b>Proje maili önizlemesi — alıcı: '+esc(o.kim)+' (cc Orhan Bulut, Özgül Bedestenci)</b><span style="flex:1"></span><button type="button" data-h style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div>'
   +'<div style="display:flex;gap:12px;flex:1;min-height:0"><div style="flex:3;display:flex;flex-direction:column;min-width:0"><div data-sek style="display:flex;gap:4px;margin-bottom:4px"></div><iframe data-pdf style="flex:1;border:1px solid #cdd6df;border-radius:6px;width:100%"></iframe></div>'
   +'<div style="flex:2;overflow:auto;font-size:13px;min-width:0"><div style="font-weight:bold;color:#16324f">Müşteriye bildirilecek notlar'+(o.hz?' <span class="mini" style="font-weight:normal">(müşteriye gidecek biçimde düzenlendi)</span>':'')+'</div>'+li(N)
   +(C?'<div style="font-weight:bold;color:#16324f">'+esc(o.hz.dil)+' çevirisi</div>'+li(C):'')
   +((o.G||[]).length?'<div style="font-weight:bold;color:#16324f">Görseller</div>'+o.G.map(g=>'<div style="margin:4px 0"><img src="'+g.d+'" style="height:60px;border:1px solid #cdd6df;border-radius:4px;vertical-align:middle"> '+esc(g.n||"")+'</div>').join(""):'')
   +(o.hz&&o.not.length?'<details style="margin-top:6px"><summary class="mini">Teklif biriminin yazdığı notlar</summary>'+li(o.not)+'</details>':'')
   +(o.ekHata?'<div class="mini" style="color:#b00020;margin-top:6px">İlk gönderim teklif özeti PDF\'i hazırlanamadı: '+esc(o.ekHata)+'</div>':'')+'</div></div>'
   +'<div style="display:flex;gap:8px;align-items:center"><b>Gönderimi onaylıyor musunuz?</b><span style="flex:1"></span><button type="button" class="btn2" data-h>Hayır</button><button type="button" class="btn" data-e style="background:#1a7f37">Evet, gönder</button></div></div>';
  document.body.appendChild(ov); const P=[[o.ad,o.pdf]].concat(o.ek?[[o.ek.ad,o.ek.blob]]:[]), fr=ov.querySelector("[data-pdf]"), sk=ov.querySelector("[data-sek]");
  const sec=i=>{ fr.src=P[i][2]||(P[i][2]=url(P[i][1])); sk.querySelectorAll("button").forEach((b,j)=>{ b.style.background=j===i?"#16324f":"#eef2f6"; b.style.color=j===i?"#fff":"#16324f"; }); };
  sk.innerHTML=P.map((p,i)=>'<button type="button" data-i="'+i+'" style="border:0;border-radius:6px;padding:4px 10px;cursor:pointer;font:inherit;font-size:12px">Ek '+(i+1)+': '+esc(p[0])+'</button>').join(""); sk.querySelectorAll("button").forEach(b=>b.onclick=()=>sec(+b.dataset.i)); sec(0);
  const kapat=v=>{ ov.remove(); setTimeout(()=>U.forEach(u=>URL.revokeObjectURL(u)),1000); son(v); };
  ov.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>kapat(false)); ov.querySelector("[data-e]").onclick=()=>kapat(true); }); }
async function projeMail(o){ o=o&&o.oto?o:{}; const blok=String((S.ydSec&&S.ydSec.blok)||(S.yd&&S.yd.blok)||"").toUpperCase();
  if(!/^YD[12]$/.test(blok)){ alert("Proje YD1/YD2 Teklif Bekleniyor listesinden seçilmemiş; mail alıcısı belirlenemiyor.\n\nYeni teklifte \"Proje klasörü seç\" ile listeden projeyi seçiniz."); return; }
  const not=String(($("pn_notlar")||{}).value||"").split(/\n+/).map(x=>x.trim()).filter(Boolean), G=(S.notGorsel&&S.notGorsel.notlar)||[];
  if(!o.oto&&!not.length&&!G.length&&!confirm("Müşteriye bildirilecek not yok. Yalnız PDF ile gönderilsin mi?")) return;
  const kim=blok==="YD1"?"Mustafa Nas":"Melike Başaran", ilk=$("f_revize").value!=="1"&&!(S.kaynak&&S.kaynak.revize); /* SOUM-261130-MKB19 */ if(!o.oto&&!confirm("Proje maili "+kim+"'a gönderilecek (cc Orhan Bulut): notlar"+(G.length?" + "+G.length+" görsel":"")+" + teklif PDF'i. Gönderilsin mi?")) return;
  if(!S.poz.length){ alert("Önce Pencad raporunu okutunuz ya da kayıtlı formu açınız; poz yokken teklif PDF'i oluşturulamaz."); return; } /* SOUM-PROJE-MAIL-FIX */
  const Y={yakala:1}; pdfYap(Y); if(!Y.html){ alert("Teklif PDF'i hazırlanamadı; sayfanın üstündeki kırmızı uyarıya bakınız."); return; }
  durum("Proje maili hazırlanıyor (PDF oluşturuluyor)…");
  try{ const pdf=await cgvEkle(await pdfBlob(Y)); /* SOUM-261130-MKB19-CGV */
    let ek=null, ekHata=""; if(ilk){ try{ ek=await ozetPdf(); }catch(e){ console.warn(e); ekHata=String(e.message||e); } } /* SOUM-261130-MKB19-OZETPDF */
    let hz=null; if(not.length){ durum("Notlar müşteriye gidecek biçimde düzenleniyor…"); try{ const q=await SB.functions.invoke("soum-proje-mail",{body:{mod:"onizle",blok,notlar:not}}); if(!q.error&&q.data&&q.data.ok&&q.data.duzenlendi) hz={tr:q.data.tr||[],ceviri:q.data.ceviri||null,dil:q.data.dil||""}; }catch(e){ console.warn(e); } }
    if(!(await gonderOnay({pdf,ad:Y.ad+".pdf",ek,ekHata,hz,not,G,kim}))){ durum("Gönderim onaylanmadı; proje maili gönderilmedi.","uyari"); return false; } /* SOUM-261130-MKB19-ONIZLE */
    const z=new Date(), kok="mail/"+z.toISOString().slice(0,7).replace("-","/")+"/"+z.getTime(), D=[];
    const yy=async(yol,blob,tip,ad)=>{ const u=await SB.storage.from("soum-teklif").upload(yol,blob,{upsert:false,contentType:tip}); if(u.error) throw u.error; D.push({yol,ad}); };
    await yy(kok+"_"+dosyaTem(Y.ad)+".pdf",pdf,"application/pdf",Y.ad+".pdf"); if(ek) await yy(kok+"_ozet_"+dosyaTem(ek.ad),ek.blob,"application/pdf",ek.ad); /* SOUM-261130-MKB19-OZETPDF */
    const GR=[]; for(let i=0;i<G.length;i++){ const b=await (await fetch(G[i].d)).blob(), yol=kok+"_g"+(i+1)+".jpg"; const u=await SB.storage.from("soum-teklif").upload(yol,b,{upsert:false,contentType:"image/jpeg"}); if(u.error) throw u.error; GR.push({yol,n:String(G[i].n||"").trim()||"Görsel "+(i+1)}); } /* SOUM-261123-MAILGORSEL (23.11.2026, Melike Başaran): not görselleri ek değil, mail metninde maddesinin yanında */
    const k=xlKisi(), r=await SB.functions.invoke("soum-proje-mail",{body:{blok,proje:$("f_proje").value,firma:$("f_firma").value,ref:$("f_ref").value,notlar:not,gorseller:GR /* SOUM-261118-SAYIM */,gonderen:k?(k.kod+" — "+k.ad):"",dosyalar:D,hazir:hz?{tr:hz.tr,ceviri:hz.ceviri}:undefined}}); /* SOUM-261130-MKB19: önizlemede gösterilen düzenlenmiş notlar */
    if(r.error) throw r.error; const d=r.data||{}; if(!d.ok) throw new Error(d.hata||"gönderilemedi");
    durum("Proje maili gönderildi: "+esc((d.to||[]).join(", "))+(d.cc&&d.cc.length?" · cc "+esc(d.cc.join(", ")):"")+" (ek: PDF"+(G.length?"; "+G.length+" görsel mail metninde":"")+").","ok"); return true; }
  catch(e){ console.error(e); durum("Proje maili gönderilemedi: "+esc(e.message||e),"hata"); } }
/* SOUM-261130-MKB20 (30.11.2026, Melike Başaran; Melih: tolerans 1a, fiyat 2b): «Cam Seçimi» — 1 · Proje'de Sayım'ın altında.
   Alanlar Ürün Konfigürasyonu'ndaki «Hedef değerler ve süzgeçler»; Proje bilgilerinde Uw / Ug / Akustik (dB) / Sw (Sfw) / Tlw / Seri doluysa otomatik dolar (silinen alan yeniden dolmaz).
   «Cam N olarak kaydet» → tabloda Cam 1, Cam 2… ; «Cam Seçimini Bitir» → Ürün Konfigürasyonu'nun kendi kodu (../seri-secim/, gizli çerçevede; Cam Listesi + hesaplayıcı + Cam Fiyatlandırma modeli)
   her cam için hedefleri tam karşılayan camları verir. Tüm camlarda Sfg ve Tlg aynı, Ug farkı ≤ 0,1 olan ortak grup içinde birim cam fiyatlarının (€/m²) TOPLAMI en düşük seçim yapılır (m² ağırlığı yok).
   Satine / emaye camlar eşitlemeye girmez (kendi en ucuzu). Solar değeri (Proje bilgileri Sw ya da camın Sfg hedefi) yoksa solar kaplamalı cam önerilmez; eşit fiyatta en yalın cam.
   «ekle Ar-We» (varsayılan işaretli) işaretliyken adında Ar-We olmayan camlar seçime girmez. Her satırda tek cam; tıklayınca aynı gruptaki alternatifler seçilebilir. Formu kaydet JSON'una camSecim olarak girer. */
const CS_AL=[["uw","Uw ≤ (W/m²K)","h_uw"],["ug","Ug ≤ (W/m²K)","h_ug"],["db","Ürün Rw+Ctr ≥ (dB)","h_db"],["g","Sfg ≤ (%)","h_g"],["tl","Tlg ≥ (%)","h_tl"]];
const CS_SEC=[["sat","Satine/Emaye","f_sat",[["","Yok"],["sat","Satine"],["em","Emaye"]]],["seri","Seri","f_seri",[["","Hepsi"]]],["yng","Yangın Dayanımı","f_yng",[["","Fark etmez"],["e30","E30 / EW30"],["30","EI30"],["60","EI60"]]],
  ["guv","Güvenlik Sınıfı","f_guv",[["","Fark etmez"],["rc2n","RC2N"],["rc2","CR2 / RC2"],["rc3","CR 3 / RC3"]]],["cgs","Cam Güvenlik Sınıfı","f_cgs",[["","Fark etmez"],["p2a","P2A"],["p2a2","P2A iç ve dış"] /* URUN-KONFIG-P2A-IKI */,["p4a","P4A"],["p5a","P5A"],["p6b","P6B"]]],
  ["tmp","Temper","f_tmp",[["","Fark etmez"],["1","Var"],["0","Yok"]]],["dog","Doğrama Tipi","f_dog",[["pencere","Pencere"],["kapi","Kapı"],["cephe","Cephe"]]]];
const CS_EB=[["gen","Ürün Genişlik mm","f_gen","1230"],["yuk","Ürün Yükseklik mm","f_yuk","1480"]];
const CS_KF={uw:"pn_uw",ug:"pn_ug",db:"pn_akustik",g:"pn_sfw",tl:"pn_tlw"};
S.camSecim=null;
const csD=()=>{ if(!S.camSecim) S.camSecim={h:{},camlar:[],arWe:true,sonuc:null}; return S.camSecim; };
const csNum=v=>{ const m=String(v==null?"":v).replace(",",".").match(/-?\d+(\.\d+)?/); return m?+m[0]:null; };
function csKfDeger(k){ const K=S.kf||{}; if(k==="seri") return null; const id=CS_KF[k]; if(!id) return null; const v=csNum(K[id]); if(v==null) return null;
  return (k==="g"||k==="tl")&&v>0&&v<=1?Math.round(v*1000)/10:v; }
function csSeriKf(ops){ const s=String((S.kf||{}).pn_seri||"").toLowerCase().trim(); if(!s) return null; const o=ops.find(([v])=>v&&s.indexOf(String(v).toLowerCase())===0)||ops.find(([v])=>v&&String(v).toLowerCase().split(" ")[0]===s.split(/[\s,/-]+/)[0]); return o?o[0]:null; }
let CS_SERI_OPS=null;
function csHedefOzet(h){ const p=[]; CS_AL.forEach(([k,t])=>{ if(h[k]!=null&&h[k]!=="") p.push(t.replace(/\s*\(.*\)/,"")+" "+String(h[k]).replace(".",",")); });
  CS_SEC.forEach(([k,t,,o])=>{ const v=h[k]; if(!v||(k==="dog"&&v==="pencere")) return; const L=k==="seri"?(CS_SERI_OPS||o):o, x=(L||[]).find(z=>z[0]===v); p.push(t+": "+(x?x[1]:v)); });
  CS_EB.forEach(([k,t,,v0])=>{ if(h[k]&&String(h[k])!==v0) p.push(t.replace(" mm","")+" "+h[k]); }); return p.join(" · ")||"(serbest)"; }
function csCiz(){ const el=$("camSecim"); if(!el) return; const D=csD(), h=D.h;
  CS_AL.forEach(([k])=>{ if(h[k]===undefined){ const v=csKfDeger(k); if(v!=null) h[k]=String(v).replace(".",","); } });
  const seriOps=CS_SERI_OPS||[["","Hepsi"]].concat(((S.seri&&S.seri.SERI)||[]).map(x=>[x.s,x.s]));
  if(h.seri===undefined){ const v=csSeriKf(seriOps); if(v) h.seri=v; }
  const inp=(k,t)=>'<div><label style="font-size:12px;display:block">'+esc(t)+'</label><input data-csh="'+k+'" inputmode="decimal" value="'+esc(h[k]==null?"":h[k])+'" style="width:100%;box-sizing:border-box;padding:4px 6px;border:1px solid #cdd6df;border-radius:5px;font:inherit"></div>';
  const sel=(k,t,o)=>'<div><label style="font-size:12px;display:block">'+esc(t)+'</label><select data-csh="'+k+'" style="width:100%;padding:4px 6px;border:1px solid #cdd6df;border-radius:5px;font:inherit">'+o.map(([v,a])=>'<option value="'+esc(v)+'"'+(String(h[k]||(k==="dog"?"pencere":""))===String(v)?' selected':'')+'>'+esc(a)+'</option>').join("")+'</select></div>';
  const n=D.camlar.length+1, R=D.sonuc&&D.sonuc.satir||[], top=R.reduce((a,r)=>{ const x=r&&r.aday&&r.aday[r.sec]; return a+(x&&isFinite(x.fy)?x.fy:0); },0);
  const satir=(c,i)=>{ const r=R[i], x=r&&r.aday&&r.aday[r.sec];
    return '<tr><td style="padding:4px 6px;white-space:nowrap"><b>Cam '+(i+1)+'</b></td><td style="padding:4px 6px">'+esc(csHedefOzet(c.h))+'</td>'
      +(x?'<td style="padding:4px 6px"><span data-csalt="'+i+'" title="'+(r.aday.length>1?'Alternatifler için tıklayınız ('+(r.aday.length-1)+')':'Alternatif yok')+(x.s?' · Sertifikadaki cam (Ürün Konfigürasyonu)':'')+' · sağ tık: Cam fiyatı ve fiyat kullanım talimatı" style="'+(r.aday.length>1?'cursor:pointer;text-decoration:underline dotted;':'')+(x.s?'color:#1565c0;font-weight:600':'color:#0b1622')+'">'+esc(x.c)+'</span>'+'<span data-csonay="'+i+'"></span>' /* SOUM-261130-MKB23-CAMONAY */+(r.muaf?' <span class="mini">'+(r.muaf==="sol"?'(solar kaplamasız — Sfg/Tlg eşitleme dışı)':'(satine/emaye — eşitleme dışı)')+'</span>':'')+'<div data-csalts="'+i+'" style="display:none"></div></td><td style="padding:4px 6px;text-align:right">'+fN(x.ug,2)+'</td><td style="padding:4px 6px;text-align:right">'+(x.g==null?"–":fN(x.g,1))+'</td><td style="padding:4px 6px;text-align:right">'+(x.tl==null?"–":fN(x.tl,1))+'</td><td style="padding:4px 6px;text-align:right">'+(isFinite(x.fy)?fN(x.fy,2):"–")+'</td>'
        :'<td style="padding:4px 6px;color:#8a97a4" colspan="5">'+(r&&r.yok?'Hedefleri karşılayan cam yok'+(r.neden?' — '+esc(r.neden):''):'—')+'</td>')
      +'<td style="padding:4px 6px"><button type="button" data-cssil="'+i+'" title="Sil" style="border:0;background:none;cursor:pointer;color:#b00020">✕</button></td></tr>'; };
  el.innerHTML='<div style="margin:8px 0;border:1px solid #cdd6df;border-radius:8px;padding:12px 14px"><b>Cam Seçimi</b> <span class="mini">— hedef değerler ve süzgeçler (boş = serbest; Proje bilgilerinde doluysa otomatik); her cam kaydedilir, «Cam Seçimini Bitir» tüm camlarda Ug, Sfg, Tlg aynı ve toplam cam fiyatı en düşük camları önerir</span>'
    +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px 10px;margin:8px 0">'+CS_AL.map(([k,t])=>inp(k,t)).join("")+CS_SEC.map(([k,t,,o])=>sel(k,t,k==="seri"?seriOps:o)).join("")+CS_EB.map(([k,t,,v0])=>{ if(h[k]==null) h[k]=v0; return inp(k,t); }).join("")+'</div>'
    +'<button type="button" class="btn" data-cskay>Cam '+n+' olarak kaydet</button> <span class="mini" data-csuy style="color:#b00020"></span>'
    +(D.camlar.length?'<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-top:8px"><div style="flex:1;min-width:520px;overflow:auto"><table style="border-collapse:collapse;width:100%;font-size:12px"><thead><tr style="background:#f2f5f8"><th style="padding:4px 6px;text-align:left">Cam</th><th style="padding:4px 6px;text-align:left">Hedefler</th><th style="padding:4px 6px;text-align:left">Önerilen cam (dıştan içe; <span style="color:#1565c0">mavi</span> = sertifikalı cam)</th><th style="padding:4px 6px">Ug</th><th style="padding:4px 6px">Sfg %</th><th style="padding:4px 6px">Tlg %</th><th style="padding:4px 6px">Cam fiyat €/m²</th><th></th></tr></thead><tbody>'
      +D.camlar.map(satir).join("")+'</tbody>'+(R.length?'<tfoot><tr style="background:#f7f9fb"><td colspan="6" style="padding:4px 6px;text-align:right"><b>Toplam (birim cam fiyatları)</b></td><td style="padding:4px 6px;text-align:right"><b>'+fN(top,2)+'</b></td><td></td></tr></tfoot>':'')+'</table></div>'
      +'<div style="margin-top:4px"><label style="font-size:12px;white-space:nowrap;display:block"><input type="checkbox" data-csarwe'+(D.arWe!==false?' checked':'')+'> ekle Ar-We</label><label style="font-size:12px;white-space:nowrap;display:block;margin-top:4px" title="Seçilen yangın dayanımı / güvenlik sınıfı için seri sertifikası olmasa da uygun camlar gösterilir"><input type="checkbox" data-cssertsiz'+(D.sertsiz?' checked':'')+'> sertifikasız camları da göster</label>'+(D.sertsiz?'<div style="margin-top:4px;font-size:12px"><b style="color:#b00020">Sertifikasız camı kullanma sebebiniz nedir? (zorunlu)</b><textarea data-cssertnot rows="3" style="display:block;width:220px;box-sizing:border-box;font:inherit;font-size:12px">'+esc(D.sertNot||"")+'</textarea></div>':'')+'</div></div>' /* SOUM-261208-MKB53-SERTSIZ */
      +'<button type="button" class="btn" data-csbit style="background:#16324f">Cam Seçimini Bitir</button> <span class="mini" data-csdur></span>'
      +(D.sonuc&&D.sonuc.uyari&&D.sonuc.uyari.length?'<div class="mini" style="color:#9a3a00;margin-top:4px">'+D.sonuc.uyari.map(esc).join("<br>")+'</div>':'')
      +(D.sonuc&&D.sonuc.grup?'<div class="mini" style="margin-top:4px">Ortak değerler: Ug '+fN(D.sonuc.grup.ug1,1)+(D.sonuc.grup.ug2>D.sonuc.grup.ug1+1e-9?'–'+fN(D.sonuc.grup.ug2,1):'')+' · Sfg '+(D.sonuc.grup.g==null?'–':fN(D.sonuc.grup.g,1)+' %')+' · Tlg '+(D.sonuc.grup.tl==null?'–':fN(D.sonuc.grup.tl,1)+' %')+' · Cam fiyatı Cam Fiyatlandırma modeli (düz, 10 adet / 10 m²), pencere fiyatı değildir.</div>':''):'')+'</div>';
  el.querySelectorAll("[data-csh]").forEach(x=>{ const yaz=()=>{ D.h[x.dataset.csh]=x.value.trim(); }; x.oninput=yaz; x.onchange=yaz; if(!x.dataset.b){ x.dataset.b=1; x.addEventListener("focus",()=>{ csCerceve().catch(()=>{}); },{once:true}); } });
  { const b=el.querySelector("[data-cskay]"); if(b) b.onclick=()=>{ const hh=Object.assign({},D.h); const dolu=CS_AL.some(([k])=>String(hh[k]||"").trim())||CS_SEC.some(([k])=>hh[k]&&!(k==="dog"&&hh[k]==="pencere"));
    if(!dolu){ el.querySelector("[data-csuy]").textContent="Önce en az bir hedef değer ya da süzgeç doldurunuz."; return; } D.camlar.push({h:hh}); D.sonuc=null; csCiz(); }; }
  el.querySelectorAll("[data-cssil]").forEach(b=>b.onclick=()=>{ D.camlar.splice(+b.dataset.cssil,1); D.sonuc=null; csCiz(); });
  { const c=el.querySelector("[data-csarwe]"); if(c) c.onchange=()=>{ D.arWe=c.checked; if(D.sonuc){ D.sonuc=null; csCiz(); } }; }
  { const c=el.querySelector("[data-cssertsiz]"); if(c) c.onchange=()=>{ D.sertsiz=c.checked; D.sonuc=null; csCiz(); }; const n=el.querySelector("[data-cssertnot]"); if(n) n.oninput=()=>{ D.sertNot=n.value; }; } /* SOUM-261208-MKB53-SERTSIZ */
  { const b=el.querySelector("[data-csbit]"); if(b) b.onclick=()=>csBitir(el); }
  csOnayCiz(el); /* SOUM-261130-MKB23-CAMONAY */
  el.querySelectorAll("[data-csalt]").forEach(sp=>sp.oncontextmenu=e=>{ e.preventDefault(); csFiyat(+sp.dataset.csalt); }); /* SOUM-261130-MKB22-CAMFIYAT */
  el.querySelectorAll("[data-csalt]").forEach(sp=>sp.onclick=()=>{ const i=+sp.dataset.csalt, r=R[i], k=el.querySelector('[data-csalts="'+i+'"]'); if(!r||r.aday.length<2||!k) return;
    if(k.style.display!=="none"){ k.style.display="none"; return; }
    k.innerHTML='<select size="'+Math.min(8,r.aday.length)+'" style="margin-top:4px;max-width:100%;font-size:12px">'+r.aday.map((a,j)=>'<option value="'+j+'"'+(j===r.sec?' selected':'')+(a.s?' style="color:#1565c0;font-weight:600"':'')+'>'+esc(a.c)+(a.s?' (sertifikalı)':'')+' — Ug '+fN(a.ug,2)+' · '+(isFinite(a.fy)?fN(a.fy,2)+' €/m²':'fiyat yok')+'</option>').join("")+'</select>';
    k.style.display=""; const s=k.querySelector("select"); s.focus(); s.onchange=()=>{ r.sec=+s.value; r.secAd=(r.aday[r.sec]||{}).c||null; CS_OTO_BEKLE=true; /* CFO-TALEP-SOUM */ csCiz(); }; }); } /* SOUM-261207-MKB51-SEC: elle seçilen alternatif cam kaydedilir */
/* SOUM-261130-MKB23-CAMONAY (30.11.2026, Melike Başaran; Melih: teklif.form@ okuma politikası teklif_form_read): Cam Seçimi'nde önerilen camın yanında Ürün Konfigürasyonu
   «Cam fiyatı ve talimat» onay durumu — cam_fiyat_onay'da aynı kombinasyonun (aynı seri varsa o) en yeni kaydı: pencad/hesaplanan → «Cam onaylandı», bekliyor → «Cam onay bekleniyor»;
   kayıt yoksa ya da yenilendi ise ibare yok. Önbellek 60 sn; sağ tık penceresi kapanınca yenilenir. */
let CS_ONAY=null;
const csOnayAd=v=>String(v||"").replace(/Ar90\b/g,"Ar").replace(/\bacoustic\b/gi,"Akustik").split(", Ug=")[0].toLocaleLowerCase("tr").replace(/\s+/g," ").trim();
async function csOnayYukle(){ if(CS_ONAY&&Date.now()-CS_ONAY.t<60000) return CS_ONAY.L;
  let L=[]; try{ const q=await SB.from("cam_fiyat_onay").select("komb,seri,durum,created_at").order("created_at",{ascending:false}).limit(1000); if(!q.error) L=q.data||[]; }catch(e){}
  CS_ONAY={t:Date.now(),L}; return L; }
async function csOnayCiz(el){ const D=csD(), R=D.sonuc&&D.sonuc.satir||[]; if(!R.length||!el.querySelector("[data-csonay]")) return; const L=await csOnayYukle();
  el.querySelectorAll("[data-csonay]").forEach(sp=>{ const i=+sp.dataset.csonay, r=R[i], x=r&&r.aday&&r.aday[r.sec], c=D.camlar[i]; sp.innerHTML=""; if(!x) return;
    const k=csOnayAd(x.c), sr=String((c&&c.h&&c.h.seri)||"").toLowerCase(), A=L.filter(o=>csOnayAd(o.komb)===k), o=(sr&&A.find(o=>String(o.seri||"").toLowerCase()===sr))||A[0];
    /* SOUM-261207-MKB51-ONAY (07.12.2026, Melike Başaran): ibare «Onaylandı» (yeşil) / «Onay bekliyor» (turuncu); durum cam satırına yazılır (r.onay, r.onayCam), Formu kaydet ile saklanır ve kayıt bulunamasa da aynı cam için gösterilir */
    let ok=!!o&&(o.durum==="pencad"||o.durum==="hesaplanan"), bk=!!o&&o.durum==="bekliyor";
    if(ok||bk){ r.onay=ok?"ok":"bk"; r.onayCam=x.c; } else if(r.onay&&r.onayCam===x.c){ ok=r.onay==="ok"; bk=r.onay==="bk"; }
    if(!ok&&!bk) return;
    sp.innerHTML=' <span style="display:inline-block;margin-left:6px;padding:1px 7px;border-radius:9px;font-size:11px;font-weight:600;'+(ok?'background:#e3f4e8;color:#1f6b45':'background:#fff1dc;color:#9a5a00')+'">'+(ok?'Onaylandı':'Onay bekliyor')+'</span>'; }); if(CS_OTO_BEKLE){ CS_OTO_BEKLE=false; csOtoTalep(); } /* CFO-TALEP-SOUM */ } /* SOUM-261207-MKB51-ONAY */
/* CFO-TALEP-SOUM (09.12.2026, Melih «B»): Cam Seçimi bitince (ya da alternatif cam seçilince) önerilen her cam için onay kaydı (bekliyor/pencad/hesaplanan) yoksa
   Ürün Konfigürasyonu'nun cam fiyat talimatı gizli çerçevede kendiliğinden çalışır; «Onaysız Kullanmayınız» çıkarsa onay talebi otomatik gider (sağ tık gerekmez, CFO-TALEP-OTO + CFO-PENCAD-OTO).
   Camlar sırayla işlenir (her biri ~6 sn); kullanıcı o sırada sağ tıkla pencere açarsa onun penceresi kapatılmaz. Talep sahibi Teklif Hazırlama oturumundaki kişi. */
let CS_OTO_BEKLE=false, CS_OTO_IS=false; const CS_OTO_YAPILDI=new Set();
async function csOtoTalep(){ if(CS_OTO_IS) return; CS_OTO_IS=true;
  try{ const D=csD(), R=D.sonuc&&D.sonuc.satir||[]; if(!R.length) return; CS_ONAY=null; const L=await csOnayYukle(); let w=null, n=0;
    for(let i=0;i<R.length;i++){ const r0=R[i], x=r0&&r0.aday&&r0.aday[r0.sec], c=D.camlar[i]; if(!x||!c) continue;
      const k=csOnayAd(x.c), key=k+"|"+x.ug+"|"+String((c.h&&c.h.seri)||"").toLowerCase(); if(CS_OTO_YAPILDI.has(key)) continue;
      if(L.some(o=>csOnayAd(o.komb)===k&&(o.durum==="bekliyor"||o.durum==="pencad"||o.durum==="hesaplanan"))){ CS_OTO_YAPILDI.add(key); continue; }
      if(!w){ try{ w=await csCerceve(); }catch(e){ return; } }
      if(w.document.getElementById("cfPop")) return;
      try{ csAdaylar(w,c.h,D.arWe!==false,csKfDeger("g")==null&&!String(c.h.g||"").trim()); }catch(e){ console.warn(e); }
      const ad0=C=>String(C.c||C.komb||"").split(", Ug=")[0], Lr=(w._SRT||[]).filter(r=>r&&r.ok&&r.C), r=Lr.find(r=>ad0(r.C)===x.c&&r.C.ug===x.ug)||Lr.find(r=>ad0(r.C)===x.c);
      if(!r||typeof w.cfAc!=="function") continue;
      CS_OTO_YAPILDI.add(key); n++; durum("Cam fiyat onayı kontrol ediliyor ("+n+")…");
      try{ await w.cfAc(r); }catch(e){ console.warn(e); continue; }
      await new Promise(z=>setTimeout(z,6000));
      try{ if(w._CFR===r&&w.document.getElementById("cfPop")&&w.frameElement.style.visibility!=="visible") w.cfKapat(); }catch(e){} }
    if(n){ durum(""); CS_ONAY=null; try{ csCiz(); }catch(e){} }
  }catch(e){ console.warn(e); } finally { CS_OTO_IS=false; } }

/* SOUM-261130-MKB22-CAMFIYAT (30.11.2026, Melike Başaran; ONAY-MKB-OTO): Cam Seçimi'nde önerilen camın üstüne sağ tık → Ürün Konfigürasyonu'ndaki
   «Cam fiyatı ve talimat» penceresi (3 alternatif + «Fiyat kullanım talimatı al», Pencad/referans fiyat, onay talebi kuralları). Tek kaynak: gizli çerçevedeki Ürün Konfigürasyonu'nun
   kendi cfAc()'si; pencere açıkken çerçeve tam ekran (yalnız #cfPop görünür) gösterilir, pencere kapanınca yeniden gizlenir. */
async function csFiyat(i){ const D=csD(), r0=D.sonuc&&D.sonuc.satir&&D.sonuc.satir[i], x=r0&&r0.aday&&r0.aday[r0.sec], c=D.camlar[i]; if(!x||!c) return;
  durum("Cam fiyatı ve talimat açılıyor…"); let w; try{ w=await csCerceve(); }catch(e){ durum("Cam fiyatı: "+esc(e.message||e),"hata"); return; }
  try{ csAdaylar(w,c.h,D.arWe!==false,csKfDeger("g")==null&&!String(c.h.g||"").trim()); }catch(e){ console.warn(e); }
  const ad0=C=>String(C.c||C.komb||"").split(", Ug=")[0], L=(w._SRT||[]).filter(r=>r&&r.ok&&r.C), r=L.find(r=>ad0(r.C)===x.c&&r.C.ug===x.ug)||L.find(r=>ad0(r.C)===x.c);
  if(!r||typeof w.cfAc!=="function"){ durum("Bu cam Ürün Konfigürasyonu listesinde bulunamadı; Cam Seçimini Bitir'e yeniden basınız.","uyari"); return; }
  const f=w.frameElement, d=w.document; if(!d.getElementById("csFiyatSt")){ const st=d.createElement("style"); st.id="csFiyatSt"; st.textContent="html,body{background:transparent!important}body>*:not(#cfPop){visibility:hidden!important}"; d.head.appendChild(st); }
  const eski=f.style.cssText; f.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:10050;visibility:visible;background:transparent";
  const gizle=()=>{ f.style.cssText=eski; mo.disconnect(); CS_ONAY=null; try{ csCiz(); }catch(e){} } /* SOUM-261130-MKB23-CAMONAY: pencere kapanınca onay ibaresi yenilenir */, mo=new MutationObserver(()=>{ if(!d.getElementById("cfPop")) gizle(); });
  try{ const p=w.cfAc(r); mo.observe(d.body,{childList:true}); try{ f.focus(); }catch(e){} durum(""); if(p&&p.catch) p.catch(e=>{ console.warn(e); }); setTimeout(()=>{ if(!d.getElementById("cfPop")) gizle(); },50); }
  catch(e){ gizle(); durum("Cam fiyatı penceresi açılamadı: "+esc(e.message||e),"hata"); } }
/* SOUM-261210-MKB54 (10.12.2026, Melike Başaran; ONAY-MKB-OTO): Ürün Konfigürasyonu'ndaki gibi üst bantta «Cam Fiyat Onayınız Var» — oturumdaki kişinin görülmemiş cam fiyat onayı (pencad / hesaplanan / yenilendi) varsa görünür;
   basınca gizli çerçevedeki Ürün Konfigürasyonu'nun kendi onay penceresi (cfOnayBtn, «Anladım») açılır. Onay bekleyen camda Pencad / referans fiyat elle girilmez (CFO-PENCAD-OTO, Melih 09.12.2026). */
async function csOnayBant(){ const b=$("csOnayBtn"); if(!b) return; const kod=iskKod(); if(!kod){ b.style.display="none"; return; }
  try{ const q=await SB.from("cam_fiyat_onay").select("id",{count:"exact",head:true}).in("durum",["pencad","hesaplanan","yenilendi"]).eq("goruldu",false).eq("kisi_kod",kod); const n=q.error?0:(q.count||0);
    b.style.display=n?"":"none"; b.textContent="Cam Fiyat Onayınız Var"+(n>1?" ("+n+")":""); }catch(e){} }
async function csOnayAc(){ durum("Cam fiyat onayı açılıyor…"); let w; try{ w=await csCerceve(); }catch(e){ durum("Cam fiyat onayı: "+esc(e.message||e),"hata"); return; }
  try{ await w.cfOnayKontrol(); }catch(e){} const d=w.document, ob=d.getElementById("cfOnayBtn"); if(!ob||ob.style.display==="none"||typeof ob.onclick!=="function"){ durum("Görülmemiş cam fiyat onayınız yok.","uyari"); csOnayBant(); return; }
  const f=w.frameElement; if(!d.getElementById("csFiyatSt")){ const st=d.createElement("style"); st.id="csFiyatSt"; st.textContent="html,body{background:transparent!important}body>*:not(#cfPop){visibility:hidden!important}"; d.head.appendChild(st); }
  const eski=f.style.cssText; f.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:10050;visibility:visible;background:transparent";
  const gizle=()=>{ f.style.cssText=eski; mo.disconnect(); CS_ONAY=null; try{ csCiz(); }catch(e){} csOnayBant(); }, mo=new MutationObserver(()=>{ if(!d.getElementById("cfPop")) gizle(); });
  try{ ob.onclick(); mo.observe(d.body,{childList:true}); try{ f.focus(); }catch(e){} durum(""); setTimeout(()=>{ if(!d.getElementById("cfPop")) gizle(); },3000); }catch(e){ gizle(); durum("Cam fiyat onayı açılamadı: "+esc(e.message||e),"hata"); } }
{ const b=$("csOnayBtn"); if(b) b.onclick=csOnayAc; setTimeout(csOnayBant,2500); setInterval(csOnayBant,120000); }
/* Ürün Konfigürasyonu kodu gizli çerçevede (tek kaynak); oturum Teklif Hazırlama'nınki (ARB_ACTIVE) */
let CS_P=null;
function csCerceve(){ if(CS_P) return CS_P;
  CS_P=(async()=>{ const t=await (await fetch("../seri-secim/index.html",{cache:"no-store"})).text();
    let hm=t.replace(/<script>\/\* SERT-YENILE \*\/[\s\S]*?<\/script>/,"");
    const a=hm.indexOf('<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"><\/script>'), b=hm.indexOf('<script type="text/plain" id="arbmain">');
    if(a<0||b<a) throw new Error("Ürün Konfigürasyonu sayfası çözülemedi");
    hm=hm.slice(0,a)+'<script>var ARB_ACTIVE=parent.ARB_ACTIVE, ARB_GATE_SB=ARB_ACTIVE, ARB_EMAIL="int@arbor.com.tr"; addEventListener("DOMContentLoaded",function(){ (0,eval)(document.getElementById("arbmain").textContent.replace("const TAVAN=400","window._SRT=ok.slice(); const TAVAN=400").replace("const CFO_KISI=()=>{","const CFO_KISI=()=>{ try{ const pk=parent.ARB_KISI_AL&&parent.ARB_KISI_AL(parent.ARB_EMAIL); if(pk&&pk.kod) return {kod:pk.kod,ad:pk.ad}; }catch(e){} /* CFO-TALEP-SOUM */")+";window.__cs={get CAMM(){return CAMM},get LISTE(){return LISTE}};"); }); /* SOUM-261130-MKB20B: let CAMM/LISTE dolaylı eval kapsamında kalıyordu; __cs ile dışarı açılır */<\/script>'+hm.slice(b);
    const f=document.createElement("iframe"); f.setAttribute("aria-hidden","true"); f.tabIndex=-1; f.style.cssText="position:absolute;left:-10000px;top:0;width:1200px;height:800px;visibility:hidden;border:0";
    document.body.appendChild(f); f.srcdoc=hm;
    const w=await new Promise((ok,no)=>{ const t0=Date.now(); const bak=()=>{ let r=false; try{ r=f.contentWindow.eval("!!window.__cs&&!!__cs.CAMM&&!!__cs.LISTE&&__cs.LISTE.length>0&&typeof ciz==='function'"); }catch(e){}
      if(r) ok(f.contentWindow); else if(Date.now()-t0>90000) no(new Error("Ürün Konfigürasyonu verisi (cam listesi / cam fiyat modeli) yüklenemedi")); else setTimeout(bak,400); }; bak(); });
    try{ const o=[...w.document.getElementById("f_seri").options].map(x=>[x.value,x.textContent]); if(o.length>1){ CS_SERI_OPS=o; } }catch(e){}
    return w; })();
  CS_P.catch(()=>{ CS_P=null; }); return CS_P; }
const csSat=ad=>/satin|kumlu|buzlu|frost/i.test(ad), csEm=ad=>/emay|emal|enamel|opak|opaque|spandrel/i.test(ad);
const csYalin=ad=>{ ad=String(ad||""); return (ad.split("/").length)*10+(ad.match(/\d\d\.\d/g)||[]).length*3+(/acoustic|akustik|silence/i.test(ad)?2:0)+ad.length/1000; };
/* SOUM-261201-MKB35-KURAL (01.12.2026, Melike Başaran; ONAY-MKB-OTO): Ürün Konfigürasyonu kuralları (yangın, güvenlik, cam güvenlik, temper, doğrama tipi, cam alanı ≥ 2,6 m², satine/emaye, seri sertifikası) aynen uygulanır (ekUygun / soEle).
   Teklif Hazırlama'ya özgü «solar yoksa solar kaplamalı cam önerilmez» kuralı artık bir camı tamamen boş bırakmaz: solar kaplamasız uygun cam yoksa (yangın camlarının çoğu solar kaplamalı) solar kaplamalılar da değerlendirilir ve uyarı yazılır.
   «Cam yok» nedeni yangın / güvenlik / cam güvenlik / temper / doğrama tipi süzgeçlerini ve seri sertifikası elemesini de söyler. */
function csAdaylar(w,h,arWe,solarYok){ const L=csAdaylar0(w,h,arWe,solarYok); if(!L.length&&solarYok&&!h.sat){ const L2=csAdaylar0(w,h,arWe,false); if(L2.length){ L2.solarAcik=true; return L2; } } return L; }
function csAdaylar0(w,h,arWe,solarYok){ const d=w.document, set=(id,v)=>{ const e=d.getElementById(id); if(e) e.value=v==null?"":String(v); };
  CS_AL.forEach(([k,,id])=>set(id,h[k])); CS_SEC.forEach(([k,,id])=>set(id,h[k]||(k==="dog"?"pencere":""))); CS_EB.forEach(([k,,id,v0])=>set(id,h[k]||v0));
  w._SRT=[]; { const D0=csD(), so=w.soEle; if(D0.sertsiz&&typeof so==="function") w.soEle=()=>new Set(); try{ w.eval("ciz()"); } finally { if(D0.sertsiz&&typeof so==="function") w.soEle=so; } } /* SOUM-261208-MKB53-SERTSIZ: işaretliyken seri sertifikası (yangın/güvenlik) elemesi uygulanmaz */ const fyF=w.eval("camFiyat"), M=w.__cs.CAMM, m=new Map();
  (w._SRT||[]).filter(r=>r&&r.ok).forEach(r=>{ const C=r.C, ad=String(C.komb||C.c||""), adG=String(C.c||ad).split(", Ug=")[0];
    if(arWe&&!/ar[\s-]*we/i.test(ad)) return;
    if(solarYok&&!h.sat){ let q=null; try{ q=M.CAMF.catRow({kombinasyon:C.komb||C.c+", Ug="+String(C.ug).replace(".",","),ug:C.ug,tl:C.tl==null?null:C.tl/100,sf:C.g}); }catch(e){} if(q&&q.solar) return; }
    const k=adG.toLowerCase().replace(/\s+/g,"")+"|"+C.ug; if(m.has(k)){ if(r.sert) m.get(k).s=true; return; } /* SOUM-261130-MKB24-SERT */
    let fy=null; try{ fy=fyF(C); }catch(e){}
    const g=C.g==null?null:Math.round((C.g>1?C.g:C.g*100)*10)/10, tl=C.tl==null?null:Math.round((C.tl<=1?C.tl*100:C.tl)*10)/10;
    m.set(k,{s:!!r.sert,c:adG,komb:C.komb||null,ug:C.ug,g,tl,fy:fy==null?Infinity:fy,y:csYalin(adG)}); });
  return [...m.values()].sort((a,b)=>(a.fy-b.fy)||(a.y-b.y)); }
/* SOUM-261130-MKB24-NEDEN (30.11.2026, Melike Başaran; ONAY-MKB-OTO): «Hedefleri karşılayan cam yok» olduğunda hangi hedefin/süzgecin engellediği yazılır
   (her hedef tek tek kaldırılıp yeniden denenir). Örn. 68p / 78t serilerinde ürün akustik sertifikası (Ürün Rw+Ctr) olmadığından Rw+Ctr hedefi girilince hiçbir cam çıkmaz. */
function csNeden(w,h,arWe,solarYok){ const E=[], ad={uw:"Uw",ug:"Ug",db:"Ürün Rw+Ctr",g:"Sfg",tl:"Tlg"};
  CS_AL.forEach(([k])=>{ if(h[k]==null||String(h[k]).trim()==="") return; const h2=Object.assign({},h,{[k]:""}); const n=csAdaylar(w,h2,arWe,solarYok).length; if(n) E.push([k,n]); });
  const SE={yng:"Yangın Dayanımı",guv:"Güvenlik Sınıfı",cgs:"Cam Güvenlik Sınıfı",tmp:"Temper",dog:"Doğrama Tipi"}; /* SOUM-261201-MKB35-KURAL */
  Object.keys(SE).forEach(k=>{ const v=h[k]; if(!v||(k==="dog"&&v==="pencere")) return; csAdaylar(w,h,arWe,solarYok); const el=(w._SO_EL||[]).slice();
    const n=csAdaylar(w,Object.assign({},h,{[k]:k==="dog"?"pencere":""}),arWe,solarYok).length; if(!n) return;
    const o=(CS_SEC.find(z=>z[0]===k)||[])[3]||[], t=(o.find(z=>z[0]===v)||[])[1]||v, sr=h.seri?el.filter(x=>String(x).toLowerCase().indexOf(String(h.seri).toLowerCase())===0):[];
    E.push([k,n,SE[k]+" "+t+" engelliyor"+(sr.length&&(k==="yng"||k==="guv")?": "+h.seri+" serisinin bu sınıfta geçerli ürün sertifikası yok (Ürün sertifika özeti)":"")+" (kaldırılınca "+n+" cam var)"]); });
  if(!E.length&&arWe){ const n=csAdaylar(w,h,false,solarYok).length; if(n) return "«ekle Ar-We» kaldırılınca "+n+" cam var"; }
  if(!E.length&&h.seri){ const n=csAdaylar(w,Object.assign({},h,{seri:""}),arWe,solarYok).length; if(n) return h.seri+" serisinde uygun cam yok; seri «Hepsi» iken "+n+" cam var"; }
  if(!E.length) return "tek bir hedef kaldırılınca da cam çıkmıyor; hedefler birlikte karşılanamıyor";
  return E.map(([k,n,m])=>m?m:k==="db"&&h.seri?ad[k]+" ≥ "+h[k]+" dB engelliyor: "+h.seri+" serisinde bu değeri belgeleyen ürün akustik sertifikası yok (hedef kaldırılınca "+n+" cam var)":ad[k]+" hedefi engelliyor (kaldırılınca "+n+" cam var)").join("; "); }
async function csBitir(el){ CS_OTO_BEKLE=true; /* CFO-TALEP-SOUM */ const D=csD(), dur=el.querySelector("[data-csdur]"); if(!D.camlar.length) return;
  if(D.sertsiz&&!String(D.sertNot||"").trim()){ const n=el.querySelector("[data-cssertnot]"); if(n){ n.style.outline="2px solid #b00020"; n.focus(); } durum("«Sertifikasız camı kullanma sebebiniz nedir?» alanını doldurunuz.","hata"); return; } /* SOUM-261208-MKB53-SERTSIZ: zorunlu not */ const ESKI_SEC=((D.sonuc&&D.sonuc.satir)||[]).map(r=>r&&r.secAd?{c:r.secAd,onay:r.onay,onayCam:r.onayCam}:null); /* SOUM-261207-MKB51-SEC */
  dur.textContent="Ürün Konfigürasyonu verisi yükleniyor…"; let w;
  try{ w=await csCerceve(); }catch(e){ dur.textContent=""; durum("Cam Seçimi: "+esc(e.message||e),"hata"); return; }
  dur.textContent="Camlar hesaplanıyor…"; await new Promise(r=>setTimeout(r,30));
  const solarYok=c=>csKfDeger("g")==null&&!String(c.h.g||"").trim();
  const L=D.camlar.map(c=>{ try{ return csAdaylar(w,c.h,D.arWe!==false,solarYok(c)); }catch(e){ console.warn("cam seçimi",e); return []; } });
  const muaf=D.camlar.map((c,i)=>!!c.h.sat||(L[i].length>0&&L[i].every(a=>csSat(a.c)||csEm(a.c)))||(solarYok(c)&&L[i].length>0&&!L[i].solarAcik?"sol":false)); /* SOUM-261210-MKB54 (10.12.2026, Melike Başaran): «Sfg ve Tlg aynı» eşitlemesi yalnız solar kaplamalı camlarda; solar hedefi yoksa (öneriler solar kaplamasız) her cam kendi en ucuzu */
  const uy=[], satir=D.camlar.map((c,i)=>({sec:0,aday:L[i].slice(0,40),muaf:muaf[i],yok:!L[i].length}));
  satir.forEach((r,i)=>{ if(!r.yok) return; let nd=""; try{ nd=csNeden(w,D.camlar[i].h,D.arWe!==false,solarYok(D.camlar[i])); }catch(e){} r.neden=nd; uy.push("Cam "+(i+1)+": hedefleri ve süzgeçleri tam karşılayan cam yok"+(D.arWe!==false?" (ekle Ar-We işaretli)":"")+(nd?" — "+nd:"")+"."); }); /* SOUM-261130-MKB24-NEDEN */
  L.forEach((a,i)=>{ if(a&&a.solarAcik) uy.push("Cam "+(i+1)+": solar kaplamasız uygun cam olmadığından solar kaplamalı camlar da değerlendirildi (yangın camlarının çoğu solar kaplamalıdır)."); }); /* SOUM-261201-MKB35-KURAL */
  const N=D.camlar.map((c,i)=>i).filter(i=>!muaf[i]&&L[i].length), gk=a=>(a.g==null?"-":a.g.toFixed(1))+"|"+(a.tl==null?"-":a.tl.toFixed(1));
  let en=null;
  if(N.length){ const K=N.map(i=>new Set(L[i].map(gk))), ort=[...K[0]].filter(k=>K.every(s=>s.has(k)));
    ort.forEach(k=>{ const A=N.map(i=>L[i].filter(a=>gk(a)===k)), U=[...new Set([].concat(...A).map(a=>a.ug))];
      U.forEach(u=>{ const icinde=a=>u==null?a.ug==null:(a.ug!=null&&a.ug>=u-1e-9&&a.ug<=u+0.1+1e-9); let top=0, yal=0; const sec=[];
        for(const Ai of A){ const x=Ai.find(icinde); if(!x) return; sec.push(x); top+=x.fy; yal+=x.y; }
        if(!en||top<en.top-1e-9||(Math.abs(top-en.top)<=1e-9&&yal<en.yal)) en={k,u,top,yal,sec,A}; }); }); }
  if(en){ N.forEach((i,j)=>{ const icinde=a=>en.u==null?a.ug==null:(a.ug!=null&&a.ug>=en.u-1e-9&&a.ug<=en.u+0.1+1e-9); const al=en.A[j].filter(icinde); satir[i].aday=al.slice(0,40); satir[i].sec=Math.max(0,al.indexOf(en.sec[j])); });
    const S0=en.sec; D.sonuc={satir,uyari:uy,grup:{g:S0[0].g,tl:S0[0].tl,ug1:Math.min(...S0.map(x=>x.ug==null?Infinity:x.ug)),ug2:Math.max(...S0.map(x=>x.ug==null?-Infinity:x.ug))},t:new Date().toISOString()}; }
  else { if(N.length>1) uy.push("Tüm camlarda Sfg ve Tlg'si aynı, Ug farkı ≤ 0,1 olan ortak cam bulunamadı; her cam için kendi en ucuz camı gösterildi (değerler farklı)."); D.sonuc={satir,uyari:uy,grup:null,t:new Date().toISOString()}; }
  ((D.sonuc&&D.sonuc.satir)||[]).forEach((r,i)=>{ const e=ESKI_SEC[i]; if(!r||!e||!r.aday) return; const j=r.aday.findIndex(a=>a.c===e.c); if(j>=0){ r.sec=j; r.secAd=e.c; if(e.onayCam===e.c){ r.onay=e.onay; r.onayCam=e.onayCam; } } }); /* SOUM-261207-MKB51-SEC: yeniden «Bitir»de elle seçilen cam korunur */
  csCiz(); durum("Cam Seçimi tamamlandı.","ok"); }
setTimeout(()=>{ try{ csCiz(); }catch(e){ console.warn(e); } },0);
