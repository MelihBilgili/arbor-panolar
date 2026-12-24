/* GIRIS-UST-ORTAK (16.10.2026, Melih): Giriş panosu ile MK Faaliyet formunun ÜST bloğu — tek kaynak.
   kod/giris_ust.js → app/giris_ust.js (`python kod\_deploy_page.py kod\giris_ust.js app/giris_ust.js`).
   İçerik: Sıkı Takip + Muhtemel > 500.000 tek tablo (+ Not) · Satış/Etüt DK1 grafik kartları · Sel-Arb cari ay kutuları ·
   cari ay fatura/ödeme/tahsilat kutuları. Kullanım: GRUST.render(kapElemanı,{sb, ekleyen:()=>"MB"}).
   Sel-Arb rakamları loadSelArb'ın (app) "Cari Ay €" alt satırlarıyla aynı formül (SELARB-CANLI-ALT, SELODEME-CARI/2).
   Yurt İçi notu RPC arb_so_not (satis_yorum.durum); YD notu satis_yd_akis.son_takip_notlari (YD formu tkCommitEntry ile aynı). */
(function(){
if(window.GRUST) return;
const AY=["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
const esc=s=>(s==null?"":String(s)).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>{ if(n==null||n==="") return ""; const v=Math.round(Number(n)); return isNaN(v)?"":v.toLocaleString("tr-TR"); };
const fdate=s=>{ const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||"")); return m?m[3]+"."+m[2]+"."+m[1].slice(2):""; };
const now=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Istanbul'}));
const p2=x=>String(x).padStart(2,"0");
const num=s=>{ if(s==null||s==="") return null; if(typeof s==="number") return s; const v=parseFloat(String(s).replace(/\./g,"").replace(",",".")); return isFinite(v)?v:null; };
const kK=v=>{ if(v==null) return ""; const a=Math.abs(v); if(a>=1e6) return (v/1e6).toLocaleString("tr-TR",{maximumFractionDigits:1})+" Mn"; if(a>=1e3) return Math.round(v/1e3).toLocaleString("tr-TR")+" B"; return Math.round(v).toLocaleString("tr-TR"); };
function tkLog(r){ const raw=r.son_takip_notlari; if(raw==null||raw==="") return [];
  try{ const v=JSON.parse(raw); if(Array.isArray(v)) return v.map(x=>({t:(x&&x.t)||"",e:(x&&x.e)||"",n:(x&&x.n)||"",g:(x&&x.g)||""})); }catch(e){}
  return [{t:r.son_takip_tarihi||"",e:"",n:String(raw),g:""}]; }
function tkSon(r){ return tkLog(r)[0]||{t:r.son_takip_tarihi||"",e:"",n:"",g:""}; }
let KUR=null;
async function kur(sb){ if(KUR) return KUR; let r={EUR:1}, ok=false;
  try{ const {data}=await sb.functions.invoke("arb-kur",{body:{}}); if(data&&data.ok&&data.rates){ Object.assign(r,data.rates); ok=true; } }catch(e){}
  if(!ok){ try{ const {data}=await sb.from("kur_son").select("para_birimi,oran"); (data||[]).forEach(k=>{ const v=Number(k.oran); if(v>0) r[k.para_birimi]=v; }); }catch(e){} }
  KUR=r; return r; }
function netEur(r,k){ if(r.net_tutar_eur!=null){ const d=Number(r.net_tutar_eur); if(isFinite(d)) return d; }
  const v=Number(r.net_tutar); if(!isFinite(v)) return null; const pb=r.para_birimi||'EUR'; if(pb==='EUR') return v; const x=k&&k[pb]; return x>0?v/x:null; }
/* GIRIS-YEKSEN-15 (09.11.2026, Melih): Giriş'te (o.grafik===true) tüm grafiklerin y ekseni %50 uzun; MK/CTP aynı */
let YK=1;
function spark(pts,opt){
  opt=opt||{}; const W=Math.round(244*(opt.wK||1)) /* MK-SAG-DAR: opt.wK */,H=Math.round(54*YK)+24,L=40,R=6,T=8,B=16, birim=opt.birim||" €";
  const vs=pts.filter(p=>p.y!=null).map(p=>p.y);
  if(!vs.length) return '<div class="gru-muted">Veri yok</div>';
  let mn=Math.min(0,Math.min.apply(null,vs)), mx=Math.max.apply(null,vs); if(mx===mn) mx=mn+1;
  const n=pts.length, iw=W-L-R, X=i=>L+(n<=1?iw/2:i*iw/(n-1)), Y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn));
  const tt=p=>esc(p.x+": "+(p.y==null?"—":Math.round(p.y).toLocaleString("tr-TR")+birim));
  let g=`<line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" class="gru-ax"/><line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" class="gru-ax"/>`
    +`<text x="${L-3}" y="${T+7}" class="gru-yl">${esc(kK(mx))}</text><text x="${L-3}" y="${H-B}" class="gru-yl">${esc(kK(mn))}</text>`;
  let d=""; pts.forEach((p,i)=>{ if(p.y==null) return; d+=(d?"L":"M")+X(i).toFixed(1)+" "+Y(p.y).toFixed(1); });
  g+=`<path d="${d}" class="gru-ln"/>`;
  pts.forEach((p,i)=>{ if(p.y==null) return; g+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${p.cur?3.6:2.2}" class="${p.cur?'gru-dc':'gru-d'}"><title>${tt(p)}</title></circle>`; });
  g+=`<text x="${X(0)}" y="${H-3}" class="gru-xl" text-anchor="start">${esc(pts[0].x)}</text><text x="${X(n-1)}" y="${H-3}" class="gru-xl" text-anchor="end">${esc(pts[n-1].x)}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="gru-svg">${g}</svg>`;
}
/* GIRIS-GRAFIK-KUTU (23.10.2026, Melih): Giriş'te Sel-Arb ve cari ay kutularına grafik — Sel-Arb: ay sonu donmuş değerler
   (sel_arb_ozet + sel_arb_snapshot, alacaklı tarihler) + Cari nokta (turuncu) çizgi; cari ay kutuları: son 12 ay aylık toplam çubuk (bu ay turuncu).
   Yalnız o.grafik=true (Giriş); MK Faaliyet / CTP eski kutular. */
function bars(pts,opt){
  opt=opt||{}; const W=244,H=Math.round(54*YK)+24,L=40,R=6,T=8,B=16, birim=opt.birim||" €";
  const vs=pts.map(p=>p.y||0); if(!pts.length||!vs.some(v=>v)) return '<div class="gru-muted">Veri yok</div>';
  let mn=Math.min(0,Math.min.apply(null,vs)), mx=Math.max.apply(null,vs); if(mx===mn) mx=mn+1;
  const n=pts.length, iw=W-L-R, bw=iw/n, Y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn));
  let g=`<line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" class="gru-ax"/><line x1="${L}" y1="${Y(0)}" x2="${W-R}" y2="${Y(0)}" class="gru-ax"/>`
    +`<text x="${L-3}" y="${T+7}" class="gru-yl">${esc(kK(mx))}</text><text x="${L-3}" y="${H-B}" class="gru-yl">${esc(kK(mn))}</text>`;
  pts.forEach((p,i)=>{ const v=p.y||0, y0=Y(0), y1=Y(v), x=L+i*bw+bw*0.15;
    g+=`<rect x="${x.toFixed(1)}" y="${Math.min(y0,y1).toFixed(1)}" width="${(bw*0.7).toFixed(1)}" height="${Math.max(0.8,Math.abs(y1-y0)).toFixed(1)}" class="${p.cur?'gru-dc':'gru-b'}"><title>${esc(p.x+": "+Number(v).toLocaleString("tr-TR",{maximumFractionDigits:0})+birim)}</title></rect>`; });
  g+=`<text x="${L}" y="${H-3}" class="gru-xl" text-anchor="start">${esc(pts[0].x)}</text><text x="${W-R}" y="${H-3}" class="gru-xl" text-anchor="end">${esc(pts[n-1].x)}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="gru-svg">${g}</svg>`;
}
/* MK-GRAFIK-BIRLES (29.10.2026, Melih): MK formu ve Giriş panosunda birden çok seri tek grafikte ayrı renkli çizgilerle (GIRIS-GRAFIK-BIRLES) */
const MRENK=["#2e6da4","#e07b00","#0a6b57","#b23a2e"];
/* GRAFIK-AY-DETAY (10.12.2026, Melih): grafik lejantındaki maddeye (ve tek serili kartın başlığına) tıklayınca o kalemin
   ilgili ay içindeki değişikliklerinin ayrıntısı açılır; varsayılan cari ay, ◂ ▸ ile önceki aylar. Giriş + MK + CTP (tek kaynak). */
const DET={}; let DSEQ=0;
const detK=(ad,f,def)=>{ const k="gd"+(++DSEQ); DET[k]={ad,f,def}; return k; }; /* def: varsayılan ay (yoksa cari ay) */
const AYT=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const curAy=()=>{ const t=now(); return t.getFullYear()+"-"+p2(t.getMonth()+1); };
const ayKay=(a,n)=>{ const d=new Date(+a.slice(0,4),+a.slice(5,7)-1+n,1); return d.getFullYear()+"-"+p2(d.getMonth()+1); };
const ayBS=a=>[a+"-01",ayKay(a,1)+"-01"];
const ayAd=a=>AYT[+a.slice(5,7)-1]+" "+a.slice(0,4);
const e2=v=>(v==null||v==="")?"":Number(v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
const pAy=(pts,ay)=>{ const L=ay.slice(5,7)+"."+ay.slice(2,4), z=(pts||[]).find(q=>String(q.x).slice(0,5)===L); return z&&z.y!=null?Number(z.y):null; };
const degH=(pts,ay,fm)=>{ const a=pAy(pts,ayKay(ay,-1)), b=pAy(pts,ay); if(a==null&&b==null) return ""; return `Önceki ay: <b>${esc(fm(a))}</b> → ${ay===curAy()?"Cari":"Bu ay"}: <b>${esc(fm(b))}</b>`+(a!=null&&b!=null?` · Değişim: <b>${esc(fm(b-a))}</b>`:""); };
function detHtml(R){ R=R||{}; const K=R.kol||[], S=R.sat||[];
  const td=(v,i,st)=>`<td class="${K[i]&&K[i].n?'n':''}${K[i]&&K[i].w?' w':''}"${st||''} title="${esc(v)}">${esc(v==null?"":v)}</td>`;
  return (R.ozet?`<div class="gru-det-o">${R.ozet}</div>`:"")
    +(S.length?`<div class="gru-det-t"><table class="grt"><thead><tr>${K.map(c=>`<th${c.n?' class="n"':''}>${esc(c.b)}</th>`).join("")}</tr></thead><tbody>${S.map(r=>`<tr>${r.map((v,i)=>td(v,i)).join("")}</tr>`).join("")}</tbody>${R.top?`<tfoot><tr>${R.top.map((v,i)=>td(v,i,' style="font-weight:700;border-top:1px solid #9fb3c8"')).join("")}</tr></tfoot>`:""}</table></div>`
      :`<div class="gru-muted" style="margin-top:6px">${esc(R.bos||"Bu ay için kayıt yok")}</div>`)
    +(R.not?`<div class="gru-muted" style="margin-top:6px;font-size:11px">${esc(R.not)}</div>`:""); }
function detAc(k,ay){ const D=DET[k]; if(!D) return; ay=ay||(typeof D.def==="function"?D.def():D.def)||curAy();
  let ov=document.getElementById("gru-det"); if(ov) ov.remove();
  ov=document.createElement("div"); ov.id="gru-det"; ov.className="gru-det-ov";
  ov.innerHTML=`<div class="gru gru-det"><div class="gru-det-h"><button class="gru-det-n" data-n="-1" title="Önceki ay">◂</button><b>${esc(D.ad)} — ${esc(ayAd(ay))}</b><button class="gru-det-n" data-n="1" title="Sonraki ay"${ay>=curAy()?" disabled":""}>▸</button><span style="flex:1"></span><button class="gru-det-x" title="Kapat">✕</button></div><div class="gru-det-b"><div class="gru-muted">Yükleniyor…</div></div></div>`;
  document.body.appendChild(ov);
  ov.onclick=e=>{ if(e.target===ov||e.target.closest(".gru-det-x")){ ov.remove(); return; } const n=e.target.closest(".gru-det-n"); if(n&&!n.disabled) detAc(k,ayKay(ay,+n.dataset.n)); };
  const b=ov.querySelector(".gru-det-b");
  Promise.resolve().then(()=>D.f(ay)).then(R=>{ if(document.body.contains(ov)) b.innerHTML=detHtml(R); })
    .catch(e=>{ b.innerHTML='<div style="color:#b23a2e">Yüklenemedi: '+esc((e&&e.message)||e)+'</div>'; }); }
const evr=r=>r.tutar_eur!=null?Number(r.tutar_eur)||0:((r.para_birimi||"EUR")==="EUR"?Number(r.tutar)||0:0);
const tPB=r=>e2(r.tutar)+" "+(r.para_birimi||"EUR");
const FTKOL=[{b:"Tarih"},{b:"Ft No"},{b:"Projeler",w:1},{b:"YD Birim"},{b:"Tutar",n:1},{b:"Tutar €",n:1}];
const ftSat=r=>[fdate(r.tarih),r.ft_no||"",r.projeler||"",r.yd_birim||"",tPB(r),e2(evr(r))];
const ODKOL=[{b:"Ödeme Tarihi"},{b:"Gönderen Banka"},{b:"Alıcı Banka"},{b:"YD Birim"},{b:"Tutar",n:1},{b:"Tutar €",n:1}];
const odSat=r=>[fdate(r.odeme_tarihi),r.gonderen_banka||"",r.alici_banka||"",r.yd_birim||"",tPB(r),e2(evr(r))];
const topE=(L,n)=>{ const a=Array(n).fill(""); a[0]="Toplam"; a[n-1]=e2(L.reduce((x,r)=>x+evr(r),0)); return a; };
function multi(S,opt){
  /* SELARB-FT-SAG (09.11.2026): s.sag=true olan seri kendi ölçeğiyle sağ eksende (küçük değerler düz çizgi görünmesin); s.renk seri rengi */
  opt=opt||{}; const anySag=S.some(s=>s.sag), W=Math.round((330+(anySag?34:0))*(opt.wK||1)) /* MK-SEL-GENIS: opt.wK genişlik katı */,H=Math.round(72*YK*(opt.hK||1))+24+(opt.hEk||0) /* GIRIS-PRJ-YUKSEK: opt.hK yükseklik katı · GRAFIK-ESIT-BOY: opt.hEk ek px (lejant satırı farkı) */,L=40,R=anySag?40:6,T=8,B=16, birim=opt.birim||" €";
  const vs=[], vR=[]; S.forEach(s=>{ if(s.gizli) return; s.pts.forEach(p=>{ if(p.y!=null) (s.sag?vR:vs).push(p.y); }); }); /* GIRIS-MUHT-GIZLI (14.12.2026, Melih): gizli seri ölçeğe, çizgiye ve lejanta girmez; yalnız noktaya tıklayınca açılan bilgide görünür */
  if(!vs.length&&vR.length){ vR.forEach(v=>vs.push(v)); }
  if(!vs.length) return '<div class="gru-muted">Veri yok</div>';
  let mn=opt.oto?Math.floor(Math.min.apply(null,vs))-2:Math.min(0,Math.min.apply(null,vs)) /* GIRIS-ISK-GRAFIK: opt.oto eksen 0'dan başlamaz */, mx=opt.oto?Math.ceil(Math.max.apply(null,vs))+2:Math.max.apply(null,vs); if(mx===mn) mx=mn+1;
  let mnR=vR.length?Math.min(0,Math.min.apply(null,vR)):0, mxR=vR.length?Math.max.apply(null,vR):1; if(mxR===mnR) mxR=mnR+1;
  const n=Math.max.apply(null,S.map(s=>s.pts.length)), iw=W-L-R, X=i=>L+(n<=1?iw/2:i*iw/(n-1)), Y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn)), YR=v=>T+(H-T-B)*(1-(v-mnR)/(mxR-mnR));
  let g=(vR.length?`<line x1="${W-R}" y1="${T}" x2="${W-R}" y2="${H-B}" class="gru-ax"/><text x="${W-R+3}" y="${T+7}" class="gru-yl" style="text-anchor:start">${esc(kK(mxR))}</text><text x="${W-R+3}" y="${H-B}" class="gru-yl" style="text-anchor:start">${esc(kK(mnR))}</text>`:"")+`<line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" class="gru-ax"/><line x1="${L}" y1="${Y(Math.max(mn,0)).toFixed(1)}" x2="${W-R}" y2="${Y(Math.max(mn,0)).toFixed(1)}" class="gru-ax"/>`
    +`<text x="${L-3}" y="${T+7}" class="gru-yl">${esc(kK(mx))}</text><text x="${L-3}" y="${H-B}" class="gru-yl">${esc(kK(mn))}</text>`;
  S.forEach((s,k)=>{ const c=s.renk||MRENK[k%MRENK.length], Yf=(s.sag&&vR.length&&vs!==vR)?YR:Y; let d="";
    s.pts.forEach((p,i)=>{ if(p.y==null) return; d+=(d?"L":"M")+X(i).toFixed(1)+" "+Yf(p.y).toFixed(1); });
    if(!s.gizli) g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.6"${s.kesik?' stroke-dasharray="4 3"':''}/>`; /* GIRIS-PRJ-TEK-GRAFIK: kesik çizgi */
    s.pts.forEach((p,i)=>{ if(p.y==null) return; g+=`<circle cx="${X(i).toFixed(1)}" cy="${Yf(p.y).toFixed(1)}" r="${s.gizli?0:(p.cur?3.4:2)}" fill="${c}"${s.gizli?' fill-opacity="0"':''}><title>${esc(s.ad+" · "+p.x+": "+(opt.dec?Number(p.y).toLocaleString("tr-TR",{maximumFractionDigits:opt.dec}):Math.round(p.y).toLocaleString("tr-TR"))+birim) /* GIRIS-EK-SATIR: opt.dec ondalık */}</title></circle>`; }); });
  const P=S[0].pts; g+=`<text x="${X(0)}" y="${H-3}" class="gru-xl" text-anchor="start">${esc(P[0].x)}</text><text x="${X(n-1)}" y="${H-3}" class="gru-xl" text-anchor="end">${esc(P[P.length-1].x)}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="gru-svg">${g}</svg>`;
}
function mkart(baslik,S,vals,fmt,opt){
  return `<div class="gru-card gru-mk"><div class="gru-ct">${esc(baslik)}</div>`
    +S.map((s,k)=>s.gizli?"":`<div class="gru-ml${s.det?' gru-mlk':''}"${s.det?` data-det="${s.det}" title="Tıklayın: ay içindeki değişikliklerin ayrıntısı"`:''}><span class="gru-mn" style="${s.kesik?`background:none;border-top:2px dashed ${s.renk||MRENK[k%MRENK.length]};height:0`:`background:${s.renk||MRENK[k%MRENK.length]}`}"></span>${esc(s.ad)}${s.sag?' <span style="color:#7b8794">(sağ eksen)</span>':''}: <b>${fmt(vals[k])}</b>${s.ek?` <span class="gru-muted">${s.ek}</span>`:''}</div>`).join("")
    +multi(S,opt)+`</div>`;
}
const CSS=`
.gru-ml{font-size:11.5px;color:#4a5a6a;line-height:16px}.gru-ml b{color:#16324f}.gru-mn{display:inline-block;width:10px;height:3px;border-radius:2px;margin:0 5px 3px 0;vertical-align:middle}
.gru{font-size:12.5px;color:#16324f}
.gru-mlk{cursor:pointer;border-radius:3px}.gru-mlk:hover{background:#eef5ff;text-decoration:underline} /* GRAFIK-AY-DETAY */
.gru-det-ov{position:fixed;inset:0;background:rgba(10,25,45,.35);z-index:99980;display:flex;align-items:center;justify-content:center}
.gru-det{background:#fff;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);width:min(1000px,95vw);max-height:86vh;display:flex;flex-direction:column;padding:10px 14px}
.gru-det-h{display:flex;align-items:center;gap:8px;font-size:13.5px;margin-bottom:6px}
.gru-det-n,.gru-det-x{border:1px solid #9fb3c8;background:#fff;border-radius:5px;cursor:pointer;padding:1px 9px;font:inherit;color:#16324f}.gru-det-n:disabled{opacity:.35;cursor:default}
.gru-det-b{overflow:auto;min-height:60px}.gru-det-o{margin:2px 0 8px;line-height:18px}.gru-det .grt tfoot td{background:#f6f9fc}
.gru-svg{cursor:pointer}.gru-pop{position:fixed;z-index:9999;background:#fff;border:1px solid #9fb3c8;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:5px 9px;font-size:12px;color:#16324f;white-space:nowrap;pointer-events:none}
.gru h3.gru-h{margin:16px 0 6px;font-size:13.5px;font-weight:700;color:#16324f}
.gru details.gru-bant{border:1px solid #dfe5ec;border-radius:6px;margin:12px 0 6px;background:#fff}.gru details.gru-bant>summary{cursor:pointer;list-style:none;padding:5px 10px;background:#f6f9fc;border-radius:6px}.gru details.gru-bant>summary::-webkit-details-marker{display:none}.gru details.gru-bant>summary h3.gru-h{margin:0;display:inline}.gru details.gru-bant>summary h3.gru-h::before{content:"▸ ";color:#5a6b7d}.gru details.gru-bant[open]>summary{border-bottom:1px solid #e6ebf1;border-radius:6px 6px 0 0}.gru details.gru-bant[open]>summary h3.gru-h::before{content:"▾ "}.gru details.gru-bant>.gru-sc,.gru details.gru-bant>.gru-muted{margin:6px 8px 8px} /* GIRIS-SIKI-BANT */
.gru-muted{color:#7b8794;font-weight:400}
.gru .gru-sc{overflow-x:auto;max-height:none}
.gru table.grt{border-collapse:collapse;font-size:11.5px;width:auto;min-width:0;display:table;background:#fff}
.gru table.grt th,.gru table.grt td{padding:2px 7px;border-bottom:1px solid #eef1f5;white-space:nowrap;line-height:16px;text-align:left;vertical-align:middle}
.gru table.grt thead th{background:#16324f;color:#fff;font-weight:600;font-size:11px;position:static;border-bottom:0}
.gru table.grt td.n,.gru table.grt th.n{text-align:right;font-variant-numeric:tabular-nums}
.gru table.grt td.w{max-width:46ch;overflow:hidden;text-overflow:ellipsis}
.gru table.grt td.w2{max-width:92ch;overflow:hidden;text-overflow:ellipsis} /* GIRIS-BOLGE-YOK (21.10.2026): Bölge sütunu kalktı, Takip Notu iki kat geniş */
.gru table.grt tr.gru-ayr td{border-top:2px solid #6f8cab}
.gru-nb{font-size:11px;padding:0 7px;border:1px solid #2e6da4;border-radius:4px;background:#fff;color:#2e6da4;cursor:pointer;line-height:16px}.gru-nb:hover{background:#eef5ff}
.gru-cards{display:flex;flex-wrap:wrap;gap:10px}
.gru-card{border:1px solid #dfe5ec;border-radius:8px;background:#fff;padding:6px 8px 2px}
.gru-ct{font-size:11.5px;color:#4a5a6a}.gru-cv{font-size:15px;font-weight:700;margin:1px 0 2px;color:#16324f}
.gru-svg{display:block}.gru-ax{stroke:#cfd8e2;stroke-width:1}.gru-ln{fill:none;stroke:#2e6da4;stroke-width:1.6}
.gru-d{fill:#2e6da4}.gru-dc{fill:#e07b00}.gru-b{fill:#7aa3c9}
.gru-yl{font-size:8.5px;fill:#7b8794;text-anchor:end}.gru-xl{font-size:8.5px;fill:#7b8794}
.gru-boxes{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 4px}
.gru-box{border:1px solid #c9d6e3;border-left:4px solid #2e6da4;border-radius:6px;background:#f6f9fc;padding:5px 12px;min-width:150px}
.gru-box3{flex:1 1 0;min-width:200px}
.gru-box.gru-gr{border-left-color:#0a6b57;background:#f3faf7}
.gru-graf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 4px;align-items:start}
.gru-graf>.gru-g,.gru-graf>.gru-s,.gru-graf>.gru-c,.gru-graf .gru-cards,.gru-graf .gru-boxes{display:contents}
.gru-graf .gru-h{grid-column:1/-1;margin-bottom:0}
.gru-graf .gru-card,.gru-graf .gru-box{min-width:0;margin:0}
.gru-graf .gru-svg{max-width:100%;height:auto}
@media (min-width:1100px){.gru-giris .gru-graf{grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,.75fr);grid-template-rows:auto min-content 1fr}.gru-giris .gru-graf .gru-h{grid-row:1}.gru-giris .gru-o-prj{grid-column:1;grid-row:2/span 2}.gru-giris .gru-o-sel{grid-column:2;grid-row:2/span 2}.gru-giris .gru-o-cari{grid-column:3;grid-row:2/span 2}.gru-giris .gru-o-etut{grid-column:4;grid-row:2}.gru-giris .gru-o-isk{grid-column:4;grid-row:3}} /* GIRIS-4SUTUN (23.11.2026, Melih): Giriş'te Etüt DK1 ve Baz İskonto 4. sütunda üst üste */
.gru-ek{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:10px 0 4px;align-items:stretch} /* GIRIS-EK-SATIR */
.gru-ek .gru-card{min-width:0;margin:0}.gru-ek .gru-svg{max-width:100%;height:auto}
@media (max-width:1100px){.gru-ek{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:560px){.gru-ek{grid-template-columns:minmax(0,1fr)}}
@media (max-width:900px){.gru-graf{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.gru-graf{grid-template-columns:minmax(0,1fr)}}`;
function css(){ if(document.getElementById("gru-css")) return; const st=document.createElement("style"); st.id="gru-css"; st.textContent=CSS; document.head.appendChild(st); }

/* ---- Satış tablosu + grafikler ---- */
async function satis(o,elT,elG){
  const sb=o.sb;
  const [sy,yd,sk,ic,dk,bl,ur]=await Promise.all([
    o.grafik==="mk"?Promise.resolve({data:[]}):sb.from("satis_yorum").select("*").eq("kaynak","SO").eq("aktif",true), /* GIRIS-MK-YI: MK formunda Yurt İçi yok */
    sb.from("satis_yd_akis").select("*"),
    sb.from("yd_siki_takip").select("blok,proje,musteri").eq("aktif",true), /* SIKI-AKTIF-GIRIS (19.10.2026): çıkarılanlar Giriş'te görünmesin */
    sb.from("icmal_satir").select("donem,is_total,so_alinan_eur,so_muht_eur,fa_alinan_eur,fy2_alinan_eur,fa_muht_eur,fy2_muht_eur,fr_isk_pct,dig_isk_pct"),
    sb.from("etut_dk").select("erp_damga,tarih,created_at,dk1,dk2,dk3,dk4,yurt_ici,proje,part,tur,kisi1,kisi2,adet"),
    o.grafik==="mk"?Promise.resolve({data:[]}):sb.from("fiyat_parametre_log").select("gecerli_baslangic,fransa_deger,diger_deger").eq("anahtar","baz_iskonto").order("gecerli_baslangic",{ascending:true}) /* GIRIS-ISK-GRAFIK */,
    o.grafik===true||o.bolum==="ctp"?sb.rpc("arb_uretim_deger_ay"):Promise.resolve({data:[]}) /* GIRIS-URETIM-CIZGI */
  ]);
  const k=await kur(sb);
  const soR=(sy&&!sy.error&&sy.data)||[], ydR=(yd&&!yd.error&&yd.data)||[], skR=(sk&&!sk.error&&sk.data)||[];
  const kn=s=>String(s==null?"":s).replace(/\s+/g," ").trim().toLocaleLowerCase("tr").replace(/ı/g,"i").normalize("NFD").replace(/[̀-ͯ]/g,"");
  const skSet=new Set(skR.map(x=>x.blok+"|"+kn(x.proje)+"|"+kn(x.musteri)));
  const bolge=b=>b==='YD1'?'Yurt Dışı 1':(b==='YD2'?'Yurt Dışı 2':b);
  const tutar=r=>r.net_tutar==null||r.net_tutar===""?"":money(r.net_tutar)+" "+(r.para_birimi||"EUR");
  const siki=ydR.filter(r=>(r.durum==="Teklif Teslim Edildi"||r.durum==="Takip Bekleniyor")&&skSet.has(r.blok+"|"+kn(r.proje)+"|"+kn(r.musteri)))
    .sort((a,b)=>String(a.teklif_teslim_tarihi||'9999').localeCompare(String(b.teklif_teslim_tarihi||'9999')));
  const TH=`<thead><tr><th>Proje</th><th>Müşteri</th><th>Teklif Teslim</th><th class="n">Net Tutar</th><th>Takip Tarihi</th><th>Görevli</th><th>Takip Notu</th><th></th></tr></thead>`;
  const ydS=(r,c)=>{ const l=tkSon(r); return `<tr${c?' class="'+c+'"':''}><td class="w" title="${esc(r.proje)}">${esc(r.proje)}</td><td class="w" title="${esc(r.musteri)}">${esc(r.musteri)}</td><td>${fdate(r.teklif_teslim_tarihi)}</td><td class="n">${esc(tutar(r))}</td><td>${l.t?fdate(l.t):""}</td><td>${esc(l.g||"")}</td><td class="w2" title="${esc(l.n||"")}">${esc(l.n||"")}</td><td><button class="gru-nb" data-k="yd" data-id="${r.id}" title="Takip notu ekle (${esc(r.blok)} formuna yazılır)">+ Not</button></td></tr>`; };
  const soS=(r,c)=>`<tr${c?' class="'+c+'"':''}><td class="w" title="${esc(r.proje)}">${esc(r.proje)}</td><td class="w" title="${esc(r.musteri)}">${esc(r.musteri)}</td><td></td><td class="n">${esc(money(r.net_eur)+" EUR")}</td><td></td><td></td><td class="w2" title="${esc(r.durum||"")}">${esc(r.durum||"")}</td><td><button class="gru-nb" data-k="so" data-id="${r.id}" title="Durum notu (Yurt İçi Satış formuna yazılır)">+ Not</button></td></tr>`;
  const SINIR=500000;
  const muh=ydR.filter(r=>r.durum==='Muhtemel'&&Number(r.net_tutar)>SINIR).map(r=>({e:netEur(r,k),r,t:"yd"}))
    .concat(soR.filter(r=>/^muht/i.test(r.statu||"")&&Number(r.net_eur)>SINIR).map(r=>({e:Number(r.net_eur),r,t:"so"})))
    .sort((a,b)=>(Number(b.e)||0)-(Number(a.e)||0));
  if(o.bolum==="ctp") siki.length=0; /* CTP-FAALIYET: yalnız Muhtemel > 500.000 */
  if(typeof o.sikiCb==="function"&&o.bolum!=="ctp"){ try{ o.sikiCb(siki.map(r=>{ const l=tkSon(r); return {id:r.id,proje:r.proje,musteri:r.musteri,blok:r.blok,t:l.t||"",n:l.n||""}; })); }catch(_){} } /* MK-SIKI-5IS (04.12.2026, Melih): MK formu Güncelle şartı — her Sıkı Takip satırında son 5 iş günü içinde takip notu */
  /* CTP-ALINAN-75 (14.11.2026, Melih): CTP'de Muhtemel > 500.000 yerine Alınan > 75.000 € (YD Kazandık + Yurt İçi Alındı, EUR) */
  const SO_ERP={}; /* SO-ADET-SUTUN (02.12.2026, Melih): Yurt İçi adet boşsa ERP'den (so_erp_esle → v_so_erp_adet, numune/detay/örnek daire hariç) */
  if(o.bolum==="ctp"){ try{ const ev=await sb.from("v_so_erp_adet").select("so_proje,erp_adet"); ((ev&&ev.data)||[]).forEach(x=>{ if(x.erp_adet) SO_ERP[kn(x.so_proje)]=x.erp_adet; }); }catch(e){} }
  if(o.bolum==="ctp"){ muh.length=0; const AL=75000;
    ydR.filter(r=>(r.blok==='YD1'||r.blok==='YD2')&&r.durum==='Kazandık').forEach(r=>{ const e=netEur(r,k); if(e!=null&&e>AL) muh.push({e,r,t:"yd"}); });
    soR.filter(r=>/^al/i.test(r.statu||"")&&Number(r.net_eur)>AL).forEach(r=>muh.push({e:Number(r.net_eur),r,t:"so"}));
    muh.sort((a,b)=>(Number(b.e)||0)-(Number(a.e)||0)); }
  /* CTP-ALINAN-SUTUN (14.11.2026, Melih): CTP Alınan tablosunda Müşteri…Görevli yerine YD satış formunun 8·9·10·15. sütunları (Adet · Ürün Tipi/Serisi · Kemer/Karolaj · Ağaç); Yurt İçi satırlarında bu alanlar yok (boş) */
  const ctpTH=`<thead><tr><th>Proje</th><th class="n">Adet</th><th>Ürün Tipi / Serisi</th><th>Kemer/Karolaj</th><th>Ağaç</th></tr></thead>`; /* CTP-NOT-YOK (02.12.2026, Melih): CTP Alınan > 75.000 €'da Takip Notu ve + Not sütunları yok */
  const ctpYd=r=>{ const l=tkSon(r); return `<tr><td class="w" title="${esc(r.proje)}">${esc(r.proje)}</td><td class="n">${esc(r.adet==null?"":r.adet)}</td><td>${esc(r.urun_tipi_serisi||"")}</td><td>${esc(r.kemer_karolaj||"")}</td><td>${esc(r.agac||"")}</td></tr>`; };
  const ctpSo=r=>{ const ad=(r.adet!=null&&r.adet!=="")?r.adet:(SO_ERP[kn(r.proje)]||""); return `<tr><td class="w" title="${esc(r.proje)}">${esc(r.proje)}</td><td class="n">${esc(ad)}</td><td>${esc(r.urun_tipi_serisi||"")}</td><td>${esc(r.kemer_karolaj||"")}</td><td>${esc(r.agac||"")}</td></tr>`; }; /* SO-ADET-SUTUN */
  const body=o.bolum==="ctp"?muh.map(x=>x.t==="yd"?ctpYd(x.r):ctpSo(x.r)).join(""):siki.map(r=>ydS(r)).join("")+muh.map((x,i)=>{ const c=(i===0&&siki.length)?"gru-ayr":""; return x.t==="yd"?ydS(x.r,c):soS(x.r,c); }).join("");
  const by={yd:{},so:{}}; ydR.forEach(r=>by.yd[r.id]=r); soR.forEach(r=>by.so[r.id]=r);
  /* GIRIS-SIKI-BANT (24.11.2026, Melih): Giriş panosunda (o.grafik===true) Sıkı Takip + Muhtemel tablosu açılır bant (kapalı başlar, yeniden çizimde açık/kapalı korunur); MK/CTP'de değişmez */
  const sikiBant=o.grafik===true, sikiAcik=sikiBant&&!!elT.querySelector("details.gru-bant[open]");
  elT.innerHTML=(sikiBant?'<details class="gru-bant"'+(sikiAcik?' open':'')+'><summary>':'')+(o.bolum==="ctp"?`<h3 class="gru-h">Alınan &gt; 75.000 € <span class="gru-muted">(${muh.length})</span></h3>`:`<h3 class="gru-h">Sıkı Takip Edilecekler <span class="gru-muted">(${siki.length})</span> ve Muhtemel &gt; 500.000 <span class="gru-muted">(${muh.length})</span></h3>`)+(sikiBant?'</summary>':'')
    +(body?`<div class="gru-sc"><table class="grt">${o.bolum==="ctp"?ctpTH:TH}<tbody>${body}</tbody></table></div>`:'<div class="gru-muted">Kayıt yok</div>')+(sikiBant?'</details>':'');
  elT.querySelectorAll(".gru-nb").forEach(b=>b.onclick=()=>notAc(o,b.dataset.k,by[b.dataset.k][Number(b.dataset.id)],()=>satis(o,elT,elG)));
  /* grafikler: İcmal son 12 ay + Satış cari durum; Etüt DK1 */
  /* GIRIS-IKI-YIL (18.11.2026, Melih): Giriş'te (o.grafik===true) grafikler son 2 yılı gösterir (24 ay + cari); MK/CTP 12 ay */
  const NA=o.grafik===true?24:12, BAS=o.grafik===true?"son 2 yıl":"son 12 ay";
  const today=now(); today.setHours(0,0,0,0);
  const sum=(a,f)=>a.reduce((s,r)=>s+(Number(f(r))||0),0);
  const cur={so_m:sum(soR.filter(r=>/^muht/i.test(r.statu||"")),r=>r.net_eur), so_a:sum(soR.filter(r=>/^al/i.test(r.statu||"")),r=>r.net_eur),
    yd_m:sum(ydR.filter(r=>(r.blok==='YD1'||r.blok==='YD2')&&r.durum==='Muhtemel'),r=>netEur(r,k)), yd_a:sum(ydR.filter(r=>(r.blok==='YD1'||r.blok==='YD2')&&r.durum==='Kazandık'),r=>netEur(r,k))};
  const icBy={}; ((ic&&!ic.error&&ic.data)||[]).forEach(r=>{ if(!r.is_total&&/^\d{2}\.\d{2}$/.test(String(r.donem||""))) icBy[r.donem]=r; });
  /* GIRIS-SATIS-ILK (14.12.2026, Melih): Giriş'te Prj (satış) grafiği İcmal'deki ilk dolu aydan başlar; Etüt DK1 ve Baz İskonto son 2 yıl kalır */
  let NS=o.grafik==="mk"?24:NA; /* MK-PRJ-IKI-YIL (24.12.2026, Melih): MK formunda ilk grafik (Yurt Dışı Prj) 24 ay + cari; diğerleri 12 ay */ if(o.grafik===true){ const ilkD=Object.keys(icBy).filter(d=>{ const r=icBy[d]; return [r.so_alinan_eur,r.so_muht_eur,r.fa_alinan_eur,r.fy2_alinan_eur,r.fa_muht_eur,r.fy2_muht_eur].some(v=>num(v)!=null); }).map(d=>new Date(2000+ +d.slice(3,5),+d.slice(0,2)-1,1)).sort((a,b)=>a-b)[0];
    if(ilkD){ const m=(today.getFullYear()-ilkD.getFullYear())*12+today.getMonth()-ilkD.getMonth(); if(m>NS) NS=m; } }
  const lbl=d=>p2(d.getMonth()+1)+"."+String(d.getFullYear()).slice(2);
  const ser=[];
  for(let i=NS;i>=1;i--){ const d=new Date(today.getFullYear(),today.getMonth()-i,1), r=icBy[lbl(d)];
    if(!r){ ser.push({x:lbl(d)}); continue; }
    const fa_a=num(r.fa_alinan_eur), f2a=num(r.fy2_alinan_eur), fa_m=num(r.fa_muht_eur), f2m=num(r.fy2_muht_eur);
    ser.push({x:lbl(d),so_m:num(r.so_muht_eur),so_a:num(r.so_alinan_eur),yd_a:(fa_a==null&&f2a==null)?null:(fa_a||0)+(f2a||0),yd_m:(fa_m==null&&f2m==null)?null:(fa_m||0)+(f2m||0)}); }
  ser.push({x:lbl(today)+" (cari)",cur:true,so_m:cur.so_m,so_a:cur.so_a,yd_a:cur.yd_a,yd_m:cur.yd_m});
  ser.forEach(s=>{ s.top_a=(s.so_a==null&&s.yd_a==null)?null:(s.so_a||0)+(s.yd_a||0); s.top_m=(s.so_m==null&&s.yd_m==null)?null:(s.so_m||0)+(s.yd_m||0); });
  /* GIRIS-URETIM-CIZGI (16.12.2026, Melih): Prj grafiğine üretimdeki projeler (ERP PRJ durum 4.1–7.1, anlaşma fiyatı €) yeşil çizgi; Giriş + CTP Faaliyet (GIRIS-URETIM-CIZGI-CTP; rpc arb_uretim_deger_ay / _detay, yalnız int@ ve ctp.form@).
     Ay değeri = izleyen ayın ilk ERP çekimi (İcmal ile aynı), cari = son çekim; kaynak v_uretim_deger_ay (çekimler 06.26'dan beri). */
  const URR=(ur&&!ur.error&&ur.data)||[], urBul=ay=>URR.find(u=>ay===curAy()?u.cari:(!u.cari&&u.ay===ay));
  ser.forEach(s=>{ const u=urBul(s.cur?curAy():"20"+s.x.slice(3,5)+"-"+s.x.slice(0,2)); s.ur=u?Number(u.eur)||0:null; });
  /* DK1: dk = dk1+2dk2+3dk3+5dk4; ayın son ERP çekimi + elle girilen; yurt içi hariç */
  let dkS=null, dkDet=null;
  if(dk&&!dk.error){ const n=v=>Number(v)||0, R=(dk.data||[]).filter(r=>!r.yurt_ici), ayOf=d=>{ let y=2000+Number(d.slice(0,2)), m=Number(d.slice(2,4))-1; if(m<1){m=12;y--;} return y+"-"+p2(m); } /* DK1-AY-ONCEKI (19.11.2026, Melih): ERP çekimi bir önceki ayın verisidir (261014→Eylül, 261105→Ekim) */;
    const son={}; R.forEach(r=>{ if(!r.erp_damga) return; const a=ayOf(r.erp_damga); if(!son[a]||r.erp_damga>son[a]) son[a]=r.erp_damga; });
    const ayT={}; R.forEach(r=>{ let a; if(r.erp_damga){ a=ayOf(r.erp_damga); if(r.erp_damga!==son[a]) return; } else { const d=String(r.tarih||r.created_at||""); if(!/^\d{4}-\d{2}/.test(d)) return; a=d.slice(0,7); }
      ayT[a]=(ayT[a]||0)+n(r.dk1)+2*n(r.dk2)+3*n(r.dk3)+5*n(r.dk4); });
    const key=d=>d.getFullYear()+"-"+p2(d.getMonth()+1), ks=Object.keys(ayT).sort(), ilk=ks.length?ks[0]:key(today);
    dkDet=detK("Etüt DK1",async ay=>{ const L=R.filter(r=>{ if(r.erp_damga) return ayOf(r.erp_damga)===ay&&r.erp_damga===son[ay]; return String(r.tarih||r.created_at||"").slice(0,7)===ay; }), w=r=>n(r.dk1)+2*n(r.dk2)+3*n(r.dk3)+5*n(r.dk4); /* GRAFIK-AY-DETAY */
      return {ozet:degH(dkS,ay,v=>v==null?"—":money(v)+" dk"),kol:[{b:"Proje",w:1},{b:"Part"},{b:"Tür"},{b:"Kişi"},{b:"Adet",n:1},{b:"DK1",n:1},{b:"DK2",n:1},{b:"DK3",n:1},{b:"DK4",n:1},{b:"dk",n:1},{b:"Kaynak"}],
        sat:L.map(r=>[r.proje||"",r.part||"",r.tur||"",[r.kisi1,r.kisi2].filter(Boolean).join(", "),money(r.adet),money(r.dk1),money(r.dk2),money(r.dk3),money(r.dk4),money(w(r)),r.erp_damga?"ERP "+r.erp_damga:"Elle"]),
        top:["Toplam","","","","","","","","",money(L.reduce((a,r)=>a+w(r),0)),""],not:"dk = DK1 + 2×DK2 + 3×DK3 + 5×DK4; yurt içi hariç; ERP satırları ayın son çekiminden."}; },()=>ayKay(curAy(),-1)); /* DK1-CARI-YOK: varsayılan geçen ay */
    dkS=[]; for(let i=NA;i>=1;i--){ const d=new Date(today.getFullYear(),today.getMonth()-i,1), kk=key(d); dkS.push({x:lbl(d),y:kk<ilk?null:(ayT[kk]||0)}); } } /* DK1-CARI-YOK (04.12.2026, Melih): Etüt DK1 grafiğinde cari ay yok; son nokta geçen ay */
  /* GRAFIK-AY-DETAY: Prj serileri — YD: ay içinde kazanılan / durumu değişen satırlar; Yurt İçi: ay içinde eklenen (ERP çekimi ya da elle) kayıtlar */
  const YDb=r=>(r.blok==='YD1'||r.blok==='YD2');
  const ydAl=ay=>ydR.filter(r=>YDb(r)&&r.durum==='Kazandık'&&String(r.kazanma_tarihi||r.durum_degisim_at||"").slice(0,7)===ay);
  const ydMu=ay=>ydR.filter(r=>YDb(r)&&String(r.durum_degisim_at||"").slice(0,7)===ay);
  const ydSat=r=>[r.blok,r.proje||"",r.musteri||"",fdate(r.durum==='Kazandık'?(r.kazanma_tarihi||r.durum_degisim_at):r.durum_degisim_at),r.durum||"",money(netEur(r,k))];
  const soSat=r=>["Yurt İçi",r.proje||"",r.musteri||"",fdate(r.created_at),(r.statu||"")+(r.aktif?"":" (eski çekim)"),money(r.net_eur)];
  const soQ=async(ay,re)=>{ const [b,s]=ayBS(ay); const q=await sb.from("satis_yorum").select("proje,musteri,statu,net_eur,created_at,aktif").eq("kaynak","SO").gte("created_at",b).lt("created_at",s).order("created_at"); if(q.error) throw q.error; return (q.data||[]).filter(r=>re.test(r.statu||"")); };
  const prjDet=(ad,f,yd,yi,nt)=>detK(ad,async ay=>{ const A=yd?yd(ay):[], B=yi?await soQ(ay,yi):[];
    return {ozet:degH(kS(f),ay,v=>v==null?"—":money(v)+" €"),kol:[{b:"Bölge"},{b:"Proje",w:1},{b:"Müşteri",w:1},{b:"Tarih"},{b:"Durum"},{b:"Net €",n:1}],
      sat:A.map(ydSat).concat(B.map(soSat)),top:["Toplam","","","","",money(A.reduce((a,r)=>a+(netEur(r,k)||0),0)+B.reduce((a,r)=>a+(Number(r.net_eur)||0),0))],not:nt}; });
  const NYD="Yurt Dışı: ay içinde Kazandık'a geçen satırlar (kazanma tarihi).", NYDM="Yurt Dışı: ay içinde durumu değişen satırlar (Durum = şimdiki durum).", NYI="Yurt İçi: ay içinde ERP çekimiyle ya da elle eklenen kayıtlar.";
  const PD={so_a:prjDet("Yurt İçi Alınan","so_a",null,/^al/i,NYI),so_m:prjDet("Yurt İçi Muhtemel","so_m",null,/^muht/i,NYI),
    yd_a:prjDet("Yurt Dışı Alınan","yd_a",ydAl,null,NYD),yd_m:prjDet("Yurt Dışı Muhtemel","yd_m",ydMu,null,NYDM),
    top_a:prjDet("Toplam Alınan","top_a",ydAl,/^al/i,NYD+" "+NYI),top_m:prjDet("Toplam Muhtemel","top_m",ydMu,/^muht/i,NYDM+" "+NYI)};
  const urDet=detK("Üretimdeki Projeler",async ay=>{ const u=urBul(ay); if(!u) return {bos:"Bu ay için ERP çekimi yok"}; /* GIRIS-URETIM-CIZGI */
    const q=await sb.rpc("arb_uretim_deger_detay",{p_yukleme:u.yukleme_id}); if(q.error) throw q.error;
    const L=(q.data||[]).sort((a,b)=>(Number(b.anlasma_fiyati)||0)-(Number(a.anlasma_fiyati)||0));
    return {ozet:degH(kS("ur"),ay,v=>v==null?"—":money(v)+" €"),kol:[{b:"Proje No"},{b:"Proje",w:1},{b:"Ülke"},{b:"Durum"},{b:"Adet",n:1},{b:"Anlaşma €",n:1}],
      sat:L.map(r=>[r.proje_no||"",r.proje_adi||"",r.ulke||"",r.proje_durumu||"",money(r.adet),Number(r.anlasma_fiyati)>1?money(r.anlasma_fiyati):"—"]),
      top:["Toplam","","","",money(L.reduce((a,r)=>a+(Number(r.adet)||0),0)),money(u.eur)],
      not:"ERP çekimi "+u.damga+"; durum 4.1–7.1. ERP'de fiyatı henüz girilmemiş "+u.fiyatsiz+" proje (—) toplama girmez."}; });
  const kart=(ad,pts,v,b,wK,det)=>`<div class="gru-card"><div class="gru-ct${det?' gru-mlk':''}"${det?` data-det="${det}" title="Tıklayın: ay içindeki değişikliklerin ayrıntısı"`:''}>${esc(ad)}</div><div class="gru-cv">${money(v)}${b}</div>${spark(pts,{birim:b,wK})}</div>`;
  const kS=f=>ser.map(s=>({x:s.x,y:s[f]==null?null:s[f],cur:s.cur}));
  const c=f=>ser[ser.length-1][f];
  const dkK=dkS?kart("Etüt DK1 (dk)",dkS,dkS[dkS.length-1].y," dk",o.grafik==="mk"?0.8:1/* MK-SAG-DAR (23.11.2026, Melih): MK'da %20 dar */,dkDet):"";
  if(o.grafik==="mk"){ /* GIRIS-MK-GRAFIK: MK formunda yalnız YD alınan · YD muht. · Etüt DK1, tek satır */
    elG.innerHTML=`<h3 class="gru-h">Satış son 2 yıl ve cari durum — Etüt DK1 ${BAS}</h3><div class="gru-cards">${mkart("Yurt Dışı Prj (€)",[{ad:"Alınan",pts:kS("yd_a"),det:PD.yd_a},{ad:"Muhtemel",pts:kS("yd_m"),det:PD.yd_m}],[c("yd_a"),c("yd_m")],v=>money(v)+" €")/* MK-GRAFIK-BIRLES */}${dkK.replace('class="gru-card"','class="gru-card gru-o-etut"')/* MK-CARI-GENIS: Etüt Cari ayın altında */}</div>`;
    return; }
  /* GIRIS-ISK-GRAFIK (17.11.2026, Melih): Prj grafiğinin altında YD1 (mavi) ve YD2 (turuncu) baz iskonto seyri — ay sonundaki son
     fiyat_parametre_log baz_iskonto değeri (Fiyatlandırma FR / Diğer), log öncesi aylar icmal_satir fr_isk_pct / dig_isk_pct (İcmal ile aynı kural) */
  const pctN=v=>{ const m=String(v==null?"":v).match(/-?\d+([.,]\d+)?/); return m?Number(m[0].replace(",",".")):null; };
  const BIL=(bl&&!bl.error&&bl.data)||[];
  const iskS=ser.slice(-(NA+1)).map(sv=>{ /* GIRIS-SATIS-ILK: iskonto son 2 yıl */ let sonGun; if(sv.cur) sonGun=today.toLocaleDateString("en-CA"); else { const ay=+sv.x.slice(0,2), yil=2000+ +sv.x.slice(3,5); sonGun=new Date(Date.UTC(yil,ay,0)).toISOString().slice(0,10); }
    let hit=null; BIL.forEach(x=>{ if(String(x.gecerli_baslangic)<=sonGun) hit=x; });
    const icr=icBy[String(sv.x).slice(0,5)]||{};
    return {x:sv.x,cur:sv.cur,yd1:hit?pctN(hit.fransa_deger):pctN(icr.fr_isk_pct),yd2:hit?pctN(hit.diger_deger):pctN(icr.dig_isk_pct)}; });
  const iskP=f=>iskS.map(z=>({x:z.x,y:z[f],cur:z.cur}));
  const pfI=v=>v==null?"—":"%"+String(Math.round(v*100)/100).replace(".",",");
  const iskDet=detK("Baz İskonto",async ay=>{ const L=BIL.filter(x=>String(x.gecerli_baslangic).slice(0,7)===ay); /* GRAFIK-AY-DETAY */
    return {ozet:"YD1 — "+(degH(iskP("yd1"),ay,pfI)||"—")+"<br>YD2 — "+(degH(iskP("yd2"),ay,pfI)||"—"),kol:[{b:"Geçerlilik başlangıcı"},{b:"YD1 (Fransa)",n:1},{b:"YD2 (Diğer)",n:1}],
      sat:L.map(x=>[fdate(x.gecerli_baslangic),x.fransa_deger||"",x.diger_deger||""]),bos:"Bu ay baz iskonto değişmedi"}; });
  const iskH=iskS.some(z=>z.yd1!=null||z.yd2!=null)?`<div class="gru-cards" style="margin-top:10px">${mkart("Baz İskonto (%) — YD1 · YD2",[{ad:"YD1",pts:iskP("yd1"),renk:"#2e6da4",det:iskDet},{ad:"YD2",pts:iskP("yd2"),renk:"#e07b00",det:iskDet}],[iskS[iskS.length-1].yd1,iskS[iskS.length-1].yd2],v=>v==null?"—":"%"+String(v).replace(".",","),{birim:" %",oto:true})}</div>`:"";
  /* GIRIS-PRJ-TEK-GRAFIK (17.11.2026, Melih): Yurt İçi, Yurt Dışı ve Toplam Prj tek grafikte — renk bölge (YI turuncu, YD mavi, Toplam bordo — GIRIS-PRJ-RENK 17.11.2026), Alınan düz, Muhtemel kesik çizgi (Giriş + CTP Faaliyet) */
  const PRJ_S=[{ad:"Yurt İçi Alınan",pts:kS("so_a"),renk:"#e07b00",det:PD.so_a},{ad:"Yurt İçi Muhtemel",pts:kS("so_m"),renk:"#e07b00",det:PD.so_m,kesik:true,gizli:o.grafik===true},
    {ad:"Yurt Dışı Alınan",pts:kS("yd_a"),renk:"#2e6da4",det:PD.yd_a},{ad:"Yurt Dışı Muhtemel",pts:kS("yd_m"),renk:"#2e6da4",det:PD.yd_m,kesik:true,gizli:o.grafik===true},
    {ad:"Toplam Alınan",pts:kS("top_a"),renk:"#7b1e2b",det:PD.top_a},{ad:"Toplam Muhtemel",pts:kS("top_m"),renk:"#7b1e2b",det:PD.top_m,kesik:true,gizli:o.grafik===true}].concat(URR.length?[{ad:"Üretimde",pts:kS("ur"),renk:"#1a9a4b",det:urDet}]:[]); /* GIRIS-URETIM-CIZGI */
  elG.innerHTML=`<h3 class="gru-h">${o.bolum==="ctp"?"Satış":"Satış ve Etüt DK1"} — ${NS>NA?"Satış "+ser[0].x+"'ten, Etüt DK1 "+BAS:BAS} ve cari durum</h3>` /* CTP-BASLIK-SATIS (02.12.2026, Melih) */
    +`<div class="gru-cards">${mkart("Prj (€) — Yurt İçi · Yurt Dışı · Toplam"+(URR.length?" · Üretimde":""),PRJ_S,[c("so_a"),c("so_m"),c("yd_a"),c("yd_m"),c("top_a"),c("top_m"),c("ur")],v=>money(v)+" €",{hK:1.7} /* GIRIS-PRJ-YUKSEK (17.11.2026, Melih): y ekseni 1,7 kat */)}${dkS&&o.bolum!=="ctp"?kart("Etüt DK1 (dk)",dkS,dkS[dkS.length-1].y," dk",1,dkDet):""}</div>`
    +(o.bolum==="ctp"?"":iskH); /* CTP-GRAFIK-SOL (02.12.2026, Melih): CTP'de Etüt DK1 ve Baz İskonto grafikleri yok */
}
/* ---- Takip notu penceresi ---- */
async function notAc(o,k,r,yenile){
  if(!r) return; const sb=o.sb, ek=(o.ekleyen&&o.ekleyen())||"MB";
  let gor=[];
  if(k==="yd"){ let ky=null; try{ const fe=await sb.from("form_erisim").select("kisiler").eq("yol",r.blok==="YD1"?"satis-yd1/":"satis-yd2/").maybeSingle(); if(fe&&fe.data&&Array.isArray(fe.data.kisiler)&&fe.data.kisiler.length) ky=fe.data.kisiler; }catch(e){}
    gor=(ky||(r.blok==="YD1"?["MN","OBL","MK","KS"]:["MKB","OBL","MK","AK"])).slice(); if(gor.indexOf("MB")<0) gor.unshift("MB"); gor=gor.concat(["Hiç Kimse","Herkes"]); }
  const ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;background:rgba(10,25,45,.4);display:flex;align-items:center;justify-content:center;z-index:99990";
  const bs="padding:6px 14px;border-radius:6px;border:1px solid #2e6da4;cursor:pointer;font:inherit;";
  ov.innerHTML=`<div style="background:#fff;border-radius:10px;padding:16px 18px;width:min(460px,92vw);box-shadow:0 8px 30px rgba(0,0,0,.25);font-size:13px;color:#16324f">
    <div style="font-weight:700;margin-bottom:2px">${esc(r.proje||"")}</div>
    <div style="color:#6b7a8a;margin-bottom:10px">${esc(r.musteri||"")} · ${k==="yd"?esc(r.blok==="YD1"?"Yurt Dışı 1":"Yurt Dışı 2")+" formu, takip notu":"Yurt İçi Satış formu, Durum"}</div>
    <textarea class="gru-nt" rows="3" style="width:100%;box-sizing:border-box;font:inherit;padding:6px;border:1px solid #c9d3de;border-radius:6px" placeholder="Not"></textarea>
    ${k==="yd"?`<div style="margin-top:8px">Görevli: <select class="gru-ng" style="font:inherit;padding:2px 4px"><option value=""></option>${gor.map(g=>`<option>${esc(g)}</option>`).join("")}</select></div>`:""}
    <div class="gru-nm" style="color:#b23a2e;min-height:16px;margin-top:6px"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end"><button class="gru-nx" style="${bs}background:#fff;color:#2e6da4">Vazgeç</button><button class="gru-ns" style="${bs}background:#2e6da4;color:#fff">Kaydet</button></div></div>`;
  document.body.appendChild(ov);
  const kapat=()=>ov.remove(), msg=t=>{ ov.querySelector(".gru-nm").textContent=t; };
  ov.querySelector(".gru-nx").onclick=kapat; ov.onclick=e=>{ if(e.target===ov) kapat(); };
  ov.querySelector(".gru-nt").focus();
  ov.querySelector(".gru-ns").onclick=async()=>{
    const txt=ov.querySelector(".gru-nt").value.trim(); if(!txt){ msg("Not yazınız."); return; }
    const t=now(), iso=t.getFullYear()+"-"+p2(t.getMonth()+1)+"-"+p2(t.getDate()), yaz=txt.indexOf(ek+":")===0?txt:ek+": "+txt;
    const btn=ov.querySelector(".gru-ns"); btn.disabled=true;
    if(k==="yd"){
      const g=ov.querySelector(".gru-ng").value; if(!g){ msg("Görevli seçiniz."); btn.disabled=false; return; }
      const q=await sb.from("satis_yd_akis").select("son_takip_notlari,son_takip_tarihi,durum").eq("id",r.id).single();
      if(q.error){ msg(q.error.message); btn.disabled=false; return; }
      const log=tkLog(q.data); log.unshift({t:iso,e:ek,g:g,n:yaz});
      const u=await sb.from("satis_yd_akis").update({son_takip_notlari:JSON.stringify(log),son_takip_tarihi:iso}).eq("id",r.id);
      if(u.error){ msg(u.error.message); btn.disabled=false; return; }
      if(q.data.durum==="Takip Bekleniyor"){
        const kutu=ov.firstElementChild, b2="display:block;width:100%;text-align:left;padding:9px 10px;margin-bottom:8px;border:1px solid #cdd6df;border-radius:8px;cursor:pointer;font:inherit;";
        kutu.innerHTML='<div style="font-weight:700;margin-bottom:12px">Not kaydedildi. Satır "Takip Edilecek" durumunda. Ne yapılsın?</div>'
          +'<button data-s="1" style="'+b2+'background:#eaf5ee">1. Takipten çıkar (15 gün sonra kendiliğinden tekrar takibe girer)</button>'
          +'<button data-s="2" style="'+b2+'background:#f5f7f9">2. Takip Edilecek durumunda kalsın</button>';
        await new Promise(res=>kutu.querySelectorAll("button").forEach(b=>b.onclick=async()=>{ if(b.dataset.s==="1") await sb.from("satis_yd_akis").update({durum:"Teklif Teslim Edildi"}).eq("id",r.id); res(); }));
      }
    } else {
      const u=await sb.rpc("arb_so_not",{p_id:r.id,p_not:p2(t.getDate())+"."+p2(t.getMonth()+1)+"."+String(t.getFullYear()).slice(2)+" "+yaz});
      if(u.error){ msg(u.error.message); btn.disabled=false; return; }
    }
    kapat(); const y=window.scrollY; await yenile(); window.scrollTo(0,y);
  };
}
/* ---- Sel-Arb cari ay (loadSelArb alt satırlarıyla aynı formül) ---- */
async function selArb(o,el){
  const sb=o.sb;
  const [s,oz,g,od,ih,ak]=await Promise.all([
    (async()=>{ let d=[],o=0; for(;;){ const r=await sb.from("sel_arb_snapshot").select("sira,firma,proje,tarih,alacak").order("tarih").order("sira").order("id").range(o,o+999); if(r.error) return r; d=d.concat(r.data||[]); if((r.data||[]).length<1000) return {data:d,error:null}; o+=1000; } })()   /* SNAP-SAYFALI */,
    sb.from("sel_arb_ozet").select("*").order("tarih"),
    sb.from("sel_arb_guncel").select("sira,firma,proje,alacak").order("sira"),
    sb.from("sel_odeme").select("tutar_eur").is("islendi_tarih",null),
    sb.from("ihracat_fatura").select("tutar_eur").is("islendi_tarih",null),
    sb.from("arbor_kesilen_fatura").select("tutar_eur").is("islendi_tarih",null)
  ]);
  if(s.error||oz.error||g.error){ el.innerHTML=""; return; }
  const fk=new Map(); (s.data||[]).forEach(x=>{ if(!fk.has(x.sira)) fk.set(x.sira,x.sira); }); /* SELARB-SIRA-TEK (02.11.2026): satır yalnız sıra no ile; firma adı değişince çift sayılmaz */
  const siralar=[...fk.values()]; (g.data||[]).forEach(x=>{ if(siralar.indexOf(x.sira)<0) siralar.push(x.sira); });
  const canliBy={}; (g.data||[]).forEach(x=>{ canliBy[x.sira]=x.alacak; });
  let alacak=null; siralar.forEach(sr=>{ const v=canliBy[sr]; if(v!=null){ alacak=(alacak||0)+Number(v); } });
  const T=q=>(q&&!q.error)?(q.data||[]).reduce((a,r)=>a+(Number(r.tutar_eur)||0),0):0;
  const nz=v=>(v==null||v==="")?null:Number(v), son=(oz.data||[]).length?oz.data[oz.data.length-1]:null;
  const odT=T(od), ihT=T(ih), akT=T(ak);
  const gon=son?(nz(son.gonderilen)==null?(odT||null):nz(son.gonderilen)+odT):(odT||null);
  const b0=son?nz(son.borc):null, f0=son?nz(son.fatura_edilen):null;
  const borc=b0==null?(ihT||null):b0+ihT, fat=f0==null?(akT||null):f0+akT;
  const kayip=borc==null?null:borc-((gon||0)+(alacak||0)+(fat||0));
  const fatD=(fat==null||Math.round(fat)===0)?null:fat;
  const K=[["Güncel Alacak Toplam",alacak],["Selectron'a Gönderilen Toplam",gon],["Selectron'a Borç",borc],["Selectron'a Ft Edilen Toplam",fatD],["Arbor SAS Faaliyet Kaybı Toplam",kayip]];
  if(o.grafik){ /* GIRIS-GRAFIK-KUTU */
    const aT={}; (s.data||[]).forEach(x=>{ if(x.alacak!=null) aT[x.tarih]=(aT[x.tarih]||0)+Number(x.alacak); });
    const t2y=(()=>{ const d=now(); d.setFullYear(d.getFullYear()-2); return d.toLocaleDateString("en-CA"); })(); /* GIRIS-IKI-YIL */
    const ozs=(oz.data||[]).filter(x=>aT[x.tarih]!=null&&(o.grafik!==true||String(x.tarih)>=t2y)), dl=t=>t.slice(8,10)+"."+t.slice(5,7)+"."+t.slice(2,4);
    const H=ozs.map(x=>{ const a=aT[x.tarih], gg=nz(x.gonderilen), b=nz(x.borc), f=nz(x.fatura_edilen);
      return {x:dl(x.tarih),v:[a,gg,b,(f==null||Math.round(f)===0)?null:f,b==null?null:b-((gg||0)+(a||0)+(f||0))]}; });
    const sP=i=>H.map(h=>({x:h.x,y:h.v[i]})).concat([{x:"Cari",y:K[i][1],cur:true}]);
    /* GRAFIK-AY-DETAY: Selectron kalemleri — ay başı (önceki ay sonu donmuş) → ay sonu / cari; liste = o ayın kapanışında işlenen (cari ayda işlenmemiş) kayıtlar */
    const HI=ozs.map((x,j)=>({t:x.tarih,v:H[j].v}));
    const selV=(i,ay)=>{ const [b,e]=ayBS(ay); let a=null,ta=null,z=null,tz=null; HI.forEach(h=>{ if(h.t<b){ a=h.v[i]; ta=h.t; } else if(h.t<e){ z=h.v[i]; tz=h.t; } }); if(ay===curAy()){ z=K[i][1]; tz="cari"; } return {a,ta,z,tz}; };
    const fE=v=>v==null?"—":money(v)+" €";
    const selOz=(i,ay)=>{ const q=selV(i,ay); return `Ay başı${q.ta?" ("+fdate(q.ta)+")":""}: <b>${fE(q.a)}</b> → ${q.tz==="cari"?"Cari":"Ay sonu"+(q.tz?" ("+fdate(q.tz)+")":"")}: <b>${fE(q.z)}</b>`+(q.a!=null&&q.z!=null?` · Değişim: <b>${fE(q.z-q.a)}</b>`:""); };
    const NISL="Liste: bu ayın kapanışında işlenen kayıtlar (cari ayda: henüz işlenmemiş kayıtlar).";
    const islQ=async(tablo,sel,tk,ay)=>{ const [b,e]=ayBS(ay); let q=sb.from(tablo).select(sel); q=ay===curAy()?q.is("islendi_tarih",null):q.gte("islendi_tarih",b).lt("islendi_tarih",e); const r=await q.order(tk); if(r.error) throw r.error; return r.data||[]; };
    const ftD=(i,tablo)=>detK(K[i][0],async ay=>{ const L=await islQ(tablo,"tarih,ft_no,projeler,yd_birim,tutar,para_birimi,tutar_eur","tarih",ay); return {ozet:selOz(i,ay),kol:FTKOL,sat:L.map(ftSat),top:topE(L,6),not:NISL}; });
    const odD=detK(K[1][0],async ay=>{ const L=await islQ("sel_odeme","odeme_tarihi,gonderen_banka,alici_banka,yd_birim,tutar,para_birimi,tutar_eur","odeme_tarihi",ay); return {ozet:selOz(1,ay),kol:ODKOL,sat:L.map(odSat),top:topE(L,6),not:NISL}; });
    const alD=detK(K[0][0],async ay=>{ const [b,e]=ayBS(ay), cr=ay===curAy(); let tA=null,tB=null; Object.keys(aT).sort().forEach(t=>{ if(t<b) tA=t; else if(t<e) tB=t; });
      if(!cr&&!tB) return {ozet:selOz(0,ay),bos:"Bu ay için donmuş alacak kaydı yok"};
      const by={}, ad={}; (s.data||[]).forEach(x=>{ if(x.tarih===tA||x.tarih===tB){ (by[x.sira]=by[x.sira]||{})[x.tarih]=x.alacak; if(!ad[x.sira]) ad[x.sira]=[x.proje,x.firma]; } });
      (g.data||[]).forEach(x=>{ ad[x.sira]=[x.proje,x.firma]; });
      const sir=new Set(Object.keys(by).concat(cr?(g.data||[]).map(x=>String(x.sira)):[])), L=[];
      sir.forEach(sr=>{ const a=by[sr]&&by[sr][tA]!=null?Number(by[sr][tA]):null, z=cr?(canliBy[sr]!=null?Number(canliBy[sr]):null):(by[sr]&&by[sr][tB]!=null?Number(by[sr][tB]):null);
        if(Math.round(a||0)===Math.round(z||0)) return; L.push({p:(ad[sr]||[])[0]||"",f:(ad[sr]||[])[1]||"",a,z,d:(z||0)-(a||0)}); });
      L.sort((x,y)=>Math.abs(y.d)-Math.abs(x.d));
      return {ozet:selOz(0,ay),kol:[{b:"Proje",w:1},{b:"Müşteri",w:1},{b:"Ay başı €",n:1},{b:cr?"Cari €":"Ay sonu €",n:1},{b:"Değişim €",n:1}],
        sat:L.map(q=>[q.p,q.f,money(q.a),money(q.z),money(q.d)]),top:["Toplam","","","",money(L.reduce((x,q)=>x+q.d,0))],bos:"Bu ay proje alacakları değişmedi",not:"Yalnız alacağı değişen projeler; büyük değişim üstte."}; });
    const kyD=detK(K[4][0],async ay=>{ const nm=["Güncel Alacak","Gönderilen","Borç","Ft Edilen","Faaliyet Kaybı"];
      return {ozet:selOz(4,ay),kol:[{b:"Kalem"},{b:"Ay başı €",n:1},{b:"Ay sonu / Cari €",n:1},{b:"Değişim €",n:1}],
        sat:[2,1,0,3,4].map(i=>{ const q=selV(i,ay); return [nm[i],money(q.a),money(q.z),(q.a!=null&&q.z!=null)?money(q.z-q.a):""]; }),
        not:"Faaliyet Kaybı = Borç − (Gönderilen + Güncel Alacak + Ft Edilen). Kalemlerin ayrıntısı için lejanttaki diğer maddelere tıklayın."}; });
    const DS=[alD,odD,ftD(2,"ihracat_fatura"),ftD(3,"arbor_kesilen_fatura"),kyD];
    { /* MK-GRAFIK-BIRLES / GIRIS-GRAFIK-BIRLES: Güncel Alacak ayrı, diğer 4 kutu tek grafikte (MK + Giriş) */
      el.innerHTML=`<div class="gru-boxes">`/* GIRIS-ALACAK-GRAFIK-YOK (10.11.2026): ayrı Güncel Alacak kutusu+grafiği kaldırıldı (Giriş + MK); değer Selectron kartında */
        +mkart("Selectron",[1,2,3,4,0].map(i=>({ad:K[i][0],pts:sP(i),det:DS[i],renk:i===1?"#1f9d55":(i===3?"#2e6da4":(i===0?"#e83e8c":undefined)),sag:false/* GIRIS-SELARB-TEK-EKSEN (15.11.2026, Melih): Giriş'te tek eksen · MK-SELARB-KOPYA (23.11.2026, Melih): MK'da da Giriş'teki kopyası */})),/* SELARB-GON-YESIL · SELARB-FT-SAG · GIRIS-ALACAK-PEMBE (09.11.2026): Güncel Alacak pembe çizgi */[1,2,3,4,0].map(i=>K[i][1]),v=>v==null?"—":money(v)+" €",{hK:1.7,hEk:14,wK:o.grafik==="mk"?1.1:1/* MK-SEL-GENIS (23.11.2026, Melih): MK'da %10 geniş */}/* GRAFIK-ESIT-BOY (23.11.2026, Melih): Prj grafiği ile aynı boy (lejant 6−5 satır) */).replace('class="gru-card gru-mk"','class="gru-box gru-mk gru-o-sel"')+`</div>`;
      return; }
    el.innerHTML=`<div class="gru-boxes">${K.map(([a,v],i)=>`<div class="gru-box"><div class="gru-ct">${esc(a)}</div><div class="gru-cv">${v==null?"—":money(v)+" €"}</div>${spark(sP(i))}</div>`).join("")}</div>`;
    return; }
  el.innerHTML=`<div class="gru-boxes">${K.map(([a,v])=>`<div class="gru-box"><div class="gru-ct">${esc(a)}</div><div class="gru-cv">${v==null?"—":money(v)+" €"}</div></div>`).join("")}</div>`;
}
/* ---- Cari ay: OE faturaları · ÖB ödemeleri · ÖB tahsilat (üç kutu yan yana) ---- */
async function cari(o,el){
  const sb=o.sb, t=now(), bas=t.getFullYear()+"-"+p2(t.getMonth()+1)+"-01", nx=new Date(t.getFullYear(),t.getMonth()+1,1), sn=nx.getFullYear()+"-"+p2(nx.getMonth()+1)+"-01";
  const [ft,od,th]=await Promise.all([
    sb.from("ihracat_fatura").select("tutar,para_birimi,tutar_eur").gte("tarih",bas).lt("tarih",sn),
    sb.from("sel_odeme").select("tutar,para_birimi,tutar_eur").gte("odeme_tarihi",bas).lt("odeme_tarihi",sn),
    sb.from("ob_tahsilat").select("tutar,tutar_eur").gte("tarih",bas).lt("tarih",sn)
  ]);
  const eur=q=>(q&&!q.error)?(q.data||[]).reduce((a,r)=>a+(r.tutar_eur!=null?Number(r.tutar_eur):((r.para_birimi||"EUR")==="EUR"?Number(r.tutar)||0:0)),0):null;
  const f=v=>v==null?"—":Number(v).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
  const bzL=(ft&&!ft.error)?(ft.data||[]).filter(r=>r.para_birimi==="Bedelsiz"):[], bzE=bzL.length?`bedelsiz ${bzL.length} fatura · ${bzL.reduce((a,r)=>a+(Number(r.tutar)||0),0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})}`:""; /* FT-BEDELSIZ-GOSTER (18.12.2026, Melih): bedelsiz faturalar 0 € sayılır, adedi ve tutarı ayrıca gösterilir */
  const thT=(th&&!th.error)?(th.data||[]).reduce((a,r)=>a+(Number(r.tutar_eur!=null?r.tutar_eur:r.tutar)||0),0):null; /* OB-PARA-BIRIMI */
  const ay=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"][t.getMonth()]+" "+t.getFullYear();
  let G=null;
  if(o.grafik){ /* GIRIS-GRAFIK-KUTU: son 12 ay aylık toplam */
    const NA=o.grafik===true?24:12 /* GIRIS-IKI-YIL */, b12=new Date(t.getFullYear(),t.getMonth()-(NA-1),1), bs=b12.getFullYear()+"-"+p2(b12.getMonth()+1)+"-01";
    const [f2,o2,t2]=await Promise.all([
      sb.from("ihracat_fatura").select("tarih,tutar,para_birimi,tutar_eur").gte("tarih",bs).lt("tarih",sn),
      sb.from("sel_odeme").select("odeme_tarihi,tutar,para_birimi,tutar_eur").gte("odeme_tarihi",bs).lt("odeme_tarihi",sn),
      sb.from("ob_tahsilat").select("tarih,tutar,tutar_eur").gte("tarih",bs).lt("tarih",sn)]);
    const ays=[]; for(let i=0;i<NA;i++){ const d=new Date(b12.getFullYear(),b12.getMonth()+i,1); ays.push(d.getFullYear()+"-"+p2(d.getMonth()+1)); }
    const ser=(q,k,fn)=>{ const m={}; ((q&&!q.error&&q.data)||[]).forEach(r=>{ const a=String(r[k]||"").slice(0,7); m[a]=(m[a]||0)+fn(r); });
      return ays.map((a,i)=>({x:AY[+a.slice(5)-1]+" "+a.slice(2,4),y:m[a]||0,cur:i===NA-1})); };
    const ev=r=>r.tutar_eur!=null?Number(r.tutar_eur)||0:((r.para_birimi||"EUR")==="EUR"?Number(r.tutar)||0:0);
    G=[ser(f2,"tarih",ev),ser(o2,"odeme_tarihi",ev),ser(t2,"tarih",r=>Number(r.tutar_eur!=null?r.tutar_eur:r.tutar)||0)];
  }
  const K=[["Selectron'un Yurt Dışı Birimlerine Kestiği Faturalar",eur(ft),"OE Faaliyet"],["Yurt Dışı Birimlerden Selectron'a Yapılan Ödemeler",eur(od),"ÖB Faaliyet"],["Yurt Dışı Birimlerin müşterilerden yaptığı Tahsilat",thT,"ÖB Faaliyet"]];
  const cD=[]; /* GRAFIK-AY-DETAY: cari ay kartı — ay içindeki (belge tarihine göre) kayıtlar */
  if(G){ const tQ=async(tablo,sel,tk,a)=>{ const [b,e]=ayBS(a); const r=await sb.from(tablo).select(sel).gte(tk,b).lt(tk,e).order(tk); if(r.error) throw r.error; return r.data||[]; };
    cD[0]=detK(o.grafik===true?"Selectron'un yükleme faturaları":"Selectron'un YD birimlerine kestiği faturalar",async a=>{ const L=await tQ("ihracat_fatura","tarih,ft_no,projeler,yd_birim,tutar,para_birimi,tutar_eur","tarih",a); return {ozet:`Ay toplamı: <b>${e2(L.reduce((x,r)=>x+evr(r),0))} €</b> (${L.length} fatura${(n=>n?`, ${n} bedelsiz`:"")(L.filter(r=>r.para_birimi==="Bedelsiz").length)})`,kol:FTKOL,sat:L.map(ftSat),top:topE(L,6),not:"OE Faaliyet formu"}; });
    cD[1]=detK("YD birimlerden Selectron'a ödemeler",async a=>{ const L=await tQ("sel_odeme","odeme_tarihi,gonderen_banka,alici_banka,yd_birim,tutar,para_birimi,tutar_eur","odeme_tarihi",a); return {ozet:`Ay toplamı: <b>${e2(L.reduce((x,r)=>x+evr(r),0))} €</b> (${L.length} ödeme)`,kol:ODKOL,sat:L.map(odSat),top:topE(L,6),not:"ÖB Faaliyet formu"}; });
    cD[2]=detK("YD birimlerin müşterilerden tahsilatı",async a=>{ const L=await tQ("ob_tahsilat","tarih,proje,aciklama,tutar,para_birimi,tutar_eur","tarih",a), te=r=>Number(r.tutar_eur!=null?r.tutar_eur:r.tutar)||0;
      return {ozet:`Ay toplamı: <b>${e2(L.reduce((x,r)=>x+te(r),0))} €</b> (${L.length} tahsilat)`,kol:[{b:"Tarih"},{b:"Proje",w:1},{b:"Açıklama",w:1},{b:"Tutar",n:1},{b:"Tutar €",n:1}],sat:L.map(r=>[fdate(r.tarih),r.proje||"",r.aciklama||"",tPB(r),e2(te(r))]),top:["Toplam","","","",e2(L.reduce((x,r)=>x+te(r),0))],not:"ÖB Faaliyet formu"}; }); }
  if(G){ /* MK-GRAFIK-BIRLES / GIRIS-GRAFIK-BIRLES + CARI-TEK-GRAFIK (29.10.2026): faturalar + ödemeler + tahsilat tek grafikte */ /* GIRIS-CARI-TAMSAYI (15.11.2026, Melih): Giriş'te bu kartın tutarları tam sayı */
    el.innerHTML=`<div class="gru-boxes">`+mkart(ay,[{ad:o.grafik===true?"Selectron'un yükleme faturaları":"Selectron'un YD birimlerine kestiği faturalar"/* GIRIS-YUKLEME-FT (15.11.2026, Melih) */,pts:G[0],det:cD[0],ek:bzE?"("+bzE+")":""},{ad:"YD birimlerden Selectron'a ödemeler",pts:G[1],det:cD[1]},{ad:"YD birimlerin müşterilerden tahsilatı",pts:G[2],det:cD[2]}],[eur(ft),eur(od),thT],o.grafik===true?(v=>v==null?"—":Math.round(v).toLocaleString("tr-TR")+" €"):f,o.grafik===true?{hK:1.7,hEk:46}:{wK:1.1/* MK-CARI-GENIS (23.11.2026, Melih): MK'da 1,25×1,1 geniş · MK-SAG-DAR: sonra %20 dar (1,375×0,8) */}/* GRAFIK-ESIT-BOY: Giriş'te Prj ile aynı boy (lejant 6−3 satır) */).replace('class="gru-card gru-mk"','class="gru-box gru-box3 gru-gr gru-mk gru-o-cari"')+`</div>`;
    return; }
  el.innerHTML=`<div class="gru-boxes">${K.map(([a,v,kay])=>`<div class="gru-box gru-box3 gru-gr" title="${esc(ay)} · ${kay}"><div class="gru-ct">${esc(a)}</div><div class="gru-cv">${f(v)}</div>${a===K[0][0]&&bzE?`<div class="gru-muted" style="font-size:11px">${bzE}</div>`:""}${G?bars(G[K.findIndex(k=>k[0]===a)]):""}</div>`).join("")}</div>`;
}
/* ---- GIRIS-EK-SATIR (04.12.2026, Melih): Giriş'te grafiklerin altında tek satır 5 küçük kart —
   Müşteri memnuniyeti (musteri_anket, Yanıtlandı, puan 4 üzerinden: aylık ort. + 12 ay kayan ort.) ·
   İlk temas / revizyon talebi (satis_yd_akis YD1+YD2, gelen_tarih yoksa created_at; revizyon = ydRevMi kuralı) ·
   Tıkanmış proje tutarı (Tıkanmış Projeler sekmesiyle aynı: açık santiye × SEL-ARB alacak, sel_arb_sira; her SEL-ARB çekimi) ·
   Sevke hazır ürün adedi (PRJ 8/8.1) + PEM sayısı (durum 3) · 4.1–8.1 projelerin ürün adedi (rpc giris_ek_seri, ayın son ERP çekimi) ---- */
async function ek(o,el){
  const sb=o.sb, NA=24, today=now(); today.setHours(0,0,0,0);
  const [an,yd,st,es,sa]=await Promise.all([
    sb.from("musteri_anket").select("puan,yanit_at,durum,proje,firma").eq("durum","Yanıtlandı"),
    sb.from("satis_yd_akis").select("blok,proje,musteri,durum,gelen_tarih,created_at,muhtemel_kaynak_id,talebe_iliskin_notlar,teklif_birimi_notlari"),
    sb.from("santiye").select("id,santiye,durum,ilk_kayit,sel_arb_sira"),
    sb.rpc("giris_ek_seri"),
    (async()=>{ let d=[],f=0; for(;;){ const r=await sb.from("sel_arb_snapshot").select("tarih,sira,proje,alacak").order("tarih").order("sira").order("id").range(f,f+999); if(r.error) return r; d=d.concat(r.data||[]); if((r.data||[]).length<1000) return {data:d,error:null}; f+=1000; } })()
  ]);
  const D=q=>(q&&!q.error&&q.data)||[];
  const key=d=>d.getFullYear()+"-"+p2(d.getMonth()+1), lbl=d=>p2(d.getMonth()+1)+"."+String(d.getFullYear()).slice(2);
  const AYS=[]; for(let i=NA;i>=0;i--){ const d=new Date(today.getFullYear(),today.getMonth()-i,1); AYS.push({k:key(d),x:lbl(d)+(i===0?" (cari)":""),cur:i===0}); }
  const ilkAy=AYS[0].k;
  const kartE=(baslik,S,vals,fmt,opt)=>mkart(baslik,S,vals,fmt,Object.assign({hK:0.75},opt||{}));
  /* 1 · Memnuniyet */
  const AN=D(an).filter(r=>r.puan!=null&&r.yanit_at).map(r=>({a:String(r.yanit_at).slice(0,7),p:Number(r.puan),r})).filter(r=>isFinite(r.p));
  const mAy={}; AN.forEach(r=>{ (mAy[r.a]=mAy[r.a]||[]).push(r.p); });
  const ort=a=>a&&a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  const kay=i=>{ const lo=AYS[Math.max(0,i-11)].k, hi=AYS[i].k; return ort(AN.filter(r=>r.a>=lo&&r.a<=hi).map(r=>r.p)); };
  const mS1=AYS.map(m=>({x:m.x,y:ort(mAy[m.k]),cur:m.cur})), mS2=AYS.map((m,i)=>({x:m.x,y:kay(i),cur:m.cur}));
  const son12=AN.filter(r=>r.a>=AYS[NA-11].k);
  const pf=v=>v==null?"—":v.toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2});
  const memD=kay=>detK(kay?"Müşteri Memnuniyeti — 12 ay kayan ort.":"Müşteri Memnuniyeti — aylık ort.",async ay=>{ const lo=kay?ayKay(ay,-11):ay, L=AN.filter(z=>z.a>=lo&&z.a<=ay).sort((x,y)=>String(x.r.yanit_at).localeCompare(String(y.r.yanit_at))); /* GRAFIK-AY-DETAY */
    return {ozet:`${kay?"12 ay ("+ayAd(lo)+" – "+ayAd(ay)+")":"Ay"} ortalaması: <b>${pf(ort(L.map(z=>z.p)))}</b> · ${L.length} anket`,kol:[{b:"Yanıt"},{b:"Proje",w:1},{b:"Firma",w:1},{b:"Puan",n:1}],sat:L.map(z=>[fdate(z.r.yanit_at),z.r.proje||"",z.r.firma||"",pf(z.p)]),bos:"Bu dönemde yanıtlanan anket yok"}; });
  const k1=AN.length?kartE("Müşteri Memnuniyeti (4 üzerinden)",[{ad:"Aylık ortalama",pts:mS1,renk:"#2e6da4",det:memD(false)},{ad:"12 ay kayan ort. ("+son12.length+" anket)",pts:mS2,renk:"#e07b00",kesik:true,det:memD(true)}],[mS1[NA].y,mS2[NA].y],pf,{birim:" / 4",dec:2}):`<div class="gru-card"><div class="gru-ct">Müşteri Memnuniyeti</div><div class="gru-muted">Veri yok</div></div>`;
  /* 2 · İlk temas / revizyon */
  const revMi=r=>!!r.muhtemel_kaynak_id||(String(r.talebe_iliskin_notlar||"")+"\n"+String(r.teklif_birimi_notlari||"")).split(/\r?\n/).some(x=>/^(\d{2}\/\d{2}\/\d{2} [^:]{1,15}: )?Revizyon(\s*—.*)?$/i.test(x.trim()));
  const tI={}, tR={}; D(yd).filter(r=>r.blok==="YD1"||r.blok==="YD2").forEach(r=>{ const a=String(r.gelen_tarih||r.created_at||"").slice(0,7); if(!/^\d{4}-\d{2}$/.test(a)) return; const m=revMi(r)?tR:tI; m[a]=(m[a]||0)+1; });
  const tS1=AYS.map(m=>({x:m.x,y:tI[m.k]||0,cur:m.cur})), tS2=AYS.map(m=>({x:m.x,y:tR[m.k]||0,cur:m.cur}));
  const tmD=rev=>detK(rev?"Revizyon talepleri (YD1+YD2)":"İlk temaslar (YD1+YD2)",async ay=>{ const L=D(yd).filter(r=>(r.blok==="YD1"||r.blok==="YD2")&&String(r.gelen_tarih||r.created_at||"").slice(0,7)===ay&&revMi(r)===rev).sort((x,y)=>String(x.gelen_tarih||x.created_at).localeCompare(String(y.gelen_tarih||y.created_at)));
    return {ozet:`Ay içinde <b>${L.length}</b> adet`,kol:[{b:"Blok"},{b:"Gelen"},{b:"Proje",w:1},{b:"Müşteri",w:1},{b:"Durum"}],sat:L.map(r=>[r.blok,fdate(r.gelen_tarih||r.created_at),r.proje||"",r.musteri||"",r.durum||""])}; });
  const k2=kartE("İlk Temas · Revizyon Talebi (adet/ay, YD1+YD2)",[{ad:"İlk temas",pts:tS1,renk:"#2e6da4",det:tmD(false)},{ad:"Revizyon talebi",pts:tS2,renk:"#e07b00",det:tmD(true)}],[tS1[NA].y,tS2[NA].y],v=>money(v),{birim:" adet"});
  /* 3 · Tıkanmış proje tutarı */
  const SR=D(st).filter(r=>r.durum!=="Çözüldü"), SA=D(sa);
  const norm=t=>String(t==null?"":t).toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const byT={}; SA.forEach(x=>{ (byT[x.tarih]=byT[x.tarih]||{})[x.sira]=x; });
  const t2y=(()=>{ const d=new Date(today); d.setFullYear(d.getFullYear()-2); return d.toLocaleDateString("en-CA"); })();
  const tar=Object.keys(byT).filter(t=>t>=t2y).sort();
  const tikOf=t=>{ const saBy=byT[t]; let top=0; SR.forEach(r=>{ if(r.ilk_kayit&&String(r.ilk_kayit).slice(0,10)>t) return;
      let keys=Array.isArray(r.sel_arb_sira)?r.sel_arb_sira.map(Number):[];
      if(!keys.length){ const kel=norm(r.santiye).split(" ").filter(w=>w.length>=5); if(kel.length) keys=Object.keys(saBy).filter(k=>{ const pw=norm(saBy[k].proje).split(" "); return kel.some(w=>pw.some(p=>p.startsWith(w)||w.startsWith(p))); }).map(Number); }
      keys.forEach(k=>{ const x=saBy[k]; if(x) top+=Number(x.alacak)||0; }); }); return top; };
  const dl=t=>t.slice(8,10)+"."+t.slice(5,7)+"."+t.slice(2,4);
  const kS3=tar.map((t,i)=>({x:dl(t),y:tikOf(t),cur:i===tar.length-1}));
  const tik1=(r,t)=>{ const saBy=byT[t]||{}; if(r.ilk_kayit&&String(r.ilk_kayit).slice(0,10)>t) return 0; let keys=Array.isArray(r.sel_arb_sira)?r.sel_arb_sira.map(Number):[];
    if(!keys.length){ const kel=norm(r.santiye).split(" ").filter(w=>w.length>=5); if(kel.length) keys=Object.keys(saBy).filter(k=>{ const pw=norm(saBy[k].proje).split(" "); return kel.some(w=>pw.some(p=>p.startsWith(w)||w.startsWith(p))); }).map(Number); }
    let top=0; keys.forEach(k=>{ const x=saBy[k]; if(x) top+=Number(x.alacak)||0; }); return top; };
  const tikD=detK("Tıkanmış Proje Tutarı",async ay=>{ const [b,e]=ayBS(ay); let tA=null,tB=null; Object.keys(byT).sort().forEach(t=>{ if(t<b) tA=t; else if(t<e) tB=t; }); /* GRAFIK-AY-DETAY */
    if(!tB) return {bos:"Bu ay SEL-ARB çekimi yok"}; const L=[]; let ta=0,tb=0;
    SR.forEach(r=>{ const a=tA?tik1(r,tA):0, z=tik1(r,tB); ta+=a; tb+=z; if(Math.round(a)===Math.round(z)&&String(r.ilk_kayit||"").slice(0,7)!==ay) return; L.push([r.santiye||"",r.durum||"",fdate(r.ilk_kayit),money(a),money(z),money(z-a)]); });
    return {ozet:`${tA?fdate(tA):"—"}: <b>${money(ta)} €</b> → ${fdate(tB)}: <b>${money(tb)} €</b> · Değişim: <b>${money(tb-ta)} €</b>`,kol:[{b:"Şantiye",w:1},{b:"Durum"},{b:"İlk kayıt"},{b:"Önceki €",n:1},{b:"Sonraki €",n:1},{b:"Değişim €",n:1}],sat:L,bos:"Bu ay değişiklik yok",not:"Açık (çözülmemiş) şantiye sorunları; yalnız tutarı değişen ya da bu ay eklenenler."}; },()=>{ const t=Object.keys(byT).sort().pop(); return t?t.slice(0,7):null; }); /* varsayılan: son SEL-ARB çekiminin ayı */
  const k3=kS3.length?kartE("Tıkanmış Proje Tutarı (€, "+SR.length+" açık)",[{ad:"Arbor SAS alacak",det:tikD,pts:kS3,renk:"#b23a2e"}],[kS3[kS3.length-1].y],v=>money(v)+" €"):`<div class="gru-card"><div class="gru-ct">Tıkanmış Proje Tutarı</div><div class="gru-muted">Veri yok</div></div>`;
  /* 4-5 · ERP serileri: ayın son çekimi */
  const ES=D(es), eAy={}; ES.forEach(r=>{ const d=String(r.damga||""); if(!/^\d{6}$/.test(d)) return; const a="20"+d.slice(0,2)+"-"+d.slice(2,4); if(!eAy[a]||d>eAy[a].damga) eAy[a]=r; });
  const eP=f=>AYS.map(m=>{ const r=eAy[m.k]; return {x:m.x,y:r&&m.k>=ilkAy?Number(r[f]):null,cur:m.cur}; });
  const eSon=ES.length?ES[ES.length-1]:null, eDam=eSon?" · ERP "+eSon.damga.slice(4,6)+"."+eSon.damga.slice(2,4)+"."+eSon.damga.slice(0,2):"";
  const h1=eP("hazir_adet"), h2=eP("pem_adet"), h3=eP("ileri_adet");
  if(eSon){ h1[NA].y=Number(eSon.hazir_adet); h2[NA].y=Number(eSon.pem_adet); h3[NA].y=Number(eSon.ileri_adet); }
  const erpD=(ad,tur)=>detK(ad,async ay=>{ const q=await sb.rpc("grafik_erp_detay",{p_tur:tur,p_ay:ay}); if(q.error) throw q.error; const L=q.data||[], d=L.reduce((a,r)=>a+(Number(r.sonraki_adet)-Number(r.onceki_adet)),0); /* GRAFIK-AY-DETAY */
    return {ozet:`Önceki ayın son ERP çekimine göre değişim: <b>${d>0?"+":""}${money(d)}</b> ${tur==="pem"?"PEM":"adet"}`,kol:[{b:tur==="pem"?"PEM No":"Proje No"},{b:tur==="pem"?"Proje — Talep":"Proje",w:1},{b:"Önceki durum"},{b:"Sonraki durum"},{b:"Önceki",n:1},{b:"Sonraki",n:1},{b:"Değişim",n:1}],
      sat:L.map(r=>[r.anahtar||"",r.ad||"",r.onceki||"—",r.sonraki||"—",money(r.onceki_adet),money(r.sonraki_adet),money(Number(r.sonraki_adet)-Number(r.onceki_adet))]),bos:"Bu ay değişiklik yok (ya da ERP çekimi yok)"}; });
  const k4=eSon?kartE("Sevke Hazır"+eDam,[{ad:"Ürün adedi (PRJ 8/8.1)",det:erpD("Sevke hazır ürün adedi (PRJ 8/8.1)","hazir"),pts:h1,renk:"#0a6b57"},{ad:"PEM adedi",det:erpD("Sevke hazır PEM","pem"),pts:h2,renk:"#e07b00",sag:true}],[h1[NA].y,h2[NA].y],v=>money(v),{birim:" adet"}):`<div class="gru-card"><div class="gru-ct">Sevke Hazır</div><div class="gru-muted">Veri yok</div></div>`;
  const k5=eSon?kartE("4.1 ve İleri Durumdaki Projeler — Ürün Adedi"+eDam,[{ad:"4.1–8.1 toplam adet",det:erpD("4.1–8.1 projeler ürün adedi","ileri"),pts:h3,renk:"#2e6da4"}],[h3[NA].y],v=>money(v),{birim:" adet"}):`<div class="gru-card"><div class="gru-ct">4.1+ Projeler</div><div class="gru-muted">Veri yok</div></div>`;
  el.innerHTML=k1+k2+k3+k4+k5;
}
/* ---- Eğitim: bu ay / bu yıl (Eğitim panosu EGITIM-OZET ile aynı sayım) ---- */
async function egitim(o,el){
  const [{data:dok},{data:plan}]=await Promise.all([o.sb.from("egitim_dokuman_current").select("*"),o.sb.from("egitim_plan_current").select("*")]);
  const AYL=["ocak","subat","mart","nisan","mayis","haziran","temmuz","agustos","eylul","ekim","kasim","aralik"];
  const t=now(), YIL=String(t.getFullYear()), AYK=YIL+"-"+p2(t.getMonth()+1);
  const gE=[]; (plan||[]).forEach(r=>AYL.forEach(a=>{ const v=r[a+"_gerceklesen"]; if(v&&String(v).slice(0,4)===YIL) gE.push(String(v)); }));
  const yE=[]; (dok||[]).forEach(r=>{ if(r.yayim_tarihi&&String(r.yayim_tarihi).slice(0,4)===YIL) yE.push(String(r.yayim_tarihi)); if(r.revizyon_tarihi&&String(r.revizyon_tarihi).slice(0,4)===YIL) yE.push(String(r.revizyon_tarihi)); });
  const ay=a=>a.filter(x=>x.slice(0,7)===AYK).length;
  el.innerHTML=`<div style="padding:12px 2px 4px">Gerçekleşen eğitim: bu ay <b>${ay(gE)}</b> · bu yıl <b>${gE.length}</b> \u05C0 Yayınlanan doküman: bu ay <b>${ay(yE)}</b> · bu yıl <b>${yE.length}</b></div>`;
}
async function render(kap,o){
  if(!kap||!o||!o.sb) return; css(); KUR=null; YK=(o.grafik===true)?1.5:1; /* GIRIS-YEKSEN-15 */
  kap.classList.add("gru"); kap.classList.toggle("gru-giris",o.grafik===true); /* GIRIS-4SUTUN */
  kap.innerHTML=(o.grafik===true/* GIRIS-GRAFIK-UST (23.11.2026, Melih): Giriş'te grafikler Sıkı Takip tablosunun üstünde */?'<div class="gru-graf"><div class="gru-g"></div><div class="gru-s"></div><div class="gru-c"></div></div><div class="gru-ek"></div><div class="gru-t"></div>' /* GIRIS-EK-SATIR */:'<div class="gru-t"></div><div class="gru-graf"><div class="gru-g"></div><div class="gru-s"></div><div class="gru-c"></div></div>')+'<div class="gru-e"></div>'; /* GRAFIK-UCLU (10.11.2026, Melih): grafikler yan yana üçer (gru-graf grid) */
  /* MK-GRAFIK-UST (29.10.2026, Melih): o.ustKap verilirse grafikler (Satış/DK1 kartları · Sel-Arb · cari ay) o kaba, tablo kap'ta kalır */
  const U=o.ustKap; if(U){ U.classList.add("gru"); U.innerHTML='<div class="gru-graf"><div class="gru-g"></div><div class="gru-s"></div><div class="gru-c"></div></div>'; ['.gru-graf'].forEach(c=>{ const x=kap.querySelector(c); if(x) x.remove(); }); }
  const q=c=>kap.querySelector(c)||(U&&U.querySelector(c)), kor=p=>Promise.resolve().then(p).catch(e=>{ try{ console.warn("GRUST:",e); }catch(_){} });
  if(o.bolum==="ctp"){ /* CTP-GRAFIK-SOL: Satış grafiği Alınan > 75.000 € tablosunun solunda */
    kap.innerHTML='<div class="gru-ctp-yan" style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap"><div class="gru-graf" style="flex:1 1 380px;max-width:620px;grid-template-columns:minmax(0,1fr)"><div class="gru-g"></div></div><div class="gru-t" style="flex:1 1 420px;min-width:0"></div></div><div class="gru-e"></div>';
    await Promise.all([kor(()=>satis(o,q(".gru-t"),q(".gru-g"))),kor(()=>egitim(o,q(".gru-e")))]); return; } /* CTP-FAALIYET */
  await Promise.all([kor(()=>satis(o,q(".gru-t"),q(".gru-g"))),kor(()=>selArb(o,q(".gru-s"))),kor(()=>cari(o,q(".gru-c"))),o.grafik===true&&q(".gru-ek")?kor(()=>ek(o,q(".gru-ek"))):null /* GIRIS-EK-SATIR */]);
  /* GRAFIK-SIRA (23.11.2026, Melih): Giriş = Prj · Selectron · Cari ay · Etüt DK1 · Baz İskonto; MK = YD Prj · Selectron · Cari ay · Etüt DK1 */
  try{ const g=q(".gru-g"), cs=g?g.querySelectorAll(".gru-cards"):[], c0=cs[0]?cs[0].children:[], ord=(el,n)=>{ if(el) el.style.order=n; };
    ord(c0[0],1); ord(q(".gru-o-sel"),2); ord(q(".gru-o-cari"),3); ord(c0[1],4); if(cs[1]) [...cs[1].children].forEach(x=>ord(x,5));
    if(c0[0]) c0[0].classList.add("gru-o-prj"); if(c0[1]) c0[1].classList.add("gru-o-etut"); if(cs[1]) [...cs[1].children].forEach(x=>x.classList.add("gru-o-isk")); /* GIRIS-4SUTUN */ }catch(_){}
}
/* GRAFIK-TIK-DEGER (02.11.2026, Melih): grafikte tıklanan noktaya en yakın ay/değer(ler) küçük kutuda gösterilir; çok serili grafikte o aydaki tüm seriler */
function tikKur(){ if(window.__gruTik) return; window.__gruTik=true;
  const pop=document.createElement("div"); pop.className="gru-pop"; pop.style.display="none"; document.body.appendChild(pop);
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ const d=document.getElementById("gru-det"); if(d) d.remove(); } }); /* GRAFIK-AY-DETAY */
  document.addEventListener("click",e=>{
    const dt=e.target&&e.target.closest?e.target.closest("[data-det]"):null; if(dt&&DET[dt.dataset.det]){ pop.style.display="none"; detAc(dt.dataset.det); return; } /* GRAFIK-AY-DETAY */
    const svg=e.target&&e.target.closest?e.target.closest("svg.gru-svg"):null;
    if(!svg){ pop.style.display="none"; return; }
    const P=[...svg.querySelectorAll("circle,rect")].filter(n=>n.querySelector("title"));
    if(!P.length) return;
    const cx=n=>{ const r=n.getBoundingClientRect(); return r.left+r.width/2; };
    let best=null,bd=1e9; P.forEach(n=>{ const d=Math.abs(cx(n)-e.clientX); if(d<bd){ bd=d; best=n; } });
    const bx=cx(best), S=P.filter(n=>Math.abs(cx(n)-bx)<1.5);
    pop.innerHTML=S.map(n=>{ const c=n.getAttribute("fill")||getComputedStyle(n).fill; return '<div><span style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:'+c+'"></span>'+esc(n.querySelector("title").textContent)+'</div>'; }).join("");
    pop.style.display="block";
    const w=pop.offsetWidth, h=pop.offsetHeight;
    pop.style.left=Math.max(4,Math.min(window.innerWidth-w-4,bx-w/2))+"px";
    pop.style.top=(e.clientY-h-10<4?e.clientY+12:e.clientY-h-10)+"px";
  });
  window.addEventListener("scroll",()=>{ pop.style.display="none"; },true);
}
window.GRUST={render:function(k,o){ try{ tikKur(); }catch(_){} return render(k,o); }};
})();
