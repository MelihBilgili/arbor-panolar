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
     3000 mm ya da 6,9 m² üstünde camların hepsi en az 66 lamine olmalı. Sonuç: null = uygun ya da ad çözülemedi (kat=0), yoksa {t,uz,al,ger}. */
  const SINIR=[[6,[[12,3000,6.9],[9,2700,5.8],[0,2500,5.0]]],[5,[[12,2500,2.6],[9,2300,2.6],[0,2100,2.6]]],[4,[[12,2000,2.6],[9,1800,2.0],[0,1600,1.5]]],[0,[[12,1600,1.4],[9,1600,1.2],[0,1500,1.0]]]];
  g.camKatOku=k=>{ const s=String(k||"").split("|||")[0].split(/,\s*u[gw]\s*=/i)[0].replace(/\([^)]*\)/g," ").replace(/([A-Za-zÇĞİÖŞÜçğıöşü]\s?)(\d{2})\/(\d{2})/g,"$1$2-$3").replace(/^\s*(?:(?:Alt|Karolajlı)\s+)+/i,"").split("/"), K=[], B=[];
    for(let i=0;i<s.length;i++){ const m=/^\s*(\d+)(?:[.,](\d))?/.exec(s[i]); if(!m) return null; if(i%2){ B.push(+m[1]); continue; }
      const a=m[1]; if(m[2]==null){ K.push({t:+a,lam:false}); continue; } const c=a.length===2?[+a[0],+a[1]]:a.length===3?[+a[0],+a.slice(1)]:a.length===4?[+a.slice(0,2),+a.slice(2)]:null; if(!c) return null; K.push({t:Math.min(c[0],c[1]),lam:true}); }
    return K.length?{K,bos:B.length?Math.min(...B):16}:null; };
  const sinir=(t,bos)=>SINIR.find(x=>t>=x[0])[1].find(x=>bos>=x[0]), sigar=(t,bos,u,al)=>{ const s=sinir(t,bos); return u<=s[1]+0.5&&(t<6?al<s[2]-1e-9:al<=s[2]+1e-9); };
  g.camBoyut=(ad,w,h,alan)=>{ const c=g.camKatOku(ad); if(!c||!(w>0&&h>0)) return null; const u=Math.max(w,h), al=alan||w*h/1e6, t=Math.min(...c.K.map(x=>x.t));
    if(c.K.every(x=>x.lam&&x.t>=6)||sigar(t,c.bos,u,al)) return null; const s=sinir(t,c.bos), n=[4,5,6].find(x=>x>t&&sigar(x,c.bos,u,al));
    return {t,uz:s[1],al:s[2],ger:c.bos<12&&sigar(t,12,u,al)?"ara boşluk en az 12 mm":n?"her cam katmanı en az "+n+" mm":"camların hepsi en az 66 lamine (ör. 66.2)"}; };
  g.CAM_LAM_TEMPER_MSG="Aynı cam katında lamine ve temper birlikte kullanılamaz (optik bozulma). Temperli ve lamine camı farklı taraflara koyunuz: ör. 4 Temper / 16 Ar-We / 44.2.";
})(typeof window!=="undefined"?window:globalThis);
