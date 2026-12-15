/* FORM-YAZISMA (11.12.2026, Melih): proje yazışmaları (müşteri, firma içi ve dışı) formdan — tek kaynak app/yazisma.js (form_linkler.js yükler).
   window.ARB_YAZISMA.ac(ydId, blok, proje): YD satırının yazışma penceresi (zincir + yeni mail / yanıt).
   Mail MKB (YD2) / MN (YD1) kendi kutusundan edge musteri-yazisma ile gider (Microsoft Graph); konu etiketi [YDn-id].
   Okuma: tablo tk_yazisma (RLS: satırı görebilen form kullanıcısı). Teklif Hazırlama'da YD seçiliyken sol altta «✉ Proje yazışmaları».
   YAZISMA-EK-BUYUK (13.12.2026, Melih): ek boyut sınırı yok — bilgisayardan seçilen dosya önce tk-arsiv yazisma/<yd>/giden/ altına (45 MB parçalar) yüklenir, edge Graph yükleme oturumuyla ekler (üst sınır Exchange gönderim sınırı).
   YD-TEKLIF-FORM (15.12.2026, Melih): «Teklif» seçimi — müşteriye teklif yalnız arşivden seçilerek; edge satırı işler.
   YAZISMA-ARSIV-EK: «📁 Arşivden ekle» — teklif arşivi Excel'leri, Pencad raporları, gönderilen teklif PDF'leri, önceki yazışma ekleri, proje dosyaları (edge islem:dosyalar).
   YAZISMA-CEVAP-BEKLIYOR: YD Satış formlarında son maili dışarıdan gelip cevaplanmamış satırlar (rpc yazisma_bekleyen) üstte bant + satırda «✉ Cevap bekliyor (n gün)». */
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
  var CUR=null, PARCA=45*1024*1024;
  function boy(n){ n=+n||0; return n>1048576?(n/1048576).toFixed(1)+" MB":n>1024?Math.round(n/1024)+" KB":(n?n+" B":""); }
  async function depoYukle(f,yd,m){ /* tarayıcı → tk-arsiv yazisma/<yd>/giden/ (45 MB parçalar) */
    var yol="yazisma/"+yd+"/giden/"+Date.now()+"_"+f.name.replace(/[^\w.\- ]/g,"_"), n=f.size>PARCA?Math.ceil(f.size/PARCA):0;
    var up=async function(y,b){ var r=await fetch(SB+"/storage/v1/object/tk-arsiv/"+y.split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"x-upsert":"true","Content-Type":n?"application/octet-stream":(f.type||"application/octet-stream")},body:b}); if(!r.ok) throw new Error(f.name+" yüklenemedi ("+r.status+")"); };
    if(!n){ m.textContent="Yükleniyor: "+f.name+"…"; await up(yol,f); }
    else for(var i=0;i<n;i++){ m.textContent="Yükleniyor: "+f.name+" — parça "+(i+1)+"/"+n+"…"; await up(yol+".p"+i,f.slice(i*PARCA,Math.min(f.size,(i+1)*PARCA))); }
    return {ad:f.name,tip:f.type||"",bucket:"tk-arsiv",yol:yol,parca:n}; }
  function kapat(){ var b=document.getElementById("yz-bg"); if(b) b.remove(); document.body.style.overflow=""; }
  async function ac(yd,blok,proje){
    yd=+yd; kapat(); CUR={yd:yd,blok:blok,proje:proje,yanit:null};
    var bg=document.createElement("div"); bg.id="yz-bg"; bg.onclick=function(e){ if(e.target===bg||e.target.closest("[data-kapat]")) kapat(); };
    bg.innerHTML='<div id="yz"><div class="bas"><b>Proje yazışmaları — '+esc(proje||("#"+yd))+'</b><span style="font-size:12px;color:#cfe0f0">'+esc(blok||"")+' · ['+esc((blok||"YD")+"-"+yd)+']</span><button data-kapat title="Kapat (Esc)">✕</button></div>'
      +'<div class="ic"><div><div style="font-weight:700;color:#16324f;margin-bottom:6px">Yazışma zinciri</div><div data-liste>Yükleniyor…</div></div>'
      +'<div><div style="font-weight:700;color:#16324f;margin-bottom:6px" data-baslik>Yeni mail</div><div data-uy></div>'
      +'<label>Kime</label><input data-to placeholder="ad@firma.com; ikinci@firma.com"><label>Cc</label><input data-cc>'
      +'<label>Konu</label><input data-konu spellcheck="false"><label>Metin <span style="font-weight:400;color:#5a6b7d">(görseli metne yapıştırabilir ya da sürükleyebilirsiniz; yerinde «[Görsel n]» yazar, mailde orada görünür)</span></label><textarea data-metin data-imla="YAZISMA-IMLA-KAPALI" spellcheck="false" rows="10"></textarea>'
      +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px"><button class="yt" data-gorsel type="button" style="padding:4px 10px">🖼 Metne görsel ekle</button><input type="file" data-gorseldosya accept="image/*" multiple style="display:none"><div data-gorseller style="display:flex;gap:6px;flex-wrap:wrap"></div></div>'
      +'<div style="margin-top:6px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px"><label style="display:flex;gap:4px;align-items:center;margin:0;font-weight:400"><input type="checkbox" data-imza checked style="width:auto"> İmza ekle (logolu standart imza; elle imza yazmayınız)</label><span>Dil <select data-dil style="width:auto;padding:2px 4px"><option value="">Otomatik</option><option value="tr">Türkçe</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option></select></span><a href="#" data-imzaon>İmzayı göster</a></div><div data-imzagos style="display:none;border:1px dashed #cfd8e2;border-radius:6px;padding:6px 8px;margin-top:4px;background:#fff;overflow:auto"></div>'
      +'<label>Ekler</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input type="file" data-ek multiple style="flex:1;min-width:200px"><button class="yt" data-arsiv type="button" style="padding:4px 10px">📁 Arşivden ekle</button></div><div data-seckin style="margin-top:4px"></div>'
      +'<label>Teklif <span style="font-weight:400;color:#5a6b7d">(müşteriye teklif gönderiyorsanız zorunlu)</span></label><select data-teklif><option value="">— Bu mail teklif değil —</option></select><div data-tkbilgi style="font-size:11.5px;color:#5a6b7d;margin-top:2px"></div>'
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
    CUR.arsiv=[];
    /* YAZISMA-GORSEL (15.12.2026, MN): metne satır içi görsel — yapıştır / sürükle / düğme; [Görsel n] yerinde cid ile gider */
    CUR.gorsel=[]; CUR.gno=0;
    var tx=q("[data-metin]");
    var gCiz=function(){ q("[data-gorseller]").innerHTML=CUR.gorsel.map(function(g,i){ return '<span style="position:relative;display:inline-block;border:1px solid #cfd8e2;border-radius:6px;padding:2px;background:#fff"><img src="'+g.url+'" style="height:54px;display:block"><span style="font-size:10.5px;color:#5a6b7d">[Görsel '+g.n+']</span> <a href="#" data-gsil="'+i+'" style="color:#b40000;text-decoration:none">✕</a></span>'; }).join("");
      q("[data-gorseller]").querySelectorAll("[data-gsil]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); var g=CUR.gorsel.splice(+a.dataset.gsil,1)[0]; if(g) tx.value=tx.value.split("[Görsel "+g.n+"]").join(""); gCiz(); }; }); };
    var kucult=function(f){ return new Promise(function(res){ var im=new Image(), u=URL.createObjectURL(f); im.onload=function(){ var W=1400, sc=Math.min(1,W/im.naturalWidth); if(sc===1&&f.size<1.5e6){ res(f); return; } var c=document.createElement("canvas"); c.width=Math.round(im.naturalWidth*sc); c.height=Math.round(im.naturalHeight*sc); var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); var png=/png/i.test(f.type)&&f.size<1.5e6; c.toBlob(function(b){ res(b||f); },png?"image/png":"image/jpeg",0.88); }; im.onerror=function(){ res(f); }; im.src=u; }); };
    var gEkle=async function(fs){ for(var i=0;i<fs.length;i++){ var f=fs[i]; if(!f||!/^image\//.test(f.type||"")) continue; var b=await kucult(f), n=++CUR.gno, uz=/png/i.test(b.type)?"png":"jpg";
        var dosya=new File([b],"gorsel"+n+"."+uz,{type:b.type||"image/jpeg"}); CUR.gorsel.push({n:n,file:dosya,url:URL.createObjectURL(dosya)});
        var t="[Görsel "+n+"]", a=tx.selectionStart!=null?tx.selectionStart:tx.value.length, z=tx.selectionEnd!=null?tx.selectionEnd:a; tx.value=tx.value.slice(0,a)+"\n"+t+"\n"+tx.value.slice(z); tx.selectionStart=tx.selectionEnd=a+t.length+2; }
      gCiz(); };
    /* YAZISMA-GORSEL-URL (15.12.2026, Melih): metinle birlikte kopyalanan görseller (Word/Outlook/web) ve web sayfasından sürüklenen görseller; CORS'ta sunucu (yazisma-url-gorsel) indirir */
    var urlBlob=async function(u){ try{ var r0=await fetch(u); if(r0.ok){ var b0=await r0.blob(); if(/^image\//.test(b0.type)) return b0; } }catch(_e){}
      if(!/^https?:/i.test(u)) return null;
      try{ var r=await fetch(SB+"/functions/v1/yazisma-url-gorsel",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify({url:u})}); var o=await r.json(); if(!o.ok) return null;
        var bs=atob(o.b64), a=new Uint8Array(bs.length); for(var k=0;k<bs.length;k++) a[k]=bs.charCodeAt(k); return new Blob([a],{type:o.tip}); }catch(_e){ return null; } };
    var htmlGorseller=function(h){ var d=document.createElement("div"); d.innerHTML=h||""; return [].map.call(d.querySelectorAll("img"),function(im){ return im.getAttribute("src")||""; }).filter(function(u){ return /^(https?:|data:image\/)/i.test(u); }); };
    var urlEkle=async function(U){ var fs=[], m0=q("[data-msg]"); for(var i=0;i<U.length;i++){ var b=await urlBlob(U[i]); if(b) fs.push(new File([b],"web"+(i+1)+"."+((b.type.split("/")[1]||"png").replace("jpeg","jpg")),{type:b.type})); }
      if(fs.length<U.length&&m0){ m0.style.color="#b40000"; m0.textContent=(U.length-fs.length)+" görsel alınamadı; bilgisayara kaydedip ekleyiniz."; } if(fs.length) await gEkle(fs); };
    var metinKoy=function(t){ var a=tx.selectionStart!=null?tx.selectionStart:tx.value.length, z=tx.selectionEnd!=null?tx.selectionEnd:a; tx.value=tx.value.slice(0,a)+t+tx.value.slice(z); tx.selectionStart=tx.selectionEnd=a+t.length; };
    tx.addEventListener("paste",function(e){ var cd=e.clipboardData; if(!cd) return; var it=cd.items||[], fs=[]; for(var i=0;i<it.length;i++) if(it[i].kind==="file"&&/^image\//.test(it[i].type)) fs.push(it[i].getAsFile());
      var t=cd.getData("text/plain")||"", h=cd.getData("text/html")||"", U=htmlGorseller(h), resimHtml=/<img/i.test(h);
      if(!t.trim()){ if(fs.length){ e.preventDefault(); gEkle(fs); } else if(U.length){ e.preventDefault(); urlEkle(U); } return; }
      if(!fs.length&&!U.length){ if(resimHtml){ var m1=q("[data-msg]"); if(m1){ m1.style.color="#b40000"; m1.textContent="Metindeki görseller kopyalamayla gelmedi; görseli ayrıca kopyalayıp yapıştırınız."; } } return; } /* yalnız metin: olağan yapıştırma */
      e.preventDefault(); metinKoy(t);
      if(U.length) urlEkle(U); else if(fs.length&&resimHtml) gEkle(fs); /* metinsiz seçimin resmi değil, gerçek görsel (Word yerel görselleri) */ });
    tx.addEventListener("dragover",function(e){ e.preventDefault(); });
    tx.addEventListener("drop",function(e){ var dt=e.dataTransfer; if(!dt) return; var fs=[].filter.call(dt.files||[],function(f){ return /^image\//.test(f.type); });
      if(fs.length){ e.preventDefault(); gEkle(fs); return; }
      var U=htmlGorseller(dt.getData("text/html")); if(!U.length){ var ul=(dt.getData("text/uri-list")||"").split(/\r?\n/).filter(function(x){ return x&&x[0]!=="#"; }); if(ul.length&&/\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(ul[0])) U=ul.slice(0,1); }
      if(U.length){ e.preventDefault(); urlEkle(U); } });
    q("[data-gorsel]").onclick=function(){ q("[data-gorseldosya]").click(); };
    q("[data-gorseldosya]").onchange=function(){ gEkle([].slice.call(this.files)); this.value=""; };
    /* YD-TEKLIF-FORM (15.12.2026, Melih): müşteriye teklif yalnız buradan, Teklif arşivinden seçilerek gider; satır kendiliğinden Teklif Teslim Edildi olur */
    try{ var KR=await rest("satis_yd_akis?blok=eq."+encodeURIComponent(CUR.blok||row.blok||"")+"&select=id,proje,musteri,gelen_tarih"), me=KR.filter(function(x){ return x.id===yd; })[0]||{};
      var nz=function(x){ return String(x||"").toLocaleLowerCase("tr").replace(/\s+/g," ").trim(); };
      var ay=KR.filter(function(x){ return nz(x.proje)===nz(me.proje)&&nz(x.musteri)===nz(me.musteri); }), ids=ay.map(function(x){ return x.id; });
      var gel=ay.map(function(x){ return x.gelen_tarih||""; }).filter(Boolean).sort()[0]||"", yeni=gel>"2026-12-01";
      var TL=ids.length?await rest("soum_teklif?yd_satir_id=in.("+ids.join(",")+")&or=(gecerli.is.null,gecerli.eq.true)&select=id,olusturma,proje,firma,ref,net_montaj_haric,para_birimi,iskonto,form_yolu,pdf_yolu,depo_yolu&order=olusturma.desc&limit=40"):[];
      TL=TL.filter(function(t){ return t.net_montaj_haric!=null&&t.iskonto!=null&&(!yeni||t.form_yolu); }); CUR.tl=TL;
      var sel=q("[data-teklif]"); sel.innerHTML='<option value="">— Bu mail teklif değil —</option>'+TL.map(function(t){ return '<option value="'+t.id+'">#'+t.id+' · '+esc(t.ref||"")+' · '+esc(t.firma||t.proje||"")+' · '+Number(t.net_montaj_haric).toLocaleString("tr-TR",{maximumFractionDigits:0})+' '+esc(t.para_birimi||"EUR")+' · '+new Date(t.olusturma).toLocaleDateString("tr-TR")+(t.form_yolu?"":" · eski şablon")+'</option>'; }).join("");
      var bil=function(){ var t=TL.filter(function(x){ return String(x.id)===sel.value; })[0], el=q("[data-tkbilgi]");
        el.innerHTML=!sel.value?(TL.length?"":"Arşivde bu projeye ait gönderilebilir teklif yok"+(yeni?" (01.12.2026'dan sonra gelen projede yalnız Teklif Hazırlama formunda hazırlanan teklifler)":"")+"."):(t&&(t.pdf_yolu||/\.pdf$/i.test(t.depo_yolu||""))?"Teklif PDF'i kendiliğinden eklenecek. Gönderilince satır Teklif Teslim Edildi'ye alınır; tutar ve iskonto arşivden yazılır.":"Bu teklifin PDF'ini (Teklif Hazırlama › PDF) ekleyiniz; PDF'te ref "+esc(t&&t.ref||"")+" aranır. Gönderilince satır Teklif Teslim Edildi'ye alınır."); };
      sel.onchange=bil; bil(); }catch(e){ console.warn(e); }
    /* YAZISMA-IMZA (14.12.2026): standart imza önizlemesi */
    var imzaGoster=async function(){ var g=q("[data-imzagos]"); if(g.style.display==="none"&&!g.dataset.zorla) return; g.innerHTML="Yükleniyor…"; var r=await fn({islem:"imza",yd:CUR.yd,dil:q("[data-dil]").value||undefined}).catch(function(){ return {}; }); g.innerHTML=r.html||"İmza tanımlı değil."; if(r.dil&&!q("[data-dil]").value) q("[data-dil]").title="Otomatik: "+r.dil.toUpperCase(); };
    q("[data-imzaon]").onclick=function(e){ e.preventDefault(); var g=q("[data-imzagos]"); var ac2=g.style.display==="none"; g.style.display=ac2?"":"none"; this.textContent=ac2?"İmzayı gizle":"İmzayı göster"; if(ac2) imzaGoster(); };
    q("[data-dil]").onchange=imzaGoster;
    var seckinCiz=function(){ q("[data-seckin]").innerHTML=CUR.arsiv.map(function(e,i){ return '<span style="display:inline-block;background:#eef3f8;border:1px solid #cfd8e2;border-radius:10px;padding:1px 8px;margin:2px 4px 0 0;font-size:11.5px">📎 '+esc(e.ad)+(e.boyut?' ('+boy(e.boyut)+')':'')+' <a href="#" data-sil="'+i+'" style="color:#b40000;text-decoration:none">✕</a></span>'; }).join("");
      q("[data-seckin]").querySelectorAll("[data-sil]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); CUR.arsiv.splice(+a.dataset.sil,1); seckinCiz(); }; }); };
    q("[data-arsiv]").onclick=async function(){ var o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;background:rgba(10,20,35,.35);z-index:30001;display:flex;align-items:center;justify-content:center";
      o.innerHTML='<div style="background:#fff;border-radius:10px;padding:12px 14px;width:min(860px,95vw);max-height:80vh;display:flex;flex-direction:column;font-size:12.5px"><div style="display:flex;align-items:center;margin-bottom:8px"><b>Arşivden ek seç — '+esc(CUR.proje||("#"+CUR.yd))+'</b><span style="flex:1"></span><button type="button" data-x style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div><div data-l style="overflow:auto;flex:1">Yükleniyor…</div><div style="margin-top:8px;display:flex;gap:8px;align-items:center"><button class="btn" data-ok style="margin-top:0">Seçilenleri ekle</button><span style="color:#5a6b7d">OneDrive proje klasöründeki dosyalar burada görünmez; onları bilgisayara indirip yukarıdaki dosya seçiciyle ekleyiniz.</span></div></div>';
      document.getElementById("yz-bg").appendChild(o); o.querySelector("[data-x]").onclick=function(){ o.remove(); };
      var r=await fn({islem:"dosyalar",yd:CUR.yd}).catch(function(){ return {}; }), L=r.dosyalar||[], El=o.querySelector("[data-l]");
      if(!L.length){ El.innerHTML='<div style="color:#8a97a4">Bu proje için arşivde dosya yok.</div>'; return; }
      var gr={}; L.forEach(function(d,i){ d.i=i; (gr[d.kaynak]=gr[d.kaynak]||[]).push(d); });
      El.innerHTML=Object.keys(gr).map(function(k){ return '<div style="font-weight:700;color:#16324f;margin:8px 0 4px">'+esc(k)+'</div>'+gr[k].map(function(d){ return '<label style="display:flex;gap:8px;align-items:center;font-weight:400;margin:2px 0"><input type="checkbox" data-i="'+d.i+'" style="width:auto">'+esc(d.ad)+' <span style="color:#8a97a4">'+(d.boyut?boy(d.boyut):(d.parca?((d.parca-1)*45)+"–"+(d.parca*45)+" MB":""))+(d.tarih?" · "+new Date(d.tarih).toLocaleDateString("tr-TR"):"")+(d.not?" · "+esc(d.not):"")+'</span></label>'; }).join(""); }).join("");
      o.querySelector("[data-ok]").onclick=function(){ El.querySelectorAll("input:checked").forEach(function(c){ var d=L[+c.dataset.i]; if(!CUR.arsiv.some(function(x){ return x.bucket===d.bucket&&x.yol===d.yol; })) CUR.arsiv.push(d); }); seckinCiz(); o.remove(); }; };
    q("[data-yeni]").onclick=function(){ CUR.yanit=null; q("[data-baslik]").textContent="Yeni mail"; q("[data-yeni]").style.display="none"; };
    q("[data-gonder]").onclick=async function(){
      var b=q("[data-gonder]"), m=q("[data-msg]"); m.textContent=""; m.style.color="#b40000";
      var to=q("[data-to]").value.split(/[;,\s]+/).filter(Boolean), cc=q("[data-cc]").value.split(/[;,\s]+/).filter(Boolean);
      if(!to.length){ m.textContent="Alıcı yazın."; return; } if(!q("[data-metin]").value.trim()){ m.textContent="Metin boş."; return; }
      var ekler=CUR.arsiv.map(function(d){ return {ad:d.ad,tip:d.tip||"",bucket:d.bucket,yol:d.yol,parca:d.parca||0}; }), fs=q("[data-ek]").files;
      var html=esc(q("[data-metin]").value).replace(/\n/g,"<br>"), tkId=+q("[data-teklif]").value||null, TKRE=/(soum|offre|offer|devis|quotation|quote|teklif|angebot)/i, adlar=ekler.map(function(e){ return e.ad; }).concat([].map.call(fs,function(f){ return f.name; }));
      if(!tkId&&adlar.some(function(a){ return /\.pdf$/i.test(a)&&TKRE.test(a); })){ m.textContent="Teklif gönderiyorsanız «Teklif» alanından arşivdeki teklifi seçiniz."; return; }
      b.disabled=true; m.style.color="#5a6b7d";
      try{ for(var i=0;i<fs.length;i++) ekler.push(await depoYukle(fs[i],CUR.yd,m));
        for(var gi=0;gi<(CUR.gorsel||[]).length;gi++){ var gg=CUR.gorsel[gi], tok=esc("[Görsel "+gg.n+"]"); if(html.indexOf(tok)<0) continue; var ge=await depoYukle(gg.file,CUR.yd,m); ge.cid="g"+gg.n+"@arbor"; ekler.push(ge);
          html=html.split(tok).join('<img src="cid:'+ge.cid+'" alt="Görsel '+gg.n+'" style="max-width:100%;height:auto">'); } /* YAZISMA-GORSEL */
      }catch(e){ b.disabled=false; m.style.color="#b40000"; m.textContent=String(e.message||e); return; }
      m.textContent="Gönderiliyor…";
      var r=await fn({islem:"gonder",yd:CUR.yd,to:to,cc:cc,konu:q("[data-konu]").value,html:html,ekler:ekler,yanit_graph_id:CUR.yanit,kisi:kisi(),imza:q("[data-imza]").checked,dil:q("[data-dil]").value||undefined,teklif_id:tkId||undefined}).catch(function(e){ return {error:String(e)}; });
      b.disabled=false; if(!r.ok){ m.style.color="#b40000"; m.textContent=r.hata||r.error||"Gönderilemedi."; return; }
      m.style.color="#1f6b43"; m.textContent="Gönderildi: "+r.konu+(r.not?" — "+r.not:"")+(r.teklif?(r.teklif.hata?" — Satır işlenemedi: "+r.teklif.hata:" — Teklif satıra işlendi ("+Number(r.teklif.net).toLocaleString("tr-TR",{maximumFractionDigits:0})+" "+(r.teklif.pb||"")+(r.teklif.durum?", durum: "+r.teklif.durum:"")+")."):""); q("[data-teklif]").value=""; if(r.teklif&&!r.teklif.hata&&typeof window.ydYenile==="function") try{ window.ydYenile(); }catch(_e){} q("[data-metin]").value=""; q("[data-ek]").value=""; CUR.gorsel=[]; q("[data-gorseller]").innerHTML=""; CUR.arsiv=[]; seckinCiz(); CUR.yanit=null; q("[data-baslik]").textContent="Yeni mail"; q("[data-yeni]").style.display="none"; await liste(q);
    };
  }
  var KIS=null;
  function ad(e,n){ e=String(e||"").toLowerCase(); if(KIS&&KIS[e]) return KIS[e]; if(n&&String(n).toLowerCase()!==e) return String(n).replace(/\s+/g," ").trim(); return e; }
  function govde(h){ h=String(h||""); var re=/<div[^>]*id=["']?(divRplyFwdMsg|appendonsend)|<div[^>]*border-top:\s*solid #(E1E1E1|B5C4DF)|<b>\s*(<span[^>]*>\s*)?(From|De|Von|Kimden|Gönderen)\s*:\s*(<\/span>\s*)?<\/b>|<div[^>]*class=["']?gmail_quote|<blockquote|-----\s*(Original Message|Message d'origine|Ursprüngliche Nachricht)|<hr[^>]*>\s*(<div[^>]*>\s*)*<(p|font|b|span)[^>]*>\s*(<[^>]+>\s*)*(From|De|Von|Kimden)\s*:|(<br>|<p[^>]*>|\n)\s*(Le |On ).{5,160}(a écrit|wrote)\s*:/i, m=re.exec(h);
    if(!m||m.index<20) return h; return h.slice(0,m.index)+'<details style="margin-top:6px"><summary style="cursor:pointer;color:#8a97a4;font-size:11.5px">… önceki mesajlar (alıntı)</summary>'+h.slice(m.index)+'</details>'; }
  async function liste(q){
    if(!KIS){ KIS={}; try{ (await rest("kisiler?select=email,tam_ad&email=not.is.null")).forEach(function(k){ if(k.email) KIS[String(k.email).toLowerCase().trim()]=k.tam_ad; }); }catch(e){} }
    var L=await rest("tk_yazisma?yd_satir_id=eq."+CUR.yd+"&select=id,yon,kimden,kimden_ad,kime,cc,konu,govde_html,onizleme,ekler,tarih,kaynak,graph_id,gonderen_kisi&order=tarih.desc");
    var el=q("[data-liste]"); if(!L.length){ el.innerHTML='<div style="color:#8a97a4">Henüz kayıtlı yazışma yok.</div>'; return; }
    el.innerHTML=L.map(function(x){ var ek=(x.ekler||[]).map(function(e){ return e.yol?'<a href="#" data-ekyol="'+esc(e.yol)+'">📎 '+esc(e.ad)+'</a>':'<span style="font-size:11.5px;color:#8a97a4">📎 '+esc(e.ad)+' (alınmadı)</span>'; }).join("");
      return '<div class="ms '+(x.yon==="giden"?"giden":"")+'"><div class="ust"><b>'+(x.yon==="giden"?"→ ":"← ")+esc(ad(x.kimden,x.kimden_ad))+'</b><span>'+esc(x.konu||"")+'</span><span class="sag">'+esc(new Date(x.tarih).toLocaleString("tr-TR"))+(x.kaynak==="outlook"&&x.yon==="giden"?' · Outlook':'')+'</span></div>'
        +'<div style="font-size:11.5px;color:#667;margin:1px 0 6px">Kime: '+esc((x.kime||[]).map(function(a){ return ad(a); }).join(", "))+((x.cc||[]).length?' &nbsp;·&nbsp; Cc: '+esc(x.cc.map(function(a){ return ad(a); }).join(", ")):'')+'</div>' /* YAZISMA-KIMKIME2 (14.12.2026, Melih «mükerrer, karışık»): başlıkta yalnız gönderen adı, altında Kime/Cc adlarla; alıntılanan önceki mesajlar katlanır */
        +'<div class="gv">'+govde(x.govde_html||esc(x.onizleme||""))+'</div><div class="ek">'+ek+'</div>'
        +(x.yon==="gelen"&&x.graph_id?'<button class="yt" data-yanit="'+esc(x.graph_id)+'" data-konu="'+esc(x.konu||"")+'" data-kimden="'+esc(x.kimden||"")+'" style="margin-top:6px">Yanıtla</button>':'')+'</div>'; }).join("");
    el.querySelectorAll("[data-yanit]").forEach(function(b){ b.onclick=function(){ CUR.yanit=b.dataset.yanit; q("[data-baslik]").textContent="Yanıt"; q("[data-yeni]").style.display="";
      q("[data-to]").value=b.dataset.kimden; var k=b.dataset.konu; q("[data-konu]").value=/^re:/i.test(k)?k:"RE: "+k; q("[data-metin]").focus(); }; });
    el.querySelectorAll("[data-ekyol]").forEach(function(a){ a.onclick=async function(e){ e.preventDefault(); var r=await fn({islem:"ek",yol:a.dataset.ekyol}); if(r.url) window.open(r.url,"_blank"); }; });
    try{ var CI={}; L.forEach(function(x){ (x.ekler||[]).forEach(function(e){ if(e.cid&&e.yol) CI[e.cid]=e.yol; }); }); el.querySelectorAll("img[data-cid]").forEach(function(im){ var y=CI[im.getAttribute("data-cid")]; if(y) fn({islem:"ek",yol:y}).then(function(r){ if(r&&r.url){ im.src=r.url; im.style.maxWidth="100%"; } }); }); }catch(_e){} /* YAZISMA-GORSEL: zincirde satır içi görseller */
  }
  /* YAZISMA-CEVAP-BEKLIYOR: YD Satış formları */
  var BEK={}; function gun(v){ return String(v==null?"":v).replace(".",","); }
  function bekCiz(){ var L=Object.keys(BEK).map(function(k){ return BEK[k]; });
    var bant=document.getElementById("yz-bek"); if(!L.length){ if(bant) bant.remove(); }
    else { if(!bant){ bant=document.createElement("div"); bant.id="yz-bek"; bant.style.cssText="position:sticky;top:0;z-index:8000;background:#fff4e5;border-bottom:2px solid #e0a040;padding:6px 12px;font:13px 'Segoe UI',system-ui,sans-serif;color:#6a3d00"; document.body.insertBefore(bant,document.body.firstChild); }
      var bh='<b>✉ Cevap bekleyen müşteri mailleri ('+L.length+'):</b> '+L.map(function(x){ return '<a href="#" data-yd="'+x.yd_satir_id+'" style="margin-right:10px;color:'+(+x.is_gunu>2?'#b00020':'#6a3d00')+';font-weight:'+(+x.is_gunu>2?'700':'400')+'">'+esc(x.proje||("#"+x.yd_satir_id))+' ('+gun(x.is_gunu)+' g)</a>'; }).join("");
      if(bant.dataset.sig!==bh){ bant.dataset.sig=bh; bant.innerHTML=bh;
      bant.querySelectorAll("[data-yd]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); var x=BEK[a.dataset.yd]; ac(x.yd_satir_id,x.blok,x.proje); }; }); } }
    document.querySelectorAll("tr[data-yd]").forEach(function(tr){ var x=BEK[tr.dataset.yd], sp=tr.querySelector(".yz-rb");
      if(!x){ if(sp){ if(sp.previousSibling&&sp.previousSibling.nodeName==="BR") sp.previousSibling.remove(); sp.remove(); } return; } if(sp) return; var td=tr.querySelector("td"); /* No sütunu: düzenlenebilir hücreye konmaz */
      if(!td) return; sp=document.createElement("span"); sp.className="yz-rb"; sp.textContent="✉ "+gun(x.is_gunu)+" g"; sp.title="Cevap bekliyor: son mail müşteriden geldi ("+gun(x.is_gunu)+" iş günü) — tıklayınca yazışmalar açılır"; 
      sp.style.cssText="display:inline-block;margin-left:4px;font-size:11px;font-weight:700;color:#fff;background:"+(+x.is_gunu>2?"#c0392b":"#e08a00")+";border-radius:8px;padding:0 6px;cursor:pointer";
      ["mousedown","pointerdown","dblclick"].forEach(function(t){ sp.addEventListener(t,function(e){ e.stopPropagation(); }); });
      sp.dataset.yz=x.yd_satir_id; td.appendChild(document.createElement("br")); td.appendChild(sp); }); }
  async function bekYukle(){ var blok=/satis-yd1/.test(location.pathname)?"YD1":/satis-yd2/.test(location.pathname)?"YD2":null; if(!blok||!token()) return;
    try{ var r=await fetch(SB+"/rest/v1/rpc/yazisma_bekleyen",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:"{}"}); if(!r.ok) return; var L=await r.json();
      BEK={}; (L||[]).filter(function(x){ return x.blok===blok; }).forEach(function(x){ BEK[x.yd_satir_id]=x; }); bekCiz(); }catch(e){} }
  if(/\/app\/satis-yd[12]\//.test(location.pathname)){ setTimeout(bekYukle,4000); setInterval(bekYukle,120000);
    window.addEventListener("click",function(e){ var sp=e.target&&e.target.closest&&e.target.closest(".yz-rb"); if(!sp) return; e.preventDefault(); e.stopImmediatePropagation(); var x=BEK[sp.dataset.yz]; if(x) ac(x.yd_satir_id,x.blok,x.proje); },true); /* YD-NO-PRJ belge yakalayıcısından önce */
    var bekT=null; new MutationObserver(function(){ clearTimeout(bekT); bekT=setTimeout(bekCiz,300); }).observe(document.documentElement,{childList:true,subtree:true}); }
  window.ARB_YAZISMA={ac:ac,bekleyen:bekYukle};
  /* Teklif Hazırlama: YD seçiliyken «✉ Yazışmalar» */
  if(/\/app\/soum\//.test(location.pathname)){
    var fab=document.createElement("button"); fab.id="yz-fab"; fab.textContent="✉ Proje yazışmaları"; fab.onclick=function(){ try{ var y=ydId(); if(y) ac(y,null,null); }catch(e){} };
    document.addEventListener("DOMContentLoaded",function(){ document.body.appendChild(fab); }); if(document.body) document.body.appendChild(fab);
    setInterval(function(){ var y=null; try{ y=ydId(); }catch(e){} fab.style.display=y?"":"none"; },1500);
  }
})();
