/* TK-DOSYA (04.12.2026, Melih): proje (YD satırı) bazında dosya arşivi — YD1/YD2 Satış formları ve Teklif Hazırlama.
   Dosyalar Supabase deposu `tk-arsiv` <blok>/<satır>/...; dizin `tk_musteri_dosya` (rpc tk_dosya_liste / tk_dosya_kaydet).
   Eski Teklif biriminin sunucu klasörü (OneDrive Arbor/Teklif_Arsiv) bir kerelik Claude tarafından satırlara bağlanarak buraya alınır.
   CEVIRI (17.12.2026, Melih): «🌐 Dosya çevir» — projenin dosyaları Türkçeye çevrilir (app/ceviri.js).
   45 MB'tan büyük dosyalar 45 MB'lık parçalar hâlinde (<yol>.p0, .p1 …) yüklenir, indirmede birleştirilir. */
(function () {
  "use strict";
  var PARCA = 45 * 1024 * 1024;
  function sbc() {
    try { if (typeof ARB_GATE_SB !== "undefined" && ARB_GATE_SB) return ARB_GATE_SB; } catch (e) {}
    try { if (typeof sb !== "undefined" && sb) return sb; } catch (e) {}
    return null;
  }
  async function istemci() {
    var c = sbc();
    try { if (c) { var s = await c.auth.getSession(); if (s && s.data && s.data.session) return c; } } catch (e) {}
    try { if (typeof ARB_MB_SB !== "undefined" && ARB_MB_SB) { var s2 = await ARB_MB_SB.auth.getSession(); if (s2 && s2.data && s2.data.session) return ARB_MB_SB; } } catch (e) {}
    return c;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function boy(n) { n = +n || 0; if (n > 1048576) return (n / 1048576).toFixed(1) + " MB"; if (n > 1024) return Math.round(n / 1024) + " KB"; return n + " B"; }
  function guvenli(ad) { return String(ad).normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/İ/g, "I").replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 120) || "dosya"; }
  function kisi() { try { return window.ARB_KISI || window.ARB_EM || ""; } catch (e) { return ""; } }

  var css = document.createElement("style");
  css.textContent = "#tkd-bg{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:9998;display:none}" +
    "#tkd{position:fixed;left:50%;top:2.5vh;transform:translateX(-50%);width:95vw;height:95vh;overflow:auto;background:#fff;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.3);z-index:9999;display:none;font:13px system-ui,Segoe UI,sans-serif;color:#1d2b3a}" +
    "#tkd h3{margin:0;padding:12px 16px;background:#1f3a5a;color:#fff;font-size:15px;display:flex;justify-content:space-between;align-items:center;border-radius:10px 10px 0 0}" +
    "#tkd h3 button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}" +
    "#tkd .ic{padding:12px 16px}#tkd table{width:100%;border-collapse:collapse}#tkd td,#tkd th{border-bottom:1px solid #e3e8ee;padding:5px 6px;text-align:left;vertical-align:top}" +
    "#tkd th{background:#f3f6f9;font-weight:600}#tkd .kl{background:#eef3f8;font-weight:600;color:#33506e}#tkd a{color:#1f5fa8;cursor:pointer;text-decoration:none}" +
    "#tkd .drop{margin-top:10px;border:2px dashed #9db3c8;border-radius:8px;padding:14px;text-align:center;color:#4a6481;cursor:pointer}#tkd .drop.on{background:#eef5fc;border-color:#1f5fa8}" +
    "#tkd .dur{margin-top:6px;color:#6a7888;min-height:16px}.tkd-btn{cursor:pointer;font-size:12px;margin-left:3px;text-decoration:none}" +
    /* TK-DOSYA-TARAYICI */
    "#tkd .tar{display:flex;gap:12px;align-items:stretch;margin-bottom:10px;border:1px solid #d9e1e9;border-radius:8px;overflow:hidden}#tkd .sol{width:330px;flex:none;display:flex;flex-direction:column;background:#f7f9fb;border-right:1px solid #d9e1e9}#tkd .sol.kp{width:auto}#tkd .sol.kp .agac,#tkd .sol.kp [data-gen],#tkd .sol.kp [data-dar]{display:none}#tkd .abas{display:flex;gap:5px;flex-wrap:wrap;padding:7px 8px;border-bottom:1px solid #d9e1e9}#tkd .abas button{font:inherit;font-size:12px;cursor:pointer;border:1px solid #9db3c8;border-radius:6px;background:#fff;padding:3px 7px}#tkd .agac{flex:1;padding:8px 0;max-height:66vh;overflow:auto}#tkd .agac div.bos span{color:#7b8896}" +
    "#tkd .agac div{display:flex;gap:6px;padding:4px 10px 4px 0;cursor:pointer;line-height:1.3;overflow-wrap:anywhere}#tkd .agac div:hover{background:#e9f0f7}#tkd .agac div.sec{background:#dbe8f5;font-weight:600}#tkd .agac i{font-style:normal;width:12px;flex:none;color:#5a6b7c;text-align:center}#tkd .agac u{margin-left:auto;text-decoration:none;color:#6a7888;font-weight:400}" +
    "#tkd .sk{width:26px;text-align:center}#tkd .sk input{width:16px;height:16px;cursor:pointer;margin:1px 0}#tkd .ubas{float:right;padding:5px 0}#tkd .ubas button{font:inherit;cursor:pointer;border:1px solid #1f5fa8;border-radius:6px;background:#1f5fa8;color:#fff;padding:5px 12px}#tkd .ubas button:disabled{background:#eef1f4;color:#6a7888;border-color:#c9d2db;cursor:default}" +
    "#tkd .orta{flex:1;min-width:0;max-height:71vh;overflow:auto;padding-right:8px}#tkd .orta b.bs{display:block;padding:8px 6px;color:#33506e}#tkd .orta th{position:sticky;top:0;white-space:nowrap}#tkd .orta td{overflow-wrap:anywhere}#tkd .orta td.nw{white-space:nowrap;overflow-wrap:normal}" +
    /* TK-TARAYICI-5 (31.12.2026, Deniz Aslan; Melih «a») */
    "#tkd .ara{display:flex;gap:8px;align-items:center;margin-bottom:8px}#tkd .ara input{font:inherit;flex:1;max-width:460px;border:1px solid #9db3c8;border-radius:6px;padding:7px 10px}#tkd .orta.on{outline:3px dashed #1f5fa8;outline-offset:-4px;background:#eef5fc}#tkd .bilgi{padding:6px;color:#4a6481}#tkd .bilgi button{font:inherit;cursor:pointer;border:0;background:none;color:#1f5fa8;text-decoration:underline;padding:0}#tkd .ubas select{font:inherit;padding:5px;max-width:230px}" +
    "#tkz{position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font:13px system-ui,Segoe UI,sans-serif;color:#1d2b3a}#tkz>div{background:#fff;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.35);width:min(680px,94vw);max-height:80vh;display:flex;flex-direction:column;overflow:hidden}#tkz h4{margin:0;padding:10px 14px;background:#1f3a5a;color:#fff;font-size:14px;display:flex;gap:10px;justify-content:space-between;overflow-wrap:anywhere}#tkz h4 button{background:none;border:0;color:#fff;font-size:17px;cursor:pointer}#tkz .zl{overflow:auto;padding:6px 14px 12px}#tkz table{width:100%;border-collapse:collapse}#tkz td{border-bottom:1px solid #e3e8ee;padding:5px 4px;overflow-wrap:anywhere}#tkz td.zb{white-space:nowrap;color:#6a7888;text-align:right}#tkz td.zk{font-weight:600;color:#33506e;background:#eef3f8}#tkz a,#tkd a[data-zip]{color:#1f5fa8;cursor:pointer;text-decoration:none}" +
    "@media(max-width:760px){#tkd .tar{flex-direction:column}#tkd .sol{width:auto;border-right:0;border-bottom:1px solid #d9e1e9}#tkd .agac{max-height:28vh}}";
  document.head.appendChild(css);
  var bg = document.createElement("div"); bg.id = "tkd-bg";
  var pn = document.createElement("div"); pn.id = "tkd";
  document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(bg); document.body.appendChild(pn); });
  if (document.body) { document.body.appendChild(bg); document.body.appendChild(pn); }
  bg.onclick = kapat;
  function kapat() { zipKapat(); bg.style.display = "none"; pn.style.display = "none"; }

  function zipKapat() { var z = document.getElementById("tkz"); if (z) z.remove(); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.getElementById("tkz")) { e.stopImmediatePropagation(); zipKapat(); } }, true);
  /* TK-ETUT-KLASOR (30.12.2026, Melih): ayar {salt:true} = yalnız görüntüleme (şantiye formları); {etut:true, part} = ETÜT alt klasörüne yükleme (PGD formu) */
  var AKTIF = { satir: null, baslik: "", ayar: {} };
  async function ac(satir, baslik, ayar) {
    AKTIF = { satir: +satir, baslik: baslik || "", ayar: ayar || {} };
    bg.style.display = "block"; pn.style.display = "block";
    pn.innerHTML = "<h3><span>📁 Proje dosyaları — #" + esc(satir) + (baslik ? " · " + esc(baslik) : "") + "</span><button title='Kapat'>✕</button></h3><div class='ic'><div class='dur'>Yükleniyor…</div></div>";
    pn.querySelector("h3 button").onclick = kapat;
    await yenile();
  }
  async function yenile() {
    var c = await istemci(); var ic = pn.querySelector(".ic"), AY = AKTIF.ayar, benim = AKTIF;
    if (!c) { ic.innerHTML = "<div class='dur'>Oturum bulunamadı.</div>"; return; }
    var r = await c.rpc("tk_dosya_liste", { p_satir: AKTIF.satir });
    if (r.error) { ic.innerHTML = "<div class='dur'>Hata: " + esc(r.error.message) + "</div>"; return; }
    var L = r.data || [], h = "";
    var ka = await c.rpc("tk_arsiv_klasorleri", { p_satir: AKTIF.satir }); /* TK-ARSIV-ONEDRIVE · TK-OD: dosyalar tek yer OneDrive */
    if (!ka.error && ka.data && ka.data.length) {
      h += "<div style='margin-bottom:10px;padding:8px 10px;background:#fff8e6;border:1px solid #f0d58c;border-radius:6px'><b>Proje dosyaları (OneDrive)</b> — klasörü açıp dosyaları görebilir ve indirebilirsiniz:";
      ka.data.forEach(function (k) { h += "<div style='margin-top:4px'>📂 <a href='" + esc(k.link) + "' target='_blank' rel='noopener'>" + esc(k.klasor) + "</a> <span style='color:#6a7888'>(" + boy(k.boyut) + ")</span></div>"; });
      h += "</div>";
    } else if (!ka.error) {
      h += "<div style='margin-bottom:10px;color:#8a6d1f'>" + (AY.salt ? "Bu projede size açılmış klasör henüz yok" : "Bu projenin OneDrive klasörü henüz yok") + (AY.salt ? "." /* SANT-KLASOR-YETKI */ : "; ilk dosya eklendiğinde otomatik açılır.") + "</div>";
    }
    var so = await c.rpc("tk_dosya_tara", { p_satir: AKTIF.satir }); /* TK-DOSYA-TARAYICI (30.12.2026, Deniz Aslan; Melih «12a»); TK-SON-YUKLENEN: açılış görünümü */
    var TL = so.error ? [] : so.data || [];
    var sb1 = await c.rpc("tk_klasor_sablon_liste", { p_satir: AKTIF.satir }), SB = sb1.error ? [] : (sb1.data || []).map(function (x) { return x.yol; }); /* TK-KLASOR-SABLON (30.12.2026, Deniz Aslan; Melih «3a»): boş klasörler de ağaçta */
    if (so.error) h += "<div class='dur'>Dosya listesi okunamadı: " + esc(so.error.message) + "</div>";
    else if (TL.length || SB.length) h += "<div class='ara'><input type='search' data-ara placeholder='Doküman ara: ad, doküman no, uzantı…' aria-label='Doküman ara'></div><div class='tar'><div class='sol'><div class='abas'><button type='button' data-pnl title='Klasör panelini aç / kapat'>◀ Klasörler</button><button type='button' data-gen>Tümünü Genişlet</button><button type='button' data-dar>Tümünü Daralt</button></div><div class='agac'></div></div><div class='orta'></div></div>";
    var EK = null;
    if (AY.etut) { var ek = await c.rpc("tk_etut_klasorler", { p_satir: AKTIF.satir }); EK = ek.data || []; }
    if (benim !== AKTIF) return; /* bu arada başka proje açıldı */
    if (window.ARB_CEVIRI && !AY.salt) h += "<div style='margin-bottom:10px'><button type='button' data-cvdos style='font:inherit;cursor:pointer;border:1px solid #9db3c8;border-radius:6px;background:#f3f7fb;padding:5px 10px'>🌐 Dosya çevir (Türkçe)</button></div>";
    if (!L.length || AY.salt) h += "<div class='dur'></div>";
    else {
      h += "<table><thead><tr><th>Dosya</th><th style='width:90px'>Boyut</th><th style='width:110px'>Kaynak</th><th style='width:90px'>Tarih</th></tr></thead><tbody>";
      var onc = null;
      L.forEach(function (d) {
        var kl = d.klasor || (d.kaynak === "form" ? "Formdan eklenenler" : d.kaynak === "temas" ? "İlk temas maili ekleri" : "");
        if (kl !== onc) { onc = kl; if (kl) h += "<tr><td colspan='4' class='kl'>" + esc(kl) + "</td></tr>"; }
        h += "<tr><td><a data-y='" + esc(d.dosya_yolu) + "' data-p='" + (d.parca || 0) + "' data-a='" + esc(d.dosya_adi) + "'>⬇ " + esc(d.dosya_adi) + "</a></td><td>" + boy(d.boyut) + "</td><td>" + esc(d.kaynak === "form" ? (d.yukleyen || "form") : d.kaynak === "temas" ? "İlk temas" : d.kaynak === "arsiv" ? "Eski arşiv" : d.kaynak || "") + "</td><td>" + esc(String(d.created_at || "").slice(0, 10).split("-").reverse().join(".")) + "</td></tr>";
      });
      h += "</tbody></table>";
    }
    if (AY.etut) h += "<div style='margin-top:12px'><b>Etüt klasörüne dosya ekle</b><div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:6px'><select id='tkd-ek' style='font:inherit;padding:5px'><option value=''>Klasör seçiniz…</option>" + EK.map(function (k) { return "<option data-p='" + (k.part ? 1 : 0) + "'>" + esc(k.ad) + "</option>"; }).join("") + "</select><input id='tkd-ep' maxlength='40' placeholder='Part (varsa)' value='" + esc(AY.part || "") + "' style='font:inherit;padding:5px;width:150px'></div></div>";
    if (!AY.salt) h += "<div class='drop'>Dosya eklemek için buraya sürükleyin ya da tıklayın — projenin OneDrive klasörüne kaydedilir<input type='file' multiple style='display:none'></div>";
    if (!AY.salt) h += "<div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center;color:#4a6481'><span>Yüklenecek dosyanın bilgileri (isteğe bağlı):</span><select id='tkd-dp' style='font:inherit;padding:5px'>" + ["", "Etüt", "Teklif", "Satış", "Şantiye", "Üretim"].map(function (x) { return "<option value='" + x + "'>" + (x || "Departman (kendiliğinden)") + "</option>"; }).join("") + "</select>" + (AY.etut ? "" : "<input id='tkd-ep' maxlength='40' placeholder='İlgili part' style='font:inherit;padding:5px;width:130px'>") + "<input id='tkd-dn' maxlength='60' placeholder='Doküman no' style='font:inherit;padding:5px;width:150px'></div>";
    h += "<div class='dur' id='tkd-dur'></div>";
    ic.innerHTML = h;
    if (ic.querySelector(".tar")) tarayici(ic.querySelector(".tar"), TL, SB, AY.etut, EK || []);
    var eks = document.getElementById("tkd-ek"), ekp = document.getElementById("tkd-ep");
    if (eks) eks.onchange = function () { var o = eks.selectedOptions[0]; ekp.style.visibility = o && o.dataset.p === "0" ? "hidden" : ""; };
    var cv = ic.querySelector("[data-cvdos]"); if (cv) cv.onclick = function () { ARB_CEVIRI.proje(AKTIF.satir, AKTIF.baslik); };
    ic.querySelectorAll("a[data-y]").forEach(function (a) { a.onclick = function () { indir(a.dataset.y, +a.dataset.p, a.dataset.a); }; });
    var dr = ic.querySelector(".drop"); if (!dr) return; var inp = dr.querySelector("input");
    dr.onclick = function (e) { if (e.target !== inp) inp.click(); };
    inp.onchange = function () { yukle(inp.files); };
    dr.ondragover = function (e) { e.preventDefault(); dr.classList.add("on"); };
    dr.ondragleave = function () { dr.classList.remove("on"); };
    dr.ondrop = function (e) { e.preventDefault(); dr.classList.remove("on"); yukle(e.dataTransfer.files); };
  }
  /* TK-DOSYA-TARAYICI: solda girintili klasör ağacı, ortada dokümanlar; açılışta son yüklenenler, klasöre basınca o klasör ve alt klasörleri */
  function agacKur(L, S) {
    var K = { ad: "", yol: "", alt: {}, n: 0 };
    L.forEach(function (d) {
      var n = K, y = "", ar = arsivde(d), ic = !ar; if (ic) K.n++; /* arşivdeki doküman yalnız 0-Arşiv'de sayılır */
      String(d.klasor || "").split("/").filter(Boolean).forEach(function (p) { y = y ? y + "/" + p : p; n = n.alt[p] || (n.alt[p] = { ad: p, yol: y, alt: {}, n: 0 }); if (p === "0-Arşiv") ic = true; if (ic) n.n++; });
    });
    (S || []).forEach(function (yol) { var n = K, y = ""; String(yol).split("/").filter(Boolean).forEach(function (p) { y = y ? y + "/" + p : p; n = n.alt[p] || (n.alt[p] = { ad: p, yol: y, alt: {}, n: 0 }); }); });
    return K;
  }
  function icinde(d, yol) { var k = String(d.klasor || ""); return !yol || k === yol || k.indexOf(yol + "/") === 0; }
  function arsivde(d) { return /(^|\/)0-Arşiv(\/|$)/.test(String(d.klasor || "")); }
  /* TK-TARAYICI-5: zip'ten çıkan dokümanlar listede ve ağaçta görünmez, zip'e basınca açılır; arşivdekiler yalnız 0-Arşiv klasöründe görünür */
  function zipIci(L) { var V = {}; L.forEach(function (d) { V[d.id] = 1; }); return function (d) { return d.zip_id != null && !!V[d.zip_id]; }; }
  function gorunur(L, SEC) { var a = /(^|\/)0-Arşiv(\/|$)/.test(String(SEC || "")); return L.filter(function (d) { return icinde(d, SEC) && (a || !arsivde(d)); }); }
  function sade(s) { return String(s == null ? "" : s).replace(/[İIı]/g, "i").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); }
  function bul(L, q) { var T = sade(q).split(/\s+/).filter(Boolean); return L.filter(function (d) { var m = sade([d.ad, d.dokuman_no, "." + (d.uzanti || "")].join(" ")); return T.every(function (t) { return m.indexOf(t) >= 0; }); }); }
  /* seçili klasöre yükleme: Etüt'ün yükleyebildiği klasör ya da onun altı; 0-Arşiv olmaz */
  function yukHedef(SEC, EK) { if (!SEC || /(^|\/)0-Arşiv(\/|$)/.test(SEC)) return null; return EK.some(function (k) { var y = /^00-/.test(k.ad) ? k.ad : "ETÜT/" + k.ad; return SEC === y || SEC.indexOf(y + "/") === 0; }) ? SEC : null; }
  function yollar(K) { var o = []; (function g(n) { Object.keys(n.alt).forEach(function (a) { o.push(n.alt[a].yol); g(n.alt[a]); }); })(K); return o; }
  function tarayici(kap, L, S, ETUT, EK) {
    var zi = zipIci(L), HL = L, ZC = {}, ARA = "", ARS = false, ST = AKTIF.st; /* HL: zip içleri dahil hepsi */
    HL.forEach(function (d) { if (d.zip_id != null) (ZC[d.zip_id] = ZC[d.zip_id] || []).push(d); });
    L = HL.filter(function (d) { return !zi(d); });
    var K = agacKur(L, S), sol = kap.querySelector(".sol"), SEC = ST ? ST.sec : null, ACK = ST ? ST.ack : {}, ag = kap.querySelector(".agac"), or = kap.querySelector(".orta"), CK = {}, MES = false; /* CK: seçilen dosya id'leri; klasör değişince korunur */
    if (!ST) Object.keys(K.alt).forEach(function (a) { ACK[a] = 1; });
    function dal(n, d) {
      return Object.keys(n.alt).sort(function (a, b) { return a.localeCompare(b, "tr", { numeric: true }); }).map(function (a) {
        var x = n.alt[a], v = Object.keys(x.alt).length > 0;
        return "<div data-k='" + esc(x.yol) + "' class='" + (SEC === x.yol ? "sec" : "") + (x.n ? "" : " bos") + "' style='padding-left:" + (10 + d * 16) + "px'><i data-ac='" + (v ? 1 : 0) + "'>" + (v ? (ACK[x.yol] ? "▾" : "▸") : "") + "</i><span>" + esc(x.ad) + "</span><u>" + x.n + "</u></div>" + (v && ACK[x.yol] ? dal(x, d + 1) : "");
      }).join("");
    }
    function ciz() {
      AKTIF.st = { sec: SEC, ack: ACK }; /* yükleme / taşıma sonrası aynı klasörde kalınır */
      ag.innerHTML = "<div data-son class='" + (SEC === null ? "sec" : "") + "' style='padding-left:10px'><i>🕘</i><span>Son yüklenenler</span></div><div data-k='' class='" + (SEC === "" ? "sec" : "") + "' style='padding-left:10px'><i></i><span>Tüm dokümanlar</span><u>" + K.n + "</u></div>" + dal(K, 0);
      var S, bilgi = "", bas = SEC === null ? "Son yüklenenler" : SEC ? esc(SEC) : "Tüm dokümanlar", hd = ETUT && !ARA ? yukHedef(SEC, EK) : null;
      if (ARA) { var B = bul(HL, ARA), BA = B.filter(arsivde); S = ARS ? B : B.filter(function (d) { return !arsivde(d); }); bas = "Arama: «" + esc(ARA) + "» — " + S.length + " doküman"; if (BA.length && !ARS) bilgi = "<div class='bilgi'>0-Arşiv klasörlerinde " + BA.length + " eşleşme daha var. <button type='button' data-ars>Göster</button></div>"; }
      else { S = gorunur(L, SEC); if (SEC === null) S = S.slice(0, 30); if (hd) bilgi = "<div class='bilgi'>Bu klasöre yüklemek için dosyaları buraya sürükleyip bırakın.</div>"; }
      GOR = S.filter(function (d) { return d.durum === "tamam"; });
      or.innerHTML = "<div class='ubas'>" + (ETUT ? "<button type='button' data-arsiv title='Seçilen dokümanlar bulundukları klasörün 0-Arşiv klasörüne taşınır; silinmez' style='margin-right:6px;background:#fff;color:#1f5fa8'>Arşive taşı</button><span data-gerikap style='display:none;margin-right:6px'><select data-geriyer aria-label='Taşınacak klasör'><option value=''>Asıl klasörüne</option>" + EK.map(function (k) { return "<option>" + esc(k.ad) + "</option>"; }).join("") + "</select> <button type='button' data-geri style='background:#fff;color:#1f5fa8'></button></span>" : "") + "<button type='button' data-indir></button></div><b class='bs'>" + bas + "</b>" + bilgi + "<table><thead><tr><th class='sk'><input type='checkbox' data-hep title='Görünenlerin tümünü seç' aria-label='Tümünü seç'></th><th>Doküman Adı</th><th>Uzantı</th><th>Proje</th><th>Firma</th><th>Departman</th><th>İlgili Part</th><th>Doküman No</th><th>Tarih</th></tr></thead><tbody>" + S.map(function (d) {
        var tr = d.tarih ? new Date(d.tarih).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric" }) : "";
        return "<tr><td class='sk'>" + (d.durum === "tamam" ? "<input type='checkbox' data-id='" + (+d.id) + "'" + (CK[d.id] ? " checked" : "") + " aria-label='Seç: " + esc(d.ad) + "'>" : "") + "</td><td>" + (ZC[d.id] || d.uzanti === "zip" ? "<a data-zip='" + (+d.id) + "' title='İçindekileri göster'>🗜 " + esc(d.ad) + "</a>" : esc(d.ad)) + "<div style='color:" + (d.durum === "hata" ? "#b40000" : "#6a7888") + ";font-size:12px'>" + (d.durum === "tamam" ? boy(d.boyut) : esc(d.durum)) + ((SEC === null || ARA) && d.klasor ? " · " + esc(d.klasor) : "") + "</div></td><td class='nw'>" + esc(d.uzanti) + "</td><td>" + esc(d.proje) + "</td><td>" + esc(d.firma) + "</td><td>" + esc(d.departman) + "</td><td>" + esc(d.part) + "</td><td>" + esc(d.dokuman_no) + "</td><td class='nw'>" + tr + "</td></tr>";
      }).join("") + "</tbody></table>" + (S.length ? "" : "<div class='dur' style='padding:8px 6px'>" + (ARA ? "Eşleşen doküman yok." : "Bu klasörde henüz dosya yok.") + "</div>");
      dugme();
    }
    var GOR = [], ILER = "";
    function secili() { return HL.filter(function (d) { return CK[d.id]; }); }
    function dugme(y) {
      var b = or.querySelector("[data-indir]"), n = secili().length, h = or.querySelector("[data-hep]"), g = GOR.filter(function (d) { return CK[d.id]; }).length;
      if (y !== undefined) ILER = y;
      b.textContent = MES ? "Hazırlanıyor… " + ILER : "Seçilenleri İndir (" + n + ")";
      var ar = or.querySelector("[data-arsiv]"); if (ar) { var na = secili().filter(function (d) { return !arsivde(d); }).length; ar.disabled = MES || !na; ar.textContent = "Arşive taşı (" + na + ")"; var ng = secili().filter(arsivde).length, gk = or.querySelector("[data-gerikap]"), gb = gk.querySelector("[data-geri]"); gk.style.display = ng ? "" : "none"; gb.disabled = MES; gb.textContent = "Arşivden çıkar (" + ng + ")"; }
      b.disabled = MES || !n; h.checked = !!GOR.length && g === GOR.length; h.indeterminate = g > 0 && g < GOR.length; h.disabled = !GOR.length;
    }
    or.addEventListener("change", function (e) {
      var x = e.target;
      if (x.hasAttribute("data-hep")) { GOR.forEach(function (d) { if (x.checked) CK[d.id] = 1; else delete CK[d.id]; }); or.querySelectorAll("input[data-id]").forEach(function (c) { c.checked = x.checked; }); }
      else if (x.dataset.id) { if (x.checked) CK[x.dataset.id] = 1; else delete CK[x.dataset.id]; }
      else return;
      dugme();
    });
    /* TK-KLASOR-DUZEN2 (31.12.2026, Deniz Aslan; Melih «1a»): yalnız Etüt; dosya bulunduğu klasörün «0-Arşiv»ine taşınır */
    or.addEventListener("click", async function (e) {
      var gr = !!e.target.closest("[data-geri]"); if ((!gr && !e.target.closest("[data-arsiv]")) || MES) return;
      var D = secili().filter(function (d) { return arsivde(d) === gr; }), yer = gr ? or.querySelector("[data-geriyer]").value : ""; if (!D.length) return;
      if (!confirm(D.length + (gr ? " doküman arşivden çıkarılıp " + (yer ? "«" + yer + "» klasörüne" : "asıl klasörüne") + " taşınacak. Devam edilsin mi?" : " doküman bulunduğu klasörün «0-Arşiv» klasörüne taşınacak. Devam edilsin mi?"))) return;
      MES = true; dugme("");
      var H = [], B = [], c = await istemci(), benim = AKTIF;
      for (var i = 0; i < D.length; i++) { var r = gr ? await c.rpc("tk_dosya_arsivden", { p_id: D[i].id, p_kisi: String(kisi() || ""), p_klasor: yer }) : await c.rpc("tk_dosya_arsivle", { p_id: D[i].id, p_kisi: String(kisi() || "") }); if (r.error) H.push(D[i].ad + ": " + r.error.message); else B.push(D[i]); }
      for (var t0 = Date.now(); B.length && Date.now() - t0 < 120000;) {
        await new Promise(function (z) { setTimeout(z, 3000); });
        var q = await c.rpc("tk_dosya_arsiv_durum", { p_ids: B.map(function (d) { return d.id; }) }), M = {}; (q.data || []).forEach(function (x) { M[x.id] = x.durum; });
        B = B.filter(function (d) { var s = M[d.id]; if (s === "tamam") return false; if (/^hata/.test(s || "")) { H.push(d.ad + ": " + s.slice(6)); return false; } return true; });
      }
      if (B.length) H.push(B.length + " dokümanın taşınması sürüyor; pencereyi birazdan yeniden açınız.");
      if (H.length) alert(H.join("\n"));
      if (benim === AKTIF) await yenile();
    });
    or.addEventListener("click", async function (e) {
      if (!e.target.closest("[data-indir]") || MES) return;
      var D = secili(); if (!D.length) return;
      MES = true; dugme("");
      try { var r = await topluIndir(D, dugme); CK = {}; or.querySelectorAll("input[data-id]").forEach(function (c) { c.checked = false; }); if (r.hata.length) alert(r.n + " dosya indirildi, " + r.hata.length + " dosya okunamadı:\n" + r.hata.join("\n")); }
      catch (x) { alert("İndirilemedi: " + (x.message || x)); }
      MES = false; dugme();
    });
    or.addEventListener("click", function (e) {
      if (e.target.closest("[data-ars]")) { ARS = true; ciz(); return; }
      var z = e.target.closest("a[data-zip]"); if (z) zipAc(HL.filter(function (d) { return String(d.id) === z.dataset.zip; })[0], ZC);
    });
    var ai = kap.parentNode.querySelector("[data-ara]"), at;
    if (ai) ai.oninput = function () { clearTimeout(at); at = setTimeout(function () { ARA = ai.value.trim(); ARS = false; ciz(); or.scrollTop = 0; }, 150); };
    function dosyali(e) { return ETUT && e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0; }
    or.addEventListener("dragover", function (e) { if (!dosyali(e)) return; e.preventDefault(); var v = !ARA && yukHedef(SEC, EK); e.dataTransfer.dropEffect = v ? "copy" : "none"; or.classList.toggle("on", !!v); });
    or.addEventListener("dragleave", function (e) { if (!or.contains(e.relatedTarget)) or.classList.remove("on"); });
    or.addEventListener("drop", function (e) { if (!dosyali(e)) return; e.preventDefault(); or.classList.remove("on"); var v = !ARA && yukHedef(SEC, EK); if (v) yukle(e.dataTransfer.files, v); });
    kap.querySelector("[data-gen]").onclick = function () { yollar(K).forEach(function (y) { ACK[y] = 1; }); ciz(); };
    kap.querySelector("[data-dar]").onclick = function () { ACK = {}; ciz(); };
    kap.querySelector("[data-pnl]").onclick = function () { this.textContent = sol.classList.toggle("kp") ? "▶ Klasörler" : "◀ Klasörler"; };
    ag.onclick = function (e) {
      var s = e.target.closest("div[data-son],div[data-k]"); if (!s || !ag.contains(s)) return;
      if (s.hasAttribute("data-son")) SEC = null;
      else { var k = s.dataset.k; if (e.target.dataset.ac === "1") ACK[k] = !ACK[k]; else { SEC = k; if (k) ACK[k] = 1; } }
      if (e.target.dataset.ac !== "1") { clearTimeout(at); ARA = ""; ARS = false; if (ai) ai.value = ""; }
      ciz(); or.scrollTop = 0;
    };
    ciz();
  }
  /* zip'in içindekiler küçük pencerede; iç zip'e basınca o açılır, dosya tek tek indirilir */
  function zipAc(z, ZC) {
    if (!z) return; zipKapat();
    var C = (ZC[z.id] || []).slice(), Y = C.map(function (d) { return String(d.klasor || "").split("/").filter(function (p) { return p && p !== "0-Arşiv"; }); }), on = 0;
    while (Y.length && Y.every(function (y) { return y.length > on && y[on] === Y[0][on]; })) on++;
    var G = {}; C.forEach(function (d, i) { var k = Y[i].slice(on).join("/"); (G[k] = G[k] || []).push(d); });
    var w = document.createElement("div"); w.id = "tkz";
    w.innerHTML = "<div role='dialog' aria-label='Zip içeriği'><h4><span>🗜 " + esc(z.ad) + " · " + C.length + " dosya</span><button type='button' title='Kapat'>✕</button></h4><div class='zl'>" + (C.length ? "<table>" + Object.keys(G).sort(function (a, b) { return a.localeCompare(b, "tr", { numeric: true }); }).map(function (k) {
      return (k ? "<tr><td class='zk' colspan='2'>" + esc(k) + "</td></tr>" : "") + G[k].sort(function (a, b) { return String(a.ad).localeCompare(String(b.ad), "tr", { numeric: true }); }).map(function (d) { return "<tr><td>" + (d.durum !== "tamam" ? esc(d.ad) + " (" + esc(d.durum) + ")" : ZC[d.id] ? "<a data-z='" + (+d.id) + "'>🗜 " + esc(d.ad) + "</a>" : "<a data-d='" + (+d.id) + "' title='İndir'>⬇ " + esc(d.ad) + "</a>") + "</td><td class='zb'>" + boy(d.boyut) + "</td></tr>"; }).join("");
    }).join("") + "</table>" : "<p>Zip'in içeriği listelenemiyor: yeni yüklendiyse birazdan yeniden açınız, değilse zip'i seçip indiriniz.</p>") + "</div></div>";
    document.body.appendChild(w);
    w.onclick = async function (e) {
      if (e.target === w || e.target.closest("h4 button")) return zipKapat();
      var a = e.target.closest("a"); if (!a || a.dataset.m) return;
      var d = C.filter(function (x) { return String(x.id) === (a.dataset.z || a.dataset.d); })[0]; if (!d) return;
      if (a.dataset.z) return zipAc(d, ZC);
      var t = a.textContent; a.dataset.m = 1; a.textContent = "Hazırlanıyor… " + d.ad;
      try { await topluIndir([d], function () {}); } catch (x) { alert("İndirilemedi: " + (x.message || x)); }
      a.textContent = t; delete a.dataset.m;
    };
  }
  /* TK-TOPLU-INDIR (30.12.2026, Deniz Aslan; Melih «a»): seçilen dokümanlar; tek dosya kendi adıyla, birden çoğu tek ZIP. Dosya baytları edge `ceviri` {islem:"dosya"} ile gelir (dosyalar OneDrive'da). */
  function zipAdlari(L) {
    var var_ = {};
    return L.map(function (d) {
      var ad = String(d.ad || "dosya").replace(/[\\/:*?"<>|\x00-\x1f]/g, "_"), m = /^(.*?)(\.[^.]{1,8})?$/.exec(ad), s = ad, n = 1;
      while (var_[s.toLowerCase()]) s = m[1] + " (" + (++n) + ")" + (m[2] || "");
      var_[s.toLowerCase()] = 1; return s;
    });
  }
  function gun() { return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }); }
  function kaydet(b, ad) { var a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  async function baytlar(id) {
    var c = await istemci(), U = "https://zehysygpqxqmrzangvuc.supabase.co/functions/v1/ceviri", K = "sb_publishable_ZCcDv4S7qH1hc9tuiv4__A_YVxmIpWc";
    for (var t0 = Date.now(); ;) {
      var s = await c.auth.getSession(), tok = s && s.data && s.data.session && s.data.session.access_token; if (!tok) throw new Error("Oturum bulunamadı");
      var r = await fetch(U, { method: "POST", headers: { "Content-Type": "application/json", apikey: K, Authorization: "Bearer " + tok }, body: JSON.stringify({ islem: "dosya", tur: "proje", id: id }) });
      if (r.status === 202) { if (Date.now() - t0 > 150000) throw new Error("OneDrive yanıt vermedi"); await new Promise(function (z) { setTimeout(z, 3000); }); continue; }
      if (!r.ok) { var e = await r.json().catch(function () { return {}; }); throw new Error(e.error || "HTTP " + r.status); }
      return await r.blob();
    }
  }
  var ZIPS = null;
  function jszip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return ZIPS || (ZIPS = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"; s.onload = function () { ok(window.JSZip); }; s.onerror = function () { ZIPS = null; no(new Error("ZIP bileşeni yüklenemedi")); }; document.head.appendChild(s); }));
  }
  async function topluIndir(L, durum) {
    if (L.length === 1) { kaydet(await baytlar(L[0].id), zipAdlari(L)[0]); return { n: 1, hata: [] }; }
    if (L.reduce(function (a, d) { return a + (+d.boyut || 0); }, 0) > 1024 * 1048576) throw new Error("Seçilenler 1 GB'ı geçiyor; daha az dosya seçiniz.");
    var Z = new (await jszip())(), A = zipAdlari(L), H = [], sira = 0, bitti = 0;
    async function isci() {
      while (sira < L.length) {
        var i = sira++;
        try { Z.file(A[i], await baytlar(L[i].id)); } catch (e) { H.push(L[i].ad + ": " + (e.message || e)); }
        durum(++bitti + "/" + L.length);
      }
    }
    await Promise.all([isci(), isci(), isci()]);
    if (H.length === L.length) throw new Error("Hiçbir dosya okunamadı.\n" + H.join("\n"));
    durum("ZIP"); kaydet(await Z.generateAsync({ type: "blob", compression: "STORE" }), "Dokumanlar_" + gun() + ".zip");
    return { n: L.length - H.length, hata: H };
  }
  async function indir(yol, parca, ad) {
    var c = await istemci(); var dur = document.getElementById("tkd-dur");
    try {
      if (!parca) {
        var u = await c.storage.from("tk-arsiv").createSignedUrl(yol, 600, { download: ad });
        if (u.error) throw u.error; window.open(u.data.signedUrl, "_blank"); return;
      }
      if (dur) dur.textContent = "Parçalar indiriliyor…";
      var bl = [];
      for (var i = 0; i < parca; i++) { var d = await c.storage.from("tk-arsiv").download(yol + ".p" + i); if (d.error) throw d.error; bl.push(d.data); }
      var b = new Blob(bl), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = ad; document.body.appendChild(a); a.click(); a.remove();
      if (dur) dur.textContent = "";
    } catch (e) { alert("İndirilemedi: " + (e.message || e)); }
  }
  async function yukle(files, hedef) { /* hedef: tarayıcıda seçili klasörün yolu (yalnız Etüt) */
    if (!files || !files.length) return; files = Array.prototype.slice.call(files);
    var c = await istemci(); var dur = document.getElementById("tkd-dur");
    var ET = AKTIF.ayar.etut ? { k: hedef || (document.getElementById("tkd-ek") || {}).value || "", p: (document.getElementById("tkd-ep") || {}).value || "" } : null;
    if (ET && !ET.k) { alert("Önce Etüt klasörünü seçiniz."); return; }
    var dg = function (id) { return ((document.getElementById(id) || {}).value || "").trim(); }, MT = { d: dg("tkd-dp"), p: ET ? "" : dg("tkd-ep"), n: dg("tkd-dn") };
    var bl = await c.rpc(ET ? "tk_etut_blok" : "tk_dosya_blok", { p_satir: AKTIF.satir });
    if (ET && (bl.error || !bl.data)) { alert("Etüt klasörüne dosya ekleme yetkiniz yok."); return; }
    if (bl.error || !bl.data) { /* TK-DOSYA-ESKI-OTURUM: rol eşlemesi değişince eski rol oturumu kalır (MKB Projeler 04.12 → cam.form@) */
      var em = ""; try { em = ((((await c.auth.getUser()) || {}).data || {}).user || {}).email || ""; } catch (e) {}
      if (em && em !== "int@arbor.com.tr" && confirm("Bu projeye dosya ekleme yetkiniz bu oturumda yok (" + em + "). Yetkiniz güncellenmiş olabilir: formdan çıkış yapılıp kodunuzla yeniden giriş istenecek. Devam edilsin mi?")) {
        try { if (typeof ARB_GATE_SB !== "undefined" && ARB_GATE_SB) await ARB_GATE_SB.auth.signOut({ scope: "local" }); } catch (e) {}
        try { await c.auth.signOut({ scope: "local" }); } catch (e) {}
        try { localStorage.removeItem("arb_kisi_" + window.ARB_FORM_YOL); } catch (e) {}
        location.reload(); return; }
      alert("Bu projeye dosya ekleme yetkiniz yok."); return; }
    for (var k = 0; k < files.length; k++) {
      var f = files[k], ts = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
      var yol = bl.data + "/" + AKTIF.satir + (ET ? "/etut/" : "/form/") + ts + "_" + k + "_" + guvenli(f.name), parca = 0;
      dur.textContent = (k + 1) + "/" + files.length + " yükleniyor: " + f.name;
      try {
        if (f.size > PARCA) {
          parca = Math.ceil(f.size / PARCA);
          for (var i = 0; i < parca; i++) { var r = await c.storage.from("tk-arsiv").upload(yol + ".p" + i, f.slice(i * PARCA, (i + 1) * PARCA), { upsert: false, contentType: "application/octet-stream" }); if (r.error) throw r.error; dur.textContent = (k + 1) + "/" + files.length + " · parça " + (i + 1) + "/" + parca + ": " + f.name; }
        } else {
          var r2 = await c.storage.from("tk-arsiv").upload(yol, f, { upsert: false, contentType: f.type || "application/octet-stream" }); if (r2.error) throw r2.error;
        }
        var kim = kisi() || ((await c.auth.getUser()).data.user || {}).email || "";
        var k2 = hedef ? await c.rpc("tk_etut_kaydet_klasor", { p_satir: AKTIF.satir, p_ad: f.name, p_yol: yol, p_boyut: f.size, p_parca: parca, p_klasor: hedef, p_yukleyen: kim }) : ET ? await c.rpc("tk_etut_kaydet", { p_satir: AKTIF.satir, p_ad: f.name, p_yol: yol, p_boyut: f.size, p_parca: parca, p_klasor: ET.k, p_part: ET.p, p_yukleyen: kim }) : await c.rpc("tk_dosya_kaydet", { p_satir: AKTIF.satir, p_ad: f.name, p_yol: yol, p_boyut: f.size, p_parca: parca, p_yukleyen: kim });
        if (k2.error) throw k2.error;
        if (MT.d || MT.p || MT.n) { var mr = await c.rpc("tk_dosya_meta", { p_id: k2.data, p_departman: MT.d, p_part: MT.p, p_dokuman_no: MT.n }); if (mr.error) alert(f.name + " yüklendi, doküman bilgileri yazılamadı: " + mr.error.message); }
      } catch (e) { alert(f.name + " yüklenemedi: " + (e.message || e)); }
    }
    dur.textContent = "";
    await yenile();
  }
  window.TK_DOSYA = { ac: ac, santiye: santiye, _agac: agacKur, _icinde: icinde, _yollar: yollar, _zipAdlari: zipAdlari, _arsivde: arsivde, _gorunur: gorunur, _bul: bul, _zipIci: zipIci, _yukHedef: yukHedef };
  /* SANT-KLASOR (30.12.2026, Melih): şantiye formunda proje adının yanında 📁; yalnız o formun projeleri (rpc santiye_proje_klasor), yalnız görüntüleme */
  async function santiye(form) {
    var c = await istemci(); if (!c) return;
    var r = await c.rpc("santiye_proje_klasor", { p_form: form }); if (r.error || !r.data) return;
    var M = {}; r.data.forEach(function (x) { M[x.proje_no] = x; });
    function koy() {
      document.querySelectorAll("tr[data-pno]").forEach(function (tr) {
        var x = M[tr.dataset.pno]; if (!x || tr.querySelector(".tkd-btn")) return;
        var td = tr.querySelector("td[colspan]") || tr.cells[1]; if (!td) return;
        var a = document.createElement("a"); a.className = "tkd-btn"; a.textContent = "📁"; a.title = "Proje dosyaları (görüntüle / indir)";
        a.onclick = function (e) { e.stopPropagation(); ac(x.satir_id, x.proje, { salt: true }); };
        td.insertBefore(a, td.firstChild);
      });
    }
    koy(); if (!santiye.mo) { santiye.mo = new MutationObserver(function () { clearTimeout(santiye.t); santiye.t = setTimeout(koy, 200); }); santiye.mo.observe(document.body, { childList: true, subtree: true }); }
  }

  /* YD1/YD2: her satırın No hücresine 📁 */
  function ydSusle() {
    var list = document.getElementById("list"); if (!list) return;
    list.querySelectorAll("tr[data-i] td.ydno").forEach(function (td) {
      if (td.querySelector(".tkd-btn")) return;
      var m = /#(\d+)/.exec(td.textContent || ""); if (!m) return;
      var tr = td.closest("tr"), pr = tr.querySelector('input[data-f="proje"]');
      var a = document.createElement("a"); a.className = "tkd-btn"; a.textContent = "📁"; a.title = "Proje dosyaları (indir / ek dosya ekle)";
      a.onclick = function (e) { e.stopPropagation(); ac(m[1], pr ? pr.value : ""); };
      td.appendChild(a);
    });
  }
  /* Teklif Hazırlama: «1 · Proje» kartında düğme; seçili YD satırı ydId() */
  function soumSusle() {
    var k = document.getElementById("kfInline"); if (!k || document.getElementById("tkd-soum")) return;
    var b = document.createElement("button"); b.id = "tkd-soum"; b.type = "button"; b.textContent = "📁 Proje dosyaları (arşiv)";
    b.style.cssText = "margin:4px 0 8px;padding:5px 10px;border:1px solid #9db3c8;border-radius:6px;background:#f3f7fb;cursor:pointer;font-size:12px";
    b.onclick = function () {
      var id = null; try { id = typeof ydId === "function" ? ydId() : null; } catch (e) {}
      if (!id) { alert("Önce Yurt Dışı Satış satırını (projeyi) seçin."); return; }
      var ad = ""; try { ad = (S.ydSec && S.ydSec.proje) || (S.yd && S.yd.proje) || ""; } catch (e) {}
      ac(id, ad);
    };
    k.parentNode.insertBefore(b, k);
  }
  function calis() { soumSusle(); } /* YD-NO-PRJ (07.12.2026, Melih): YD No hücresinde 📁 yok — Projeler penceresinin lacivert bandında */
  var mo = new MutationObserver(function () { calis(); });
  function basla() { calis(); mo.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();

/* TK-DEGER (09.12.2026, Melih): proje değer kayıtları (tablo tk_proje_deger, rpc tk_deger_liste / tk_deger_satirlar).
   Teklif Hazırlama «Proje bilgileri» kutularının değerleri ve kaynakları (belge, sayfa, alıntı); Claude ve birim (form) değeri yan yana.
   Erişim: YD1/YD2 No hücresi (📋, yalnız kaydı olan satırda), Projeler formu penceresi (📋). */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  async function istemci() {
    var c = null;
    try { if (typeof ARB_GATE_SB !== "undefined" && ARB_GATE_SB) c = ARB_GATE_SB; } catch (e) {}
    try { if (!c && typeof sb !== "undefined" && sb) c = sb; } catch (e) {}
    try { if (c) { var s = await c.auth.getSession(); if (s && s.data && s.data.session) return c; } } catch (e) {}
    try { if (typeof ARB_MB_SB !== "undefined" && ARB_MB_SB) return ARB_MB_SB; } catch (e) {}
    return c;
  }
  var css = document.createElement("style");
  css.textContent = "#tkv-bg{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:9998;display:none}" +
    "#tkv{position:fixed;left:50%;top:5vh;transform:translateX(-50%);width:min(1000px,96vw);max-height:88vh;overflow:auto;background:#fff;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.3);z-index:9999;display:none;font:13px system-ui,Segoe UI,sans-serif;color:#1d2b3a}" +
    "#tkv h3{margin:0;padding:12px 16px;background:#1f3a5a;color:#fff;font-size:15px;display:flex;justify-content:space-between;align-items:center;border-radius:10px 10px 0 0;position:sticky;top:0}" +
    "#tkv h3 button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}#tkv .ic{padding:12px 16px}" +
    "#tkv table{width:100%;border-collapse:collapse}#tkv td,#tkv th{border-bottom:1px solid #e3e8ee;padding:5px 6px;text-align:left;vertical-align:top}" +
    "#tkv th{background:#f3f6f9;font-weight:600}#tkv .fark{background:#fff3d6}#tkv .ayni{background:#eaf7ee}#tkv .k{color:#5a6b7c;font-size:12px}#tkv .al{font-style:italic;color:#4a5866}" +
    ".tkv-i{cursor:pointer;color:#1f5fa8;font-size:11px;margin-left:3px;text-decoration:none}.tkv-btn{cursor:pointer;font-size:12px;margin-left:3px;text-decoration:none}";
  document.head.appendChild(css);
  var bg = document.createElement("div"); bg.id = "tkv-bg"; var pn = document.createElement("div"); pn.id = "tkv";
  function tak() { if (!bg.parentNode && document.body) { document.body.appendChild(bg); document.body.appendChild(pn); } }
  bg.onclick = kapat; function kapat() { bg.style.display = "none"; pn.style.display = "none"; }
  var ONB = {};
  async function liste(satir, taze) {
    if (!taze && ONB[satir] && Date.now() - ONB[satir].t < 60000) return ONB[satir].d;
    var c = await istemci(); if (!c) return [];
    var r = await c.rpc("tk_deger_liste", { p_satir: +satir }); var d = (r && r.data) || [];
    ONB[satir] = { t: Date.now(), d: d }; return d;
  }
  function grupla(L) {
    var M = new Map();
    L.forEach(function (x) { var g = M.get(x.alan); if (!g) { g = { alan: x.alan, etiket: x.etiket || x.alan, claude: null, form: null, elle: null }; M.set(x.alan, g); } g[x.kaynak] = x; if (x.etiket) g.etiket = x.etiket; });
    return Array.from(M.values());
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, ""); }
  async function ac(satir, baslik, odak) {
    tak(); bg.style.display = "block"; pn.style.display = "block";
    pn.innerHTML = "<h3><span>📋 Proje değerleri — #" + esc(satir) + (baslik ? " · " + esc(baslik) : "") + "</span><button title='Kapat'>✕</button></h3><div class='ic'>Yükleniyor…</div>";
    pn.querySelector("h3 button").onclick = kapat;
    var G = grupla(await liste(satir, true)), ic = pn.querySelector(".ic");
    if (!G.length) { ic.innerHTML = "<div class='k'>Bu proje için değer kaydı yok.</div>"; return; }
    var h = "<div class='k' style='margin-bottom:8px'>Claude değerleri müşteri belgelerinden çıkarılır (kaynak: belge · sayfa · alıntı); birim değeri Teklif Hazırlama formundan. Sarı: farklı, yeşil: aynı.</div>" +
      "<table><thead><tr><th style='width:150px'>Alan</th><th>Claude</th><th>Birim (form)</th><th>Kaynak</th></tr></thead><tbody>";
    G.forEach(function (g) {
      var c = g.claude || g.elle, f = g.form, sin = c && f ? (norm(c.deger) === norm(f.deger) ? "ayni" : "fark") : "";
      var kay = c ? [c.dosya ? "📄 " + esc(c.dosya) : "", c.sayfa ? "s. " + esc(c.sayfa) : "", c.alinti ? "<div class='al'>«" + esc(c.alinti) + "»</div>" : ""].filter(Boolean).join(" ") : "";
      h += "<tr data-alan='" + esc(g.alan) + "'" + (odak === g.alan ? " style='outline:2px solid #1f5fa8'" : "") + "><td><b>" + esc(g.etiket) + "</b><div class='k'>" + esc(g.alan) + "</div></td>" +
        "<td class='" + sin + "'>" + esc(c ? c.deger : "") + "</td><td class='" + sin + "'>" + esc(f ? f.deger : "") + "</td><td>" + kay + "</td></tr>";
    });
    ic.innerHTML = h + "</tbody></table>";
    if (odak) { var tr = ic.querySelector("tr[data-alan='" + odak + "']"); if (tr) tr.scrollIntoView({ block: "center" }); }
  }
  window.TK_DEGER = { ac: ac, liste: liste };

  /* SOUM-261217-DEGER-KAYIT-YOK (17.12.2026, Melih): Teklif Hazırlama'da «Değer kayıtları» düğmesi ve penceresi yok; Claude değerleri alanlara kendiliğinden dolar, kaynağı alanda sağ tık › ⓘ. */
  /* YD1/YD2: kaydı olan satırın No hücresinde 📋 */
  var SAT = null, SATT = 0;
  async function ydSusle() {
    var list = document.getElementById("list"); if (!list || !/satis-yd/.test(location.pathname)) return;
    if (!SAT || Date.now() - SATT > 120000) { SATT = Date.now(); var c = await istemci(); if (!c) return; var r = await c.rpc("tk_deger_satirlar"); SAT = new Set(((r && r.data) || []).map(function (x) { return String(x.yd_satir_id); })); }
    list.querySelectorAll("tr[data-i] td.ydno").forEach(function (td) {
      if (td.querySelector(".tkv-btn")) return; var m = /#(\d+)/.exec(td.textContent || ""); if (!m || !SAT.has(m[1])) return;
      var tr = td.closest("tr"), pr = tr.querySelector('input[data-f="proje"]');
      var a = document.createElement("a"); a.className = "tkv-btn"; a.textContent = "📋"; a.title = "Proje değerleri (Claude / birim, kaynaklarıyla)";
      a.onclick = function (e) { e.stopPropagation(); ac(m[1], pr ? pr.value : ""); }; td.appendChild(a);
    });
  }
  var TM = null;
  function calis() { clearTimeout(TM); TM = setTimeout(function () { ydSusle(); }, 400); }
  function basla() { tak(); calis(); new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var n = ms[i].target; if (n && n.closest && n.closest("#tkv,.tkv-i,.tkv-btn")) continue; calis(); return; } }).observe(document.body, { childList: true, subtree: true }); document.addEventListener("change", calis, true); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
