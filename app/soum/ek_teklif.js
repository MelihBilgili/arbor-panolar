/* EK-TEKLIF (24.12.2026, Melih): ek teklif talepleri — lacivert bantta «Ek teklif talebi» düğmesi ve YD1 / YD2 bekleyen teklif + bekleyen ek teklif sayıları (kırmızı kalın).
   Tablo ek_teklif_talep; yazma yalnız RPC: ek_teklif_ekle (yeni talepte OBL'ye mail), ek_teklif_durum (Tamamlandı / İptal / Geri aç); sayılar teklif_bekleyen_sayi.
   «Bekleyen teklif» = satis_yd_akis.durum 'Teklif Bekleniyor'. arbmain EKT.baslat({sb,kisi,acik}) ile başlatır; ?ekteklif=1 pencereyi açar. */
(function(){
  var O=null, YD=null, ov=null;
  var es=function(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var nr=function(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9]+/g," ").trim(); };
  var tr=function(d){ return d?new Date(d).toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"}):""; };
  var no=function(id){ return id==null?"":((window.ARB_YDNO&&ARB_YDNO.ad(id))||"#"+id); };
  function kim(){ var k=O.kisi(); return k&&k.kod?{kod:k.kod,ad:k.ad||k.kod}:(O.int()?{kod:"MB",ad:"Melih Bilgili"}:{kod:"",ad:""}); }
  async function say(){ var el=document.getElementById("ektSay"); if(!el||!O) return;
    try{ var r=await O.sb.rpc("teklif_bekleyen_sayi"); if(r.error) throw r.error; var d=r.data;
      el.innerHTML='<span title="YD Satış formlarında durumu «Teklif Bekleniyor» olan projeler">Bekleyen teklif: <b>YD1: '+d.yd1+'</b> · <b>YD2: '+d.yd2+'</b></span><span title="Tamamlanmamış ek teklif talepleri">Bekleyen ek teklif: <b>YD1: '+d.ek1+'</b> · <b>YD2: '+d.ek2+'</b></span>';
    }catch(e){ console.warn("EK-TEKLIF sayı",e); el.textContent=""; } }
  function css(){ if(document.getElementById("ektCss")) return; var s=document.createElement("style"); s.id="ektCss";
    s.textContent="#ektSay{display:inline-flex;flex-wrap:wrap;gap:2px 16px;margin-left:6px;font-size:13px;color:#fff}#ektSay b{color:#ff5c5c;font-weight:800;font-size:14.5px}"
      +"#ektPop{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:10003;display:flex;align-items:flex-start;justify-content:center;padding:4vh 10px;color:#1c2430}#ektPop .k{background:#fff;border-radius:10px;width:min(1080px,98vw);max-height:92vh;overflow:auto;padding:16px 18px;box-sizing:border-box;font-size:13px}"
      +"#ektPop .bas{display:flex;align-items:center;margin-bottom:10px;font-size:16px;font-weight:700;color:#16324f}#ektPop .bas button{margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer}"
      +"#ektPop .f{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.3fr) 90px 150px;gap:10px 12px;align-items:start}#ektPop .tum{grid-column:1/-1}#ektPop .f label{display:block;margin:0 0 4px;font-size:12.5px;color:#4a5a6b}#ektPop input,#ektPop select,#ektPop textarea{width:100%;box-sizing:border-box;font:inherit;padding:6px 8px;border:1px solid #cdd6df;border-radius:6px;background:#fff}#ektPop input:disabled,#ektPop select:disabled{background:#f2f5f8}#ektPop textarea{min-height:84px;resize:vertical}"
      +"#ektPop .pr{position:relative}#ektPop .ln{position:absolute;left:0;top:100%;z-index:2;width:max(100%,min(520px,86vw));max-height:260px;overflow:auto;background:#fff;border:1px solid #c9d3dd;border-radius:7px;box-shadow:0 8px 24px rgba(0,0,0,.18)}#ektPop .ln button{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 10px;font:inherit;cursor:pointer}#ektPop .ln button:hover,#ektPop .ln button:focus{background:#eef4fa}#ektPop .ln i{color:#5d6b7a;font-style:normal}"
      +"#ektPop .alt{display:flex;align-items:center;gap:12px;margin:12px 0 16px;flex-wrap:wrap}#ektPop .ana{background:#2e7d54;color:#fff;border:0;border-radius:7px;padding:8px 18px;font:inherit;font-weight:600;cursor:pointer}#ektPop button:disabled{opacity:.5;cursor:default}#ektPop .il{font-weight:600}#ektPop .il.h{color:#b40000}#ektPop .il.t{color:#1f6b45}"
      +"#ektPop .lb{display:flex;gap:14px;align-items:center;border-top:1px solid #dfe6ee;padding-top:12px;margin-bottom:6px;color:#16324f;font-weight:700;flex-wrap:wrap}#ektPop .lb label{font-weight:400;color:#4a5a6b;margin:0}#ektPop .lb input{width:auto;margin-right:4px}#ektPop .tw{overflow-x:auto}#ektPop table{width:100%;border-collapse:collapse;font-size:12.5px}#ektPop th{text-align:left;background:#f2f5f8;padding:6px 8px;white-space:nowrap}#ektPop td{padding:6px 8px;border-top:1px solid #e3e8ee;vertical-align:top}#ektPop td.m{white-space:pre-wrap;min-width:220px}#ektPop td.n{white-space:nowrap}#ektPop .ekg td{background:#e8f0f8;font-weight:700;color:#16324f}#ektPop td .b{border:1px solid #c9d3dd;background:#fff;border-radius:6px;padding:4px 9px;margin:0 4px 4px 0;font:inherit;cursor:pointer;white-space:nowrap}#ektPop tr.kp td{color:#7d8b99}#ektPop .gec{color:#c62828;font-weight:700}"
      +"@media(max-width:760px){#ektPop .f{grid-template-columns:1fr 1fr}#ektPop .pr,#ektPop .mu{grid-column:1/-1}}";
    document.head.appendChild(s); }
  async function projeler(){ if(YD) return YD; var r=await O.sb.rpc("soum_yd_tum"); if(r.error) throw r.error; var M=new Map();
    (r.data||[]).forEach(function(p){ var k=p.blok+"|"+nr(p.proje)+"|"+nr(p.musteri), e=M.get(k); if(!e||+p.id>+e.id) M.set(k,p); }); /* aynı projenin revizyonlarından sonuncusu */
    return YD=Array.from(M.values()).sort(function(a,b){ return String(a.proje).localeCompare(String(b.proje),"tr"); }); }
  async function ac(){ if(ov) return; css(); var sec=null, L=[];
    ov=document.createElement("div"); ov.id="ektPop";
    ov.innerHTML='<div class="k" role="dialog" aria-label="Ek teklif talepleri"><div class="bas">Ek teklif talepleri<button type="button" data-x title="Kapat">✕</button></div>'
      +'<div class="f"><div class="pr"><label>Proje *</label><input data-p autocomplete="off" placeholder="Yazıp listeden seçiniz; listede yoksa adını yazınız"><div class="ln" hidden></div></div><div class="mu"><label>Müşteri</label><input data-m></div><div><label>Blok *</label><select data-b><option value=""></option><option>YD1</option><option>YD2</option></select></div><div><label>İstenen tarih</label><input type="date" data-t></div>'
      +'<div class="tum"><label>Talep *</label><textarea data-a placeholder="Ne fiyatlandırılacak? Poz, adet, ölçü, müşteri mailinin tarihi…"></textarea></div></div>'
      +'<div class="alt"><button type="button" class="ana" data-g>Talebi kaydet</button><span style="color:#5d6b7a">Kaydedilince Orhan Bulut\'a mail gider.</span><span class="il" role="status"></span></div>'
      +'<div class="lb"><span data-bs>Bekleyen talepler</span><label><input type="checkbox" data-h>Kapananları da göster</label></div><div class="tw" data-l>Yükleniyor…</div></div>';
    document.body.appendChild(ov);
    var q=function(s){ return ov.querySelector(s); }, P=q("[data-p]"), M=q("[data-m]"), B=q("[data-b]"), T=q("[data-t]"), A=q("[data-a]"), G=q("[data-g]"), ln=q(".ln"), il=q(".il"), benim=ov;
    var ileti=function(t,c){ il.textContent=t; il.className="il "+(c||""); };
    var tus=function(e){ if(e.key==="Escape"){ if(!ln.hidden) ln.hidden=true; else kapat(); } };
    var kapat=function(){ if(A.value.trim()&&!G.disabled&&!kapat.emin){ kapat.emin=true; ileti("Kaydedilmemiş talep var; kapatmak için yeniden ✕'e basınız.","h"); return; } document.removeEventListener("keydown",tus); benim.remove(); ov=null; };
    document.addEventListener("keydown",tus); q("[data-x]").onclick=kapat; A.addEventListener("input",function(){ kapat.emin=false; });
    var ata=function(y){ sec=y; P.value=y.proje||""; M.value=y.musteri||""; B.value=y.blok||""; M.disabled=!!y.musteri; B.disabled=true; ln.hidden=true; };
    var birak=function(){ if(sec){ sec=null; M.value=""; B.value=""; } M.disabled=false; B.disabled=false; };
    var oner=async function(){ var w=nr(P.value).split(" ").filter(Boolean), Y; try{ Y=await projeler(); }catch(e){ ileti("Proje listesi yüklenemedi: "+(e.message||e),"h"); return; }
      var R=Y.filter(function(p){ var m=nr([p.proje,p.musteri,p.blok,no(p.id)].join(" ")); return w.every(function(k){ return m.includes(k); }); }).slice(0,40);
      ln.innerHTML=R.map(function(p){ return '<button type="button" data-i="'+p.id+'"><b>'+es(p.proje)+'</b> <i>'+es([p.musteri,p.blok+" "+no(p.id),p.durum].filter(Boolean).join(" · "))+'</i></button>'; }).join(""); ln.hidden=!R.length||document.activeElement!==P; };
    P.addEventListener("input",function(){ birak(); oner(); }); P.addEventListener("focus",function(){ if(!sec) oner(); });
    ln.addEventListener("mousedown",function(e){ e.preventDefault(); }); ln.addEventListener("click",function(e){ var b=e.target.closest("[data-i]"); if(b){ ata(YD.find(function(p){ return String(p.id)===b.dataset.i; })); A.focus(); } }); P.addEventListener("blur",function(){ setTimeout(function(){ if(document.activeElement!==P) ln.hidden=true; },150); });
    var y0=O.acik(); if(y0) projeler().then(function(){ if(!P.value) return O.sb.rpc("soum_yd_tum"); }).then(function(r){ var p=r&&r.data&&r.data.find(function(p){ return String(p.id)===String(y0); }); if(p&&!P.value) ata(p); }).catch(function(){});
    var ciz=function(){ var hep=q("[data-h]").checked, bug=new Date().toLocaleDateString("sv-SE"), h="", n=L.filter(function(x){ return x.durum==="bekliyor"; }).length; q("[data-bs]").textContent="Bekleyen talepler ("+n+")";
      ["YD1","YD2"].forEach(function(b){ var S=L.filter(function(x){ return x.blok===b&&(hep||x.durum==="bekliyor"); }); if(!S.length) return;
        S.sort(function(a,c){ return (a.durum!=="bekliyor")-(c.durum!=="bekliyor")||a.id-c.id; });
        h+='<tr class="ekg"><td colspan="7">'+b+' — '+S.filter(function(x){ return x.durum==="bekliyor"; }).length+' bekleyen</td></tr>'+S.map(function(x){ var bk=x.durum==="bekliyor", gun=Math.max(0,Math.floor((Date.now()-new Date(x.created_at))/864e5));
          return '<tr'+(bk?'':' class="kp"')+' data-id="'+x.id+'"><td class="n">#'+x.id+'</td><td><b>'+es(x.proje)+'</b>'+(x.musteri?'<br>'+es(x.musteri):'')+(x.yd_satir_id?'<br>'+es(no(x.yd_satir_id)):'')+'</td><td class="m">'+es(x.talep)+'</td><td class="n">'+tr(x.created_at)+(bk?'<br>'+(gun?gun+' gündür':'bugün'):'')+'</td><td class="n'+(bk&&x.istenen_tarih&&x.istenen_tarih<bug?' gec':'')+'">'+(x.istenen_tarih?tr(x.istenen_tarih+"T12:00:00"):'–')+'</td><td>'+es(x.isteyen_ad)+'</td><td>'
            +(bk?'<button type="button" class="b" data-d="tamamlandi">Tamamlandı</button><button type="button" class="b" data-d="iptal">İptal</button>':'<b>'+(x.durum==="iptal"?"İptal":"Tamamlandı")+'</b> '+tr(x.kapandi_at)+(x.kapatan?' · '+es(x.kapatan):'')+(x.sonuc?'<br>'+es(x.sonuc):'')+'<br><button type="button" class="b" data-d="bekliyor">Geri aç</button>')+'</td></tr>'; }).join(""); });
      q("[data-l]").innerHTML=h?'<table><thead><tr><th>No</th><th>Proje</th><th>Talep</th><th>Giriş</th><th>İstenen</th><th>Talep eden</th><th>Durum</th></tr></thead><tbody>'+h+'</tbody></table>':(hep?"Kayıtlı ek teklif talebi yok.":"Bekleyen ek teklif talebi yok."); };
    var yukle=async function(){ var r=await O.sb.from("ek_teklif_talep").select("*").order("id",{ascending:false}).limit(500); if(ov!==benim) return; if(r.error){ q("[data-l]").textContent="Talepler yüklenemedi: "+r.error.message; return; } L=r.data||[]; ciz(); };
    q("[data-h]").onchange=ciz;
    q("[data-l]").addEventListener("click",async function(e){ var b=e.target.closest("[data-d]"); if(!b) return; var R=b.closest("tr"), id=+R.dataset.id, d=b.dataset.d, td=b.parentNode;
      if(d!=="bekliyor"&&!b.dataset.son){ td.innerHTML='<input data-s placeholder="'+(d==="iptal"?"İptal nedeni":"Devis no / açıklama")+'" style="min-width:150px;margin-bottom:5px"><br><button type="button" class="b" data-d="'+d+'" data-son="1">'+(d==="iptal"?"İptal et":"Tamamla")+'</button><button type="button" class="b" data-v>Vazgeç</button>'; td.querySelector("input").focus(); td.querySelector("[data-v]").onclick=ciz; return; }
      var s=td.querySelector("[data-s]"), sv=s?s.value.trim():null; if(d==="iptal"&&!sv){ s.style.borderColor="#b40000"; s.focus(); return; }
      td.querySelectorAll("button,input").forEach(function(x){ x.disabled=true; });
      var r=await O.sb.rpc("ek_teklif_durum",{p_id:id,p_durum:d,p_sonuc:sv,p_kim:kim().ad}); if(r.error) ileti("Kaydedilemedi: "+r.error.message,"h"); else ileti("","");
      await yukle(); say(); });
    G.onclick=async function(){ var p=P.value.trim(), a=A.value.trim(), eksik=!p?[P,"Proje seçiniz."]:!B.value?[B,"YD1 ya da YD2 seçiniz."]:!a?[A,"Talebi yazınız."]:null; if(eksik){ ileti(eksik[1],"h"); eksik[0].focus(); return; }
      G.disabled=true; ileti("Kaydediliyor…"); var k=kim();
      try{ var r=await O.sb.rpc("ek_teklif_ekle",{p_blok:B.value,p_yd:sec?+sec.id:null,p_proje:p,p_musteri:M.value.trim(),p_talep:a,p_istenen:T.value||null,p_kod:k.kod,p_ad:k.ad}); if(r.error) throw r.error;
        ileti("Talep #"+r.data.id+" kaydedildi"+(r.data.mail?"; Orhan Bulut'a mail gönderiliyor.":", ancak mail gönderilemedi (OBL adresi Personel panosunda yok)."),r.data.mail?"t":"h"); A.value=""; T.value=""; await yukle(); say();
      }catch(e){ ileti("Kaydedilemedi: "+(e.message||e),"h"); } G.disabled=false; };
    yukle(); if(!y0) P.focus(); else A.focus(); }
  window.EKT={ ac:ac, say:say, baslat:function(o){ O=o; css(); var b=document.getElementById("ektBtn"); if(b) b.onclick=ac; say(); setInterval(say,60000); window.addEventListener("focus",say); if(new URLSearchParams(location.search).get("ekteklif")) ac(); } };
})();
