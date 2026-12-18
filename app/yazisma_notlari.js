/* YAZISMA-PROJE + YAZISMA-URETIM-NOTU (14.12.2026, Melih): projenin (aynı adlı tüm YD satırları) yazışmaları ve
   yazışmalardan çıkarılan, üretimi ilgilendiren «yazışma notları».
   window.ARB_YNOT.panel(el, proje, {yazisma:true}) — kutuya çizer (Projeler penceresi, PGD Hazırlık)
   window.ARB_YNOT.ac(proje)                          — pencere (Teklif Hazırlama «📝 Yazışma notları»)
   window.ARB_YNOT.notlar(proje)                      — {notlar, mail_sayisi, guncelleme} (PGD Excel eki için)
   CEVIRI (17.12.2026, Melih): açılan mailde «🌐 Türkçe», eklerde 🌐 (app/ceviri.js).
   Veri: rpc yazisma_proje_durum / yazisma_proje_liste, tablo yazisma_uretim_notu; not eskiyse edge musteri-yazisma islem:uretim_notu (Claude). */
(function(){
  if(window.ARB_YNOT) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc", FN=SB+"/functions/v1/musteri-yazisma";
  function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function token(){ var best=null;
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  function H(){ return {apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"}; }
  async function rpc(f,b){ var r=await fetch(SB+"/rest/v1/rpc/"+f,{method:"POST",headers:H(),body:JSON.stringify(b||{})}); var t=await r.text(); if(!r.ok) throw new Error(t.slice(0,200)); return t?JSON.parse(t):null; }
  async function rest(p){ var r=await fetch(SB+"/rest/v1/"+p,{headers:H()}); return r.ok?r.json():[]; }
  async function fn(b){ var r=await fetch(FN,{method:"POST",headers:H(),body:JSON.stringify(b)}); var o=await r.json().catch(function(){return {};}); if(!r.ok) throw new Error(o.error||("HTTP "+r.status)); return o; }
  function trT(d){ if(!d) return ""; var x=new Date(d); return isNaN(x)?String(d):x.toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul"}); }
  function trTS(d){ if(!d) return ""; var x=new Date(d); return isNaN(x)?String(d):x.toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",year:"2-digit",hour:"2-digit",minute:"2-digit"}); }
  var KAT=["Ürün nitelikleri","Planlama / termin","Montaj / şantiye","Numune / onay","Diğer"];
  var st=document.createElement("style");
  st.textContent=".ynot{font:13px 'Segoe UI',system-ui,sans-serif;color:#1c2430}.ynot h5{margin:10px 0 4px;font-size:12.5px;color:#16324f;text-transform:none}"
   +".ynot .nt{display:flex;gap:8px;padding:3px 0;border-bottom:1px dotted #e3e8ee}.ynot .nt .tr{flex:0 0 74px;color:#6a7888;font-size:11.5px}.ynot .nt .mz{flex:1}"
   +".ynot .nt a{color:#1f4a73;cursor:pointer;font-size:11px;margin-left:4px}.ynot .ust{display:flex;gap:10px;align-items:center;font-size:11.5px;color:#5a6b7d;margin-bottom:4px}"
   +".ynot .ust button{font:inherit;font-size:11.5px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:10px;padding:1px 9px;cursor:pointer;margin-left:auto}"
   +".ynot .yk{border:1px solid #e3e8ee;border-radius:8px;margin:4px 0;background:#fafcfe}.ynot .yk.giden{background:#eef6ee;border-color:#cfe5d5}"
   +".ynot .yk .bs{display:flex;gap:8px;padding:5px 9px;cursor:pointer;font-size:12px}.ynot .yk .bs b{color:#16324f}.ynot .yk .bs .sg{margin-left:auto;color:#6a7888;white-space:nowrap}"
   +".ynot .yk .on{padding:0 9px 6px;color:#4a5866;font-size:12px}.ynot .yk iframe{width:100%;height:340px;border:0;border-top:1px solid #e3e8ee;background:#fff}"
   +".ynot .ek{font-size:11px;color:#5a6b7d;padding:0 9px 6px}.ynot .bos{color:#7b8794;font-style:italic;padding:4px 0}.ynot .uy{color:#9a5b00}"
   +"#ynot-bg{position:fixed;inset:0;background:rgba(10,20,35,.45);z-index:30001;display:flex;align-items:flex-start;justify-content:center;padding:3vh 2vw;overflow:auto}"
   +"#ynot-w{background:#fff;border-radius:12px;box-shadow:0 12px 44px rgba(0,0,0,.3);width:min(1000px,96vw)}#ynot-w .bas{background:#16324f;color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;align-items:center;gap:10px}"
   +"#ynot-w .bas button{margin-left:auto;font:inherit;font-size:16px;background:#2a4a6b;color:#fff;border:0;border-radius:6px;padding:2px 10px;cursor:pointer}#ynot-w .ic{padding:10px 16px 16px}"
   +"#ynot-fab{position:fixed;left:16px;bottom:60px;z-index:9000;font:600 13px 'Segoe UI',system-ui,sans-serif;background:#5b3f8a;color:#fff;border:0;border-radius:22px;padding:9px 16px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;display:none}";
  (document.head||document.documentElement).appendChild(st);

  /* not eskiyse (yeni mail geldiyse) yeniden üret; yoksa kayıtlıyı ver */
  async function notlar(proje, zorla){
    var D=(await rpc("yazisma_proje_durum",{p_ad:proje})||[])[0]||{};
    var kayit=(await rest("yazisma_uretim_notu?anahtar=eq."+encodeURIComponent(D.anahtar||"")+"&select=notlar,mail_sayisi,guncelleme,hata"))[0]||null;
    var eski=!kayit || kayit.mail_sayisi!==(D.mail_sayisi||0);
    if((eski||zorla) && (D.mail_sayisi||0)>0){ var o=await fn({islem:"uretim_notu",ad:proje}); return {notlar:o.notlar||[],mail_sayisi:o.mail_sayisi,guncelleme:new Date().toISOString(),yeni:true}; }
    return {notlar:(kayit&&kayit.notlar)||[],mail_sayisi:D.mail_sayisi||0,guncelleme:kayit&&kayit.guncelleme,hata:kayit&&kayit.hata};
  }
  function notHTML(N){
    if(!N.mail_sayisi) return '<div class="bos">Bu projeye bağlı yazışma yok.</div>';
    if(!N.notlar.length) return '<div class="bos">Yazışmalarda üretimi ilgilendiren not bulunmadı.'+(N.hata?' <span class="uy">('+esc(N.hata)+')</span>':'')+'</div>';
    var G={}; N.notlar.forEach(function(n){ var k=KAT.indexOf(n.kategori)>=0?n.kategori:"Diğer"; (G[k]=G[k]||[]).push(n); });
    return KAT.filter(function(k){ return G[k]; }).map(function(k){ return '<h5>'+esc(k)+' ('+G[k].length+')</h5>'+G[k].map(function(n){
      return '<div class="nt"><span class="tr">'+esc(n.tarih?trT(n.tarih):"")+'</span><span class="mz">'+esc(n.not)+(n.mail_id?'<a data-mail="'+esc(n.mail_id)+'" title="Kaynak maili göster">✉</a>':'')+'</span></div>'; }).join(""); }).join("");
  }
  function mailHTML(L){
    if(!L.length) return '<div class="bos">Bu projeye bağlı yazışma yok.</div>';
    return L.map(function(m){ var ek=(m.ekler||[]).map(function(e,i){ return e&&e.ad?{ad:e.ad,i:i,cid:e.cid}:null; }).filter(Boolean);
      return '<div class="yk '+(m.yon==="giden"?"giden":"")+'" data-id="'+m.id+'"><div class="bs"><span>'+(m.yon==="giden"?"↗":"↙")+'</span><b>'+esc(m.yon==="giden"?(m.kimden||""):(m.kimden_ad||m.kimden||""))+'</b><span>'+esc(m.konu||"(konusuz)")+'</span><span class="sg">'+esc(m.blok)+" "+(window.ARB_YDNO?ARB_YDNO.html(m.yd_satir_id):'#'+m.yd_satir_id)+' · '+esc(trTS(m.tarih))+'</span></div>'
        +'<div class="on">'+esc((m.yon==="giden"?"Kime: "+(m.kime||[]).join(", ")+" · ":"")+(m.onizleme||"").slice(0,220))+'</div>'
        +(ek.length?'<div class="ek">📎 '+ek.map(function(e){ return esc(e.ad)+(window.ARB_CEVIRI&&!e.cid?ARB_CEVIRI.ek(m.id,e.i,e.ad):""); }).join(" · ")+'</div>':'')+'</div>'; }).join("");
  }
  /* kutuya çiz: notlar + (istenirse) yazışmalar */
  async function panel(el, proje, o){ o=o||{}; if(!el||!proje) return;
    el.classList.add("ynot");
    el.innerHTML='<div class="ust"><b style="color:#16324f;font-size:13px">📝 Yazışma notları (üretim)</b><span class="bil"></span><button data-yn="taze" title="Yazışmalardan yeniden çıkar">↻ Yeniden çıkar</button></div><div class="nb">Yükleniyor…</div>'
      +(o.yazisma?'<div class="ust" style="margin-top:12px"><b style="color:#16324f;font-size:13px">✉ Proje yazışmaları</b><span class="ys"></span></div><div class="yb">Yükleniyor…</div>':'');
    var L=[];
    async function notCiz(zorla){ var nb=el.querySelector(".nb"); nb.innerHTML=zorla?"Yazışmalar okunuyor, notlar çıkarılıyor (1 dk kadar sürebilir)…":nb.innerHTML;
      try{ var N=await notlar(proje,zorla); nb.innerHTML=notHTML(N); el.querySelector(".bil").textContent=N.mail_sayisi?(N.mail_sayisi+" mailden · "+(N.guncelleme?trTS(N.guncelleme):"")):""; }
      catch(e){ nb.innerHTML='<div class="bos uy">Notlar alınamadı: '+esc(e.message||e)+'</div>'; } }
    el.querySelector('[data-yn="taze"]').onclick=function(ev){ ev.stopPropagation(); notCiz(true); };
    el.addEventListener("click",function(ev){
      var a=ev.target.closest&&ev.target.closest("a[data-mail]"); if(a){ ev.stopPropagation(); mailGoster(+a.dataset.mail); return; }
      var b=ev.target.closest&&ev.target.closest(".yk .bs"); if(b){ ev.stopPropagation(); acKapa(b.parentNode); } });
    function acKapa(k){ var f=k.querySelector("iframe"); if(f){ f.remove(); var cb=k.querySelector("[data-cvb]"); if(cb) cb.remove(); return; } var m=L.find(function(x){ return x.id===+k.dataset.id; }); if(!m) return;
      f=document.createElement("iframe"); f.setAttribute("sandbox",""); f.srcdoc='<meta charset="utf-8"><base target="_blank"><style>body{font:13px Segoe UI,system-ui,sans-serif;margin:8px}img{max-width:100%}</style>'+(m.govde_html||esc(m.onizleme||""));
      if(window.ARB_CEVIRI){ var as=f.srcdoc, tr=null, bt=document.createElement("button"); bt.type="button"; bt.setAttribute("data-cvb",""); bt.textContent="🌐 Türkçe"; bt.style.cssText="font:inherit;font-size:11.5px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:10px;padding:1px 9px;cursor:pointer;margin:0 9px 6px";
        bt.onclick=async function(ev){ ev.stopPropagation(); if(tr&&f.srcdoc===tr){ f.srcdoc=as; bt.textContent="🌐 Türkçe"; return; } if(!tr){ bt.disabled=true; bt.textContent="Çevriliyor…"; try{ tr=await ARB_CEVIRI.html(as); }catch(e){ bt.textContent="🌐 Yeniden dene"; bt.title="Çevrilemedi: "+(e.message||e); bt.disabled=false; return; } bt.disabled=false; } f.srcdoc=tr; bt.textContent="↩ Orijinal"; };
        k.appendChild(bt); }
      k.appendChild(f); }
    async function mailGoster(id){ if(!L.length){ try{ L=await rpc("yazisma_proje_liste",{p_ad:proje})||[]; }catch(e){} }
      var m=L.find(function(x){ return x.id===id; }); if(!m) return;
      var yb=el.querySelector(".yb"); if(yb){ var k=yb.querySelector('.yk[data-id="'+id+'"]'); if(k){ if(!k.querySelector("iframe")) acKapa(k); k.scrollIntoView({behavior:"smooth",block:"center"}); return; } }
      var w=window.open("","_blank"); if(w){ w.document.write('<meta charset="utf-8"><title>'+esc(m.konu||"")+'</title><div style="font:13px Segoe UI,system-ui,sans-serif"><b>'+esc(m.konu||"")+'</b><br>'+esc(m.kimden||"")+' · '+esc(trTS(m.tarih))+' <button id="cvb">🌐 Türkçe</button><hr></div><div id="cvg">'+(m.govde_html||esc(m.onizleme||""))+'</div>'); w.document.close(); var cb=w.document.getElementById("cvb"); if(cb){ if(window.ARB_CEVIRI) cb.onclick=function(){ ARB_CEVIRI.kap(w.document.getElementById("cvg"),cb); }; else cb.remove(); } } }
    var is=[notCiz(false)];
    if(o.yazisma) is.push((async function(){ var yb=el.querySelector(".yb");
      try{ L=await rpc("yazisma_proje_liste",{p_ad:proje})||[]; yb.innerHTML=mailHTML(L); el.querySelector(".ys").textContent=L.length?(L.length+" mail · tıklayınca açılır"):""; }
      catch(e){ yb.innerHTML='<div class="bos uy">Yazışmalar alınamadı: '+esc(e.message||e)+'</div>'; } })());
    await Promise.all(is);
  }
  function ac(proje){ if(!proje) return;
    var bg=document.getElementById("ynot-bg"); if(bg) bg.remove();
    bg=document.createElement("div"); bg.id="ynot-bg"; bg.innerHTML='<div id="ynot-w"><div class="bas"><b>📝 Yazışma notları — '+esc(proje)+'</b><button data-kapat title="Kapat (Esc)">✕</button></div><div class="ic"></div></div>';
    bg.onclick=function(e){ if(e.target===bg||(e.target.closest&&e.target.closest("[data-kapat]"))) bg.remove(); };
    document.addEventListener("keydown",function k(e){ if(e.key==="Escape"){ bg.remove(); document.removeEventListener("keydown",k); } });
    document.body.appendChild(bg); panel(bg.querySelector(".ic"),proje,{yazisma:true}); }
  window.ARB_YNOT={panel:panel,ac:ac,notlar:notlar,KAT:KAT};

  /* Teklif Hazırlama: YD seçiliyken sol altta «📝 Yazışma notları» (✉ Proje yazışmaları'nın üstünde) */
  if(/\/app\/soum\//.test(location.pathname)){
    var fab=document.createElement("button"); fab.id="ynot-fab"; fab.textContent="📝 Yazışma notları";
    async function soumProje(){ var y=null; try{ y=ydId(); }catch(e){} if(!y) return null;
      if(soumProje.y===y&&soumProje.p) return soumProje.p;
      var r=await rest("satis_yd_akis?id=eq."+(+y)+"&select=proje"); var p=(r[0]&&r[0].proje)||((document.getElementById("f_proje")||{}).value)||null;
      soumProje.y=y; soumProje.p=p; return p; }
    fab.onclick=async function(){ var p=await soumProje(); if(p) ac(p); };
    var tak=function(){ if(document.body&&!fab.parentNode) document.body.appendChild(fab); }; tak(); document.addEventListener("DOMContentLoaded",tak);
    setInterval(function(){ var y=null; try{ y=ydId(); }catch(e){} fab.style.display=y?"":"none"; },1500);
  }
})();
