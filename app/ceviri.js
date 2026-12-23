/* CEVIRI (17.12.2026, Melih): proje yazışmalarını ve dosyalarını istendiğinde Türkçeye çevirme — tüm formlarda ortak (form_linkler.js yükler).
   ARB_CEVIRI.kap(el, dugme)     mail gövdesi: metin yerinde Türkçeye döner, aynı düğme orijinali geri getirir (biçim ve görseller korunur)
   ARB_CEVIRI.html(h)            HTML metni → Türkçe HTML (sandbox iframe için)
   ARB_CEVIRI.dosya(o)           {tur:'mail',id,i,ad} · {tur:'proje',id,ad} · {file} → çeviri penceresi
   ARB_CEVIRI.proje(yd, baslik)  projenin çevrilebilir dosyaları (mail ekleri + OneDrive proje dosyaları) ve bilgisayardan dosya
   PDF / taranmış sayfa / görsel: sayfa sayfa, aslı yanında (Word olarak iner) · docx, xlsx, pptx: biçimi korunmuş Türkçe kopya · xls → xlsx.
   Çeviri edge `ceviri` (Claude); sonuç ceviri_onbellek'te durur, aynı metin ikinci kez çevrilmez. Asıl dosya ve mail değişmez. */
(function(){
  if(window.ARB_CEVIRI) return;
  var SB="https://zehysygpqxqmrzangvuc.supabase.co", KEY="sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc", FN=SB+"/functions/v1/ceviri";
  var HARF=/\p{L}{2,}/u, SAYFA_MAX=20;
  function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function boy(n){ n=+n||0; return n>1048576?(n/1048576).toFixed(1)+" MB":n>1024?Math.round(n/1024)+" KB":(n?n+" B":""); }
  function token(){ var best=null;
    try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(!/auth-token|arbform|^sb-/.test(k)) continue;
      var v; try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){ continue; } if(v&&v.currentSession) v=v.currentSession;
      if(v&&v.access_token&&(!v.expires_at||v.expires_at*1000>Date.now()+30000)&&(!best||(v.expires_at||0)>(best.expires_at||0))) best=v; } }catch(e){}
    return best&&best.access_token; }
  function istek(b){ return fetch(FN,{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+token()},body:JSON.stringify(b)}); }
  async function fn(b){ var r=await istek(b), o=await r.json().catch(function(){ return {}; }); if(!r.ok) throw new Error(o.error||("HTTP "+r.status)); return o; }
  async function havuz(L,n,f){ var i=0; await Promise.all(Array.from({length:Math.min(n,L.length)},async function(){ while(i<L.length){ var k=i++; await f(L[k],k); } })); }
  var uz=function(ad){ var m=/\.([a-z0-9]+)$/i.exec(String(ad||"")); return m?m[1].toLowerCase():""; };
  function uygun(ad){ return /^(pdf|docx|docm|xlsx|xlsm|xls|pptx|png|jpe?g|webp|gif|txt|csv)$/.test(uz(ad)); }

  /* ---- metin grupları: [[parça,…],…] → aynı biçimde Türkçe (çevrilemeyen grup null) ---- */
  async function gruplar(G,ilerle,dur){
    var out=G.map(function(){ return null; }), M=new Map();
    G.forEach(function(g,i){ if(!HARF.test(g.join(" "))){ out[i]=g; return; } var k=JSON.stringify(g); if(!M.has(k)) M.set(k,[]); M.get(k).push(i); });
    var T=Array.from(M.entries()).map(function(e){ return {g:JSON.parse(e[0]),i:e[1],n:e[0].length}; }), P=[], son=null, bit=0, hata=null;
    T.forEach(function(t){ if(!son||son.n+t.n>3500||son.L.length>=60){ son={n:0,L:[]}; P.push(son); } son.L.push(t); son.n+=t.n; });
    async function cev(L){ if(dur&&dur()) return;
      try{ var r=(await fn({islem:"cevir",gruplar:L.map(function(t){ return t.g; })})).gruplar||[]; L.forEach(function(t,k){ if(r[k]) t.i.forEach(function(i){ out[i]=r[k]; }); }); }
      catch(e){ if(e.message==="UZUN"&&L.length>1){ var y=L.length>>1; await cev(L.slice(0,y)); await cev(L.slice(y)); } else hata=e; } }
    if(ilerle) ilerle(0,P.length);
    await havuz(P,4,async function(p){ await cev(p.L); bit++; if(ilerle) ilerle(bit,P.length); });
    if(hata&&!T.some(function(t){ return out[t.i[0]]; })&&T.length) throw hata;
    out.eksik=out.filter(function(x){ return !x; }).length; return out; }

  /* ---- DOM: metin düğümleri blok blok toplanır; boşluklar ve biçim yerinde kalır ---- */
  var BLOK=/^(P|DIV|TD|TH|LI|H[1-6]|BLOCKQUOTE|PRE|TABLE|TR|UL|OL|BODY|SECTION|ARTICLE|DETAILS|SUMMARY|DT|DD|CENTER)$/;
  function topla(kok){ var L=[], son=null, sonB=null, d=kok.ownerDocument||kok, w=d.createTreeWalker(kok,5,{acceptNode:function(n){
      if(n.nodeType===1) return /^(STYLE|SCRIPT|TITLE|HEAD)$/.test(n.tagName)||(n.tagName==="DETAILS"&&!n.open)||n.hasAttribute("data-cvy")?2:(n.tagName==="BR"?1:3); return 1; }}), n;
    while((n=w.nextNode())){ if(n.nodeType===1){ sonB=null; continue; } if(!n.nodeValue.trim()) continue;
      var b=n.parentNode; while(b&&b!==kok&&!BLOK.test(b.tagName)) b=b.parentNode;
      if(!son||b!==sonB){ son=[]; L.push(son); sonB=b; } son.push(n); }
    return L; }
  async function domCevir(kok,dur){ var D=topla(kok), G=D.map(function(g){ return g.map(function(n){ return n.nodeValue.replace(/\s+/g," ").trim(); }); });
    var R=await gruplar(G,null,dur), K=[];
    D.forEach(function(g,i){ if(!R[i]) return; g.forEach(function(n,k){ var o=n.nodeValue, t=R[i][k]; K.push([n,o,t?/^\s*/.exec(o)[0]+t+/\s*$/.exec(o)[0]:""]); }); });
    K.forEach(function(x){ x[0].nodeValue=x[2]; }); K.eksik=R.eksik; return K; }
  async function kap(el,btn){ if(!el||el.__cvIs) return; var ad=function(t){ if(btn) btn.textContent=t; };
    if(el.__cv){ var tr=el.__cvTr=!el.__cvTr; el.__cv.forEach(function(x){ x[0].nodeValue=x[tr?2:1]; }); ad(tr?"↩ Orijinal":"🌐 Türkçe"); return; }
    el.__cvIs=true; if(btn) btn.disabled=true; ad("Çevriliyor…");
    try{ el.__cv=await domCevir(el); el.__cvTr=true; ad("↩ Orijinal");
      el.querySelectorAll("details").forEach(function(d){ d.addEventListener("toggle",async function(){ if(!d.open||!el.__cvTr||d.__cvd) return; d.__cvd=true; try{ var K=await domCevir(d); el.__cv=el.__cv.concat(K); if(!el.__cvTr) K.forEach(function(x){ x[0].nodeValue=x[1]; }); }catch(e){ d.__cvd=false; } }); }); /* katlanmış alıntı açılınca çevrilir */ if(btn) btn.title=el.__cv.eksik?el.__cv.eksik+" bölüm çevrilemedi; orijinal hâliyle duruyor":""; }
    catch(e){ ad("🌐 Yeniden dene"); if(btn) btn.title="Çevrilemedi: "+(e.message||e); }
    el.__cvIs=false; if(btn) btn.disabled=false; }
  async function html(h){ var d=new DOMParser().parseFromString(String(h||""),"text/html"); d.querySelectorAll("details").forEach(function(x){ x.open=true; }); await domCevir(d.body); return d.documentElement.outerHTML; }

  /* MUSTERI-DIL-OTO (23.12.2026, Melih): müşteriye gidecek metindeki Türkçe kısımlar hedef dile (fr/en/de) çevrilir; diğer paragraflara dokunulmaz. ek: ayrıca çevrilecek düz metinler (konu). → {n, ek} */
  async function musteri(kok,dil,ek){ ek=ek||[]; var D=topla(kok), G=D.map(function(g){ return g.map(function(n){ return n.nodeValue.replace(/\s+/g," ").trim(); }); }).concat(ek.map(function(x){ return [String(x||"")]; }));
    var R=(await fn({islem:"musteri",dil:dil,gruplar:G})).gruplar; if(!Array.isArray(R)||R.length!==G.length) throw new Error("Çeviri yanıtı eksik"); var n=0;
    D.forEach(function(g,i){ if(!R[i]) return; n++; g.forEach(function(d,k){ var o=d.nodeValue, t=R[i][k]; d.nodeValue=t?/^\s*/.exec(o)[0]+t+/\s*$/.exec(o)[0]:""; }); });
    return {n:n+ek.filter(function(x,k){ return R[D.length+k]; }).length,ek:ek.map(function(x,k){ var r=R[D.length+k]; return r?r[0]:x; })}; }

  /* ---- pencere ---- */
  var st=document.createElement("style");
  st.textContent=".cv-bg{position:fixed;inset:0;background:rgba(10,20,35,.45);z-index:30010;display:flex;justify-content:center;align-items:flex-start;padding:3vh 2vw;font:13px 'Segoe UI',system-ui,sans-serif;color:#1c2430}"
   +".cv-w{background:#fff;border-radius:12px;box-shadow:0 12px 44px rgba(0,0,0,.3);width:min(1000px,96vw);max-height:94vh;display:flex;flex-direction:column}.cv-w.genis{width:96vw}"
   +".cv-bas{background:#16324f;color:#fff;padding:10px 16px;border-radius:12px 12px 0 0;display:flex;gap:10px;align-items:center;flex:none}.cv-bas b{font-size:14.5px;overflow-wrap:anywhere}.cv-bas button{margin-left:auto;font:inherit;font-size:16px;background:#2a4a6b;color:#fff;border:0;border-radius:6px;padding:2px 10px;cursor:pointer}"
   +".cv-ust{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 16px;border-bottom:1px solid #e3e8ee;flex:none}.cv-ic{overflow:auto;padding:10px 16px 16px;user-select:text}"
   +".cv-b{font:inherit;font-weight:600;background:#2e7d54;color:#fff;border:0;border-radius:8px;padding:5px 14px;cursor:pointer}.cv-b.k{background:#fff;color:#16324f;border:1px solid #9fb4c9;font-weight:400;padding:2px 10px;border-radius:10px}.cv-b:disabled{background:#9aa6b2;color:#fff;cursor:default}"
   +".cv-w input{font:inherit;padding:4px 8px;border:1px solid #cfd8e2;border-radius:7px;box-sizing:border-box}.cv-w table{border-collapse:collapse;width:100%;font-size:13px}.cv-w td,.cv-w th{border:1px solid #e3e8ee;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}.cv-w th{background:#f3f6f9}"
   +".cv-sf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;margin-bottom:14px;padding-bottom:14px;border-bottom:2px solid #e3e8ee}.cv-sf canvas,.cv-sf img{width:100%;height:auto;border:1px solid #e3e8ee}.cv-sf h4{margin:0 0 6px;color:#16324f;font-size:12px}.cv-tr h5{margin:8px 0 3px;font-size:13.5px;color:#16324f}.cv-tr p{margin:3px 0;line-height:1.45}"
   +".cv-kl{background:#eef3f8;font-weight:600;color:#33506e}.cv-drop{border:2px dashed #9db3c8;border-radius:8px;padding:10px;text-align:center;color:#4a6481;cursor:pointer;margin-bottom:10px}.cv-hata{color:#b00020}@media(max-width:800px){.cv-sf{grid-template-columns:1fr}}";
  (document.head||document.documentElement).appendChild(st);
  function pencere(baslik,genis){ var bg=document.createElement("div"); bg.className="cv-bg";
    bg.innerHTML='<div class="cv-w'+(genis?" genis":"")+'"><div class="cv-bas"><b>🌐 '+esc(baslik)+'</b><button title="Kapat (Esc)">✕</button></div><div class="cv-ust"></div><div class="cv-ic"></div></div>';
    var p={bg:bg,ust:bg.querySelector(".cv-ust"),ic:bg.querySelector(".cv-ic"),kapali:false};
    var tus=function(e){ if(e.key!=="Escape") return; var H=document.querySelectorAll(".cv-bg"); if(H[H.length-1]!==bg) return; e.stopImmediatePropagation(); p.kapat(); };
    p.kapat=function(){ p.kapali=true; bg.remove(); document.removeEventListener("keydown",tus,true); };
    document.addEventListener("keydown",tus,true);
    bg.addEventListener("mousedown",function(e){ e.stopPropagation(); if(e.target===bg) p.kapat(); }); bg.querySelector(".cv-bas button").onclick=p.kapat;
    p.durum=function(t,hata){ var s=p.ust.querySelector("[data-d]"); if(!s){ s=document.createElement("span"); s.setAttribute("data-d",""); p.ust.appendChild(s); } s.className=hata?"cv-hata":""; s.textContent=t; };
    document.body.appendChild(bg); return p; }
  function indir(blob,ad){ var a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },60000); }
  function dugme(p,t,f){ var b=document.createElement("button"); b.className="cv-b"; b.textContent=t; b.onclick=f; p.ust.insertBefore(b,p.ust.firstChild); return b; }
  var trAd=function(ad,u){ return String(ad).replace(/\.[a-z0-9]+$/i,"")+" - TR."+u; };
  var YUK={}; function betik(u,g){ if(window[g]) return Promise.resolve(window[g]); return YUK[u]||(YUK[u]=new Promise(function(ok,no){ var s=document.createElement("script"); s.src=u; s.onload=function(){ ok(window[g]); }; s.onerror=function(){ delete YUK[u]; no(new Error("Okuma bileşeni yüklenemedi")); }; document.head.appendChild(s); })); }
  var CDN="https://cdnjs.cloudflare.com/ajax/libs/";
  async function pdfjs(){ var l=await betik(CDN+"pdf.js/3.11.174/pdf.min.js","pdfjsLib"); if(!l.GlobalWorkerOptions.workerSrc) l.GlobalWorkerOptions.workerSrc=CDN+"pdf.js/3.11.174/pdf.worker.min.js"; return l; }

  async function getir(o,p){ if(o.file) return o.file;
    for(var t0=Date.now();;){ if(p.kapali) throw new Error("kapandı");
      var r=await istek({islem:"dosya",tur:o.tur,id:o.id,i:o.i});
      if(r.status===202){ if(Date.now()-t0>150000) throw new Error("OneDrive yanıt vermedi; biraz sonra yeniden deneyiniz."); p.durum("Dosya OneDrive'dan alınıyor…"); await new Promise(function(z){ setTimeout(z,3000); }); continue; }
      if(!r.ok){ var e=await r.json().catch(function(){ return {}; }); throw new Error(e.error||("HTTP "+r.status)); }
      p.durum("Dosya indiriliyor…"); return await r.blob(); } }

  /* ---- çıktı metni → güvenli HTML (başlık, madde, | tablo |) ---- */
  function bicim(t){ var h="", tb=null, kal=function(s){ return esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>"); }, bit=function(){ if(tb){ h+="<table>"+tb.map(function(r){ return "<tr>"+r.map(function(c){ return "<td>"+kal(c)+"</td>"; }).join("")+"</tr>"; }).join("")+"</table>"; tb=null; } };
    String(t||"").split(/\r?\n/).forEach(function(s){ s=s.trim(); if(/^\|.*\|$/.test(s)){ if(/^\|[\s:|-]+\|$/.test(s)) return; (tb=tb||[]).push(s.slice(1,-1).split("|").map(function(c){ return c.trim(); })); return; } bit(); if(!s) return;
      var m=/^#{1,6}\s+(.*)/.exec(s); h+=m?"<h5>"+kal(m[1])+"</h5>":"<p>"+kal(s)+"</p>"; }); bit(); return h; }
  async function metinCevir(t){ var L=t.split("\n"), P=[""]; L.forEach(function(s){ if(P[P.length-1].length+s.length>6000&&P[P.length-1]) P.push(""); P[P.length-1]+=s+"\n"; }); var R=[];
    for(var i=0;i<P.length;i++) R.push(HARF.test(P[i])?(await fn({islem:"sayfa",metin:P[i]})).metin:P[i]); return R.join("\n"); }
  function b64(c){ return c.toDataURL("image/jpeg",0.85).split(",")[1]; }
  function wordIndir(ad,S){ indir(new Blob(['\ufeff<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>body{font:11pt Calibri}table{border-collapse:collapse}td{border:1px solid #999;padding:3px 6px}</style></head><body>'+S.join('<br style="page-break-before:always">')+'</body></html>'],{type:"application/msword"}),trAd(ad,"doc")); }
  function sayfaMetni(tc,gen){ /* satırlar y'ye göre, geniş boşluk sekme */ var S=[]; tc.items.forEach(function(i){ if(!i.str||!i.str.trim()) return; var h=Math.abs(i.height)||Math.hypot(i.transform[2],i.transform[3])||8, y=i.transform[5], x=i.transform[4], s=null;
      for(var k=S.length-1;k>=0&&k>S.length-40;k--) if(Math.abs(S[k].y-y)<h*0.5){ s=S[k]; break; } if(!s){ s={y:y,L:[]}; S.push(s); } s.L.push({x:x,w:i.width,h:h,t:i.str}); });
    S.sort(function(a,b){ return b.y-a.y; });
    return S.map(function(s){ s.L.sort(function(a,b){ return a.x-b.x; }); var o="", e=null; s.L.forEach(function(i){ if(e!=null){ var d=i.x-e; o+=d>i.h*1.6?"\t":d>i.h*0.12?" ":""; } o+=i.t; e=i.x+i.w; }); return o; }).join("\n"); }

  async function pdf(blob,ad,p){ p.durum("PDF açılıyor…"); var lib=await pdfjs(), D=await lib.getDocument({data:await blob.arrayBuffer()}).promise, n=D.numPages, S=[];
    var ciz=async function(no,cv,en){ var pg=await D.getPage(no), v1=pg.getViewport({scale:1}), v=pg.getViewport({scale:en/Math.max(v1.width,v1.height)}); cv.width=Math.round(v.width); cv.height=Math.round(v.height); await pg.render({canvasContext:cv.getContext("2d"),viewport:v}).promise; };
    var calis=async function(a,b){ a=Math.max(1,a||1); b=Math.min(n,b||n); if(b<a) return; p.ic.innerHTML=""; S=[]; var L=[], bit=0, kotu=0;
      var gz=new IntersectionObserver(function(E){ E.forEach(function(e){ if(!e.isIntersecting) return; gz.unobserve(e.target); ciz(+e.target.dataset.s,e.target,1500).catch(function(){}); }); },{root:p.ic,rootMargin:"600px"});
      for(var s=a;s<=b;s++){ var d=document.createElement("div"); d.className="cv-sf"; d.innerHTML='<div><h4>Sayfa '+s+' — asıl</h4><canvas data-s="'+s+'"></canvas></div><div><h4>Türkçe</h4><div class="cv-tr">Sırada…</div></div>'; p.ic.appendChild(d); gz.observe(d.querySelector("canvas")); L.push({s:s,el:d.querySelector(".cv-tr")}); }
      word.disabled=true; p.durum("Çevriliyor: 0 / "+L.length+" sayfa");
      await havuz(L,3,async function(x,k){ if(p.kapali) return; x.el.textContent="Çevriliyor…";
        try{ var t=sayfaMetni(await (await D.getPage(x.s)).getTextContent()), harf=(t.match(/\p{L}/gu)||[]).length, boz=(t.match(/[\ufffd\ue000-\uf8ff\u0000-\u0008]/g)||[]).length, r;
          if(harf>=30&&boz<harf*0.1) r=await metinCevir(t); else { var c=document.createElement("canvas"); await ciz(x.s,c,2000); r=(await fn({islem:"gorsel",b64:b64(c),tip:"image/jpeg"})).metin; } /* taranmış sayfa */
          S[k]=bicim(r); x.el.innerHTML=S[k]||"(Yazı yok)"; }
        catch(e){ kotu++; x.el.innerHTML='<span class="cv-hata">Bu sayfa çevrilemedi: '+esc(e.message||e)+'</span>'; }
        bit++; p.durum("Çevriliyor: "+bit+" / "+L.length+" sayfa"); });
      if(p.kapali) return; word.disabled=false; p.durum("Bitti: "+(L.length-kotu)+" sayfa"+(kotu?" · "+kotu+" sayfa çevrilemedi":"")+(L.length<n?" (toplam "+n+")":""),!!kotu); };
    var word=dugme(p,"⬇ Word olarak indir",function(){ wordIndir(ad,S.filter(Boolean)); }); word.disabled=true;
    if(n<=SAYFA_MAX){ await calis(1,n); return; }
    var sp=document.createElement("span"); sp.innerHTML='Sayfa <input type="number" min="1" max="'+n+'" value="1" style="width:70px"> – <input type="number" min="1" max="'+n+'" value="'+SAYFA_MAX+'" style="width:70px"> / '+n+' <button class="cv-b">Çevir</button>'; p.ust.insertBefore(sp,p.ust.querySelector("[data-d]"));
    var I=sp.querySelectorAll("input"), cb=sp.querySelector("button"); cb.onclick=async function(){ cb.disabled=true; try{ await calis(+I[0].value,+I[1].value); } finally { cb.disabled=false; } };
    p.durum("Belge "+n+" sayfa; çevrilecek aralığı seçiniz."); }

  async function gorsel(blob,ad,p){ var bm=await createImageBitmap(blob), o=Math.min(1,2000/Math.max(bm.width,bm.height)), c=document.createElement("canvas"); c.width=Math.round(bm.width*o); c.height=Math.round(bm.height*o); var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(bm,0,0,c.width,c.height);
    p.ic.innerHTML='<div class="cv-sf"><div></div><div class="cv-tr">Çevriliyor…</div></div>'; p.ic.querySelector(".cv-sf>div").appendChild(c); p.durum("Çevriliyor…");
    var h=bicim((await fn({islem:"gorsel",b64:b64(c),tip:"image/jpeg"})).metin); p.ic.querySelector(".cv-tr").innerHTML=h; p.durum("Bitti"); dugme(p,"⬇ Word olarak indir",function(){ wordIndir(ad,[h]); }); }

  /* ---- Office: gruplar çevrilir, aynı dosya içinde yerine yazılır ---- */
  async function grupIs(G,p){ var top=G.reduce(function(a,g){ return a+g.join("").length; },0); if(!G.length) throw new Error("Dosyada çevrilecek yazı bulunamadı.");
    if(top>250000&&!confirm("Dosyada "+Math.round(top/1000)+" bin karakter yazı var; çeviri birkaç dakika sürebilir. Devam edilsin mi?")) throw new Error("Vazgeçildi.");
    var R=await gruplar(G,function(b,n){ p.durum("Çevriliyor: "+b+" / "+n+" bölüm"); },function(){ return p.kapali; });
    var gor={}, sat=[]; G.forEach(function(g,i){ var a=g.join(""); if(!HARF.test(a)||gor[a]) return; gor[a]=1; sat.push("<tr><td>"+esc(a)+"</td><td>"+(R[i]?esc(R[i].join("")):'<span class="cv-hata">(çevrilemedi)</span>')+"</td></tr>"); });
    p.ic.innerHTML='<table><thead><tr><th style="width:50%">Asıl</th><th>Türkçe</th></tr></thead><tbody>'+sat.slice(0,3000).join("")+'</tbody></table>';
    p.durum("Bitti"+(R.eksik?" · "+R.eksik+" bölüm çevrilemedi, aslı bırakıldı":"")+". Türkçe dosya asıl biçimiyle iner.",!!R.eksik); return R; }
  async function office(blob,ad,p){ p.durum("Dosya açılıyor…"); var Z=await (await betik(CDN+"jszip/3.10.1/jszip.min.js","JSZip")).loadAsync(blob), u=uz(ad), X=[], G=[], N=[];
    var yol=Object.keys(Z.files).filter(function(f){ return /^doc/.test(u)?/^word\/(document|header\d*|footer\d*|footnotes|endnotes)\.xml$/.test(f):u==="pptx"?/^ppt\/(slides|notesSlides)\/[^\/]+\.xml$/.test(f):/^xl\/(sharedStrings|worksheets\/[^\/]+)\.xml$/.test(f); });
    for(var i=0;i<yol.length;i++){ var ham=await Z.file(yol[i]).async("string"); if(/worksheets/.test(yol[i])&&ham.indexOf("inlineStr")<0) continue; /* düz sayfalara dokunulmaz */
      var d=new DOMParser().parseFromString(ham,"application/xml"); if(d.getElementsByTagName("parsererror").length) continue; X.push([yol[i],d]);
      var xl=/^xl/.test(u), P=d.getElementsByTagNameNS("*",xl?(/shared/.test(yol[i])?"si":"is"):"p");
      [].forEach.call(P,function(pr){ if(!xl) birlestir(pr); var T=[].filter.call(pr.getElementsByTagNameNS("*","t"),function(t){ if(xl) return t.parentNode.localName!=="rPh"; var q=t.parentNode; while(q&&q.localName!=="p") q=q.parentNode; return q===pr; }).filter(function(t){ return t.textContent.trim(); });
        if(T.length&&HARF.test(T.map(function(t){ return t.textContent; }).join(" "))){ N.push(T); G.push(T.map(function(t){ return t.textContent; })); } }); }
    var R=await grupIs(G,p); if(p.kapali) return;
    N.forEach(function(T,i){ if(!R[i]) return; T.forEach(function(t,k){ var o=t.textContent, y=R[i][k]; t.textContent=y?(/^\s*/.exec(o)[0]+y.trim()+/\s*$/.exec(o)[0]):""; if(!/^ppt/.test(u)) t.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve"); }); });
    X.forEach(function(x){ Z.file(x[0],'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+new XMLSerializer().serializeToString(x[1].documentElement)); });
    var cik=await Z.generateAsync({type:"blob",compression:"DEFLATE"}); dugme(p,"⬇ Türkçe dosyayı indir",function(){ indir(cik,trAd(ad,u)); }); }
  function birlestir(pr){ /* Word/PowerPoint aynı biçimli yazıyı parçalara böler; birleştirilmezse cümle bozulur */ var S=new XMLSerializer(), on=null, onB="";
    [].slice.call(pr.childNodes).forEach(function(r){ if(r.nodeType!==1) return; if(r.localName==="proofErr"){ return; } if(r.localName!=="r"){ on=null; return; }
      var C=[].filter.call(r.childNodes,function(c){ return c.nodeType===1; }), pr1=C.filter(function(c){ return c.localName==="rPr"; })[0], t=C.filter(function(c){ return c.localName==="t"; });
      if(t.length!==1||C.length!==t.length+(pr1?1:0)){ on=null; return; } var b=pr1?S.serializeToString(pr1).replace(/ (lang|dirty|err|noProof)="[^"]*"/g,"").replace(/<w:(lang|noProof)[^>]*\/>/g,""):"";
      if(on&&onB===b){ on.textContent+=t[0].textContent; r.parentNode.removeChild(r); } else { on=t[0]; onB=b; } }); }
  async function xls(blob,ad,p){ p.durum("Dosya açılıyor…"); var XL=await betik(CDN+"xlsx/0.18.5/xlsx.full.min.js","XLSX"), W=XL.read(await blob.arrayBuffer(),{type:"array"}), H=[], G=[];
    W.SheetNames.forEach(function(s){ var w=W.Sheets[s]; Object.keys(w).forEach(function(k){ var c=w[k]; if(k[0]!=="!"&&c&&c.t==="s"&&!c.f&&HARF.test(c.v)){ H.push(c); G.push([String(c.v)]); } }); });
    var R=await grupIs(G,p); H.forEach(function(c,i){ if(R[i]){ c.v=R[i][0]; delete c.w; delete c.r; delete c.h; } });
    var b=new Blob([XL.write(W,{type:"array",bookType:"xlsx"})]); dugme(p,"⬇ Türkçe dosyayı indir (.xlsx)",function(){ indir(b,trAd(ad,"xlsx")); }); }

  async function dosya(o){ var ad=o.ad||(o.file&&o.file.name)||"Dosya", u=uz(ad), p=pencere("Türkçe çeviri — "+ad,true); p.durum("Dosya alınıyor…");
    try{ if(!uygun(ad)) throw new Error("Bu dosya türü çevrilemiyor (."+(u||"?")+"). Çevrilebilenler: PDF, Word (docx), Excel, PowerPoint (pptx), görsel, txt.");
      var b=await getir(o,p); if(p.kapali) return;
      if(u==="pdf") await pdf(b,ad,p); else if(/^(docx|docm|xlsx|xlsm|pptx)$/.test(u)) await office(b,ad,p); else if(u==="xls") await xls(b,ad,p);
      else if(/^(txt|csv)$/.test(u)){ p.durum("Çevriliyor…"); var h=bicim(await metinCevir(await b.text())); p.ic.innerHTML='<div class="cv-tr">'+h+'</div>'; p.durum("Bitti"); dugme(p,"⬇ Word olarak indir",function(){ wordIndir(ad,[h]); }); }
      else await gorsel(b,ad,p);
    }catch(e){ if(!p.kapali) p.durum(e.name==="PasswordException"?"PDF parolalı; çevrilemiyor.":String(e.message||e),true); } }

  async function proje(yd,baslik){ var p=pencere("Dosya çevirisi"+(baslik?" — "+baslik:" — #"+yd)), L=[];
    p.ust.innerHTML='<input data-a placeholder="Dosya ara…" style="flex:1;min-width:180px">'; p.durum("Dosyalar yükleniyor…");
    p.ic.innerHTML='<div class="cv-drop">Bilgisayardaki bir dosyayı çevirmek için buraya sürükleyin ya da tıklayın<input type="file" style="display:none"></div><div data-l></div>';
    var dr=p.ic.querySelector(".cv-drop"), f=dr.querySelector("input"); dr.onclick=function(e){ if(e.target!==f) f.click(); }; f.onchange=function(){ if(f.files[0]) dosya({file:f.files[0]}); f.value=""; };
    dr.ondragover=function(e){ e.preventDefault(); }; dr.ondrop=function(e){ e.preventDefault(); if(e.dataTransfer.files[0]) dosya({file:e.dataTransfer.files[0]}); };
    var ciz=function(){ var a=p.ust.querySelector("[data-a]").value.toLocaleLowerCase("tr"), kl=null, h="", n=0;
      L.forEach(function(d,i){ if(a&&(d.ad+" "+d.kl).toLocaleLowerCase("tr").indexOf(a)<0) return; n++; if(d.kl!==kl){ kl=d.kl; h+='<tr><td colspan="3" class="cv-kl">'+esc(kl)+'</td></tr>'; }
        h+='<tr><td>'+esc(d.ad)+'</td><td style="width:80px">'+boy(d.boyut)+'</td><td style="width:110px">'+(uygun(d.ad)?'<button class="cv-b k" data-i="'+i+'">🌐 Çevir</button>':'<span style="color:#8a97a4">çevrilemeyen tür</span>')+'</td></tr>'; });
      p.ic.querySelector("[data-l]").innerHTML=h?"<table>"+h+"</table>":'<div style="color:#8a97a4">Dosya yok.</div>'; p.durum(n+" dosya"); };
    p.ust.querySelector("[data-a]").oninput=ciz; p.ic.querySelector("[data-l]").onclick=function(e){ var b=e.target.closest("[data-i]"); if(b) dosya(L[+b.dataset.i]); };
    try{ var r=await fn({islem:"dosyalar",yd:+yd});
      L=(r.proje||[]).map(function(d){ return {tur:"proje",id:d.id,ad:d.ad,boyut:d.boyut,kl:"📁 "+(d.klasor||"Proje dosyaları")}; }).concat((r.mail||[]).map(function(d){ return {tur:"mail",id:d.id,i:d.i,ad:d.ad,boyut:d.boyut,kl:"✉ "+new Date(d.tarih).toLocaleDateString("tr-TR")+" · "+(d.yon==="giden"?"Giden":"Gelen")+" · "+(d.konu||"")}; })); ciz(); }
    catch(e){ p.durum(String(e.message||e),true); } }

  window.ARB_CEVIRI={kap:kap,html:html,musteri:musteri,dosya:dosya,proje:proje,uygun:uygun,
    ek:function(m,i,ad){ return uygun(ad)?' <a href="#" data-cvek="'+esc(m)+':'+i+'" data-ad="'+esc(ad)+'" title="Bu dosyayı Türkçeye çevir" style="text-decoration:none;cursor:pointer">🌐</a>':""; }};
  document.addEventListener("click",function(e){ var a=e.target&&e.target.closest&&e.target.closest("a[data-cvek]"); if(!a) return; e.preventDefault(); e.stopPropagation(); var k=a.dataset.cvek.split(":"); dosya({tur:"mail",id:+k[0],i:+k[1],ad:a.dataset.ad}); },true);
})();
