/* FORM-LINKLER (19.10.2026): her formun en ustunde, girisi yapan kisinin yetkili oldugu formlara link cubugu.
   Kaynak tablo form_erisim (kisiler'de kisi kodu olan veya herkes=true; MB oturumu tum formlari gorur), sira'ya gore.
   Kisi kodu: ARB_KISI_AL (form-giris localStorage kaydi); bulunamazsa ayni rol hesabina ait baska formun kaydi.
   Bulunulan form koyu (tiklanmaz). Linkler yeni sekmede acilir. Kaynak kod/form_linkler.js -> app/form_linkler.js */
(function(){
  if(window.__ARB_FLINK) return; window.__ARB_FLINK=1;
  /* YATAY-KAYDIR (31.12.2026, Melih): ekrana sığmayan her sayfa yatay kaydırılır, alt çubuk görünür. Kaydırma kabı html; body visible kalır (sticky menüler bozulmasın). */
  try{ var yk=document.createElement("style"); yk.id="yatay-kaydir"; yk.textContent="@media screen{html{max-width:none!important;overflow-x:auto!important;scrollbar-width:auto!important}body{max-width:none!important;overflow-x:visible!important}html::-webkit-scrollbar:horizontal{display:block!important;height:12px!important}html::-webkit-scrollbar-thumb:horizontal{background:#9aa9b8;border-radius:6px}html::-webkit-scrollbar-track:horizontal{background:#eef1f5}}"; (document.head||document.documentElement).appendChild(yk); }catch(e){}
  /* PROJE-NO-HEPSI (18.12.2026, Melih): tüm form ve panolarda YD no xxxxx-yy. ARB_YDNO.ad(id) → proje_no (yüklenene dek "#id");
     <span data-ydno="id"> öğeleri yükleme sonrası ve DOM değiştikçe doldurulur. */
  try{ if(!window.ARB_YDNO){ (function(){
    var SBU="https://zehysygpqxqmrzangvuc.supabase.co", M={}, yuklu=false;
    function tok(){ var b=null; try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue; var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession; if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!b||(v.expires_at||0)>(b.expires_at||0))) b=v; } }catch(e){} return b&&b.access_token; }
    function ad(id){ if(id==null||id==="") return ""; return M[id]||("#"+id); }
    function doldur(kok){ if(!yuklu) return; try{ (kok||document).querySelectorAll("[data-ydno]").forEach(function(e){ var v=M[e.getAttribute("data-ydno")]; if(v&&e.textContent!==v) e.textContent=v; }); }catch(e){} }
    var deneme=0; function yukle(){ var t=tok(); if(!t){ if(++deneme<40) setTimeout(yukle,1500); return; }
      fetch(SBU+"/rest/v1/rpc/yd_no_liste",{method:"POST",headers:{apikey:"sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc",Authorization:"Bearer "+t,"Content-Type":"application/json"},body:"{}"}).then(function(r){ return r.ok?r.json():null; }).then(function(L){
        if(!L){ if(++deneme<40) setTimeout(yukle,3000); return; } L.forEach(function(r){ if(r.proje_no) M[r.id]=r.proje_no; }); yuklu=true; doldur();
        try{ var zt=null; new MutationObserver(function(){ clearTimeout(zt); zt=setTimeout(function(){ doldur(); },150); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){} }).catch(function(){ if(++deneme<40) setTimeout(yukle,3000); }); }
    window.ARB_YDNO={ad:ad,html:function(id){ return '<span data-ydno="'+String(id).replace(/"/g,"")+'">'+ad(id)+'</span>'; },doldur:doldur,yenile:function(){ M={}; yuklu=false; deneme=0; yukle(); }};
    yukle(); })(); } }catch(e){}
  /* TABLO-SIRALA (12.11.2026): tum formlarda baslik tiklayinca siralama — ortak betik */
  try{ if(!window.__ARB_SIRALA){ var _ts=document.createElement("script"); _ts.src="../tablo_sirala.js?v=261112"; (document.head||document.documentElement).appendChild(_ts); } }catch(e){}
  /* PROJE-ORTAK (03.12.2026): tüm formlarda proje seçimi (tüm projeler + müşteri) ve Projeler formuna ↗ bağlantısı — ortak betik */
  try{ if(!window.ARB_PROJE){ var _po=document.createElement("script"); _po.src="../proje_ortak.js?v=261203"; (document.head||document.documentElement).appendChild(_po); } }catch(e){}
  /* SERI-ORTAK (11.12.2026): tüm formlarda seri adlarına Seriler formu ↗ bağlantısı ve ARB_SERI (seri bilgileri) — ortak betik */
  try{ if(!window.ARB_SERI){ var _so=document.createElement("script"); _so.src="../seri_ortak.js?v=261211"; (document.head||document.documentElement).appendChild(_so); } }catch(e){}
  /* CEVIRI (17.12.2026): yazışma ve dosyaları Türkçeye çevirme (ARB_CEVIRI) — ortak betik */
  try{ if(!window.ARB_CEVIRI){ var _cv=document.createElement("script"); _cv.src="../ceviri.js?v=261223a"; (document.head||document.documentElement).appendChild(_cv); } }catch(e){}
  /* FORM-YAZISMA (11.12.2026): müşteri yazışmaları penceresi (ARB_YAZISMA) — ortak betik */
  try{ if(!window.ARB_YAZISMA){ var _yz=document.createElement("script"); _yz.src="../yazisma.js?v=261231a"; (document.head||document.documentElement).appendChild(_yz); } }catch(e){}
  /* YAZISMA-URETIM-NOTU (14.12.2026): yazışma notları (ARB_YNOT) — Projeler penceresi, Teklif Hazırlama, PGD Hazırlık */
  try{ if(!window.ARB_YNOT){ var _yn=document.createElement("script"); _yn.src="../yazisma_notlari.js?v=261217a"; (document.head||document.documentElement).appendChild(_yn); } }catch(e){}
  var MB="int@arbor.com.tr", t0=Date.now();
  /* FLINK-GIZLI (27.10.2026, Melih): Cam Fiyatlandirma, Cam Konfigurasyon ve Cam Listesi cubukta yok; Urun Konfigurasyonu basligindaki dugmelerden acilir (URUN-KONFIG-CAMLINK). Bulunulan form ise yine koyu gosterilir. */
  var GIZLI={"cam/":1,"cam-konfig/":1,"cam-listesi/":1};
  function yol(){ if(window.ARB_FORM_YOL) return window.ARB_FORM_YOL; var m=/\/app\/([^\/]+)\//.exec(location.pathname); return m?m[1]+"/":""; }
  function esc(t){ return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  /* FLINK-KENDI (16.11.2026, Melih): menu yalniz giris yapan kisinin kendi formlarini gosterir. Kisi = bu formun kendi giris kaydi
     (arb_kisi_<form>). Kayit yoksa yalniz bu formun tek yetkilisi varsa o kisi; aksi halde kisi yok sayilir (yalniz herkes=true formlar).
     Eski FLINK-KISI-YEDEK ayni rol/cihazdaki baska formlarin kayitlarina bakiyordu; ortak bilgisayarda baskasinin (or. TH) formlari
     menude gorunuyordu — kaldirildi. */
  function kisiKod(em,rows){
    try{ if(window.ARB_KISI_AL){ var k=window.ARB_KISI_AL(em); if(k&&k.kod) return k.kod; } }catch(e){}
    try{ var bu=yol(), v=JSON.parse(localStorage.getItem("arb_kisi_"+bu)||"null"); if(v&&v.kod&&(!v.rol||v.rol===em)) return v.kod; }catch(e){}
    var bu2=yol(), f=(rows||[]).filter(function(x){ return x.yol===bu2; })[0];
    if(f&&!f.herkes&&(f.kisiler||[]).length===1) return f.kisiler[0];
    return null;
  }
  /* FORM-MENU (05.11.2026, Melih): link cubugu yerine lacivert bandin (header) en solunda "Menu" dugmesi; yetkili formlar altinda acilir liste.
     Bulunulan form koyu (tiklanmaz), digerleri yeni sekmede acilir. MK'nin kendi cubugu (#mk-linkler) gizlenir, listesi bu menudedir. */
  function stil(){
    if(document.getElementById("arb-flink-css")) return;
    var s=document.createElement("style"); s.id="arb-flink-css";
    s.textContent="header.arb-mh{position:relative;padding-left:104px!important}"
      +"#arb-menu{position:absolute;left:14px;top:10px;z-index:1000;font-family:'Segoe UI',system-ui,sans-serif}"
      +"#arb-menu.serbest{position:relative;left:auto;top:auto;display:inline-block;margin:8px 12px}"
      +"#arb-menu>.mb{background:#fff;color:#16324f;border:0;border-radius:7px;padding:6px 12px;font:700 13px 'Segoe UI',system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.15)}"
      +"#arb-menu>.mb:hover,#arb-menu.acik>.mb{background:#e8f0f8}"
      +"#arb-menu .ml{display:none;position:absolute;left:0;top:calc(100% + 5px);background:#fff;border:1px solid #cdd8e4;border-radius:9px;box-shadow:0 8px 28px rgba(0,0,0,.22);padding:5px;min-width:230px;max-height:75vh;overflow:auto}"
      +"#arb-menu.acik .ml{display:block}"
      +"#arb-menu .ml a,#arb-menu .ml span{display:block;padding:6px 10px;border-radius:6px;color:#1f5f99;font-size:13px;font-weight:400;line-height:1.35;text-decoration:none;white-space:nowrap}"
      +"#arb-menu .ml a:hover{background:#e8f0f8}#arb-menu .ml span.akt{background:#16324f;color:#fff;cursor:default}"
      +"@media print{#arb-menu{display:none}header.arb-mh{padding-left:16px!important}}";
    document.head.appendChild(s);
  }
  function menuKur(L,bu){
    if(document.getElementById("arb-menu")) return;
    stil();
    var mk=document.getElementById("mk-linkler"); if(mk) mk.style.display="none";
    if(!L.length){ var h1=document.querySelector("header h1"); L=[{yol:bu,ad:(h1&&h1.textContent)||document.title}]; }
    var m=document.createElement("div"); m.id="arb-menu";
    m.innerHTML='<button type="button" class="mb" title="Formlar">☰ Menü</button><div class="ml">'+L.map(function(f){ return f.yol===bu ? '<span class="akt">'+esc(f.ad)+'</span>'
      : '<a href="../'+esc(f.yol)+'" target="_blank" rel="noopener">'+esc(f.ad)+'</a>'; }).join("")+'</div>';
    var h=document.querySelector("body > header")||document.querySelector("header");
    if(h){ h.classList.add("arb-mh"); h.insertBefore(m,h.firstChild); }
    else { m.classList.add("serbest"); document.body.insertBefore(m,document.body.firstChild); }
    m.querySelector(".mb").addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); m.classList.toggle("acik"); });
    m.querySelector(".ml").addEventListener("click",function(e){ if(e.target&&e.target.tagName==="A") m.classList.remove("acik"); });
    document.addEventListener("click",function(e){ if(!m.contains(e.target)) m.classList.remove("acik"); });
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") m.classList.remove("acik"); });
    if(h) bantKur(h,bu);
  }
  /* FORM-BANT2 (12.11.2026, Melih): tum formlarda lacivert bant ince; banttaki aciklayici metinler (.sub/.hsub/.hinfo/.note)
     form adinin sagindaki "?" ikonuna tasinir (uzerine gelince / tiklayinca acilir). "Guncelle" dugmesi ve Son guncelleme
     tarihi bandin sagina tasinir. Tarih: sayfada #stamp varsa o tasinir, yoksa DAMGA eslemesiyle dugme damgasi okunur
     (FORM-SON-GUNC ile ayni kaynak). Sayfadaki [data-arb-bant] ogeleri de banda tasinir (or. Sel-Arb bos-alacak dugmesi). */
  var CLI=null;
  var DAMGA={"sel-arb/":["py","sel_arb_form"],"onur/":["py","oe_sevk"],"ob-rapor/":["py","ob_rapor"],"ahsap/":["py","ahsap"],
    "mk-prim/":["mk"],"so/":["say","SO"],"fy/":["say","FY"],"fy2/":["say","FY2"],"teklif/":["fy"]};
  function damgaKaynak(bu){ if(DAMGA[bu]) return DAMGA[bu]; var m=/^santiye-(.+)\/$/.exec(bu||""); return m?["py","santiye_"+m[1].replace(/-/g,"_")]:null; }
  function tx(el){ return (el.textContent||"").replace(/\s+/g," ").trim().toLocaleLowerCase("tr-TR"); }
  function fd(s){ if(!s) return "—"; var d=new Date(s); return isNaN(d)?"—":d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"2-digit"}); }
  function bantStil(){
    if(document.getElementById("arb-bant2-css")) return;
    var s=document.createElement("style"); s.id="arb-bant2-css";
    s.textContent="header.arb-mh{display:flex!important;align-items:center!important;flex-wrap:wrap;gap:4px 14px;padding:5px 14px 5px 104px!important;min-height:38px;box-sizing:border-box;z-index:1000}"
      +"header.arb-mh #arb-menu{top:50%;transform:translateY(-50%)}"
      +"header.arb-mh h1{font-size:16px!important;margin:0!important;line-height:1.25!important;display:inline-block}"
      +".arb-h1w{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap;margin:0!important}"
      +".arb-hlp{position:relative;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.2);color:#fff;font:700 12px 'Segoe UI',system-ui,sans-serif;cursor:help;flex:none;user-select:none}"
      +".arb-hlp:hover,.arb-hlp.acik{background:#fff;color:#16324f}"
      +".arb-hlp .arb-hlp-pop{display:none;position:absolute;left:-8px;top:calc(100% + 7px);z-index:1001;background:#fff;color:#1d2b3a;border:1px solid #cdd8e4;border-radius:9px;box-shadow:0 8px 28px rgba(0,0,0,.22);padding:10px 13px;width:max-content;max-width:min(600px,calc(100vw - 24px));font:400 12.5px/1.5 'Segoe UI',system-ui,sans-serif;text-align:left;cursor:default}"
      +".arb-hlp .arb-hlp-pop::before{content:'';position:absolute;left:0;right:0;top:-9px;height:9px}"
      +".arb-hlp:hover .arb-hlp-pop,.arb-hlp.acik .arb-hlp-pop{display:block}"
      +".arb-hlp-pop>*{display:block!important;margin:0 0 6px!important;max-width:none!important;font-size:12.5px!important;line-height:1.5!important;color:#1d2b3a!important;background:none!important;border:0!important;padding:0!important;flex:none!important;min-width:0!important}"
      +".arb-hlp-pop>*:last-child{margin-bottom:0!important}.arb-hlp-pop *{color:inherit!important}.arb-hlp-pop a{color:#1f5f99!important;text-decoration:underline}"
      +".arb-bsag{margin-left:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap}"
      +".arb-bsag button{background:#fff!important;color:#16324f!important;border:0!important;border-radius:7px!important;padding:5px 13px!important;font:700 13px 'Segoe UI',system-ui,sans-serif!important;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.15);margin:0!important}"
      +".arb-bsag button:hover{background:#e8f0f8!important}.arb-bsag button:disabled{opacity:.6;cursor:wait}"
      +".arb-bsag button.arb-gunc{background:#f2b84b!important}.arb-bsag button.arb-gunc:hover{background:#f7cd77!important}"
      +".arb-bsag .arb-damga{color:#cfe0f0!important;font-size:12px!important;white-space:nowrap;margin:0!important;padding:0!important;background:none!important;border:0!important}"
      +".arb-bsag [data-arb-bant]{display:inline-flex;align-items:center;margin:0!important;padding:0!important}"
      +".arb-bsag .arb-gecik{background:#c62828!important;color:#fff!important;border-radius:7px;padding:5px 11px;font:700 12.5px 'Segoe UI',system-ui,sans-serif;white-space:nowrap;margin:0!important}" /* FORM-GECIKME-KUTU */
      +"@media print{.arb-hlp{display:none}}";
    document.head.appendChild(s);
  }
  async function damgaOku(k){
    if(!CLI||!k) return undefined;
    try{
      if(k[0]==="py"){ var r=await CLI.from("pano_yayin").select("yayin_at").eq("anahtar",k[1]).limit(1); return (r&&!r.error&&r.data&&r.data[0])?r.data[0].yayin_at:null; }
      if(k[0]==="say"){ var r2=await CLI.from("satis_ay_islendi").select("updated_at").eq("kaynak",k[1]).limit(1); return (r2&&!r2.error&&r2.data&&r2.data[0])?r2.data[0].updated_at:null; }
      if(k[0]==="mk"){ var r3=await CLI.from("mk_ay_islendi").select("*").order("id",{ascending:false}).limit(1); var x=(r3&&!r3.error&&r3.data&&r3.data[0])||null; return x?(x.updated_at||x.created_at||null):null; }
      if(k[0]==="fy"){ var r4=await CLI.from("fiyat_yayin").select("yayin_at").eq("id",1).limit(1); return (r4&&!r4.error&&r4.data&&r4.data[0])?r4.data[0].yayin_at:null; }
    }catch(e){}
    return undefined;
  }
  function bantKur(h,bu){
    if(h.dataset.arbBant2) return; h.dataset.arbBant2="1";
    bantStil();
    /* "?" ikonu + aciklama metinleri */
    var h1=h.querySelector("h1");
    var acik=[].slice.call(h.querySelectorAll(".sub,.hsub,.hinfo,.note")).filter(function(e){ return !e.closest("#arb-menu"); });
    if(h1&&acik.length){
      var q=document.createElement("span"); q.className="arb-hlp"; q.tabIndex=0; q.setAttribute("aria-label","Açıklama"); q.textContent="?";
      var pop=document.createElement("div"); pop.className="arb-hlp-pop"; q.appendChild(pop);
      acik.forEach(function(e){ pop.appendChild(e); });
      h1.parentNode.insertBefore(q,h1.nextSibling);
      if(h1.parentNode!==h) h1.parentNode.classList.add("arb-h1w");
      function konum(){ pop.style.left="-8px"; var r=q.getBoundingClientRect(), w=pop.offsetWidth||0, vw=document.documentElement.clientWidth; if(r.left-8+w>vw-12) pop.style.left=Math.max(-r.left+12,vw-12-w-r.left)+"px"; }
      q.addEventListener("mouseenter",konum);
      q.addEventListener("click",function(e){ if(e.target.closest(".arb-hlp-pop")) return; e.stopPropagation(); q.classList.toggle("acik"); konum(); });
      document.addEventListener("click",function(e){ if(!q.contains(e.target)) q.classList.remove("acik"); });
      document.addEventListener("keydown",function(e){ if(e.key==="Escape") q.classList.remove("acik"); });
    }
    var sag=document.createElement("div"); sag.className="arb-bsag"; h.appendChild(sag);
    var dmg=null, kendi=false, k=damgaKaynak(bu), btn=null;
    function tazele(){ if(!kendi||!dmg) return; damgaOku(k).then(function(v){ if(v!==undefined) dmg.textContent="Son güncelleme: "+fd(v); }); }
    /* FORM-GECIKME-KUTU (23.11.2026, Melih): ayın 2. iş gününden itibaren aylık güncellemesi yapılmamış formda Güncelle düğmesinin solunda
       kırmızı "Geciken Güncelleme N İş Günü" kutusu; kaynak rpc form_gecikme_tek (Formlar panosu Geciken ölçütüyle aynı); güncelleme olunca kaybolur. */
    var gk=null;
    function gecikmeOku(){
      if(!CLI||!btn) return;
      try{ CLI.rpc("form_gecikme_tek",{p_yol:bu}).then(function(r){
        var n=(r&&!r.error&&r.data!=null)?Number(r.data):0;
        if(n>0){ if(!gk){ gk=document.createElement("span"); gk.className="arb-gecik"; }
          gk.textContent="Geciken Güncelleme "+n+" İş Günü"; if(gk.parentNode!==sag||gk.nextSibling!==btn) sag.insertBefore(gk,btn); }
        else if(gk&&gk.parentNode) gk.parentNode.removeChild(gk);
      }); }catch(e){}
    }
    function yerlestir(){
      [].slice.call(document.querySelectorAll("[data-arb-bant]")).forEach(function(e){ if(!sag.contains(e)) sag.insertBefore(e,btn||dmg||null); });
      if(!btn){
        btn=[].slice.call(document.querySelectorAll("button")).filter(function(b){
          return !b.closest("table")&&!b.closest("#arb-menu")&&!b.closest(".arb-hlp")&&/^(aylık )?güncelle$/.test(tx(b)); })[0]||null;
        if(btn){ btn.classList.add("arb-gunc"); sag.insertBefore(btn,dmg||null);
          btn.addEventListener("click",function(){ [4000,10000,25000,60000].forEach(function(t){ setTimeout(function(){ tazele(); gecikmeOku(); },t); }); });
          gecikmeOku(); }
      }
      if(!dmg){
        var st=document.getElementById("stamp");
        if(st){ dmg=st; dmg.classList.add("arb-damga"); sag.appendChild(dmg); }
        else if(k&&CLI){ dmg=document.createElement("span"); dmg.className="arb-damga"; dmg.textContent="Son güncelleme: …"; sag.appendChild(dmg); kendi=true; tazele(); }
      }
    }
    yerlestir();
    [1500,4000,9000].forEach(function(t){ setTimeout(yerlestir,t); });
  }
  /* FORM-MENU-REST: supabase istemcisi olmayan sayfa (cam/, yalniz MB): MB pano oturumunun tokeniyle REST okuma; okunamazsa menude yalniz bu form */
  async function restOku(){
    var t=null; try{ t=JSON.parse(localStorage.getItem("sb-zehysygpqxqmrzangvuc-auth-token")||"null"); }catch(e){}
    var em=((t&&t.user&&t.user.email)||"").toLowerCase(), rows=[];
    if(t&&t.access_token){ try{
      var r=await fetch("https://zehysygpqxqmrzangvuc.supabase.co/rest/v1/form_erisim?select=yol,ad,sira,kisiler,herkes,haric,rol_map,varsayilan_rol&order=sira",
        {cache:"no-store",headers:{apikey:"sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc",Authorization:"Bearer "+t.access_token}});
      if(r.ok){ var j=await r.json(); if(Array.isArray(j)) rows=j; } }catch(e){} }
    return {em:em,rows:rows};
  }
  /* FORM-YENILIK (29.12.2026, Melih): kişinin son okumasından beri yapılan form değişiklikleri; «Okudum, anladım» denmeden form kullanılamaz.
     Kayıt: form_yenilik (yalnız SQL: form_yenilik_ekle); okuyan: form_yenilik_okundu. Melih'e de çıkar (YENILIK-MB, 30.12.2026, Melih «b»). Liste okunamazsa form açık kalır. */
  /* supabase-js yüklemeyen sayfa (cam/): pano oturumuyla REST */
  function restCli(){ function t(){ try{ return JSON.parse(localStorage.getItem("sb-zehysygpqxqmrzangvuc-auth-token")||"null"); }catch(e){ return null; } }
    return {rpc:async function(ad,b){ var o=t(); for(var i=0;i<10&&o&&o.expires_at&&o.expires_at*1000<Date.now()+5000;i++){ await new Promise(function(z){ setTimeout(z,1500); }); o=t(); }
      if(!o||!o.access_token) return {error:1};
      var r=await fetch("https://zehysygpqxqmrzangvuc.supabase.co/rest/v1/rpc/"+ad,{method:"POST",cache:"no-store",headers:{apikey:"sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc",Authorization:"Bearer "+o.access_token,"Content-Type":"application/json"},body:JSON.stringify(b)});
      return r.ok?{data:await r.json()}:{error:r.status}; }}; }
  async function yenilikBak(cli,bu,kisi){
    if(window.parent!==window||document.getElementById("arb-yenilik")) return;
    var L=null; try{ var r=await cli.rpc("form_yenilik_bekleyen",{p_yol:bu,p_kisi:kisi}); L=r&&!r.error&&r.data; }catch(e){}
    if(!Array.isArray(L)||!L.length) return;
    function gun(t){ var d=new Date(t); return isNaN(d)?"":d.toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",year:"numeric"}); }
    var D=document.createElement("dialog"); D.id="arb-yenilik"; D.setAttribute("aria-labelledby","arb-yen-b");
    var g="", h=L.map(function(x){ var t=gun(x.at), b=t!==g?'<div class="t">'+esc(t)+'</div>':""; g=t;
      return b+'<h3>'+esc(x.baslik)+'</h3><ul>'+(x.maddeler||[]).map(function(m){ return '<li>'+esc(m)+'</li>'; }).join("")+'</ul>'; }).join("");
    D.innerHTML='<style>#arb-yenilik{position:fixed;inset:0;margin:auto;border:0;border-radius:12px;padding:0;width:min(680px,calc(100vw - 24px));max-height:calc(100vh - 40px);color:#1d2b3a;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.4);font:400 14px/1.5 "Segoe UI",system-ui,sans-serif;overflow:hidden}'
      +'#arb-yenilik::backdrop{background:rgba(22,50,79,.88)}#arb-yenilik .k{display:flex;flex-direction:column;max-height:calc(100vh - 40px)}'
      +'#arb-yenilik h2{margin:0;padding:14px 20px;font-size:17px;background:#16324f;color:#fff}#arb-yenilik .g{display:block;color:#1d2b3a;font-size:14px;padding:4px 20px 12px;overflow:auto;flex:1 1 auto;min-height:0}'
      +'#arb-yenilik .t{margin:14px 0 0;color:#55626f;font-size:12.5px}#arb-yenilik h3{margin:8px 0 2px;font-size:14.5px;color:#16324f}#arb-yenilik ul{margin:0 0 6px;padding-left:20px}#arb-yenilik li{margin:2px 0}'
      +'#arb-yenilik .a{padding:12px 20px;border-top:1px solid #dde5ed;display:flex;gap:12px;align-items:center;justify-content:flex-end;flex-wrap:wrap}#arb-yenilik .m{color:#b00020;flex:1 1 200px}'
      +'#arb-yenilik button{border:0;border-radius:8px;padding:9px 20px;font:600 14px "Segoe UI",system-ui,sans-serif;background:#16324f;color:#fff;cursor:pointer}#arb-yenilik button:disabled{opacity:.6;cursor:wait}@media print{#arb-yenilik{display:none}}</style>'
      +'<div class="k"><h2 id="arb-yen-b">Bu formda yapılan değişiklikler</h2><div class="g" tabindex="0">'+h+'</div><div class="a"><span class="m" role="alert"></span><button type="button">Okudum, anladım</button></div></div>';
    var bitti=false, b=D.querySelector("button"), m=D.querySelector(".m");
    function ac(){ if(bitti) return; try{ if(!D.isConnected) document.body.appendChild(D); if(!D.open) D.showModal(); }catch(e){} }
    D.addEventListener("cancel",function(e){ e.preventDefault(); });
    D.addEventListener("close",function(){ if(!bitti) setTimeout(ac,0); }); /* tarayıcı ikinci Esc'te cancel'ı dinlemez */
    ["keydown","keyup","keypress","paste","drop"].forEach(function(o){ window.addEventListener(o,function(e){ if(bitti||!D.open) return; if(e.key==="Escape"||(o==="drop")) e.preventDefault(); e.stopPropagation(); },true); }); /* formun klavye kısayolları çalışmasın */
    b.addEventListener("click",async function(){ b.disabled=true; m.textContent=""; var ok=false;
      try{ var r=await cli.rpc("form_yenilik_okudum",{p_yol:bu,p_kisi:kisi,p_idler:L.map(function(x){ return x.id; })}); ok=!!r&&!r.error; }catch(e){}
      if(!ok){ b.disabled=false; m.textContent="Kaydedilemedi. Bağlantınızı kontrol edip yeniden basınız."; return; }
      bitti=true; D.close(); D.remove(); });
    ac(); b.focus({preventScroll:true}); D.querySelector(".g").scrollTop=0;
  }
  async function calis(){
    if(document.getElementById("arb-menu")) return;
    var cli=(typeof ARB_ACTIVE!=="undefined")?ARB_ACTIVE:null, em="", rows=null;
    if(document.getElementById("arb-gate")||document.documentElement.classList.contains("arbkilit")){ if(Date.now()-t0<600000) setTimeout(calis,700); return; }
    if(!cli){
      if(window.supabase&&Date.now()-t0<60000){ setTimeout(calis,700); return; }
      var o=await restOku(); em=o.em; rows=o.rows;
    } else {
      var s=null; try{ s=await cli.auth.getSession(); }catch(e){}
      em=((s&&s.data&&s.data.session&&s.data.session.user&&s.data.session.user.email)||"").toLowerCase();
      if(!em){ if(Date.now()-t0<60000) setTimeout(calis,700); return; }
      var r=null; try{ r=await cli.from("form_erisim").select("yol,ad,sira,kisiler,herkes,haric,rol_map,varsayilan_rol").order("sira"); }catch(e){}
      rows=(r&&!r.error&&r.data)||[];
    }
    CLI=cli; /* FORM-BANT2 */
    var kod=(em===MB)?"MB":kisiKod(em,rows);
    var bu=yol();
    var L=rows.filter(function(f){ if(f.yol!==bu&&GIZLI[f.yol]) return false; return f.yol===bu || kod==="MB" || (f.herkes && !(kod&&(f.haric||[]).indexOf(kod)>=0)) /* FORM-HARIC */ || (kod&&(f.kisiler||[]).indexOf(kod)>=0); });
    menuKur(L,bu);
    if(em) yenilikBak(cli||restCli(),bu,kod||("rol:"+em)); /* FORM-YENILIK */
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(calis,300); }); else setTimeout(calis,300);
})();
