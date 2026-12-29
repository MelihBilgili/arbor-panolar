/* SOUM-261229-CLAUDE-CIZIM (29.12.2026, Melih): «PenCAD'den rapor üret»in solundaki düğme. Claude'un projeye önceden hazırladığı Pencad çizimlerini listeler;
   «Forma al» sipariş numarasını yazıp PenCAD raporunu üretir (index.html pcApiUret). Liste: rpc tk_claude_cizim(p_yd) — tk_on_cizim + gölge çizimler. Yazma yapmaz. */
(function(){
  "use strict";
  var X=null, N=0, KAT="cc-kutu";
  function E(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function tar(t){ var d=new Date(t); return t&&!isNaN(d)?d.toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):""; }
  var DRM={sirada:["Sırada — henüz çizilmedi","#7a5c00"],ciziliyor:["Çiziliyor","#7a5c00"],hazir:["Hazır","#1d6b34"],cizilemedi:["Çizilemedi","#a32020"],birim:["Birim Pencad'de çizmiş","#4a5a6a"]};
  /* saf: sınanabilir satır metni */
  function satir(r,yd){ var d=DRM[r.durum]||[r.durum||"",""], kendi=String(r.yd_satir_id)===String(yd), al=!!r.siparis_no&&r.teklif_var===true;
    var b=(r.siparis_no?'<b>Pencad '+E(r.siparis_no)+'</b>':'<b>'+E(r.proje||"Çizim")+'</b>')+(kendi?"":' <span style="color:#a35a00">önceki satır '+E(r.proje_no||("#"+r.yd_satir_id))+'</span>')+' · <span style="color:'+d[1]+'">'+E(d[0])+'</span>';
    var a=[]; if(r.poz_adet) a.push(E(r.poz_adet)+" poz"); if(r.urun_adet) a.push(E(r.urun_adet)+" adet"); if(r.cizildi_at) a.push(E(tar(r.cizildi_at)));
    if(r.eski) a.push('<span style="color:#a32020">çizimden sonra değer düzeltildi, çizim güncellenecek</span>');
    if(r.siparis_no&&!al) a.push("Pencad teklifi henüz oluşturulmadı; yalnız Pencad'de açılabilir");
    return '<div style="padding:9px 0;border-top:1px solid #e3e8ee"><div>'+b+'</div>'+(a.length?'<div style="color:#55626f;margin-top:2px">'+a.join(" · ")+'</div>':"")+(r.not_?'<div style="white-space:pre-wrap;margin-top:4px;max-height:130px;overflow:auto">'+E(r.not_)+'</div>':"")
      +(r.siparis_no?'<div style="margin-top:7px;display:flex;gap:8px;flex-wrap:wrap">'+(al?'<button type="button" class="btn" data-ccal="'+E(r.siparis_no)+'">Forma al</button>':"")+'<button type="button" class="btn2" data-ccac="'+E(r.siparis_no)+'">Pencad\'de aç</button></div>':"")+'</div>'; }
  function kapat(){ var k=document.getElementById(KAT); if(k) k.remove(); document.removeEventListener("keydown",esc); }
  function esc(e){ if(e.key==="Escape") kapat(); }
  function goster(h){ kapat(); var k=document.createElement("div"); k.id=KAT; k.style.cssText="position:fixed;inset:0;background:rgba(15,30,45,.35);z-index:9998;display:flex;align-items:flex-start;justify-content:center;padding:70px 12px 12px";
    k.innerHTML='<div role="dialog" aria-label="Claude\'un Pencad çizimleri" style="background:#fff;border-radius:10px;max-width:620px;width:100%;max-height:calc(100vh - 100px);overflow:auto;padding:16px 18px;box-shadow:0 10px 40px rgba(0,0,0,.25);font-size:13.5px"><div style="display:flex;justify-content:space-between;gap:10px;font-size:15px"><span>Claude\'un Pencad çizimleri</span><button type="button" data-cckapat style="border:0;background:none;font-size:18px;line-height:1;cursor:pointer" aria-label="Kapat">✕</button></div>'+h+'</div>';
    document.body.appendChild(k); document.addEventListener("keydown",esc);
    k.addEventListener("click",function(e){ if(e.target===k||e.target.closest("[data-cckapat]")){ kapat(); return; }
      var a=e.target.closest("[data-ccal]"), p=e.target.closest("[data-ccac]");
      if(p){ var no=p.dataset.ccac; try{ navigator.clipboard.writeText(no); }catch(_e){} window.open("https://pencad.net/tr-TR/order?mdl=832","_blank","noopener"); X.durum("Pencad sipariş listesi açıldı; <b>"+E(no)+"</b> numarası panoya kopyalandı, arama kutusuna yapıştırınız.","ok"); return; }
      if(a){ if(X.kilitli()){ alert("Müşteriye gönderilmiş teklife rapor alınamaz."); return; } if(X.S.poz&&X.S.poz.length&&!confirm("Formdaki pozlar Pencad "+a.dataset.ccal+" raporuyla yenilenecek. Devam edilsin mi?")) return; kapat(); X.al(a.dataset.ccal); } }); }
  async function ac(){ var yd=X.ydId(); if(!yd){ X.durum("Önce projeyi seçiniz.","hata"); return; } var b=X.$("btnClaudeCizim"); if(b) b.disabled=true;
    try{ var r=await X.sb().rpc("tk_claude_cizim",{p_yd:+yd}); if(r.error) throw r.error; var L=Array.isArray(r.data)?r.data:[];
      goster(L.length?L.map(function(x){ return satir(x,yd); }).join(""):'<p>Bu proje için hazırlanmış Pencad çizimi yok.</p>'); }
    catch(e){ X.durum("Claude'un çizimleri okunamadı: "+E(e.message||e),"hata"); } finally{ if(b) b.disabled=false; } }
  /* proje değişince düğmede hazır çizim sayısı */
  async function say(){ var b=X.$("btnClaudeCizim"); if(!b) return; var yd=X.ydId(), n=++N; b.textContent="Claude'un çizimi"; b.dataset.yd=yd||""; if(!yd) return;
    try{ var r=await X.sb().rpc("tk_claude_cizim",{p_yd:+yd}); if(n!==N||r.error||!Array.isArray(r.data)) return; var h=r.data.filter(function(x){ return x.durum==="hazir"; }).length; b.textContent="Claude'un çizimi"+(h?" ("+h+")":""); }catch(e){} }
  window.CCZ={kur:function(x){ X=x; var b=X.$("btnClaudeCizim"); if(!b) return; b.onclick=ac; setInterval(function(){ if(!document.hidden&&String(X.ydId()||"")!==String(b.dataset.yd||"")) say(); },1500); },satir:satir};
})();
