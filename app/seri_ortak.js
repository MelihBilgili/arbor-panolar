/* SERI-ORTAK (11.12.2026, Melih): tüm pano ve formlarda ortak seri desteği — tek kaynak app/seri_ortak.js
   (form_linkler.js her formda yükler; pano app/index.html kendi <script> etiketiyle yükler).
   1) window.ARB_SERI.liste(): Seriler formundaki seriler (rpc seriler_liste: kod, aile, tür, açılım, malzeme, maks. cam, Pencad sistemi).
      window.ARB_SERI.bul("78t Side Hung") → satır (önce tam ad, sonra ilk kelime); diğer formlar seri bilgisini buradan okur.
   2) Bağlantı: tablo hücresinin metni bir seri adıysa (ör. 68s, 78a Side Hung) yanına ↗ konur; tıklayınca Seriler formu
      o serinin penceresiyle (?seri=) yeni sekmede açılır. Seriler formunun kendisinde çalışmaz. */
(function(){
  if(window.ARB_SERI) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc";
  var FORM=/\/app\/[^\/]+\//.test(location.pathname), SAYFA=/\/app\/seriler\//.test(location.pathname);
  var HEDEF=(FORM?"../":"")+"seriler/?seri=";
  function anah(s){ return String(s||"").toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/\s+/g," ").trim(); }
  function token(){ var best=null;
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  var LISTE=null, BEKLE=null, HARITA=new Map();
  function kur(d){ HARITA=new Map(); d.forEach(function(r){ HARITA.set(anah(r.kod),r); }); d.forEach(function(r){ var b=anah(r.kod).split(" ")[0]; if(!HARITA.has(b)) HARITA.set(b,r); }); return d; }
  function liste(){
    if(LISTE) return Promise.resolve(LISTE); if(BEKLE) return BEKLE;
    try{ var c=JSON.parse(sessionStorage.getItem("arb_seri_liste")||"null"); if(c&&Date.now()-c.t<10*60*1000&&c.d){ LISTE=kur(c.d); return Promise.resolve(LISTE); } }catch(e){}
    var t=token(); if(!t) return Promise.resolve([]);
    BEKLE=fetch(SB+"/rest/v1/rpc/seriler_liste",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+t,"Content-Type":"application/json"},body:"{}"})
      .then(function(r){ return r.ok?r.json():[]; }).then(function(d){ d=Array.isArray(d)?d:[];
        try{ sessionStorage.setItem("arb_seri_liste",JSON.stringify({t:Date.now(),d:d})); }catch(e){}
        LISTE=kur(d); BEKLE=null; return LISTE; }).catch(function(){ BEKLE=null; return []; });
    return BEKLE; }
  function bul(s){ var a=anah(s); if(!a) return null; return HARITA.get(a)||HARITA.get(a.replace(/\s*(door|kapı|kapi)$/,""))||null; }
  function tam(s){ return HARITA.get(anah(s))||null; }
  function url(s){ var o=bul(s); return HEDEF+encodeURIComponent(o?o.kod:String(s||"").trim()); }
  window.ARB_SERI={liste:liste,bul:bul,url:url};
  if(SAYFA) return;
  var st=document.createElement("style");
  st.textContent="a.arb-sr{display:inline-block;margin-left:3px;color:#7a3db5;text-decoration:none;font-size:10px;line-height:1;vertical-align:super;cursor:pointer;opacity:.55}"
   +"a.arb-sr:hover{opacity:1}a.arb-sr::after{content:'\\2197'}";
  (document.head||document.documentElement).appendChild(st);
  function ikon(s){ var a=document.createElement("a"); a.className="arb-sr"; a.href=url(s); a.target="_blank"; a.rel="noopener";
    a.title="Seri bilgileri — Seriler formunda aç ("+(bul(s)||{kod:s}).kod+")";
    a.addEventListener("click",function(e){ e.stopPropagation(); },true); a.addEventListener("mousedown",function(e){ e.stopPropagation(); },true); return a; }
  function yaprak(el){ for(var c=el.firstElementChild;c;c=c.nextElementSibling) if(!c.classList.contains("arb-sr")&&!c.classList.contains("arb-pg")) return false; return true; }
  var ATLA="#pd-bg, datalist, select, option, script, style, thead, button, .arb-sr, .arb-pg";
  function tara(){
    if(!LISTE||!LISTE.length) return;
    document.querySelectorAll("td, td span, td b, td strong, td div").forEach(function(el){
      if(el.closest(ATLA)||!yaprak(el)) return;
      var son=null; for(var c=el.firstElementChild;c;c=c.nextElementSibling) if(c.classList.contains("arb-sr")) son=c;
      var t=(son?el.textContent.replace(son.textContent,""):el.textContent).trim();
      if(el.__arbS===t&&(!!son===!!el.__arbSo)) return; el.__arbS=t;
      var o=(t.length>=2&&t.length<=30)?tam(t):null; el.__arbSo=!!o;
      if(o&&!son) el.appendChild(ikon(t)); else if(!o&&son) son.remove();
    });
  }
  var TM=null; function planla(){ clearTimeout(TM); TM=setTimeout(function(){ try{ tara(); }catch(e){} },600); }
  function basla(){
    liste().then(function(L){ if(!L.length){ setTimeout(basla,15000); return; } tara();
      new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var n=ms[i].target; if(!(n&&n.classList&&(n.classList.contains("arb-sr")||n.classList.contains("arb-pg")))){ planla(); return; } } })
        .observe(document.body,{childList:true,subtree:true,characterData:true}); });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(basla,900); }); else setTimeout(basla,900);
})();
