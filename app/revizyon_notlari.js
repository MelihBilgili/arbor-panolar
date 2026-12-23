/* TK-REVIZYON-NOT (18.12.2026, Melih): revize teklif taleplerinin «Revizyon notları».
   Teklif Bekleniyor'daki revizyon satırı için Claude, MN/MKB yazışmalarından (tk_yazisma) ve proje toplantı tutanakları/transkriptlerinden
   revize teklif çalışmasını ilgilendiren hususları tk_revizyon_not'a yazar; notlara göre değişen teklif değerleri tk_proje_deger'de revizyon=true (pembe).
   window.ARB_RNOT.ac(ydId)            — pencere (Teklif Hazırlama lacivert bant «📌 Revizyon notları»; Projeler penceresi)
   window.ARB_RNOT.panel(el, proje)    — Projeler penceresinde projenin bütün revizyon satırlarının notları
   Her not: sağ tık → ⓘ Kaynak · ✓ Onayla · ✎ Düzenle (ⓘ açılmadan Onayla/Düzenle kapalı; Düzenle sebep türü + anlamlı açıklama ister, tk_sebep_hata).
   Teklif Hazırlama: notlardan biri bekliyorken bant düğmesi kırmızı; bütün notlar onaylanıp/düzeltilip «Anladım»a basılana kadar form değerleri kilitli
   ve Formu kaydet çalışmaz. Pembe değerler (revizyon=true) TKD'nin Onayla/Düzelt şartına bağlıdır.
   Veri: rpc tk_revnot_liste / tk_revnot_i / tk_revnot_onay / tk_revnot_duzelt / tk_revnot_anladim. */
/* REVNOT-DUZEN (23.12.2026, Melih): başlık «Müşterinin istediği Revizyon hususları». Her not tek karar: konu sonucu söyler; notu = «Değişiklik: … / Pozlar: … / Durum: …» satırları.
   teyit=true notlar «Cevap beklenenler» grubunda. sonuc (yapildi | opsiyon | yapilmadi + sebep) sağ tıkla seçilir (tk_revnot_sonuc). Kaynak ve onaylayan yalnız ⓘ'de. */
(function(){
  if(window.ARB_RNOT) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc";
  var TURLER=["Yazışmayı yanlış okumuş","Toplantıyı yanlış okumuş","Eksik / fazla husus","Müşteri sonradan değiştirdi","Arbor tercihi"];
  var KTUR={mail:"Mail",tutanak:"Toplantı tutanağı",transkript:"Toplantı transkripti",yd_not:"YD satırı notu"};
  function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function token(){ var best=null;
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  function eposta(){ try{ var t=token(); if(!t) return ""; return (JSON.parse(atob(t.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).email||"").toLowerCase(); }catch(e){ return ""; } }
  function kisi(){ try{ var e=(typeof ARB_EMAIL!=="undefined"&&ARB_EMAIL)||eposta(); var k=window.ARB_KISI_AL&&ARB_KISI_AL(e); return (k&&k.kod)||(e==="int@arbor.com.tr"?"MB":e); }catch(e){ return eposta(); } }
  async function rpc(f,b){ var r=await fetch(SB+"/rest/v1/rpc/"+f,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify(b||{})});
    var t=await r.text(); if(!r.ok){ var m=t; try{ m=JSON.parse(t).message||t; }catch(e){} throw new Error(String(m).slice(0,300)); } return t?JSON.parse(t):null; }
  function trTS(d){ if(!d) return ""; var x=new Date(d); return isNaN(x)?String(d):x.toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",year:"2-digit",hour:"2-digit",minute:"2-digit"}); }
  var SON={yapildi:"yapıldı",opsiyon:"opsiyon",yapilmadi:"yapılmadı"}, YENI=/^(Değişiklik|Pozlar|Durum):/m;
  function bekler(n){ return !!n.teyit&&!n.sonuc; }
  function metinHtml(n){ var son=n.sonuc?SON[n.sonuc]+(n.sonuc_neden?": "+n.sonuc_neden:""):"", L=String(n.notu||"").split("\n"); if(son){ L=L.filter(function(l){ return !/^Durum:/.test(l); }); L.push("Durum: "+son); }
    return L.map(function(l){ var m=/^(Değişiklik|Pozlar|Durum):\s*(.*)$/.exec(l); return '<div>'+(m?'<span class="et2">'+m[1]+':</span> '+esc(m[2]):esc(l))+'</div>'; }).join(""); }
  function grupla(N){ var A=N.filter(function(n){ return !bekler(n); }), B=N.filter(bekler), k=0, f=function(n){ return notHtml(n,k++); }; return A.map(f).join("")+(B.length?'<div class="sb">Cevap beklenenler ('+B.length+')</div>'+B.map(f).join(""):""); }
  function durAd(n){ return n.durum==="onaylandi"?"Onaylandı":n.durum==="duzeltildi"?"Düzeltildi":"Onay bekliyor"; }

  var st=document.createElement("style");
  st.textContent=".rnot{font:13px 'Segoe UI',system-ui,sans-serif;color:#1c2430}"
   +".rnot .rn{display:flex;gap:10px;padding:7px 9px;border:1px solid #e3e8ee;border-radius:8px;margin:6px 0;cursor:context-menu;background:#fff}"
   +".rnot .rn.bek{box-shadow:inset 4px 0 0 #d63031}.rnot .rn.onay{box-shadow:inset 4px 0 0 #2e7d54}.rnot .rn.duz{box-shadow:inset 4px 0 0 #1f6fb5}"
   +".rnot .rn .no{flex:0 0 22px;font-weight:700;color:#16324f}.rnot .rn .ic{flex:1;min-width:0}.rnot .rn .kn{font-weight:700;color:#16324f}"
   +".rnot .rn .et{margin-top:3px;color:#a0275f;font-size:12px}.rnot .rn .ky{margin-top:3px;color:#6b7a89;font-size:11.5px}.rnot .rn .du{flex:0 0 auto;font-size:11px;font-weight:700;align-self:flex-start;padding:2px 7px;border-radius:10px}"
   +".rnot .rn.bek .du{background:#fde2e2;color:#b42318}.rnot .rn.onay .du{background:#e0f5e7;color:#1f6b43}.rnot .rn.duz .du{background:#e3eefb;color:#1f6fb5}"
   +".rnot .rn .et2{color:#5a6b7d;font-weight:600}.rnot .sb{margin:10px 0 2px;font-weight:700;color:#16324f}.rnot .ip{color:#6b7a89;font-size:12px}"
   +"#rn-menu{position:fixed;z-index:30010;background:#fff;border:1px solid #c9d3dd;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:4px 0;min-width:190px;font-size:12.5px}"
   +"#rn-menu .bs{padding:4px 12px 5px;color:#5a6b7d;font-size:11px;border-bottom:1px solid #eef1f4;margin-bottom:3px}"
   +"#rn-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 12px;font:inherit;cursor:pointer;color:#16324f}"
   +"#rn-menu button:hover:not(:disabled){background:#eef4fa}#rn-menu button:disabled{color:#a7b2bd;cursor:not-allowed}"
   +"#bantDug #bantRevNot.kir{background:#d63031;border-color:#d63031;color:#fff}#bantDug #bantRevNot.sar{background:#f2994a;border-color:#f2994a;color:#fff}#bantDug #bantRevNot.tam{background:transparent}"
   +"body.rnkilit .wrap .kart:not(#arsivKart) input,body.rnkilit .wrap .kart:not(#arsivKart) select,body.rnkilit .wrap .kart:not(#arsivKart) textarea{cursor:not-allowed!important}"
   +".tkd-rev,.tkd-rev.tkd-bek,.tkd-rev.tkd-onay,.tkd-rev.tkd-duz{background:#ffd6e8!important}.tkp-t td.rev{background:#ffd6e8}";
  (document.head||document.documentElement).appendChild(st);

  function menuKapat(){ var m=document.getElementById("rn-menu"); if(m) m.remove(); }
  function menu(e,bas,L){ e.preventDefault(); e.stopPropagation(); menuKapat(); var m=document.createElement("div"); m.id="rn-menu";
    m.innerHTML='<div class="bs">'+esc(bas)+'</div>'+L.map(function(x,i){ return '<button type="button" data-mi="'+i+'"'+(x.dis?' disabled':'')+(x.title?' title="'+esc(x.title)+'"':'')+'>'+esc(x.t)+'</button>'; }).join("");
    document.body.appendChild(m); var W=m.offsetWidth,H=m.offsetHeight; m.style.left=Math.max(4,Math.min(e.clientX,innerWidth-W-6))+"px"; m.style.top=Math.max(4,Math.min(e.clientY,innerHeight-H-6))+"px";
    m.onclick=function(ev){ var b=ev.target.closest("[data-mi]"); if(!b||b.disabled) return; menuKapat(); L[+b.dataset.mi].f(); }; }
  document.addEventListener("mousedown",function(e){ if(!e.target.closest||!e.target.closest("#rn-menu")) menuKapat(); },true);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") menuKapat(); });

  function pencere(id,html,gen){ var o=document.getElementById(id); if(o) o.remove(); o=document.createElement("div"); o.id=id;
    o.style.cssText="position:fixed;inset:0;background:rgba(10,20,35,.4);z-index:"+(id==="rn-bg"?20005:20020)+";display:flex;align-items:center;justify-content:center";
    o.innerHTML='<div style="background:#fff;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.3);width:min('+(gen||620)+'px,95vw);max-height:88vh;overflow:auto;padding:16px 18px;font-size:13px">'+html+'</div>';
    o.onclick=function(e){ if(e.target===o||e.target.closest("[data-kapat]")) o.remove(); }; document.body.appendChild(o); return o; }
  function bas(t){ return '<div style="display:flex;align-items:center;margin-bottom:10px"><b style="font-size:15px;color:#16324f">'+esc(t)+'</b><span style="flex:1"></span><button data-kapat style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div>'; }

  /* ---- not listesi çizimi (pencere ve panel ortak) ---- */
  function notHtml(n,i){ var cl=n.durum==="onaylandi"?"onay":n.durum==="duzeltildi"?"duz":"bek";
    return '<div class="rn '+cl+'" data-nid="'+n.id+'" title="Sağ tık: ⓘ Kaynak · Onayla · Düzenle"><div class="no">'+(i+1)+'</div><div class="ic">'
      +(n.konu?'<div class="kn">'+esc(n.konu)+'</div>':'')+metinHtml(n)
      +(n.etki&&!YENI.test(n.notu||"")?'<div class="et">Teklifte: '+esc(n.etki)+'</div>':'')
      +'</div><div class="du">'+durAd(n)+'</div></div>'; }
  function bagla(kok,S,yenile){ kok.querySelectorAll("[data-nid]").forEach(function(d){ d.addEventListener("contextmenu",function(e){ var n=S[d.dataset.nid]; if(!n) return; var iac=!!n.i_at;
      menu(e,"Revizyon hususu · "+durAd(n)+(iac?"":" · önce ⓘ"),[
        {t:"ⓘ  Kaynak",f:function(){ iAc(n,yenile); }},
        {t:"✓  Onayla",dis:!iac||n.durum!=="bekliyor",title:iac?"Notu kontrol ettim, onaylıyorum":"Önce ⓘ ile kaynağı açın",f:function(){ onayla(n,yenile); }},
        {t:"✎  Düzenle",dis:!iac,title:iac?"Notu düzelt (önce sebep)":"Önce ⓘ ile kaynağı açın",f:function(){ duzenle(n,yenile); }}]
        .concat(["yapildi","opsiyon","yapilmadi"].map(function(k){ return {t:(n.sonuc===k?"●":"○")+"  Durum: "+SON[k],dis:n.durum==="bekliyor",title:n.durum==="bekliyor"?"Önce notu onaylayın ya da düzeltin":"Bu revizyonda ne yapıldığını işaretle",f:function(){ sonucYaz(n,k,yenile); }}; }))); }); }); }
  async function sonucYaz(n,k,yenile){ var nd=""; if(k==="yapilmadi"){ nd=prompt("Neden yapılmadı?",n.sonuc_neden||""); if(nd==null) return; }
    try{ await rpc("tk_revnot_sonuc",{p_id:n.id,p_sonuc:k,p_neden:nd,p_kisi:kisi()}); }catch(e){ alert(e.message); return; } yenile&&await yenile(); if(SOUM) soumDurum(true); }

  async function iAc(n,yenile){ var d; try{ d=await rpc("tk_revnot_i",{p_id:n.id,p_kisi:kisi()}); }catch(e){ alert(e.message); return; } n.i_at=d.i_at;
    var o=pencere("rn-i",bas("Revizyon hususu — kaynak")
      +'<table style="border-collapse:collapse;width:100%">'
      +'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0;width:120px;vertical-align:top">Not</td><td><b>'+esc(d.konu||"")+'</b><div>'+esc(d.notu).replace(/\n/g,"<br>")+'</div>'+(d.eski_not?'<div class="mini" style="color:#8a97a4;margin-top:3px">Claude\'un ilk metni: '+esc(d.eski_not)+'</div>':'')+'</td></tr>'
      +(d.etki?'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0;vertical-align:top">Teklife etkisi</td><td>'+esc(d.etki)+'</td></tr>':'')
      +'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0">Kaynak</td><td>'+esc(KTUR[d.kaynak_tur]||d.kaynak_tur||"—")+(d.kaynak_kisi?' · '+esc(d.kaynak_kisi):'')+(d.kaynak_tarih?' · '+trTS(d.kaynak_tarih):'')+'</td></tr>'
      +'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0;vertical-align:top">Alıntı</td><td>'+(d.alinti?(d.link?'<a href="'+esc(d.link)+'" target="_blank" rel="noopener" style="color:#1f4a73">«'+esc(d.alinti)+'»</a>':'«'+esc(d.alinti)+'»'):'<span style="color:#8a97a4">—</span>')+'</td></tr>'
      +(d.duzeltme_aciklama?'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0;vertical-align:top">Düzeltme</td><td>'+esc(d.duzeltme_tur)+' — '+esc(d.duzeltme_aciklama)+'</td></tr>':'')
      +(d.durum!=="bekliyor"&&d.onay_kim?'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0">'+durAd(d)+'</td><td>'+esc(d.onay_kim)+' · '+trTS(d.onay_at)+'</td></tr>':'')
      +(d.sonuc?'<tr><td style="color:#5a6b7d;padding:4px 8px 4px 0">Durum</td><td>'+esc(SON[d.sonuc])+' · '+esc(d.sonuc_kim||"")+' · '+trTS(d.sonuc_at)+'</td></tr>':'')
      +'</table>'+(d.kaynak_tur==="mail"&&d.kaynak_id?'<div class="mini" style="margin-top:8px;color:#5a6b7d">Mail, <b>✉ Proje yazışmaları</b>\'nda #'+esc(d.kaynak_id)+' numarasıyla görünür.</div>':''));
    yenile&&yenile(); }
  async function onayla(n,yenile){ try{ await rpc("tk_revnot_onay",{p_id:n.id,p_kisi:kisi()}); }catch(e){ alert(e.message); return; } yenile&&yenile(); }
  function duzenle(n,yenile){
    var o=pencere("rn-i",bas("Revizyon hususunu düzenle")+'<div style="color:#5a6b7d">Claude notu: <b style="color:#1c2430">'+esc(n.konu||"")+'</b><br>'+esc(n.notu).replace(/\n/g,"<br>")+'</div>'
      +'<label style="display:block;margin:10px 0 4px;font-weight:600">Düzeltme sebebi</label><select data-tur style="width:100%;padding:7px;border:1px solid #cfd8e2;border-radius:8px"><option value="">Seçiniz…</option>'+TURLER.map(function(t){return '<option>'+esc(t)+'</option>';}).join("")+'</select>'
      +'<label style="display:block;margin:10px 0 4px;font-weight:600">Açıklama (en az 3 kelime; kaynağı ve gerekçeyi yazın)</label><textarea data-ac rows="3" style="width:100%;padding:7px;border:1px solid #cfd8e2;border-radius:8px"></textarea>'
      +'<label style="display:block;margin:10px 0 4px;font-weight:600">Başlık (tek karar, sonucu söyler)</label><input data-konu style="width:100%;padding:7px;border:1px solid #cfd8e2;border-radius:8px"><label style="display:block;margin:10px 0 4px;font-weight:600">Notun doğru hâli</label><textarea data-yeni rows="4" style="width:100%;padding:7px;border:1px solid #cfd8e2;border-radius:8px"></textarea>'
      +'<div data-hata style="color:#b40000;font-weight:600;min-height:18px;margin-top:8px"></div><div style="text-align:right"><button data-kay class="btn">Düzeltmeyi kaydet</button></div>');
    var y=o.querySelector("[data-yeni]"); y.value=n.notu||""; o.querySelector("[data-konu]").value=n.konu||"";
    o.querySelector("[data-kay]").onclick=async function(){ var h=o.querySelector("[data-hata]"); h.textContent="";
      try{ await rpc("tk_revnot_duzelt",{p_id:n.id,p_yeni:y.value,p_tur:o.querySelector("[data-tur]").value,p_aciklama:o.querySelector("[data-ac]").value,p_kisi:kisi(),p_konu:o.querySelector("[data-konu]").value}); }catch(e){ h.textContent=e.message; return; }
      o.remove(); yenile&&yenile(); }; }

  /* ---- pencere (Teklif Hazırlama + Projeler) ---- */
  async function ac(yd){ var o=pencere("rn-bg",bas("Müşterinin istediği Revizyon hususları")+'<div class="rnot" data-ic><div class="ip">Yükleniyor…</div></div>',760);
    var ic=o.querySelector("[data-ic]");
    async function ciz(){ var L; try{ L=await rpc("tk_revnot_liste",{p_yd:+yd}); }catch(e){ ic.innerHTML='<div class="ip">Notlar okunamadı: '+esc(e.message)+'</div>'; return; }
      var s=(L||[])[0]; if(!s){ ic.innerHTML='<div class="ip">Bu teklif için revizyon hususu yok.</div>'; return; }
      var N=s.notlar||[], S={}; N.forEach(function(n){ S[n.id]=n; }); var bek=N.filter(function(n){ return n.durum==="bekliyor"; }).length, soum=SOUM&&+yd===+SOUM.yd;
      ic.innerHTML='<div class="ip">'+esc(s.blok)+' '+(window.ARB_YDNO?ARB_YDNO.html(s.yd):'#'+s.yd)+' · '+esc(s.proje)+' — Claude, MN ve MKB\'nin yazışmalarından ve proje toplantılarından revize teklif çalışmasını ilgilendiren hususları çıkardı. Her notta <b>sağ tık</b>: ⓘ Kaynak · Onayla · Düzenle (önce ⓘ). '
        +(s.pembe?'Notlara göre değişen <b style="background:#ffd6e8;padding:0 4px">'+s.pembe+' değer</b> formda pembe işaretli'+(s.pembe_bek?' ('+s.pembe_bek+' onay/düzeltme bekliyor)':'')+'; pembe olmayan değerler asıl teklifin değişmeyen yönleridir.':'')+'</div>'
        +grupla(N)
        +'<div style="display:flex;align-items:center;gap:10px;margin-top:12px;border-top:1px solid #e3e8ee;padding-top:10px">'
        +(s.anladim?'<span style="color:#1f6b43;font-weight:700">✓ Anladım — '+esc(s.anladim.kisi||"")+' '+trTS(s.anladim.at)+'</span>':'<span class="ip">'+(bek?bek+' not onay/düzeltme bekliyor; hepsi bitince «Anladım» açılır.':'Bütün notlar onaylandı/düzeltildi.')+(soum?' «Anladım»a basılana kadar form değerleri düzenlenemez.':'')+'</span>')
        +'<span style="flex:1"></span>'+(s.anladim?'':'<button class="btn" data-anl'+(bek?' disabled title="Önce bütün notları onaylayın ya da düzeltin"':'')+' style="background:#16324f;color:#fff;padding:7px 16px;border-radius:7px;border:0;font-weight:700;cursor:pointer'+(bek?';opacity:.45;cursor:not-allowed':'')+'">Anladım</button>')+'</div>';
      bagla(ic,S,ciz);
      var b=ic.querySelector("[data-anl]"); if(b&&!bek) b.onclick=async function(){ try{ await rpc("tk_revnot_anladim",{p_yd:+yd,p_kisi:kisi()}); }catch(e){ alert(e.message); return; } await ciz(); if(SOUM) soumDurum(true); };
      if(SOUM&&+yd===+SOUM.yd) soumDurum(true); }
    await ciz(); }

  /* ---- Projeler penceresi paneli ---- */
  async function panel(el,proje){ var L; try{ L=await rpc("tk_revnot_liste",{p_proje:proje}); }catch(e){ return; } if(!L||!L.length){ el.remove&&el.remove(); return; }
    el.classList.add("rnot");
    async function ciz(){ L=await rpc("tk_revnot_liste",{p_proje:proje}).catch(function(){ return L; }); var S={};
      el.innerHTML='<div class="sb">📌 Müşterinin istediği Revizyon hususları</div>'+L.map(function(s){ (s.notlar||[]).forEach(function(n){ S[n.id]=n; }); var bek=(s.notlar||[]).filter(function(n){return n.durum==="bekliyor";}).length;
        return '<div class="ip" style="margin-top:6px">'+esc(s.blok)+' '+(window.ARB_YDNO?ARB_YDNO.html(s.yd):'#'+s.yd)+' · '+esc(s.durum_yd||"")+' · '+(bek?'<b style="color:#b42318">'+bek+' not bekliyor</b>':'notlar onaylandı/düzeltildi')+(s.anladim?' · ✓ Anladım ('+esc(s.anladim.kisi||"")+')':'')+'</div>'+grupla(s.notlar||[]); }).join("")
        +'<div class="ip">Sağ tık: ⓘ Kaynak · Onayla · Düzenle. «Anladım» Teklif Hazırlama formundaki pencerededir.</div>';
      bagla(el,S,ciz); }
    await ciz(); }

  /* ---- Teklif Hazırlama entegrasyonu: bant düğmesi, kilit, pembe ---- */
  var SOUM=null;
  function soumYd(){ try{ return ydId(); }catch(e){ return null; } }
  /* SOUM-261223-REVNOT-KAYNAK: «Anladım»dan sonra onaylanan notlar «Revizyon notu» kutusuna eklenir */
  function notEk(){ if(SOUM&&!SOUM.kilit&&!SOUM.bek&&SOUM.notlar&&window.SOUM_REVNOT_EK) try{ SOUM_REVNOT_EK(SOUM.yd,SOUM.notlar); }catch(e){} }
  function kilitli(){ return !!(SOUM&&SOUM.kilit); }
  function uyar(){ {  var t=document.getElementById("rn-toast"); if(!t){ t=document.createElement("div"); t.id="rn-toast"; t.style.cssText="position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:30020;background:#d63031;color:#fff;padding:8px 14px;border-radius:8px;font:600 13px 'Segoe UI',sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25)"; document.body.appendChild(t); } t.textContent="Önce 📌 «Müşterinin istediği Revizyon hususları» notlarını onaylayıp/düzeltip «Anladım»a basın; form değerleri kilitli."; clearTimeout(t.__z); t.style.display=""; t.__z=setTimeout(function(){ t.style.display="none"; },3500); } }
  async function soumDurum(zorla){ var y=soumYd(), b=document.getElementById("bantRevNot");
    if(!y){ SOUM=null; if(b) b.hidden=true; document.body.classList.remove("rnkilit"); return; }
    notEk(); if(!zorla&&SOUM&&SOUM.yd===y&&Date.now()-SOUM.t<20000) return;
    var L=null; try{ L=await rpc("tk_revnot_liste",{p_yd:+y}); }catch(e){ return; } if(soumYd()!==y) return;
    var s=(L||[])[0]; var ilk=!SOUM||SOUM.yd!==y;
    if(!s){ SOUM={yd:y,t:Date.now(),kilit:false}; if(b) b.hidden=true; document.body.classList.remove("rnkilit"); return; }
    var N=s.notlar||[], bek=N.filter(function(n){return n.durum==="bekliyor";}).length;
    SOUM={yd:y,t:Date.now(),kilit:!s.anladim,bek:bek,notlar:N}; notEk();
    if(b){ b.hidden=false; b.className=bek?"kir":(s.anladim?"tam":"sar");
      b.textContent="📌 Müşterinin istediği Revizyon hususları"+(bek?" ("+bek+" bekliyor)":(s.anladim?" ✓":" — Anladım bekleniyor"));
      b.title=bek?"Notlar onaylanmadı/düzeltilmedi; form değerleri kilitli":(s.anladim?"Notlar onaylandı · Anladım: "+(s.anladim.kisi||""):"Notlar tamam; «Anladım»a basılınca form açılır"); }
    document.body.classList.toggle("rnkilit",SOUM.kilit);
    if(ilk&&SOUM.kilit&&!document.getElementById("rn-bg")) ac(y); }
  function hedefKilitli(t){ if(!kilitli()||!t||!t.closest) return false;
    if(t.closest("header,#rn-bg,#rn-i,#rn-menu,#tkd-menu,#tkdv-bg,#arsivKart,#ustNav,#dugmeKart,#ynot-fab,[id^=yzs],[id^=tkd]")) return false;
    if(!t.closest(".wrap")) return false;
    return !!t.closest("input,select,textarea,button,label,[contenteditable],.dz,[data-drop]"); }
  ["mousedown","click","keydown","paste","drop","dragover","focusin","change","input"].forEach(function(ev){
    document.addEventListener(ev,function(e){ if(!e.isTrusted||!hedefKilitli(e.target)) return; if(ev==="dragover"){ e.preventDefault(); return; }
      e.preventDefault(); e.stopImmediatePropagation(); if(ev==="focusin"&&e.target.blur) e.target.blur(); if(ev==="mousedown"||ev==="drop") uyar(); },true); });
  function kaydetSar(){ var k=document.getElementById("btnKaydet"); if(k&&!k.__rn){ k.__rn=1; k.addEventListener("click",function(e){ if(kilitli()){ e.preventDefault(); e.stopImmediatePropagation(); uyar(); } },true); }
    if(window.TKD&&!TKD.__rn){ var o=TKD.kayitIzni; TKD.kayitIzni=function(){ if(kilitli()){ uyar(); return false; } return o.apply(this,arguments); }; TKD.__rn=1; } }
  if(/\/app\/soum\//.test(location.pathname)){
    document.addEventListener("keydown",function(e){ if(e.key==="F4"&&kilitli()){ e.preventDefault(); e.stopImmediatePropagation(); uyar(); } },true);
    var kur=function(){ var bd=document.getElementById("bantDug"); if(!bd||document.getElementById("bantRevNot")) return;
      var b=document.createElement("button"); b.type="button"; b.id="bantRevNot"; b.hidden=true; b.textContent="📌 Müşterinin istediği Revizyon hususları";
      b.onclick=function(){ var y=soumYd(); if(y) ac(y); }; var r=document.getElementById("rolLbl"); bd.insertBefore(b,r||null); };
    var tick=function(){ kur(); kaydetSar(); soumDurum(false); };
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(tick,600); }); else setTimeout(tick,600);
    setInterval(tick,1500);
  }
  window.ARB_RNOT={ac:ac,panel:panel,metin:function(yd){ return SOUM&&String(SOUM.yd)===String(yd)&&SOUM.notlar?SOUM.notlar.filter(function(n){ return n.durum!=="bekliyor"; }).map(function(n){ return [n.konu,n.notu,n.etki].join(" · "); }).join("\n"):""; }/* SOUM-261223-REV-ACIKLA */,yenile:function(){ return soumDurum(true); }};
})();
