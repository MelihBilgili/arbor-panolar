/* FORM-YAZISMA (11.12.2026, Melih): proje yazışmaları (müşteri, firma içi ve dışı) formdan — tek kaynak app/yazisma.js (form_linkler.js yükler).
   window.ARB_YAZISMA.ac(ydId, blok, proje): YD satırının yazışma penceresi (zincir + yeni mail / yanıt).
   Mail MKB (YD2) / MN (YD1) kendi kutusundan edge musteri-yazisma ile gider (Microsoft Graph); konu etiketi [xxxxx-yy] (PROJE-NO 18.12.2026: ana proje no-revizyon no; zincir projenin tüm revizyonlarını gösterir).
   Okuma: tablo tk_yazisma (RLS: satırı görebilen form kullanıcısı). Teklif Hazırlama'da YD seçiliyken sol altta «✉ Proje yazışmaları».
   YAZISMA-EK-BUYUK (13.12.2026, Melih): ek boyut sınırı yok — bilgisayardan seçilen dosya önce tk-arsiv yazisma/<yd>/giden/ altına (45 MB parçalar) yüklenir, edge Graph yükleme oturumuyla ekler (üst sınır Exchange gönderim sınırı).
   YD-TEKLIF-FORM (15.12.2026, Melih): «Teklif» seçimi — müşteriye teklif yalnız arşivden seçilerek; edge satırı işler.
   YAZISMA-ARSIV-EK: «📁 Arşivden ekle» — teklif arşivi Excel'leri, Pencad raporları, gönderilen teklif PDF'leri, önceki yazışma ekleri, proje dosyaları (edge islem:dosyalar).
   CEVIRI (17.12.2026, Melih): her mailde «🌐 Türkçe», eklerde 🌐, zincir başlığında «Tümünü Türkçeye çevir» ve «Dosya çevir» (app/ceviri.js).
   YAZISMA-TASLAK-TEKLIF (21.12.2026, Melih): Teklif Bekleniyor satırının teklifi «Teklif Müşteriye Gönderilmeyi Bekliyor» (soum_teklif.durum=gonderilecek) olunca DB tetikleyicisi yazisma_taslak'a taslak açar; pencere açılınca taslak yüklenir (İlk teklif/Revizyon, teklif seçili, teklif PDF'i ekte), kullanıcı düzeltip «💾 Taslağı kaydet» ya da Gönder; satır Teklif Bekleniyor'dan çıkınca taslak kapanır. Formda No altında «📝 Taslak» ve üstte bant.
   TEKLIF-GEREKSINIM-DEGERLENDIRME (21.12.2026, Melih): taslakta Claude'un cevaplı mail metni (edge teklif-degerlendir hazirla) ve müşteri gereksinim/soru karşılama değerlendirmesi; teklif maili (İlk teklif/Revizyon) Gönder'de gönderilecek metinle değerlendirme yenilenir, kullanıcı sonuna kadar okuyup «Anladım» demeden gitmez ([[CEVAP GEREKLİ]] yer tutucusu kalmışsa da gitmez).
   YAZISMA-DIL-CEVIR (23.12.2026, Melih; MUSTERI-DIL-OTO'nun yerine): dış alıcılı mailde yazışma dilinde olmayan ibareler Gönder'de metin kutusunda ve konuda yazışma diline çevrilir (edge ceviri islem:musteri), mail GİTMEZ; uyarı çıkar, ikinci Gönder'de gider. Sarı zemin temizlenir; denetlenemezse mail gitmez.
   YAZISMA-CEVAP-BEKLIYOR: YD Satış formlarında son maili dışarıdan gelip cevaplanmamış satırlar (rpc yazisma_bekleyen) başlıkta düğme (YD-BANT-CIP) + satırda «✉ Cevap bekliyor (n gün)».
   YAZISMA-EKRAN-261215 (15.12.2026, Melih — «Proje Yazışmaları Ekranı – İyileştirme Önerileri»):
     1 tam ekran, büyük metin alanı, zincir okla açılır/kapanır (YAZISMA-ZINCIR-AC, localStorage yz_zincir)
     2 ekler sürükle-bırak, her seçim listeye eklenir (YAZISMA-EK-SURUKLE)
     3 Kime/Cc otomatik tamamlama (YAZISMA-ADRES, rpc yazisma_adresler)
     4 Mail türü: Proje yazışması / İlk teklif / Revizyon / Takip (YAZISMA-TUR, tk_yazisma.mail_turu)
     5 müşteriye hazır şablonlar, dil otomatik (YAZISMA-SABLON)
     6 biçimli metin: kalın, italik, altı çizili, renk, yazı tipi, boyut (YAZISMA-BICIM; görseller metnin içinde) */
(function(){
  if(window.ARB_YAZISMA) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc", FN=SB+"/functions/v1/musteri-yazisma";
  function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  /* YAZISMA-OTURUM (18.12.2026): önce bu formun kendi oturumu (ARB_STORE); yoksa en yeni oturum. Aynı tarayıcıda açık başka formun (ör. Teklif Hazırlama) oturumu alınınca YD satırı okunamıyor, «Arşivde gönderilebilir teklif yok» çıkıyordu. */
  function token(){ var best=null;
    try{ var ks=(typeof ARB_STORE!=="undefined")?ARB_STORE:null; if(ks){ var o=JSON.parse(localStorage.getItem(ks)||"null"); if(o&&o.currentSession) o=o.currentSession; if(o&&o.access_token&&(!o.expires_at||o.expires_at*1000>Date.now()+30000)) return o.access_token; } }catch(e){}
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  function kisi(){ try{ var m=/\/app\/([^\/]+)\//.exec(location.pathname), k=JSON.parse(localStorage.getItem("arb_kisi_"+(m?m[1]+"/":""))||"null"); return (k&&k.kod)||""; }catch(e){ return ""; } }
  function rest(p){ return fetch(SB+"/rest/v1/"+p,{headers:{apikey:KEY,Authorization:"Bearer "+token()}}).then(function(r){ return r.ok?r.json():[]; }); }
  function rpc(n,b){ return fetch(SB+"/rest/v1/rpc/"+n,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify(b||{})}).then(function(r){ return r.ok?r.json():[]; }); }
  /* YAZISMA-EK-AC (24.12.2026, Melih): maile eklenen dosyanın adına basınca dosya açılır (kendiliğinden eklenen teklif PDF'leri, arşivden seçilenler, bilgisayardan bırakılanlar); edge islem:ekac. Tarayıcının gösteremediği tür (Excel, Word…) iner */
  var GORUR=/\.(pdf|png|jpe?g|gif|webp|txt)$/i;
  function blobAc(b,ad,w){ var m=(/\.([a-z0-9]+)$/i.exec(ad||"")||[])[1], t={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",txt:"text/plain"}[String(m||"").toLowerCase()], u=URL.createObjectURL(new Blob([b],{type:t||"application/octet-stream"}));
    if(t){ if(w) w.location.href=u; else window.open(u,"_blank"); } else { if(w) w.close(); var a=document.createElement("a"); a.href=u; a.download=ad||"dosya"; document.body.appendChild(a); a.click(); a.remove(); }
    setTimeout(function(){ URL.revokeObjectURL(u); },600000); }
  async function ekAc(e,yd){ if(!e) return; var w=window.open("","_blank"); try{ if(w) w.document.write("Dosya açılıyor…"); }catch(_e){}
    try{ var r=await fn({islem:"ekac",yd:yd,bucket:e.bucket,yol:e.yol,parca:e.parca||0,ad:e.ad}); if(!r||!r.urls||!r.urls.length) throw new Error((r&&(r.hata||r.error))||"Dosya bulunamadı");
      if(r.urls.length===1&&GORUR.test(e.ad||"")){ if(w) w.location.href=r.urls[0]; else window.open(r.urls[0],"_blank"); return; }
      var P=[]; for(var i=0;i<r.urls.length;i++){ var x=await fetch(r.urls[i]); if(!x.ok) throw new Error("Dosya okunamadı"); P.push(await x.blob()); } blobAc(new Blob(P),e.ad,w);
    }catch(z){ if(w) w.close(); alert("«"+(e.ad||"Dosya")+"» açılamadı: "+(z.message||z)); } }
  function degFn(b){ return fetch(SB+"/functions/v1/teklif-degerlendir",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+token()},body:JSON.stringify(b)}).then(function(r){ return r.json().then(function(o){ o.__s=r.status; return o; }); }); }
  /* TEKLIF-GEREKSINIM-DEGERLENDIRME: değerlendirme penceresi; zorunlu=true iken sonuna kadar okunup (eksik varsa onay kutusu) «Anladım» ile kapanır */
  var DURUM_G={karsilanmadi:["Karşılanmadı","#b40000","#fde8e8",0],kismen:["Kısmen","#a35a00","#fff1dc",1],belirsiz:["Belirsiz","#5a5a00","#fbf7d5",2],karsilandi:["Karşılandı","#1f6b43","#e7f5ec",3]};
  /* MUSTERI-DIL-OTO */
  var DILAD={fr:"Fransızca",en:"İngilizce",de:"Almanca",tr:"Türkçe"};
  function icAdres(a){ return /@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk|woodenwindowscompany\.co\.uk|holzfenstertueren\.de)$/i.test(a); }
  function trVar(t){ t=String(t||""); return /[ğĞşŞıİ]/.test(t)||/ (ve|ile|için|olarak|teklif|teklifte|teklifimiz|adet|bir|merhaba|kasa|dahil|verildi|yapıldı|yok|değil|istenen|uygun) /.test(" "+t.toLowerCase().replace(/[^\p{L}]+/gu," ")+" "); }
  function sariTemizle(k){ k.querySelectorAll("[style*='background']").forEach(function(e){ if(/255,\s*245,\s*157|#fff59d/i.test(e.style.background+" "+e.style.backgroundColor)){ e.style.background=""; e.style.backgroundColor=""; if(!e.getAttribute("style")) e.removeAttribute("style"); } }); }
  /* IKINCI-OKUMA (29.12.2026, Melih): değerlendirme ve mail metni birbirinden habersiz iki kez okunur; fark ve mail hatası burada gösterilir */
  function ikinciKutu(z){ if(!z) return ''; var M=z.mail||[], kir=z.durum==="yapilamadi"||z.fark||M.length;
    if(z.durum==="suruyor") return '<div style="color:#5a6b7d;margin-bottom:6px">⏳ İkinci okuma sürüyor (yaklaşık yarım dakika). Bu sırada maddeleri okuyabilirsiniz.</div>';
    return '<div style="background:'+(kir?'#fff1dc':'#e7f5ec')+';border-radius:8px;padding:6px 10px;margin-bottom:6px"><b>İkinci okuma:</b> '+(z.durum==="yapilamadi"?'yapılamadı ('+esc(z.neden||"")+'). Maddeleri ve mail metnini kendiniz kontrol ediniz.':(z.fark?z.fark+' maddede ilk okumadan farklı (aşağıda işaretli).':'maddelerde fark yok.')+(M.length?'':' Mail metninde hata bulunmadı.'))
      +(M.length?'<div style="margin-top:4px;color:#b40000"><b>Mail metninde kontrol edilecekler:</b><ul style="margin:2px 0 0 18px;padding:0">'+M.map(function(x){ return '<li>«'+esc(x.ifade)+'» – '+esc(x.sorun)+'</li>'; }).join("")+'</ul></div>':'')+'</div>'; }
  function degGoster(sonuc,o){ o=o||{}; return new Promise(function(res){ var L=((sonuc&&sonuc.maddeler)||[]).slice().sort(function(a,b){ return ((DURUM_G[a.durum]||[0,0,0,2])[3])-((DURUM_G[b.durum]||[0,0,0,2])[3]); });
    var say={}; L.forEach(function(m){ say[m.durum]=(say[m.durum]||0)+1; }); var eksik=L.filter(function(m){ return m.durum!=="karsilandi"; }).length;
    var ov=document.createElement("div"); ov.id="yz-deg"; ov.style.cssText="position:fixed;inset:0;background:rgba(10,20,35,.45);z-index:30002;display:flex;align-items:center;justify-content:center";
    /* DEG-YANIT (25.12.2026, Melike Başaran; Melih onayı): her madde ve değerlendirmenin tamamı için «Yanıtla»; yanıtla yeniden değerlendirilir, gereği kalmayan uyarı kalkar */
    var yanB=function(no){ return o.id?'<button type="button" data-yan="'+no+'" style="font:inherit;font-size:12px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:8px;padding:1px 10px;cursor:pointer">Yanıtla</button>':''; };
    var satir=function(m){ var d=DURUM_G[m.durum]||["?","#444","#eee"]; return '<div style="border-left:4px solid '+d[1]+';background:'+d[2]+';border-radius:6px;padding:6px 10px;margin:6px 0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><b style="color:'+d[1]+'">'+d[0]+'</b><span style="font-size:11px;background:#fff;border-radius:6px;padding:0 6px">'+(m.tur==="soru"?"❓ Soru":"📐 Gereksinim")+'</span><b>'+esc(m.konu||"")+'</b>'+(m.nasil&&m.nasil!=="yok"?'<span style="font-size:11px;color:#5a6b7d">· '+esc(m.nasil)+'</span>':'')+(m.durum!=="karsilandi"?'<span style="flex:1"></span>'+yanB(+m.no||0):'')+'</div>'
      +'<div style="margin-top:2px">'+esc(m.istek||"")+'</div>'+(Array.isArray(m.okuma)?'<div style="margin-top:2px;color:#8a2b00"><b>İki okuma farklı, kontrol ediniz:</b> '+m.okuma.map(function(z,i){ return (i+1)+") "+((DURUM_G[z.durum]||["?"])[0])+(z.aciklama?" – "+esc(z.aciklama):""); }).join(" · ")+'</div>':m.aciklama?'<div style="margin-top:2px;color:#33404d"><b>Değerlendirme:</b> '+esc(m.aciklama)+'</div>':'')
      +(m.yanit?'<div style="margin-top:2px;color:#1f4a73"><b>Yanıt:</b> '+esc(m.yanit)+'</div>':'')+((m.kaynak||m.alinti)?'<div style="margin-top:2px;font-size:11.5px;color:#5a6b7d">Kaynak: '+esc(m.kaynak||"")+(m.alinti?' — <i>«'+esc(m.alinti)+'»</i>':'')+'</div>':'')+'</div>'; };
    var acikL=L.filter(function(m){ return m.durum!=="karsilandi"; }), tamL=L.filter(function(m){ return m.durum==="karsilandi"; });
    ov.innerHTML='<div style="background:#fff;border-radius:10px;width:min(980px,96vw);max-height:90vh;display:flex;flex-direction:column;font:13px \'Segoe UI\',system-ui,sans-serif">'
      +'<div style="background:#16324f;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;align-items:center;gap:10px"><b>Müşteri gereksinimleri ve soruları — teklif ve mail metniyle karşılanma değerlendirmesi</b>'+(eksik?yanB(0):'')+'<span style="flex:1"></span>'+(o.zorunlu?'':'<button type="button" data-x style="border:0;background:none;color:#fff;font-size:18px;cursor:pointer">✕</button>')+'</div>'
      +'<div data-ic style="overflow:auto;padding:10px 14px;flex:1">'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px">'+["karsilanmadi","kismen","belirsiz","karsilandi"].map(function(k){ var d=DURUM_G[k]; return '<span style="background:'+d[2]+';color:'+d[1]+';border-radius:8px;padding:2px 8px;font-weight:700">'+d[0]+': '+(say[k]||0)+'</span>'; }).join("")+'</div>'
      +(sonuc&&sonuc.ozet?'<div style="background:#f3f6fa;border-radius:8px;padding:6px 10px;margin-bottom:6px"><b>Özet:</b> '+esc(sonuc.ozet)+'</div>':'')
      +(sonuc&&sonuc.pdf===false?'<div style="color:#b40000;margin-bottom:6px">Teklif PDF metni okunamadı; değerlendirme yalnız teklif özet bilgileriyle yapıldı.</div>':'')
      +'<div data-ikk>'+ikinciKutu(sonuc&&sonuc.ikinci)+'</div>'
      +(L.length?'':'<div style="color:#5a6b7d">Kaynaklarda müşteri gereksinimi ya da sorusu bulunamadı.</div>')
      +(acikL.length?'<div style="font-weight:700;color:#b40000;margin-top:8px">Eksikler ve belirsizler ('+acikL.length+')</div>'+acikL.map(satir).join(""):'')
      +(tamL.length?'<details'+(acikL.length?'':' open')+' style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;color:#1f6b43">Karşılananlar ('+tamL.length+')</summary>'+tamL.map(satir).join("")+'</details>':'')
      +'<div data-son style="height:1px"></div></div>'
      +(o.zorunlu?'<div style="border-top:1px solid #dde3ea;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">'+(eksik?'<label style="display:flex;gap:6px;align-items:center;font-weight:400"><input type="checkbox" data-ok style="width:auto"> Müşterinin karşılanmayan / kısmen karşılanan / belirsiz '+eksik+' gereksinim ve sorusunu okudum, bunların bilincindeyim.</label>':'')+'<span style="flex:1"></span><span data-uy2 style="font-size:12px;color:#8a97a4">Sonuna kadar okuyunuz.</span><button type="button" data-geri style="font:inherit;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:8px;padding:6px 12px;cursor:pointer">Geri dön, düzelteyim</button><button type="button" data-anla disabled style="font:inherit;font-weight:600;color:#fff;border:0;border-radius:8px;padding:8px 18px;background:#9aa6b2;cursor:not-allowed">Anladım — gönder</button></div>':'')+'</div>';
    document.body.appendChild(ov);
    var ic=ov.querySelector("[data-ic]"), okundu=false, anla=ov.querySelector("[data-anla]"), kt=ov.querySelector("[data-ok]");
    var sur=function(){ return !!(o.zorunlu&&o.id&&sonuc&&sonuc.ikinci&&sonuc.ikinci.durum==="suruyor"); };
    var guncelle=function(){ if(!anla) return; if(!okundu&&ic.scrollTop+ic.clientHeight>=ic.scrollHeight-8) okundu=true; anla.disabled=!(okundu&&(!kt||kt.checked))||sur(); anla.style.background=anla.disabled?"#9aa6b2":"#2e7d54"; anla.style.cursor=anla.disabled?"not-allowed":"pointer"; var u=ov.querySelector("[data-uy2]"); if(u) u.textContent=!okundu?"Sonuna kadar okuyunuz.":(kt&&!kt.checked?"Onay kutusunu işaretleyiniz.":sur()?"İkinci okuma bitince açılır…":""); };
    ic.addEventListener("scroll",guncelle); if(kt) kt.onchange=guncelle; setTimeout(guncelle,50);
    ov.querySelectorAll("[data-yan]").forEach(function(b){ b.onclick=function(){ var no=+b.dataset.yan||0, k=no?b.closest("div[style*='border-left']"):ic, v=k.querySelector("[data-yankutu]"); if(v){ v.querySelector("textarea").focus(); return; }
      v=document.createElement("div"); v.setAttribute("data-yankutu","1"); v.style.cssText="margin:6px 0;background:#fff;border:1px solid #9fb4c9;border-radius:8px;padding:8px"; v.innerHTML='<textarea rows="2" placeholder="'+(no?"Bu madde neden karşılandı ya da neden gerekmiyor?":"Değerlendirmeye yanıtınız (birden çok maddeyi kapsayabilir)")+'" style="width:100%;box-sizing:border-box;font:inherit"></textarea><div style="display:flex;gap:8px;align-items:center;margin-top:4px"><button type="button" data-yg style="font:inherit;font-weight:600;border:0;border-radius:8px;padding:4px 14px;background:#1f4a73;color:#fff;cursor:pointer">Yanıtı işle</button><button type="button" data-yv style="font:inherit;border:1px solid #9fb4c9;background:#fff;border-radius:8px;padding:3px 10px;cursor:pointer">Vazgeç</button><span data-yd style="font-size:12px;color:#5a6b7d"></span></div>';
      if(no) k.appendChild(v); else k.insertBefore(v,k.firstChild); var ta=v.querySelector("textarea"), dd=v.querySelector("[data-yd]"), g=v.querySelector("[data-yg]"); ta.focus(); if(!no) k.scrollTop=0; v.querySelector("[data-yv]").onclick=function(){ v.remove(); };
      g.onclick=async function(){ var t=ta.value.trim(); if(t.length<3){ dd.textContent="Yanıtınızı yazınız."; return; } g.disabled=true; if(anla) anla.disabled=true; dd.textContent="Yanıt değerlendiriliyor (yaklaşık yarım dakika)…";
        var y=await degFn({islem:"yanit",id:o.id,no:no,yanit:t,kisi:o.kisi||""}).catch(function(e){ return {error:String(e)}; }); if(!y||y.error||!y.sonuc){ g.disabled=false; guncelle(); dd.style.color="#b40000"; dd.textContent="Yanıt işlenemedi: "+((y&&y.error)||"bilinmeyen hata")+" — yeniden deneyiniz."; return; }
        ov.remove(); res(degGoster(y.sonuc,o)); }; }; });
    /* IKINCI-ARKADA (29.12.2026, Melih: denetim kullanıcıyı yavaşlatmasın): pencere hemen açılır, ikinci okuma okurken biter. Fark yoksa yalnız kutu değişir (işaret ve kaydırma korunur); fark varsa pencere yeni sonuçla çizilir, yazılmakta olan yanıt varsa kapanması beklenir */
    if(sur()) (async function(){ var y=null, bas=Date.now(); while(ov.isConnected){ y=await degFn({islem:"ikinci_durum",id:o.id}).catch(function(){ return null; }); if(!ov.isConnected) return; if(y&&y.sonuc&&y.sonuc.ikinci&&y.sonuc.ikinci.durum!=="suruyor") break; if(Date.now()-bas>120000){ y={sonuc:Object.assign({},sonuc,{ikinci:{durum:"yapilamadi",neden:"sonuç alınamadı"}})}; break; } await new Promise(function(z){ setTimeout(z,3000); }); }
      if(!ov.isConnected) return; var z=y.sonuc.ikinci;
      if(!z.fark&&!(z.mail||[]).length){ sonuc.ikinci=z; ov.querySelector("[data-ikk]").innerHTML=ikinciKutu(z); guncelle(); return; }
      while(ov.isConnected&&ov.querySelector("[data-yankutu]")) await new Promise(function(c){ setTimeout(c,500); });
      if(!ov.isConnected) return; ov.remove(); res(degGoster(y.sonuc,o)); })();
    var x=ov.querySelector("[data-x]"); if(x) x.onclick=function(){ ov.remove(); res(false); };
    var g0=ov.querySelector("[data-geri]"); if(g0) g0.onclick=function(){ ov.remove(); res(false); };
    if(anla) anla.onclick=function(){ ov.remove(); res(true); }; }); }
  /* YAZISMA-GONDER-KONTROL: «[RAL ____]», «[…]», «[[CEVAP GEREKLİ …]]», «____», «???» */
  function bosluklar(t){ var L=(String(t||"").match(/\[\[[^\]]*\]\]|\[[^\[\]]*(?:_{2,}|…|\.{3}|\?{2,}|X{2,}|x{3,})[^\[\]]*\]|\[\s*\]|_{3,}|\?{3,}/g)||[]).map(function(x){ return x.replace(/\s+/g," "); }); return L.filter(function(x,i){ return L.indexOf(x)===i; }); }
  /* YAZISMA-EKSIK-EK (28.12.2026; Villejuif MLE ve FNE maillerinde «SansPose» PDF'i metinde yazıyor, ekte yoktu): metinde adı geçen dosya eklerde yoksa döner */
  function eksikEk(t,adlar){ var N=function(x){ return String(x||"").normalize("NFC").toLowerCase().replace(/[\s_]+/g,"_"); }, A=adlar.map(N), L=String(t||"").replace(/https?:\/\/\S+/gi," ").match(/[^\s()\[\]«»"“”<>:;,\/]+\.(?:pdf|xlsx?|docx?|dwg|zip)(?![\w.])/gi)||[]; return L.filter(function(x,i){ return L.indexOf(x)===i&&!A.some(function(a){ return a.indexOf(N(x))>=0; }); }); }
  function yabanciMusteri(yd,t){ return fetch(SB+"/rest/v1/rpc/yazisma_yabanci_musteri",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify({p_yd:yd,p_metin:t})}).then(function(r){ if(!r.ok) throw new Error("sunucu "+r.status); return r.json(); }).then(function(L){ return Array.isArray(L)?L:[]; }); }
  function gkSec(ed,x){ try{ var w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT), n, a=String(x||"").toLowerCase(); while((n=w.nextNode())){ var i=n.nodeValue.toLowerCase().indexOf(a); if(i<0) continue; var r=document.createRange(); r.setStart(n,i); r.setEnd(n,i+a.length); ed.focus(); var g=getSelection(); g.removeAllRanges(); g.addRange(r); n.parentElement.scrollIntoView({block:"center"}); return; } }catch(e){} }
  function yama(p,b){ return fetch(SB+"/rest/v1/"+p,{method:"PATCH",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(b)}).then(function(r){ return r.ok; }); }
  function fn(b){ return fetch(FN,{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+token()},body:JSON.stringify(b)}).then(function(r){ return r.json().then(function(o){ o.__s=r.status; return o; }); }); }
  function lsAl(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } }
  function lsKoy(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  var st=document.createElement("style");
  st.textContent="#yz-bg{position:fixed;inset:0;background:#fff;z-index:30000;font-family:'Segoe UI',system-ui,sans-serif}" /* YAZISMA-EKRAN-261215: tam ekran */
   +"#yz{background:#fff;width:100vw;height:100vh;display:flex;flex-direction:column;font-size:13px;color:#1c2430}"
   +"#yz .bas{background:#16324f;color:#fff;padding:10px 16px;display:flex;gap:10px;align-items:center;flex:none}#yz .bas b{font-size:15px}"
   +"#yz .bas button{margin-left:auto;font:inherit;font-size:16px;background:#2a4a6b;color:#fff;border:0;border-radius:6px;padding:2px 10px;cursor:pointer}"
   +"#yz .ic{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:0}#yz .ic.kapali{grid-template-columns:44px minmax(0,1fr)}"
   +"#yz .zn{border-right:1px solid #e3e8ee;display:flex;flex-direction:column;min-height:0;background:#f7f9fb}#yz .zn .zb{display:flex;align-items:center;gap:8px;padding:8px 12px;font-weight:700;color:#16324f;border-bottom:1px solid #e3e8ee;flex:none}"
   +"#yz .zn .zb button{font:inherit;font-size:14px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:6px;padding:0 8px;cursor:pointer}#yz .zn [data-liste]{overflow:auto;flex:1;padding:10px 12px}"
   +"#yz .ic.kapali .zn .zb{writing-mode:vertical-rl;transform:rotate(180deg);height:100%;justify-content:flex-end;border:0;cursor:pointer;padding:12px 8px}#yz .ic.kapali .zn [data-liste],#yz .ic.kapali .zn [data-cvhep],#yz .ic.kapali .zn [data-cvdos]{display:none}"
   +"#yz .yaz{display:flex;flex-direction:column;min-height:0;overflow:auto;padding:10px 18px 14px}"
   +"#yz .ms{border:1px solid #e3e8ee;border-radius:9px;padding:8px 10px;margin-bottom:8px;background:#fff}#yz .ms.giden{background:#eef6ee;border-color:#cfe5d5}"
   +"#yz .ms .ust{display:flex;gap:8px;font-size:11.5px;color:#5a6b7d;margin-bottom:4px}#yz .ms .ust b{color:#16324f}#yz .ms .ust .sag{margin-left:auto}"
   +"#yz .ms .gv{max-height:260px;overflow:auto;font-size:12.5px;white-space:normal}#yz .ms .gv img{max-width:100%;height:auto!important}#yz .ms .gv img[data-cid]:not([src]){display:none}#yz .gyok{display:inline-block;font-size:11.5px;color:#8a4b00;background:#fff4e5;border-radius:6px;padding:1px 7px}"
   +"#yz .zs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}#yz .zs button{font:inherit;font-size:12px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:12px;padding:2px 10px;cursor:pointer}#yz .zs button.on{background:#1f4a73;border-color:#1f4a73;color:#fff}"
   +"#yz .kg{border:1px solid #d5dee8;border-radius:9px;background:#fff;margin-bottom:8px}#yz .kg>.kb{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:2px 8px;padding:8px 10px;cursor:pointer;font-size:12.5px;color:#1c2430}#yz .kg>.kb:hover{background:#f2f6fa;border-radius:9px}#yz .kg>.kb:focus-visible{outline:2px solid #6f93b8;border-radius:9px}"
   +"#yz .kb .kk{font-weight:600;color:#16324f;overflow-wrap:anywhere}#yz .kb .ka{grid-column:2/4;font-size:11.5px;color:#5a6b7d}#yz .kb .ok{color:#5a6b7d}#yz .kg.acik>.kb .ok{transform:rotate(90deg)}#yz .kg .ki{display:none;padding:2px 10px 4px}#yz .kg.acik .ki{display:block}#yz .kg .ki .ms+.ms{margin-left:18px}"
   +"#yz .ek a{display:inline-block;margin:4px 6px 0 0;font-size:11.5px;color:#1f4a73}"
   +"#yz .tur{display:inline-block;font-size:10.5px;font-weight:700;border-radius:8px;padding:0 6px;background:#e7eef6;color:#1f4a73}"
   +"#yz label{display:block;font-size:11.5px;font-weight:600;color:#3c4f63;margin:8px 0 3px}#yz input,#yz select,#yz textarea{box-sizing:border-box;font:inherit;padding:6px 9px;border:1px solid #cfd8e2;border-radius:8px}#yz input[type=text],#yz input:not([type]){width:100%}"
   +"#yz .satir{display:grid;grid-template-columns:70px minmax(0,1fr);gap:6px 10px;align-items:center}#yz .satir label{margin:0}"
   +"#yz .btn{font:inherit;font-weight:600;background:#2e7d54;color:#fff;border:0;border-radius:8px;padding:8px 18px;cursor:pointer}#yz .btn:disabled{background:#9aa6b2;cursor:not-allowed}"
   +"#yz .uy{background:#fff7e6;border:1px solid #f3d9a4;color:#7a4b00;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:12.5px}"
   +"#yz .yt{font:inherit;font-size:11px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:10px;padding:1px 8px;cursor:pointer}"
   +"#yz .arac{display:flex;gap:4px;align-items:center;flex-wrap:wrap;border:1px solid #cfd8e2;border-bottom:0;border-radius:8px 8px 0 0;background:#f4f7fa;padding:4px 6px;margin-top:8px}"
   +"#yz .arac button{font:inherit;min-width:28px;height:26px;border:1px solid transparent;background:none;border-radius:5px;cursor:pointer;color:#16324f}#yz .arac button:hover{border-color:#9fb4c9;background:#fff}#yz .arac select{padding:2px 4px;height:26px;font-size:12px}#yz .arac input[type=color]{width:30px;height:26px;padding:0 2px;border-radius:5px}#yz .arac .ay{width:1px;height:18px;background:#cfd8e2;margin:0 3px}"
   +"#yz .gb{position:fixed;z-index:5;outline:2px solid #2f6fad;pointer-events:none}#yz .gb i{position:absolute;bottom:-7px;width:13px;height:13px;background:#2f6fad;border:2px solid #fff;border-radius:3px;box-sizing:border-box;pointer-events:auto;touch-action:none}#yz .gb i[data-kose=sag]{right:-7px;cursor:nwse-resize}#yz .gb i[data-kose=sol]{left:-7px;cursor:nesw-resize}#yz .gba{position:fixed;z-index:6;gap:3px;align-items:center;background:#fff;border:1px solid #cfd8e2;border-radius:8px;box-shadow:0 3px 12px rgba(0,0,0,.18);padding:4px 6px;font-size:12px;white-space:nowrap}#yz .gba button{border:1px solid #cfd8e2;background:#f6f8fa;border-radius:5px;padding:2px 7px;font-size:12px;cursor:pointer;color:#1c2430}#yz .gba span{color:#5a6b7d;margin-left:4px}"
   +"#yz [data-metin]{flex:1;min-height:340px;border:1px solid #cfd8e2;border-radius:0 0 8px 8px;padding:12px 14px;overflow:auto;outline:none;font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4;background:#fff}#yz [data-metin] img{max-width:100%;height:auto}#yz [data-metin]:focus{border-color:#6f93b8}"
   +"#yz .birak{border:2px dashed #b9c8d8;border-radius:8px;padding:8px 10px;color:#5a6b7d;font-size:12px;cursor:pointer;background:#fafcfe}#yz .birak.uzr{border-color:#2e7d54;background:#eef6ee;color:#1f6b43}"
   +"#yz .cip{display:inline-block;background:#eef3f8;border:1px solid #cfd8e2;border-radius:10px;padding:1px 8px;margin:4px 4px 0 0;font-size:11.5px}"
   +"#yz-ac{position:fixed;z-index:30002;background:#fff;border:1px solid #b9c8d8;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.18);max-height:260px;overflow:auto;font:12.5px 'Segoe UI',system-ui,sans-serif}#yz-ac div{padding:5px 10px;cursor:pointer;white-space:nowrap}#yz-ac div.s,#yz-ac div:hover{background:#e7eef6}#yz-ac small{color:#7a8794;margin-left:6px}"
   +"#yz-fab{position:fixed;left:16px;bottom:16px;z-index:9000;font:600 13px 'Segoe UI',system-ui,sans-serif;background:#1f4a73;color:#fff;border:0;border-radius:22px;padding:9px 16px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;display:none}";
  st.textContent+="#yz [data-metin],#yz .yaz,#yz .ms .gv,#yz .zn [data-liste]{scrollbar-width:thin!important}#yz [data-metin],#yz .ms,#yz [data-imzagos]{user-select:text}";
  (document.head||document.documentElement).appendChild(st);
  /* YAZISMA-METIN-SEC (15.12.2026, MN): sayfadaki sürükleyerek kaydırma (ARBOR-DRAGSCROLL) yazışma metninde fareyle seçimi engellemesin */
  window.addEventListener("mousedown",function(e){ var n=e.target; if(n&&n.nodeType!==1) n=n.parentElement; if(n&&n.closest&&n.closest("#yz [data-metin],#yz .ms,#yz [data-imzagos]")) e.stopPropagation(); },true);
  var CUR=null, PARCA=45*1024*1024;
  function boy(n){ n=+n||0; return n>1048576?(n/1048576).toFixed(1)+" MB":n>1024?Math.round(n/1024)+" KB":(n?n+" B":""); }
  /* YAZISMA-EK-BELLEK (28.12.2026, MN talebi; Melih onayı): seçilen dosya hemen belleğe alınır; sonradan taşınır ya da değişirse gönderim «Failed to fetch» ile durmaz. Okunamayan ek adıyla bildirilir. 100 MB üstü dosya gönderirken okunur */
  function ekBellek(f){ if(f.size>100*1048576||typeof f.arrayBuffer!=="function") return; f.arrayBuffer().then(function(b){ var L=CUR&&CUR.dosya, i=L?L.indexOf(f):-1; if(i>=0) L[i]=new File([b],f.name,{type:f.type,lastModified:f.lastModified}); }).catch(function(){}); }
  async function depoYukle(f,yd,m){
    try{ await f.slice(0,1).arrayBuffer(); }catch(_e){ throw new Error("«"+f.name+"» okunamadı: dosya seçildikten sonra değişmiş ya da taşınmış. Eki listeden kaldırıp yeniden seçiniz, sonra tekrar Gönder'e basınız."); }
    return depoYukle0(f,yd,m).catch(function(e){ throw /Failed to fetch|NetworkError|Load failed/i.test(String(e&&e.message||e))?new Error("«"+f.name+"» yüklenemedi: dosya değişmiş olabilir ya da bağlantı kesildi. Eki kaldırıp yeniden seçiniz."):e; }); }
  async function depoYukle0(f,yd,m){ /* tarayıcı → tk-arsiv yazisma/<yd>/giden/ (45 MB parçalar) */
    var yol="yazisma/"+yd+"/giden/"+Date.now()+"_"+f.name.replace(/[^\w.\- ]/g,"_"), n=f.size>PARCA?Math.ceil(f.size/PARCA):0;
    var up=async function(y,b){ var r=await fetch(SB+"/storage/v1/object/tk-arsiv/"+y.split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"x-upsert":"true","Content-Type":n?"application/octet-stream":(f.type||"application/octet-stream")},body:b}); if(!r.ok) throw new Error(f.name+" yüklenemedi ("+r.status+")"); };
    if(!n){ m.textContent="Yükleniyor: "+f.name+"…"; await up(yol,f); }
    else for(var i=0;i<n;i++){ m.textContent="Yükleniyor: "+f.name+" — parça "+(i+1)+"/"+n+"…"; await up(yol+".p"+i,f.slice(i*PARCA,Math.min(f.size,(i+1)*PARCA))); }
    return {ad:f.name,tip:f.type||"",bucket:"tk-arsiv",yol:yol,parca:n}; }
  function acKapat(){ var a=document.getElementById("yz-ac"); if(a) a.remove(); }
  function kapat(){ acKapat(); var b=document.getElementById("yz-bg"); if(b) b.remove(); document.body.style.overflow=""; }
  /* YAZISMA-SABLON (15.12.2026, Melih): müşteriye doğrudan gönderilebilir şablonlar; dil satırın ülkesinden (edge dilBul ile aynı) */
  var TUR=[["yazisma","Proje yazışması"],["ilk","İlk teklif maili"],["rev","Revizyon (revize teklif) maili"],["takip","Takip maili"]];
  var SAB={
    fr:{selam:"Bonjour,",ilk:"Vous trouverez en pièce jointe notre offre pour le projet {p}.",rev:"Vous trouverez en pièce jointe notre offre révisée pour le projet {p}.",takip:"Nous revenons vers vous au sujet de notre offre pour le projet {p}{t}. Avez-vous pu en prendre connaissance ?",tarih:" transmise le {d}",kapanis:"Nous restons à votre disposition pour tout complément d'information.",konu:{ilk:"Offre – {p}",rev:"Offre révisée – {p}",takip:"Relance – Offre {p}"}},
    en:{selam:"Hello,",ilk:"Please find attached our offer for the {p} project.",rev:"Please find attached our revised offer for the {p} project.",takip:"We are following up on our offer for the {p} project{t}. Have you had a chance to review it?",tarih:" sent on {d}",kapanis:"Please do not hesitate to contact us should you need any further information.",konu:{ilk:"Offer – {p}",rev:"Revised offer – {p}",takip:"Follow-up – Offer {p}"}},
    de:{selam:"Guten Tag,",ilk:"anbei erhalten Sie unser Angebot für das Projekt {p}.",rev:"anbei erhalten Sie unser überarbeitetes Angebot für das Projekt {p}.",takip:"wir kommen auf unser Angebot für das Projekt {p}{t} zurück. Hatten Sie bereits Gelegenheit, es zu prüfen?",tarih:" vom {d}",kapanis:"Für Rückfragen stehen wir Ihnen gerne zur Verfügung.",konu:{ilk:"Angebot – {p}",rev:"Überarbeitetes Angebot – {p}",takip:"Nachfrage – Angebot {p}"}},
    tr:{selam:"Merhaba,",ilk:"{p} projesi için teklifimizi ekte bilgilerinize sunarız.",rev:"{p} projesi için revize teklifimizi ekte bilgilerinize sunarız.",takip:"{p} projesi için{t} ilettiğimiz teklifimizle ilgili değerlendirmenizi rica ederiz.",tarih:" {d} tarihinde",kapanis:"Her türlü sorunuz için hizmetinizdeyiz.",konu:{ilk:"Teklif – {p}",rev:"Revize teklif – {p}",takip:"Teklif takibi – {p}"}}};
  /* YD2-KAPANIS (31.12.2026, Melike Başaran; Melih onayı): YD2 teklif mailinin sonuna standart kapanış; şirket ve proje adı kendiliğinden. Metin iki yerdedir: app/yazisma.js ve edge teklif-degerlendir */
  var KAPANIS={"en": ["We are very keen to secure this project and would welcome the opportunity to work with you and the {f} team on {p} Project. We believe we can offer a competitive package and provide the quality, service, and support required to successfully deliver the window package.","We hope our quotation meets your requirements and that you will consider our offer favourably. If there is anything we can do to strengthen our proposal or bring it more closely in line with your requirements, please let me know and we would be happy to review it with you.","We look forward to hearing from you."],"de": ["Wir sind an diesem Projekt sehr interessiert und würden uns freuen, beim Projekt {p} mit Ihnen und dem Team von {f} zusammenzuarbeiten. Wir sind überzeugt, Ihnen ein wettbewerbsfähiges Paket sowie die Qualität, den Service und die Unterstützung bieten zu können, die für die erfolgreiche Umsetzung der Fensterarbeiten erforderlich sind.","Wir hoffen, dass unser Angebot Ihren Anforderungen entspricht und Sie es wohlwollend prüfen. Falls wir unser Angebot verbessern oder noch besser an Ihre Anforderungen anpassen können, lassen Sie es mich bitte wissen; wir gehen es gerne gemeinsam mit Ihnen durch.","Wir freuen uns auf Ihre Rückmeldung."],"fr": ["Nous sommes très intéressés par ce projet et serions heureux de travailler avec vous et l'équipe de {f} sur le projet {p}. Nous pensons pouvoir vous proposer une offre compétitive ainsi que la qualité, le service et l'accompagnement nécessaires à la bonne réalisation du lot menuiseries.","Nous espérons que notre offre répond à vos attentes et qu'elle retiendra votre attention. Si nous pouvons l'améliorer ou l'adapter davantage à vos exigences, n'hésitez pas à me le faire savoir ; nous l'examinerons volontiers avec vous.","Dans l'attente de votre retour."],"tr": ["Bu projeyi üstlenmeyi çok istiyoruz; {p} projesinde sizinle ve {f} ekibiyle çalışmaktan memnuniyet duyarız. Rekabetçi bir teklif sunabileceğimize ve pencere işinin başarıyla tamamlanması için gereken kaliteyi, hizmeti ve desteği sağlayabileceğimize inanıyoruz.","Teklifimizin ihtiyaçlarınızı karşıladığını ve olumlu değerlendireceğinizi umuyoruz. Teklifimizi güçlendirmek ya da taleplerinize daha uygun hâle getirmek için yapabileceğimiz bir şey varsa lütfen bildiriniz; sizinle birlikte gözden geçirmekten memnuniyet duyarız.","Dönüşünüzü bekliyoruz."]};
  function yd2Kapanis(blok,tur,dil,f,p){ if(blok!=="YD2"||(tur!=="ilk"&&tur!=="rev")) return ""; var F=String(f||"").trim(), P=String(p||"").trim().replace(/\s+project$/i,""), n=function(s){ return s.replace("{f}",function(){ return esc(F); }).replace("{p}",function(){ return esc(P); }); }; if(!F||!P) return ""; return (KAPANIS[dil]||KAPANIS.en).map(function(s){ return "<p>"+n(s)+"</p>"; }).join(""); }
  /* YD2-DOK-EK (31.12.2026, Melike Başaran; Melih onayı): İngiltere teklif mailine garanti belgesi (985; antetsiz 1074 arşivlendi), Almanya'ya 1067, 9007 ve Almanca garanti 9005; aynı projeye daha önce gönderilmiş belge yeniden eklenmez */
  function dokListe(blok,ulke,proje,tur,giden){ if(blok!=="YD2"||(tur!=="ilk"&&tur!=="rev")) return []; var u=String(ulke||"").trim(), uk=/^(UK|GB|ENG?)$/i.test(u)||/ingiltere|england|kingdom|britain/i.test(u)||(!u&&/london|londra/i.test(proje||"")), de=/^DE$/i.test(u)||/almanya|germany|deutschland/i.test(u);
    var L=uk?[["985.pdf","ARBOR Warranty Terms and Product Maintenance.pdf"]]:de?[["1067.pdf","ARBOR Gebrauch, Pflege und Reinigung - Anleitung.pdf"],["9007.pdf","ARBOR Prozessphasen - Präsentation.pdf"],["9005.pdf","ARBOR Produktgarantie.pdf"]]:[];
    return L.filter(function(x){ return (giden||[]).indexOf(x[1])<0; }).map(function(x){ return {ad:x[1],tip:"application/pdf",bucket:"dokumanlar",yol:x[0],parca:0,oto:1}; }); }
  /* TN-TASLAKTA-VAR (31.12.2026, Melike Başaran; Melih onayı): hazır metinde zaten geçen müşteri notu «taslakta var» gösterilir, ikinci kez eklenmez; bütün sayılar ve anlamlı kelimelerin en az %70'i metinde olmalı */
  function notMetinde(not,metin){ var N=function(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i"); }, a=N(not), b=N(metin), sy=a.match(/\d+(?:[.,]\d+)?/g)||[], B={}; (b.match(/[a-z]{4,}/g)||[]).forEach(function(w){ B[w.slice(0,6)]=1; }); var SB={}; (b.match(/\d+(?:[.,]\d+)?/g)||[]).forEach(function(w){ SB[w.replace(",",".")]=1; });
    var W=(a.match(/[a-z]{4,}/g)||[]).map(function(w){ return w.slice(0,6); }).filter(function(w,i,L){ return L.indexOf(w)===i; }); if(W.length<3) return false; if(sy.some(function(s){ return !SB[s.replace(",",".")]; })) return false; return W.filter(function(w){ return B[w]; }).length/W.length>=0.7; }
  function dilBul(row,d){ if(/^(tr|en|fr|de)$/.test(d||"")) return d; var u=String(row.ulke||"").toUpperCase(); if(/^(DE|AT|CH)$/.test(u)||/almanya|avusturya|isviçre|germany|deutschland/i.test(row.ulke||"")) return "de"; if(u==="FR"||/fransa|france/i.test(row.ulke||"")||row.blok==="YD1") return "fr"; if(u==="TR"||/türkiye|turkey/i.test(row.ulke||"")) return "tr"; return "en"; }
  function trh(v,dil){ if(!v) return ""; var d=new Date(v); if(isNaN(d)) return ""; return d.toLocaleDateString(dil==="en"?"en-GB":dil==="de"?"de-DE":dil==="tr"?"tr-TR":"fr-FR"); }
  /* YAZISMA-ADRES (15.12.2026, Melih): Kime/Cc otomatik tamamlama — rpc yazisma_adresler (kişiler, YD ilgilileri, tüm yazışma adresleri); bu projenin adresleri üstte */
  var ADR=null;
  async function adresler(){ if(ADR) return ADR; ADR=[]; try{ ADR=(await rpc("yazisma_adresler",{}))||[]; }catch(e){} return ADR; }
  function nrmA(s){ return String(s||"").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i"); }
  function tamamla(inp){ var sec=0, L=[];
    var ciz=function(){ acKapat(); var v=inp.value, a=v.slice(0,inp.selectionStart==null?v.length:inp.selectionStart), m=/([^;,\s]*)$/.exec(a), t=nrmA(m?m[1]:""); if(t.length<2) return;
      var proj=(CUR&&CUR.projAdr)||{}, var_=v.toLowerCase();
      L=(ADR||[]).filter(function(x){ return (nrmA(x.adres).indexOf(t)>=0||nrmA(x.ad).indexOf(t)>=0)&&var_.indexOf(x.adres+";")<0; })
        .sort(function(x,y){ return (proj[y.adres]?1:0)-(proj[x.adres]?1:0)||(nrmA(y.adres).indexOf(t)===0?1:0)-(nrmA(x.adres).indexOf(t)===0?1:0)||y.adet-x.adet; }).slice(0,10);
      if(!L.length) return; sec=0; var r=inp.getBoundingClientRect(), d=document.createElement("div"); d.id="yz-ac"; d.style.left=r.left+"px"; d.style.top=(r.bottom+2)+"px"; d.style.minWidth=r.width+"px";
      d.innerHTML=L.map(function(x,i){ return '<div data-i="'+i+'"'+(i===0?' class="s"':'')+'>'+esc(x.adres)+(x.ad?'<small>'+esc(x.ad)+'</small>':'')+(proj[x.adres]?'<small>· bu proje</small>':'')+'</div>'; }).join("");
      document.body.appendChild(d); d.querySelectorAll("[data-i]").forEach(function(o){ o.onmousedown=function(e){ e.preventDefault(); koy(+o.dataset.i); }; }); };
    var koy=function(i){ var x=L[i]; if(!x) return; var v=inp.value, p=inp.selectionStart==null?v.length:inp.selectionStart, a=v.slice(0,p).replace(/[^;,\s]*$/,""), z=v.slice(p).replace(/^[^;,\s]*/,"");
      inp.value=a+x.adres+"; "+z.replace(/^[;,\s]+/,""); var q2=(a+x.adres+"; ").length; inp.setSelectionRange(q2,q2); acKapat(); };
    inp.setAttribute("autocomplete","off");
    inp.addEventListener("input",function(){ adresler().then(ciz); });
    inp.addEventListener("blur",function(){ setTimeout(acKapat,150); });
    inp.addEventListener("keydown",function(e){ var d=document.getElementById("yz-ac"); if(!d) return; var o=d.querySelectorAll("[data-i]");
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); sec=(sec+(e.key==="ArrowDown"?1:-1)+o.length)%o.length; o.forEach(function(x,i){ x.className=i===sec?"s":""; }); o[sec].scrollIntoView({block:"nearest"}); }
      else if(e.key==="Enter"||e.key==="Tab"){ e.preventDefault(); koy(sec); }
      else if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); acKapat(); } }); }
  /* YAZISMA-BICIM (15.12.2026, Melih): biçimli metin — yapıştırılan HTML temizlenir (Word/Outlook artıkları), stil yalnız biçim özellikleri */
  var IZIN_STIL=/^(font-weight|font-style|text-decoration|text-decoration-line|color|background-color|font-family|font-size|text-align)$/i;
  function temizle(h){ var d=document.createElement("div"); d.innerHTML=String(h||"").replace(/<!--[\s\S]*?-->/g,"").replace(/<\/?(o|w|v|m|st1):[^>]*>/gi,"");
    d.querySelectorAll("script,style,meta,link,title,xml,head,iframe,object,embed,form,input,button").forEach(function(e){ e.remove(); });
    d.querySelectorAll("*").forEach(function(e){ [].slice.call(e.attributes).forEach(function(a){ var n=a.name.toLowerCase();
      if(n==="style"){ var s=a.value.split(";").map(function(p){ var k=p.split(":")[0].trim(); return IZIN_STIL.test(k)&&!/mso-/i.test(p)?p.trim():""; }).filter(Boolean).join(";"); if(s) e.setAttribute("style",s); else e.removeAttribute("style"); }
      else if(!(n==="href"&&e.tagName==="A")&&!(n==="src"&&e.tagName==="IMG")&&!(n==="colspan"||n==="rowspan")) e.removeAttribute(a.name); }); });
    return d.innerHTML; }
  async function ac(yd,blok,proje){
    yd=+yd; kapat(); CUR={yd:yd,blok:blok,proje:proje,yanit:null,dosya:[],arsiv:[],gorsel:{},gno:0,projAdr:{},oto:""};
    var zAcik=lsAl("yz_zincir","1")!=="0";
    var bg=document.createElement("div"); bg.id="yz-bg"; bg.onclick=function(e){ if(e.target.closest("[data-kapat]")) kapat(); };
    bg.innerHTML='<div id="yz"><div class="bas"><b>Proje yazışmaları — '+esc(proje||("#"+yd))+'</b><span style="font-size:12px;color:#cfe0f0">'+esc(blok||"")+' · <span data-pno>['+esc((blok||"YD")+"-"+yd)+']</span></span><button data-kapat title="Kapat">✕</button></div>'
      +'<div class="ic'+(zAcik?'':' kapali')+'"><div class="zn"><div class="zb" data-zb><button type="button" data-zac title="Yazışma zincirini aç/kapat">◀</button><span>Yazışma zinciri <span data-zsay style="font-weight:400;color:#5a6b7d"></span></span><button type="button" data-cvhep style="margin-left:auto;font-size:12px;font-weight:400" title="Zincirdeki bütün mailleri Türkçe gösterir; yeniden basınca orijinaline döner">🌐 Tümünü Türkçeye çevir</button><button type="button" data-cvdos style="font-size:12px;font-weight:400" title="Projenin dosyalarını (mail ekleri, proje klasörü) Türkçeye çevir">🌐 Dosya çevir</button></div><div data-liste>Yükleniyor…</div></div>'
      +'<div class="yaz"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><b style="font-size:14px;color:#16324f" data-baslik>Yeni mail</b><button class="yt" data-yeni style="display:none">Yanıt yerine yeni mail</button></div><div data-uy></div>'
      +'<div class="satir"><label>Mail türü</label><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><select data-tur>'+TUR.map(function(t){ return '<option value="'+t[0]+'">'+t[1]+'</option>'; }).join("")+'</select>'
      +'<span data-tkalan style="display:none;align-items:center;gap:6px"><b style="font-size:11.5px;color:#3c4f63">Teklif</b><select data-teklif style="max-width:520px"><option value="">— Arşivden teklif seçiniz —</option></select></span>'
      +'<span style="font-size:12px">Dil <select data-dil style="padding:2px 4px"><option value="">Otomatik</option><option value="fr">Français</option><option value="en">English</option><option value="de">Deutsch</option><option value="tr">Türkçe</option></select></span><button class="yt" type="button" data-sablon title="Seçili tür ve dilin şablonunu metne yeniden uygula">↺ Şablonu uygula</button></div>'
      +'<span></span><div data-tkbilgi style="font-size:11.5px;color:#5a6b7d"></div>'
      +'<label>Kime</label><input data-to placeholder="Yazmaya başlayın — kayıtlı adresler önerilir; birden fazla adresi ; ile ayırın">'
      +'<label>Cc</label><input data-cc placeholder="İsteğe bağlı">'
      +'<label>Konu</label><input data-konu spellcheck="true"></div><div data-tnot></div>'
      +'<div class="arac" data-arac>'
      +'<button type="button" data-k="bold" title="Kalın (Ctrl+B)"><b>K</b></button><button type="button" data-k="italic" title="İtalik (Ctrl+I)"><i>İ</i></button><button type="button" data-k="underline" title="Altı çizili (Ctrl+U)"><u>A</u></button><span class="ay"></span>'
      +'<select data-font title="Yazı tipi"><option value="">Yazı tipi</option><option>Calibri</option><option>Arial</option><option>Verdana</option><option>Tahoma</option><option>Georgia</option><option>Times New Roman</option><option>Courier New</option></select>'
      +'<select data-boyut title="Yazı boyutu"><option value="">Boyut</option><option value="2">Küçük</option><option value="3">Normal</option><option value="4">Büyük</option><option value="5">Daha büyük</option></select>'
      +'<input type="color" data-renk value="#c00000" title="Yazı rengi (seçili metne)"><button type="button" data-renkuy title="Son rengi seçili metne uygula" style="color:#c00000;font-weight:700">A</button><span class="ay"></span>'
      +'<button type="button" data-k="insertUnorderedList" title="Madde işaretli liste">• ≡</button><button type="button" data-k="insertOrderedList" title="Numaralı liste">1.≡</button><button type="button" data-k="removeFormat" title="Biçimi temizle">⌫ Biçim</button><span class="ay"></span>'
      +'<button type="button" data-gorsel title="Metne görsel ekle (görseli yapıştırabilir ya da sürükleyebilirsiniz; boyutlandırmak için görsele tıklayınız)">🖼 Görsel</button><input type="file" data-gorseldosya accept="image/*" multiple style="display:none"></div>'
      +'<div data-metin contenteditable="true" spellcheck="true" data-imla="YAZISMA-IMLA-DIL"></div>'
      +'<div style="margin-top:6px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px"><label style="display:flex;gap:4px;align-items:center;margin:0;font-weight:400"><input type="checkbox" data-imza checked style="width:auto"> İmza ekle (logolu standart imza; elle imza yazmayınız)</label><a href="#" data-imzaon>İmzayı göster</a></div><div data-imzagos style="display:none;border:1px dashed #cfd8e2;border-radius:6px;padding:6px 8px;margin-top:4px;background:#fff;overflow:auto"></div>'
      +'<label>Ekler</label><div style="display:flex;gap:8px;align-items:stretch;flex-wrap:wrap"><div class="birak" data-birak style="flex:1;min-width:240px">📎 Dosyaları buraya sürükleyip bırakın ya da tıklayıp seçin — birden fazla dosya; her seçim listeye eklenir</div><input type="file" data-ek multiple style="display:none"><button class="yt" data-arsiv type="button" style="padding:4px 10px;border-radius:8px">📁 Arşivden ekle</button></div><div data-seckin></div>'
      +'<div style="display:flex;gap:10px;align-items:center;margin-top:12px"><button class="btn" data-gonder>Gönder</button><span data-msg style="font-size:12px"></span></div></div></div></div>';
    document.body.appendChild(bg); document.body.style.overflow="hidden";
    var q=function(s){ return bg.querySelector(s); };
    var ed=q("[data-metin]");
    document.addEventListener("keydown",function k(e){ if(!document.getElementById("yz-bg")){ document.removeEventListener("keydown",k); return; } if(e.key!=="Escape"||document.getElementById("yz-ac")) return; var t=e.target; if(t&&(t===ed||ed.contains(t)||/INPUT|SELECT|TEXTAREA/.test(t.tagName))) return; kapat(); document.removeEventListener("keydown",k); });
    /* YAZISMA-ZINCIR-AC: zincir okla açılır/kapanır */
    var zSet=function(a){ q(".ic").classList.toggle("kapali",!a); lsKoy("yz_zincir",a?"1":"0"); };
    q("[data-cvdos]").onclick=function(e){ e.stopPropagation(); if(window.ARB_CEVIRI) ARB_CEVIRI.proje(yd,CUR.proje); };
    q("[data-cvhep]").onclick=async function(e){ e.stopPropagation(); if(!window.ARB_CEVIRI) return; var h=this, tr=h.dataset.tr!=="1", B=[].slice.call(bg.querySelectorAll("[data-liste] [data-cv]")).filter(function(b){ return !!b.closest(".ms").querySelector(".cvk").__cvTr!==tr; }), n=0; if(tr&&B.length>20&&!confirm(B.length+" mail Türkçeye çevrilecek; birkaç dakika sürebilir. Devam edilsin mi?")) return; /* CEVIRI-COK */ h.disabled=true;
      await Promise.all([0,1,2].map(async function(){ while(B.length&&document.body.contains(h)){ var b=B.shift(); await ARB_CEVIRI.kap(b.closest(".ms").querySelector(".cvk"),b); h.textContent="Çevriliyor… ("+(++n)+")"; } })); h.dataset.tr=tr?"1":""; h.textContent=tr?"↩ Tümünü orijinal göster":"🌐 Tümünü Türkçeye çevir"; h.disabled=false; };
    q("[data-zb]").onclick=function(e){ if(e.target.closest("[data-zac]")||q(".ic").classList.contains("kapali")) zSet(q(".ic").classList.contains("kapali")); };
    var row=(await rest("satis_yd_akis?id=eq."+yd+"&select=proje,musteri,ilgili_ad,ilgili_mail,blok,ulke,teklif_teslim_tarihi,proje_no"))[0]||{};
    if(row.proje_no&&q("[data-pno]")) q("[data-pno]").textContent="["+row.proje_no+"]"; /* PROJE-NO (18.12.2026, Melih): başlıkta xxxxx-yy */
    if(!CUR.blok) CUR.blok=row.blok; CUR.row=row; CUR.proje=CUR.proje||row.proje||"";
    q("[data-to]").value=row.ilgili_mail?row.ilgili_mail+"; ":"";
    tamamla(q("[data-to]")); tamamla(q("[data-cc]")); adresler();
    var d=await fn({islem:"durum"}).catch(function(){ return {}; });
    if(!d.hazir){ q("[data-uy]").innerHTML='<div class="uy">Gönderme henüz kapalı: Microsoft 365 uygulama kaydı bilgi işlem firmasında bekliyor. Zincir, bağlantı kurulunca dolmaya başlar.</div>'; q("[data-gonder]").disabled=true; }
    /* --- biçimli editör --- */
    var aralik=null;
    var aralikKaydet=function(){ var s=window.getSelection(); if(s&&s.rangeCount&&ed.contains(s.getRangeAt(0).commonAncestorContainer)) aralik=s.getRangeAt(0).cloneRange(); };
    document.addEventListener("selectionchange",aralikKaydet);
    var aralikGeri=function(){ ed.focus(); if(aralik){ var s=window.getSelection(); s.removeAllRanges(); s.addRange(aralik); } };
    var kom=function(c,v){ aralikGeri(); try{ document.execCommand("styleWithCSS",false,true); }catch(_e){} document.execCommand(c,false,v==null?null:v); aralikKaydet(); };
    q("[data-arac]").addEventListener("mousedown",function(e){ if(e.target.closest("button")) e.preventDefault(); });
    q("[data-arac]").querySelectorAll("[data-k]").forEach(function(b){ b.onclick=function(){ kom(b.dataset.k); }; });
    q("[data-font]").onchange=function(){ if(this.value) kom("fontName",this.value); this.value=""; };
    q("[data-boyut]").onchange=function(){ if(this.value) kom("fontSize",this.value); this.value=""; };
    q("[data-renk]").onchange=function(){ q("[data-renkuy]").style.color=this.value; kom("foreColor",this.value); };
    q("[data-renkuy]").onclick=function(){ kom("foreColor",q("[data-renk]").value); };
    var htmlKoy=function(h){ aralikGeri(); document.execCommand("insertHTML",false,h); aralikKaydet(); };
    /* YAZISMA-GORSEL (15.12.2026, MN) + BICIM: görsel metnin içine yerleşir (img data-g); gönderirken cid ile satır içi gider */
    var kucult=function(f){ return new Promise(function(res){ var im=new Image(), u=URL.createObjectURL(f); im.onload=function(){ var W=1400, sc=Math.min(1,W/im.naturalWidth); if(sc===1&&f.size<1.5e6){ res(f); return; } var c=document.createElement("canvas"); c.width=Math.round(im.naturalWidth*sc); c.height=Math.round(im.naturalHeight*sc); var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); var png=/png/i.test(f.type)&&f.size<1.5e6; c.toBlob(function(b){ res(b||f); },png?"image/png":"image/jpeg",0.88); }; im.onerror=function(){ res(f); }; im.src=u; }); };
    var gHazirla=async function(f){ var b=await kucult(f), n=++CUR.gno, uz=/png/i.test(b.type)?"png":"jpg"; var dosya=new File([b],"gorsel"+n+"."+uz,{type:b.type||"image/jpeg"}); var url=URL.createObjectURL(dosya); CUR.gorsel[n]={file:dosya,url:url}; return {n:n,url:url}; };
    var gEkle=async function(fs){ for(var i=0;i<fs.length;i++){ var f=fs[i]; if(!f||!/^image\//.test(f.type||"")) continue; var g=await gHazirla(f); htmlKoy('<img data-g="'+g.n+'" src="'+g.url+'" style="max-width:100%;height:auto"><br>'); } };
    var urlBlob=async function(u){ try{ var r0=await fetch(u); if(r0.ok){ var b0=await r0.blob(); if(/^image\//.test(b0.type)) return b0; } }catch(_e){}
      if(!/^https?:/i.test(u)) return null;
      try{ var r=await fetch(SB+"/functions/v1/yazisma-url-gorsel",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify({url:u})}); var o=await r.json(); if(!o.ok) return null;
        var bs=atob(o.b64), a=new Uint8Array(bs.length); for(var k=0;k<bs.length;k++) a[k]=bs.charCodeAt(k); return new Blob([a],{type:o.tip}); }catch(_e){ return null; } }; /* YAZISMA-GORSEL-URL */
    var uyar=function(t){ var m0=q("[data-msg]"); m0.style.color="#b40000"; m0.textContent=t; };
    var yabanciGorseller=async function(dosyalar){ /* editördeki data-g'siz görseller: indir ya da yapıştırılan dosyayla eşle */
      var L=[].slice.call(ed.querySelectorAll("img:not([data-g])")), fi=0, kayip=0;
      for(var i=0;i<L.length;i++){ var im=L[i], u=im.getAttribute("src")||"", b=null;
        if(/^(https?:|data:image\/|blob:)/i.test(u)) b=await urlBlob(u);
        if(!b&&dosyalar&&fi<dosyalar.length) b=dosyalar[fi++];
        if(!b){ im.remove(); kayip++; continue; }
        var g=await gHazirla(b instanceof File?b:new File([b],"web."+((b.type.split("/")[1]||"png").replace("jpeg","jpg")),{type:b.type})); im.setAttribute("data-g",g.n); im.src=g.url; im.removeAttribute("width"); im.removeAttribute("height"); im.style.maxWidth="100%"; im.style.height="auto"; }
      if(kayip) uyar(kayip+" görsel kopyalamayla gelmedi; görseli ayrıca kopyalayıp yapıştırınız ya da 🖼 Görsel ile ekleyiniz."); };
    ed.addEventListener("paste",function(e){ var cd=e.clipboardData; if(!cd) return; e.preventDefault();
      var it=cd.items||[], fs=[]; for(var i=0;i<it.length;i++) if(it[i].kind==="file"&&/^image\//.test(it[i].type)) fs.push(it[i].getAsFile());
      var h=cd.getData("text/html")||"", t=cd.getData("text/plain")||"";
      if(h&&(t.trim()||/<img/i.test(h))){ htmlKoy(temizle(h)); yabanciGorseller(fs); return; }
      if(fs.length){ gEkle(fs); return; }
      if(t){ aralikGeri(); document.execCommand("insertText",false,t); } });
    ed.addEventListener("dragover",function(e){ e.preventDefault(); });
    ed.addEventListener("drop",function(e){ var dt=e.dataTransfer; if(!dt) return; e.preventDefault(); e.stopPropagation();
      try{ var r=document.caretRangeFromPoint?document.caretRangeFromPoint(e.clientX,e.clientY):null; if(r){ aralik=r; } }catch(_e){}
      var hepsi=[].slice.call(dt.files||[]), gs=hepsi.filter(function(f){ return /^image\//.test(f.type); }), dg=hepsi.filter(function(f){ return !/^image\//.test(f.type); });
      if(dg.length) dosyaEkle(dg); if(gs.length){ gEkle(gs); return; } if(hepsi.length) return;
      var h=dt.getData("text/html"); if(h&&/<img/i.test(h)){ htmlKoy(temizle(h)); yabanciGorseller([]); return; }
      var ul=(dt.getData("text/uri-list")||"").split(/\r?\n/).filter(function(x){ return x&&x[0]!=="#"; }); if(ul.length&&/\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(ul[0])){ htmlKoy('<img src="'+esc(ul[0])+'">'); yabanciGorseller([]); return; }
      var t=dt.getData("text/plain"); if(t){ aralikGeri(); document.execCommand("insertText",false,t); } });
    /* YAZISMA-GORSEL-BOYUT (24.12.2026, Melih): metindeki görsele tıklanınca çerçeve çıkar; köşeden sürükleyerek ya da − / + / % düğmeleriyle büyütülüp küçültülür (en-boy oranı korunur); genişlik mailde de geçerlidir */
    var gbS=null, gbK=document.createElement("div"); gbK.className="gb"; gbK.style.display="none"; gbK.innerHTML='<i data-kose="sag"></i><i data-kose="sol"></i>';
    var gbA=document.createElement("div"); gbA.className="gba"; gbA.style.display="none";
    gbA.innerHTML='<button type="button" data-gb="-" title="Küçült">−</button><button type="button" data-gb="+" title="Büyüt">+</button><button type="button" data-gb="25" title="Metin alanı genişliğinin %25\'i">%25</button><button type="button" data-gb="50">%50</button><button type="button" data-gb="75">%75</button><button type="button" data-gb="100">%100</button><button type="button" data-gb="0" title="İlk boyutuna döndür">↺ İlk boyut</button><span></span>';
    q(".yaz").appendChild(gbK); q(".yaz").appendChild(gbA);
    var gbEn=function(){ var s=getComputedStyle(ed); return ed.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight); };
    var gbKapat=function(){ gbS=null; gbK.style.display=gbA.style.display="none"; };
    var gbCiz=function(){ if(!gbS) return; if(!ed.contains(gbS)){ gbKapat(); return; } var r=gbS.getBoundingClientRect(), e=ed.getBoundingClientRect(), gor=r.bottom>e.top+4&&r.top<e.bottom-4; gbK.style.display=gor?"block":"none"; gbA.style.display=gor?"flex":"none"; if(!gor) return;
      gbK.style.left=r.left+"px"; gbK.style.top=r.top+"px"; gbK.style.width=r.width+"px"; gbK.style.height=r.height+"px"; gbK.style.clipPath="inset("+Math.max(-8,e.top-r.top)+"px -8px "+Math.max(-8,r.bottom-e.bottom)+"px -8px)";
      gbA.querySelector("span").textContent=Math.round(r.width)+" × "+Math.round(r.height)+" px"; gbA.style.left=Math.max(e.left+4,Math.min(r.left,e.right-gbA.offsetWidth-20))+"px"; gbA.style.top=(r.top-e.top>gbA.offsetHeight+6?r.top-gbA.offsetHeight-6:Math.max(r.top,e.top)+6)+"px"; };
    var gbVer=function(w){ if(!gbS) return; w=Math.round(Math.max(40,Math.min(gbEn(),w))); gbS.setAttribute("width",w); gbS.removeAttribute("height"); gbS.style.width=w+"px"; gbS.style.height="auto"; gbS.style.maxWidth="100%"; gbCiz(); };
    ed.addEventListener("click",function(e){ if(e.target.tagName==="IMG"&&ed.isContentEditable){ gbS=e.target; gbCiz(); } else gbKapat(); });
    ed.addEventListener("scroll",gbCiz); ed.addEventListener("input",function(){ setTimeout(gbCiz,0); }); ed.addEventListener("keydown",function(e){ if(!/^(Control|Shift|Alt|Meta)$/.test(e.key)) gbKapat(); });
    ed.addEventListener("load",gbCiz,true); if(window.ResizeObserver) new ResizeObserver(gbCiz).observe(ed);
    q("#yz").addEventListener("scroll",gbCiz,true); q("#yz").addEventListener("mousedown",function(e){ if(!ed.contains(e.target)&&!gbA.contains(e.target)&&!gbK.contains(e.target)) gbKapat(); });
    gbA.addEventListener("mousedown",function(e){ e.preventDefault(); });
    gbA.onclick=function(e){ var b=e.target.closest("[data-gb]"); if(!b||!gbS) return; var t=b.dataset.gb, w=gbS.getBoundingClientRect().width;
      if(t==="0"){ gbS.removeAttribute("width"); gbS.style.width=""; gbCiz(); } else gbVer(t==="-"?w*0.85:t==="+"?w/0.85:gbEn()*t/100); };
    gbK.querySelectorAll("[data-kose]").forEach(function(k){ k.addEventListener("pointerdown",function(e){ if(!gbS) return; e.preventDefault(); k.setPointerCapture(e.pointerId); var x0=e.clientX, w0=gbS.getBoundingClientRect().width, yon=k.dataset.kose==="sol"?-1:1;
      var git=function(ev){ gbVer(w0+yon*(ev.clientX-x0)); }, bit=function(){ k.removeEventListener("pointermove",git); k.removeEventListener("pointerup",bit); k.removeEventListener("pointercancel",bit); };
      k.addEventListener("pointermove",git); k.addEventListener("pointerup",bit); k.addEventListener("pointercancel",bit); }); });
    q("[data-gorsel]").onclick=function(){ q("[data-gorseldosya]").click(); };
    q("[data-gorseldosya]").onchange=function(){ gEkle([].slice.call(this.files)); this.value=""; };
    /* YAZISMA-EK-SURUKLE (15.12.2026, Melih): ekler sürükle-bırak; her seçim listeye eklenir (klasör gerekmez) */
    var seckinCiz=function(){ var h=CUR.arsiv.map(function(e,i){ return '<span class="cip">📁 <a href="#" data-aac="'+i+'" title="Dosyayı aç">'+esc(e.ad)+'</a>'+(e.boyut?' ('+boy(e.boyut)+')':'')+' <a href="#" data-asil="'+i+'" style="color:#b40000;text-decoration:none">✕</a></span>'; }).join("")
        +CUR.dosya.map(function(f,i){ return '<span class="cip">📎 <a href="#" data-dac="'+i+'" title="Dosyayı aç">'+esc(f.name)+'</a> ('+boy(f.size)+') <a href="#" data-dsil="'+i+'" style="color:#b40000;text-decoration:none">✕</a></span>'; }).join("");
      q("[data-seckin]").innerHTML=h;
      q("[data-seckin]").querySelectorAll("[data-aac]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); ekAc(CUR.arsiv[+a.dataset.aac],CUR.yd); }; });
      q("[data-seckin]").querySelectorAll("[data-dac]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); blobAc(CUR.dosya[+a.dataset.dac],CUR.dosya[+a.dataset.dac].name); }; });
      q("[data-seckin]").querySelectorAll("[data-asil]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); CUR.arsiv.splice(+a.dataset.asil,1); seckinCiz(); }; });
      q("[data-seckin]").querySelectorAll("[data-dsil]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); CUR.dosya.splice(+a.dataset.dsil,1); seckinCiz(); }; }); };
    var dosyaEkle=function(fs){ fs.forEach(function(f){ if(f&&f.size!=null&&!CUR.dosya.some(function(x){ return x.name===f.name&&x.size===f.size; })) { CUR.dosya.push(f); ekBellek(f); } }); seckinCiz(); };
    var bz=q("[data-birak]");
    bz.onclick=function(){ q("[data-ek]").click(); };
    q("[data-ek]").onchange=function(){ dosyaEkle([].slice.call(this.files)); this.value=""; };
    ["dragenter","dragover"].forEach(function(t){ bz.addEventListener(t,function(e){ e.preventDefault(); bz.classList.add("uzr"); }); });
    ["dragleave","drop"].forEach(function(t){ bz.addEventListener(t,function(e){ e.preventDefault(); bz.classList.remove("uzr"); }); });
    bz.addEventListener("drop",function(e){ dosyaEkle([].slice.call((e.dataTransfer&&e.dataTransfer.files)||[])); });
    q(".yaz").addEventListener("dragover",function(e){ if(!ed.contains(e.target)) e.preventDefault(); });
    q(".yaz").addEventListener("drop",function(e){ if(ed.contains(e.target)||bz.contains(e.target)) return; e.preventDefault(); dosyaEkle([].slice.call((e.dataTransfer&&e.dataTransfer.files)||[])); });
    /* YAZISMA-TUR + YAZISMA-SABLON */
    var dil=function(){ return dilBul({ulke:row.ulke,blok:CUR.blok||row.blok},q("[data-dil]").value); };
    var sablonHtml=function(){ var L=SAB[dil()], tur=q("[data-tur]").value, p=esc(CUR.proje||row.proje||""), tk=(CUR.tl||[]).filter(function(x){ return String(x.id)===q("[data-teklif]").value; })[0];
      if(CUR.yanit) return "<p><br></p>";
      if(tur==="yazisma") return "<p>"+L.selam+"</p><p><br></p>";
      var tt=tur==="takip"?(row.teklif_teslim_tarihi||(tk&&tk.olusturma)):null, t=tt?L.tarih.replace("{d}",trh(tt,dil())):"";
      return "<p>"+L.selam+"</p><p>"+L[tur].replace("{p}",p).replace("{t}",t)+"</p>"+(yd2Kapanis(String(CUR.blok||row.blok||"").toUpperCase(),tur,dil(),row.musteri,CUR.proje||row.proje)||"<p>"+L.kapanis+"</p>")+"<p><br></p>"; };
    var konuSablon=function(){ var L=SAB[dil()], tur=q("[data-tur]").value; return tur==="yazisma"?(CUR.proje||row.proje||""):L.konu[tur].replace("{p}",CUR.proje||row.proje||""); };
    var sablonUygula=function(zorla){ var h=sablonHtml(); if(zorla||!ed.innerHTML.trim()||ed.innerHTML===CUR.oto){ ed.innerHTML=h; CUR.oto=ed.innerHTML; }
      if(!CUR.yanit){ var kz=q("input[data-konu]"); if(zorla||!kz.value.trim()||kz.value===CUR.otoKonu){ kz.value=konuSablon(); CUR.otoKonu=kz.value; } } };
    var turDegis=function(){ var tur=q("[data-tur]").value, tkGerek=tur==="ilk"||tur==="rev";
      q("[data-tkalan]").style.display=(tur==="yazisma")?"none":"inline-flex"; q("[data-teklif]").options[0].textContent=tkGerek?"— Arşivden teklif seçiniz (zorunlu) —":"— Teklif seçilmedi —";
      if(!tkGerek&&tur!=="takip") q("[data-teklif]").value=""; bil(); if(typeof protoEk==="function") protoEk(); sablonUygula(false); };
    var bil=function(){ var sel=q("[data-teklif]"), TL=CUR.tl||[], tur=q("[data-tur]").value, t=TL.filter(function(x){ return String(x.id)===sel.value; })[0], el=q("[data-tkbilgi]");
      if(tur==="yazisma"){ el.innerHTML=""; return; }
      if(!TL.length){ el.innerHTML='<span style="color:#b40000">Arşivde bu projeye ait gönderilebilir teklif yok'+(CUR.yeni?" (01.12.2026'dan sonra gelen projede yalnız Teklif Hazırlama formunda hazırlanan teklifler)":"")+'.</span>'+(tur==="takip"?" Takip maili teklifsiz de gönderilebilir.":""); return; }
      if(!sel.value){ el.innerHTML=tur==="takip"?"Takip mailinde teklif seçimi isteğe bağlıdır.":"Gönderilecek teklifi arşivden seçiniz."; return; }
      if(tur==="takip"){ el.innerHTML="Takip mailinde teklif PDF'i eklenmez; satırın durumu değişmez."; return; }
      el.innerHTML=(t&&(t.pdf_yolu||/\.pdf$/i.test(t.depo_yolu||""))?"Teklif PDF'i kendiliğinden eklenecek. Gönderilince satır Teklif Teslim Edildi'ye alınır; tutar ve iskonto arşivden yazılır.":"Bu teklifin PDF'ini (Teklif Hazırlama › PDF) ekleyiniz; PDF'te ref "+esc(t&&t.ref||"")+" aranır. Gönderilince satır Teklif Teslim Edildi'ye alınır."); };
    q("[data-tur]").onchange=turDegis;
    /* TEKLIF-PROTO-EK (18.12.2026, Melih): seçilen teklifle aynı satır ve tarihli Prototype teklifinin arşivdeki PDF'i eklere kendiliğinden girer */
    var protoEk=function(){ CUR.arsiv=CUR.arsiv.filter(function(e){ return !e.oto; }); var tur=q("[data-tur]").value, sel=q("[data-teklif]").value, TL=CUR.tl||[], t=TL.filter(function(x){ return String(x.id)===sel; })[0];
      if(t&&(tur==="ilk"||tur==="rev")&&t.pdf_yolu) CUR.arsiv.unshift({ad:/^yazisma\//.test(t.pdf_yolu)&&t.dosya_adi?t.dosya_adi:String(t.pdf_yolu).split("/").pop().replace(/^\d+_/,""),tip:"application/pdf",bucket:/^yazisma\//.test(t.pdf_yolu)?"tk-arsiv":"soum-teklif",yol:t.pdf_yolu,parca:0,oto:1}); /* YAZISMA-TASLAK-TEKLIF: seçilen teklifin PDF'i ekte görünür */
      if(t&&(tur==="ilk"||tur==="rev")&&!/prototyp/i.test((t.dosya_adi||"")+" "+(t.pdf_yolu||""))) TL.forEach(function(x){ if(x.id!==t.id&&x.pdf_yolu&&x.tarih===t.tarih&&x.yd_satir_id===t.yd_satir_id&&/prototyp/i.test((x.dosya_adi||"")+" "+x.pdf_yolu)) CUR.arsiv.push({ad:String(x.pdf_yolu).split("/").pop().replace(/^\d+_/,""),tip:"application/pdf",bucket:"soum-teklif",yol:x.pdf_yolu,parca:0,oto:1}); });
      dokListe(String(CUR.blok||row.blok||"").toUpperCase(),row.ulke,CUR.proje||row.proje,t?tur:"",CUR.gidenEk).forEach(function(e){ CUR.arsiv.push(e); });
      seckinCiz(); notAl(); };
    /* TEKLIF-NOT-PANEL (23.12.2026, Melih): teklifi hazırlayanın «Müşteriye bildirilecek notlar»ı satış görevlisine ayrı mailde değil, teklif maile eklenince burada gösterilir; her not için karar verilmeden (Maile ekle · Mailde var · Bildirilmeyecek) teklif gitmez. Kaynak rpc soum_not_al / soum_not_karar (tablo soum_not). */
    var tnRpc=function(f,b){ return fetch(SB+"/rest/v1/rpc/"+f,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(x){ return x.text().then(function(t){ if(!x.ok) throw new Error(t.slice(0,200)); return t?JSON.parse(t):null; }); }); };
    var tnL=function(){ var N=CUR.tnot, d=N&&N.d; if(!d) return []; return (d.musteri&&d.musteri.length?d.musteri:(d.ham||[]).map(function(t){ return {tr:t,cv:""}; })).map(function(x,i){ return {k:"n"+i,tr:x.tr||x.ham,cv:x.cv||""}; }).concat((d.gorsel||[]).map(function(g,i){ return {k:"g"+i,tr:g.n||"Görsel "+(i+1),url:g.url}; })); };
    var tnBos=function(x){ return String(x||"").replace(/\s+/g," ").trim().toLowerCase(); };
    var tnVar=function(x){ return !x.url&&CUR.tnot.d.karar[x.k]===undefined&&notMetinde(x.cv||x.tr,ed.innerText||ed.textContent); };
    var tnTamam=function(x){ var v=CUR.tnot.d.karar[x.k]; if(tnVar(x)) return true; if(v!=="ekle") return !!v; var t=tnBos(x.cv||x.tr).slice(0,30); return !!x.url||tnBos(ed.textContent).indexOf(t)>=0; };
    var tnOnc=function(x){ var o=CUR.tnot&&CUR.tnot.d&&CUR.tnot.d.onceki; var v=CUR.tnot&&CUR.tnot.d&&CUR.tnot.d.karar[x.k]; return o&&v!=="ekle"&&v!=="var"?o[x.k]||null:null; }; /* NOT-ONCEKI (23.12.2026, MN; Melih «a»): önceki revizyonda müşteriye gitmiş, değişmemiş not kapalı banda iner, karar istemez */
    var tnEksik=function(){ var N=CUR.tnot; if(!N) return 0; if(N.bek) return -1; return tnL().filter(function(x){ return !tnOnc(x)&&!tnTamam(x); }).length; };
    var tnCiz=function(){ var el=q("[data-tnot]"), N=CUR.tnot; if(!el) return; var acik=!!el.querySelector("details[data-tnonc][open]"), T=tnL(), O=T.filter(tnOnc), L=T.filter(function(x){ return !tnOnc(x); }), e=tnEksik(), V=((N&&N.d&&N.d.ekler)||[]).filter(function(x){ return x.tur==="varyant"&&!CUR.arsiv.some(function(a){ return a.yol===x.yol; }); });
      if(!N||(!T.length&&!N.bek&&!N.hata&&!V.length)){ el.innerHTML=""; return; }
      var h=""; if(L.length||N.bek||N.hata) h='<div style="border:2px solid '+(e?'#c0392b':'#2e7d54')+';background:'+(e?'#fff4f2':'#f1f9f3')+';border-radius:8px;padding:8px 12px;margin:8px 0;font-size:13px"><b'+(e?'':' data-tnkap title="Notları gizlemek ya da göstermek için tıklayınız"')+' style="color:'+(e?'#b40000':'#1f6b43')+(e?'':';cursor:pointer')+'">'+(e||N.bek||N.hata?'':(CUR.tnKap?'▸ ':'▾ '))/* TN-KAPAT (25.12.2026, Melike Başaran; Melih onayı) */+(N.bek&&!T.length?'⏳ Teklifi hazırlayanın müşteriye bildirilecek notları alınıyor…':N.hata&&!T.length?'Müşteriye bildirilecek notlar alınamadı; Teklif Hazırlama formundan kontrol ediniz.':e?'⚠ Teklifi hazırlayan bunları müşteriye bildirmenizi istiyor — '+(e>0?e+' not kararınızı bekliyor':''):'✓ Müşteriye bildirilecek notların hepsine karar verildi')+'</b>'+(e>1?' <button type="button" class="yt" data-tnhep>Hepsini maile ekle</button>':'')
        +(!e&&CUR.tnKap?[]:L).map(function(x){ var v=N.d.karar[x.k], ok=tnTamam(x), b=function(t,ad){ return '<button type="button" class="yt" data-tn="'+t+'" data-tk="'+x.k+'"'+(v===t&&ok?' style="background:#2e7d54;color:#fff"':'')+'>'+ad+'</button> '; };
          return '<div style="border-top:1px solid #e6cfc9;margin-top:6px;padding-top:6px;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1 1 320px;min-width:0">'+(tnVar(x)?'<span style="background:#dff1e4;color:#1f6b43;border-radius:6px;padding:1px 7px;font-weight:600">✓ taslakta var</span> ':'')+'<b>'+esc(x.tr)+'</b>'+(x.cv?'<div style="color:#3c4f63">'+esc(x.cv)+'</div>':'')+(x.url?'<div><a href="'+esc(x.url)+'" target="_blank" rel="noopener"><img src="'+esc(x.url)+'" style="max-height:90px;border:1px solid #cfd8e2;border-radius:4px"></a></div>':'')+'</div><div style="white-space:nowrap">'+(tnVar(x)?"":b("ekle","Maile ekle"))+b("var","Mailde var")+b("yok","Bildirilmeyecek")+'</div></div>'; }).join("")+'</div>';
      if(O.length) h+='<details data-tnonc'+(acik?' open':'')+' style="border:1px solid #cfd8e2;background:#f6f8fa;border-radius:8px;padding:6px 12px;margin:8px 0;font-size:13px"><summary style="cursor:pointer"><b>Daha önce bildirildi ('+O.length+')</b> — önceki teklifle müşteriye giden, değişmeyen notlar; karar gerekmez</summary>'
        +O.map(function(x){ return '<div style="border-top:1px solid #dde4ea;margin-top:6px;padding-top:6px;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1 1 320px;min-width:0">'+esc(x.tr)+' <span style="color:#7a8794">(teklif #'+esc(String(tnOnc(x)))+')</span>'+(x.cv?'<div style="color:#3c4f63">'+esc(x.cv)+'</div>':'')+(x.url?'<div><a href="'+esc(x.url)+'" target="_blank" rel="noopener"><img src="'+esc(x.url)+'" style="max-height:70px;border:1px solid #cfd8e2;border-radius:4px"></a></div>':'')+'</div><div><button type="button" class="yt" data-tn="ekle" data-tk="'+x.k+'">Yine de maile ekle</button></div></div>'; }).join("")+'</details>';
      if(V.length) h+='<div style="font-size:12px;margin:4px 0">Teklifin diğer PDF\'i: '+V.map(function(x){ return '<button type="button" class="yt" data-tv="'+esc(x.yol)+'">＋ '+esc(x.ad)+'</button>'; }).join(" ")+'</div>';
      el.innerHTML=h; var kp=el.querySelector("[data-tnkap]"); if(kp) kp.onclick=function(){ CUR.tnKap=!CUR.tnKap; tnCiz(); };
      el.querySelectorAll("[data-tv]").forEach(function(b){ b.onclick=function(){ var x=V.filter(function(y){ return y.yol===b.dataset.tv; })[0]; CUR.arsiv.push({ad:x.ad,tip:"application/pdf",bucket:"soum-teklif",yol:x.yol,parca:0}); seckinCiz(); tnCiz(); }; });
      var tnIs=async function(k,t){ var x=T.filter(function(y){ return y.k===k; })[0];
        if(t==="ekle"&&!(N.d.karar[x.k]==="ekle"&&tnTamam(x))){ if(x.url){ try{ var bl=await (await fetch(x.url)).blob(), g=await gHazirla(new File([bl],"not.jpg",{type:bl.type||"image/jpeg"})); var dv=document.createElement("p"); dv.innerHTML=esc(x.cv||"")+'<br><img data-g="'+g.n+'" src="'+g.url+'" style="max-width:480px">'; tnKoy(dv); }catch(_e){ alert("Görsel eklenemedi; açıp maile yapıştırınız."); return; } } else { var li=document.createElement("p"); li.textContent=x.cv||x.tr; tnKoy(li); } }
        N.d.karar[x.k]=t; tnCiz(); tnRpc("soum_not_karar",{p_id:N.d.id,p_karar:N.d.karar}).catch(function(z){ console.warn(z); }); };
      el.querySelectorAll("[data-tn]").forEach(function(b){ b.onclick=function(){ tnIs(b.dataset.tk,b.dataset.tn); }; });
      var hp=el.querySelector("[data-tnhep]"); if(hp) hp.onclick=async function(){ hp.disabled=true; var K=L.filter(function(x){ return !tnTamam(x); }); for(var i=0;i<K.length;i++) await tnIs(K[i].k,"ekle"); }; };
    var tnKoy=function(n){ var C=[].slice.call(ed.children).filter(function(c){ return c.textContent.trim(); }), son=C.length>2?C[C.length-1]:null; if(son) ed.insertBefore(n,son); else ed.appendChild(n); };
    var tnEk=function(){ var N=CUR.tnot; if(!N||!N.d) return; (N.d.ekler||[]).forEach(function(x){ if((x.tur==="ozet"||x.tur==="ps")&&q("[data-tur]").value==="ilk"&&!CUR.arsiv.some(function(a){ return a.yol===x.yol; })) CUR.arsiv.push({ad:x.ad,tip:"application/pdf",bucket:"soum-teklif",yol:x.yol,parca:0,oto:1}); }); seckinCiz(); };
    var notAl=async function(){ var tur=q("[data-tur]").value, sel=+q("[data-teklif]").value||0; if(!sel||(tur!=="ilk"&&tur!=="rev")){ CUR.tnot=null; tnCiz(); return; }
      if(CUR.tnot&&CUR.tnot.sel===sel){ tnEk(); tnCiz(); return; } var N=CUR.tnot={sel:sel,bek:1,d:null}; tnCiz();
      for(var i=0;i<18&&CUR.tnot===N&&document.getElementById("yz-bg");i++){ try{ var d=await tnRpc("soum_not_al",{p_teklif:sel}); if(CUR.tnot!==N) return; if(d&&d.durum!=="bekliyor"){ if(N.d) d.karar=N.d.karar; N.d=d; d.karar=d.karar||{}; N.bek=0; N.hata=d.durum==="hata"; if(i===0||!N.ek){ N.ek=1; tnEk(); } tnCiz(); if(d.durum!=="hazir"||!(d.ham||[]).length||d.musteri) return; } }catch(e){ console.warn("tnot",e); if(i>2){ N.bek=0; N.hata=1; tnCiz(); return; } }
        await new Promise(function(z){ setTimeout(z,10000); }); }
      if(CUR.tnot===N&&N.bek){ N.bek=0; N.hata=1; tnCiz(); } };
    q("[data-teklif]").onchange=function(){ bil(); protoEk(); sablonUygula(false); };
    /* YAZISMA-IMLA-DIL (21.12.2026, Melike Başaran; Melih onayı): metin ve konu seçilen (ya da otomatik bulunan) dile göre yazım denetiminden geçer; hatalı kelimelerin altı tarayıcının yazım denetimiyle çizilir (tarayıcıda o dilin sözlüğü açık olmalı) */
    var imlaDil=function(){ var d=dil()||"fr", L={fr:"fr-FR",en:"en-GB",de:"de-DE",tr:"tr-TR"}[d]||d; [ed,q("input[data-konu]")].forEach(function(e){ if(!e) return; e.setAttribute("lang",L); e.spellcheck=false; e.spellcheck=true; }); };
    q("[data-dil]").onchange=function(){ sablonUygula(false); imzaGoster(); imlaDil(); };
    try{ imlaDil(); }catch(_e){}
    q("[data-sablon]").onclick=function(){ sablonUygula(true); };
    /* YD-TEKLIF-FORM (15.12.2026, Melih): müşteriye teklif yalnız buradan, Teklif arşivinden seçilerek gider; satır kendiliğinden Teklif Teslim Edildi olur */
    try{ var KR=await rest("satis_yd_akis?blok=eq."+encodeURIComponent(CUR.blok||row.blok||"")+"&select=id,proje,musteri,gelen_tarih"), me=KR.filter(function(x){ return x.id===yd; })[0]||{};
      var nz=function(x){ return String(x||"").toLocaleLowerCase("tr").replace(/\s+/g," ").trim(); };
      var ay=KR.filter(function(x){ return nz(x.proje)===nz(me.proje)&&nz(x.musteri)===nz(me.musteri); }), ids=ay.map(function(x){ return x.id; });
      var gel=ay.map(function(x){ return x.gelen_tarih||""; }).filter(Boolean).sort()[0]||""; CUR.yeni=gel>"2026-12-01";
      if(CUR.yeni){ try{ var gi=await rest("rpc/yd_proje_gelis?p_satir="+yd+"&p_proje="+encodeURIComponent(me.proje||"")); if(typeof gi==="string"&&gi) CUR.yeni=gi>"2026-12-01"; }catch(_e){} } /* YD-FORM-DISI-ISTISNA (22.12.2026, Melih): onaylı satırda form dışı teklif seçilebilir */
      var TL=ids.length?await rest("soum_teklif?yd_satir_id=in.("+ids.join(",")+")&or=(gecerli.is.null,gecerli.eq.true)&select=id,olusturma,proje,firma,ref,net_montaj_haric,para_birimi,iskonto,form_yolu,pdf_yolu,depo_yolu,dosya_adi,tarih,yd_satir_id&order=olusturma.desc&limit=40"):[];
      TL=TL.filter(function(t){ return t.net_montaj_haric!=null&&t.iskonto!=null&&(!CUR.yeni||t.form_yolu); }); CUR.tl=TL;
      try{ CUR.gidenEk=ids.length?[].concat.apply([],(await rest("tk_yazisma?yd_satir_id=in.("+ids.join(",")+")&yon=eq.giden&select=ekler")).map(function(m){ return (m.ekler||[]).map(function(e){ return e.ad; }); })):[]; }catch(_e){ CUR.gidenEk=[]; } /* YD2-DOK-EK */
      q("[data-teklif]").innerHTML='<option value="">— Arşivden teklif seçiniz —</option>'+TL.map(function(t){ return '<option value="'+t.id+'">#'+t.id+' · '+esc(t.ref||"")+' · '+esc(t.firma||t.proje||"")+' · '+Number(t.net_montaj_haric).toLocaleString("tr-TR",{maximumFractionDigits:0})+' '+esc(t.para_birimi||"EUR")+' · '+new Date(t.olusturma).toLocaleDateString("tr-TR")+(t.form_yolu?"":" · eski şablon")+'</option>'; }).join("");
    }catch(e){ console.warn(e); }
    turDegis(); sablonUygula(true);
    /* YD-SORU-HATIRLAT (30.12.2026, Melih): «Hatırlat» ile açıldıysa aynı muhatabın cevapsız soruları tek hatırlatma taslağında gelir (tablo yd_soru_hatirlatma); kullanıcı göndermeden mail gitmez */
    var hat=SRH&&SRH.yd_satir_id===yd?SRH:null; SRH=null; CUR.hat=hat;
    if(hat){ var hTik=hat.tik, hKoy=function(h){ hat=CUR.hat=h; if(h.dil) q("[data-dil]").value=h.dil; q("[data-tur]").value="yazisma"; turDegis(); ed.innerHTML=temizle(h.govde_html); CUR.oto=null; q("input[data-konu]").value=h.konu; CUR.otoKonu=null; q("[data-to]").value=h.kime?h.kime.replace(/[;\s]*$/,"")+"; ":""; q("[data-cc]").value=h.cc||""; try{ imlaDil(); }catch(_e){} };
      hKoy(hat); q("[data-baslik]").textContent="Taslak — hatırlatma";
      var hP={}, hY={}; SRU.forEach(function(x){ if(hat.soru_ids.indexOf(x.id)<0) return; hP[x.proje]=1; if(x.yeni_mail) hY[x.proje]=1; }); hP=Object.keys(hP); hY=Object.keys(hY);
      q("[data-uy]").insertAdjacentHTML("beforeend",'<div data-htuy style="background:#eef7ee;border:1px solid #9ccc9c;color:#1f5130;border-radius:8px;padding:6px 10px;margin-bottom:8px;font-size:12px">🔔 Hatırlatma taslağı kaydedildi, <b>gönderilmedi</b>. '+esc(hat.muhatap)+' adresinden cevap beklenen '+hat.soru_ids.length+' soru'+(hP.length>1?' ('+hP.length+' proje: '+esc(hP.join(", "))+')':'')+' bu mailde. <button type="button" class="yt" data-htk>💾 Taslağı kaydet</button> <button type="button" class="yt" data-hts>Taslağı sil</button> <span data-htm></span>'
        +(hY.length?'<br><b style="color:#b40000">Sorudan sonra müşteriden mail geldi ('+esc(hY.join(", "))+'); cevaplamış olabilir. Göndermeden önce yazışmayı okuyunuz.</b>':'')
        +(hat.fark?'<div data-htf style="color:#8a4b00;margin-top:3px">Siz taslağı düzelttikten sonra cevap bekleyen sorular değişti. <button type="button" class="yt" data-hty>Taslağı güncel sorularla yeniden yaz</button></div>':'')+'</div>');
      var hM=function(t,ok){ var e=q("[data-htm]"); e.style.color=ok?"#1f6b43":"#b40000"; e.textContent=t; };
      q("[data-htk]").onclick=async function(){ var k=q("input[data-konu]").value, ok=CUR.hat&&await sruRpc("yd_soru_hatirlat_kaydet",{p_id:hat.id,p_konu:k,p_kime:q("[data-to]").value,p_cc:q("[data-cc]").value,p_html:ed.innerHTML,p_kisi:kisi()||null}); if(ok) hat.konu=k; hM(ok?"Kaydedildi "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"Kaydedilemedi; tekrar deneyiniz.",ok); };
      q("[data-hts]").onclick=async function(){ if(!confirm("Hatırlatma taslağı silinsin mi? Mail gitmez, sorular listede kalır.")) return; if(!await sruRpc("yd_soru_hatirlat_kapat",{p_id:hat.id,p_durum:"iptal",p_kisi:kisi()||null})){ hM("Silinemedi; tekrar deneyiniz."); return; } CUR.hat=null; q("[data-htuy]").remove(); q("[data-baslik]").textContent="Yeni mail"; sablonUygula(true); sruYukle(); };
      if(hat.fark) q("[data-hty]").onclick=async function(){ var h=await sruRpc("yd_soru_hatirlat",{p_id:hTik,p_kisi:kisi()||null,p_yenile:true}); if(!h||!h.id){ hM("Yenilenemedi; tekrar deneyiniz."); return; } hKoy(h); q("[data-htf]").remove(); }; }
    /* YAZISMA-TASLAK-TEKLIF (21.12.2026, Melih): teklif hazırsa gönderilmeye hazır taslak yüklenir */
    CUR.taslak=null;
    try{ var TS=(await rest("yazisma_taslak?yd_satir_id=eq."+yd+"&durum=eq.bekliyor&select=*&limit=1"))[0];
      if(TS&&!hat){ CUR.taslak=TS; var tk0=(CUR.tl||[]).filter(function(x){ return x.id===TS.soum_teklif_id; })[0];
        q("[data-tur]").value=TS.tur==="rev"?"rev":"ilk"; if(TS.dil) q("[data-dil]").value=TS.dil; turDegis();
        if(tk0){ q("[data-teklif]").value=String(tk0.id); bil(); protoEk(); }
        sablonUygula(true);
        if(TS.govde_html){ ed.innerHTML=TS.govde_html; CUR.oto=null; } else if(TS.oneri_html){ ed.innerHTML=TS.oneri_html; CUR.oto=ed.innerHTML; } /* TEKLIF-GEREKSINIM-DEGERLENDIRME: Claude'un cevaplı metni */
        if(TS.konu){ q("input[data-konu]").value=TS.konu; CUR.otoKonu=null; } else if(TS.oneri_konu){ q("input[data-konu]").value=TS.oneri_konu; CUR.otoKonu=TS.oneri_konu; }
        if(TS.kime!=null&&TS.kime!=="") q("[data-to]").value=TS.kime; if(TS.cc!=null) q("[data-cc]").value=TS.cc;
        q("[data-baslik]").textContent="Taslak — gönderilmeye hazır";
        q("[data-uy]").insertAdjacentHTML("beforeend",'<div data-tsuy style="background:#eef7ee;border:1px solid #9ccc9c;color:#1f5130;border-radius:8px;padding:6px 10px;margin-bottom:8px;font-size:12px">📝 Teklif #'+esc(TS.soum_teklif_id)+' hazır: '+(TS.tur==="rev"?"revize teklif":"teklif")+' maili taslak olarak hazırlandı'+(tk0&&tk0.pdf_yolu?", teklif PDF\'i ekte":"")+'. Metni, alıcıları ve ekleri düzeltip <b>Gönder</b>\'e basınız; sonra göndermek için <button type="button" class="yt" data-tskaydet>💾 Taslağı kaydet</button> <span data-tsmsg></span><div data-tsdeg style="margin-top:4px"></div>'+(tk0?'':'<br><b style="color:#b40000">Taslaktaki teklif (#'+esc(TS.soum_teklif_id)+') gönderilebilir teklifler arasında yok; Teklif alanından seçiniz.</b>')+'</div>');
        q("[data-tskaydet]").onclick=async function(){ var ok=await yama("yazisma_taslak?id=eq."+TS.id,{konu:q("input[data-konu]").value,govde_html:ed.innerHTML,kime:q("[data-to]").value,cc:q("[data-cc]").value,dil:q("[data-dil]").value||null,tur:q("[data-tur]").value==="rev"?"rev":"ilk",soum_teklif_id:+q("[data-teklif]").value||TS.soum_teklif_id,duzenleme_at:new Date().toISOString(),duzenleyen:kisi()||null});
          var m=q("[data-tsmsg]"); m.style.color=ok?"#1f6b43":"#b40000"; m.textContent=ok?"Kaydedildi "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"Kaydedilemedi."; };
        /* TEKLIF-GEREKSINIM-DEGERLENDIRME: değerlendirme durumu; hazırlanıyorsa beklenir, hazır olunca dokunulmamış metin Claude'un cevaplı metniyle değişir */
        var degCiz=function(T){ var el=q("[data-tsdeg]"); if(!el) return; var d=T.degerlendirme, Lm=(d&&d.maddeler)||[], ek=Lm.filter(function(x){ return x.durum!=="karsilandi"; }).length;
          if(T.deg_durum==="hazir"&&d){ el.innerHTML='📋 Müşteri gereksinim değerlendirmesi: '+Lm.length+' madde, <b style="color:'+(ek?'#b40000':'#1f6b43')+'">'+ek+' eksik/belirsiz</b> <button type="button" class="yt" data-dgos>Göster</button>'+(T.oneri_html&&ed.innerHTML!==T.oneri_html?' <button type="button" class="yt" data-dyuk title="Metni Claude\'un müşterinin sorularını cevaplayan önerisiyle değiştirir">↺ Claude\'un cevaplı metnini yükle</button>':'')+' <span style="color:#5a6b7d">(Gönder\'de gönderilecek metinle yenilenir; okuyup «Anladım» demeden teklif gitmez.)</span>';
            el.querySelector("[data-dgos]").onclick=async function(){ if(d.ikinci&&d.ikinci.durum==="suruyor"){ try{ var t2=(await rest("yazisma_taslak?id=eq."+T.id+"&select=degerlendirme"))[0]; if(t2&&t2.degerlendirme) d=T.degerlendirme=t2.degerlendirme; }catch(e){} } degGoster(d,{}); }; var dy=el.querySelector("[data-dyuk]"); if(dy) dy.onclick=function(){ if(ed.innerText.trim()&&ed.innerHTML!==CUR.oto&&!confirm("Yazdığınız metin Claude'un önerisiyle değişecek. Devam edilsin mi?")) return; ed.innerHTML=T.oneri_html; CUR.oto=ed.innerHTML; if(T.oneri_konu) q("input[data-konu]").value=T.oneri_konu; degCiz(T); tnCiz(); }; return; }
          if(T.deg_durum==="hata"){ el.innerHTML='<span style="color:#b40000">Değerlendirme hazırlanamadı: '+esc(String(T.deg_hata||"").slice(0,160))+'</span> <button type="button" class="yt" data-dyen>Yeniden hazırla</button>'; }
          else el.innerHTML='⏳ Claude müşterinin gereksinim ve sorularını teklifle karşılaştırıyor, cevaplı mail metnini hazırlıyor (1–3 dk)… <button type="button" class="yt" data-dyen>Yeniden başlat</button>';
          el.querySelector("[data-dyen]").onclick=function(){ degFn({islem:"hazirla",taslak_id:T.id}); T.deg_durum="hazirlaniyor"; degCiz(T); izle(); }; };
        var izle=function(){ clearInterval(CUR.degT); var n=0; CUR.degT=setInterval(async function(){ if(!document.getElementById("yz-bg")||++n>60){ clearInterval(CUR.degT); return; }
          var T=(await rest("yazisma_taslak?id=eq."+TS.id+"&select=*"))[0]; if(!T||T.deg_durum==="hazirlaniyor"||T.deg_durum==="bekliyor") return; clearInterval(CUR.degT);
          if(T.deg_durum==="hazir"&&T.oneri_html&&(ed.innerHTML===CUR.oto||!ed.innerText.trim())){ ed.innerHTML=T.oneri_html; CUR.oto=ed.innerHTML; if(T.oneri_konu&&(!q("input[data-konu]").value.trim()||q("input[data-konu]").value===CUR.otoKonu)){ q("input[data-konu]").value=T.oneri_konu; CUR.otoKonu=T.oneri_konu; } }
          CUR.taslak=T; degCiz(T); tnCiz(); },10000); };
        degCiz(TS); if(TS.deg_durum!=="hazir"){ if(TS.deg_durum==="bekliyor") degFn({islem:"hazirla",taslak_id:TS.id}); izle(); } } }catch(e){ console.warn(e); }
    /* YD-SORU: başlıktaki düğmeden «Soruları mail taslağı yap» ile açıldıysa sorulmamış sorular müşterinin dilinde numaralı yazılır */
    var SQ=null; if(SRS===yd){ SRS=null; try{ SQ=await rest("yd_soru?yd_satir_id=eq."+yd+"&durum=eq.sorulmadi&select=*&order=id"); }catch(e){}
      if(SQ&&SQ.length&&!CUR.taslak){ var sD=SQ[0].dil||"fr", sG={fr:"Afin de finaliser notre offre, pourriez-vous nous apporter les précisions suivantes ?",en:"To finalise our offer, could you please clarify the following points?",de:"Für die Fertigstellung unseres Angebots bitten wir um Klärung der folgenden Punkte:",tr:"Teklifimizi tamamlayabilmemiz için aşağıdaki konularda bilginizi rica ederiz:"};
        q("[data-dil]").value=sD; q("[data-tur]").value="yazisma"; turDegis(); ed.innerHTML=temizle("<p>"+SAB[dil()].selam+"</p><p>"+(sG[sD]||sG.en)+"</p><ol>"+SQ.map(function(x){ return "<li>"+esc(x.soru_musteri)+"</li>"; }).join("")+"</ol>"); CUR.oto=null; q("input[data-konu]").value=CUR.proje||row.proje||""; CUR.otoKonu=null; try{ imlaDil(); }catch(_e){}
        q("[data-baslik]").textContent="Taslak — müşteriye sorulacaklar";
        /* YD-SORU-TASLAK (28.12.2026, Melih): sorularla birlikte cevap da gidecekse hazır mail yd_soru.mail_taslak'tan gelir ({konu,kime,cc,govde_html}) */
        var sH=(SQ.filter(function(x){ return x.mail_taslak&&x.mail_taslak.govde_html; })[0]||{}).mail_taslak;
        if(sH){ ed.innerHTML=temizle(sH.govde_html); if(sH.konu) q("input[data-konu]").value=sH.konu; if(sH.kime) q("[data-to]").value=sH.kime; if(sH.cc) q("[data-cc]").value=sH.cc; } } else SQ=null; }
    /* YD-DOSYA-EKSIK (26.12.2026, Melih «a»): metraj, şartname ya da çizim eksikse müşteriye gidecek mail taslak olarak hazır gelir; göndermeye satış görevlisi karar verir */
    CUR.eks=null;
    if(!CUR.taslak&&!SQ&&!hat) try{ var EK=(await rest("yd_dosya_eksik?yd_satir_id=eq."+yd+"&durum=eq.bekliyor&select=*&limit=1"))[0];
      if(EK){ CUR.eks=EK; if(EK.dil) q("[data-dil]").value=EK.dil; q("[data-tur]").value="yazisma"; turDegis(); ed.innerHTML=temizle(EK.govde_html); CUR.oto=null; q("input[data-konu]").value=EK.konu; CUR.otoKonu=null; try{ imlaDil(); }catch(_e){}
        q("[data-baslik]").textContent="Taslak — eksik dosya isteği";
        q("[data-uy]").insertAdjacentHTML("beforeend",'<div data-ekuy style="background:#fff7e6;border:1px solid #f3d9a4;color:#7a4b00;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:12.5px">📎 Müşteriden gelen dosyalarda eksik: <b>'+esc(EK.eksik)+'</b>. İsteyen mail hazır; düzeltip <b>Gönder</b>\'e basabilirsiniz. <button type="button" class="yt" data-ekyok>Gerek yok, uyarıyı kapat</button> <span data-ekmsg></span></div>');
        q("[data-ekyok]").onclick=async function(){ if(!confirm("Eksik dosya uyarısı kapatılsın mı? Müşteriye mail gitmez.")) return; var ok=await eksKapat(EK.yd_satir_id,"gerek_yok"); if(!ok){ q("[data-ekmsg]").textContent="Kapatılamadı; tekrar deneyiniz."; return; } CUR.eks=null; q("[data-ekuy]").remove(); q("[data-baslik]").textContent="Yeni mail"; sablonUygula(true); eksYukle(); }; } }catch(e){ console.warn(e); }
    await liste(q);
    /* YAZISMA-IMZA (14.12.2026): standart imza önizlemesi */
    var imzaGoster=async function(){ var g=q("[data-imzagos]"); if(g.style.display==="none") return; g.innerHTML="Yükleniyor…"; var r=await fn({islem:"imza",yd:CUR.yd,dil:q("[data-dil]").value||undefined}).catch(function(){ return {}; }); g.innerHTML=r.html||"İmza tanımlı değil."; };
    q("[data-imzaon]").onclick=function(e){ e.preventDefault(); var g=q("[data-imzagos]"); var ac2=g.style.display==="none"; g.style.display=ac2?"":"none"; this.textContent=ac2?"İmzayı gizle":"İmzayı göster"; if(ac2) imzaGoster(); };
    q("[data-arsiv]").onclick=async function(){ var o=document.createElement("div"); o.style.cssText="position:fixed;inset:0;background:rgba(10,20,35,.35);z-index:30001;display:flex;align-items:center;justify-content:center";
      o.innerHTML='<div style="background:#fff;border-radius:10px;padding:12px 14px;width:min(860px,95vw);max-height:80vh;display:flex;flex-direction:column;font-size:12.5px"><div style="display:flex;align-items:center;margin-bottom:8px"><b>Arşivden ek seç — '+esc(CUR.proje||("#"+CUR.yd))+'</b><span style="flex:1"></span><button type="button" data-x style="border:0;background:none;font-size:18px;cursor:pointer">✕</button></div><div data-l style="overflow:auto;flex:1">Yükleniyor…</div><div style="margin-top:8px;display:flex;gap:8px;align-items:center"><button class="btn" data-ok>Seçilenleri ekle</button><span style="color:#5a6b7d">OneDrive proje klasöründeki dosyaları bilgisayardan sürükleyip «Ekler» alanına bırakabilirsiniz.</span></div></div>';
      document.getElementById("yz-bg").appendChild(o); o.querySelector("[data-x]").onclick=function(){ o.remove(); };
      var r=await fn({islem:"dosyalar",yd:CUR.yd}).catch(function(){ return {}; }), L=r.dosyalar||[], El=o.querySelector("[data-l]");
      if(!L.length){ El.innerHTML='<div style="color:#8a97a4">Bu proje için arşivde dosya yok.</div>'; return; }
      var gr={}; L.forEach(function(d,i){ d.i=i; (gr[d.kaynak]=gr[d.kaynak]||[]).push(d); });
      El.innerHTML=Object.keys(gr).map(function(k){ return '<div style="font-weight:700;color:#16324f;margin:8px 0 4px">'+esc(k)+'</div>'+gr[k].map(function(d){ return '<label style="display:flex;gap:8px;align-items:center;font-weight:400;margin:2px 0"><input type="checkbox" data-i="'+d.i+'" style="width:auto">'+esc(d.ad)+' <span style="color:#8a97a4">'+(d.boyut?boy(d.boyut):(d.parca?((d.parca-1)*45)+"–"+(d.parca*45)+" MB":""))+(d.tarih?" · "+new Date(d.tarih).toLocaleDateString("tr-TR"):"")+(d.not?" · "+esc(d.not):"")+'</span></label>'; }).join(""); }).join("");
      o.querySelector("[data-ok]").onclick=function(){ El.querySelectorAll("input:checked").forEach(function(c){ var d=L[+c.dataset.i]; if(!CUR.arsiv.some(function(x){ return x.bucket===d.bucket&&x.yol===d.yol; })) CUR.arsiv.push(d); }); seckinCiz(); o.remove(); }; };
    q("[data-yeni]").onclick=function(){ CUR.yanit=null; CUR.yanitIid=null; q("[data-cc]").value=""; q("[data-baslik]").textContent="Yeni mail"; q("[data-yeni]").style.display="none"; sablonUygula(true); };
    /* YAZISMA-TUMUNU (21.12.2026, Melike Başaran; Melih onayı): «Tümünü yanıtla» — Kime: gönderen + diğer alıcılar, Cc: mailin Cc'si (kendi kutumuz hariç). YAZISMA-KENDI-YANIT: kendi gönderdiğimiz maile de yanıt (Kime: o mailin alıcıları); formdan gönderilmiş (Graph kimliği kayıtlı olmayan) mail edge'de internet_id ile bulunur; kutuda yoksa kayıttaki metin alıntılanarak yeni mail gider */
    CUR.yanitAc=function(gid,konu,kimden,o){ o=o||{}; CUR.yanit=gid||null; CUR.yanitIid=o.iid||null; q("[data-baslik]").textContent=o.tum?"Tümünü yanıtla":"Yanıt"; q("[data-yeni]").style.display=""; q("[data-tur]").value="yazisma"; turDegis();
      var ben=String(o.kutu||"").toLowerCase(), tekil=function(L){ var g={}; return L.map(function(a){ return String(a||"").trim(); }).filter(function(a){ var k=a.toLowerCase(); if(!a||k===ben||g[k]) return false; g[k]=1; return true; }); };
      var TO=o.giden?tekil(o.kime||[]):tekil([kimden].concat(o.tum?(o.kime||[]):[])), CC=o.tum?tekil(o.cc||[]).filter(function(a){ return TO.map(function(x){ return x.toLowerCase(); }).indexOf(a.toLowerCase())<0; }):[];
      q("[data-to]").value=TO.length?TO.join("; ")+"; ":""; q("[data-cc]").value=CC.join("; "); q("input[data-konu]").value=/^re:/i.test(konu)?konu:"RE: "+konu; CUR.otoKonu=null; ed.innerHTML="<p>"+SAB[dil()].selam+"</p><p><br></p>"; CUR.oto=ed.innerHTML; ed.focus(); };
    q("[data-gonder]").onclick=async function(){
      var b=q("[data-gonder]"), m=q("[data-msg]"); m.textContent=""; m.style.color="#b40000";
      if(/\[À COMPLÉTER/i.test(ed.textContent||"")){ m.textContent="Metinde doldurulmamış yer var: «[À COMPLÉTER …]». Doldurup yeniden gönderiniz."; return; } /* YD-SORU-TASLAK */
      var to=q("[data-to]").value.split(/[;,\s]+/).filter(Boolean), cc=q("[data-cc]").value.split(/[;,\s]+/).filter(Boolean), tur=q("[data-tur]").value;
      var kotu=to.concat(cc).filter(function(a){ return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a); }); if(kotu.length){ m.textContent="Geçersiz adres: "+kotu.join(", "); return; }
      if(!to.length){ m.textContent="Alıcı yazın."; return; } if(!ed.innerText.trim()&&!ed.querySelector("img")){ m.textContent="Metin boş."; return; }
      if(ed.querySelector("img:not([data-g])")){ m.textContent="Görseller hazırlanıyor, birkaç saniye sonra tekrar deneyiniz."; return; }
      var tkId=+q("[data-teklif]").value||null; if((tur==="ilk"||tur==="rev")&&!tkId){ m.textContent="Teklif maili için «Teklif» alanından arşivdeki teklifi seçiniz."; return; }
      var tkGonder=(tur==="ilk"||tur==="rev")?tkId:null;
      if(tkGonder&&CUR.tnot&&CUR.tnot.d){ var tnV=tnL().filter(function(x){ return !tnOnc(x)&&tnVar(x); }); if(tnV.length){ tnV.forEach(function(x){ CUR.tnot.d.karar[x.k]="var"; }); tnRpc("soum_not_karar",{p_id:CUR.tnot.d.id,p_karar:CUR.tnot.d.karar}).catch(function(z){ console.warn(z); }); } } /* TN-TASLAKTA-VAR */
      if(tkGonder){ var tnE=tnEksik(); if(tnE){ tnCiz(); m.textContent=tnE<0?"Müşteriye bildirilecek notlar alınıyor; birkaç saniye sonra yeniden deneyiniz.":tnE+" «müşteriye bildirilecek not» için karar verin: Maile ekle, Mailde var ya da Bildirilmeyecek."; q("[data-tnot]").scrollIntoView({behavior:"smooth",block:"center"}); return; } } /* TEKLIF-NOT-PANEL */
      var ekler=CUR.arsiv.map(function(d){ return {ad:d.ad,tip:d.tip||"",bucket:d.bucket,yol:d.yol,parca:d.parca||0}; }), fs=CUR.dosya.slice();
      var TKRE=/(soum|offre|offer|devis|quotation|quote|teklif|angebot)/i, adlar=ekler.map(function(e){ return e.ad; }).concat(fs.map(function(f){ return f.name; }));
      if(!tkGonder&&adlar.some(function(a){ return /\.pdf$/i.test(a)&&TKRE.test(a); })){ m.textContent="Teklif gönderiyorsanız Mail türünü «İlk teklif» ya da «Revizyon» seçip arşivdeki teklifi seçiniz."; return; }
      b.disabled=true; m.style.color="#5a6b7d";
      /* YAZISMA-GONDER-KONTROL (28.12.2026, Melih «a»; Strout's Place maili): teklif mailinde doldurulmamış boşluk ya da başka müşterinin adı varsa mail gitmez, uyarı bulunanları gösterir */
      if(tkGonder){ m.textContent="Metin denetleniyor…"; var gkT=q("input[data-konu]").value+"\n"+(ed.innerText||""), gkB=bosluklar(gkT), gkE=eksikEk(ed.innerText,adlar), gkY;
        try{ gkY=await yabanciMusteri(CUR.yd,gkT); }catch(e){ b.disabled=false; m.style.color="#b40000"; m.textContent="Metin denetlenemedi ("+String(e.message||e)+"); mail gönderilmedi. Tekrar Gönder'e basınız."; return; }
        if(gkB.length||gkY.length||gkE.length){ b.disabled=false; m.style.color="#b40000"; m.innerHTML='<span data-gkuy style="display:inline-block;background:#fdeaea;border:1px solid #e0a0a0;border-radius:8px;padding:6px 10px;font-weight:600">⚠ Mail gönderilmedi.'
          +(gkB.length?'<br>Doldurulmamış yer: '+gkB.map(esc).join(" · "):'')+(gkY.length?'<br>Metinde başka müşterinin adı var: '+gkY.map(esc).join(" · "):'')+(gkE.length?'<br>Metinde adı geçen ama eklenmemiş dosya: '+gkE.map(esc).join(" · ")+' (dosyayı ekleyiniz ya da metinden çıkarınız)':'')+'<br>Metni düzeltip tekrar Gönder\'e basınız.</span>'; gkSec(ed,(gkB.concat(gkY,gkE))[0]); return; } }
      /* YAZISMA-DIL-CEVIR (23.12.2026, Melih): dış alıcılı mailde yazışma dilinde olmayan ibareler metin kutusunda çevrilir ama mail gitmez; ikinci Gönder'de gider. Metin değişmediyse yeniden denetlenmez */
      var YT=/\[\[\s*CEVAP GEREKL/i, dilG=dil(), konuE=q("input[data-konu]"), imza0=function(){ return dilG+"|"+konuE.value+"|"+ed.innerHTML; };
      if(!YT.test(ed.textContent||"")&&(tkGonder||to.concat(cc).some(function(a){ return !icAdres(a); }))&&CUR.cvOk!==imza0())/* YAZISMA-IC-DENEME (23.12.2026): teklif maili yalnız iç adrese gitse de (deneme) çevrilir */{ m.textContent="Yazışma dili denetleniyor ("+(DILAD[dilG]||dilG)+")…";
        var once=ed.innerHTML, onceK=konuE.value, im0=imza0(); ed.contentEditable="false";
        try{ if(!window.ARB_CEVIRI||!ARB_CEVIRI.musteri) throw new Error("çeviri yüklenmedi; sayfayı yenileyiniz"); var cv=await ARB_CEVIRI.musteri(ed,dilG,[onceK]); ed.contentEditable="true";
          if(cv.n){ /* YAZISMA-CEVIRI-SOR (29.12.2026, Melike Başaran; Melih onayı): çeviri sorulmadan metne yazılmaz; yurt dışındaki Türk müşteriye Türkçe gönderilebilir */
            var cvH=ed.innerHTML, cvK=cv.ek[0]; ed.innerHTML=once; konuE.value=onceK; b.disabled=false; m.style.color="#a35a00";
            m.innerHTML='<span data-cvuy style="display:inline-block;background:#fff1dc;border:1px solid #e8b96a;border-radius:8px;padding:6px 10px;font-weight:600">🌐 Metinde yazışma dilinde ('+(DILAD[dilG]||dilG)+') olmayan ibareler var. Çevirili hâli gönderilsin mi? <button type="button" class="yt" data-cvevet title="Çeviri metin kutusuna yazılır; okuyup yeniden Gönder\'e basarsınız">Evet, çevir</button> <button type="button" class="yt" data-cvhayir title="Mail yazdığınız dilde, değiştirilmeden gönderilir">Hayır, yazdığım gibi gönder</button></span>';
            m.querySelector("[data-cvevet]").onclick=function(){ ed.innerHTML=cvH; konuE.value=cvK; CUR.cvOk=imza0(); m.innerHTML='<span data-cvuy style="display:inline-block;background:#fff1dc;border:1px solid #e8b96a;border-radius:8px;padding:6px 10px;font-weight:600">🌐 Çevrildi. Metni okuyup göndermek için yeniden Gönder\'e basınız. <button type="button" class="yt" data-cvgeri>↩ Yazdığım metne dön</button></span>';
              m.querySelector("[data-cvgeri]").onclick=function(){ ed.innerHTML=once; konuE.value=onceK; CUR.cvOk=null; m.textContent=""; }; };
            m.querySelector("[data-cvhayir]").onclick=function(){ CUR.cvOk=imza0(); m.textContent=""; b.click(); }; return; }
          CUR.cvOk=imza0(); }
        catch(e){ console.warn(e); ed.contentEditable="true"; if(CUR.cvHata!==im0||trVar((ed.innerText||"")+" "+onceK)&&dilG!=="tr"){ CUR.cvHata=im0; b.disabled=false; m.style.color="#b40000"; m.textContent="Yazışma dili denetlenemedi ("+String(e.message||e)+"); mail gönderilmedi. Tekrar Gönder'e basınız. "; if(CUR.cvHata2===im0){ var hb0=document.createElement("button"); hb0.type="button"; hb0.className="yt"; hb0.textContent="Çevirmeden, yazdığım gibi gönder"; hb0.onclick=function(){ CUR.cvOk=imza0(); m.textContent=""; b.click(); }; m.appendChild(hb0); } CUR.cvHata2=im0; return; } } }
      var kl=ed.cloneNode(true);
      try{ for(var i=0;i<fs.length;i++) ekler.push(await depoYukle(fs[i],CUR.yd,m));
        var GI=kl.querySelectorAll("img[data-g]");
        for(var gi=0;gi<GI.length;gi++){ var im=GI[gi], gg=CUR.gorsel[im.getAttribute("data-g")]; if(!gg){ im.remove(); continue; } var ge=await depoYukle(gg.file,CUR.yd,m); ge.cid="g"+im.getAttribute("data-g")+"@arbor"; if(!ekler.some(function(x){ return x.cid===ge.cid; })) ekler.push(ge);
          im.removeAttribute("data-g"); im.setAttribute("src","cid:"+ge.cid); im.setAttribute("alt","Görsel"); var gw=parseInt(im.style.width,10)||0; if(gw) im.setAttribute("width",gw); else im.removeAttribute("width"); im.setAttribute("style",(gw?"width:"+gw+"px;":"")+"max-width:100%;height:auto"); } /* YAZISMA-GORSEL */
      }catch(e){ b.disabled=false; m.style.color="#b40000"; m.textContent=String(e.message||e); return; }
      if(!YT.test(kl.textContent||"")) sariTemizle(kl); var konuG=q("input[data-konu]").value;
      var html='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt">'+kl.innerHTML+'</div>';
      /* TEKLIF-GEREKSINIM-DEGERLENDIRME (21.12.2026, Melih): teklif maili gönderilecek metinle değerlendirilir; okunup «Anladım» denmeden gitmez */
      if(tkGonder){ if(/\[\[\s*CEVAP GEREKL/i.test(kl.innerText||kl.textContent||"")){ b.disabled=false; m.style.color="#b40000"; m.textContent="Metinde «[[CEVAP GEREKLİ …]]» yer tutucusu kaldı; cevabı yazınız ya da o kısmı siliniz."; return; }
        m.textContent="Müşteri gereksinim değerlendirmesi hazırlanıyor (yeni metinde 1–2 dk sürebilir)…";
        var dg=await degFn({islem:"kontrol",yd:CUR.yd,teklif_id:tkGonder,html:html,taslak_id:CUR.taslak?CUR.taslak.id:undefined}).catch(function(e){ return {error:String(e)}; });
        if(!dg||dg.error||!dg.id){ b.disabled=false; m.style.color="#b40000"; m.textContent="Değerlendirme yapılamadı: "+((dg&&dg.error)||"bilinmeyen hata")+" — tekrar Gönder'e basınız."; return; }
        m.textContent="Değerlendirmeyi okuyunuz.";
        var anl=await degGoster(dg.sonuc,{zorunlu:true,id:dg.id,kisi:kisi()}); if(!anl){ b.disabled=false; m.style.color="#5a6b7d"; m.textContent="Gönderilmedi; metni düzeltip yeniden Gönder'e basabilirsiniz."; return; }
        var ao=await degFn({islem:"anladim",id:dg.id,kisi:kisi()}).catch(function(){ return {}; }); if(!ao||!ao.ok){ b.disabled=false; m.style.color="#b40000"; m.textContent=(ao&&ao.error)||"«Anladım» kaydedilemedi; tekrar deneyiniz."; return; } }
      m.textContent="Gönderiliyor…";
      /* YAZISMA-EK-TEKRAR (24.12.2026, MN): depo bir an yanıt vermeyince (522) edge «Ek bulunamadı/okunamadı» döner; bu aşamada mail henüz gitmemiştir → en çok 2 kez kendiliğinden yeniden denenir. Başka hatada (mail gitmiş olabilir) yeniden denenmez */
      var ekHata=function(o){ return /^Error: Ek (bulunamadı|okunamadı): /.test(String(o&&o.error||"")); }, gonderBir=function(){ return fn({islem:"gonder",yd:CUR.yd,to:to,cc:cc,konu:konuG,html:html,ekler:ekler,yanit_graph_id:CUR.yanit||undefined,yanit_internet_id:CUR.yanitIid||undefined/* YAZISMA-YANIT-TASINMIS */,kisi:kisi(),imza:q("[data-imza]").checked,dil:q("[data-dil]").value||undefined,teklif_id:tkGonder||undefined,tur:tur}).catch(function(e){ return {error:String(e)}; }); };
      var r=await gonderBir(); for(var dn=1;dn<=2&&ekHata(r);dn++){ m.textContent="Dosya deposu yanıt vermedi, yeniden deneniyor ("+dn+"/2)…"; await new Promise(function(z){ setTimeout(z,3000); }); r=await gonderBir(); }
      if(ekHata(r)) r={error:"Mail gönderilmedi: dosya deposu yanıt vermiyor ("+String(r.error).split(": ").pop()+"). Metniniz ve ekleriniz duruyor; pencereyi kapatmadan birkaç dakika sonra tekrar Gönder'e basınız."};
      b.disabled=false; if(!r.ok){ m.style.color="#b40000"; m.textContent=r.hata||r.error||"Gönderilemedi."; return; }
      m.style.color="#1f6b43"; m.textContent="Gönderildi: "+r.konu+(r.not?" — "+r.not:"")+(r.teklif?(r.teklif.hata?" — Satır işlenemedi: "+r.teklif.hata:" — Teklif satıra işlendi ("+Number(r.teklif.net).toLocaleString("tr-TR",{maximumFractionDigits:0})+" "+(r.teklif.pb||"")+(r.teklif.durum?", durum: "+r.teklif.durum:"")+")."):"");
      if(r.teklif&&!r.teklif.hata&&typeof window.ydYenile==="function") try{ window.ydYenile(); }catch(_e){}
      if(CUR.taslak&&tkGonder&&r.teklif&&!r.teklif.hata){ yama("yazisma_taslak?id=eq."+CUR.taslak.id+"&durum=eq.bekliyor",{durum:"gonderildi",kapanis_at:new Date().toISOString()}); CUR.taslak=null; var tu=q("[data-tsuy]"); if(tu) tu.remove(); try{ tslYukle(); }catch(_e){} } /* YAZISMA-TASLAK-TEKLIF */
      if(CUR.eks&&(konuG===CUR.eks.konu||(function(){ var d=document.createElement("div"); d.innerHTML=CUR.eks.govde_html; var li=d.querySelector("li"); return !!li&&(kl.textContent||"").indexOf(li.textContent.trim())>=0; })())){ var ekO=await eksKapat(CUR.eks.yd_satir_id,"gonderildi"); if(ekO){ CUR.eks=null; var eu=q("[data-ekuy]"); if(eu) eu.remove(); eksYukle(); } } /* YD-DOSYA-EKSIK */
      try{ sruGitti(CUR.yd,Array.from(kl.querySelectorAll("li,p,div")).map(function(e){ return e.textContent; }).join(" ")+" "+kl.textContent); }catch(e){ console.warn(e); } /* YD-SORU */
      if(CUR.hat) try{ await sruHatGitti(CUR.hat,konuG,kl.textContent); if(!CUR.hat.acik){ CUR.hat=null; var hu=q("[data-htuy]"); if(hu) hu.remove(); } }catch(e){ console.warn(e); } /* YD-SORU-HATIRLAT */
      CUR.gorsel={}; CUR.arsiv=[]; CUR.dosya=[]; seckinCiz(); CUR.yanit=null; CUR.yanitIid=null; q("[data-baslik]").textContent="Yeni mail"; q("[data-yeni]").style.display="none"; q("[data-tur]").value="yazisma"; q("[data-teklif]").value=""; turDegis(); sablonUygula(true); await liste(q);
    };
  }
  var KIS=null;
  function ad(e,n){ e=String(e||"").toLowerCase(); if(KIS&&KIS[e]) return KIS[e]; if(n&&String(n).toLowerCase()!==e) return String(n).replace(/\s+/g," ").trim(); return e; }
  /* YAZISMA-GELEN-GORSEL (22.12.2026, Mustafa Nas): Outlook'tan gelen maillerin satır içi görselleri konuşma açılınca edge yazisma-gorsel ile alınır; alınana kadar boş alan bırakılmaz */
  function cidAyir(h){ return String(h||"").replace(/(<img\b[^>]*?)\ssrc=(["'])cid:([^"']+)\2/gi,function(_,a,t,c){ return a+' data-cid="'+c.replace(/"/g,"&quot;")+'"'; }); }
  async function gorselYukle(L,kok){ var I=[], bul=function(x){ var m=kok.querySelector('[data-msid="'+x.id+'"]'); return m?[].slice.call(m.querySelectorAll("img[data-cid]:not([src])")):[]; };
    L=L.filter(function(x){ return !x._gor&&x.graph_id&&bul(x).length; }); L.forEach(function(x){ x._gor=1; if(!x.gorseller) I.push(x.id); });
    var koy=function(x){ var M={}; (x.gorseller||[]).forEach(function(g){ M[g.cid]=g.yol; }); bul(x).forEach(function(im){ var y=M[im.getAttribute("data-cid")], yok=function(){ if(!im.isConnected) return; var s=document.createElement("span"); s.className="gyok"; s.textContent="Görsel alınamadı, Outlook'tan bakınız"; im.replaceWith(s); };
      if(!y){ yok(); return; } fn({islem:"ek",yol:y}).then(function(r){ if(r&&r.url){ im.onerror=yok; im.src=r.url; } else yok(); }).catch(yok); }); };
    L.forEach(function(x){ if(x.gorseller) koy(x); });
    for(var i=0;i<I.length;i+=6){ var P=I.slice(i,i+6), o={}; try{ o=await fetch(FN.replace(/[^\/]+$/,"yazisma-gorsel"),{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+token()},body:JSON.stringify({ids:P})}).then(function(r){ return r.json(); }); }catch(e){}
      L.forEach(function(x){ if(P.indexOf(x.id)<0) return; var g=(o.gorsel||{})[x.id]; if(g) x.gorseller=g; else x._gor=0; koy(x); }); } }
  function govde(h){ h=String(h||""); var re=/<div[^>]*id=["']?(divRplyFwdMsg|appendonsend)|<div[^>]*border-top:\s*solid #(E1E1E1|B5C4DF)|<b>\s*(<span[^>]*>\s*)?(From|De|Von|Kimden|Gönderen)\s*:\s*(<\/span>\s*)?<\/b>|<div[^>]*class=["']?gmail_quote|<blockquote|-----\s*(Original Message|Message d'origine|Ursprüngliche Nachricht)|<hr[^>]*>\s*(<div[^>]*>\s*)*<(p|font|b|span)[^>]*>\s*(<[^>]+>\s*)*(From|De|Von|Kimden)\s*:|(<br>|<p[^>]*>|\n)\s*(Le |On ).{5,160}(a écrit|wrote)\s*:/i, m=re.exec(h);
    if(!m||m.index<20) return h; return h.slice(0,m.index)+'<details style="margin-top:6px"><summary style="cursor:pointer;color:#8a97a4;font-size:11.5px">… önceki mesajlar (alıntı)</summary>'+h.slice(m.index)+'</details>'; }
  async function liste(q){
    if(!KIS){ KIS={}; try{ (await rest("kisiler?select=email,tam_ad&email=not.is.null")).forEach(function(k){ if(k.email) KIS[String(k.email).toLowerCase().trim()]=k.tam_ad; }); }catch(e){} }
    /* PROJE-NO (18.12.2026, Melih): zincir projenin tüm revizyonlarını (aynı ana no) gösterir; her mailde hangi revizyona ait olduğu yazar */
    var IDS=[]; try{ IDS=((await rpc("yd_proje_satirlari",{p_yd:CUR.yd}))||[]).map(function(x){ return +(x&&x.yd_proje_satirlari!=null?x.yd_proje_satirlari:x); }).filter(function(x){ return x>0; }); }catch(e){} if(IDS.indexOf(CUR.yd)<0) IDS.push(CUR.yd);
    var PNO={}; if(IDS.length>1){ try{ (await rest("satis_yd_akis?id=in.("+IDS.join(",")+")&select=id,proje_no")).forEach(function(r){ PNO[r.id]=r.proje_no; }); }catch(e){} }
    var L=await rest("tk_yazisma?yd_satir_id=in.("+IDS.join(",")+")&select=id,yd_satir_id,yon,kutu,kimden,kimden_ad,kime,cc,konu,govde_html,onizleme,ekler,gorseller,tarih,kaynak,graph_id,internet_id,conversation_id,cevap_gerekli,cevap_neden,gonderen_kisi,mail_turu&order=tarih.desc");
    var el=q("[data-liste]"), zs=q("[data-zsay]"); if(zs) zs.textContent="("+L.length+")";
    CUR.projAdr={}; L.forEach(function(x){ [x.kimden].concat(x.kime||[],x.cc||[]).forEach(function(a){ a=String(a||"").toLowerCase(); if(a&&!/@arbor/.test(a)) CUR.projAdr[a]=1; }); }); /* YAZISMA-ADRES: bu projenin adresleri önce */
    var TURAD={ilk:"İlk teklif",rev:"Revizyon",takip:"Takip"};
    if(!L.length){ el.innerHTML='<div style="color:#8a97a4">Henüz kayıtlı yazışma yok.</div>'; return; }
    /* YAZISMA-ZINCIR-BEKLIYOR (21.12.2026, Melike Başaran; Melih onayı): dışarıdan gelen, cevap gerektiren ve aynı konuşmada (yoksa projede) sonrasında gönderilen mail olmayan mailler zincirde «⏳ Cevap bekliyor» ve zincirin üstünde listelenir */
    var IC=/@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk|woodenwindowscompany\.co\.uk|holzfenstertueren\.de|fenetreenbois\.fr|mohen\.com\.tr)$/i, OTO=/^(automatic reply|auto(matic)?[ -]?reply|réponse automatique|reponse automatique|otomatik (yanıt|cevap)|out of (the )?office|absence|abwesenheit|automatische antwort)/i;
    /* YAZISMA-KONUSMA (22.12.2026, Melike Başaran; Melih «a»): zincir konuşma konuşma gösterilir; konuşma kapalı tek satırdır, açılınca ana mail ve yanıtları eskiden yeniye sıralanır. Son hareket gören konuşma üstte.
       Süzgeç konuşmaya uygulanır: Claude = konusu «Claude:» ile başlayan; Şirket içi = bütün mailleri yalnız Arbor adresleri (ve ERP bildirimi) arasında; kalanı Dış yazışma.
       TUZAK: conversation_id kutuya özgü önek taşır; aynı konuşma MKB ve int@ kutularında farklı görünür, karşılaştırma son 16 bayt (konA) ile yapılır */
    var konA=function(x){ var c=String(x.conversation_id||""); if(!c) return "m"+x.id; try{ var b=atob(c.replace(/-/g,"+").replace(/_/g,"/")); return b.length>16?b.slice(-16):c; }catch(e){ return c; } };
    var konu=function(k){ return String(k||"").replace(/^\s*((re|fw|fwd|tr|ynt|ilt|aw|wg|sv)\s*:\s*)+/i,"").trim(); };
    var icAdr=function(a){ a=String(a||"").trim(); return !a||IC.test(a)||/^erp@bienbase\.com$/i.test(a); };
    var bekl=function(x){ if(x.yon!=="gelen"||x.cevap_gerekli!==true||IC.test(String(x.kimden||"").trim())||OTO.test(String(x.konu||""))||/noreply|no-reply|mailer-daemon|postmaster/i.test(x.kimden||"")) return false; var t=new Date(x.tarih).getTime();
      return !L.some(function(y){ return y.yon==="giden"&&new Date(y.tarih).getTime()>t&&(!x.conversation_id||!y.conversation_id||konA(y)===konA(x)); }); };
    var BK=L.filter(bekl);
    el.innerHTML=(BK.length?'<div data-bkust style="background:#fff4e5;border:1px solid #f0c27a;color:#6a3d00;border-radius:8px;padding:6px 10px;margin-bottom:8px;font-size:12px"><b>⏳ Cevap bekleyen mail ('+BK.length+'):</b> '+BK.map(function(x){ return '<a href="#" data-bkgit="'+x.id+'" style="color:#6a3d00;margin-right:10px">'+esc(ad(x.kimden,x.kimden_ad))+' · '+esc(new Date(x.tarih).toLocaleDateString("tr-TR"))+' · '+esc(String(x.konu||"").slice(0,60))+'</a>'; }).join("")+'</div>':'');
    var mailH=function(x){ var ek=(x.ekler||[]).map(function(e,ei){ return (e.yol?'<a href="#" data-ekyol="'+esc(e.yol)+'">📎 '+esc(e.ad)+'</a>':'<span style="font-size:11.5px;color:#8a97a4">📎 '+esc(e.ad)+' (alınmadı)</span>')+(window.ARB_CEVIRI&&!e.cid?ARB_CEVIRI.ek(x.id,ei,e.ad):""); }).join("");
      return '<div class="ms '+(x.yon==="giden"?"giden":"")+'" data-msid="'+x.id+'"'+(bekl(x)?' style="outline:2px solid #f0c27a"':'')+'><div class="cvk"><div class="ust">'+(bekl(x)?'<span class="tur" style="background:#fff1dc;color:#8a4b00" title="'+esc(x.cevap_neden||"Bu maile henüz cevap verilmedi")+'">⏳ Cevap bekliyor</span>':'')+'<b data-cvy>'+(x.yon==="giden"?"→ ":"← ")+esc(ad(x.kimden,x.kimden_ad))+'</b>'+(TURAD[x.mail_turu]?'<span class="tur" data-cvy>'+TURAD[x.mail_turu]+'</span>':'')+(PNO[x.yd_satir_id]?'<span class="tur" title="Bu mailin ait olduğu revizyon" style="background:'+(x.yd_satir_id===CUR.yd?'#d9ecff':'#eee')+'">'+esc(PNO[x.yd_satir_id])+'</span>':'')+'<span>'+esc(x.konu||"")+'</span><span class="sag" data-cvy>'+esc(new Date(x.tarih).toLocaleString("tr-TR"))+(x.kaynak==="outlook"&&x.yon==="giden"?' · Outlook':'')+'</span></div>'
        +'<div data-cvy style="font-size:11.5px;color:#667;margin:1px 0 6px">Kime: '+esc((x.kime||[]).map(function(a){ return ad(a); }).join(", "))+((x.cc||[]).length?' &nbsp;·&nbsp; Cc: '+esc(x.cc.map(function(a){ return ad(a); }).join(", ")):'')+'</div>' /* YAZISMA-KIMKIME2 (14.12.2026, Melih «mükerrer, karışık»): başlıkta yalnız gönderen adı, altında Kime/Cc adlarla; alıntılanan önceki mesajlar katlanır */
        +'<div class="gv">'+govde(cidAyir(x.govde_html)||esc(x.onizleme||""))+'</div></div><div class="ek">'+ek+'</div><button class="yt" type="button" data-cv style="margin-top:6px;margin-right:6px" title="Maili Türkçe göster">🌐 Türkçe</button>'
        +((x.graph_id||x.yon==="giden")?'<button class="yt" data-yanit="'+x.id+'" style="margin-top:6px;margin-right:6px">Yanıtla</button><button class="yt" data-yanit="'+x.id+'" data-tum="1" style="margin-top:6px">Tümünü yanıtla</button>':'')+'</div>'; }; /* YAZISMA-TUMUNU · YAZISMA-KENDI-YANIT */
    var GR=[], GI={}; L.forEach(function(x){ var k=konA(x); if(!GI[k]) GR.push(GI[k]={k:k,m:[]}); GI[k].m.push(x); }); /* L yeni → eski: ilk görülen konuşma en son hareket görendir */
    GR.forEach(function(g){ g.son=g.m[0]; g.m.reverse(); g.konu=konu(g.m[0].konu)||"(konu yok)"; g.tur=/^claude\s*:/i.test(g.konu)?"claude":g.m.every(function(x){ return [x.kimden].concat(x.kime||[],x.cc||[]).every(icAdr); })?"ic":"dis"; g.bk=g.m.filter(function(x){ return BK.indexOf(x)>=0; }).length; });
    CUR.konAc=CUR.konAc||{}; if(GR.length===1) CUR.konAc[GR[0].k]=1;
    var SZ=[["","Tümü"],["dis","Dış yazışma"],["ic","Şirket içi"],["claude","Claude"]], say=function(t){ return GR.filter(function(g){ return !t||g.tur===t; }).length; };
    if(zs) zs.textContent="("+GR.length+" konuşma, "+L.length+" mail)";
    el.innerHTML+='<div class="zs">'+SZ.map(function(z){ return '<button type="button" data-suz="'+z[0]+'">'+z[1]+' ('+say(z[0])+')</button>'; }).join("")+'</div>'
      +GR.map(function(g,i){ var K=[]; g.m.forEach(function(x){ var a=ad(x.kimden,x.kimden_ad); if(a&&K.indexOf(a)<0) K.push(a); });
        return '<div class="kg'+(CUR.konAc[g.k]?' acik':'')+'" data-kg="'+i+'"><button type="button" class="kb" aria-expanded="'+(CUR.konAc[g.k]?"true":"false")+'"><span class="ok">▸</span><span class="kk">'+esc(g.konu)+(g.bk?' <span class="tur" style="background:#fff1dc;color:#8a4b00">⏳ Cevap bekliyor</span>':'')+'</span><span style="font-size:11.5px;color:#5a6b7d;white-space:nowrap">'+esc(new Date(g.son.tarih).toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}))+'</span><span class="ka">'+(g.m.length>1?"1 ana mail, "+(g.m.length-1)+" yanıt":"1 mail")+' · '+esc(K.slice(0,4).join(", "))+(K.length>4?" +"+(K.length-4):"")+'</span></button><div class="ki">'+g.m.map(mailH).join("")+'</div></div>'; }).join("")+'<div data-suzbos style="display:none;color:#8a97a4">Bu süzgeçte yazışma yok.</div>';
    var konAc=function(d,a){ var g=GR[+d.dataset.kg]; d.classList.toggle("acik",a); d.querySelector(".kb").setAttribute("aria-expanded",a?"true":"false"); if(a){ CUR.konAc[g.k]=1; gorselYukle(g.m,d); } else delete CUR.konAc[g.k]; };
    el.querySelectorAll("[data-kg].acik").forEach(function(d){ gorselYukle(GR[+d.dataset.kg].m,d); });
    var suz=function(t){ CUR.konSuz=t; el.querySelectorAll("[data-suz]").forEach(function(b){ b.classList.toggle("on",b.dataset.suz===t); }); el.querySelectorAll("[data-kg]").forEach(function(d){ d.style.display=!t||GR[+d.dataset.kg].tur===t?"":"none"; }); el.querySelector("[data-suzbos]").style.display=say(t)?"none":""; };
    el.querySelectorAll("[data-suz]").forEach(function(b){ b.onclick=function(){ suz(b.dataset.suz); }; }); suz(CUR.konSuz||"");
    el.querySelectorAll("[data-kg]>.kb").forEach(function(b){ b.onclick=function(){ var d=b.parentElement; konAc(d,!d.classList.contains("acik")); }; });
    el.querySelectorAll("[data-cv]").forEach(function(b){ b.onclick=function(){ if(window.ARB_CEVIRI) ARB_CEVIRI.kap(b.closest(".ms").querySelector(".cvk"),b); }; });
    var hb=q("[data-cvhep]"); if(hb){ hb.dataset.tr=""; hb.textContent="🌐 Tümünü Türkçeye çevir"; }
    el.querySelectorAll("[data-yanit]").forEach(function(b){ b.onclick=function(){ var x=L.filter(function(y){ return String(y.id)===b.dataset.yanit; })[0]; if(!x||!CUR.yanitAc) return;
      var gid=x.graph_id||null; /* YAZISMA-IC-ALINTI (31.12.2026): aynı konuşmadaki başka (şirket içi olabilir) maile bağlanmaz; mail internet_id ile bulunur */ CUR.yanitAc(gid,x.konu||"",x.yon==="giden"?"":x.kimden,{tum:!!b.dataset.tum,giden:x.yon==="giden",kime:x.kime||[],cc:x.cc||[],kutu:x.kutu||"",iid:x.internet_id}); }; });
    el.querySelectorAll("[data-bkgit]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); var m=el.querySelector('[data-msid="'+a.dataset.bkgit+'"]'); if(m){ var d=m.closest("[data-kg]"); if(d.style.display==="none") suz(""); konAc(d,true); m.scrollIntoView({behavior:"smooth",block:"center"}); } }; }); /* YAZISMA-ZINCIR-BEKLIYOR */
    el.querySelectorAll("[data-ekyol]").forEach(function(a){ a.onclick=async function(e){ e.preventDefault(); var r=await fn({islem:"ek",yol:a.dataset.ekyol}); if(r.url) window.open(r.url,"_blank"); }; });
    try{ var CI={}; L.forEach(function(x){ (x.ekler||[]).forEach(function(e){ if(e.cid&&e.yol) CI[e.cid]=e.yol; }); }); el.querySelectorAll("img[data-cid]").forEach(function(im){ var y=CI[im.getAttribute("data-cid")]; if(y) fn({islem:"ek",yol:y}).then(function(r){ if(r&&r.url){ im.src=r.url; im.style.maxWidth="100%"; } }); }); }catch(_e){} /* YAZISMA-GORSEL: zincirde satır içi görseller */
  }
  /* YD-BANT-CIP (29.12.2026, Melih): uyarı bantları lacivert başlığın ortasında düğme (YD-BANT-DUZEN 30.12.2026: Cevapsız soru, Eksik tutanak, Kazanana teklif); tıklanınca liste altında açılır, sayısı 0 olan görünmez */
  var CIPA=null;
  function cipYap(id,sira){ var y=document.getElementById("yz-cipler");
    if(!y){ var s=document.createElement("style"); s.textContent="#yz-cipler{display:contents}#yz-cipler>.yz-cip{display:inline-flex;gap:6px;align-items:center;font:13px 'Segoe UI',system-ui,sans-serif}"
        +"#yz-cipler .yz-cb{height:36px;padding:0 10px;border:0;border-radius:18px;background:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}#yz-cipler .yz-cb[aria-expanded=true]{color:#fff!important}"
        +"#yz-cipler .yz-cp{position:fixed;z-index:9000;right:10px;width:min(980px,96vw);max-height:62vh;overflow:auto;box-sizing:border-box;background:#fff;border:1px solid #b9c6d3;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:6px 12px;line-height:1.4;color:#1c2430}"
        +"#yz-cipler .yz-cp .yt{font:inherit;font-size:11px;border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:10px;padding:1px 8px;cursor:pointer}"
        +"#yz-cipler .yz-cl>a,#yz-cipler .yz-cl>span{display:block;margin:0!important;padding:5px 0;border-top:1px solid #e4ebf3}#yz-cipler .yz-cl>:first-child{border-top:0}"
        +"#yd-uyari .yz-cp{right:auto!important;left:max(2vw,min(600px,calc(100vw - 990px)))}header .hbar .ydb-cip,#yz-cipler .yz-cb{padding:0 8px;font-size:12px}@media print{#yz-cipler{display:none}}"; document.head.appendChild(s);
      y=document.createElement("span"); y.id="yz-cipler"; (document.getElementById("yd-uyari")||document.querySelector("header .hbar")||document.querySelector("header")||document.body).appendChild(y); }
    var b=document.createElement("span"); b.id=id; b.className="yz-cip"; b.dataset.sira=sira; var o=[].filter.call(y.children,function(c){ return +c.dataset.sira>sira; })[0]; y.insertBefore(b,o||null); return b; }
  function cipTus(ek,ad,acik,renk,ti){ return '<button type="button" class="yz-cb" title="'+esc(ti||"")+'" '+ek+' aria-expanded="'+!!acik+'" style="color:'+renk+(acik?';background:'+renk:'')+'">'+ad+' ▾</button>'; }
  function cipUst(){ var h=document.querySelector("header"); return Math.max(8,h?h.getBoundingClientRect().bottom+4:56); }
  function cipKap(k){ var p=document.getElementById("ydb-pan"); if(p&&k) p.classList.remove("on"); if(k!=="sru"&&SRP){ SRP=null; sruCiz(); } if(k!=="kzn"&&KZA){ KZA=false; kznCiz(); } if(CIPA&&CIPA!==k){ var e=document.getElementById(CIPA); CIPA=null; if(e) cipAcik(e); } }
  function cipAcik(b){ var a=CIPA===b.id, t=b.querySelector(".yz-cb"), p=b.querySelector(".yz-cp"); if(!t||!p) return; t.setAttribute("aria-expanded",a); t.style.background=a?t.style.color:""; p.style.display=a?"":"none"; p.style.top=cipUst()+"px"; }
  function cipListe(b,ad,ic,renk,ti){ b.innerHTML=cipTus("data-cip",ad,false,renk,ti)+'<div class="yz-cp yz-cl" style="display:none">'+ic+'</div>'; b.querySelector(".yz-cb").onclick=function(){ var ac=CIPA!==b.id; cipKap(b.id); CIPA=ac?b.id:null; cipAcik(b); }; b.querySelector(".yz-cp").addEventListener("click",function(e){ if(e.target.closest("a")) cipKap(null),CIPA=null,cipAcik(b); }); cipAcik(b); }
  document.addEventListener("click",function(e){ if(!CIPA&&!SRP&&!KZA) return; var y=document.getElementById("yz-cipler"); if(!y||e.composedPath().indexOf(y)>=0) return; cipKap(null); },true); /* yakalama: «Son bırakılanlar» tıklamayı durduruyor */
  /* YAZISMA-CEVAP-BEKLIYOR: YD Satış formları */
  var BEK={}; function gun(v){ return String(v==null?"":v).replace(".",","); }
  function bekCiz(){ var L=Object.keys(BEK).map(function(k){ return BEK[k]; });
    var bant=document.getElementById("yz-bek"); if(!L.length){ if(bant) bant.remove(); }
    else { if(!bant){ bant=cipYap("yz-bek",6); }
      var bh=L.map(function(x){ return '<a href="#" data-yd="'+x.yd_satir_id+'" style="margin-right:10px;color:'+(+x.is_gunu>2?'#b00020':'#6a3d00')+';font-weight:'+(+x.is_gunu>2?'700':'400')+'">'+esc(x.proje||("#"+x.yd_satir_id))+(x.proje_no?' ['+esc(x.proje_no)+']':'')+' ('+gun(x.is_gunu)+' g)</a>'; }).join("");
      if(bant.dataset.sig!==bh){ bant.dataset.sig=bh; cipListe(bant,"✉ Cevapsız mail: "+L.length,bh,"#8a4b00","Cevap bekleyen müşteri mailleri");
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
  /* TOPLANTI-DOKUM-YUKLE (21.12.2026, Melih): dökümü alınamayan toplantı — kişi müşteriden alıp yükleyene kadar No altında «🎙 n g» (rpc toplanti_dokum_bekleyen) */
  var TOP={}, TOPB=[];
  /* TOPLANTI-EKSIK-BANT (22.12.2026, Melih): tutanağı eksik toplantılar başlıkta düğme (YD-BANT-CIP); projeye eşleşmeyen «projesi belirsiz» */
  function topBant(){ var bant=document.getElementById("yz-top"); if(!TOPB.length){ if(bant) bant.remove(); return; }
    if(!bant){ bant=cipYap("yz-top",5); }
    var bh=TOPB.map(function(x){ var t=new Date(x.bas).toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit"}), kr=+x.is_gunu>2, st='margin-right:10px;color:'+(kr?'#b00020':'#3b2f6b')+';font-weight:'+(kr?'700':'400');
      return x.yd_satir_id?'<a href="#" data-top="'+x.yd_satir_id+'" title="'+esc(x.konu||"")+'" style="'+st+'">'+esc(x.proje||("#"+x.yd_satir_id))+(x.proje_no?' ['+esc(x.proje_no)+']':'')+' '+t+'</a>':x.proje?'<span title="'+esc(x.konu||"")+'" style="'+st+'">'+esc(x.proje)+' '+t+'</span>'/* TOPLANTI-PROJE-AD (23.12.2026): YD satırı olmayan proje adıyla */:'<span title="Toplantı bir projeye eşleşmedi" style="'+st+'">'+esc(x.konu||"Toplantı")+' '+t+' (projesi belirsiz)</span>'; }).join("");
    if(bant.dataset.sig===bh) return; bant.dataset.sig=bh; cipListe(bant,"🎙 Eksik tutanak: "+TOPB.length,bh,"#880015","Tutanağı eksik toplantılar");
    bant.querySelectorAll("[data-top]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); var tr=document.querySelector('tr[data-yd="'+a.dataset.top+'"]'); if(!tr) return; tr.scrollIntoView({block:"center"}); tr.style.outline="3px solid #8f7fc9"; setTimeout(function(){ tr.style.outline=""; },3000); }; }); }
  function topCiz(){ topBant(); document.querySelectorAll("tr[data-yd]").forEach(function(tr){ var L=TOP[tr.dataset.yd], sp=tr.querySelector(".yz-tp");
      if(!L){ if(sp){ if(sp.previousSibling&&sp.previousSibling.nodeName==="BR") sp.previousSibling.remove(); sp.remove(); } return; }
      var g0=Math.max.apply(null,L.map(function(x){ return +x.is_gunu||0; })), tt="Dökümü yüklenmemiş toplantı: "+L.map(function(x){ return (x.konu||"")+" ("+new Date(x.bas).toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+")"; }).join("; ")+" — dökümü müşteriden alıp bu projeye yükleyiniz";
      if(sp){ var yt="🎙 "+gun(g0)+" g"; if(sp.textContent!==yt) sp.textContent=yt; if(sp.title!==tt) sp.title=tt; return; } var td=tr.querySelector("td"); if(!td) return;
      sp=document.createElement("span"); sp.className="yz-tp"; sp.textContent="🎙 "+gun(g0)+" g"; sp.title=tt;
      sp.style.cssText="display:inline-block;margin-left:4px;font-size:11px;font-weight:700;color:#fff;background:"+(g0>2?"#c0392b":"#e08a00")+";border-radius:8px;padding:0 6px;cursor:help";
      ["mousedown","pointerdown","dblclick","click"].forEach(function(t){ sp.addEventListener(t,function(e){ e.stopPropagation(); }); });
      td.appendChild(document.createElement("br")); td.appendChild(sp); }); }
  async function topYukle(){ var blok=/satis-yd1/.test(location.pathname)?"YD1":/satis-yd2/.test(location.pathname)?"YD2":null; if(!blok||!token()) return;
    try{ var r=await fetch(SB+"/rest/v1/rpc/toplanti_dokum_bekleyen",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:"{}"}); if(!r.ok) return; var L=await r.json();
      TOPB=(L||[]).filter(function(x){ return x.blok===blok; }); TOP={}; TOPB.filter(function(x){ return x.yd_satir_id; }).forEach(function(x){ (TOP[x.yd_satir_id]=TOP[x.yd_satir_id]||[]).push(x); }); topCiz(); }catch(e){} }
  if(/\/app\/satis-yd[12]\//.test(location.pathname)){ setTimeout(topYukle,4500); setInterval(topYukle,120000); var topT=null; new MutationObserver(function(){ clearTimeout(topT); topT=setTimeout(topCiz,350); }).observe(document.documentElement,{childList:true,subtree:true}); }
  /* YAZISMA-TASLAK-TEKLIF (21.12.2026, Melih): gönderilmeye hazır teklif taslakları — başlıkta düğme + No altında «📝 Taslak» */
  var TSL={};
  function tslCiz(){ var L=Object.keys(TSL).map(function(k){ return TSL[k]; }), bant=document.getElementById("yz-tsl");
    if(!L.length){ if(bant) bant.remove(); }
    else { if(!bant){ bant=cipYap("yz-tsl",3); }
      var bh=L.map(function(x){ return '<a href="#" data-ts="'+x.yd_satir_id+'" style="margin-right:10px;color:#1f5130">'+esc(x.proje||("#"+x.yd_satir_id))+(x.proje_no?' ['+esc(x.proje_no)+']':'')+'</a>'; }).join("");
      if(bant.dataset.sig!==bh){ bant.dataset.sig=bh; cipListe(bant,"📝 Hazır taslak: "+L.length,bh,"#1f6b43","Gönderilmeye hazır teklif taslakları"); bant.querySelectorAll("[data-ts]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); var x=TSL[a.dataset.ts]; ac(x.yd_satir_id,x.blok,x.proje); }; }); } }
    document.querySelectorAll("tr[data-yd]").forEach(function(tr){ var x=TSL[tr.dataset.yd], sp=tr.querySelector(".yz-ts");
      if(!x){ if(sp){ if(sp.previousSibling&&sp.previousSibling.nodeName==="BR") sp.previousSibling.remove(); sp.remove(); } return; } if(sp) return; var td=tr.querySelector("td"); if(!td) return;
      sp=document.createElement("span"); sp.className="yz-ts"; sp.textContent="📝 Taslak"; sp.title="Teklif hazır: gönderilmeye hazır mail taslağı var (teklif PDF'i ekte) — tıklayınca yazışmalar açılır";
      sp.style.cssText="display:inline-block;margin-left:4px;font-size:11px;font-weight:700;color:#fff;background:#2e8b57;border-radius:8px;padding:0 6px;cursor:pointer"; sp.dataset.yz=x.yd_satir_id;
      ["mousedown","pointerdown","dblclick"].forEach(function(t){ sp.addEventListener(t,function(e){ e.stopPropagation(); }); });
      td.appendChild(document.createElement("br")); td.appendChild(sp); }); }
  async function tslYukle(){ var blok=/satis-yd1/.test(location.pathname)?"YD1":/satis-yd2/.test(location.pathname)?"YD2":null; if(!blok||!token()) return;
    try{ var L=await rest("yazisma_taslak?durum=eq.bekliyor&select=yd_satir_id,satis_yd_akis!inner(proje,proje_no,blok,durum)&satis_yd_akis.blok=eq."+blok+"&satis_yd_akis.durum=eq.Teklif%20Bekleniyor");
      TSL={}; (L||[]).forEach(function(x){ var s=x.satis_yd_akis||{}; TSL[x.yd_satir_id]={yd_satir_id:x.yd_satir_id,proje:s.proje,proje_no:s.proje_no,blok:s.blok}; }); tslCiz(); }catch(e){} }
  if(/\/app\/satis-yd[12]\//.test(location.pathname)){ setTimeout(tslYukle,4200); setInterval(tslYukle,120000);
    window.addEventListener("click",function(e){ var sp=e.target&&e.target.closest&&e.target.closest(".yz-ts"); if(!sp) return; e.preventDefault(); e.stopImmediatePropagation(); var x=TSL[sp.dataset.yz]; if(x) ac(x.yd_satir_id,x.blok,x.proje); },true);
    var tslT=null; new MutationObserver(function(){ clearTimeout(tslT); tslT=setTimeout(tslCiz,320); }).observe(document.documentElement,{childList:true,subtree:true}); }
  /* YD-SORU (27.12.2026, Melih): teklif talebinden müşteriye sorulacak sorular — üstte ayrı ayrı «sorulmamış» ve «cevaplanmamış» sayısı; tıklanınca proje proje liste.
     Soruları Claude hazırlıkta yazar (tablo yd_soru, talimat A1g); soru metni giden mailde geçiyorsa kendiliğinden «soruldu» olur, müşterinin cevabını Claude işler. */
  var SRU=[], SRP=null, SRS=null, SRH=null;
  async function sruRpc(ad,g){ try{ var r=await fetch(SB+"/rest/v1/rpc/"+ad,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify(g)}); return r.ok?await r.json():null; }catch(e){ return null; } }
  function sruIsaret(ids,durum,cevap){ return sruRpc("yd_soru_isaret",{p_ids:ids,p_durum:durum,p_kisi:kisi()||null,p_cevap:cevap||null}); }
  function sruBlok(){ return /satis-yd1/.test(location.pathname)?"YD1":/satis-yd2/.test(location.pathname)?"YD2":null; }
  function sruPrj(L){ var o={}; L.forEach(function(x){ o[x.yd_satir_id]=1; }); return Object.keys(o).length; }
  function sruTar(t){ return t?new Date(t).toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit"}):""; }
  function sruCiz(){ var bant=document.getElementById("yz-sru"); if(!SRU.length){ if(bant) bant.remove(); SRP=null; return; }
    if(!bant){ bant=cipYap("yz-sru",2); }
    var A=SRU.filter(function(x){ return x.durum==="sorulmadi"; }), B=SRU.filter(function(x){ return x.durum==="soruldu"; }), ym=B.filter(function(x){ return x.yeni_mail; }).length;
    var dg=function(k,ad,ti,L,r,ek){ if(!L.length){ if(SRP===k) SRP=null; return ''; } return cipTus('data-srk="'+k+'"',ad+': '+L.length+(ek?' 📨':''),SRP===k,r,ti+' ('+sruPrj(L)+' proje'+(ek||'')+')'); };
    var h=dg("sorulmadi","❓ Sorulmamış soru","Müşteriye sorulmamış sorular",A,"#b00020")+dg("soruldu","⏳ Cevapsız soru","Soruldu – cevap bekleniyor",B,"#8a4b00",ym?", "+ym+" soruda yeni müşteri maili var":"");
    if(SRP){ var L=SRP==="sorulmadi"?A:B, G=[], g={}; L.forEach(function(x){ if(!g[x.yd_satir_id]) G.push(g[x.yd_satir_id]={x:x,L:[]}); g[x.yd_satir_id].L.push(x); });
      h+='<div class="yz-cp" style="top:'+cipUst()+'px">'+'<span data-srm style="color:#b00020;font-weight:600"></span>'+G.map(function(p){ var x=p.x;
        return '<div style="padding:7px 0;border-top:1px solid #e4ebf3"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>'+esc(x.proje||("#"+x.yd_satir_id))+(x.proje_no?' ['+esc(x.proje_no)+']':'')+'</b>'+(x.teslim?'<span style="color:#5a6b7d">teklif teslim '+esc(String(x.teslim).split("-").reverse().join("."))+'</span>':'')
          +(SRP==="sorulmadi"?'<button type="button" class="yt" data-srt="'+x.yd_satir_id+'">✉ Soruları mail taslağı yap</button>':'<button type="button" class="yt" data-sry="'+x.yd_satir_id+'">✉ Yazışmaları aç</button>')+'</div>'
          +p.L.map(function(s,i){ var b=function(d,ad,ti){ return '<button type="button" class="yt" data-srd="'+d+'" data-sri="'+s.id+'"'+(ti?' title="'+ti+'"':'')+'>'+ad+'</button> '; };
            return '<div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;padding:3px 0"><span style="flex:1 1 260px" title="'+esc(s.soru_musteri||"")+'">'+(i+1)+'. '+esc(s.soru)+(s.durum==="soruldu"?' <span style="color:#5a6b7d">· '+sruTar(s.soruldu_at)+' soruldu, cevap bekleniyor</span>':'')+(s.hatirlat_at?' <span style="color:#5a6b7d">· '+sruTar(s.hatirlat_at)+' hatırlatıldı</span>':'')+(s.hatirlat_taslak?' <span style="color:#1f4a73;font-weight:600">📝 hatırlatma taslağı hazır, gönderilmedi</span>':'')+(s.yeni_mail?' <span style="color:#1f6b43;font-weight:600">📨 müşteriden mail geldi</span>':'')+'</span><span style="white-space:nowrap">'+(s.durum==="sorulmadi"?b("soruldu","Soruldu – cevap bekleniyor"):b("hatirlat","Hatırlat","Aynı kişiden cevap beklenen bütün sorular tek hatırlatma mailinde taslak olur; mail gönderilmez"))+b("cevaplandi","Cevaplandı")+b("gerek_yok","Gerek kalmadı","Soru takipten çıkar; cevap beklenmez") /* YD-SORU-BEKLENIYOR (28.12.2026, MN; Melih «a») */+'</span></div>'; }).join("")+'</div>'; }).join("")+'</div>'; }
    if(bant.dataset.sig===h) return; var ic=bant.querySelector("div"), kay=ic?ic.scrollTop:0; bant.dataset.sig=h; bant.innerHTML=h; ic=bant.querySelector("div"); if(ic) ic.scrollTop=kay;
    bant.onclick=async function(e){ var b=e.target.closest("button"); if(!b) return; e.preventDefault(); var d=b.dataset;
      if(d.srk){ SRP=SRP===d.srk?null:d.srk; cipKap("sru"); sruCiz(); return; }
      var x=SRU.filter(function(y){ return String(y.yd_satir_id)===(d.srt||d.sry); })[0];
      if(d.srt||d.sry){ if(!x) return; SRS=d.srt?+d.srt:null; SRP=null; sruCiz(); ac(x.yd_satir_id,x.blok,x.proje); return; }
      if(d.srd==="hatirlat"){ b.disabled=true; var hr=await kznRpc("yd_soru_hatirlat",{p_id:+d.sri,p_kisi:kisi()||null}), hx=hr.v; if(!hx||!hx.id){ b.disabled=false; bant.querySelector("[data-srm]").textContent=hr.hata||"Taslak oluşturulamadı; tekrar deneyiniz."; return; }
        var hs=SRU.filter(function(y){ return y.yd_satir_id===hx.yd_satir_id; })[0]||SRU.filter(function(y){ return y.id===+d.sri; })[0]; hx.tik=+d.sri; SRH=hx; SRP=null; sruCiz(); ac(hx.yd_satir_id,hx.blok,hs.yd_satir_id===hx.yd_satir_id?hs.proje:null); sruYukle(); return; } /* YD-SORU-HATIRLAT */
      if(d.srd){ var cv=null; if(d.srd==="cevaplandi"){ cv=prompt("Müşterinin cevabı:",""); if(cv==null) return; if(!cv.trim()){ bant.querySelector("[data-srm]").textContent="Cevabı yazınız."; return; } }
        b.disabled=true; var n=await sruIsaret([+d.sri],d.srd,cv); if(!n){ b.disabled=false; bant.querySelector("[data-srm]").textContent="Kaydedilemedi; tekrar deneyiniz."; return; } sruYukle(); } }; }
  async function sruYukle(){ var blok=sruBlok(); if(!blok||!token()) return; var L=await sruRpc("yd_soru_liste",{p_blok:blok}); if(!Array.isArray(L)) return; SRU=L; sruCiz(); }
  function sruSade(t){ return String(t||"").replace(/[\s\u00a0\u202f]+/g," ").replace(/[’‘]/g,"'").trim().toLowerCase(); }
  /* giden mail metninde geçen sorular «soruldu» olur (taslaktan ya da elle yazılmış olsun) */
  async function sruGitti(yd,metin){ var t=sruSade(metin), L=await rest("yd_soru?yd_satir_id=eq."+yd+"&durum=eq.sorulmadi&select=id,soru_musteri"), ids=(L||[]).filter(function(x){ var s=sruSade(x.soru_musteri); return s&&t.indexOf(s)>=0; }).map(function(x){ return x.id; }); if(ids.length) await sruIsaret(ids,"soruldu"); sruYukle(); }
  /* YD-SORU-HATIRLAT: giden mail hatırlatma taslağıysa (metinde sorusu ya da konusu duruyorsa) taslak kapanır, mailde duran sorulara hatırlatma tarihi yazılır */
  async function sruHatGitti(h,konu,metin){ var t=sruSade(metin), L=await rest("yd_soru?id=in.("+h.soru_ids.join(",")+")&select=id,soru_musteri"), ids=(L||[]).filter(function(x){ var s=sruSade(x.soru_musteri); return s&&t.indexOf(s)>=0; }).map(function(x){ return x.id; });
    if(!ids.length&&sruSade(konu)!==sruSade(h.konu)){ h.acik=1; return; } if(!await sruRpc("yd_soru_hatirlat_kapat",{p_id:h.id,p_durum:"gonderildi",p_kisi:kisi()||null,p_ids:ids.length?ids:null})) h.acik=1; sruYukle(); }
  if(sruBlok()){ setTimeout(sruYukle,4900); setInterval(sruYukle,120000); }
  /* YD-KAZANAN (29.12.2026, Melih): müşteri ihaleyi kaybedince (Müşteri İşi Alamadı) kazanan firma öğrenilir, aynı teklif ona gönderilir. Görev, kazanan için satır açılınca kapanır (tablo yd_kazanan). */
  var KZN=[], KZA=false, KZY={};
  async function kznRpc(ad,g){ try{ var r=await fetch(SB+"/rest/v1/rpc/"+ad,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify(g)}); var o=await r.json().catch(function(){ return null; }); return r.ok?{v:o}:{hata:(o&&o.message)||"Kaydedilemedi; tekrar deneyiniz."}; }catch(e){ return {hata:"Bağlantı kurulamadı; tekrar deneyiniz."}; } }
  function kznMb(){ try{ return JSON.parse(atob(token().split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).email==="int@arbor.com.tr"; }catch(e){ return false; } }
  function kznCiz(){ var bant=document.getElementById("yz-kzn"); if(!KZN.length){ if(bant) bant.remove(); KZA=false; return; }
    if(!bant){ bant=cipYap("yz-kzn",7);
      bant.addEventListener("input",function(e){ if(e.target.dataset.kzi) KZY[e.target.dataset.kzi]=e.target.value; }); }
    var mb=kznMb(), h=cipTus("data-kzac","🏁 Kazanana teklif: "+KZN.length,KZA,"#a8442a","Kazanan firmaya teklif");
    if(KZA) h+='<div class="yz-cp" style="top:'+cipUst()+'px"><span data-kzm style="color:#b00020;font-weight:600"></span><div style="padding:6px 0;color:#6b5a55">Müşteri ihaleyi kaybetti. Kazanan firmayı müşteriden öğreniniz; «Kazanan için satır aç» deyince aynı proje o firma adına açılır, teklif ona göre düzenlenip gönderilir.</div>'
      +KZN.map(function(x){ return '<div style="padding:7px 0;border-top:1px solid #f3e4de;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="flex:1 1 260px"><b>'+esc(x.proje)+(x.proje_no?' ['+esc(x.proje_no)+']':'')+'</b> <span style="color:#6b5a55">· kaybeden: '+esc(x.musteri||"—")+' · görevli: '+esc(x.kisi)+'</span></span>'
        +'<input data-kzi="'+x.id+'" aria-label="Kazanan firma" placeholder="Kazanan firma" value="'+esc(x.kazanan||"")+'" style="font:inherit;padding:4px 8px;border:1px solid #d9b9ad;border-radius:6px;width:220px"> <button type="button" class="yt" data-kzk="'+x.id+'" title="Yalnız firma adını kaydeder">Kaydet</button> <button type="button" class="yt" data-kzs="'+x.id+'">Kazanan için satır aç</button> <button type="button" class="yt" data-kzy="'+x.id+'">✉ Yazışmalar</button>'+(mb?' <button type="button" class="yt" data-kzx="'+x.id+'">Görevi kapat</button>':'')+'</div>'; }).join("")+'</div>';
    if(bant.dataset.sig===h) return; if(bant.dataset.sig&&bant.contains(document.activeElement)&&document.activeElement.dataset.kzi) return; /* yazarken tablo yenilenmez */
    bant.dataset.sig=h; bant.innerHTML=h; bant.querySelectorAll("[data-kzi]").forEach(function(i){ if(KZY[i.dataset.kzi]!=null) i.value=KZY[i.dataset.kzi]; });
    bant.onclick=async function(e){ var b=e.target.closest("button"); if(!b) return; e.preventDefault(); var d=b.dataset, m=bant.querySelector("[data-kzm]"), id=d.kzk||d.kzs||d.kzy||d.kzx, x=KZN.filter(function(y){ return String(y.id)===id; })[0], r;
      if("kzac" in d){ KZA=!KZA; cipKap("kzn"); kznCiz(); return; } if(!x) return; if(d.kzy){ ac(x.yd_satir_id,x.blok,x.proje); return; }
      m.style.color="#b00020"; m.textContent=""; var ad=bant.querySelector('[data-kzi="'+id+'"]').value.trim();
      if(d.kzx){ var n=prompt("Görevi kapatma nedeni:",""); if(n==null) return; b.disabled=true; r=await kznRpc("yd_kazanan_kapat",{p_id:+id,p_neden:n}); }
      else { if(!ad){ m.textContent="Kazanan firmayı yazınız."; return; }
        if(d.kzs&&!confirm(x.proje+" projesi «"+ad+"» adına yeni satır olarak açılsın mı?")) return;
        b.disabled=true; r=await kznRpc(d.kzs?"yd_kazanan_satir_ac":"yd_kazanan_kaydet",{p_id:+id,p_kazanan:ad,p_kisi:kisi()||null}); }
      b.disabled=false; if(r.hata||!r.v){ m.textContent=r.hata||"Kaydedilemedi; tekrar deneyiniz."; return; }
      delete KZY[id]; if(d.kzs){ alert("#"+r.v.id+" açıldı: "+r.v.proje+" — "+r.v.musteri+". Sayfa yenilenecek; satırda müşterinin ilgili kişisini doldurunuz."); location.reload(); return; }
      if(document.activeElement) document.activeElement.blur(); await kznYukle(); m=bant.querySelector("[data-kzm]"); if(m){ m.style.color="#1f6b43"; m.textContent=d.kzx?"Görev kapatıldı.":"Kaydedildi."; } }; }
  async function kznYukle(){ var blok=sruBlok(); if(!blok||!token()) return; var r=await kznRpc("yd_kazanan_liste",{p_blok:blok}); if(!Array.isArray(r.v)) return; KZN=r.v; kznCiz(); }
  if(sruBlok()){ setTimeout(kznYukle,5100); setInterval(kznYukle,120000); }
  /* YD-DOSYA-EKSIK (26.12.2026, Melih «a»): eksik müşteri dosyası — başlıkta düğme + No altında «📎 Eksik»; tıklanınca hazır mail taslağıyla yazışmalar açılır (tablo yd_dosya_eksik) */
  var EKS={};
  async function eksKapat(yd,durum){ try{ var r=await fetch(SB+"/rest/v1/rpc/yd_dosya_eksik_kapat",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:JSON.stringify({p_yd:yd,p_durum:durum,p_kisi:kisi()||null})}); return r.ok&&(await r.json())===true; }catch(e){ return false; } }
  function eksCiz(){ var L=Object.keys(EKS).map(function(k){ return EKS[k]; }), bant=document.getElementById("yz-eks");
    if(!L.length){ if(bant) bant.remove(); }
    else { if(!bant){ bant=cipYap("yz-eks",4); }
      var bh=L.map(function(x){ return '<a href="#" data-ek1="'+x.yd_satir_id+'" title="Mail taslağı hazır; açmak için tıklayınız" style="margin-right:12px;color:#6a4300">'+esc(x.proje||("#"+x.yd_satir_id))+(x.proje_no?' ['+esc(x.proje_no)+']':'')+': '+esc(x.eksik)+'</a>'; }).join("");
      if(bant.dataset.sig!==bh){ bant.dataset.sig=bh; cipListe(bant,"📎 Eksik dosya: "+L.length,bh,"#8a5a00","Müşteriden eksik dosya"); bant.querySelectorAll("[data-ek1]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); var x=EKS[a.dataset.ek1]; if(x) ac(x.yd_satir_id,x.blok,x.proje); }; }); } }
    document.querySelectorAll("tr[data-yd]").forEach(function(tr){ var x=EKS[tr.dataset.yd], sp=tr.querySelector(".yz-ek");
      if(!x){ if(sp){ if(sp.previousSibling&&sp.previousSibling.nodeName==="BR") sp.previousSibling.remove(); sp.remove(); } return; } if(sp) return; var td=tr.querySelector("td"); if(!td) return;
      sp=document.createElement("span"); sp.className="yz-ek"; sp.textContent="📎 Eksik"; sp.title="Eksik müşteri dosyası: "+x.eksik+" — tıklayınca hazır mail taslağı açılır";
      sp.style.cssText="display:inline-block;margin-left:4px;font-size:11px;font-weight:700;color:#fff;background:#b8791a;border-radius:8px;padding:0 6px;cursor:pointer"; sp.dataset.yz=x.yd_satir_id;
      ["mousedown","pointerdown","dblclick"].forEach(function(t){ sp.addEventListener(t,function(e){ e.stopPropagation(); }); });
      td.appendChild(document.createElement("br")); td.appendChild(sp); }); }
  async function eksYukle(){ var blok=/satis-yd1/.test(location.pathname)?"YD1":/satis-yd2/.test(location.pathname)?"YD2":null; if(!blok||!token()) return;
    try{ var L=await rest("yd_dosya_eksik?durum=eq.bekliyor&select=yd_satir_id,eksik,satis_yd_akis!inner(proje,proje_no,blok)&satis_yd_akis.blok=eq."+blok);
      EKS={}; (L||[]).forEach(function(x){ var s=x.satis_yd_akis||{}; EKS[x.yd_satir_id]={yd_satir_id:x.yd_satir_id,eksik:x.eksik,proje:s.proje,proje_no:s.proje_no,blok:s.blok}; }); eksCiz(); }catch(e){} }
  if(/\/app\/satis-yd[12]\//.test(location.pathname)){ setTimeout(eksYukle,4700); setInterval(eksYukle,120000);
    window.addEventListener("click",function(e){ var sp=e.target&&e.target.closest&&e.target.closest(".yz-ek"); if(!sp) return; e.preventDefault(); e.stopImmediatePropagation(); var x=EKS[sp.dataset.yz]; if(x) ac(x.yd_satir_id,x.blok,x.proje); },true);
    var eksT=null; new MutationObserver(function(){ clearTimeout(eksT); eksT=setTimeout(eksCiz,340); }).observe(document.documentElement,{childList:true,subtree:true}); }
  window.ARB_YAZISMA={ac:ac,bekleyen:bekYukle,taslaklar:tslYukle,eksikler:eksYukle,sorular:sruYukle,kazanan:kznYukle};
  /* Teklif Hazırlama: YD seçiliyken «✉ Yazışmalar» */
  if(/\/app\/soum\//.test(location.pathname)){
    var fab=document.createElement("button"); fab.id="yz-fab"; fab.textContent="✉ Proje yazışmaları"; fab.onclick=function(){ try{ var y=ydId(); if(y) ac(y,null,null); }catch(e){} };
    document.addEventListener("DOMContentLoaded",function(){ document.body.appendChild(fab); }); if(document.body) document.body.appendChild(fab);
    setInterval(function(){ var y=null; try{ y=ydId(); }catch(e){} fab.style.display=y?"":"none"; },1500);
  }
})();
