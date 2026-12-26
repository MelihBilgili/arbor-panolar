/* SOUM-261226-NOT-TEKRAR (26.12.2026, Melih): Pozlar › Açıklamalar'da aynı düzeltme poz poz tekrar yazılmaz.
   1) Bir pozun açıklaması düzeltilince aynı düzeltmenin geçerli olduğu öteki pozlar sayılır ve tek tıkla düzeltilir.
   2) Hepsine uygulanan düzeltme projeye kaydedilir (S.notKural); sonradan gelen yeni pozun açıklaması düzeltilmiş gelir.
   3) Yeni Pencad raporunda değişen özellik (panjur motoru, ağaç, açılım…) elle yazılmış açıklamaya da işlenir; elle yazılan kısım korunur. */
(function(){
var TK=function(s){ return String(s).match(/[\p{L}\p{N}]+(?:[’'*+\-][\p{L}\p{N}]+)*\*?|[^\s\p{L}\p{N}]/gu)||[]; };
var N=function(s){ return String(s||"").replace(/\s+/g," ").trim(); };
var SAT=function(t){ return String(t||"").split("\n").map(N).filter(Boolean); };
function parca(s){ var L=[], r=/[\p{L}\p{N}]+(?:[’'*+\-][\p{L}\p{N}]+)*\*?|[^\s\p{L}\p{N}]/gu, m; while((m=r.exec(s))) L.push({t:m[0],b:m.index,s:m.index+m[0].length}); return L; }
function benzer(a,b){ var A=TK(a), B=TK(b).slice(), n=0, k=A.length+B.length; A.forEach(function(x){ var i=B.indexOf(x); if(i>=0){ B.splice(i,1); n++; } }); return k?2*n/k:0; }
/* a → b satırındaki tek değişen kelime öbeği */
function kelime(a,b){ var A=TK(a), B=TK(b), i=0, j=0; while(i<A.length&&i<B.length&&A[i]===B[i]) i++; while(j<A.length-i&&j<B.length-i&&A[A.length-1-j]===B[B.length-1-j]) j++;
  return {t:"deg",e:A.slice(i,A.length-j),y:B.slice(i,B.length-j),o:i?A[i-1]:null,s:j?A[A.length-j]:null,satir:N(a),yeni:N(b)}; }
/* eski → yeni metin: işlem listesi; boş = yalnız boşluk farkı */
function fark(eski,yeni){ var A=SAT(eski), B=SAT(yeni), R=A.slice(), D=[], O=[]; B.forEach(function(x,i){ var k=R.indexOf(x); if(k>=0) R.splice(k,1); else D.push({x:x,i:i}); });
  R.forEach(function(r){ var en=-1, ei=-1; D.forEach(function(d,i){ var b=benzer(r,d.x); if(b>en){ en=b; ei=i; } }); if(en>=.45){ O.push(kelime(r,D[ei].x)); D.splice(ei,1); } else O.push({t:"sil",x:r}); });
  D.forEach(function(d){ O.push({t:"ekle",x:d.x,on:d.i?B[d.i-1]:null,ilk:B[0]}); }); return O; }
var NOKTA=/^[.,;()]$|^(avec|et|and|with)$/;
function uyar(o,L){ /* işlem L satırlarına uygulanabiliyorsa yeni satırlar, değilse null */
  if(o.t==="sil"){ var k=L.indexOf(o.x); if(k<0) return null; var Z=L.filter(function(x){ return x!==o.x; }); return Z.length?Z:null; }
  if(o.t==="ekle"){ if(L.indexOf(o.x)>=0) return null; var Y=L.slice(), p=o.on?L.indexOf(o.on):-1; Y.splice(p>=0?p+1:Y.length,0,o.x); return Y; }
  var tam=L.indexOf(o.satir); if(tam>=0){ var T=L.slice(); T[tam]=o.yeni; return T; }
  for(var i=0;i<L.length;i++){ var P=parca(L[i]), n=o.e.length;
    for(var q=0;q+n<=P.length;q++){ var ok=true, x; for(x=0;x<n;x++) if(P[q+x].t!==o.e[x]){ ok=false; break; } if(!ok) continue;
      var on=q?P[q-1].t:null, so=q+n<P.length?P[q+n].t:null;
      if(!n){ if(o.o!=null?on!==o.o:q!==0) continue; if(!(so===o.s||(NOKTA.test(so||".")&&NOKTA.test(o.s||".")))) continue; }
      else if(!o.y.length&&on!==o.o&&so!==o.s) continue;
      if(o.y.length&&P.slice(q,q+o.y.length).map(function(z){ return z.t; }).join(" ")===o.y.join(" ")) continue;
      var b=n?P[q].b:(q?P[q-1].s:0), s=n?P[q+n-1].s:b, m=metin(o), bas=L[i].slice(0,b), son=L[i].slice(s);
      var yeni=N(bas+(m&&bas&&!/[\s(]$/.test(bas)&&!/^[.,;)]/.test(m)?" ":"")+m+(m&&son&&!/^[\s.,;)]/.test(son)?" ":"")+son).replace(/\s+([.,;)])/g,"$1"); var W=L.slice(); W[i]=yeni; return W; } }
  return null; }
function metin(o){ if(!o.y.length) return ""; var P=parca(o.yeni), i=0; for(;i+o.y.length<=P.length;i++){ if(o.y.every(function(t,k){ return P[i+k].t===t; })) return o.yeni.slice(P[i].b,P[i+o.y.length-1].s); } return o.y.join(" "); }
/* zaten sağlanmış işlem (silinecek satır yok, eklenecek satır var) atlanır; en az biri uygulanmalı */
function uygula(O,t){ var L=SAT(t), n=0; for(var i=0;i<O.length;i++){ var o=O[i], y0=uyar(o,L); if(y0){ L=y0; n++; continue; } if(o.t==="sil"?L.indexOf(o.x)<0:o.t==="ekle"?L.indexOf(o.x)>=0:false) continue; return null; } if(!n) return null; var y=L.join("\n"); return y===SAT(t).join("\n")?null:y; }
/* aynı pozlar: düzeltilen satırın aynısını taşıyan (ekleme/silmede ilk satırı aynı) pozlar */
function ayniMi(O,eski,t){ var A=SAT(eski), B=SAT(t); return O.every(function(o){ return o.t==="deg"?B.indexOf(o.satir)>=0:A[0]===B[0]||O.some(function(z){ return z.t==="deg"&&z.satir===B[0]; }); }); }
/* Pencad'de kesin okunan üç özellik (panjur kumandası, ağaç, OB/OF) değiştiyse elle yazılmış metindeki eski değer yenisiyle değişir; başka hiçbir kelimeye dokunulmaz.
   elle: kullanıcının metni; oE/oY: eski ve yeni rapordan üretilen metin → {t, d: yapılan değişiklikler} */
var VR=/\bVR (?:Manuel|[Mm]otorisé(?: [Ff]ilaire| à télécommande)?)/, AG=/(?:Pin|Chêne|Mélèze|Larix|Meranti|Eucalyptus|Pine|Oak|Larch|Accoya|Sapelli|Iroko|Hemlock)(?: (?:KKK|DKD))?(?![\p{L}])/u;
var KUCUK=function(x){ return String(x||"").toLowerCase(); };
function birlestir(elle,oE,oY){ var t=String(elle||""), d=[], al=function(r,x){ var m=r.exec(String(x||"")); return m?m[0]:""; }, v1=al(VR,oE), v2=al(VR,oY), m, c=function(x){ return x.length; };
  if(KUCUK(v1)!==KUCUK(v2)){ m=VR.exec(t);
    if(v1&&v2&&m&&KUCUK(m[0])===KUCUK(v1)){ t=t.replace(VR,v2); d.push(m[0]+" → "+v2); }
    else if(!v1&&v2&&!m&&!/\bVR\b/.test(t)){ var L=t.split("\n"), i=L[0].search(/\.\s*$/); if(i>0){ L[0]=L[0].slice(0,i)+(/ avec /.test(L[0])?" et ":" avec ")+v2+"."; t=L.join("\n"); d.push(v2+" eklendi"); } }
    else if(v1&&!v2&&m&&KUCUK(m[0])===KUCUK(v1)){ t=t.replace(new RegExp("(?: et| avec|,)? "+VR.source.replace("\\b","")+"(?: ?\\([Cc]offre acoustique\\))?"),""); d.push(m[0]+" silindi"); } }
  var a1=al(AG,oE), a2=al(AG,oY); if(a1&&a2&&a1!==a2){ m=AG.exec(t); if(m&&(m[0]===a1||(a1.indexOf(m[0])===0&&!/KKK|DKD/.test(m[0])))){ t=t.replace(m[0],a2); d.push(m[0]+" → "+a2); } }
  var on=function(x){ var m=/^((?:SIMPLIST|FLAT|CASEMENT|KLASIK|MINIMA)(?: (?:Bois Alu|Bois|[Aa]lu-clad|Timber))?) /.exec(String(x||"")); return m?m[1]:""; }, n1=on(oE), n2=on(oY); if(n1&&n2&&n1!==n2&&on(t)===n1){ t=n2+t.slice(n1.length); d.push(n1+" → "+n2); }
  var ob=function(x){ var A=(String(x||"").split("\n")[0].match(/\bO[BF]\b/g)||[]).filter(function(z,i,q){ return q.indexOf(z)===i; }); return A.length===1?A[0]:""; }, o1=ob(oE), o2=ob(oY), o3=ob(t); if(o1&&o2&&o1!==o2&&o3===o1){ var S=t.split("\n"); S[0]=S[0].replace(new RegExp("\\b"+o1+"\\b","g"),o2); t=S.join("\n"); d.push(o1+" → "+o2); }
  return {t:t,d:d}; }
function yaz(o){ return o.t==="sil"?"«"+o.x+"» silindi":o.t==="ekle"?"«"+o.x+"» eklendi":o.e.length&&o.y.length?"«"+o.e.join(" ")+"» → «"+metin(o)+"»":o.y.length?"«"+metin(o)+"» eklendi":"«"+o.e.join(" ")+"» silindi"; }

/* ---- arayüz: X = {S, notMetin, ciz, hesapla, kilitli, dil, esc, durum, no, kayit} ---- */
var X=null;
function kural(t){ var K=X&&X.S.notKural; if(!K||!K.length) return t; var d=X.dil(); K.forEach(function(k){ if(k.dil!==d||(k.ayni!=null&&!ayniMi(k.O,k.ayni,t))) return; var y=uygula(k.O,t); if(y) t=y; }); return t; }
function gorunen(i){ var tr=document.querySelector('#pozTablo tr[data-i="'+i+'"]')||document.querySelector('tr[data-i="'+i+'"]'); return !tr||tr.style.display!=="none"; }
function adaylar(p,eski,yeni){ var O=fark(eski,yeni), A=[], U=[], sz=Object.keys(X.S.pzF||{}).length>0; if(!O.length||!SAT(eski).length) return null;
  X.S.poz.forEach(function(q,i){ if(q===p||(sz&&!gorunen(i))) return; var t=String(X.notMetin(q)||""), y=uygula(O,t); if(!y) return; var z={i:i,q:q,t:t,y:y,ay:ayniMi(O,eski,t)}; U.push(z); if(z.ay) A.push(z); });
  return U.length?{O:O,A:A,U:U,sz:sz,eski:eski,p:p}:null; }
function yap(a,L,hepsi){ var S=X.S, ge=L.map(function(z){ return {q:z.q,n:z.q.notElle}; }), k=null; L.forEach(function(z){ X.kayit(z.q,z.t,z.y,X.no(a.p)); z.q.notElle=z.y; });
  if(hepsi&&!a.sz){ k={O:a.O,dil:X.dil(),ayni:hepsi==="ayni"?a.eski:null}; S.notKural=(S.notKural||[]).concat([k]).slice(-60); }
  X.ciz(); X.hesapla(); serit(L.length+" pozun açıklaması da düzeltildi: "+a.O.map(yaz).join("; ")+(k?". Sonradan gelen pozlara da uygulanır.":"."),function(){ ge.forEach(function(g){ if(g.n==null) delete g.q.notElle; else g.q.notElle=g.n; }); if(k) S.notKural=(S.notKural||[]).filter(function(x){ return x!==k; }); X.ciz(); X.hesapla(); }); }
function serit(m,geri){ var e=document.getElementById("ntSerit"); if(e) e.remove(); e=document.createElement("div"); e.id="ntSerit"; e.style.cssText="position:fixed;left:50%;bottom:18px;transform:translateX(-50%);max-width:92vw;background:#1f3347;color:#fff;border-radius:8px;padding:10px 14px;z-index:9998;display:flex;gap:12px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.25)"; var s=document.createElement("span"); s.textContent=m; e.appendChild(s);
  if(geri){ var b=document.createElement("button"); b.type="button"; b.className="btn2"; b.textContent="Geri al"; b.onclick=function(){ e.remove(); geri(); }; e.appendChild(b); } document.body.appendChild(e); setTimeout(function(){ if(e.parentNode) e.remove(); },15000); }
function goster(ta,a){ var td=ta.parentNode, e=td.querySelector("[data-nt]"); if(e) e.remove(); if(!a) return; e=document.createElement("div"); e.setAttribute("data-nt","1"); e.style.cssText="margin-top:5px;padding:7px 9px;border:1px solid #e0b252;border-radius:7px;background:#fff8e6;font-size:12px;line-height:1.4;text-align:left;white-space:normal";
  var n1=a.A.length, n2=a.U.length, d='<div>Aynı düzeltme başka pozlarda da geçerli: <b>'+X.esc(a.O.map(yaz).join("; "))+'</b>'+(a.sz?' <span class="mini">(yalnız süzülen satırlar)</span>':'')+'</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">';
  if(n1&&n1<n2) d+='<button type="button" class="btn" data-n1>Aynı açıklamalı '+n1+' poza uygula</button>'; d+='<button type="button" class="'+(n1&&n1<n2?"btn2":"btn")+'" data-n2>'+(n1&&n1<n2?"Uyan "+n2+" pozun hepsine":n2+" poza da uygula")+'</button><button type="button" class="btn2" data-ns>Seç</button><button type="button" class="btn2" data-nx>Yalnız bu poz</button></div><div data-nl></div>'; e.innerHTML=d; ta.insertAdjacentElement("afterend",e);
  var q=function(s){ return e.querySelector(s); }; if(q("[data-n1]")) q("[data-n1]").onclick=function(){ yap(a,a.A,"ayni"); }; q("[data-n2]").onclick=function(){ yap(a,a.U,"tum"); }; q("[data-nx]").onclick=function(){ e.remove(); };
  q("[data-ns]").onclick=function(){ q("[data-nl]").innerHTML='<div style="max-height:190px;overflow:auto;margin-top:6px">'+a.U.map(function(z,k){ return '<label style="display:flex;gap:6px;align-items:flex-start;font-weight:normal;margin:2px 0"><input type="checkbox" data-nk="'+k+'" style="width:auto"'+(z.ay?" checked":"")+'><span><b>'+X.esc(X.no(z.q)+" · "+(z.q.kod||""))+'</b> '+X.esc(SAT(z.t)[0]||"")+'</span></label>'; }).join("")+'</div><button type="button" class="btn" data-nu style="margin-top:5px">Seçilenlere uygula</button>'; q("[data-nu]").onclick=function(){ var L=[].filter.call(e.querySelectorAll("[data-nk]"),function(c){ return c.checked; }).map(function(c){ return a.U[+c.dataset.nk]; }); if(L.length) yap(a,L,""); else e.remove(); }; }; }
function kur(x){ X=x; }
function bagla(el){ if(!X) return; el.querySelectorAll('textarea[data-k="notlar"]').forEach(function(ta){ ta.addEventListener("focus",function(){ ta.__nt=ta.value; }); ta.addEventListener("change",function(){ var e=ta.__nt; ta.__nt=ta.value; if(e==null||X.kilitli()) return; var p=X.S.poz[+ta.closest("tr").dataset.i]; if(p) goster(ta,adaylar(p,e,ta.value)); }); }); }
/* yeni Pencad raporu: o eski poz (elle metinli), p yeni poz, uret(q) = yalnız Pencad'den üretilen metin */
function tasi(o,p,uret){ if(o.notElle==null) return null; var r=birlestir(o.notElle,uret(o),uret(p)); if(!r.d.length) return null; p.notElle=r.t; return r.d; }
window.NTK={kur:kur,bagla:bagla,kural:kural,tasi:tasi,serit:serit,fark:fark,uygula:uygula,birlestir:birlestir,ayniMi:ayniMi,yaz:yaz,SAT:SAT};
if(typeof module!=="undefined") module.exports=window.NTK;
})();
