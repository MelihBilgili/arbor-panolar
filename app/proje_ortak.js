/* PROJE-ORTAK (03.12.2026, Melih): tüm pano ve formlarda ortak proje desteği — tek kaynak app/proje_ortak.js
   (form_linkler.js her formda yükler; pano app/index.html kendi <script> etiketiyle yükler).
   1) window.ARB_PROJE.liste(): Projeler formundaki tüm projeler (rpc projeler_liste, PRJ-PGD gruplaması: ERP partları PRJ kökünde tek proje), müşterisiyle.
   2) Proje seçimi: listesi olmayan serbest proje kutularına (data-f/data-k/name/id/placeholder/sütun başlığı «Proje»/«PGD») tüm projeler
      «proje — müşteri» önerisiyle bağlanır (datalist arb-prj-dl). Kayda bağlı özel seçiciler (tutanak, anket, transkript) ve
      data-sap seçicileri dokunulmaz (data-sap seçicileri kendi kodunda ARB_PROJE.liste()'yi ekler).
   3) Bağlantı: tablo hücresinde ya da kutuda Projeler formundaki bir proje adı geçiyorsa yanına ↗ konur; tıklayınca
      Projeler formu o projenin bilgi penceresiyle (?proje=) yeni sekmede açılır. Projeler formunun kendisinde çalışmaz. */
(function(){
  if(window.ARB_PROJE) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc";
  var FORM=/\/app\/[^\/]+\//.test(location.pathname), PRJ_SAYFA=/\/app\/projeler\//.test(location.pathname);
  var HEDEF=(FORM?"../":"")+"projeler/?proje=";
  function anah(s){ return String(s||"").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9]+/g," ").trim(); }
  /* PRJ-PGD ile aynı kurallar (app/projeler) */
  var PART_RE=[/\s*[-–]\s*(\d+\s*\.?\s*part|part\s*\d+|numune[^-–]*|proto(type)?[^-–]*|detay çalışması.*|cp|ilave.*|doğrama|örnek daire.*)\s*$/i,/\s+(\d+\s*\.\s*part|part\s*\d+)\s*$/i];
  function partSil(s){ var t=String(s||"").trim(), o; do{ o=t; PART_RE.forEach(function(re){ t=t.replace(re,"").trim(); }); t=t.replace(/[\s\-–]+$/,""); }while(t!==o&&t); return t||String(s||"").trim(); }
  function prjKok(n){ return String(n||"").trim().replace(/-\d+$/,""); }
  function prjNoAl(r){ var k=r.kaynak, f=r.ref==null?"":String(r.ref).trim(), n="";
    if(k==="ERP · PRJ"||k==="ARGE"||/Şantiye/.test(k)) n=f; else if(k==="ERP · PEM") n=f.split(" · ")[0]; else if(k==="SÖ") n=f.split(" · ")[1]||"";
    return /^PRJ-/.test(n)?n:""; }
  function pgdAd(adlar){ var L=Array.from(adlar).map(function(x){return String(x).trim();}).filter(Boolean); if(!L.length) return ""; if(L.length===1) return partSil(L[0]);
    var p=L[0]; L.forEach(function(x){ var i=0; while(i<p.length&&i<x.length&&p[i].toLocaleLowerCase("tr")===x[i].toLocaleLowerCase("tr")) i++; p=p.slice(0,i); });
    if(L.some(function(x){ return x.length>p.length&&!/[\s\-–]/.test(x[p.length]); })) p=p.replace(/\S*$/,"");
    p=p.replace(/[\s\-–]+$/,""); return p?partSil(p):partSil(L[0]); }
  function token(){ var best=null;
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  var LISTE=null, BEKLE=null, HARITA=new Map();
  function grupla(data){
    var KA=new Map(); data.forEach(function(r){ var pn=prjNoAl(r); if(!pn||!r.proje) return; var k=prjKok(pn); if(!KA.has(k)) KA.set(k,new Set()); KA.get(k).add(r.proje); });
    var KAD=new Map(); KA.forEach(function(s,k){ KAD.set(k,pgdAd(s)); });
    var M=new Map();
    data.forEach(function(r){ if(!r.proje) return; var pn=prjNoAl(r); var ad=pn?KAD.get(prjKok(pn)):partSil(r.proje); var a=anah(ad); if(!a) return;
      var g=M.get(a); if(!g){ g={ad:ad,mus:new Set(),var:new Set()}; M.set(a,g); } if(pn) g.ad=ad;
      if(r.musteri&&!/Şantiye/.test(r.kaynak)) g.mus.add(String(r.musteri).trim()); g.var.add(anah(r.proje)); g.var.add(anah(partSil(r.proje))); g.var.add(a); });
    var out=[]; HARITA=new Map();
    M.forEach(function(g){ var o={ad:g.ad,mus:Array.from(g.mus).filter(Boolean).join(" · ")}; out.push(o); g.var.forEach(function(v){ if(v&&v.length>=3&&!HARITA.has(v)) HARITA.set(v,o); }); });
    out.sort(function(x,y){ return x.ad.localeCompare(y.ad,"tr"); }); return out; }
  function liste(){
    if(LISTE) return Promise.resolve(LISTE); if(BEKLE) return BEKLE;
    try{ var c=JSON.parse(sessionStorage.getItem("arb_prj_liste")||"null"); if(c&&Date.now()-c.t<10*60*1000&&c.d){ LISTE=grupla(c.d); return Promise.resolve(LISTE); } }catch(e){}
    var t=token(); if(!t) return Promise.resolve([]);
    BEKLE=fetch(SB+"/rest/v1/rpc/projeler_liste",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+t,"Content-Type":"application/json"},body:"{}"})
      .then(function(r){ return r.ok?r.json():[]; }).then(function(d){ d=Array.isArray(d)?d:[];
        try{ sessionStorage.setItem("arb_prj_liste",JSON.stringify({t:Date.now(),d:d})); }catch(e){}
        LISTE=grupla(d); BEKLE=null; return LISTE; }).catch(function(){ BEKLE=null; return []; });
    return BEKLE; }
  function bul(ad){ var a=anah(ad); if(!a||a.length<3) return null; return HARITA.get(a)||HARITA.get(anah(partSil(ad)))||null; }
  function url(ad){ var o=bul(ad); return HEDEF+encodeURIComponent(o?o.ad:String(ad||"").trim()); }
  window.ARB_PROJE={liste:liste,bul:bul,url:url,anah:anah};
  if(PRJ_SAYFA) return;
  var st=document.createElement("style");
  st.textContent="a.arb-pg{display:inline-block;margin-left:3px;color:#2a6db5;text-decoration:none;font-size:10px;line-height:1;vertical-align:super;cursor:pointer;opacity:.55}"
   +"a.arb-pg:hover{opacity:1}a.arb-pg::after{content:'\\2197'}";
  (document.head||document.documentElement).appendChild(st);
  function dlKur(L){ var dl=document.getElementById("arb-prj-dl"); if(dl) return;
    dl=document.createElement("datalist"); dl.id="arb-prj-dl";
    dl.innerHTML=L.map(function(p){ var e=function(s){ return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); };
      return '<option value="'+e(p.ad)+'" label="'+e(p.mus?p.ad+" — "+p.mus:p.ad)+'"></option>'; }).join("");
    document.body.appendChild(dl); }
  var PRJ_KEY=/^(proje|proje_adi|pgd|proje_ad)$/i;
  function sutunBasligi(el){ var td=el.closest&&el.closest("td"); if(!td) return ""; var tb=td.closest("table"); if(!tb) return "";
    var i=Array.prototype.indexOf.call(td.parentNode.children,td), th=tb.querySelector("thead tr:last-child");
    var h=th&&th.children[i]; return h?h.textContent.trim():""; }
  function projeKutusu(inp){
    if(inp.type&&!/^(text|search|)$/.test(inp.type)) return false;
    if(inp.hasAttribute("data-sap")||inp.readOnly||inp.disabled) return false;
    var k=inp.getAttribute("data-f")||inp.getAttribute("data-k")||inp.name||"";
    if(PRJ_KEY.test(k)) return true;
    if(/(^|[_-])(proje|pgd)([_-]|$)/i.test(inp.id||"")&&!/ara|q$|filtre|search/i.test(inp.id||"")) return true;
    var ph=inp.getAttribute("placeholder")||""; if(/^(proje adı|proje seç|pgd)/i.test(ph)) return true;
    return /^(proje|pgd|proje adı)\b/i.test(sutunBasligi(inp));
  }
  function ikon(ad){ var a=document.createElement("a"); a.className="arb-pg"; a.href=url(ad); a.target="_blank"; a.rel="noopener";
    a.title="Proje bilgileri — Projeler formunda aç ("+(bul(ad)||{ad:ad}).ad+")";
    a.addEventListener("click",function(e){ e.stopPropagation(); },true); a.addEventListener("mousedown",function(e){ e.stopPropagation(); },true); return a; }
  function hucre(el){ /* yalnız metin içeren (ya da yalnız bizim ikonumuzu taşıyan) yaprak öğe */
    for(var c=el.firstElementChild;c;c=c.nextElementSibling) if(!c.classList.contains("arb-pg")) return false; return true; }
  var ATLA=".psel-bg, #pd-bg, datalist, select, option, script, style, thead, button, .arb-pg";
  function tara(){
    if(!LISTE||!LISTE.length) return;
    var dl=false;
    document.querySelectorAll("input:not([type]),input[type=text],input[type=search]").forEach(function(inp){
      if(inp.closest(".psel-bg")) return;
      if(!inp.__arbPk){ inp.__arbPk=1; if(projeKutusu(inp)&&!inp.getAttribute("list")){ inp.setAttribute("list","arb-prj-dl"); inp.setAttribute("autocomplete","off"); dl=true; } }
      if(inp.getAttribute("list")==="arb-prj-dl") dl=true;
      var nx=inp.nextElementSibling, o=bul(inp.value);
      if(o&&!(nx&&nx.classList.contains("arb-pg"))) inp.insertAdjacentElement("afterend",ikon(inp.value));
      else if(nx&&nx.classList.contains("arb-pg")){ if(!o) nx.remove(); else nx.href=url(inp.value); }
    });
    if(dl) dlKur(LISTE);
    document.querySelectorAll("td, td span, td b, td strong, td div").forEach(function(el){
      if(el.closest(ATLA)) return; if(!hucre(el)) return;
      var t=el.textContent.trim(), son=el.lastElementChild&&el.lastElementChild.classList.contains("arb-pg")?el.lastElementChild:null;
      if(el.__arbT===t&&(!!son===!!el.__arbO)) return; el.__arbT=t;
      var o=(t.length>=3&&t.length<=140)?bul(t):null; el.__arbO=!!o;
      if(o&&!son) el.appendChild(ikon(t)); else if(!o&&son) son.remove(); else if(o&&son) son.href=url(t);
    });
  }
  var TM=null; function planla(){ clearTimeout(TM); TM=setTimeout(function(){ try{ tara(); }catch(e){} },500); }
  function basla(){
    liste().then(function(L){ if(!L.length){ setTimeout(basla,15000); return; } tara();
      new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var n=ms[i].target; if(!(n&&n.classList&&n.classList.contains("arb-pg"))){ planla(); return; } } })
        .observe(document.body,{childList:true,subtree:true,characterData:true});
      document.addEventListener("change",planla,true); });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(basla,800); }); else setTimeout(basla,800);
})();
