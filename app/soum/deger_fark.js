/* TK-DEGER-FARK: müşteri değeri ile formdaki değerin farkı (Teklif Hazırlama). app/soum/index.html içindeki SOUM-261211-DEGER-DUGME betiği arbFark(T) ile bağlar; arbmain sabitleri farkCtx() ile gelir. */
(function(){
var $=function(id){ return document.getElementById(id); };
/* TK-DEGER-FARK (23.12.2026, Melih; Hypercampus #924): onaylı müşteri değeri «Hayır» iken form «Dahil» kalabiliyordu (Claude değeri yalnız boş alana yazılır, revizyon eski değeri taşır).
   Müşteri değeri (tk_proje_deger) ile formun GERÇEKTEN kullandığı değer karşılaştırılır: montaj f_mont'tan, söve/denizlik/pervaz işaretli seçeneklerden okunur.
   farkDeger = formdaki değer · farkVar = fark var mı · farkUygula = müşteri değerini forma işler. Proje Kimliği ve formdan kalkmış alanlar kapsam dışı. */
function farkDeger(id){ const {S,ttOrj,KF_VY,ESIKTIP,TT_VK,PG_TUR,nrmTxt}=farkCtx(); const h=pnGir(id), kv=pnDeg(id); if(!h&&!kv) return null;
  if(id==="pn_montbiz") return $("f_mont").value==="0"?"Hayır":"Evet";
  if(id==="pn_pose"&&$("f_mont").value==="0") return "Montaj dahil değil";
  if(id==="pn_prorata"&&$("f_mont").value==="1"){ const v=String($("f_pror").value||"").trim(); if(v!=="") return v; }
  if(["pn_tapee","pn_hab","pn_balu","pn_bbois"].includes(id)&&(S.poz||[]).length&&ttOrj(id).length){ const d=ttDeger(id), a=/^var/i.test(d), b=/^var/i.test(kv); if(a!==b) return d; }
  return kv; }
function farkVar(id,c,f){ const {S,ttOrj,KF_VY,ESIKTIP,TT_VK,PG_TUR,nrmTxt}=farkCtx(); c=String(c==null?"":c).trim(); f=String(f==null?"":f).trim(); const bos=v=>/^(|-|—|–|belirtilmemi[sş]|belirtilmedi)$/i.test(v); if(bos(c)||f==="") return false;
  const vy=v=>/^(var|evet)/i.test(v)?"v":/^(yok|hayır|hayir)/i.test(v)||bos(v)?"y":/^\d+\s*adet/i.test(v)?"v":"", kume=L=>[...new Set(L)].sort().join("|"), say=v=>(v.replace(/(\d),(\d)/g,"$1.$2").match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  if(id==="vr_var"||KF_VY.includes(id)){ const a=vy(c), b=vy(f); if(!a||!b) return nrmTxt(c)!==nrmTxt(f); if(a!==b) return true; if(a==="y") return false;
    if(id==="pn_proto"){ const x=prCoz(c).n, y=prCoz(f).n; return !!x&&!!y&&x!==y; }
    if(id==="pn_tapee"||id==="pn_bbois"){ const yer=v=>{ const n=" "+nrmTxt(v)+" "; return [/ ic /.test(n)?"ic":"",/ dis /.test(n)?"dis":""].filter(Boolean); }, x=yer(c), y=yer(f); return x.length>0&&y.length>0&&!x.some(z=>y.includes(z)); } return false; }
  if(id==="pn_montbiz") return vy(c)!==vy(f);
  if(id==="pn_pose"){ const H=/dahil degil/; return H.test(nrmTxt(c))!==H.test(nrmTxt(f))||nrmTxt(c)!==nrmTxt(f); }
  if(id==="pn_seri"){ const t=v=>kume((v.toLowerCase().match(/\d{2,3}[a-z]/g)||[])); return t(c)&&t(f)?t(c)!==t(f):nrmTxt(c)!==nrmTxt(f); }
  if(id==="pn_esiktip"){ const t=v=>kume(ESIKTIP.filter(e=>nrmTxt(v).includes(nrmTxt(e)))); return t(c)!==t(f); }
  if(id==="pn_prorata"){ const p=v=>/^yok/i.test(v)||bos(v)?0:say(v)[0]; const x=p(c), y=p(f); return x!=null&&y!=null&&x!==y; }
  if(id==="pn_ral"){ const t=v=>kume(v.match(/\b\d{4}\b/g)||[]); return t(c)?t(c)!==t(f):nrmTxt(c)!==nrmTxt(f); }
  if(id==="pn_agac"){ const AD=[["cam",/^(cam|pin)$/],["mese",/^(mese|chene)$/],["okaliptus",/^(okaliptus|eucalyptus)$/]], t=v=>{ const w=nrmTxt(v).split(" "), a=[], k=[]; w.forEach(z=>{ const e=AD.find(y=>y[1].test(z)); if(e) a.push(e[0]); else if(z==="kkk"||z==="dkd") k.push(z); }); return {a:kume(a),k:kume(k)}; }, x=t(c), y=t(f); if(!x.a||!y.a) return nrmTxt(c)!==nrmTxt(f); return x.a!==y.a||(!!x.k&&!!y.k&&x.k!==y.k); }
  if(id==="pn_akustik"){ const x=say(c), y=say(f); return x.length?!y.length||Math.min(...x)!==Math.min(...y)||Math.max(...x)!==Math.max(...y):nrmTxt(c)!==nrmTxt(f); }
  if(id==="pn_uw"||id==="pn_ug"){ const x=kume(say(c)), y=kume(say(f)); return x?x!==y:nrmTxt(c)!==nrmTxt(f); }
  return nrmTxt(c)!==nrmTxt(f); }
function farkPoz(){ return (farkCtx().S.poz||[]).length; }
/* elle yazılan «hayır» gibi değer, listedeki seçeneğe («Hayır») eşlenir; yoksa montaj kuralı çalışmaz */
function farkSecenek(h,v){ v=String(v==null?"":v).trim(); if(!h||h.tagName!=="SELECT") return v; const n=farkCtx().nrmTxt, o=[...h.options].find(x=>x.value&&n(x.value)===n(v)); return o?o.value:v; }
function farkUygula(id,v){ const {S,ttOrj,KF_VY,ESIKTIP,TT_VK,PG_TUR,nrmTxt}=farkCtx(); const h=pnGir(id); if(!h) return "Alan formda bulunamadı."; v=String(v||"").trim();
  try{ const t=PG_TUR.find(z=>z.pn===id), e=(S.pgOnay||{})._ek; if(t&&e&&e[t.k]) delete e[t.k]; }catch(_e){} /* Değer x Poz'da elle dağıtılmış eski değer kalmasın */
  if(TT_VK[id]&&id!=="pn_proto"){ const O=ttOrj(id); let son=null; O.forEach(x=>{ if(x.checked){ x.checked=false; son=x; } }); delete S.ttEsle[id]; if(son) son.dispatchEvent(new Event("change",{bubbles:true})); }
  v=farkSecenek(h,v); if(h.tagName==="SELECT"&&![...h.options].some(o=>o.value===v)) h.add(new Option(v,v));
  h.__vars=false; h.__tkdDolu=1; h.value=v; h.dispatchEvent(new Event("input",{bubbles:true})); h.dispatchEvent(new Event("change",{bubbles:true}));
  if(id==="pn_montbiz"||id==="pn_pose"){ const m=(pnDeg("pn_montbiz")==="Hayır"||pnDeg("pn_pose")==="Montaj dahil değil")?"0":"1", e=$("f_mont"); if(e.value!==m){ e.value=m; e.dispatchEvent(new Event("change",{bubbles:true})); } (S.kfSon=S.kfSon||{}).f_mont=m; try{ prorOto(); camOpKilit(); }catch(_e){} }
  if(id==="pn_prorata"){ const x=/^(yok|-)/i.test(v)?0:parseFloat(v.replace("%","").replace(",",".")); if(!isNaN(x)&&parseFloat(String($("f_pror").value).replace(",","."))!==x){ $("f_pror").value=String(x); $("f_pror").dataset.elle=1; $("f_pror").dispatchEvent(new Event("change",{bubbles:true})); } }
  try{ ttVekilCiz(); }catch(_e){} try{ hesapla(); }catch(_e){} return ""; }
window.farkVar=farkVar; window.farkPoz=farkPoz; window.farkSecenek=farkSecenek; window.farkUygula=farkUygula;
window.arbFark=function(T){ var PJAY=T.PJAY, gonderildi=T.gonderildi, esc=T.esc, durKim=T.durKim, sb=T.sb, kisi=T.kisi, boya=T.boya, pozCiz=T.pozCiz, sebepPencere=T.sebepPencere;
  /* TK-DEGER-FARK: müşteri değeri ≠ formdaki değer → kırmızı alan + iki değer yan yana; seçim yapılmadan form kaydedilmez.
     «Müşteri değerini uygula» formu değiştirir (bekleyen değer onaylanır); «Formdaki kalsın» sebep ister, tk_deger_duzelt ile kaydolur ve OBL'ye bildirilir. */
  function farkAl(){ if(typeof farkCtx!=="function"||gonderildi()) return []; return Object.keys(T.R()).map(function(a){ var x=T.R()[a]; if(!x||x.poz||PJAY(x)||!/^(pn_|vr_var$)/.test(a)||/^pn_(proje|firma|musteri|padres)$/.test(a)) return null;
      try{ var f=farkDeger(a); return f!=null&&farkVar(a,x.deger,f)?{x:x,a:a,f:f}:null; }catch(e){ console.warn("fark",a,e); return null; } }).filter(Boolean); }
  function farkCiz(){ var ev=document.getElementById("kfInline"), k=document.getElementById("tkfark"); if(!ev) return; var L=farkAl(), m={}; L.forEach(function(y){ m[y.a]=1; });
    ev.querySelectorAll("[data-kf]").forEach(function(e){ var b=e.closest("label")||e.parentElement; if(b) b.classList.toggle("tkd-farkl",!!m[e.getAttribute("data-kf")]); });
    if(!L.length){ if(k) k.remove(); return; } if(!k){ k=document.createElement("div"); k.id="tkfark"; ev.parentNode.insertBefore(k,ev); }
    var sig=JSON.stringify(L.map(function(y){ return [y.x.id,y.x.deger,y.f,y.x.durum]; })); if(k.dataset.sig===sig) return; k.dataset.sig=sig;
    k.innerHTML='<div class="fb">Müşteri değeriyle formdaki değer farklı ('+L.length+'). Her satırda birini seçiniz; seçilmeden form kaydedilmez.</div><table><tr><th>Bilgi</th><th>Müşteri değeri</th><th>Formdaki değer</th><th></th></tr>'
      +L.map(function(y){ var x=y.x, ky=[x.dosya,x.sayfa?"sayfa "+x.sayfa:""].filter(Boolean).join(" · "); return '<tr data-fa="'+esc(y.a)+'"><td><b>'+esc(x.etiket||y.a)+'</b></td><td>'+esc(x.deger)+'<div class="fk">'+esc(durKim(x))+(ky?' · '+esc(ky):'')+(x.alinti?'<br>«'+esc(String(x.alinti).slice(0,160))+'»':'')+'</div></td><td class="ff">'+esc(y.f||"—")+'</td><td style="white-space:nowrap"><button type="button" data-fu>Müşteri değerini uygula</button> <button type="button" data-fk>Formdaki kalsın…</button></td></tr>'; }).join("")+'</table>';
    k.onclick=function(e){ var b=e.target.closest("button"), tr=b&&b.closest("[data-fa]"); if(!tr) return; e.preventDefault(); var y=farkAl().filter(function(z){ return z.a===tr.dataset.fa; })[0]; if(!y){ farkCiz(); return; } if(b.hasAttribute("data-fu")) farkUyg(y,b); else farkKal(y); }; }
  async function farkI(x){ if(x.i_at) return null; var r=await sb().rpc("tk_deger_i",{p_id:x.id,p_kisi:kisi()}); if(r.error) return r.error.message; x.i_at=new Date().toISOString(); return null; }
  async function farkUyg(y,b){ var x=y.x; b.disabled=true; var h=await farkI(x); if(!h&&x.durum==="bekliyor"){ var o=await sb().rpc("tk_deger_onay",{p_id:x.id,p_kisi:kisi()}); if(o.error) h=o.error.message; else { x.durum="onaylandi"; x.onay_kim=kisi(); x.onay_at=new Date().toISOString(); } }
    if(!h) h=farkUygula(y.a,x.deger); if(h){ b.disabled=false; alert(h); return; } boya(); pozCiz();
    try{ durum(esc(x.etiket||y.a)+": müşteri değeri uygulandı ("+esc(x.deger)+")."+(/^pn_(seri|agac)$/.test(y.a)&&farkPoz()?" Pozların serisi ve ağacı Pencad raporundan gelir; bu değere göre yeni rapor yükleyiniz.":""),"ok"); }catch(e){} }
  function farkKal(y){ var x=y.x, v=y.f; if(y.a==="pn_proto"){ var pc=prCoz(v); if(pc.s==="Var") v=prYaz("Var",pc.n,(/\(.*\)/.exec(v)||[""])[0].replace(/^\(|\)$/g,"")); }
    sebepPencere("Formdaki kalsın — "+(x.etiket||y.a),'<div>Müşteri değeri: <b>'+esc(x.deger)+'</b><br>Formda kalacak değer: <b>'+esc(v||"—")+'</b></div>',{ikinci:function(ek,bt){ ek.innerHTML='<div style="margin-top:10px">Bu değer kayda geçer ve OBL\'ye bildirilir.</div>'; bt.textContent="Kaydet"; },tamam:async function(tur,ac){ var h=await farkI(x); if(h) return h;
      var r=await sb().rpc("tk_deger_duzelt",{p_id:x.id,p_yeni:v,p_tur:tur,p_aciklama:ac,p_kisi:kisi()}); if(r.error) return r.error.message;
      x.durum=r.data==="onaylandi"?"onaylandi":"duzeltildi"; x.deger=v; x.onay_kim=kisi(); x.onay_at=new Date().toISOString(); boya(); pozCiz(); return null; }}); }
  function farkGit(L,bas){ farkCiz(); var k=document.getElementById("tkfark"); if(k) k.scrollIntoView({block:"center"}); try{ durum((bas||"")+"Müşteri değeriyle formdaki değer farklı: "+esc(L.map(function(y){ return y.x.etiket||y.a; }).join(", "))+". Her biri için «Müşteri değerini uygula» ya da «Formdaki kalsın» seçiniz.","hata"); }catch(e){} }
  document.addEventListener("change",function(){ setTimeout(farkCiz,250); });
  { var fs=document.createElement("style"); fs.textContent="#tkfark{border:2px solid #b00020;background:#fff5f5;border-radius:8px;padding:8px 10px;margin:0 0 10px;font-size:12.5px;overflow-x:auto}#tkfark .fb{color:#b00020;font-weight:600;margin-bottom:6px}#tkfark table{border-collapse:collapse;width:100%}#tkfark th{text-align:left;color:#5a6b7d;font-weight:600;padding:3px 8px 3px 0}#tkfark td{padding:5px 8px 5px 0;border-top:1px solid #f0d0d0;vertical-align:top}#tkfark .ff{color:#b00020;font-weight:600}#tkfark .fk{color:#6b7c8d;font-size:11px}#tkfark button{border:1px solid #9fb4c9;background:#fff;color:#16324f;border-radius:6px;padding:3px 9px;font:inherit;cursor:pointer}#tkfark button[data-fu]{background:#1f4a73;color:#fff;border-color:#1f4a73}#tkfark button:disabled{opacity:.5}.tkd-farkl{outline:2px solid #b00020;outline-offset:2px;border-radius:4px;background:#fff0f0}"; document.head.appendChild(fs); }
  return {al:farkAl,ciz:farkCiz,git:farkGit}; };
})();
