/* SAYFA-SURUM (24.12.2026, Melih): açık kalan sekme eski kodla çalışmasın. Açılıştaki HTML ile yayındaki HTML karşılaştırılır; değiştiyse üstte «Yenile» bandı çıkar.
   Sayfa kendiliğinden yenilenmez (kaydedilmemiş bilgi kaybolmasın). Kullanım: <script src="../surum.js" data-mesaj="…"></script>. Pencere içinde (iframe) çalışmaz. */
(function(){
  if(window.parent!==window) return;
  var me=document.currentScript, mesaj=(me&&me.getAttribute("data-mesaj"))||"Bu sayfanın yeni sürümü yayında; sayfayı yenileyiniz.", yol=location.origin+location.pathname, ilk=null, et=null, son=0, bitti=false;
  function iz(t){ var h=5381; for(var i=0;i<t.length;i++) h=((h*33)^t.charCodeAt(i))>>>0; return t.length+":"+h; }
  function al(u,o){ return fetch(u,o).then(function(r){ return r.ok?r:Promise.reject(r.status); }); }
  function bant(){ if(bitti) return; bitti=true; var d=document.createElement("div"); d.id="surumBant";
    d.style.cssText="position:fixed;left:0;right:0;top:0;z-index:100000;background:#b00020;color:#fff;padding:8px 14px;font:600 13px 'Segoe UI',system-ui,sans-serif;display:flex;gap:12px;align-items:center;justify-content:center";
    var s=document.createElement("span"); s.textContent=mesaj; var b=document.createElement("button"); b.type="button"; b.textContent="Yenile"; b.style.cssText="border:0;border-radius:6px;padding:5px 14px;font:inherit;background:#fff;color:#b00020;cursor:pointer";
    b.onclick=function(){ var u=new URL(location.href); u.searchParams.set("v",Date.now()); location.replace(u.toString()); };
    d.appendChild(s); d.appendChild(b); document.body.appendChild(d); }
  function bak(){ if(bitti||!ilk||document.hidden||Date.now()-son<60000) return; son=Date.now(); var u=yol+"?sv="+Date.now();
    al(u,{method:"HEAD",cache:"no-store"}).then(function(r){ var e=r.headers.get("etag")||r.headers.get("last-modified")||""; if(e&&e===et) return;
      return al(u,{cache:"no-store"}).then(function(x){ return x.text(); }).then(function(t){ if(iz(t)!==ilk) bant(); else et=e; }); }).catch(function(){}); }
  al(location.href.split("#")[0],{cache:"force-cache"}).then(function(r){ return r.text(); }).then(function(t){ ilk=iz(t); bak(); }).catch(function(){});
  setInterval(bak,180000); addEventListener("focus",bak); document.addEventListener("visibilitychange",bak);
})();
