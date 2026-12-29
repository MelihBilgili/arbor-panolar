/* SANT-PRIM (29.12.2026, Melih): MK'nin şantiye sorumluları prim değerlendirme tabloları (Excel) formlarda — kaynak kod/prim.js
   Akış: şantiye sorumlusu ay boyunca kendi formunda satır girer (anket ve kabul edilen TS kayıtlardan gelir) → ay bitince «MK'ya gönder»
   → MK Faaliyet «Şantiye Sorumluları Primi»: satır satır sayar / saymaz / değiştirir, kanaat notu verir, onaylar → Kasa İcmali'nde otomatik satır → Melih kasa onayı.
   Veri yalnız rpc sant_prim_*; hesap sunucuda (_sant_prim_hesap), oranlar ve son ay sant_prim_param'da. Görünüm ve yardımcılar app/masraf.js'ten (MASRAF.ic).
   Yerler: #prim-kisi (YD şantiye 1.1–1.4) · #prim-mk (MK Faaliyet) · #prim-ks (Yurt Dışı Satış 1; yalnız ks.form@ oturumunda görünür).
   KS-PRIM (29.12.2026, Melih «3b»): Kamil Şen ayrı kriterlerle (kontrat kontrolü, satış, toplantı katılımı, kanaat); oranlar sant_prim_param ks_*.
   TH-PRIM (29.12.2026, Melih «a»): Toufik Hadjene kendi kriterleriyle Etüt formunda (#prim-th); etut.form@ ortak rol olduğundan bant yalnız TH koduyla girişte açılır; oranlar th_*. */
(function(){
  if(window.SANTPRIM) return;
  var KRS=["memnuniyet","ts","tutanak","ceza","toplanti","fatura"], KRK=["kontrat","satis","katilim"], KRT=["memnuniyet","devir","haftalik","visa","etutceza","numune"];
  function KR(kod){ return kod==="KS"?KRK:kod==="TH"?KRT:KRS; }
  var AD={memnuniyet:"Müşteri Memnuniyeti",ts:"TS / Ekstra İşlerin Kabul Ettirilmesi",tutanak:"Toplantı Tutanaklarına 8 Gün İçinde Cevap ve İtiraz",ceza:"Cezalara İtiraz (Müşteri Karşısında Şirketi Savunma)",toplanti:"Katılmadığı Toplantılar",fatura:"İtiraz Edilmeyen Fatura Kesintileri",kontrat:"Kontrat Kontrolü",satis:"Satış",katilim:"Toplantı Katılımı",devir:"Şantiye Sorumlusuna Proje Devri",haftalik:"Haftalık Şantiye Toplantısına Katılım",visa:"Büro Kontrol Visa, Sertifika, Doküman Takibi ve DOE",etutceza:"Etüt Kaynaklı Savunulmayan Cezalar",numune:"Numune Montajı Oto Kontrolü",kanaat:"Kanaat Notu"};
  var NOTL={memnuniyet:"Açıklama",ts:"TS konusu",tutanak:"Cevap verilen tutanakların tarihleri",ceza:"Nasıl itiraz edildi",toplanti:"Neden (isteğe bağlı)",fatura:"Kesintinin konusu",kontrat:"Kontrol notları",satis:"Not (isteğe bağlı)",katilim:"Toplantı notları",devir:"Devir notları",haftalik:"Toplantı notları",visa:"Takip notları",etutceza:"Cezanın konusu",numune:"Kontrol notları"};
  var DEGL={memnuniyet:"Kontrat (HT €)",ts:"TS tutarı (HT €)",tutanak:"Cevap adedi",ceza:"Ceza tutarı (HT €)",toplanti:"Toplantı adedi",fatura:"Kesinti adedi",kontrat:"Kontrat (HT €)",satis:"Kontrat (HT €)",katilim:"Toplantı adedi",devir:"Şantiye tutarı (HT €)",haftalik:"Toplantı adedi",visa:"Proje tutarı (HT €)",etutceza:"Ceza tutarı (HT €)",numune:"Numune adedi"};
  var DUR={acik:"Açık",mk:"MK değerlendiriyor",onaylandi:"Onaylandı"}, RNK={acik:"acik",mk:"onayda",onaylandi:"odendi"};
  var KANAAT=["Şantiyelerin zamanında ve eksiksiz takibi, gerekli müdahaleler ve düzenli raporlama","RAR ara cevaplarının süresinde ve yeterli kalitede verilmesi","Yapıcı ilişki, iletişim kalitesi ve şikâyetlerin azlığı","Toplantı tutanaklarının incelenmesi, cevapların müşteriye zamanında gönderilmesi","Acil şantiye toplantılarına katılım ve katkı","Rapor, cevap ve yazışmaların teknik doğruluğu ve düzeni","Birden fazla şantiye arasında zaman ve öncelik yönetimi","Beklenmedik durumlarda talimat beklemeden çözüm üretme","Ekip ve diğer departmanlarla iş birliği","Müşterinin doğrudan geri bildirimleri","Genel tutum, iş ahlakı ve inisiyatif"];
  var KANAATK=["Teklif sorgularının zamanında ve eksiksiz takibi, durumlarının raporlanması","RAR ara cevaplarının süresinde ve yeterli kalitede verilmesi","Kontratların titizlikle incelenmesi, itirazların yapılması ve imza aşamasına getirilmesi","Toplantı tutanaklarının ve verilen cevapların kontrolü, müşteriye gönderildiğinin takibi","Acil şantiye toplantılarına katılım ve katkı","Genel tutum, iş ahlakı, ekip çalışması ve inisiyatif"];
  var KANAATT=["Müşteri şikâyetlerinin sayısı ve niteliği","Müşteri taleplerine cevap hızı ve netliği, anlaşmazlıklarda çözüm odaklılık","Proje devrinin zamanında yapılması","Haftalık toplantılara katılımda devamlılık, alınan aksiyonların takibi","Vize ve sertifika süreçlerinin zamanında başlatılıp tamamlanması","Doküman eksikliğinden doğan gecikmeler, DOE'nin müşteriye zamanında ve eksiksiz gönderilmesi","Takip sisteminin güncel tutulması","Cezalarda savunma dokümanının yeterliliği, zamanlaması ve sonucu","Benzer hataların tekrarını önleyecek aksiyonlar","Numune oto kontrolünün eksiksiz yapılması, hataların fabrikaya zamanında ve net iletilmesi"];
  function para(k){ return k==="memnuniyet"||k==="ts"||k==="ceza"||k==="kontrat"||k==="satis"||k==="devir"||k==="visa"||k==="etutceza"; }
  function kur(el,sb,mk){
    var I=MASRAF.ic, esc=I.esc, eu=function(v){ return I.eu(v==null||v===""?v:(+v||0)); }, ay=I.ay, fd=I.fd, sayi=I.sayi, V=null, acik={}, duz={};
    var B=I.bant(el,mk?"Şantiye Sorumluları Primi":"Prim Değerlendirme");
    B.b.id=mk?"prim-mk-bant":"prim-kisi-bant";
    function sy(v){ return (+v).toLocaleString("tr-TR",{maximumFractionDigits:2}); }
    function dg(k,v){ return para(k)?eu(v):sy(v); }
    function tr(v){ return v==null?"":String(+v).replace(".",","); }
    function yontem(k,kod){ var ks=kod==="KS"; var P=V.param, y=function(x){ return "%"+(+x).toLocaleString("tr-TR",{maximumFractionDigits:4}); };
      if(kod==="TH") return {memnuniyet:y(P.th_memnuniyet_yuzde)+" × ortalama memnuniyet × toplam kontrat ÷ "+P.th_memnuniyet_bolen,devir:y(P.th_devir_yuzde)+" × devredilen şantiye tutarı",haftalik:sy(P.th_haftalik_eur)+" € × toplantı",visa:y(P.th_visa_yuzde)+" × proje tutarı",etutceza:"−"+y(P.th_etutceza_yuzde)+" × ceza tutarı",numune:sy(P.th_numune_eur)+" € × numune",kanaat:sy(P.th_kanaat_eur)+" € × MK notu (%)"}[k];
      if(ks) return {kontrat:y(P.ks_kontrat_yuzde)+" × kontrol edilen kontrat tutarı",satis:y(P.ks_satis_yuzde)+" × satılan projelerin kontrat tutarı",katilim:sy(P.ks_katilim_eur)+" € × katıldığı toplantı",kanaat:sy(P.ks_kanaat_eur)+" € × MK notu (%)"}[k];
      return {memnuniyet:y(P.memnuniyet_yuzde)+" × ortalama memnuniyet × toplam kontrat ÷ "+P.memnuniyet_bolen,ts:y(P.ts_yuzde)+" × kabul edilen TS tutarı",tutanak:sy(P.tutanak_eur)+" € × cevap adedi",ceza:y(P.ceza_yuzde)+" × itiraz edilen ceza tutarı",
        toplanti:"−"+sy(P.toplanti_eur)+" € × toplantı",fatura:"−"+sy(P.fatura_eur)+" € × kesinti",kanaat:sy(P.kanaat_eur)+" € × MK notu (%)"}[k]; }
    function ozet(a){ var h=a.hesap, on=a.durum==="onaylandi";
      return '<div class="tw"><table data-oz><thead><tr><th>Kriter</th><th>Hesap yöntemi</th><th class="n">Değer</th><th class="n">Ödül</th></tr></thead><tbody>'
        +KR(a.kisi_kod).concat(["kanaat"]).map(function(k){ var x=h[k], d=k==="kanaat"?(x.taban==null?"MK verecek":"%"+sy(x.taban)):k==="memnuniyet"?(+x.taban?"%"+sy(x.oran)+" × "+eu(x.taban):"–"):+x.taban?dg(k,x.taban):"–";
          return '<tr><td>'+AD[k]+'</td><td class="g">'+yontem(k,a.kisi_kod)+'</td><td class="n">'+d+'</td><td class="n">'+(x.tutar==null?"–":eu(x.tutar))+'</td></tr>'; }).join("")
        +'<tr><td><b>Toplam</b></td><td class="g">'+(on?"":"Kanaat notu hariç, geçici")+'</td><td></td><td class="n"><b>'+eu(h.toplam)+'</b></td></tr></tbody></table></div>'; }
    function satir(s,a,yz){ var red=s.durum==="reddedildi", say=s.sayilan!=null||s.sayilan_oran!=null, o=s.sayilan_oran!=null?s.sayilan_oran:s.oran, mm=s.kriter==="memnuniyet";
      var d=dg(s.kriter,s.sayilan!=null?s.sayilan:s.deger)+(s.sayilan!=null?'<div class="g">girilen '+dg(s.kriter,s.deger)+'</div>':'');
      var dgm=!yz?"":mk?(red||say?'<button type="button" class="s" data-say="'+s.id+'">Geri al</button>':'<button type="button" class="s" data-degis="'+s.id+'">Değiştir</button> <button type="button" class="s" data-sayma="'+s.id+'">Sayma</button>')+(s.ekleyen===V.rol?' <button type="button" class="s" data-sil="'+s.id+'">Sil</button>':'')
        :(s.kaynak?'':'<button type="button" class="s" data-duz="'+s.id+'">Düzenle</button> ')+'<button type="button" class="s" data-sil="'+s.id+'">Sil</button>';
      return '<tr'+(red?' class="red"':'')+'><td>'+esc(s.proje)+(s.firma?'<div class="g">'+esc(s.firma)+'</div>':'')+'</td><td>'+fd(s.tarih)+'</td><td>'+esc(s.notu||"")+(s.mk_neden?(red?"<br>":"")+'<div class="'+(red?"uy":"bz")+'">MK: '+esc(s.mk_neden)+'</div>':'')+'</td>'
        +(mm?'<td class="n">'+(o==null?"–":"%"+sy(o))+'</td>':'')+'<td class="n">'+d+'</td><td class="g">'+(s.kaynak==="musteri_anket"?"Anket":s.kaynak==="ob_avenant"?"ÖB kaydı":s.aktarim?"Excel":s.ekleyen==="MK"||s.ekleyen==="MB"?"MK ekledi":"Elle")+'</td><td style="white-space:nowrap">'+dgm+'</td></tr>'; }
    function tablolar(a,yz){ var L=V.satirlar.filter(function(s){ return s.kisi_kod===a.kisi_kod&&s.donem===a.donem; });
      return KR(a.kisi_kod).map(function(k){ var l=L.filter(function(s){ return s.kriter===k; }); if(!l.length) return "";
        return '<div style="margin:12px 0 0"><b>'+AD[k]+'</b><div class="tw"><table><thead><tr><th>Proje</th><th>Tarih</th><th>'+NOTL[k]+'</th>'+(k==="memnuniyet"?'<th class="n">Memnuniyet</th>':'')+'<th class="n">'+DEGL[k]+'</th><th>Kaynak</th><th></th></tr></thead><tbody>'+l.map(function(s){ return satir(s,a,yz); }).join("")+'</tbody></table></div></div>'; }).join("")||'<div class="g" style="margin:8px 0">Bu ay için satır yok.</div>'; }
    function adaylar(a){ var L=V.adaylar.filter(function(c){ return (c.kisi_kod===a.kisi_kod||(mk&&!c.kisi_kod&&KR(a.kisi_kod)===KRS))&&c.tarih.slice(0,7)<=a.donem; }); if(!L.length) return "";
      return '<div class="sr"><b>Kayıtlarda olup listeye alınmamış:</b><div class="tw"><table><tbody>'+L.map(function(c){ return '<tr><td>'+(c.kriter==="ts"?"Kabul edilen TS":"Anket")+'</td><td>'+esc(c.proje)+(c.kisi_kod?'':'<div class="bz">Sorumlusu yazılı değil</div>')+'</td><td>'+fd(c.tarih)+'</td><td>'+esc(c.notu||"")+'</td><td class="n">'+(c.kriter==="ts"?eu(c.deger):"%"+sy(c.oran)+(c.deger==null?' <span class="uy">kontrat tutarı Sel-Arb\'da yok</span>':' · '+eu(c.deger)))+'</td><td>'+(c.deger==null?'':'<button type="button" class="s" data-aday="'+c.kaynak+':'+c.kaynak_id+'">Listeye al</button>')+'</td></tr>'; }).join("")+'</tbody></table></div></div>'; }
    function form(a){ var d=duz[a.kisi_kod+a.donem], K=KR(a.kisi_kod), k=d?d.kriter:K===KRS?"tutanak":K===KRT?"devir":"kontrat", F=K[0]==="memnuniyet"&&!mk?K.slice(1):K;
      return '<div class="fr" data-form style="margin:10px 0"><label>Kriter<select data-f="kriter"'+(d?" disabled":"")+'>'+F.map(function(x){ return '<option value="'+x+'"'+(x===k?" selected":"")+'>'+AD[x]+'</option>'; }).join("")+'</select></label>'
        +'<label>Proje<input data-f="proje" list="prim-prj" style="width:200px" value="'+esc(d?d.proje:"")+'"></label><label data-g="tarih">Tarih<input type="date" data-f="tarih" max="'+I.bugun()+'" value="'+(d&&d.tarih||"")+'"></label>'
        +'<label data-g="oran">Memnuniyet (%)<input data-f="oran" inputmode="decimal" style="width:90px" value="'+tr(d&&d.oran)+'"></label><label><span data-dl></span><input data-f="deger" inputmode="decimal" style="width:120px" value="'+tr(d&&d.deger)+'"></label>'
        +'<label><span data-nl></span><input data-f="notu" style="width:280px" value="'+esc(d&&d.notu||"")+'"></label><button type="button" data-ek>'+(d?"Kaydet":"Ekle")+'</button>'+(d?'<button type="button" class="s" data-vaz>Vazgeç</button>':'')+'</div>'; }
    function alan(f){ var k=f.querySelector('[data-f="kriter"]').value; f.querySelector("[data-dl]").textContent=DEGL[k]; f.querySelector("[data-nl]").textContent=NOTL[k];
      f.querySelector('[data-g="oran"]').hidden=k!=="memnuniyet"; f.querySelector('[data-g="tarih"]').hidden=k==="tutanak"; var i=f.querySelector('[data-f="deger"]'); if((k==="toplanti"||k==="fatura"||k==="katilim"||k==="haftalik"||k==="numune")&&!i.value) i.value="1"; }
    function blok(a){ var yz=a.durum==="acik"||(mk&&a.durum==="mk"), bitti=a.donem<V.simdi, an=a.kisi_kod+a.donem, ad=(V.kisiler.find(function(k){ return k.kod===a.kisi_kod; })||{}).ad||a.kisi_kod;
      if(acik[an]===undefined) acik[an]=mk?a.durum==="mk":a.durum==="acik";
      var n=V.satirlar.filter(function(s){ return s.kisi_kod===a.kisi_kod&&s.donem===a.donem; }).length;
      return '<div class="d'+(acik[an]?' acik':'')+'" data-k="'+a.kisi_kod+'" data-d="'+a.donem+'"><div class="dh"><b>'+(mk?esc(ad):(a.aktarim?"Eylül–Kasım 2026":ay(a.donem)))+'</b><span class="r '+RNK[a.durum]+'">'+(a.durum==="onaylandi"&&a.aktarim?"Geçmiş kayıt":DUR[a.durum])+'</span><span class="g">'+n+' satır</span><b class="sp">'+eu(a.hesap.toplam)+(a.durum==="onaylandi"?'':' <span class="g">kanaat hariç</span>')+'</b>'
        +(a.durum==="acik"&&bitti?'<button type="button" data-gon>'+(mk?"Değerlendirmeye al":"MK\'ya gönder")+'</button>':'')+(mk&&a.durum==="onaylandi"&&!a.aktarim?'<button type="button" class="s" data-geri>Geri aç</button>':'')+'</div><div class="dc">'
        +(a.iade_not&&a.durum==="acik"?'<div class="sr"><b>MK iade etti:</b> '+esc(a.iade_not)+'</div>':'')+(a.mk_not&&a.durum==="onaylandi"?'<div class="g" style="margin:4px 0">'+esc(a.mk_not)+'</div>':'')
        +ozet(a)+(yz?adaylar(a)+form(a):'')+tablolar(a,yz)
        +(mk&&a.durum==="mk"?'<div class="fr" data-onay style="margin:14px 0 0"><label>Kanaat notu (%)<input data-kn inputmode="decimal" style="width:90px"></label><label>Not (kişi görür, isteğe bağlı)<input data-kt style="width:260px"></label><button type="button" data-on>Primi onayla</button><label>İade nedeni<input data-in style="width:200px"></label><button type="button" class="k" data-ia>İade et</button>'
          +'<details style="flex-basis:100%"><summary class="g" style="cursor:pointer">Kanaat notunda dikkate alınacaklar</summary><ul class="g" style="margin:4px 0 0;padding-left:18px">'+(a.kisi_kod==="KS"?KANAATK:a.kisi_kod==="TH"?KANAATT:KANAAT).map(function(x){ return '<li>'+x+'</li>'; }).join("")+'</ul></details></div>':'')+'</div></div>'; }
    function ciz(){
      var A=V.aylar, h='<datalist id="prim-prj">'+V.projeler.map(function(p){ return '<option value="'+esc(p)+'">'; }).join("")+'</datalist><div class="g" style="margin:0 0 8px">'
        +(mk?"Şantiye sorumluları satırlarını kendi formlarında, Kamil Şen Yurt Dışı Satış 1, Toufik Hadjene Etüt formunda girer. Onayladığınız tutar Kasa İcmali'ne kendiliğinden yazılır.":"Satırlarınızı ay içinde giriniz; ay bitince ayın 1'i ile 5'i arasında «MK'ya gönder» düğmesine basınız."+(V.rol==="KS"?"":V.rol==="TH"?" Müşteri anketleri aşağıda hazır gelir; yalnız etüdünü yürüttüğünüz projeleri listeye alınız.":" Anketler ve ÖB'nin kaydettiği kabul edilmiş TS'ler aşağıda hazır gelir."))+'</div>';
      if(mk){ var D=[]; A.forEach(function(a){ if(D.indexOf(a.donem)<0) D.push(a.donem); });
        h+=D.map(function(d){ var L=A.filter(function(a){ return a.donem===d; }).sort(function(x,y){ var s=V.kisiler.map(function(k){ return k.kod; }); return s.indexOf(x.kisi_kod)-s.indexOf(y.kisi_kod); }), on=L.filter(function(a){ return a.durum==="onaylandi"; });
          return '<div style="margin:0 0 14px"><div style="margin:0 0 6px;font-weight:700;color:#16324f">'+(L[0].aktarim?"Eylül–Kasım 2026":ay(d))+' <span class="g" style="font-weight:400">'+(on.length?"onaylanan toplam "+eu(on.reduce(function(t,a){ return t+(+a.hesap.toplam); },0))+(on[0].kasa_donem?" · "+ay(on[0].kasa_donem)+" kasası":""):"")+'</span></div>'+L.map(blok).join("")+'</div>'; }).join("");
        var b=A.filter(function(a){ return a.durum==="mk"; }).length; B.uyar(b?"Değerlendirilecek: "+b:"");
      } else { h+=A.map(blok).join(""); var g=A.filter(function(a){ return a.durum==="acik"&&a.donem<V.simdi; }); B.uyar(g.length?"Gönderilecek: "+g.map(function(a){ return ay(a.donem); }).join(", "):"");
        var c=A.filter(function(a){ return a.durum==="acik"; })[0]; B.bilgi(c?ay(c.donem)+" açık":""); }
      B.g.innerHTML=h; B.g.querySelectorAll("[data-form]").forEach(alan); }
    async function yukle(){ V=await I.rpc(sb,"sant_prim_liste"); ciz(); }
    function yap(q,f,ok){ return I.islem(B,async function(){ await f(); await yukle(); return ok; })(q); }
    B.g.addEventListener("change",function(e){ if(e.target.dataset.f==="kriter") alan(e.target.closest("[data-form]")); });
    B.g.addEventListener("click",function(e){ var t=e.target, dv=t.closest("[data-d]"), q; if(!dv) return; var kk=dv.dataset.k, dn=dv.dataset.d, an=kk+dn, bul=function(id){ return V.satirlar.find(function(s){ return s.id===+id; }); };
      if(q=t.closest("[data-aday]")){ var p=q.dataset.aday.split(":"); return yap(q,function(){ return I.rpc(sb,"sant_prim_kaydet",{p:{kisi_kod:kk,donem:dn,kaynak:p[0],kaynak_id:+p[1]}}); },"Listeye alındı."); }
      if(q=t.closest("[data-ek]")) return yap(q,async function(){ var f=q.closest("[data-form]"), g=function(k){ return f.querySelector('[data-f="'+k+'"]').value.trim(); }, k=g("kriter"), r={id:duz[an]?duz[an].id:null,kisi_kod:kk,donem:dn,kriter:k,proje:g("proje"),tarih:k==="tutanak"?"":g("tarih"),deger:sayi(g("deger")),oran:k==="memnuniyet"?sayi(g("oran")):null,notu:g("notu")};
        await I.rpc(sb,"sant_prim_kaydet",{p:r}); delete duz[an]; },"Kaydedildi.");
      if(t.closest("[data-vaz]")){ delete duz[an]; return ciz(); }
      if(q=t.closest("[data-duz]")){ duz[an]=bul(q.dataset.duz); ciz(); var y=B.g.querySelector('[data-k="'+kk+'"][data-d="'+dn+'"] [data-form]'); if(y) y.scrollIntoView({block:"center"}); return; }
      if(q=t.closest("[data-sil]")){ if(!confirm("Satır silinsin mi?")) return; return yap(q,function(){ return I.rpc(sb,"sant_prim_sil",{p_id:+q.dataset.sil}); },"Satır silindi."); }
      if(q=t.closest("[data-gon]")){ if(!confirm(ay(dn)+" primi "+(mk?"değerlendirmeye alınsın mı? Kişi artık satır ekleyemez.":"MK'ya gönderilsin mi? Gönderdikten sonra satırlar değiştirilemez."))) return; return yap(q,function(){ return I.rpc(sb,"sant_prim_gonder",{p_kisi:kk,p_donem:dn}); },mk?"Değerlendirmeye alındı.":"MK'ya gönderildi."); }
      if(q=t.closest("[data-say]")) return yap(q,function(){ return I.rpc(sb,"sant_prim_satir_karar",{p_id:+q.dataset.say,p_karar:"say"}); },"Satır girildiği gibi sayılıyor.");
      if(q=t.closest("[data-sayma]")){ var n=prompt("Satır neden sayılmıyor?",""); if(!n) return; return yap(q,function(){ return I.rpc(sb,"sant_prim_satir_karar",{p_id:+q.dataset.sayma,p_karar:"sayma",p_neden:n}); },"Satır sayılmıyor."); }
      if(q=t.closest("[data-degis]")){ var s=bul(q.dataset.degis), v=prompt(s.proje+" — sayılacak "+DEGL[s.kriter]+":",tr(s.deger)), o=null; if(v==null) return; if(s.kriter==="memnuniyet"){ o=prompt("Sayılacak memnuniyet (%):",tr(s.oran)); if(o==null) return; } var ne=prompt("Nedeni (ör. proje devam ediyor, yarısı sayıldı):",""); if(!ne) return;
        return yap(q,function(){ return I.rpc(sb,"sant_prim_satir_karar",{p_id:s.id,p_karar:"degistir",p_sayilan:sayi(v),p_oran:sayi(o),p_neden:ne}); },"Satır değiştirildi."); }
      if(q=t.closest("[data-geri]")){ if(!confirm("Onay geri alınsın mı? Kasa satırı da düzelir.")) return; return yap(q,function(){ return I.rpc(sb,"sant_prim_geri_ac",{p_kisi:kk,p_donem:dn}); },"Yeniden değerlendirmede."); }
      if(q=t.closest("[data-on]")){ var x=dv.querySelector("[data-kn]").value, nt=dv.querySelector("[data-kt]").value; return yap(q,async function(){ var z=sayi(x); if(z==null) throw new Error("Kanaat notunu yazınız (0–100)."); await I.rpc(sb,"sant_prim_onayla",{p_kisi:kk,p_donem:dn,p_kanaat:z,p_not:nt}); },"Prim onaylandı; Kasa İcmali'ne yazıldı."); }
      if(q=t.closest("[data-ia]")){ var i=dv.querySelector("[data-in]").value; return yap(q,function(){ return I.rpc(sb,"sant_prim_iade",{p_kisi:kk,p_donem:dn,p_not:i}); },"Kişiye iade edildi."); }
      if(t.closest(".dh")){ acik[an]=!acik[an]; dv.classList.toggle("acik"); } });
    yukle().catch(function(e){ B.msj("Prim okunamadı: "+e.message,true); });
  }
  window.SANTPRIM={kur:kur};
  var t0=Date.now();
  async function oto(){
    var k=document.getElementById("prim-kisi"), m=document.getElementById("prim-mk"), q=document.getElementById("prim-ks"), z=document.getElementById("prim-th"); if(!k&&!m&&!q&&!z) return;
    var cli=(typeof ARB_ACTIVE!=="undefined")?ARB_ACTIVE:null, s=null; if(window.MASRAF&&cli&&!document.getElementById("arb-gate")){ try{ s=await cli.auth.getSession(); }catch(e){} }
    if(!(s&&s.data&&s.data.session)){ if(Date.now()-t0<60000) setTimeout(oto,700); return; }
    if(k&&String(s.data.session.user.email).toLowerCase()!=="int@arbor.com.tr") kur(k,cli,false);
    if(m) kur(m,cli,true);
    if(q&&String(s.data.session.user.email).toLowerCase()==="ks.form@arbor.com.tr") kur(q,cli,false);
    if(z&&window.ARB_KISI_AL&&(ARB_KISI_AL(String(s.data.session.user.email).toLowerCase())||{}).kod==="TH") kur(z,cli,false);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(oto,500); }); else setTimeout(oto,500);
})();
