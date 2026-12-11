/* FORM-YAZISMA (11.12.2026, Melih): müşteri yazışmaları formdan — tek kaynak app/yazisma.js (form_linkler.js yükler).
   window.ARB_YAZISMA.ac(ydId, blok, proje): YD satırının yazışma penceresi (zincir + yeni mail / yanıt).
   Mail MKB (YD2) / MN (YD1) kendi kutusundan edge musteri-yazisma ile gider (Microsoft Graph); konu etiketi [YDn-id].
   Okuma: tablo tk_yazisma (RLS: satırı görebilen form kullanıcısı). Teklif Hazırlama'da YD seçiliyken sol altta «✉ Yazışmalar». */
(function(){
  if(window.ARB_YAZISMA) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc", FN=SB+"/functions/v1/musteri-yazisma";
  function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function token(){ var best=null;
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  function kisi(){ try{ var m=/\/app\/([^\/]+)\//.exec(location.pathname), k=JSON.parse(localStorage.getItem("arb_kisi_"+(m?m[1]+"/":""))||"null"); return (k&&k.kod)||""; }catch(e){ return ""; } }
  function rest(p){ return fetch(SB+"/rest/v1/"+p,{headers:{apikey:KEY,Authorization:"Bearer "+token()}}).then(function(r){ return r.ok?r.json():[]; }); }
  function fn(b){ return fetch(FN,{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+token()},body:JSON.stringify(b)}).then(function(r){ return r.json().then(function(o){ o.__s=r.status; return o; }); }); }
  var st=document.createElement("style");
  st.textContent="#yz-bg{position:fixed;inset:0;background:rgba(10,20,35,.45);z-index:30000;display:flex;align-items:flex-start;justify-content:center;padding:3vh 2vw;overflow:auto;font-family:'Segoe UI',system-ui,sans-serif}"
   +"#yz{background:#fff;border-radius:12px;box-shadow:0 12px 44px rgba(0,0,0,.3);width:min(1100px,96vw);font-size:13px;color:#1c2430}"
   +"#yz .bas{background:#16324f;color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;gap:10px;align-items:center}#yz .bas b{font-size:15px}"
   +"#yz .bas button{margin-left:auto;font:inherit;font-size:16px;background:#2a4a6b;color:#fff;border:0;border-radius:6px;padding:2px 10px;cursor:pointer}"
   +"#yz .ic{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;padding:12px 16px 16px}@media(max-width:800px){#yz .ic{grid-template-columns:1fr}}"
   +"#yz .ms{border:1px solid #e3e8ee;border-radius:9px;padding:8px 10px;margin-bottom:8px;background:#fafcfe}#yz .ms.giden{background:#eef6ee;border-color:#cfe5d5}"
   +"#yz .ms .ust{display:flex;gap:8px;font-size:11.5px;color:#5a6b7d;margin-bottom:4px}#yz .ms .ust b{color:#16324f}#yz .ms .ust .sag{margin-left:auto}"
   +"#yz .ms .gv{max-height:200px;overflow:auto;font-size:12.5px;white-space:normal}#yz .ms .gv img{max-width:100%}"
   +"#yz .ek a{display:inline-block;margin:4px 6px 0 0;font-size:11.5px;color:#1f4a73}"
   +"#yz label{display:block;font-size:11.5px;font-weight:600;color:#3c4f63;margin:8px 0 3px}#yz input,#yz textarea{width:100%;box-sizing:border-box;font:inherit;padding:7px 9px;border:1px solid #cfd8e2;border-radius:8px}"
   +"#yz .btn{font:inherit;font-weight:600;background:#2e7d54;color:#fff;border:0;border-radius:8px;padding:8px 16px;cursor:pointer;margin-top:10px}#yz .btn:disabled{background:#9aa6b2;cursor:not-allowed}"
   +"#yz .uy{background:#fff7e6;border:1px solid #f3d9a4;color:#7a4b00;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:12.5px}"
   +"#yz .yt{font:inherit;font-size:11px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:10px;padding:1px 8px;cursor:pointer}"
   +"#yz-fab{position:fixed;left:16px;bottom:16px;z-index:9000;font:600 13px 'Segoe UI',system-ui,sans-serif;background:#1f4a73;color:#fff;border:0;border-radius:22px;padding:9px 16px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;display:none}";
  (document.head||document.documentElement).appendChild(st);
  var CUR=null;
  function kapat(){ var b=document.getElementById("yz-bg"); if(b) b.remove(); document.body.style.overflow=""; }
  async function ac(yd,blok,proje){
    yd=+yd; kapat(); CUR={yd:yd,blok:blok,proje:proje,yanit:null};
    var bg=document.createElement("div"); bg.id="yz-bg"; bg.onclick=function(e){ if(e.target===bg||e.target.closest("[data-kapat]")) kapat(); };
    bg.innerHTML='<div id="yz"><div class="bas"><b>Müşteri yazışmaları — '+esc(proje||("#"+yd))+'</b><span style="font-size:12px;color:#cfe0f0">'+esc(blok||"")+' · ['+esc((blok||"YD")+"-"+yd)+']</span><button data-kapat title="Kapat (Esc)">✕</button></div>'
      +'<div class="ic"><div><div style="font-weight:700;color:#16324f;margin-bottom:6px">Yazışma zinciri</div><div data-liste>Yükleniyor…</div></div>'
      +'<div><div style="font-weight:700;color:#16324f;margin-bottom:6px" data-baslik>Yeni mail</div><div data-uy></div>'
      +'<label>Kime</label><input data-to placeholder="ad@firma.com; ikinci@firma.com"><label>Cc</label><input data-cc>'
      +'<label>Konu</label><input data-konu><label>Metin</label><textarea data-metin rows="10"></textarea>'
      +'<label>Ekler (her biri en çok 3 MB)</label><input type="file" data-ek multiple>'
      +'<div style="display:flex;gap:8px;align-items:center"><button class="btn" data-gonder>Gönder</button><button class="yt" data-yeni style="display:none;margin-top:10px">Yanıt yerine yeni mail</button><span data-msg style="font-size:12px;margin-top:10px"></span></div></div></div></div>';
    document.body.appendChild(bg); document.body.style.overflow="hidden";
    document.addEventListener("keydown",function k(e){ if(e.key==="Escape"){ kapat(); document.removeEventListener("keydown",k); } });
    var q=function(s){ return bg.querySelector(s); };
    var row=(await rest("satis_yd_akis?id=eq."+yd+"&select=proje,ilgili_ad,ilgili_mail,blok"))[0]||{};
    if(!CUR.blok) CUR.blok=row.blok; q("[data-to]").value=row.ilgili_mail||""; q("[data-konu]").value=(proje||row.proje||"");
    q("[data-metin]").value=(row.ilgili_ad?(row.ilgili_ad+",\n\n"):"");
    var d=await fn({islem:"durum"}).catch(function(){ return {}; });
    if(!d.hazir){ q("[data-uy]").innerHTML='<div class="uy">Gönderme henüz kapalı: Microsoft 365 uygulama kaydı bilgi işlem firmasında bekliyor. Zincir, bağlantı kurulunca dolmaya başlar.</div>'; q("[data-gonder]").disabled=true; }
    await liste(q);
    q("[data-yeni]").onclick=function(){ CUR.yanit=null; q("[data-baslik]").textContent="Yeni mail"; q("[data-yeni]").style.display="none"; };
    q("[data-gonder]").onclick=async function(){
      var b=q("[data-gonder]"), m=q("[data-msg]"); m.textContent=""; m.style.color="#b40000";
      var to=q("[data-to]").value.split(/[;,\s]+/).filter(Boolean), cc=q("[data-cc]").value.split(/[;,\s]+/).filter(Boolean);
      if(!to.length){ m.textContent="Alıcı yazın."; return; } if(!q("[data-metin]").value.trim()){ m.textContent="Metin boş."; return; }
      var ekler=[], fs=q("[data-ek]").files;
      for(var i=0;i<fs.length;i++){ if(fs[i].size>3*1024*1024){ m.textContent=fs[i].name+" 3 MB'tan büyük."; return; }
        var u8=new Uint8Array(await fs[i].arrayBuffer()), s=""; for(var k=0;k<u8.length;k+=0x8000) s+=String.fromCharCode.apply(null,u8.subarray(k,k+0x8000)); ekler.push({ad:fs[i].name,tip:fs[i].type,b64:btoa(s)}); }
      var html=esc(q("[data-metin]").value).replace(/\n/g,"<br>");
      b.disabled=true; m.style.color="#5a6b7d"; m.textContent="Gönderiliyor…";
      var r=await fn({islem:"gonder",yd:CUR.yd,to:to,cc:cc,konu:q("[data-konu]").value,html:html,ekler:ekler,yanit_graph_id:CUR.yanit,kisi:kisi()}).catch(function(e){ return {error:String(e)}; });
      b.disabled=false; if(!r.ok){ m.style.color="#b40000"; m.textContent=r.hata||r.error||"Gönderilemedi."; return; }
      m.style.color="#1f6b43"; m.textContent="Gönderildi: "+r.konu; q("[data-metin]").value=""; q("[data-ek]").value=""; CUR.yanit=null; q("[data-baslik]").textContent="Yeni mail"; q("[data-yeni]").style.display="none"; await liste(q);
    };
  }
  async function liste(q){
    var L=await rest("tk_yazisma?yd_satir_id=eq."+CUR.yd+"&select=id,yon,kimden,kimden_ad,kime,cc,konu,govde_html,onizleme,ekler,tarih,kaynak,graph_id,gonderen_kisi&order=tarih.desc");
    var el=q("[data-liste]"); if(!L.length){ el.innerHTML='<div style="color:#8a97a4">Henüz kayıtlı yazışma yok.</div>'; return; }
    el.innerHTML=L.map(function(x){ var ek=(x.ekler||[]).map(function(e){ return e.yol?'<a href="#" data-ekyol="'+esc(e.yol)+'">📎 '+esc(e.ad)+'</a>':'<span style="font-size:11.5px;color:#8a97a4">📎 '+esc(e.ad)+' (alınmadı)</span>'; }).join("");
      return '<div class="ms '+(x.yon==="giden"?"giden":"")+'"><div class="ust"><b>'+(x.yon==="giden"?"→ ":"← ")+esc(x.yon==="giden"?(x.kime||[]).join(", "):(x.kimden_ad||x.kimden))+'</b><span>'+esc(x.konu||"")+'</span><span class="sag">'+esc(new Date(x.tarih).toLocaleString("tr-TR"))+(x.kaynak==="outlook"&&x.yon==="giden"?' · Outlook':'')+'</span></div>'
        +'<div class="gv">'+(x.govde_html||esc(x.onizleme||""))+'</div><div class="ek">'+ek+'</div>'
        +(x.yon==="gelen"&&x.graph_id?'<button class="yt" data-yanit="'+esc(x.graph_id)+'" data-konu="'+esc(x.konu||"")+'" data-kimden="'+esc(x.kimden||"")+'" style="margin-top:6px">Yanıtla</button>':'')+'</div>'; }).join("");
    el.querySelectorAll("[data-yanit]").forEach(function(b){ b.onclick=function(){ CUR.yanit=b.dataset.yanit; q("[data-baslik]").textContent="Yanıt"; q("[data-yeni]").style.display="";
      q("[data-to]").value=b.dataset.kimden; var k=b.dataset.konu; q("[data-konu]").value=/^re:/i.test(k)?k:"RE: "+k; q("[data-metin]").focus(); }; });
    el.querySelectorAll("[data-ekyol]").forEach(function(a){ a.onclick=async function(e){ e.preventDefault(); var r=await fn({islem:"ek",yol:a.dataset.ekyol}); if(r.url) window.open(r.url,"_blank"); }; });
  }
  window.ARB_YAZISMA={ac:ac};
  /* Teklif Hazırlama: YD seçiliyken «✉ Yazışmalar» */
  if(/\/app\/soum\//.test(location.pathname)){
    var fab=document.createElement("button"); fab.id="yz-fab"; fab.textContent="✉ Müşteri yazışmaları"; fab.onclick=function(){ try{ var y=ydId(); if(y) ac(y,null,null); }catch(e){} };
    document.addEventListener("DOMContentLoaded",function(){ document.body.appendChild(fab); }); if(document.body) document.body.appendChild(fab);
    setInterval(function(){ var y=null; try{ y=ydId(); }catch(e){} fab.style.display=y?"":"none"; },1500);
  }
})();
