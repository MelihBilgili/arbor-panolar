/* MASRAF-AKIS (28.12.2026, Melih): MK'nin mailleriyle yürüyen masraf / tek seferlik ödeme / kasa icmali akışı formlarda — ortak betik (kaynak kod/masraf.js)
   Akış: kişi ya da MK satırı fişle girer → MK ay bitince «Onaya gönder» → Giriş «Masraf Onayı Ver» → ÖB «Ödenecek Masraflar» (dekont) → kapanır.
   Veri yalnız rpc: masraf_liste / masraf_kaydet / masraf_gonder / masraf_karar / masraf_odendi · odeme_talep_* · kasa_* (kasa yalnız MK + MB). Depo: özel "masraf-fis".
   Yerler: #masraf-kisi (YD şantiye 1.1–1.4, MY) · #masraf-mk (MK Faaliyet) · #masraf-ob (ÖB Faaliyet) · MASRAF.giris(düğme,sb) (Giriş panosu). */
(function(){
  if(window.MASRAF) return;
  var BK="masraf-fis", AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  var TUR={deplacement:"Ulaşım / konaklama",reception:"Yemek / ağırlama",fourniture:"Malzeme",postaux:"Posta / telefon",autres:"Diğer"};
  var DUR={acik:"Açık",onayda:"Melih Bey'in onayında",onaylandi:"Onaylandı, ödenecek",odendi:"Ödendi"};
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function eu(v){ return v==null||v===""?"–":(+v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €"; }
  function ay(d){ return AY[+d.slice(5,7)-1]+" "+d.slice(0,4); }
  function fd(d){ d=String(d||"").slice(0,10); return d?d.split("-").reverse().join("."):""; }
  function sayi(s){ s=String(s==null?"":s).replace(/[^0-9,.\-]/g,""); if(!s) return null; if(s.indexOf(",")>-1) s=s.replace(/\./g,"").replace(",","."); var v=parseFloat(s); return isNaN(v)?null:v; }
  function bugun(){ var d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function top(L){ return L.reduce(function(a,s){ return a+(+s.ttc); },0); }
  function stil(){
    if(document.getElementById("msr-css")) return; var s=document.createElement("style"); s.id="msr-css";
    s.textContent=".msr{background:#fff;border:1px solid #dde3ea;border-radius:10px;margin:0 0 16px;overflow:hidden;font-family:'Segoe UI',system-ui,sans-serif;font-size:13px;color:#1c2430}"
    +".msr [hidden]{display:none!important}"
    +".msr>h2{font-size:14px;margin:0;padding:10px 14px;color:#fff;background:#16324f;cursor:pointer;user-select:none}.msr>h2:before{content:'▸ '}.msr.acik>h2:before{content:'▾ '}.msr>h2 .c{font-weight:400;font-size:12px;color:#cfe0f0;margin-left:6px}.msr>h2 .u{background:#c62828;border-radius:9px;padding:1px 9px;font-size:12px;margin-left:8px}"
    +".msr>.ic{display:none;padding:12px 14px}.msr.acik>.ic{display:block}"
    +".msr .fr{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;background:#f4f8fc;border:1px solid #d3e0ee;border-radius:8px;padding:10px;margin:0 0 12px}"
    +".msr label{font-size:12px;color:#5a6b7d;display:block}.msr input,.msr select,.msr textarea,#msrPop input,#msrPop textarea{display:block;font:inherit;font-size:13px;color:#1c2430;background:#fff;border:1px solid #cdd6df;border-radius:6px;padding:6px 8px;margin-top:3px;box-sizing:border-box;max-width:100%}"
    +".msr button,#msrPop button.b{border:0;border-radius:8px;padding:8px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:#2e7d54;color:#fff}.msr button.s,#msrPop button.s{background:#e3edf7;color:#16324f;font-weight:600;padding:5px 10px}.msr button.k,#msrPop button.k{background:#b23a2e}.msr button:disabled,#msrPop button:disabled{opacity:.5;cursor:default}"
    +".msr .tw{overflow-x:auto}.msr table,#msrPop table{display:table;border-collapse:collapse;width:100%;min-width:0;font-size:12.5px}.msr th{background:#eef4fb;color:#16324f;font-size:11.5px;text-align:left;padding:6px 8px;border:0;border-bottom:2px solid #d3e0ee;white-space:nowrap}.msr td{padding:5px 8px;border-bottom:1px solid #eef1f5;vertical-align:top}.msr .n,#msrPop .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}"
    +".msr .d{border:1px solid #e3e9f0;border-radius:8px;margin:0 0 10px}.msr .d>.dh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 10px;background:#f7fafd;border-radius:8px;cursor:pointer}.msr .d>.dh .sp{margin-left:auto}.msr .d>.dc{display:none;padding:6px 10px 10px}.msr .d.acik>.dc{display:block}"
    +".msr .r{display:inline-block;border-radius:9px;padding:1px 9px;font-size:11.5px;font-weight:700;background:#eef1f5;color:#5a6b7d}.msr .r.acik{background:#e3edf7;color:#16324f}.msr .r.onayda{background:#fff1d6;color:#8a5a00}.msr .r.onaylandi{background:#fde4e1;color:#b23a2e}.msr .r.odendi{background:#e3f4ee;color:#0a6b57}"
    +".msr .uy,#msrPop .uy{color:#b23a2e;font-weight:600;font-size:12px}.msr .bz{color:#8a5a00;font-size:12px}.msr .red td{color:#8a97a4;text-decoration:line-through}.msr .red .uy{text-decoration:none;display:inline-block}.msr .g{color:#5a6b7d;font-size:12px}.msr .m{font-weight:600;min-height:18px;margin:6px 0;color:#2e7d54}.msr .m.e{color:#b40000}.msr a,.msr .l{color:#1f5f99;cursor:pointer;text-decoration:underline;background:none;padding:0;font-weight:400}"
    +".msr .sr{background:#fff7e6;border-left:3px solid #e0a100;padding:6px 9px;margin:5px 0;border-radius:4px}"
    +"#msrPop{position:fixed;inset:0;background:rgba(10,25,40,.35);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:40px 12px;overflow:auto;font-family:'Segoe UI',system-ui,sans-serif}#msrPop .K{background:#fff;color:#1c2430;border-radius:12px;padding:14px 16px;width:min(980px,100%);font-size:13px;box-sizing:border-box}#msrPop .H{display:flex;justify-content:space-between;font-size:15px;margin-bottom:8px}#msrPop .X{border:0;background:none;font-size:18px;cursor:pointer;color:#5a6b7d}#msrPop .B{border:1px solid #d3e0ee;border-radius:8px;padding:10px 12px;margin:0 0 12px}#msrPop td{padding:4px 6px;border-bottom:1px solid #eef1f5;vertical-align:top}#msrPop .tw{max-height:46vh;overflow:auto;margin:8px 0}#msrPop .as{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}#msrPop .g{color:#5a6b7d;font-size:12px}#msrPop .l{color:#1f5f99;cursor:pointer;text-decoration:underline}#msrPop tr.sec{background:#fdf0ee}";
    document.head.appendChild(s);
  }
  async function kucult(f){ if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<1.5e6||!window.createImageBitmap) return f;
    try{ var b=await createImageBitmap(f),k=Math.min(1,2000/Math.max(b.width,b.height)),c=document.createElement("canvas"); c.width=Math.round(b.width*k); c.height=Math.round(b.height*k); c.getContext("2d").drawImage(b,0,0,c.width,c.height);
      var bl=await new Promise(function(r){ c.toBlob(r,"image/jpeg",0.85); }); return bl?new File([bl],"fis.jpg",{type:"image/jpeg"}):f; }catch(e){ return f; } }
  async function yukleDosya(sb,klasor,f){
    f=await kucult(f); var u=f.type==="application/pdf"||/\.pdf$/i.test(f.name)?"pdf":f.type==="image/png"?"png":f.type==="image/webp"?"webp":/hei[cf]/i.test(f.type+f.name)?"heic":/jpe?g/i.test(f.type+f.name)?"jpg":null;
    if(!u) throw new Error("Yalnız fotoğraf ya da PDF yüklenebilir");
    var yol=klasor+"/"+bugun().slice(0,7)+"/"+Date.now()+"_"+Math.random().toString(36).slice(2,8)+"."+u;
    var r=await sb.storage.from(BK).upload(yol,f,{contentType:{pdf:"application/pdf",png:"image/png",webp:"image/webp",heic:"image/heic",jpg:"image/jpeg"}[u]}); if(r.error) throw r.error; return yol; }
  async function dosyaAc(sb,yol){ var w=window.open("","_blank"); var r=await sb.storage.from(BK).createSignedUrl(yol,600); if(r.error||!r.data){ if(w) w.close(); alert("Dosya açılamadı: "+(r.error?r.error.message:"")); return; } if(w) w.location=r.data.signedUrl; else location.href=r.data.signedUrl; }
  async function rpc(sb,ad,p){ var r=await sb.rpc(ad,p||{}); if(r.error) throw new Error(r.error.message); return r.data; }
  function klasor(r){ return "fis/"+r.replace(/[ÖÇŞĞÜİ]/g,function(c){ return {"Ö":"O","Ç":"C","Ş":"S","Ğ":"G","Ü":"U","İ":"I"}[c]; }); }
  function uyari(s){ var u=[];
    if(s.mukerrer) u.push('<div class="uy">Mükerrer: '+s.mukerrer.map(function(m){ return ay(m.donem)+" listesinde de var"; }).join(", ")+(s.mukerrer_izah?" · İzah: "+esc(s.mukerrer_izah):"")+'</div>');
    if(s.eski) u.push('<div class="uy">Tarihi eski</div>'); if(s.benzer) u.push('<div class="bz">Aynı ayda aynı satır '+(s.benzer+1)+' kez</div>');
    if(s.durum==="reddedildi") u.push('<div class="uy">Reddedildi: '+esc(s.red_neden)+'</div>'); return u.join(""); }
  function fis(s){ return s.fis_yol?'<span class="l" data-dos="'+esc(s.fis_yol)+'">Fiş</span>':'<span class="g">'+(s.aktarim?"mailden":"yok")+'</span>'; }
  /* Note de frais PDF (pdfmake) — kayıtlı satırlardan üretilir */
  function js(u){ return new Promise(function(r,h){ var s=document.createElement("script"); s.src=u; s.onload=r; s.onerror=function(){ h(new Error("PDF bileşeni yüklenemedi")); }; document.head.appendChild(s); }); }
  function pdfTanim(d,L,adli){
    var K=["deplacement","reception","fourniture","postaux","autres"], T={}, tr=function(v){ return v?(+v).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/[\u202f\u00a0]/g," "):""; }, kd=0;
    var H=["Date","Descriptif","Frais déplacement HT","Frais de réception HT","Fournitures et petit équipement HT","Frais postaux et télécom. HT","Autres HT","TVA","Total TTC €"].concat(adli?["Détail","Personne"]:[]);
    var B=[H.map(function(x){ return {text:x,bold:true,fillColor:"#eef4fb"}; })];
    L.forEach(function(s){ kd+=+s.kdv; T[s.tur]=(T[s.tur]||0)+(+s.ht);
      B.push([fd(s.tarih),s.aciklama].concat(K.map(function(k){ return {text:k===s.tur?tr(s.ht):"",alignment:"right"}; }),[{text:tr(s.kdv),alignment:"right"},{text:tr(s.ttc),alignment:"right"}],adli?[s.detay||"",s.kisi_ad||""]:[])); });
    B.push(["",{text:"Total",bold:true}].concat(K.map(function(k){ return {text:tr(T[k]),alignment:"right",bold:true}; }),[{text:tr(kd),alignment:"right",bold:true},{text:tr(top(L)),alignment:"right",bold:true}],adli?["",""]:[]));
    return {pageSize:"A4",pageOrientation:"landscape",pageMargins:[24,28,24,28],defaultStyle:{fontSize:7.5},content:[{text:"ARBOR SAS",bold:true,fontSize:13},{text:"Note de frais "+d.donem.slice(5)+"/"+d.donem.slice(0,4),fontSize:11,margin:[0,2,0,8]},
      {table:{headerRows:1,widths:[42,"*",46,46,56,50,40,36,46].concat(adli?[110,72]:[]),body:B},layout:"lightHorizontalLines"},
      {text:"Virement : "+tr(top(L))+" €",bold:true,fontSize:10,margin:[0,10,0,6]},{text:"Établi par M. KONAK"+(d.gonderim_at?" le "+fd(d.gonderim_at):"")+"        "+(d.onay_at?"Validé par M. BILGILI le "+fd(d.onay_at):"En attente de validation")}]}; }
  async function pdf(d,L,adli){ L=L.filter(function(s){ return s.durum==="aktif"; }).sort(function(a,b){ return a.tarih<b.tarih?-1:a.tarih>b.tarih?1:a.id-b.id; });
    if(!window.pdfMake){ await js("https://cdn.jsdelivr.net/npm/pdfmake@0.2.10/build/pdfmake.min.js"); await js("https://cdn.jsdelivr.net/npm/pdfmake@0.2.10/build/vfs_fonts.js"); }
    pdfMake.createPdf(pdfTanim(d,L,adli)).download("Note de frais - "+d.donem.slice(5)+"-"+d.donem.slice(0,4)+".pdf"); }
  function bant(el,ad){ stil(); var b=document.createElement("div"); b.className="msr"; b.innerHTML='<h2>'+ad+'<span class="c"></span><span class="u" hidden></span></h2><div class="ic"><div class="m"></div><div class="g0"></div></div>'; el.appendChild(b);
    var h=b.querySelector("h2"); h.onclick=function(){ b.classList.toggle("acik"); };
    return {b:b,g:b.querySelector(".g0"),bilgi:function(t){ h.querySelector(".c").textContent=t||""; },uyar:function(t){ var u=h.querySelector(".u"); u.hidden=!t; u.textContent=t||""; },
      msj:function(t,e){ var m=b.querySelector(".m"); m.className="m"+(e?" e":""); m.textContent=t||""; }}; }
  function islem(B,f){ return async function(dugme){ if(dugme) dugme.disabled=true; B.msj("Kaydediliyor…"); try{ var t=await f(); B.msj(t||"Kaydedildi."); return true; }catch(e){ B.msj(e.message||String(e),true); return false; }finally{ if(dugme) dugme.disabled=false; } }; }

  /* ---- Masraf girişi: kişi formları (adli=false) ve MK (adli=true) ---- */
  function masraf(el,o){
    var sb=o.sb, mk=o.mk, B=bant(el,"Masraflar"), V=null, acik={}, duz=null;
    var secT=Object.keys(TUR).map(function(k){ return '<option value="'+k+'">'+TUR[k]+'</option>'; }).join("");
    B.g.innerHTML='<div class="fr"><label>Tarih<input type="date" data-f="tarih" max="'+bugun()+'"></label>'+(mk?'<label>Masrafı yapan<input data-f="kisi_ad" list="msr-kisi" style="width:150px"><datalist id="msr-kisi"></datalist></label>':'')
      +'<label>Tür<select data-f="tur">'+secT+'</select></label><label>Açıklama<input data-f="aciklama" placeholder="ör. Otopark Boulogne" style="width:190px"></label><label>Şantiye / ayrıntı<input data-f="detay" style="width:170px"></label>'
      +'<label>Tutar (TTC €)<input data-f="ttc" inputmode="decimal" style="width:100px"></label><label>KDV (TVA €)<input data-f="kdv" inputmode="decimal" style="width:90px" placeholder="0"></label><label>Fiş (fotoğraf / PDF)<input type="file" data-f="dosya" accept="image/*,application/pdf" style="width:210px"></label>'
      +'<label data-iz hidden>Mükerrer değilse izah<input data-f="mukerrer_izah" style="width:220px"></label><button type="button" data-k>Ekle</button><button type="button" class="s" data-v hidden>Vazgeç</button></div><div class="ls"></div>';
    var F=function(k){ return B.g.querySelector('[data-f="'+k+'"]'); }, bk=B.g.querySelector("[data-k]"), bv=B.g.querySelector("[data-v]"), iz=B.g.querySelector("[data-iz]");
    function temiz(){ duz=null; ["aciklama","detay","ttc","kdv","dosya","mukerrer_izah"].forEach(function(k){ if(F(k)) F(k).value=""; }); bk.textContent="Ekle"; bv.hidden=true; iz.hidden=true; }
    bv.onclick=function(){ temiz(); B.msj(""); };
    bk.onclick=function(){ islem(B,async function(){
      var p={id:duz?duz.id:null}; ["tarih","kisi_ad","tur","aciklama","detay","mukerrer_izah"].forEach(function(k){ if(F(k)) p[k]=F(k).value.trim(); }); p.ttc=sayi(F("ttc").value); p.kdv=sayi(F("kdv").value)||0;
      if(!p.tarih) throw new Error("Tarihi seçiniz."); if(mk&&!p.kisi_ad) throw new Error("Masrafı yapanı yazınız."); if(!p.aciklama) throw new Error("Açıklamayı yazınız."); if(!(p.ttc>0)) throw new Error("Tutarı (TTC) yazınız.");
      var f=F("dosya").files[0]; if(!f&&!(duz&&(duz.fis_yol||duz.aktarim))) throw new Error("Fiş fotoğrafını ya da PDF'ini ekleyiniz; fişsiz satır kaydedilmez.");
      if(f) p.fis_yol=await yukleDosya(sb,klasor(V.rol==="MB"?"MK":V.rol),f);
      var n=await rpc(sb,"masraf_kaydet",{p:p}); acik[n.donem]=true; temiz(); await yukle();
      return n.mukerrer&&!n.mukerrer_izah?"Kaydedildi. Dikkat: aynı tarih ve tutar "+ay(n.mukerrer[0].donem)+" listesinde de var; mükerrerse siliniz, değilse satırı düzenleyip izah yazınız.":ay(n.donem)+" masraflarına kaydedildi."; })(bk); };
    async function yukle(){ V=await rpc(sb,"masraf_liste"); ciz(); }
    function ciz(){
      if(mk) B.g.querySelector("#msr-kisi").innerHTML=(V.kisiler||[]).map(function(k){ return '<option value="'+esc(k)+'">'; }).join("");
      var bu=bugun().slice(0,7), bek=0, D=V.donemler.map(function(d){ return {d:d,L:V.satirlar.filter(function(s){ return s.donem===d.donem; })}; }).filter(function(x){ return mk||x.L.length; });
      B.g.querySelector(".ls").innerHTML=D.length?D.map(function(x){ var d=x.d, ed=d.durum==="acik", ak=x.L.filter(function(s){ return s.durum==="aktif"; }), gon=mk&&V.rol!=="EMS"&&ed&&d.donem<bu&&ak.length; /* MASRAF-EMS (28.12.2026): Emel girer, MK gönderir */ if(gon) bek++;
        if(acik[d.donem]===undefined) acik[d.donem]=ed;
        return '<div class="d'+(acik[d.donem]?' acik':'')+'" data-d="'+d.donem+'"><div class="dh"><b>'+ay(d.donem)+'</b><span class="r '+d.durum+'">'+DUR[d.durum]+(d.odeme_tarihi?" "+fd(d.odeme_tarihi):"")+'</span><span class="g">'+ak.length+' satır</span><b class="sp">'+eu(top(ak))+'</b>'
          +(mk?'<button type="button" class="s" data-pdf>Note de frais PDF</button>'+(d.dekont_yol&&V.rol!=="EMS"?'<button type="button" class="s" data-dos="'+esc(d.dekont_yol)+'">Dekont</button>':'')+(gon?'<button type="button" data-gon>Onaya gönder</button>':''):'')+'</div><div class="dc">'+(d.iade_not&&ed?'<div class="sr"><b>Melih Bey iade etti:</b> '+esc(d.iade_not)+'</div>':'')
          +'<div class="tw"><table><thead><tr><th>Tarih</th>'+(mk?'<th>Kişi</th>':'')+'<th>Açıklama</th><th>Ayrıntı</th><th>Tür</th><th class="n">KDV</th><th class="n">TTC</th><th>Fiş</th><th></th></tr></thead><tbody>'
          +x.L.map(function(s){ return '<tr'+(s.durum==="reddedildi"?' class="red"':'')+'><td>'+fd(s.tarih)+'</td>'+(mk?'<td>'+esc(s.kisi_ad||"—")+'</td>':'')+'<td>'+esc(s.aciklama)+uyari(s)+'</td><td>'+esc(s.detay||"")+'</td><td>'+TUR[s.tur]+'</td><td class="n">'+(+s.kdv?eu(s.kdv):"")+'</td><td class="n">'+eu(s.ttc)+'</td><td>'+fis(s)+'</td><td style="white-space:nowrap">'+(ed?'<button type="button" class="s" data-duz="'+s.id+'">Düzenle</button> <button type="button" class="s" data-sil="'+s.id+'">Sil</button>':'')+'</td></tr>'; }).join("")+'</tbody></table></div></div></div>'; }).join(""):'<div class="g">Henüz masraf girilmedi.</div>';
      var a=V.donemler.filter(function(d){ return d.durum==="acik"; }).map(function(d){ return d.donem; }); B.bilgi(a.length?"Açık ay: "+a.map(ay).join(", "):""); B.uyar(bek?"Onaya gönderilecek: "+bek+" ay":""); }
    B.g.addEventListener("click",function(e){ var t=e.target, dv=t.closest("[data-d]"), dn=dv&&dv.dataset.d, q;
      if(q=t.closest("[data-dos]")) return dosyaAc(sb,q.dataset.dos);
      if(q=t.closest("[data-pdf]")) return islem(B,async function(){ await pdf(V.donemler.find(function(d){ return d.donem===dn; }),V.satirlar.filter(function(s){ return s.donem===dn; }),true); return "PDF indirildi."; })(q);
      if(q=t.closest("[data-gon]")){ if(!confirm(ay(dn)+" masrafları onaya gönderilsin mi? Gönderildikten sonra satırlar değiştirilemez.")) return; return islem(B,async function(){ await rpc(sb,"masraf_gonder",{p_donem:dn}); await yukle(); return ay(dn)+" onaya gönderildi."; })(q); }
      if(q=t.closest("[data-sil]")){ if(!confirm("Satır silinsin mi?")) return; return islem(B,async function(){ await rpc(sb,"masraf_sil",{p_id:+q.dataset.sil}); await yukle(); return "Satır silindi."; })(q); }
      if(q=t.closest("[data-duz]")){ duz=V.satirlar.find(function(s){ return s.id===+q.dataset.duz; }); ["tarih","kisi_ad","tur","aciklama","detay","mukerrer_izah"].forEach(function(k){ if(F(k)) F(k).value=duz[k]||""; }); F("ttc").value=String(duz.ttc).replace(".",","); F("kdv").value=+duz.kdv?String(duz.kdv).replace(".",","):""; iz.hidden=!duz.mukerrer; bk.textContent="Kaydet"; bv.hidden=false; B.msj("Satır düzenleniyor; fiş değişmeyecekse yeniden eklemeyiniz."); B.b.scrollIntoView({block:"start"}); return; }
      if(t.closest(".dh")&&dv){ acik[dn]=!acik[dn]; dv.classList.toggle("acik"); } });
    yukle().catch(function(e){ B.msj("Masraflar okunamadı: "+e.message,true); }); return {yukle:yukle,V:function(){ return V; }};
  }

  /* ---- MK: tek seferlik ödeme talepleri ---- */
  function talep(el,sb){
    var B=bant(el,"Ödeme Talepleri — harcırah, avans, km, borç"), V=null;
    B.g.innerHTML='<div class="fr"><label>Tür<select data-f="tur"><option>Masraf</option><option>Avans</option><option>Km bedeli</option><option>Borç</option><option>Diğer</option></select></label><label>Kime<input data-f="alacakli" list="msr-kisi" style="width:160px"></label><label data-tt>Tutar (€)<input data-f="tutar" inputmode="decimal" style="width:100px"></label>'
      +'<label data-km hidden>Km<input data-f="km" inputmode="decimal" style="width:80px"></label><label data-km hidden>€ / km<input data-f="km_oran" inputmode="decimal" style="width:80px"></label><label>Açıklama<input data-f="aciklama" style="width:280px"></label><label>Fiş / döküm<input type="file" data-f="dosya" accept="image/*,application/pdf" style="width:210px"></label><button type="button" data-k>Onaya gönder</button></div><div class="ls"></div>';
    var F=function(k){ return B.g.querySelector('[data-f="'+k+'"]'); };
    F("tur").onchange=function(){ var k=F("tur").value==="Km bedeli"; B.g.querySelectorAll("[data-km]").forEach(function(x){ x.hidden=!k; }); B.g.querySelector("[data-tt]").hidden=k; };
    B.g.querySelector("[data-k]").onclick=function(){ islem(B,async function(){ var p={tur:F("tur").value,alacakli:F("alacakli").value.trim(),aciklama:F("aciklama").value.trim(),tutar:sayi(F("tutar").value),km:sayi(F("km").value),km_oran:sayi(F("km_oran").value)}, f=F("dosya").files[0], km=p.tur==="Km bedeli";
      if(!p.alacakli||!p.aciklama) throw new Error("Kime ve açıklama alanlarını doldurunuz."); if(km?!(p.km>0&&p.km_oran>0):!(p.tutar>0)) throw new Error(km?"Km ve km bedelini yazınız.":"Tutarı yazınız."); if(!f&&(km||p.tur==="Masraf")) throw new Error(km?"Km dökümünü ekleyiniz.":"Fişi ekleyiniz.");
      if(f) p.ek_yol=await yukleDosya(sb,"odeme",f); await rpc(sb,"odeme_talep_ekle",{p:p}); ["alacakli","aciklama","tutar","km","km_oran","dosya"].forEach(function(k){ F(k).value=""; }); await yukle(); return "Talep onaya gönderildi."; })(this); };
    async function yukle(){ V=await rpc(sb,"masraf_liste"); var L=V.talepler, ac=L.filter(function(t){ return +t.acik>0; });
      B.bilgi(ac.length?"Açık avans / borç: "+eu(ac.reduce(function(a,t){ return a+(+t.acik); },0)):"");
      B.g.querySelector(".ls").innerHTML=L.length?'<div class="tw"><table><thead><tr><th>Talep</th><th>Tür</th><th>Kime</th><th>Açıklama</th><th class="n">Tutar</th><th>Durum</th><th class="n">Açık bakiye</th><th></th></tr></thead><tbody>'+L.map(function(t){ return '<tr><td>'+fd(t.created_at)+'</td><td>'+esc(t.tur)+'</td><td>'+esc(t.alacakli)+'</td><td>'+esc(t.aciklama)+(t.ek_yol?' <span class="l" data-dos="'+esc(t.ek_yol)+'">Ek</span>':'')+t.kapamalar.map(function(k){ return '<div class="g">'+fd(k.tarih)+' kapatıldı '+eu(k.tutar)+' · '+esc(k.aciklama)+'</div>'; }).join("")+(t.red_neden?'<div class="uy">'+esc(t.red_neden)+'</div>':'')+'</td><td class="n">'+eu(t.tutar)+'</td><td><span class="r '+(t.durum==="bekliyor"?"onayda":t.durum)+'">'+({bekliyor:"Onayda",onaylandi:"Onaylandı, ödenecek",reddedildi:"Reddedildi",odendi:"Ödendi"}[t.durum])+(t.odeme_tarihi?" "+fd(t.odeme_tarihi):"")+'</span></td><td class="n">'+(+t.acik>0?'<b>'+eu(t.acik)+'</b>':'')+'</td><td style="white-space:nowrap">'+(t.dekont_yol?'<button type="button" class="s" data-dos="'+esc(t.dekont_yol)+'">Dekont</button> ':'')+(+t.acik>0?'<button type="button" class="s" data-kap="'+t.id+'">Bakiyeyi düş</button>':'')+(t.durum==="bekliyor"?'<button type="button" class="s" data-sil="'+t.id+'">Geri al</button>':'')+'</td></tr>'; }).join("")+'</tbody></table></div>':'<div class="g">Talep yok.</div>'; }
    B.g.addEventListener("click",function(e){ var q;
      if(q=e.target.closest("[data-dos]")) return dosyaAc(sb,q.dataset.dos);
      if(q=e.target.closest("[data-sil]")){ if(confirm("Talep geri alınsın mı?")) islem(B,async function(){ await rpc(sb,"odeme_talep_sil",{p_id:+q.dataset.sil}); await yukle(); return "Talep geri alındı."; })(q); return; }
      if(q=e.target.closest("[data-kap]")){ var t=V.talepler.find(function(x){ return x.id===+q.dataset.kap; }), v=prompt(t.alacakli+" — açık bakiye "+eu(t.acik)+".\nDüşülecek tutar (€):",String(t.acik).replace(".",",")); if(v==null) return; var a=prompt("Açıklama (ör. fişlerle mahsup, geri ödendi):",""); if(a==null) return;
        islem(B,async function(){ await rpc(sb,"odeme_talep_kapa",{p_id:t.id,p_tarih:bugun(),p_tutar:sayi(v),p_aciklama:a}); await yukle(); return "Bakiye düşüldü."; })(q); } });
    yukle().catch(function(e){ B.msj("Talepler okunamadı: "+e.message,true); });
  }

  /* ---- MK + MB: kasa icmali ---- */
  function kasa(el,sb,dugme){
    var B=bant(el,"Kasa İcmali"), V=null, acik={};
    B.g.innerHTML='<div class="g" style="margin:0 0 8px">Yalnız siz ve Melih Bey görür.</div><div class="ls"></div>';
    async function yukle(){ V=await rpc(sb,"kasa_liste"); ciz(); }
    function satir(s,ed){ return '<tr><td>'+esc(s.aciklama)+(s.hesap?'<div class="g">'+esc(s.hesap)+'</div>':'')+(s.soru?'<div class="sr"><b>Melih Bey soruyor:</b> '+esc(s.soru)+(s.cevap?'<div><b>Cevap:</b> '+esc(s.cevap)+'</div>':V.rol==="MK"?'<div style="display:flex;gap:6px;margin-top:5px"><textarea rows="2" style="flex:1;margin:0" data-cv="'+s.id+'"></textarea><button type="button" data-cvb="'+s.id+'">Cevapla</button></div>':'<div class="g">Cevap bekleniyor</div>')+'</div>':'')+'</td><td>'+(s.oto?'Formdan':esc(s.belge||"–"))+'</td><td class="n">'+eu(s.tutar)+'</td><td style="white-space:nowrap">'+(V.rol==="MB"?'<button type="button" class="s" data-sor="'+s.id+'">Soru sor</button> ':'')+(ed&&!s.oto?'<button type="button" class="s" data-ksil="'+s.id+'">Sil</button>':'')+'</td></tr>'; }
    function ciz(){ var A=V.aylar.slice().reverse(), bu=bugun().slice(0,7);
      B.g.querySelector(".ls").innerHTML=(A[0]&&A[0].donem<bu?'<button type="button" data-yeni style="margin:0 0 10px">Yeni ay aç</button>':'')+A.map(function(a){ var ed=a.durum==="acik", so=a.satirlar.some(function(s){ return s.soru&&!s.cevap; }); if(acik[a.donem]===undefined) acik[a.donem]=ed||so;
        var gd=a.satirlar.filter(function(s){ return s.yon==="gider"; }), gl=a.satirlar.filter(function(s){ return s.yon==="gelir"; }), bl=function(t,L,tp){ return '<tr><th>'+t+'</th><th>Belge</th><th class="n">'+eu(tp)+'</th><th></th></tr>'+L.map(function(s){ return satir(s,ed); }).join(""); };
        return '<div class="d'+(acik[a.donem]?' acik':'')+'" data-d="'+a.donem+'"><div class="dh"><b>'+ay(a.donem)+'</b><span class="r '+(a.durum==="onaylandi"?"odendi":a.durum)+'">'+(a.durum==="onaylandi"?(a.aktarim?"Geçmiş kayıt":"Onaylandı"):DUR[a.durum])+'</span>'+(so?'<span class="uy">Cevap bekleyen soru var</span>':'')+'<span class="sp">Bakiye <b>'+eu(a.bakiye)+'</b> <span class="g">'+(a.bakiye>=0?"MK alacaklı":"MK borçlu")+'</span></span>'+(ed&&a.donem<bu?'<button type="button" data-kgon>Onaya gönder</button>':'')+'</div><div class="dc">'
          +(a.iade_not&&ed?'<div class="sr"><b>Melih Bey iade etti:</b> '+esc(a.iade_not)+'</div>':'')
          +'<div class="fr"><label>Euro kuru<input data-kur value="'+(a.eur_kur==null?"":String(a.eur_kur).replace(".",","))+'" style="width:90px"'+(ed?'':' disabled')+'></label><label>Euro yatan<input data-ey value="'+String(a.eur_yatan).replace(".",",")+'" style="width:100px"'+(ed?'':' disabled')+'></label><label>TL yatan<input data-ty value="'+String(a.tl_yatan).replace(".",",")+'" style="width:100px"'+(ed?'':' disabled')+'></label><label>Hakediş<input disabled value="'+esc(eu(a.hakedis))+'" style="width:110px"></label><label>Önceki aydan devir<input disabled value="'+esc(eu(a.devir))+'" style="width:130px"></label>'+(ed?'<button type="button" class="s" data-kay>Kaydet</button>':'')+'</div>'
          +'<div class="tw"><table><tbody>'+bl("Harcamalar",gd,a.gider)+bl("Alınan nakit",gl,a.gelir)+'</tbody></table></div>'
          +(ed?'<div class="fr" style="margin-top:10px"><label>Yön<select data-yon><option value="gider">Harcama</option><option value="gelir">Alınan nakit</option></select></label><label>Açıklama<input data-ka style="width:320px"></label><label>Tutar (€)<input data-kt inputmode="decimal" style="width:100px"></label><label>Belge<select data-kb><option value="">Seçiniz</option><option>Fiş / fatura</option><option>Bordro</option><option>Belge yok</option></select></label><button type="button" data-kek>Satır ekle</button></div>':'')+'</div></div>'; }).join("");
      var son=A[0]; B.bilgi(son?ay(son.donem)+" bakiyesi "+eu(son.bakiye):""); B.uyar(V.rol==="MK"&&V.soru?"Cevap bekleyen "+V.soru+" soru":"");
      if(dugme){ dugme.disabled=!V.soru; dugme.classList.toggle("var",V.soru>0); dugme.textContent="Kasa Soruları"+(V.soru>1?" ("+V.soru+")":""); dugme.onclick=function(){ if(!V.soru) return; B.b.classList.add("acik"); var x=B.g.querySelector("[data-cv],.sr"); var d=x&&x.closest(".d"); if(d) d.classList.add("acik"); (x||B.b).scrollIntoView({block:"center"}); }; } }
    B.g.addEventListener("click",function(e){ var t=e.target, dv=t.closest("[data-d]"), dn=dv&&dv.dataset.d, S=function(x){ return dv.querySelector("["+x+"]"); }, q;
      if(q=t.closest("[data-yeni]")) return islem(B,async function(){ var y=await rpc(sb,"kasa_ay_ac"); acik[y]=true; await yukle(); return ay(y)+" açıldı."; })(q);
      if(q=t.closest("[data-cvb]")) return islem(B,async function(){ var x=B.g.querySelector('[data-cv="'+q.dataset.cvb+'"]').value.trim(); if(!x) throw new Error("Cevabı yazınız."); await rpc(sb,"kasa_soru_yaz",{p_id:+q.dataset.cvb,p_metin:x}); await yukle(); return "Cevap kaydedildi."; })(q);
      if(q=t.closest("[data-sor]")){ var m=prompt("MK'ye bu satırla ilgili sorunuz:",""); if(!m) return; return islem(B,async function(){ await rpc(sb,"kasa_soru_yaz",{p_id:+q.dataset.sor,p_metin:m}); await yukle(); return "Soru MK formuna düştü."; })(q); }
      if(q=t.closest("[data-ksil]")){ if(!confirm("Satır silinsin mi?")) return; return islem(B,async function(){ await rpc(sb,"kasa_satir_sil",{p_id:+q.dataset.ksil}); await yukle(); return "Satır silindi."; })(q); }
      if(q=t.closest("[data-kay]")) return islem(B,async function(){ await rpc(sb,"kasa_ay_kaydet",{p_donem:dn,p_kur:sayi(S("data-kur").value),p_eur:sayi(S("data-ey").value),p_tl:sayi(S("data-ty").value)}); await yukle(); })(q);
      if(q=t.closest("[data-kek]")) return islem(B,async function(){ var p={donem:dn,yon:S("data-yon").value,aciklama:S("data-ka").value.trim(),tutar:sayi(S("data-kt").value),belge:S("data-kb").value}; if(!p.aciklama||!(p.tutar>0)) throw new Error("Açıklama ve tutarı yazınız."); if(p.yon==="gider"&&!p.belge) throw new Error("Belge durumunu seçiniz."); await rpc(sb,"kasa_satir_kaydet",{p:p}); await yukle(); return "Satır eklendi."; })(q);
      if(q=t.closest("[data-kgon]")){ if(!confirm(ay(dn)+" kasa icmali onaya gönderilsin mi?")) return; return islem(B,async function(){ await rpc(sb,"kasa_gonder",{p_donem:dn}); await yukle(); return ay(dn)+" onaya gönderildi."; })(q); }
      if(t.closest(".dh")&&dv){ acik[dn]=!acik[dn]; dv.classList.toggle("acik"); } });
    yukle().catch(function(e){ B.msj("Kasa icmali okunamadı: "+e.message,true); });
  }

  /* ---- ÖB: Ödenecek Masraflar ---- MASRAF-OB-RED-NOT */
  function ob(el,sb){
    var B=bant(el,"Ödenecek Masraflar"), V=null;
    function odeSatir(k){ return '<div class="fr" style="margin:8px 0 0" data-ode="'+k+'"><label>Ödeme tarihi<input type="date" data-tr value="'+bugun()+'" max="'+bugun()+'"></label><label>Dekont (PDF / görsel)<input type="file" accept="image/*,application/pdf" style="width:230px"></label><button type="button" data-od>Ödendi</button></div>'; }
    async function yukle(){ V=await rpc(sb,"masraf_liste"); var D=V.donemler.filter(function(d){ return d.durum==="onaylandi"; }), T=V.talepler.filter(function(t){ return t.durum==="onaylandi"; }), G=V.donemler.filter(function(d){ return d.durum==="odendi"; }), GT=V.talepler.filter(function(t){ return t.durum==="odendi"; }), n=D.length+T.length;
      B.uyar(n?n+" ödeme bekliyor":""); if(n) B.b.classList.add("acik");
      var dl=function(d){ return V.satirlar.filter(function(s){ return s.donem===d.donem; }); };
      var tbl=function(d){ return '<div class="tw"><table><thead><tr><th>Tarih</th><th>Açıklama</th><th>Ayrıntı</th><th class="n">KDV</th><th class="n">TTC</th><th>Fiş</th></tr></thead><tbody>'+dl(d).map(function(s){ return '<tr><td>'+fd(s.tarih)+'</td><td>'+esc(s.aciklama)+'</td><td>'+esc(s.detay||"")+'</td><td class="n">'+(+s.kdv?eu(s.kdv):"")+'</td><td class="n">'+eu(s.ttc)+'</td><td>'+fis(s)+'</td></tr>'; }).join("")+'</tbody></table></div>'; };
      var redNot=function(d){ var R=(V.redler||[]).filter(function(s){ return s.donem===d.donem; }); if(!R.length) return ''; return '<div style="padding:4px 10px 6px"><b>Gönderilen '+eu(+d.onay_tutar+top(R))+' · Reddedilen '+eu(top(R))+'</b>'+R.map(function(s){ return '<div class="g">'+fd(s.tarih)+' · '+(s.kisi_ad?esc(s.kisi_ad)+' · ':'')+esc(s.aciklama)+' · '+eu(s.ttc)+' — '+esc(s.red_neden||'Reddedildi')+'</div>'; }).join('')+'</div>'; };
      B.g.innerHTML=(n?'':'<div class="g" style="margin:0 0 10px">Ödeme bekleyen masraf yok.</div>')
        +D.map(function(d){ return '<div class="d" data-d="'+d.donem+'"><div class="dh"><b>Mehmet Konak — '+ay(d.donem)+' masrafları</b><span class="r onaylandi">Melih Bey onayladı '+fd(d.onay_at)+'</span><b class="sp">'+eu(d.onay_tutar)+'</b><button type="button" class="s" data-pdf>Note de frais PDF</button></div>'+redNot(d)+'<div class="dc">'+tbl(d)+'</div><div style="padding:0 10px 10px">'+odeSatir("d:"+d.donem)+'</div></div>'; }).join("")
        +T.map(function(t){ return '<div class="d"><div class="dh"><b>'+esc(t.alacakli)+' — '+esc(t.tur)+'</b><span>'+esc(t.aciklama)+'</span>'+(t.ek_yol?'<button type="button" class="s" data-dos="'+esc(t.ek_yol)+'">Ek</button>':'')+'<b class="sp">'+eu(t.tutar)+'</b></div><div style="padding:0 10px 10px">'+odeSatir("t:"+t.id)+'</div></div>'; }).join("")
        +'<div class="d" data-g><div class="dh"><b>Ödenenler</b><span class="g">'+(G.length+GT.length)+' kayıt</span></div><div class="dc"><div class="tw"><table><tbody>'+G.map(function(d){ return {t:d.odeme_tarihi,h:'<td>'+ay(d.donem)+' masrafları — Mehmet Konak</td><td class="n">'+eu(d.onay_tutar)+'</td><td data-d="'+d.donem+'"><button type="button" class="s" data-pdf>PDF</button> '+(d.dekont_yol?'<button type="button" class="s" data-dos="'+esc(d.dekont_yol)+'">Dekont</button>':'')+'</td>'}; }).concat(GT.map(function(t){ return {t:t.odeme_tarihi,h:'<td>'+esc(t.tur)+' — '+esc(t.alacakli)+'</td><td class="n">'+eu(t.tutar)+'</td><td>'+(t.dekont_yol?'<button type="button" class="s" data-dos="'+esc(t.dekont_yol)+'">Dekont</button>':'')+'</td>'}; })).sort(function(a,b){ return a.t<b.t?1:-1; }).map(function(x){ return '<tr><td>'+fd(x.t)+'</td>'+x.h+'</tr>'; }).join("")+'</tbody></table></div></div></div>'; }
    B.g.addEventListener("click",function(e){ var t=e.target, dv=t.closest("[data-d]"), q;
      if(q=t.closest("[data-dos]")) return dosyaAc(sb,q.dataset.dos);
      if(q=t.closest("[data-pdf]")) return islem(B,async function(){ var dn=dv.dataset.d; await pdf(V.donemler.find(function(d){ return d.donem===dn; }),V.satirlar.filter(function(s){ return s.donem===dn; }),false); return "PDF indirildi."; })(q);
      if(q=t.closest("[data-od]")){ var o=q.closest("[data-ode]"), k=o.dataset.ode.split(":"), f=o.querySelector('[type=file]').files[0], tr=o.querySelector('[data-tr]').value;
        return islem(B,async function(){ if(!f) throw new Error("Dekontu ekleyiniz."); if(!tr) throw new Error("Ödeme tarihini seçiniz."); var y=await yukleDosya(sb,"dekont",f); await (k[0]==="d"?rpc(sb,"masraf_odendi",{p_donem:k[1],p_tarih:tr,p_dekont:y}):rpc(sb,"odeme_talep_odendi",{p_id:+k[1],p_tarih:tr,p_dekont:y})); await yukle(); return "Ödeme kaydedildi."; })(q); }
      var h=t.closest(".dh"); if(h) h.parentNode.classList.toggle("acik"); });
    yukle().catch(function(e){ B.msj("Masraflar okunamadı: "+e.message,true); });
  }

  /* ---- Giriş panosu: «Masraf Onayı Ver» ---- MASRAF-RED-AD */
  async function giris(b,sb){
    if(!b) return; var V,K; try{ V=await rpc(sb,"masraf_liste"); K=await rpc(sb,"kasa_liste"); }catch(e){ b.disabled=true; b.title="Okunamadı: "+e.message; return; }
    var D=V.donemler.filter(function(d){ return d.durum==="onayda"; }), T=V.talepler.filter(function(t){ return t.durum==="bekliyor"; }), A=K.aylar.filter(function(a){ return a.durum==="onayda"; }), n=D.length+T.length+A.length;
    b.disabled=!n; b.classList.toggle("gr-onc-var",n>0); b.textContent="Masraf Onayı Ver"+(n>1?" ("+n+")":""); b.title=n?n+" kayıt onay bekliyor":"Onay bekleyen masraf yok";
    b.onclick=function(){ if(!n) return; stil(); var p=document.getElementById("msrPop"); if(p) p.remove(); p=document.createElement("div"); p.id="msrPop";
      var kisiTop=function(L){ var m={}; L.forEach(function(s){ var k=s.kisi_ad||"Belirsiz"; m[k]=(m[k]||0)+(+s.ttc); }); return Object.keys(m).sort(function(a,b){ return m[b]-m[a]; }).map(function(k){ return esc(k)+" "+eu(m[k]); }).join(" · "); };
      p.innerHTML='<div class="K"><div class="H"><b>Masraf Onayı</b><button class="X" title="Kapat">✕</button></div>'
       +D.map(function(d){ var L=V.satirlar.filter(function(s){ return s.donem===d.donem&&s.durum==="aktif"; }).sort(function(a,b){ return (b.mukerrer?2:b.eski?1:0)-(a.mukerrer?2:a.eski?1:0); });
          return '<div class="B" data-don="'+d.donem+'"><b>'+ay(d.donem)+' masrafları (Mehmet Konak)</b> — '+eu(top(L))+'<div class="g">'+kisiTop(L)+'</div>'+(d.aktarim?'<div class="g">Mailden aktarıldı; fişler formda yok.</div>':'')+'<div class="g">Reddedilecek satırları işaretleyin; önceki aylarda ödenmiş olanlar işaretli gelir.</div><div class="tw"><table><tbody>'
            +L.map(function(s){ return '<tr class="'+(s.mukerrer?"sec":"")+'"><td><input type="checkbox" style="margin:2px" data-r="'+s.id+'" data-t="'+s.ttc+'"'+(s.mukerrer?' checked':'')+' data-n="'+esc(s.mukerrer?"Mükerrer: "+ay(s.mukerrer[0].donem)+" listesinde ödendi":"")+'"></td><td>'+fd(s.tarih)+'</td><td>'+esc(s.kisi_ad||"—")+'</td><td>'+esc(s.aciklama)+uyari(s)+'</td><td>'+esc(s.detay||"")+'</td><td class="n">'+eu(s.ttc)+'</td><td>'+(s.fis_yol?'<span class="l" data-dos="'+esc(s.fis_yol)+'">Fiş</span>':'')+'</td></tr>'; }).join("")+'</tbody></table></div><div class="as"><b data-top></b><button class="b" data-on>Onayla</button><input data-not placeholder="Red nedeni" style="width:220px;margin:0"><button class="b k" data-ia>Red</button><span class="uy" data-s></span></div></div>'; }).join("")
       +T.map(function(t){ return '<div class="B" data-tal="'+t.id+'"><b>'+esc(t.tur)+': '+esc(t.alacakli)+'</b> — <b>'+eu(t.tutar)+'</b>'+(t.km?' <span class="g">('+t.km+' km × '+t.km_oran+' €)</span>':'')+'<div>'+esc(t.aciklama)+(t.ek_yol?' <span class="l" data-dos="'+esc(t.ek_yol)+'">Ek</span>':'')+'</div><div class="as"><button class="b" data-ton>Onayla</button><input data-not placeholder="Ret nedeni" style="width:220px;margin:0"><button class="b k" data-tre>Reddet</button><span class="uy" data-s></span></div></div>'; }).join("")
       +A.map(function(a){ var so=a.satirlar.filter(function(s){ return s.soru; }), bk=K.aylar.reduce(function(x,y){ return x+y.satirlar.filter(function(s){ return s.soru&&!s.cevap; }).length; },0), on=K.aylar[K.aylar.indexOf(a)-1];
          return '<div class="B" data-kas="'+a.donem+'"><b>'+ay(a.donem)+' kasa icmali</b><table style="margin-top:6px;max-width:560px"><tbody><tr><td>Harcamalar</td><td class="n">'+eu(a.gider)+'</td><td class="g">'+(on?"önceki ay "+eu(on.gider):"")+'</td></tr><tr><td>Alınan nakit</td><td class="n">'+eu(a.gelir)+'</td><td class="g">'+(on?"önceki ay "+eu(on.gelir):"")+'</td></tr><tr><td>Bakiye</td><td class="n"><b>'+eu(a.bakiye)+'</b></td><td class="g">'+(a.bakiye>=0?"MK alacaklı":"MK borçlu")+'</td></tr></tbody></table>'
            +so.map(function(s){ return '<div style="margin:5px 0"><b>Soru:</b> '+esc(s.soru)+'<br>'+(s.cevap?'<b>Cevap:</b> '+esc(s.cevap):'<span class="uy">MK cevabı bekleniyor</span>')+'</div>'; }).join("")+(bk?'<div class="uy">Cevap bekleyen '+bk+' soru var.</div>':'')+'<div class="as"><button class="b" data-kon>Onayla</button><input data-not placeholder="Red nedeni" style="width:220px;margin:0"><button class="b k" data-kia>Red</button><a class="l" href="mk-prim/#masraf-mk" target="_blank" rel="noopener">Satırları aç / soru sor</a><span class="uy" data-s></span></div></div>'; }).join("")+'</div>';
      document.body.appendChild(p);
      var hesap=function(){ p.querySelectorAll("[data-don]").forEach(function(x){ var t=0,r=0; x.querySelectorAll("[data-r]").forEach(function(c){ c.checked?r++:t+=+c.dataset.t; c.closest("tr").className=c.checked?"sec":""; }); x.querySelector("[data-top]").textContent="Onaylanacak: "+eu(t)+(r?" ("+r+" satır reddedilecek)":""); }); }; hesap();
      p.addEventListener("change",hesap);
      var kapat=function(){ p.remove(); giris(b,sb); };
      p.addEventListener("click",async function(e){ var t=e.target, q; if(t===p||t.closest(".X")) return kapat(); if(q=t.closest("[data-dos]")) return dosyaAc(sb,q.dataset.dos);
        var bt=t.closest("button.b"), X=t.closest(".B"); if(!bt||!X) return; var S=X.querySelector("[data-s]"), nt=X.querySelector("[data-not]").value.trim(), c=[], red=[];
        if(X.dataset.don){ X.querySelectorAll("[data-r]:checked").forEach(function(k){ red.push({id:+k.dataset.r,neden:k.dataset.n||"Reddedildi"}); }); c=["masraf_karar",bt.hasAttribute("data-on")?{p_donem:X.dataset.don,p_karar:"onayla",p_red:red}:{p_donem:X.dataset.don,p_karar:"iade",p_not:nt}]; }
        else if(X.dataset.tal) c=["odeme_talep_karar",{p_id:+X.dataset.tal,p_karar:bt.hasAttribute("data-ton")?"onaylandi":"reddedildi",p_neden:nt}];
        else c=["kasa_karar",{p_donem:X.dataset.kas,p_karar:bt.hasAttribute("data-kon")?"onayla":"iade",p_not:nt}];
        X.querySelectorAll("button.b").forEach(function(k){ k.disabled=true; }); S.textContent="Kaydediliyor…";
        try{ var r=await rpc(sb,c[0],c[1]); n--; X.innerHTML='<b>'+(X.dataset.don&&r!=null?ay(X.dataset.don)+" onaylandı: "+eu(r)+" — ÖB'nin Ödenecek Masraflar'ına düştü.":"Kaydedildi.")+'</b>'; if(!n) setTimeout(kapat,1500); }
        catch(er){ S.textContent="KAYDEDİLEMEDİ: "+er.message; X.querySelectorAll("button.b").forEach(function(k){ k.disabled=false; }); } }); };
  }
  window.MASRAF={giris:giris,pdfTanim:pdfTanim,ic:{bant:bant,islem:islem,rpc:rpc,esc:esc,eu:eu,ay:ay,fd:fd,sayi:sayi,bugun:bugun}}; /* ic: app/prim.js (SANT-PRIM) */
  var t0=Date.now();
  async function oto(){
    var k=document.getElementById("masraf-kisi"), m=document.getElementById("masraf-mk"), o=document.getElementById("masraf-ob"), x=document.getElementById("masraf-ems"); if(!k&&!m&&!o&&!x) return;
    var cli=(typeof ARB_ACTIVE!=="undefined")?ARB_ACTIVE:null, s=null; if(cli&&!document.getElementById("arb-gate")){ try{ s=await cli.auth.getSession(); }catch(e){} }
    if(!(s&&s.data&&s.data.session)){ if(Date.now()-t0<60000) setTimeout(oto,700); return; }
    if(k){ if(String(s.data.session.user.email).toLowerCase()==="int@arbor.com.tr") k.innerHTML=""; else masraf(k,{sb:cli}); }
    if(m){ masraf(m,{sb:cli,mk:true}); talep(m,cli); kasa(m,cli,document.getElementById("mk-kss")); if(location.hash==="#masraf-mk"){ m.querySelectorAll(".msr").forEach(function(x){ x.classList.add("acik"); }); setTimeout(function(){ m.scrollIntoView(); },1500); } }
    if(o) ob(o,cli); if(x){ masraf(x,{sb:cli,mk:true}); x.querySelector(".msr").classList.add("acik"); }
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(oto,500); }); else setTimeout(oto,500);
})();
