/* TK-DOSYA (04.12.2026, Melih): proje (YD satırı) bazında dosya arşivi — YD1/YD2 Satış formları ve Teklif Hazırlama.
   Dosyalar Supabase deposu `tk-arsiv` <blok>/<satır>/...; dizin `tk_musteri_dosya` (rpc tk_dosya_liste / tk_dosya_kaydet).
   Eski Teklif biriminin sunucu klasörü (OneDrive Arbor/Teklif_Arsiv) bir kerelik Claude tarafından satırlara bağlanarak buraya alınır.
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
    "#tkd{position:fixed;left:50%;top:6vh;transform:translateX(-50%);width:min(860px,96vw);max-height:86vh;overflow:auto;background:#fff;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.3);z-index:9999;display:none;font:13px system-ui,Segoe UI,sans-serif;color:#1d2b3a}" +
    "#tkd h3{margin:0;padding:12px 16px;background:#1f3a5a;color:#fff;font-size:15px;display:flex;justify-content:space-between;align-items:center;border-radius:10px 10px 0 0}" +
    "#tkd h3 button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}" +
    "#tkd .ic{padding:12px 16px}#tkd table{width:100%;border-collapse:collapse}#tkd td,#tkd th{border-bottom:1px solid #e3e8ee;padding:5px 6px;text-align:left;vertical-align:top}" +
    "#tkd th{background:#f3f6f9;font-weight:600}#tkd .kl{background:#eef3f8;font-weight:600;color:#33506e}#tkd a{color:#1f5fa8;cursor:pointer;text-decoration:none}" +
    "#tkd .drop{margin-top:10px;border:2px dashed #9db3c8;border-radius:8px;padding:14px;text-align:center;color:#4a6481;cursor:pointer}#tkd .drop.on{background:#eef5fc;border-color:#1f5fa8}" +
    "#tkd .dur{margin-top:6px;color:#6a7888;min-height:16px}.tkd-btn{cursor:pointer;font-size:12px;margin-left:3px;text-decoration:none}";
  document.head.appendChild(css);
  var bg = document.createElement("div"); bg.id = "tkd-bg";
  var pn = document.createElement("div"); pn.id = "tkd";
  document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(bg); document.body.appendChild(pn); });
  if (document.body) { document.body.appendChild(bg); document.body.appendChild(pn); }
  bg.onclick = kapat;
  function kapat() { bg.style.display = "none"; pn.style.display = "none"; }

  var AKTIF = { satir: null, baslik: "" };
  async function ac(satir, baslik) {
    AKTIF = { satir: +satir, baslik: baslik || "" };
    bg.style.display = "block"; pn.style.display = "block";
    pn.innerHTML = "<h3><span>📁 Proje dosyaları — #" + esc(satir) + (baslik ? " · " + esc(baslik) : "") + "</span><button title='Kapat'>✕</button></h3><div class='ic'><div class='dur'>Yükleniyor…</div></div>";
    pn.querySelector("h3 button").onclick = kapat;
    await yenile();
  }
  async function yenile() {
    var c = await istemci(); var ic = pn.querySelector(".ic");
    if (!c) { ic.innerHTML = "<div class='dur'>Oturum bulunamadı.</div>"; return; }
    var r = await c.rpc("tk_dosya_liste", { p_satir: AKTIF.satir });
    if (r.error) { ic.innerHTML = "<div class='dur'>Hata: " + esc(r.error.message) + "</div>"; return; }
    var L = r.data || [], h = "";
    var ka = await c.rpc("tk_arsiv_klasorleri", { p_satir: AKTIF.satir }); /* TK-ARSIV-ONEDRIVE · TK-OD: dosyalar tek yer OneDrive */
    if (!ka.error && ka.data && ka.data.length) {
      h += "<div style='margin-bottom:10px;padding:8px 10px;background:#fff8e6;border:1px solid #f0d58c;border-radius:6px'><b>Proje dosyaları (OneDrive)</b> — klasörü açıp dosyaları görebilir, indirebilir ve ekleyebilirsiniz:";
      ka.data.forEach(function (k) { h += "<div style='margin-top:4px'>📂 <a href='" + esc(k.link) + "' target='_blank' rel='noopener'>" + esc(k.klasor) + "</a> <span style='color:#6a7888'>(" + boy(k.boyut) + ")</span></div>"; });
      h += "</div>";
    } else if (!ka.error) {
      h += "<div style='margin-bottom:10px;color:#8a6d1f'>Bu projenin OneDrive klasörü henüz yok; ilk dosya eklendiğinde otomatik açılır.</div>";
    }
    if (!L.length) h += "<div class='dur'></div>";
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
    h += "<div class='drop'>Dosya eklemek için buraya sürükleyin ya da tıklayın — projenin OneDrive klasörüne kaydedilir<input type='file' multiple style='display:none'></div><div class='dur' id='tkd-dur'></div>";
    ic.innerHTML = h;
    ic.querySelectorAll("a[data-y]").forEach(function (a) { a.onclick = function () { indir(a.dataset.y, +a.dataset.p, a.dataset.a); }; });
    var dr = ic.querySelector(".drop"), inp = dr.querySelector("input");
    dr.onclick = function (e) { if (e.target !== inp) inp.click(); };
    inp.onchange = function () { yukle(inp.files); };
    dr.ondragover = function (e) { e.preventDefault(); dr.classList.add("on"); };
    dr.ondragleave = function () { dr.classList.remove("on"); };
    dr.ondrop = function (e) { e.preventDefault(); dr.classList.remove("on"); yukle(e.dataTransfer.files); };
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
  async function yukle(files) {
    if (!files || !files.length) return;
    var c = await istemci(); var dur = document.getElementById("tkd-dur");
    var bl = await c.rpc("tk_dosya_blok", { p_satir: AKTIF.satir });
    if (bl.error || !bl.data) { alert("Bu projeye dosya ekleme yetkiniz yok."); return; }
    for (var k = 0; k < files.length; k++) {
      var f = files[k], ts = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
      var yol = bl.data + "/" + AKTIF.satir + "/form/" + ts + "_" + guvenli(f.name), parca = 0;
      dur.textContent = (k + 1) + "/" + files.length + " yükleniyor: " + f.name;
      try {
        if (f.size > PARCA) {
          parca = Math.ceil(f.size / PARCA);
          for (var i = 0; i < parca; i++) { var r = await c.storage.from("tk-arsiv").upload(yol + ".p" + i, f.slice(i * PARCA, (i + 1) * PARCA), { upsert: false, contentType: "application/octet-stream" }); if (r.error) throw r.error; dur.textContent = (k + 1) + "/" + files.length + " · parça " + (i + 1) + "/" + parca + ": " + f.name; }
        } else {
          var r2 = await c.storage.from("tk-arsiv").upload(yol, f, { upsert: false, contentType: f.type || "application/octet-stream" }); if (r2.error) throw r2.error;
        }
        var k2 = await c.rpc("tk_dosya_kaydet", { p_satir: AKTIF.satir, p_ad: f.name, p_yol: yol, p_boyut: f.size, p_parca: parca, p_yukleyen: kisi() || ((await c.auth.getUser()).data.user || {}).email || "" });
        if (k2.error) throw k2.error;
      } catch (e) { alert(f.name + " yüklenemedi: " + (e.message || e)); }
    }
    dur.textContent = "";
    await yenile();
  }
  window.TK_DOSYA = { ac: ac };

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
