/* CAM-LAM-TEMPER (14.12.2026, Melih; EU 14.12.2026): aynı cam katında (kombinasyonun bir tarafında) lamine ve temper birlikte kullanılamaz — optik bozulma.
   4 Temper / 16 Ar-We / 44.2 ✓ · 4 Temper / 16 Ar-We / 4 Temper ✓ · 44.2 Temper / 16 Ar-We / 4 ✗. Ürün Konfigürasyonu, Cam Konfigürasyon, Cam Fiyatlandırma ve Teklif Hazırlama kullanır. */
(function(g){
  function katlar(k){
    const s=String(k||"").split("|||")[0].split(/,\s*u[gw]\s*=/i)[0].replace(/\([^)]*\)/g," ").replace(/([A-Za-zÇĞİÖŞÜçğıöşü]\s?)(\d{2})\/(\d{2})/g,"$1$2-$3");
    return s.split("/").map(x=>x.trim()).filter((x,i)=>i%2===0);
  }
  const OPAK=/emaye|emalit|opak|opaque|émail/i; /* opak (emaye) camda optik bozulma önemsiz — CAM-OPTIK-TEMPER-LAMINE ile aynı istisna */
  const LAM=/^\s*\d{2,4}[.,]\d(?!\d)|lamin|feuillet|\bvsg\b/i, TMP=/temper|tremp|toughen|\btmp\b|\besg\b|\btemp\.|^\s*\d+(?:[.,]\d)?\s*t\b/i;
  g.camLamTemperKat=k=>katlar(k).filter(x=>LAM.test(x)&&TMP.test(x)&&!OPAK.test(x));
  g.camLamTemper=k=>g.camLamTemperKat(k).length>0;
  /* CAM-KALINLASTIRMA (29.12.2026, Melih «a a»): «Arbor onaylı maksimum sabit pencere ölçüleri» tablosu. Ölçü CAMIN kendi ölçüsüdür (mm), alan m².
     En ince cam katmanı esastır (44.2 = 4 mm, 66.2 = 6 mm). 2,6 m² ve üstünde 5 mm yetmez, her katman en az 6 mm (URUN-KONFIG-KATMAN6 kararı).
     CAM-KISA-KENAR (31.12.2026, Melih): kısa kenarı 700 mm'nin altında olan camda uzun kenar sınırına bakılmaz, yalnız alan sınırı geçerlidir; kural kanat ve sabit bütün camlar içindir.
     3000 mm ya da 6,9 m² üstünde camların hepsi en az 66 lamine olmalı. Sonuç: null = uygun ya da ad çözülemedi (kat=0), yoksa {t,uz,al,ger}. */
  const SINIR=[[6,[[12,3000,6.9],[9,2700,5.8],[0,2500,5.0]]],[5,[[12,2500,2.6],[9,2300,2.6],[0,2100,2.6]]],[4,[[12,2000,2.6],[9,1800,2.0],[0,1600,1.5]]],[0,[[12,1600,1.4],[9,1600,1.2],[0,1500,1.0]]]];
  g.camKatOku=k=>{ const s=String(k||"").split("|||")[0].split(/,\s*u[gw]\s*=/i)[0].replace(/\([^)]*\)/g," ").replace(/([A-Za-zÇĞİÖŞÜçğıöşü]\s?)(\d{2})\/(\d{2})/g,"$1$2-$3").replace(/^\s*(?:(?:Alt|Karolajlı)\s+)+/i,"").split("/"), K=[], B=[];
    for(let i=0;i<s.length;i++){ const m=/^\s*(\d+)(?:[.,](\d))?/.exec(s[i]); if(!m) return null; if(i%2){ B.push(+m[1]); continue; }
      const a=m[1]; if(m[2]==null){ K.push({t:+a,mm:+a,lam:false}); continue; } const c=a.length===2?[+a[0],+a[1]]:a.length===3?[+a[0],+a.slice(1)]:a.length===4?[+a.slice(0,2),+a.slice(2)]:null; if(!c) return null; K.push({t:Math.min(c[0],c[1]),mm:c[0]+c[1],lam:true}); }
    return K.length?{K,bos:B.length?Math.min(...B):16}:null; };
  const sinir=(t,bos)=>SINIR.find(x=>t>=x[0])[1].find(x=>bos>=x[0]), sigar=(t,bos,u,al)=>{ const s=sinir(t,bos); return u<=s[1]+0.5&&(t<6?al<s[2]-1e-9:al<=s[2]+1e-9); };
  g.camBoyut=(ad,w,h,alan)=>{ const c=g.camKatOku(ad); if(!c||!(w>0&&h>0)) return null; const kisa=Math.min(w,h)<700, u=kisa?0:Math.max(w,h), al=alan||w*h/1e6, t=Math.min(...c.K.map(x=>x.t));
    if(c.K.every(x=>x.lam&&x.t>=6)||sigar(t,c.bos,u,al)) return null; const s=sinir(t,c.bos), n=[4,5,6].find(x=>x>t&&sigar(x,c.bos,u,al));
    return {t,kisa,uz:s[1],al:s[2],ger:c.bos<12&&sigar(t,12,u,al)?"ara boşluk en az 12 mm":n?"her cam katmanı en az "+n+" mm":"camların hepsi en az 66 lamine (ör. 66.2)"}; };
  /* KANAT-SINIR (31.12.2026, Melih «1. a»): «Arbor Üretim Standartları» kanat tabloları. Yalnız uyarı; çizim ve fiyat değişmez. Ölçü kanadın dış ölçüsüdür (mm), kg yaklaşık.
     tip: tek (tek/Fransız tek açılım) · cift (çift açılım) · vasistas · hbsb · pas · giyotin. En ≥ 1,5 × boy olan yana açılır kanatta menteşe grafiğindeki ayrı bölge: ≤ 1300 mm, ≤ 2 × boy, ≤ 30 kg, ≤ 1,0 m².
     o.min: cam ölçüsü çizimde yazılı ölçüyle eşleşti; yalnız o zaman en küçük ölçü ve geniş-alçak bölge denetlenir (karolaj kanadı bölünmüş gösterebilir).
     Sonuç: null = uygun, yoksa {seviye:"dt160"|"mammut"|"yok", mesaj}. */
  const KS={tek:{dt:[356,1600,396,2636,3],mam:[356,1836,396,2836,3.6]},cift:{dt:[356,1436,396,2636,3],mam:[356,1536,396,2836,3.6]},vasistas:[316,2400,316,1200,80],hbsb:[630,3385,730,2860,400],pas:[786,2036,877,2486,200],giyotin:[350,3000,350,1854,59.9]}, KTOL=10;
  const olcAs=(s,e,b)=>e>s[1]+KTOL||b>s[3]+KTOL, kucuk=(s,e,b)=>e<s[0]-KTOL||b<s[2]-KTOL, kucM=(s)=>"; kanat çok küçük, en az "+s[0]+" × "+s[2]+" mm olmalı.", kgY=x=>String(Math.round(x*10)/10).replace(".",",");
  g.kanatKg=(ad,en,boy,cw,ch)=>{ const c=g.camKatOku(ad); if(!c||!(en>0&&boy>0)) return null; return Math.round(2.5*c.K.reduce((t,x)=>t+x.mm,0)*(cw||en-130)*(ch||boy-130)/1e6+2.8*2*(en+boy)/1000); };
  g.kanatSinir=(tip,en,boy,kg,o)=>{ const k=KS[tip]; o=o||{}; if(!k||!(en>0&&boy>0)) return null; en=Math.round(en); boy=Math.round(boy); const al=en*boy/1e6, bas="kanat ≈ "+en+" × "+boy+" mm"+(kg?", ≈ "+kg+" kg":""), sn=(s,x)=>"en "+s[0]+"–"+s[1]+", boy "+s[2]+"–"+s[3]+" mm"+x;
    if(tip!=="tek"&&tip!=="cift"){ const ad={vasistas:"vasistas (DT 130)",hbsb:"kaldırmalı sürme (HBSB)",pas:"paralel sürme (PAS)",giyotin:"giyotin"}[tip];
      if(tip==="pas"&&o.seri&&!/^(78s|90s)/i.test(o.seri)) return {seviye:"yok",mesaj:"paralel sürme (PAS) yalnız 78s ve 90s serisinde yapılır; seri "+o.seri+"."};
      if(o.min&&kucuk(k,en,boy)) return {seviye:"yok",mesaj:bas+kucM(k)};
      if(olcAs(k,en,boy)||(kg&&kg>k[4])) return {seviye:"yok",mesaj:bas+"; "+ad+" sınırını aşıyor ("+sn(k,", en çok "+kgY(k[4])+" kg")+")."};
      if(tip==="hbsb"&&kg&&o.araba&&kg>o.araba) return {seviye:"yok",mesaj:bas+"; rapordaki araba takımı "+o.araba+" kg taşır, daha büyüğü seçilmeli."};
      return null; }
    if(o.min&&kucuk(k.dt,en,boy)) return {seviye:"yok",mesaj:bas+kucM(k.dt)};
    if(o.min&&en>1.5*boy+KTOL){ if(en>1300+KTOL||en>2*boy+KTOL||al>1.005||(kg&&kg>30)) return {seviye:"yok",mesaj:bas+"; eni boyuna göre fazla. Eni boyunun 1,5 katını geçen kanatta sınır: en 1300 mm ve boyun 2 katı, 1,0 m², 30 kg."}; }
    const as=(s,kgS)=>olcAs(s,en,boy)||al>s[4]+0.005||(kg&&kg>kgS);
    if(!as(k.dt,120)) return null; if(!as(k.dt,140)) return o.mam?null:{seviye:"dt160",mesaj:bas+"; DT 130 menteşe 120 kg taşır, DT 160 menteşe (140 kg) gerekir; seçili değilse değiştiriniz."};
    if(!as(k.mam,200)) return o.mam?null:{seviye:"mammut",mesaj:bas+" ("+kgY(Math.round(al*100)/100)+" m²); DT menteşe sınırını aşıyor ("+sn(k.dt,", 3,0 m², 140 kg")+"). Mammut 220 menteşe önerilir."};
    return {seviye:"yok",mesaj:bas+" ("+kgY(Math.round(al*100)/100)+" m²); Mammut 220 menteşe sınırını da aşıyor ("+sn(k.mam,", 3,6 m², 200 kg")+"). Kanat bölünmeli ya da küçültülmeli."}; };
  /* FR-GUVENLIK-CAMI (#83, 29.12.2026, Melih «a»): yalnız Fransa. camKatGuv: dış ve iç cam için güvenlikli mi (lamine ya da temperli); okunamayan ya da özel cam (yangın, opak, panel) = null, uyarı verilmez.
     camGuvenFr(ad,{rdc,mr,alt,dolasim,alan}): alt = üst katta alttaki sabit cam. Sonuç uyarı cümleleri; ulaşılabilirlik ve korkuluk formda bilinmediği için cümlede şart olarak yazılır. */
  const BELIRSIZ=/fire|yang[ıi]n|pyro|contraflam|\b(?:EI|EW|E)\s*-?\s*\d{2,3}\b|panel|dolgu|emaye|emalit|émail|opak|opaque/i;
  const guvKat=x=>{ const t=String(x||"").replace(/^\s*(?:(?:Alt|Karolajlı)\s+)+/i,"").trim(); if(!t||BELIRSIZ.test(t)) return null;
    const m=/^(\d{2,4})[.,](\d{1,2})(?!\d)/.exec(t); if(m){ const a=m[1], c=a.length===2?[+a[0],+a[1]]:a.length===3?(a[0]==="1"?[+a.slice(0,2),+a[2]]:[+a[0],+a.slice(1)]):[+a.slice(0,2),+a.slice(2)]; return {ad:t,guv:true,lam:true,t:Math.min(c[0],c[1]),pvb:+m[2]}; }
    if(LAM.test(t)||/stadip|\bSP\s?\d{3}\b|\bP[1-8][AB]\b/i.test(t)) return null; if(!/^\d/.test(t)) return null; return {ad:t,guv:TMP.test(t),lam:false}; };
  g.camKatGuv=ad=>{ const s=String(ad||""); if(!s.trim()||BELIRSIZ.test(s)) return null; const K=katlar(s); return K.length?{dis:guvKat(K[0]),ic:guvKat(K[K.length-1]),tek:K.length===1}:null; };
  g.camGuvenFr=(ad,o)=>{ const c=g.camKatGuv(ad), R=[]; o=o||{}; if(!c) return R; const yer=[o.mr?"MR":"",o.rdc?"RDC":""].filter(Boolean).join(" / "), kotu=x=>x&&!x.guv;
    if(o.rdc){ const Z=[kotu(c.dis)?"dış cam ("+c.dis.ad+")":"",!c.tek&&kotu(c.ic)?"iç cam ("+c.ic.ad+")":""].filter(Boolean); if(Z.length) R.push(yer+" camında "+Z.join(" ve ")+" lamine ya da temperli değil; insan o yüze ulaşabiliyorsa güvenlikli olmalı."); }
    else if((o.mr||o.dolasim)&&kotu(c.ic)) R.push((o.mr?"MR":"dolaşım alanı")+" camında iç cam ("+c.ic.ad+") lamine ya da temperli değil; insanın ulaşabildiği yüz güvenlikli olmalı.");
    if(o.alt&&!o.rdc&&c.dis){ const al=+o.alan||0, n=al>4.5?6:al>2?5:4, y=n===4?"44.2":n===5?"55.2":"66.2"; if(!c.dis.lam||c.dis.t<n||c.dis.pvb<2) R.push("üst katta alttaki sabit camın dış camı ("+c.dis.ad+(al?", "+al.toFixed(2).replace(".",",")+" m²":"")+") düşmeye karşı yetersiz; alt kenarı 0,90 m'den alçaksa ve önünde korkuluk yoksa dış cam en az "+y+" lamine olmalı."); if(al>6) R.push("alttaki sabit cam 6 m²'yi geçiyor; düşmeye karşı deneme gerekir."); }
    return R; };
  /* YANGIN-CAM-1B1 (31.12.2026, Melih «1a»): yangın kapısında yangın camı iç tarafta ve EN 12600 1B1, dış cam lamine ya da temperli. 1B1, 2B2 ve 3B3'ü kapsar; tersi olmaz.
     Sınıf üretici föyünden: Contraflam / Contraflam Lite 1B1 · Contraflam Door Lite 2B2 · Pyrobel 16 2B2 (EG 1B1) · Pyrobel 17N, 25 1B1 · Pyrobelite 7 3B3. Marka istenmez; 1B1 şartı PGD'de cam adına kendiliğinden yazılır (PGD-1B1). Markasız ve 13 mm'den kalın cam 1B1 sayılır;
     markasız 17 mm (listede Pyrobel 16) ve 13 mm'den ince camda sınıf «belli değil»dir. kapi: bütün ülkeler; cift: Fransa'da iki yüzüne ulaşılan yer (#83), orada 2B2 ve 1C1 yeterlidir. */
  const YANGIN=/fire|brandschutz|yang[ıi]n|coupe.?feu|pare.?flamm|pyro|contraflam|\b(?:EI|EW|E)\s*-?\s*\d{2,3}\b/i;
  g.camYanginSinif=t=>{ t=String(t||""); const m=/\b([123])\s?\(?([ABC])\)?\s?([123])\b/i.exec(t); if(m) return m[1]+m[2].toUpperCase()+m[3];
    if(/contraflam.*door/i.test(t)) return "2B2"; if(/contraflam/i.test(t)) return "1B1"; if(/pyrobelite[\s-]*7\b/i.test(t)) return "3B3"; if(/pyrobelite/i.test(t)) return null;
    if(/pyrobel[\s-]*16/i.test(t)) return /\bEG\b/.test(t)?"1B1":"2B2"; if(/pyrobel[\s-]*(?:17|25)/i.test(t)) return "1B1"; if(/pyro/i.test(t)) return null;
    const k=/^\s*(\d+(?:[.,]\d+)?)/.exec(t), n=k?+k[1].replace(",","."):0; return n>=13&&n!==17?"1B1":null; };
  g.camYangin=(ad,o)=>{ o=o||{}; const K=katlar(ad), i=K.findIndex(x=>YANGIN.test(x)), R=[]; if(i<0||!(o.kapi||o.cift)) return R;
    const y=K[i], s=g.camYanginSinif(y), yer=o.kapi?"yangın kapısında":"iki yüzüne ulaşılan yerde", yet=o.kapi?/^1B1$/:/^(?:1B1|1C1|2B2)$/;
    if(!s) R.push("yangın camının ("+y+") darbe sınıfı belli değil; "+yer+" "+(o.kapi?"1B1":"en az 2B2")+" olmalı. Fiyatın bu sınıftaki cama göre olduğunu kontrol ediniz.");
    else if(!yet.test(s)) R.push("yangın camı ("+y+") "+s+" sınıfında, yetmez; "+yer+" "+(o.kapi?"1B1":"en az 2B2")+" olmalı.");
    if(K.length>1){ if(i!==K.length-1) R.push("yangın camı ("+y+") iç tarafta değil; yangın camı içte, lamine ya da temperli cam dışta olmalı.");
      else { const d=guvKat(K[0]); if(d&&!d.guv) R.push("dış cam ("+d.ad+") lamine ya da temperli değil; "+yer+" dış cam da güvenlikli olmalı."); } }
    return R; };
  g.CAM_LAM_TEMPER_MSG="Aynı cam katında lamine ve temper birlikte kullanılamaz (optik bozulma). Temperli ve lamine camı farklı taraflara koyunuz: ör. 4 Temper / 16 Ar-We / 44.2.";
})(typeof window!=="undefined"?window:globalThis);
