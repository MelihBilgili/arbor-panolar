/* MY-SANTIYE-FOTO (06.11.2026, Melih "Uygundur" 05.11.2026): şantiye ziyareti fotoğraf raporu — ortak betik (kaynak kod/santiye_foto.js)
   Veri: santiye_ziyaret (santiye, tarih, kisi, santiye_kod, proje_no) + santiye_ziyaret_foto (yol, aciklama, sorun, sorumlu, oncelik, durum Açık/Kapandı)
   Depo: özel "santiye-foto", yol YYYY/MM/<ziyaret_id>/<ms>_<i>.<uzantı>; önizleme createSignedUrls (1 saat).
   Erişim: yazma my.form@ + int@; okuma + mk.form@; şantiye formu rolü yalnız kendi formunun kayıtlarını (rpc santiye_foto_liste) okur.
   SFOTO.form(el,{sb,kisi,secenek})  : MY Faaliyet — yeni ziyaret + açık kayıtlar (sağ tık / uzun bas → Kapandı)
   SFOTO.santiyeBlok(el,{sb,kod})    : (PRJ-FOTO 04.12.2026'dan beri şantiye formlarında kullanılmıyor) · şantiye formu proje satırlarında 📷 düğmesi: #prj-foto, otomatik
   SFOTO.mkRozet(sb,el)              : MK Faaliyet › Tıkanmış Şantiyeler — şantiye adına göre 📷 rozet + galeri
   SFOTO.oeBlok(el,{sb})             : OE Faaliyet — Açılacak / İşlenen Sorun ve Öneriler (#oe-sorun, otomatik; OE-SORUN-ONERI 19.11.2026)
   MY-SORUN-ARSIV (01.12.2026, Melih): her fotoğrafta "⚠ Sorun" düğmesi → sorunlu=true: Sorunlar'a düşer, OE'ye (ve şantiye formu / MK rozetine) kopyalanır;
   basılmazsa sorunlu=false: yalnız MY'de Arşiv bandında kalır. Sağ tık / uzun bas: Arşive taşı ↔ Sorunlara taşı. */
(function(){
  if(window.SFOTO) return;
  var BK="santiye-foto";
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function fd(d){ if(!d) return ""; var s=String(d); return s.slice(8,10)+"."+s.slice(5,7)+"."+s.slice(2,4); }
  function bugun(){ var d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function norm(s){ return String(s||"").toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü]+/g," ").trim(); }
  function stil(){
    if(document.getElementById("sfoto-css")) return;
    var s=document.createElement("style"); s.id="sfoto-css";
    s.textContent=".sfo{background:#fff;border:1px solid #dde3ea;border-radius:10px;margin-bottom:16px;overflow:hidden;font-family:'Segoe UI',system-ui,sans-serif}"
     +".sfo>h2,.sfo>h3{font-size:14px;margin:0;padding:10px 14px;color:#fff;background:#0a6b57;cursor:pointer;user-select:none}"
     +".sfo>h2 .cnt,.sfo>h3 .cnt{font-weight:400;font-size:12px;color:#d7efe6;margin-left:6px}"
     +".sfo .ic{padding:10px 14px}.sfo.kapali .ic{display:none}"
     +".sfo .ust{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:8px}"
     +".sfo label{font-size:12px;color:#5a6b7d}.sfo label input,.sfo label select,.sfo label textarea{display:block;font:inherit;font-size:13px;color:#1c2430;border:1px solid #cdd6df;border-radius:6px;padding:6px 8px;margin-top:3px;box-sizing:border-box;width:100%}"
     +".sfo .bt{border:0;border-radius:8px;padding:8px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:#2e7d54;color:#fff}.sfo .bt.sec{background:#e3edf7;color:#16324f;font-weight:600}.sfo .bt:disabled{opacity:.5}"
     +".sfo .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin:8px 0}"
     +".sfo .kart{border:1px solid #e3e9f0;border-radius:8px;padding:8px;background:#fbfcfe;position:relative;font-size:12.5px}"
     +".sfo .kart img{width:100%;height:170px;object-fit:cover;border-radius:6px;background:#eef1f5;cursor:zoom-in;display:block}"
     +".sfo .kart .x{position:absolute;top:4px;right:6px;border:0;background:rgba(255,255,255,.9);color:#b40000;font-weight:800;font-size:16px;border-radius:50%;width:26px;height:26px;cursor:pointer}"
     +".sfo .kart .m{color:#5a6b7d;font-size:11.5px;margin:5px 0 3px}.sfo .kart .sr{color:#b0003a;font-weight:600}.sfo .kart .on{display:inline-block;font-size:11px;font-weight:700;padding:0 6px;border-radius:4px;background:#eef4fb;color:#16324f}.sfo .kart .on.Acil{background:#fde4ec;color:#b0003a}.sfo .kart .on.Yüksek{background:#fff1dc;color:#9a5300}"
     +".sfo .kart label{margin-top:5px;display:block}.sfo .kart textarea{min-height:44px;resize:vertical}"
     +".sfo .kart.sor{border:2px solid #b0003a;background:#fff7f9}.sfo .kart .sbt{display:block;width:100%;margin-top:6px;border:1px solid #cdd6df;border-radius:6px;padding:6px 8px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;background:#f4f7fa;color:#5a6b7d}.sfo .kart.sor .sbt{background:#b0003a;border-color:#b0003a;color:#fff}.sfo .kart .hd{font-size:11.5px;color:#5a6b7d;margin-top:5px}"
     +".sfo .arsiv{margin-top:14px;border:1px solid #e3e9f0;border-radius:8px}.sfo .arsiv>h4{margin:0;padding:8px 10px;cursor:pointer;user-select:none;background:#f4f7fa;border-radius:8px}.sfo .arsiv>h4:before{content:'▾ ';color:#5a6b7d}.sfo .arsiv.kapali>h4:before{content:'▸ '}.sfo .arsiv.kapali>.ai{display:none}.sfo .arsiv>.ai{padding:4px 10px 10px}"
     +".sfo .msg{font-size:12.5px;font-weight:600;min-height:17px;margin:4px 0}.sfo .msg.ok{color:#2e7d54}.sfo .msg.err{color:#b40000}"
     +".sfo h4{font-size:13px;color:#16324f;margin:12px 0 2px}.sfo .bos{color:#8a97a4;font-size:12.5px}"
     +".sfo-ctx{position:fixed;z-index:100001;background:#fff;border:1px solid #c9d6e3;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.18);min-width:170px;padding:4px 0;font-size:13px;font-family:'Segoe UI',system-ui,sans-serif}.sfo-ctx .h{padding:5px 12px 6px;font-size:11px;color:#5a6b7d;border-bottom:1px solid #eef1f5}.sfo-ctx .i{padding:7px 12px;cursor:pointer}.sfo-ctx .i:hover{background:#eef4fb}"
     +".sfo-big{position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;cursor:zoom-out}.sfo-big img{max-width:96vw;max-height:94vh}"
     +".sfo-gal{position:fixed;inset:0;z-index:100000;background:rgba(20,30,45,.45);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:30px 10px}.sfo-gal>.sfo{width:min(1000px,96vw);margin:0}"
     +"span.sfo-roz{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:#0a6b57;background:#e3f4ee;border-radius:9px;padding:0 7px;cursor:pointer}";
    document.head.appendChild(s);
  }
  async function imzala(sb,yollar){
    var m={}; if(!yollar.length) return m;
    try{ var r=await sb.storage.from(BK).createSignedUrls(yollar,3600); (r.data||[]).forEach(function(x){ if(x&&x.signedUrl) m[x.path]=x.signedUrl; }); }catch(e){}
    return m;
  }
  async function kucult(f){ /* 2,5 MB üstü jpeg/png/webp → en uzun kenar 2000 px jpeg; HEIC olduğu gibi */
    if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<2.5e6||!window.createImageBitmap) return f;
    try{ var b=await createImageBitmap(f), k=Math.min(1,2000/Math.max(b.width,b.height)), c=document.createElement("canvas");
      c.width=Math.round(b.width*k); c.height=Math.round(b.height*k); c.getContext("2d").drawImage(b,0,0,c.width,c.height);
      var bl=await new Promise(function(r){ c.toBlob(r,"image/jpeg",0.85); });
      return bl?new File([bl],"foto.jpg",{type:"image/jpeg"}):f; }catch(e){ return f; }
  }
  function uzanti(f){ var t=f.type||""; return t==="image/png"?"png":t==="image/webp"?"webp":/hei[cf]/.test(t)||/\.hei[cf]$/i.test(f.name||"")?"heic":"jpg"; }
  function buyuk(url){ if(!url) return; var d=document.createElement("div"); d.className="sfo-big"; d.innerHTML='<img src="'+esc(url)+'">'; d.onclick=function(){ d.remove(); }; document.body.appendChild(d); }
  function ctxKapat(){ var m=document.getElementById("sfo-ctx"); if(m) m.remove(); }
  document.addEventListener("click",function(e){ if(!e.target.closest||!e.target.closest("#sfo-ctx")) ctxKapat(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"){ ctxKapat(); var b=document.querySelector(".sfo-big"); if(b) b.remove(); } });
  function kartHtml(r,url,santiyeGoster){
    return '<div class="kart" data-id="'+r.id+'">'+(url?'<img loading="lazy" src="'+esc(url)+'" data-u="'+esc(url)+'">':'<div class="bos" style="height:60px">Fotoğraf açılamadı</div>')
      +'<div class="m">'+(santiyeGoster?'<b style="color:#16324f">'+esc(r.santiye)+'</b> · ':'')+fd(r.tarih)+(r.kisi?' · '+esc(r.kisi):'')
      +(r.oncelik?' <span class="on '+esc(r.oncelik)+'">'+esc(r.oncelik)+'</span>':'')+'</div>'
      +(r.aciklama?'<div>'+esc(r.aciklama)+'</div>':'')
      +(r.sorun?'<div class="sr">Sorun: '+esc(r.sorun)+'</div>':'')
      +(r.sorumlu?'<div class="m">Sorumlu: '+esc(r.sorumlu)+'</div>':'')+'</div>';
  }
  function duz(r){ var z=r.santiye_ziyaret||{}; return {id:r.id,ziyaret_id:r.ziyaret_id,yol:r.yol,aciklama:r.aciklama,sorun:r.sorun,sorumlu:r.sorumlu,oncelik:r.oncelik,durum:r.durum,santiye:z.santiye,tarih:z.tarih,kisi:z.kisi,santiye_kod:z.santiye_kod,proje_no:z.proje_no}; }
  async function acikKayitlar(sb){ /* MY-SORUN-ARSIV: yalnız sorunlu */
    var r=await sb.from("santiye_ziyaret_foto").select("id,ziyaret_id,yol,aciklama,sorun,sorumlu,oncelik,durum,santiye_ziyaret(santiye,tarih,kisi,santiye_kod,proje_no)").eq("durum","Açık").eq("sorunlu",true).order("id",{ascending:false});
    if(r.error) throw r.error; return (r.data||[]).map(duz);
  }
  async function arsivKayitlar(sb){
    var r=await sb.from("santiye_ziyaret_foto").select("id,ziyaret_id,yol,aciklama,sorun,sorumlu,oncelik,durum,santiye_ziyaret(santiye,tarih,kisi,santiye_kod,proje_no)").eq("sorunlu",false).order("id",{ascending:false}).limit(400);
    if(r.error) throw r.error; return (r.data||[]).map(duz);
  }
  async function gridCiz(kutu,sb,rows,o){ /* şantiyeye göre gruplu kartlar */
    o=o||{};
    if(!rows.length){ kutu.innerHTML='<div class="bos">'+(o.bos||"Açık kayıt yok.")+'</div>'; return; }
    var U=await imzala(sb,rows.map(function(r){ return r.yol; }));
    var G={}, sira=[]; rows.forEach(function(r){ var k=r.santiye||"—"; if(!G[k]){ G[k]=[]; sira.push(k); } G[k].push(r); });
    kutu.innerHTML=sira.map(function(k){ return (o.tekSantiye?'':'<h4>'+esc(k)+' <span class="bos">('+G[k].length+')</span></h4>')+'<div class="grid">'+G[k].map(function(r){ return kartHtml(r,U[r.yol],false); }).join("")+'</div>'; }).join("");
    kutu.querySelectorAll("img[data-u]").forEach(function(i){ i.onclick=function(){ buyuk(i.getAttribute("data-u")); }; });
    if(o.kapat||o.menu) kutu.querySelectorAll(".kart[data-id]").forEach(function(k){
      k.addEventListener("contextmenu",function(ev){ ev.preventDefault(); ctxKapat();
        var id=+k.getAttribute("data-id"), r=rows.filter(function(x){ return x.id===id; })[0]; if(!r) return;
        var m=document.createElement("div"); m.id="sfo-ctx"; m.className="sfo-ctx";
        m.innerHTML='<div class="h">'+esc(r.santiye)+' · '+fd(r.tarih)+'</div>'+(o.kapat?'<div class="i" data-o="k">Kapandı</div>':'')+(o.menu||[]).map(function(x,j){ return '<div class="i" data-m="'+j+'">'+esc(x.ad)+'</div>'; }).join("")+'<div class="i" data-o="b">Fotoğrafı büyüt</div>';
        document.body.appendChild(m);
        m.style.left=Math.max(4,Math.min(ev.clientX,window.innerWidth-m.offsetWidth-6))+"px";
        m.style.top=Math.max(4,Math.min(ev.clientY,window.innerHeight-m.offsetHeight-6))+"px";
        m.querySelector('[data-o="b"]').onclick=function(){ ctxKapat(); buyuk(U[r.yol]); };
        if(o.kapat) m.querySelector('[data-o="k"]').onclick=function(){ ctxKapat(); o.kapat(r); };
        m.querySelectorAll('[data-m]').forEach(function(x){ x.onclick=function(){ ctxKapat(); o.menu[+x.getAttribute("data-m")].fn(r); }; });
      });
    });
  }
  /* ---------- MY Faaliyet: yeni ziyaret + açık kayıtlar ---------- */
  var F=null;
  function form(el,o){
    if(!el) return; stil(); o=o||{};
    var sec=(typeof o.secenek==="function"?o.secenek():o.secenek)||[];
    if(F&&F.el===el){ F.o=o; F.sec=birles(sec); secDoldur(); sanKontrol(); return; }
    F={el:el,o:o,sec:sec,bekleyen:[]};
    var acik=window.innerWidth<800;
    el.innerHTML='<div class="sfo'+(acik?'':' kapali')+'"><h2>📷 Şantiye Ziyareti <span class="cnt" id="sfo_cnt"></span></h2><div class="ic">'
      +'<div class="ust"><label style="flex:1 1 240px">Şantiye<input id="sfo_san" list="sfo_dl" autocomplete="off" placeholder="Şantiyeyi listeden seçin"><span id="sfo_mus" style="display:block;font-size:12px;color:#5a6b7d;min-height:15px"></span></label><datalist id="sfo_dl"></datalist>'
      +'<label style="flex:0 0 150px">Ziyaret Tarihi<input id="sfo_tar" type="date" value="'+bugun()+'"></label>'
      +'<button type="button" class="bt sec" id="sfo_cek" disabled>📷 Fotoğraf çek</button><button type="button" class="bt sec" id="sfo_gal" disabled>🖼 Galeriden ekle</button>'
      +'<input type="file" id="sfo_f1" accept="image/*" capture="environment" multiple hidden><input type="file" id="sfo_f2" accept="image/*" multiple hidden></div>'
      +'<div class="grid" id="sfo_bek"></div>'
      +'<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button type="button" class="bt" id="sfo_kay" disabled>Kaydet</button><span class="msg" id="sfo_msg"></span></div>'
      +'<h4 style="margin-top:14px">Sorunlar <span class="bos">(OE\'ye kopyalanır · sağ tık veya uzun basarak “Kapandı” / “Arşive taşı”)</span></h4><div id="sfo_acik"><div class="bos">Yükleniyor…</div></div>'
      +'<div class="arsiv kapali" id="sfo_ars"><h4>Arşiv <span class="bos" id="sfo_arsc">(yalnız MY\'de; sağ tık → “Sorunlara taşı”)</span></h4><div class="ai" id="sfo_arsi"></div></div>'
      +'</div></div>';
    var q=function(id){ return el.querySelector("#"+id); };
    el.querySelector("h2").onclick=function(){ el.firstChild.classList.toggle("kapali"); };
    q("sfo_cek").onclick=function(){ q("sfo_f1").click(); };
    q("sfo_gal").onclick=function(){ q("sfo_f2").click(); };
    [q("sfo_f1"),q("sfo_f2")].forEach(function(inp){ inp.onchange=function(){ Array.prototype.forEach.call(inp.files||[],function(f){ F.bekleyen.push({file:f,url:URL.createObjectURL(f),aciklama:"",sorun:"",sorumlu:"",oncelik:"Normal",sorunlu:false}); }); inp.value=""; bekCiz(); }; });
    q("sfo_kay").onclick=kaydet;
    q("sfo_san").addEventListener("input",sanKontrol); q("sfo_san").addEventListener("change",sanKontrol); /* SANTIYE-SEC-ZORUNLU */
    if(o.sb&&o.sb.rpc) o.sb.rpc("santiye_ziyaret_secenek").then(function(r){ if(r&&!r.error&&Array.isArray(r.data)&&F&&F.el===el){ F.rpc=r.data; F.sec=birles(F.o.secenek?((typeof F.o.secenek==="function"?F.o.secenek():F.o.secenek)||[]):[]); secDoldur(); sanKontrol(); } });
    q("sfo_ars").querySelector("h4").onclick=function(){ var a=q("sfo_ars"); a.classList.toggle("kapali"); F.arsAcik=!a.classList.contains("kapali"); if(F.arsAcik) arsivYukle(); };
    secDoldur(); acikYukle();
  }
  /* SANTIYE-SEC-ZORUNLU (03.12.2026, Melih): şantiye listeden seçilmeden fotoğraf eklenemez / kaydedilemez */
  function birles(sec){ var g={}; (sec||[]).concat((F&&F.rpc)||[]).forEach(function(s){ var k=norm(s.ad); if(!k) return; if(!g[k]) g[k]={ad:s.ad,kod:s.kod||null,no:s.no||null,musteri:s.musteri||null}; else { if(!g[k].kod&&s.kod) g[k].kod=s.kod; if(!g[k].no&&s.no) g[k].no=s.no; if(!g[k].musteri&&s.musteri) g[k].musteri=s.musteri; } }); return Object.keys(g).map(function(k){ return g[k]; }).sort(function(a,b){ return a.ad.localeCompare(b.ad,"tr"); }); }
  function secBul(){ var v=norm(F.el.querySelector("#sfo_san").value); return v?F.sec.filter(function(x){ return norm(x.ad)===v; })[0]||null:null; }
  function sanKontrol(){ if(!F) return; var sb_=secBul(), ok=!!sb_; var mu=F.el.querySelector("#sfo_mus"); if(mu) mu.textContent=sb_?("Müşteri: "+(sb_.musteri||"—")+(sb_.no?" · "+sb_.no:"")):""; F.el.querySelector("#sfo_cek").disabled=!ok; F.el.querySelector("#sfo_gal").disabled=!ok;
    var m=F.el.querySelector("#sfo_msg"); if(!ok&&F.el.querySelector("#sfo_san").value.trim()){ m.className="msg err"; m.textContent="Şantiyeyi listeden seçiniz."; } else if(m.textContent==="Şantiyeyi listeden seçiniz."){ m.textContent=""; } }
  function secDoldur(){
    var dl=F.el.querySelector("#sfo_dl"); if(!dl) return;
    dl.innerHTML=F.sec.map(function(s){ return '<option value="'+esc(s.ad)+'"'+(s.musteri?' label="'+esc(s.musteri)+'"':'')+'>'+(s.musteri?esc(s.musteri):'')+'</option>'; }).join(""); /* SANTIYE-SEC-MUSTERI */
  }
  function msg(t,ok){ var m=F.el.querySelector("#sfo_msg"); m.className="msg "+(ok?"ok":"err"); m.textContent=t; }
  function bekCiz(){
    var k=F.el.querySelector("#sfo_bek");
    k.innerHTML=F.bekleyen.map(function(p,i){ return '<div class="kart'+(p.sorunlu?' sor':'')+'" data-i="'+i+'"><button type="button" class="x" title="Çıkar">×</button><img src="'+esc(p.url)+'">'
      +'<button type="button" class="sbt">'+(p.sorunlu?'⚠ Sorun · OE\'ye gider':'⚠ Sorun')+'</button>'
      +'<label>Açıklama<textarea data-a="aciklama">'+esc(p.aciklama)+'</textarea></label>'
      +(p.sorunlu?'<label>Sorun<textarea data-a="sorun">'+esc(p.sorun)+'</textarea></label>'
      +'<div style="display:flex;gap:6px"><label style="flex:1">Sorumlu<input data-a="sorumlu" value="'+esc(p.sorumlu)+'"></label>'
      +'<label style="flex:0 0 100px">Öncelik<select data-a="oncelik">'+["Normal","Yüksek","Acil"].map(function(x){ return '<option'+(p.oncelik===x?' selected':'')+'>'+x+'</option>'; }).join("")+'</select></label></div>'
      :'<div class="hd">Arşive kaydedilir (yalnız MY)</div>')+'</div>'; }).join("");
    k.querySelectorAll(".kart").forEach(function(c){ var i=+c.getAttribute("data-i");
      c.querySelector(".x").onclick=function(){ URL.revokeObjectURL(F.bekleyen[i].url); F.bekleyen.splice(i,1); bekCiz(); };
      c.querySelector("img").onclick=function(){ buyuk(F.bekleyen[i].url); };
      c.querySelector(".sbt").onclick=function(){ F.bekleyen[i].sorunlu=!F.bekleyen[i].sorunlu; bekCiz(); };
      c.querySelectorAll("[data-a]").forEach(function(x){ x.oninput=x.onchange=function(){ F.bekleyen[i][x.getAttribute("data-a")]=x.value; }; }); });
    F.el.querySelector("#sfo_kay").disabled=!F.bekleyen.length;
    F.el.querySelector("#sfo_kay").textContent=F.bekleyen.length?("Kaydet ("+F.bekleyen.length+" fotoğraf)"):"Kaydet";
  }
  async function kaydet(){
    var sb=F.o.sb, san=F.el.querySelector("#sfo_san").value.trim(), tar=F.el.querySelector("#sfo_tar").value||bugun();
    if(!san||!secBul()){ msg("Şantiyeyi listeden seçiniz.",false); return; } /* SANTIYE-SEC-ZORUNLU */
    if(!F.bekleyen.length){ msg("En az bir fotoğraf ekleyiniz.",false); return; }
    var eks=F.bekleyen.filter(function(p){ return p.sorunlu&&!String(p.aciklama).trim()&&!String(p.sorun).trim(); }).length;
    if(eks){ msg(eks+" sorunlu fotoğrafta Açıklama ya da Sorun yazılmamış.",false); return; }
    var bt=F.el.querySelector("#sfo_kay"); bt.disabled=true;
    var kisi=(typeof F.o.kisi==="function"?F.o.kisi():F.o.kisi)||null;
    var s=F.sec.filter(function(x){ return norm(x.ad)===norm(san); })[0]||{};
    var z=await sb.from("santiye_ziyaret").insert({santiye:s.ad||san,tarih:tar,kisi:kisi,santiye_kod:s.kod||null,proje_no:s.no||null}).select("id").single();
    if(z.error){ msg("Kaydedilemedi: "+z.error.message,false); bt.disabled=false; return; }
    var zid=z.data.id, hata=0, kalan=[];
    for(var i=0;i<F.bekleyen.length;i++){
      var p=F.bekleyen[i]; bt.textContent="Yükleniyor… "+(i+1)+"/"+F.bekleyen.length;
      try{
        var f=await kucult(p.file), yol=tar.slice(0,4)+"/"+tar.slice(5,7)+"/"+zid+"/"+Date.now()+"_"+i+"."+uzanti(f);
        var u=await sb.storage.from(BK).upload(yol,f,{contentType:f.type||"image/jpeg",upsert:false});
        if(u.error) throw u.error;
        var r=await sb.from("santiye_ziyaret_foto").insert({ziyaret_id:zid,yol:yol,aciklama:p.aciklama.trim()||null,sorun:p.sorunlu?(p.sorun.trim()||null):null,sorumlu:p.sorunlu?(p.sorumlu.trim()||null):null,oncelik:p.sorunlu?(p.oncelik||null):null,sorunlu:!!p.sorunlu});
        if(r.error) throw r.error;
        URL.revokeObjectURL(p.url);
      }catch(e){ hata++; kalan.push(p); console.warn("santiye-foto",e); }
    }
    F.bekleyen=kalan; bekCiz();
    if(hata) msg(hata+" fotoğraf yüklenemedi; tekrar Kaydet'e basınız.",false);
    else { msg("Ziyaret kaydedildi · "+(s.ad||san),true); F.el.querySelector("#sfo_san").value=""; sanKontrol(); }
    acikYukle(); if(F.arsAcik) arsivYukle();
  }
  async function tasi(r,deger){
    var u=await F.o.sb.from("santiye_ziyaret_foto").update({sorunlu:deger}).eq("id",r.id);
    if(u.error){ msg("Taşınamadı: "+u.error.message,false); return; }
    msg(r.santiye+" · "+(deger?"Sorunlar'a taşındı (OE'ye kopyalandı)":"Arşive taşındı"),true); acikYukle(); if(F.arsAcik||deger===false) arsivYukle();
  }
  async function arsivYukle(){
    var kutu=F.el.querySelector("#sfo_arsi"), sb=F.o.sb, rows; kutu.innerHTML='<div class="bos">Yükleniyor…</div>';
    try{ rows=await arsivKayitlar(sb); }catch(e){ kutu.innerHTML='<div class="bos">Okunamadı: '+esc(e.message||e)+'</div>'; return; }
    F.el.querySelector("#sfo_arsc").textContent="("+rows.length+" · yalnız MY'de; sağ tık → “Sorunlara taşı”)";
    await gridCiz(kutu,sb,rows,{bos:"Arşivde kayıt yok.",menu:[{ad:"Sorunlara taşı",fn:function(r){ tasi(r,true); }}]});
  }
  async function acikYukle(){
    var kutu=F.el.querySelector("#sfo_acik"), sb=F.o.sb, rows;
    try{ rows=await acikKayitlar(sb); }catch(e){ kutu.innerHTML='<div class="bos">Okunamadı: '+esc(e.message||e)+'</div>'; return; }
    var c=F.el.querySelector("#sfo_cnt"); if(c) c.textContent=rows.length?("("+rows.length+" açık)"):"";
    await gridCiz(kutu,sb,rows,{kapat:async function(r){
      var kisi=(typeof F.o.kisi==="function"?F.o.kisi():F.o.kisi)||null;
      var u=await sb.from("santiye_ziyaret_foto").update({durum:"Kapandı",kapatan:kisi,kapanis_at:new Date().toISOString()}).eq("id",r.id);
      if(u.error){ msg("Kapatılamadı: "+u.error.message,false); return; }
      msg(r.santiye+" · kayıt kapatıldı",true); acikYukle();
    },menu:[{ad:"Arşive taşı",fn:function(r){ tasi(r,false); }}]});
  }
  /* ---------- şantiye formu (salt-okur) ---------- */
  async function santiyeBlok(el,o){
    if(!el) return; stil();
    var r=await o.sb.rpc("santiye_foto_liste",{p_kod:o.kod});
    if(r.error||!(r.data||[]).length){ el.innerHTML=""; return; }
    var rows=r.data;
    el.innerHTML='<div class="sfo"><h3>📷 MY Şantiye Ziyareti · Açık sorunlar <span class="cnt">('+rows.length+')</span></h3><div class="ic"><div id="sfo_sk"></div></div></div>';
    el.querySelector("h3").onclick=function(){ el.firstChild.classList.toggle("kapali"); };
    await gridCiz(el.querySelector("#sfo_sk"),o.sb,rows,{});
  }
  /* ---------- MK Faaliyet › Tıkanmış Şantiyeler ---------- */
  async function mkRozet(sb,el){
    if(!el) return; stil(); var rows;
    try{ rows=await acikKayitlar(sb); }catch(e){ return; }
    if(!rows.length) return;
    el.querySelectorAll("td.ssan").forEach(function(td){
      var n=norm(td.textContent); if(n.length<3) return;
      var es=rows.filter(function(r){ var s=norm(r.santiye); return s&&(s.indexOf(n)>-1||n.indexOf(s)>-1); });
      if(!es.length||td.querySelector(".sfo-roz")) return;
      var b=document.createElement("span"); b.className="sfo-roz"; b.title="MY şantiye ziyareti — açık fotoğraflı kayıtlar"; b.textContent="📷 "+es.length;
      b.onclick=function(ev){ ev.stopPropagation(); galeri(sb,es,td.textContent.replace(/📷\s*\d+$/,"").trim()); };
      td.appendChild(b);
    });
  }
  function galeri(sb,rows,baslik,ek){
    stil(); var d=document.createElement("div"); d.className="sfo-gal";
    d.innerHTML='<div class="sfo"><h3>📷 '+esc(baslik)+' · '+esc(ek||"açık kayıtlar")+' <span class="cnt">('+rows.length+') · pencereyi kapatmak için başlığa tıklayın</span></h3><div class="ic"><div id="sfo_gk"></div></div></div>';
    d.onclick=function(e){ if(e.target===d) d.remove(); };
    d.querySelector("h3").onclick=function(){ d.remove(); };
    document.body.appendChild(d);
    gridCiz(d.querySelector("#sfo_gk"),sb,rows,{});
  }

  /* ---------- PRJ-FOTO (04.12.2026, Melih): şantiye formlarında «MY Şantiye Ziyareti · Açık sorunlar» bloğu kaldırıldı;
     yerine her proje satırına (tr[data-pno], MY satırı tr[data-tur=PRJ][data-no]) o projenin MY ziyaret fotoğrafı varsa «📷 N» düğmesi.
     Tıklayınca o projenin tüm fotoğrafları (sorunlu/arşiv, açık/kapandı) galeride. Eşleşme PRJ kökü (PRJ-YYYY-NNNNNN; partlar dahil).
     Veri rpc santiye_foto_proje(p_kod): bu formun (santiye_kod) proje no'lu ziyaretleri. ---------- */
  function prjKok(n){ var m=String(n||"").trim().match(/^PRJ-\d{4}-\d+/); return m?m[0]:""; }
  var PF=null;
  function prjTara(){
    if(!PF||!PF.G) return;
    document.querySelectorAll('tr[data-pno], tr[data-tur="PRJ"][data-no]').forEach(function(tr){
      var no=tr.getAttribute("data-pno")||tr.getAttribute("data-no"), k=prjKok(no), L=k?PF.G[k]:null, td=tr.querySelector("td"), b=tr.querySelector(".sfo-prj");
      if(!L||!L.length||!td){ if(b) b.remove(); return; }
      if(b){ if(b.getAttribute("data-n")===String(L.length)) return; b.remove(); }
      b=document.createElement("button"); b.type="button"; b.className="sfo-roz sfo-prj"; b.setAttribute("data-n",L.length);
      b.title="MY şantiye ziyareti fotoğrafları ("+L.length+")"; b.textContent="📷 "+L.length;
      b.style.cssText="border:0;font:inherit;font-size:11px;font-weight:700;margin-left:4px;cursor:pointer;white-space:nowrap";
      b.onclick=function(ev){ ev.preventDefault(); ev.stopPropagation(); var g=PF.G[k]||[];
        var ad=(tr.querySelector('td[colspan="3"]')||{}).textContent||g[0]&&g[0].santiye||k; galeri(PF.sb,g,k+" · "+String(ad).trim(),"MY şantiye ziyareti fotoğrafları"); };
      b.addEventListener("dblclick",function(ev){ ev.stopPropagation(); });
      td.appendChild(b);
    });
  }
  async function prjYukle(){
    var r=await PF.sb.rpc("santiye_foto_proje",{p_kod:PF.kod}); if(r.error) return;
    var G={}; (r.data||[]).forEach(function(x){ var k=prjKok(x.proje_no); if(!k) return; (G[k]=G[k]||[]).push(x); });
    PF.G=G; prjTara();
  }
  function prjFoto(sb,kod){
    stil(); PF={sb:sb,kod:kod,G:null}; prjYukle();
    var t=null; new MutationObserver(function(){ if(t) return; t=setTimeout(function(){ t=null; prjTara(); },300); }).observe(document.body,{childList:true,subtree:true});
    setInterval(prjYukle,5*60*1000);
  }
  /* ---------- SANTIYELERIM (04.12.2026, Melih): formun en altında «Şantiyelerim» — şantiye sorumlusunun ERP'de görülmüş
     tüm projeleri (gelmiş geçmiş), PGD (PRJ kökü) başına tek satır, proje adına göre sıralı; müşteri ARB_PROJE (Projeler formu) eşleşmesinden.
     Veri rpc santiye_projelerim(p_kod). Açılır bant, kapalı başlar. Satırlar tr[data-pno] → PRJ-FOTO 📷 düğmesi de gelir. ---------- */
  async function santiyelerim(el,sb,kod){
    if(!el) return;
    var r=await sb.rpc("santiye_projelerim",{p_kod:kod});
    if(r.error){ el.innerHTML='<details class="sevk sbant"><summary><h3>Şantiyelerim</h3></summary><div class="bos" style="padding:8px 12px">Okunamadı: '+esc(r.error.message)+'</div></details>'; return; }
    var L=r.data||[];
    for(var i=0;i<20&&!(window.ARB_PROJE&&ARB_PROJE.liste);i++) await new Promise(function(z){ setTimeout(z,250); }); /* proje_ortak.js form_linkler.js ile geç yüklenir */
    try{ if(window.ARB_PROJE&&ARB_PROJE.liste) await ARB_PROJE.liste(); }catch(e){}
    var partSil=function(a){ return String(a||"").replace(/\s*[-–]\s*(\d+\s*\.?\s*part|part\s*\d+)\s*$/i,"").trim(); };
    L.forEach(function(x){ var ad=(x.adlar||[])[0]||"", g=null;
      try{ if(window.ARB_PROJE&&ARB_PROJE.bul){ (x.adlar||[]).some(function(a){ g=ARB_PROJE.bul(a); return !!g; }); } }catch(e){}
      x.ad=(g&&g.ad)||partSil(ad)||x.kok; x.mus=(g&&g.mus)||""; });
    L.sort(function(a,b){ return a.ad.localeCompare(b.ad,"tr")||a.mus.localeCompare(b.mus,"tr"); });
    var acik=!!el.querySelector("details[open]");
    el.innerHTML='<details class="sevk sbant"'+(acik?' open':'')+'><summary><h3>Şantiyelerim <span style="font-weight:400;font-size:12px;color:#5a6b7d">('+L.length+' proje · ERP\'de bu şantiye sorumlusuna kayıtlı tüm projeler)</span></h3></summary>'
      +(L.length?'<table><thead><tr><th>Proje</th><th>Müşteri</th><th>Proje No</th><th class="c">Part</th><th>Son Durum</th><th class="c">ERP\'de İlk</th><th class="c">ERP\'de Son</th></tr></thead><tbody>'
        +L.map(function(x){ return '<tr data-pno="'+esc(x.kok)+'"><td title="'+esc((x.adlar||[]).join(" · "))+'">'+esc(x.ad)+'</td><td>'+esc(x.mus||"—")+'</td><td>'+esc(x.kok)+'</td><td class="c">'+esc(x.part)+'</td><td>'+esc(x.durum||"—")+'</td><td class="c">'+fd(x.ilk)+'</td><td class="c">'+fd(x.son)+'</td></tr>'; }).join("")+'</tbody></table>'
        :'<div class="bos" style="padding:8px 12px">Kayıtlı proje yok.</div>')+'</details>';
  }
  /* ---------- OE-SORUN-ONERI (19.11.2026, Melih): OE Faaliyet — Şantiye Ziyareti kayıtlarının kopyası.
     SÖ numarası boş → "Açılacak Sorun ve Öneriler" (kart + SÖ No kutusu); SÖ numarası işlenince → "İşlenen Sorun ve Öneriler"
     bandında (kapalı başlar) tek satır, tıklayınca kart açılır. Veri rpc oe_sorun_liste / oe_sorun_so_yaz. ---------- */
  function oeStil(){
    if(document.getElementById("oesor-css")) return;
    var s=document.createElement("style"); s.id="oesor-css";
    s.textContent=".oesor .kart .so{display:flex;gap:6px;align-items:center;margin-top:7px}.oesor .kart .so input{flex:1;font:inherit;font-size:13px;border:1px solid #cdd6df;border-radius:6px;padding:5px 7px;min-width:0}"
     +".oesor .kart .so button{border:0;border-radius:6px;padding:6px 10px;font:inherit;font-size:12.5px;font-weight:700;background:#2e7d54;color:#fff;cursor:pointer}"
     +".oesor .kart .dk{display:inline-block;font-size:11px;font-weight:700;padding:0 6px;border-radius:4px;background:#eceff3;color:#5a6b7d;margin-left:4px}"
     +".oesor .isl{margin-top:14px;border:1px solid #e3e9f0;border-radius:8px}.oesor .isl>h4{margin:0;padding:8px 10px;cursor:pointer;user-select:none;background:#f4f7fa;border-radius:8px}"
     +".oesor .isl>h4:before{content:'▾ ';color:#5a6b7d}.oesor .isl.kapali>h4:before{content:'▸ '}.oesor .isl.kapali>.il{display:none}"
     +".oesor .il .sat{border-top:1px solid #eef1f5}.oesor .il .sat>.ss{display:flex;gap:10px;padding:7px 10px;cursor:pointer;font-size:12.5px;align-items:baseline}.oesor .il .sat>.ss:hover{background:#f6f9fc}"
     +".oesor .il .sat>.ss:before{content:'▸';color:#5a6b7d}.oesor .il .sat.acik>.ss:before{content:'▾'}.oesor .il .sat>.dt{display:none;padding:0 10px 10px}.oesor .il .sat.acik>.dt{display:block}"
     +".oesor .il .ss b{color:#16324f;white-space:nowrap}.oesor .il .ss .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#3a4756}";
    document.head.appendChild(s);
  }
  async function oeBlok(el,o){
    if(!el) return; stil(); oeStil();
    var sb=o.sb, r=await sb.rpc("oe_sorun_liste");
    if(r.error){ el.innerHTML='<div class="sfo oesor"><h3>Açılacak Sorun ve Öneriler</h3><div class="ic"><div class="bos">Okunamadı: '+esc(r.error.message)+'</div></div></div>'; return; }
    var rows=r.data||[], ac=rows.filter(function(x){ return !x.so_no; }), is=rows.filter(function(x){ return !!x.so_no; });
    if(!rows.length){ el.innerHTML=""; return; }
    var U=await imzala(sb,rows.map(function(x){ return x.yol; }));
    var kart=function(x,soKutu){ var h=kartHtml(x,U[x.yol],true);
      if(x.durum&&x.durum!=="Açık") h=h.replace('</div><div','</div><div').replace(/(<div class="m">)/,'$1<span class="dk">MY: '+esc(x.durum)+'</span> ');
      if(soKutu) h=h.replace(/<\/div>$/,'<div class="so"><input data-so="'+x.id+'" placeholder="SÖ No" value=""><button type="button" data-sob="'+x.id+'">İşle</button></div><div class="msg" data-som="'+x.id+'"></div></div>');
      else h=h.replace(/<\/div>$/,'<div class="m">SÖ No: <b>'+esc(x.so_no)+'</b>'+(x.so_isleyen?' · '+esc(x.so_isleyen):'')+(x.so_at?' · '+fd(String(x.so_at).slice(0,10)):'')+' <a href="#" data-sosil="'+x.id+'" style="color:#b40000;margin-left:6px">SÖ No\'yu sil</a></div></div>');
      return h; };
    var islAcik=el._islAcik, acikSat=el._acikSat||{};
    el.innerHTML='<div class="sfo oesor'+(el._kapali?' kapali':'')+'"><h3>Açılacak Sorun ve Öneriler <span class="cnt">('+ac.length+') · MY şantiye ziyaretlerinden; SÖ numarası işlenince aşağıya iner</span></h3><div class="ic">'
      +(ac.length?'<div class="grid">'+ac.map(function(x){ return kart(x,true); }).join("")+'</div>':'<div class="bos">SÖ numarası bekleyen kayıt yok.</div>')
      +'<div class="isl'+(islAcik?'':' kapali')+'"><h4>İşlenen Sorun ve Öneriler <span class="bos">('+is.length+')</span></h4><div class="il">'
      +(is.length?is.map(function(x){ return '<div class="sat'+(acikSat[x.id]?' acik':'')+'" data-id="'+x.id+'"><div class="ss"><b>SÖ '+esc(x.so_no)+'</b><b>'+esc(x.santiye)+'</b><span>'+fd(x.tarih)+'</span><span class="t">'+esc(x.sorun||x.aciklama||"")+'</span></div><div class="dt"><div class="grid">'+kart(x,false)+'</div></div></div>'; }).join(""):'<div class="bos" style="padding:8px 10px">Henüz işlenen yok.</div>')
      +'</div></div></div></div>';
    var kutu=el.firstChild;
    kutu.querySelector("h3").onclick=function(){ el._kapali=!el._kapali; kutu.classList.toggle("kapali"); };
    kutu.querySelector(".isl>h4").onclick=function(){ el._islAcik=!el._islAcik; this.parentNode.classList.toggle("kapali"); };
    kutu.querySelectorAll(".sat>.ss").forEach(function(ss){ ss.onclick=function(){ var s=ss.parentNode, id=s.getAttribute("data-id"); s.classList.toggle("acik"); acikSat[id]=s.classList.contains("acik"); el._acikSat=acikSat; }; });
    kutu.querySelectorAll("img[data-u]").forEach(function(i){ i.onclick=function(){ buyuk(i.getAttribute("data-u")); }; });
    var isle=async function(id,deger){
      var m=kutu.querySelector('[data-som="'+id+'"]');
      var x=await sb.rpc("oe_sorun_so_yaz",{p_id:+id,p_so:deger});
      if(x.error){ if(m){ m.className="msg err"; m.textContent="Kaydedilemedi: "+x.error.message; } else alert("Kaydedilemedi: "+x.error.message); return; }
      oeBlok(el,o); };
    kutu.querySelectorAll("button[data-sob]").forEach(function(b){ var id=b.getAttribute("data-sob"), inp=kutu.querySelector('input[data-so="'+id+'"]');
      var git=function(){ var v=inp.value.trim(); if(!v){ var m=kutu.querySelector('[data-som="'+id+'"]'); m.className="msg err"; m.textContent="SÖ numarasını yazınız."; return; } b.disabled=true; isle(id,v); };
      b.onclick=git; inp.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); git(); } }); });
    kutu.querySelectorAll("a[data-sosil]").forEach(function(a){ a.onclick=function(e){ e.preventDefault(); e.stopPropagation(); if(confirm("SÖ numarası silinsin ve kayıt Açılacak Sorun ve Öneriler'e geri dönsün mü?")) isle(a.getAttribute("data-sosil"),""); }; });
  }
  window.SFOTO={santiyelerim:santiyelerim,prjFoto:prjFoto,form:form,santiyeBlok:santiyeBlok,mkRozet:mkRozet,galeri:galeri,stil:stil,oeBlok:oeBlok};
  /* Şantiye formlarında otomatik çizim (#santiye-foto) */
  var t0=Date.now();
  async function oto(){
    var es=document.getElementById("prj-foto"), oe=document.getElementById("oe-sorun"); /* OE-SORUN-ONERI · PRJ-FOTO: #santiye-foto bloğu yerine #prj-foto */ if(!es&&!oe) return;
    var cli=(typeof ARB_ACTIVE!=="undefined")?ARB_ACTIVE:null;
    if(!cli||document.getElementById("arb-gate")){ if(Date.now()-t0<60000) setTimeout(oto,700); return; }
    var s=null; try{ s=await cli.auth.getSession(); }catch(e){}
    if(!(s&&s.data&&s.data.session)){ if(Date.now()-t0<60000) setTimeout(oto,700); return; }
    if(oe){ oeBlok(oe,{sb:cli}); setInterval(function(){ if(!oe.contains(document.activeElement)) oeBlok(oe,{sb:cli}); },5*60*1000); }
    if(!es) return;
    var kod=es.getAttribute("data-kod")||((typeof ARB_STORE!=="undefined")?String(ARB_STORE).replace(/^arbform_santiye_/,""):"");
    if(kod){ santiyelerim(document.getElementById("santiyelerim"),cli,kod); /* SANTIYELERIM */ prjFoto(cli,kod); /* PRJ-FOTO */ }
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(oto,500); }); else setTimeout(oto,500);
})();
