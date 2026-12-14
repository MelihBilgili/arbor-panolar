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
  g.CAM_LAM_TEMPER_MSG="Aynı cam katında lamine ve temper birlikte kullanılamaz (optik bozulma). Temperli ve lamine camı farklı taraflara koyunuz: ör. 4 Temper / 16 Ar-We / 44.2.";
})(typeof window!=="undefined"?window:globalThis);
