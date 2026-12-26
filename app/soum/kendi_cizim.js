/* SOUM-261226-KENDI-CIZIM (26.12.2026, Melih «a»): tekrarlayan pozlar için kendi çizimimiz. Sayım satırından (YF.cozumle) içten görünüş SVG'si üretir; Pencad raporu okununca aynı pozun
   Pencad çizimi ve fiyatıyla yan yana karşılaştırır, sonucu tk_cizim_kiyas tablosuna yazar. Bir tip en az 3 projede 10 pozda tutunca Pencad'siz kullanımı Melih'e sorulur.
   Teklife, Excel/PDF'e ve Pencad'e hiçbir şey yazmaz. */
(function(){
var DUZ=function(s){ return String(s==null?"":s).toLowerCase().replace(/ı/g,"i").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim(); };
var SAY=function(v){ var m=String(v==null?"":v).replace(/\s/g,"").match(/\d+(?:[.,]\d+)?/); return m?+m[0].replace(",","."):null; };
var RENK={"MEŞE":["#c08a4e","#6b4a22"],"ÇAM":["#d9a860","#7a5522"],"OKALIPTÜS":["#b9774f","#653a20"],"LAREX":["#cf9a5b","#744a1f"],"SAPELLI":["#9c5a3a","#54291a"],"MERANTI":["#a9654a","#5a2d1e"]};
/* menteşe yönü (içten): yazılmışsa o, yoksa sağ */
function yon(r){ var t=DUZ([r.tip,r.acilim,r.pnot].join(" ")); return /\bsol\b|gauche|\bleft\b|lh\b/.test(t)&&!/\bsag\b|droit|\bright\b/.test(t)?"sol":/\bsag\b|droit|\bright\b|rh\b/.test(t)?"sag":""; }
/* c: YF.cozumle sonucu; o:{agac,satine,panjur,menfez,kar,yon,ayna} */
function svg(c,o){ o=o||{}; var W=Math.round(c.w*1000), H=Math.round(c.h*1000), P=o.panjur?210:0, fs=Math.max(46,Math.min(110,(H+P)/26)), L=fs*3.4, U=fs*3.2, son=fs*.6, r=RENK[String(o.agac||"").split(" ")[0]]||RENK["ÇAM"], S=[], ayna=!!o.ayna;
  var kutu=function(x,y,w,h,f,s,k){ S.push('<rect x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" width="'+Math.max(0,w).toFixed(0)+'" height="'+Math.max(0,h).toFixed(0)+'" fill="'+f+'" stroke="'+(s||"#222")+'" stroke-width="'+(k||4)+'"/>'); }, cizgi=function(p,s,k){ S.push('<path d="'+p+'" fill="none" stroke="'+s+'" stroke-width="'+(k||5)+'"/>'); };
  var X=L, Y=U+P, cam=o.satine?"#e4f2f5":"#a9dcef";
  if(P) kutu(X,U,W,P,"#dddddd"); kutu(X,Y,W,H,r[0],"#222",6);
  var adet=0; c.b.forEach(function(z){ var a=z.alt?.04:0, x=z.x*1000, y=(z.y+(z.alt?a:0))*1000, w=z.w*1000, h=(z.h-(z.alt?a:0))*1000; if(!z.alt&&c.alt&&z.y+z.h<c.h-.005) h+=40; if(ayna) x=W-x-w; var sol=x<1, sag=x+w>W-1, ust=y<1, alt=y+h>H-1, kx0=X+x+(sol?38:20), kx1=X+x+w-(sag?38:20), ky0=Y+y+(ust?38:20), ky1=Y+y+h-(alt?46:20);
    if(z.t==="S"){ var b=28; if(kx1-kx0<=2*b||ky1-ky0<=2*b) return; kutu(kx0,ky0,kx1-kx0,ky1-ky0,r[0],"#222",3); kutu(kx0+b,ky0+b,kx1-kx0-2*b,ky1-ky0-2*b,cam); return; }
    var n=z.n, kw=(kx1-kx0)/n, prof=z.t==="K"?95:66; for(var i=0;i<n;i++){ adet++; var a0=kx0+i*kw, a1=a0+kw, g0=a0+prof, g1=a1-prof, h0=ky0+prof, h1=ky1-prof-(z.t==="K"?20:0); kutu(a0,ky0,kw,ky1-ky0,r[0],"#222",4); if(g1<=g0||h1<=h0) return; kutu(g0,h0,g1-g0,h1-h0,cam);
      if(o.kar&&z.t!=="K"){ var ky=Math.max(1,Math.round((h1-h0)/450)-1), q; for(q=1;q<=ky;q++) kutu(g0,h0+(h1-h0)*q/(ky+1)-12,g1-g0,24,r[0],"#222",2); }
      var my=(h0+h1)/2, mn=n===2?(i===0?"sol":"sag"):(ayna?(o.yon==="sol"?"sag":"sol"):(o.yon||"sag")), R="#d11a1a";
      if(z.t==="VAS"||z.t==="TOP") cizgi("M"+g0+" "+h1+"L"+(g0+g1)/2+" "+h0+"L"+g1+" "+h1,R); else { if(mn==="sag") cizgi("M"+g1+" "+h0+"L"+g0+" "+my+"L"+g1+" "+h1,R); else cizgi("M"+g0+" "+h0+"L"+g1+" "+my+"L"+g0+" "+h1,R); if(z.t==="CA"&&!(n===2&&i===(ayna?1:0))) cizgi("M"+g0+" "+h1+"L"+(g0+g1)/2+" "+h0+"L"+g1+" "+h1,R); }
      if(z.t==="VAS"||z.t==="TOP"){ kutu((a0+a1)/2-60,z.t==="TOP"?ky1-prof/2-9:ky0+prof/2-9,120,18,"#333","#333",1); } else if(n===1||i===(ayna?0:1)){ var kxx=mn==="sag"?a0+prof/2:a1-prof/2; kutu(kxx-8,my-25,16,50,"#333","#333",1); kutu(kxx-8,my,16,z.t==="K"?18:110,"#333","#333",1); if(z.t==="K") kutu(mn==="sag"?kxx:kxx-110,my-8,110,16,"#333","#333",1); } } });
  if(o.menfez) kutu(X+W/2-150,Y+8,300,20,"#eee","#222",3);
  /* ölçüler */
  var olcu=function(x0,y0,x1,y1,t,renk){ var yat=y0===y1; cizgi("M"+x0+" "+y0+"L"+x1+" "+y1,renk,4); [[x0,y0],[x1,y1]].forEach(function(p){ cizgi(yat?"M"+p[0]+" "+(p[1]-fs*.35)+"v"+fs*.7:"M"+(p[0]-fs*.35)+" "+p[1]+"h"+fs*.7,renk,4); }); var mx=(x0+x1)/2, my=(y0+y1)/2, g=String(t).length*fs*.56+fs*.3; S.push('<g transform="translate('+mx+' '+my+')'+(yat?"":" rotate(-90)")+'"><rect x="'+(-g/2)+'" y="'+(-fs*.55)+'" width="'+g+'" height="'+fs*1.1+'" fill="#fff"/><text text-anchor="middle" y="'+fs*.36+'" font-family="Arial" font-size="'+fs+'" fill="#111">'+t+'</text></g>'); };
  var kes=function(A){ return A.filter(function(v,i,a){ return a.findIndex(function(w){ return Math.abs(w-v)<3; })===i; }).sort(function(a,b){return a-b;}); };
  olcu(X,fs*.8,X+W,fs*.8,W,"#d11a1a"); var xs=[0,W]; c.b.forEach(function(z){ var x=z.x*1000,w=z.w*1000; if(ayna) x=W-x-w; xs.push(x,x+w); if(z.n===2) xs.push(x+w/2); }); xs=kes(xs); if(xs.length>2) for(var i=1;i<xs.length;i++) olcu(X+xs[i-1],fs*2.1,X+xs[i],fs*2.1,Math.round(xs[i]-xs[i-1]),"#1f5fa8");
  olcu(fs*.7,Y,fs*.7,Y+H,H,"#d11a1a"); var ys=[0,H]; c.b.forEach(function(z){ ys.push((z.y+(z.alt?.04:0))*1000); }); ys=kes(ys); if(ys.length>2) for(i=1;i<ys.length;i++) olcu(fs*2.2,Y+ys[i-1],fs*2.2,Y+ys[i],Math.round(ys[i]-ys[i-1]),"#1f5fa8");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+Math.round(L+W+son)+' '+Math.round(U+P+H+son)+'">'+S.join("")+'</svg>'; }
/* yapı özeti: kanat sayısı, sabit sayısı, açılım kümesi */
function yapi(c){ var k=c.b.filter(function(z){return z.t!=="S";}), A=k.map(function(z){ return z.t==="CA"?"ÇA":z.t==="VAS"||z.t==="TOP"?"V":"TA"; }); return {kanat:k.reduce(function(a,z){return a+z.n;},0),sabit:c.b.length-k.length,ac:A.filter(function(x,i){return A.indexOf(x)===i;}).sort().join("+")}; }
function yapiPc(g){ if(!g||g.kanat==null) return null; var m={"Tilt and turn window":"ÇA","Side Hung window":"TA","Tilt window":"V","Sash window":"G"}, A=(g.kl||[]).map(function(x){return m[x.en]||"?";}); return {kanat:g.kanat,sabit:g.sabitN||0,ac:A.filter(function(x,i){return A.indexOf(x)===i;}).sort().join("+")}; }
var oz=function(y){ return y.kanat+" kanat"+(y.ac?" "+y.ac:"")+(y.sabit?" + "+y.sabit+" sabit":""); };
function tip(s,c){ var k=c.b.filter(function(z){return z.t!=="S";}).map(function(z){return (z.t==="K"?"kapı":z.t==="CA"?"ÇA":z.t==="VAS"||z.t==="TOP"?"vasistas":"TA")+" "+z.n+"K";}), al=c.b.some(function(z){return z.alt;}), us=c.ust>0, y=c.b.filter(function(z){return z.t==="S"&&!z.alt&&!(us&&z.y===0&&z.w===c.w);}).length; return s+" "+(k.sort().join("+")||"sabit")+(y&&k.length?" + yan sabit"+(y>1?" "+y:""):!k.length&&y>1?" "+y:"")+(al?" + alt sabit":"")+(us?" + üst bölme":""); }
var KC={svg:svg,yapi:yapi,yapiPc:yapiPc,ozet:oz,tip:tip,yon:yon}; if(typeof module!=="undefined"&&module.exports){ module.exports=KC; return; } window.KC=KC;
/* veri adresi: <img> içinde çizilir */
KC.url=function(c,o){ return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg(c,o)); };
})();
