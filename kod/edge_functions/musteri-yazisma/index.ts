import { AKEY, AH, ANT, GH, URL, SRK, TEN, CID, SEC, CORS, j, H, db, kimlik, gtok, g } from "./ortak.ts";
async function kutular(): Promise<Record<string, string>> {
  const k = await db(`kisiler?kod=in.(MN,MKB)&aktif=is.true&select=kod,email`);
  const m: Record<string, string> = {}; for (const x of k || []) m[x.kod === "MN" ? "YD1" : "YD2"] = String(x.email).toLowerCase(); m.ORTAK = "info@arborfenetres.fr"; /* YAZISMA-INFO-FR (18.12.2026, Melih): info@arborfenetres.fr ortak kutu; Prodes izni gelince kendiliğinden devreye girer */ return m;
}
const adr = (a: any) => String(a?.emailAddress?.address || "").toLowerCase();
const b64 = (u8: Uint8Array) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const KOVA = ["tk-arsiv", "soum-teklif", "dokumanlar"];
/* YD2-DOK-EK (31.12.2026): dokumanlar kovasından yalnız teklif mailine eklenen bu belgeler okunur */
const DOK = ["985.pdf", "1067.pdf", "9005.pdf", "9007.pdf"], dokOlmaz = (b: string, y: string) => b === "dokumanlar" && !DOK.includes(y);
/* YAZISMA-KOVA (30.12.2026): yazisma/ yolu tk-arsiv kovasındadır; 4xx kalıcı hatadır (dosya o yolda yok), «depo yanıt vermiyor» sayılıp yeniden denenmez */
const kovaBul = (yol: string) => /^yazisma\//.test(yol) ? "tk-arsiv" : "soum-teklif";
const ekYok = (s: number, ne: string, ad: string) => new Error(s >= 400 && s < 500 && s !== 408 && s !== 429 ? `Dosya depoda yok (${ad}). Eki listeden çıkarıp yeniden ekleyiniz.` : `Ek ${ne}: ${ad}`);
async function oku(bucket: string, yol: string, parca: number, ad: string): Promise<Uint8Array> { /* YAZISMA-EK-BUYUK: depodan (parçalıysa birleştirerek) */
  if (!KOVA.includes(bucket) || !yol || yol.includes("..") || dokOlmaz(bucket, yol)) throw new Error("Ek yolu geçersiz: " + ad);
  const al = async (y: string) => { const r = await fetch(`${URL}/storage/v1/object/${bucket}/${y}`, { headers: AH }); if (!r.ok) throw ekYok(r.status, "okunamadı", ad); return new Uint8Array(await r.arrayBuffer()); };
  if (!parca) return await al(yol);
  const P: Uint8Array[] = []; let n = 0; for (let i = 0; i < parca; i++) { const p = await al(`${yol}.p${i}`); P.push(p); n += p.length; }
  const u = new Uint8Array(n); let o = 0; for (const p of P) { u.set(p, o); o += p.length; } return u;
}
async function boyutu(bucket: string, y: string, ad: string) { const r = await fetch(`${URL}/storage/v1/object/${bucket}/${y}`, { method: "HEAD", headers: AH }); if (!r.ok) throw ekYok(r.status, "bulunamadı", ad); return +(r.headers.get("content-length") || 0); }
async function ekleDepo(kutu: string, mid: string, e: any) { /* YAZISMA-EK-BUYUK: 3 MB altı tek seferde; üstü Graph yükleme oturumu, depodan parça parça (bellek ≤ 45 MB) */
  if (!KOVA.includes(e.bucket) || !e.yol || String(e.yol).includes("..") || dokOlmaz(e.bucket, String(e.yol))) throw new Error("Ek yolu geçersiz: " + e.ad);
  const yollar = +e.parca ? Array.from({ length: +e.parca }, (_, i) => `${e.yol}.p${i}`) : [e.yol];
  const B: number[] = []; for (const y of yollar) B.push(await boyutu(e.bucket, y, e.ad)); const top = B.reduce((a, b) => a + b, 0);
  if (top <= 3 * 1024 * 1024) { const u8 = await oku(e.bucket, e.yol, +e.parca || 0, e.ad); await g(`/users/${kutu}/messages/${mid}/attachments`, { method: "POST", body: JSON.stringify({ "@odata.type": "#microsoft.graph.fileAttachment", name: e.ad, contentType: e.tip || "application/octet-stream", contentBytes: b64(u8), ...(e.cid ? { isInline: true, contentId: e.cid } : {}) }) }); return top; }
  const s = await g(`/users/${kutu}/messages/${mid}/attachments/createUploadSession`, { method: "POST", body: JSON.stringify({ AttachmentItem: { attachmentType: "file", name: e.ad, size: top, contentType: e.tip || "application/octet-stream", ...(e.cid ? { isInline: true, contentId: e.cid } : {}) } }) });
  const PAR = 320 * 1024 * 12; let ofs = 0; // 3,75 MB (320 KiB katı; 45 MB parça = 12 × PAR)
  for (const y of yollar) {
    const r0 = await fetch(`${URL}/storage/v1/object/${e.bucket}/${y}`, { headers: AH }); if (!r0.ok) throw ekYok(r0.status, "okunamadı", e.ad);
    let u8: Uint8Array | null = new Uint8Array(await r0.arrayBuffer());
    for (let o = 0; o < u8.length; o += PAR) {
      const parca = u8.subarray(o, Math.min(u8.length, o + PAR)), bas = ofs + o, son = bas + parca.length - 1;
      const r = await fetch(s.uploadUrl, { method: "PUT", headers: { "Content-Length": String(parca.length), "Content-Range": `bytes ${bas}-${son}/${top}`, "Content-Type": "application/octet-stream" }, body: parca });
      if (!r.ok) throw new Error(`Ek yüklenemedi (${e.ad}): ${r.status} ${(await r.text()).slice(0, 200)}`);
    }
    ofs += u8.length; u8 = null;
  }
  return top;
}
async function dosyalar(yd: number) { /* YAZISMA-ARSIV-EK: projenin depodaki dosyaları (teklif arşivi, Pencad raporları, gönderilen teklif PDF'leri, yazışma ekleri, proje dosyaları) */
  const L: any[] = [], gor = new Set<string>();
  const ek = (x: any) => { if (!x.yol || gor.has(x.bucket + x.yol)) return; gor.add(x.bucket + x.yol); L.push(x); };
  const ids = ((await db(`rpc/yd_proje_satirlari`, { method: "POST", body: JSON.stringify({ p_yd: yd }) })) || []).map((x: any) => +(x?.yd_proje_satirlari ?? x)).filter((x: number) => x > 0); if (!ids.includes(yd)) ids.push(yd); const IN = `in.(${ids.join(",")})`; /* PROJE-NO: projenin tüm revizyonları */
  const T = await db(`soum_teklif?yd_satir_id=${IN}&or=(gecerli.is.null,gecerli.eq.true)&select=id,olusturma,proje,firma,ref,dosya_adi,depo_yolu,form_yolu&order=olusturma.desc&limit=30`) || [];
  for (const t of T) if (t.depo_yolu) ek({ kaynak: "Teklif arşivi (Excel)", ad: t.dosya_adi || "Teklif.xlsx", bucket: "soum-teklif", yol: t.depo_yolu, tarih: t.olusturma, not: `#${t.id} ${t.ref || ""}` });
  for (const t of T.filter((x: any) => x.form_yolu).slice(0, 4)) {
    try { const r = await fetch(`${URL}/storage/v1/object/soum-teklif/${t.form_yolu}`, { headers: AH }); if (!r.ok) continue; const J = await r.json();
      for (const p of J.pencad || []) ek({ kaynak: "Pencad raporu", ad: p.ad, bucket: "soum-teklif", yol: p.yol, parca: p.parca || 0, tip: p.tip, tarih: t.olusturma, not: `#${t.id}` });
      for (const p of J.pnot || []) ek({ kaynak: "Sayım / proje notu", ad: p.ad, bucket: "soum-teklif", yol: p.yol, parca: p.parca || 0, tip: p.tip, tarih: t.olusturma, not: `#${t.id}` });
    } catch (_e) { /* atla */ }
  }
  const B = await db(`yd_mail_birak?satir_id=${IN}&select=id,created_at,ekler`) || [];
  for (const m of B) { const d = new Date(m.created_at), pre = `mailpdf/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/`;
    const r = await fetch(`${URL}/storage/v1/object/list/soum-teklif`, { method: "POST", headers: H, body: JSON.stringify({ prefix: pre, search: `${m.id}_`, limit: 50 }) });
    const o = r.ok ? await r.json() : []; for (const f of o || []) if (String(f.name).startsWith(`${m.id}_`)) ek({ kaynak: "Gönderilen teklif PDF'i", ad: String(f.name).slice(String(m.id).length + 1), bucket: "soum-teklif", yol: pre + f.name, boyut: f.metadata?.size, tarih: m.created_at }); }
  const Y = await db(`tk_yazisma?yd_satir_id=${IN}&select=tarih,yon,ekler&order=tarih.desc`) || [];
  for (const y of Y) for (const e of y.ekler || []) if (e.yol && !e.atlandi) ek({ kaynak: y.yon === "giden" ? "Gönderilen mail eki" : "Gelen mail eki", ad: e.ad, bucket: e.bucket || "tk-arsiv", yol: e.yol, parca: e.parca || 0, boyut: e.boyut, tarih: y.tarih });
  const D = await db(`tk_musteri_dosya?satir_id=${IN}&or=(od_durum.is.null,od_durum.neq.tamam)&select=dosya_adi,dosya_yolu,parca,boyut,created_at`) || [];
  for (const f of D) ek({ kaynak: "Proje dosyası", ad: f.dosya_adi, bucket: "tk-arsiv", yol: f.dosya_yolu, parca: f.parca || 0, boyut: f.boyut, tarih: f.created_at });
  return L;
}
async function siniflandir(lim = 10) { /* YAZISMA-CEVAP-ANLAM (14.12.2026, Melih): gelen mail okunur, cevap bekleyip beklemediğine anlamından karar verilir */
  const KEY = AKEY(); if (!KEY) return 0;
  const A = await db(`rpc/yazisma_siniflandir_aday`, { method: "POST", body: JSON.stringify({ p_limit: lim }) }) || []; let n = 0;
  for (const m of A) {
    const metin = String(m.govde_html || m.onizleme || "").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").slice(0, 4000);
    const p = `Arbor ahşap pencere üreticisinin satış/teklif sorumlusuna bir projeyle ilgili dışarıdan gelen mail aşağıda (en üstteki yeni metin önemli; altı alıntı olabilir). Bu mail Arbor'dan bir cevap, bilgi, belge, teklif ya da işlem bekliyor mu? Teşekkür, alındı bildirimi, yalnız bilgi notu, toplu duyuru, bülten, reklam, otomatik bildirim, «gerekirse dönerim» gibi mailler cevap BEKLEMEZ. Soru soran, belge/teklif/fiyat/revizyon/tarih isteyen, onay ya da görüş bekleyen mailler BEKLER.\nProje: ${m.proje}\nGönderen: ${m.kimden}\nKonu: ${m.konu}\nMetin: ${metin}\n\nYalnız JSON döndür: {"cevap_gerekli": true|false, "neden": "<Türkçe en çok 12 kelime>"}`;
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: ANT(KEY), body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1500, messages: [{ role: "user", content: p }] }) });
      if (!r.ok) continue; const o = await r.json(); const t = (o.content || []).map((c: any) => c.text || "").join(""); const J = JSON.parse((t.match(/\{[\s\S]*\}/) || ["{}"])[0]);
      if (typeof J.cevap_gerekli !== "boolean") continue;
      await db(`tk_yazisma?id=eq.${m.id}`, { method: "PATCH", body: JSON.stringify({ cevap_gerekli: J.cevap_gerekli, cevap_neden: String(J.neden || "").slice(0, 200), siniflandirma_at: new Date().toISOString() }) }); n++;
    } catch (_e) { /* sonraki çalışmada tekrar */ }
  }
  return n;
}
async function bekleyenMail() { /* YAZISMA-CEVAP-BEKLIYOR: iş günü sabahı MN'ye (YD1) liste (int@ Cc) */
  await siniflandir(30);
  const R = await db(`rpc/yazisma_bekleyen`, { method: "POST", body: "{}" }) || [];
  const K = await kutular(), out: any = {};
  for (const [blok, kutu] of Object.entries(K)) {
    if (blok !== "YD1") continue; /* Melih 14.12.2026: sabah listesi yalnız MN'ye (YD1); MKB'ye gönderilmez */
    const L = R.filter((x: any) => x.blok === blok); out[blok] = L.length; if (!L.length) continue;
    const tr = (d: string) => new Date(d).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
    const hit = blok === "YD1" ? "Mustafa Bey" : "Melike Hanım";
    const html = `<p>${hit},</p><p>Cevap bekleyen müşteri mailleri (${L.length}):</p><table border="1" cellpadding="4" style="border-collapse:collapse;font-size:13px"><tr><th>Proje</th><th>Müşteri</th><th>Gönderen</th><th>Konu</th><th>Geliş</th><th>Bekleme (iş günü)</th></tr>`
      + L.map((x: any) => `<tr${+x.is_gunu > 2 ? ' style="color:#b00020;font-weight:bold"' : ""}><td>${x.proje || ""} [${x.proje_no || `${blok}-${x.yd_satir_id}`}]</td><td>${x.musteri || ""}</td><td>${x.kimden_ad || x.kimden || ""}</td><td>${String(x.konu || "").replace(/</g, "&lt;")}</td><td>${tr(x.son_tarih)}</td><td>${x.is_gunu}</td></tr>`).join("")
      + `</table><p>Cevapların Proje yazışmaları penceresinden gönderilmesini rica ederim.</p><p>Melih Bilgili</p>`;
    const r = await fetch(`${URL}/functions/v1/arbor-mail`, { method: "POST", headers: H, body: JSON.stringify({ to: kutu, cc: "int@arbor.com.tr", subject: `Cevap bekleyen müşteri mailleri — ${blok} (${L.length})`, html }) });
    out[blok + "_mail"] = r.status;
  }
  return out;
}
const IMZA_GORSEL = [{ cid: "arblogo", ad: "arbor.jpg", tip: "image/jpeg", yol: "yazisma/_imza/MKB/en/image004.jpg" }, { cid: "arbbanner", ad: "arbor-sertifika.png", tip: "image/png", yol: "yazisma/_imza/MKB/en/image005.png" }];
function dilBul(row: any, d?: string) { if (["tr", "en", "fr", "de"].includes(String(d))) return d as string; const u = String(row.ulke || "").toUpperCase(); if (u === "DE" || u === "AT" || u === "CH") return "de"; if (u === "FR" || row.blok === "YD1") return "fr"; if (u === "TR") return "tr"; return "en"; }
async function imza(kutu: string, dil: string) { /* YAZISMA-IMZA (14.12.2026): yazisma_imza + yazisma_imza_ofis'ten standart imza; görseller satır içi (cid) */
  const k = (await db(`kisiler?email=ilike.${encodeURIComponent(kutu)}&select=kod`))?.[0]; if (!k) return null;
  const i = (await db(`yazisma_imza?kod=eq.${k.kod}&select=*`))?.[0]; if (!i) return null;
  const O = await db(`yazisma_imza_ofis?select=*`) || []; const sira: string[] = (i.ofis_sira || {})[dil] || ["uk", "fr", "de"];
  const kap: any = { tr: "Saygılarımla,", en: "Best regards,", fr: "Cordialement,", de: "Mit freundlichen Grüßen," };
  const e = (x: string) => String(x || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ofis = sira.map((a) => O.find((o: any) => o.anahtar === a)).filter(Boolean).map((o: any) => `<b>${e(o.baslik)}</b> | ${e(o.adres)}${o.telefon ? " | T: " + e(o.telefon) : ""} | <a href="https://${e(o.web)}" style="color:#0563C1">${e(o.web)}</a>`).join("<br>");
  const html = `<p style="margin:12px 0 0 0;font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#002060">${kap[dil] || kap.en}</p>`
    + `<table cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;font-family:Calibri,Arial,sans-serif;color:#002060"><tr><td colspan="2" style="font-size:11pt"><b>${e(i.ad)}</b><br>${e((i.unvan || {})[dil] || (i.unvan || {}).en || "")}${i.telefon ? `<br><span style="font-size:9pt">${e(i.telefon)}</span>` : ""}</td></tr>`
    + `<tr><td valign="top" style="padding:8px 8px 0 0"><img src="cid:arblogo" width="36" height="36" alt="ARBOR"></td><td valign="top" style="padding-top:8px;font-size:9pt;line-height:1.5;color:#44546A">${ofis}</td></tr>`
    + `<tr><td colspan="2" style="padding-top:8px"><img src="cid:arbbanner" width="600" height="33" alt="ARBOR"></td></tr></table>`;
  const ekler: any[] = []; for (const g0 of IMZA_GORSEL) { const u8 = await oku("tk-arsiv", g0.yol, 0, g0.ad); ekler.push({ "@odata.type": "#microsoft.graph.fileAttachment", name: g0.ad, contentType: g0.tip, contentBytes: b64(u8), contentId: g0.cid, isInline: true }); }
  return { html, ekler };
}
/* YD-TEKLIF-FORM (15.12.2026, Melih): müşteriye teklif yalnız buradan, arşivden seçilerek gider; satır kendiliğinden işlenir. */
const TEKLIF_AD = /(soum|offre|offer|devis|quotation|quote|teklif|angebot|cotizaci)/i;
const nrm = (x: any) => String(x ?? "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
async function pdfMetin(u8: Uint8Array): Promise<string> {
  try { const { extractText, getDocumentProxy } = await import("npm:unpdf@0.12.1"); const pdf = await getDocumentProxy(u8); const { text } = await extractText(pdf, { mergePages: true }); return String(Array.isArray(text) ? text.join("\n") : text || ""); } catch (_e) { return ""; }
}
async function esPdf(yol: string) { /* YAZISMA-ES-PDF: aynı mailin öbür PDF ekleri, asıl adlarıyla */
  const Y = await db(`tk_yazisma?ekler=cs.${encodeURIComponent(JSON.stringify([{ yol }]))}&select=ekler&limit=1`) || [];
  return (Y[0]?.ekler || []).filter((e: any) => e.yol && e.yol !== yol && e.ok !== false && !e.atlandi && /\.pdf$/i.test(e.ad || "")).map((e: any) => ({ ad: e.ad, tip: "application/pdf", bucket: e.bucket || "tk-arsiv", yol: e.yol, parca: +e.parca || 0 })); }
async function teklifHazirla(b: any, row: any, E: any[]) {
  const t = (await db(`soum_teklif?id=eq.${+b.teklif_id}&select=id,proje,firma,ref,yd_satir_id,gecerli,form_yolu,depo_yolu,dosya_adi,pdf_yolu,net_montaj_haric,iskonto,para_birimi`))?.[0];
  if (!t) throw new Error("Seçilen teklif arşivde yok.");
  if (t.gecerli === false) throw new Error(`Arşiv #${t.id} geçerli değil; geçerli bir teklif seçiniz.`);
  const kard = await db(`satis_yd_akis?blok=eq.${row.blok}&select=id,proje,musteri`) || [];
  const ayni = kard.filter((x: any) => nrm(x.proje) === nrm(row.proje) && nrm(x.musteri) === nrm(row.musteri)).map((x: any) => x.id);
  if (!(t.yd_satir_id ? ayni.includes(t.yd_satir_id) : nrm(t.proje) === nrm(row.proje))) throw new Error(`Arşiv #${t.id} (${t.proje || "?"}) bu projeye ait değil.`);
  if (t.net_montaj_haric == null || t.iskonto == null) throw new Error(`Arşiv #${t.id} kaydında Montaj Hariç Net ya da iskonto yok; Teklif Hazırlama'da formu açıp yeniden kaydediniz.`);
  const gel = await db(`rpc/yd_proje_gelis`, { method: "POST", body: JSON.stringify({ p_satir: row.id, p_proje: row.proje }) });
  if (!t.form_yolu && gel && String(gel) > "2026-12-01") throw new Error("Bu proje 01.12.2026'dan sonra geldi; eski şablonla (Excel/PDF) hazırlanmış teklif gönderilemez. Teklif Hazırlama formunda hazırlanmış teklifi seçiniz.");
  const ref = String(t.ref || "").trim();
  let bulundu = false;
  /* YAZISMA-COK-REF (30.12.2026, MN; Crimée #1188): «11297 / 11300» gibi çok referanslı teklifte referanslar ayrı PDF'lerde olabilir; hepsi ekli PDF'lerin toplamında aranır */
  const RP = ref.split("/").map((x) => x.trim()).filter(Boolean), kalan = new Set(RP.length > 1 && RP.every((x) => /\d{4,}/.test(x)) ? RP : []);
  const refVar = (tx: string, p: string) => new RegExp("(^|\\D)" + p.replace(/\s+/g, "").split("").map((c) => c.replace(/[^\w]/g, "\\$&")).join("\\s*") + "(?!\\d)").test(tx);
  const refDus = async (e: any) => { const tx = await pdfMetin(await oku(e.bucket, e.yol, +e.parca || 0, e.ad)); let v = false; for (const p of [...kalan]) if (refVar(tx, p)) { kalan.delete(p); v = true; } return v; };
  for (const e of E.filter((x: any) => x.bucket !== "dokumanlar" && /\.pdf$/i.test(x.ad || ""))) {
    if (!ref) { bulundu = true; break; }
    const tx = await pdfMetin(await oku(e.bucket, e.yol, +e.parca || 0, e.ad));
    if (tx.replace(/\s+/g, "").includes(ref.replace(/\s+/g, ""))) { bulundu = true; break; }
    if (kalan.size) { for (const p of [...kalan]) if (refVar(tx, p)) kalan.delete(p); if (!kalan.size) { bulundu = true; break; } }
  }
  if (!bulundu) {
    const yol = t.pdf_yolu || (/\.pdf$/i.test(t.depo_yolu || "") ? t.depo_yolu : "");
    if (!yol) throw new Error(`Ekli PDF'lerde arşiv #${t.id} teklifinin referansı (${ref}) bulunamadı. Teklif Hazırlama'dan bu teklifin PDF'ini indirip ekleyiniz.`);
    const bucket = kovaBul(yol), ad = t.pdf_yolu && !(bucket === "tk-arsiv" && t.dosya_adi) ? String(yol).split("/").pop()!.replace(/^\d+_/, "") : (t.dosya_adi || "Offre.pdf");
    if (!E.some((x: any) => x.yol === yol || nrm(x.ad) === nrm(ad))) { const e = { ad, tip: "application/pdf", bucket, yol, parca: 0 }; E.push(e); if (kalan.size) await refDus(e); }
    /* YAZISMA-ES-PDF (30.12.2026): çok referanslı teklifin öbür PDF'i, arşive alınan mailin eklerinden kendiliğinden eklenir; bulunamazsa eksik teklif müşteriye gitmez */
    if (kalan.size && kalan.size < RP.length && bucket === "tk-arsiv") for (const f of await esPdf(yol)) { if (!kalan.size) break; if (E.some((x: any) => x.yol === f.yol || nrm(x.ad) === nrm(f.ad))) continue; if (await refDus(f)) E.push(f); }
    if (kalan.size && kalan.size < RP.length) throw new Error(`Bu teklif ${RP.length} referanslı (${ref}); ekli PDF'lerde ${[...kalan].join(", ")} yok. Eksik PDF'i ekleyip yeniden Gönder'e basınız.`);
  }
  return t;
}
/* YAZISMA-IC-DENEME (23.12.2026, Melih/AYO): teklif maili yalnız Arbor adreslerine gittiyse müşteriye gönderilmiş sayılmaz; satır, arşiv ve taslak değişmez */
const IC = /@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk|woodenwindowscompany\.co\.uk|holzfenstertueren\.de)$/i;
const icDeneme = (b: any) => [...(b.to || []), ...(b.cc || [])].filter(Boolean).every((x: string) => IC.test(String(x).trim()));
async function teklifIsle(row: any, t: any, b: any, kim: string, mailId: string) {
  const kod = String(b.kisi || kim || "").split(/\s|—/)[0].trim();
  return await db(`rpc/yd_teklif_gonderildi`, { method: "POST", body: JSON.stringify({ p_satir: row.id, p_teklif: t.id, p_gonderim: new Date().toISOString(), p_kisi: kod, p_mail: mailId }) });
}
/* TEKLIF-GEREKSINIM-DEGERLENDIRME (21.12.2026, Melih): teklif maili, aynı metin için okunup «Anladım» denmiş müşteri gereksinim değerlendirmesi olmadan gitmez (edge teklif-degerlendir) */
const ENT2: Record<string, string> = { "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };
async function mailHash(html: string) {
  const t = String(html || "").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|tr|h\d)>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&(nbsp|amp|lt|gt|quot|#39|apos);/g, (m) => ENT2[m] || m).replace(/[ \t\u00a0]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().replace(/\s+/g, " ").trim();
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function degOnay(yd: number, tid: number, html: string) {
  const h = await mailHash(html), son = new Date(Date.now() - 3 * 3600e3).toISOString();
  const r = (await db(`yazisma_teklif_degerlendirme?yd_satir_id=eq.${yd}&soum_teklif_id=eq.${tid}&mail_hash=eq.${h}&anladim_at=gte.${son}&kullanildi_at=is.null&order=id.desc&limit=1&select=id`))?.[0];
  return r ? r.id : null;
}
/* YAZISMA-YANIT-TASINMIS (31.12.2026, MN, 15GA Petit): Outlook'ta klasörü değişen mailin graph_id'si geçersizleşir (404). Mail internetMessageId ile yeniden bulunur, yeni kimlik kaydedilir */
async function mesajBul(kutu: string, gid?: string | null, iid?: string | null): Promise<string | null> {
  let i = iid || "";
  if (gid) {
    try { const m = await g(`/users/${kutu}/messages/${encodeURIComponent(gid)}?$select=id,internetMessageId`); if (!i || m.internetMessageId === i) return m.id; }
    catch (e) { if (!/graph (400|404)/.test(String(e))) throw e; }
    if (!i) i = (await db(`tk_yazisma?graph_id=eq.${encodeURIComponent(gid)}&select=internet_id&limit=1`))?.[0]?.internet_id || "";
  }
  if (!i) return null;
  const r: any = await g(`/users/${kutu}/messages?$filter=${encodeURIComponent(`internetMessageId eq '${i.replace(/'/g, "''")}'`)}&$select=id`), yeni = r?.value?.[0]?.id || null;
  if (yeni) await db(`tk_yazisma?internet_id=eq.${encodeURIComponent(i)}&kutu=eq.${encodeURIComponent(kutu)}`, { method: "PATCH", body: JSON.stringify({ graph_id: yeni }) }).catch(() => null);
  return yeni;
}
/* Yanıtlanan mail kutuda artık yoksa: kayıttaki metin alıntılanır, mail yine gider */
const YB: Record<string, string[]> = { fr: ["De", "Envoyé", "À", "Objet"], de: ["Von", "Gesendet", "An", "Betreff"], tr: ["Kimden", "Gönderildi", "Kime", "Konu"], en: ["From", "Sent", "To", "Subject"] };
function alinti(q: any, d: string) {
  const k = YB[d] || YB.en, h = (s: any) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const t = new Date(q.tarih).toLocaleString(d === "en" ? "en-GB" : d, { timeZone: "Europe/Paris", dateStyle: "long", timeStyle: "short" });
  return `<br><hr><p><b>${k[0]}:</b> ${h(q.kimden_ad || q.kimden)} &lt;${h(q.kimden)}&gt;<br><b>${k[1]}:</b> ${h(t)}<br><b>${k[2]}:</b> ${h((q.kime || []).join("; "))}<br><b>${k[3]}:</b> ${h(q.konu)}</p>` + String(q.govde_html || "").replace(/<img\b[^>]*\bcid[:=][^>]*>/gi, "");
}
async function gonder(b: any, kim: string) {
  const yd = +b.yd; const row = (await db(`satis_yd_akis?id=eq.${yd}&select=id,blok,proje,musteri,ilgili_mail,ulke,proje_no`))?.[0]; if (!row) throw new Error("YD satırı yok");
  const kutu = (await kutular())[row.blok]; if (!kutu) throw new Error("Blok kutusu yok");
  /* PROJE-NO (18.12.2026, Melih): konu etiketi [xxxxx-yy] (ana proje no-revizyon no); eski [YDn-id] / başka revizyon etiketleri konudan atılır */
  const tag = `[${row.proje_no || `${row.blok}-${yd}`}]`; let konu = (String(b.konu || "").replace(/\s*\[(YD[12]-\d+|\d{5}-\d{2})\]/gi, "").trim()) || row.proje; konu = `${konu} ${tag}`;
  const to = (b.to || []).filter(Boolean).map((x: string) => ({ emailAddress: { address: x } })), cc = (b.cc || []).filter(Boolean).map((x: string) => ({ emailAddress: { address: x } }));
  if (!to.length) throw new Error("Alıcı yok");
  const E = (b.ekler || []).filter((e: any) => !e.b64); for (const e of E) if (/^yazisma\//.test(String(e.yol || ""))) e.bucket = "tk-arsiv";
  let TK: any = null;
  if (b.teklif_id) { const on = await degOnay(yd, +b.teklif_id, String(b.html || "")); if (!on) throw new Error("Teklif maili için önce müşteri gereksinim değerlendirmesini okuyup «Anladım»a basınız (metin değiştiyse değerlendirme yenilenir)."); b._onay = on; TK = await teklifHazirla(b, row, E); }
  else if (E.some((e: any) => /\.pdf$/i.test(e.ad || "") && TEKLIF_AD.test(e.ad || ""))) throw new Error("Teklif gönderiyorsanız «Teklif» alanından arşivdeki teklifi seçiniz; müşteriye teklif yalnız arşivden seçilerek gönderilir.");
  const im = b.imza === false ? null : await imza(kutu, dilBul(row, b.dil)).catch(() => null);
  const govde = String(b.html || "") + (im ? im.html : "");
  let msg: any = null, rw = true, yid: string | null = null, ek0 = "", notu = "";
  if (b.yanit_graph_id || b.yanit_internet_id) {
    const q = (await db(`tk_yazisma?${b.yanit_internet_id ? `internet_id=eq.${encodeURIComponent(b.yanit_internet_id)}` : `graph_id=eq.${encodeURIComponent(b.yanit_graph_id)}`}&select=kimden,kimden_ad,kime,cc,konu,tarih,govde_html&limit=1`))?.[0];
    /* YAZISMA-IC-ALINTI (31.12.2026): yalnız Arbor içinde dolaşmış mail, dış alıcıya giden mailin altına alıntılanmaz */
    if (q && !icDeneme(b) && icDeneme({ to: [q.kimden, ...(q.kime || [])], cc: q.cc })) notu = "Yanıtlanan mail şirket içi olduğu için müşteriye giden maile eklenmedi.";
    else { yid = await mesajBul(kutu, b.yanit_graph_id, b.yanit_internet_id); if (!yid && q) ek0 = alinti(q, dilBul(row, b.dil)); }
  }
  try {
    if (yid) {
      msg = await g(`/users/${kutu}/messages/${yid}/createReplyAll`, { method: "POST", body: "{}" });
      await g(`/users/${kutu}/messages/${msg.id}`, { method: "PATCH", body: JSON.stringify({ subject: konu, toRecipients: to, ccRecipients: cc, body: { contentType: "HTML", content: govde + "<br><hr>" + (msg.body?.content || "") } }) });
    } else msg = await g(`/users/${kutu}/messages`, { method: "POST", body: JSON.stringify({ subject: konu, toRecipients: to, ccRecipients: cc, body: { contentType: "HTML", content: govde + ek0 } }) });
  } catch (e) { if (!/graph 403|ErrorAccessDenied/.test(String(e))) throw e; rw = false; }
  const ekler: any[] = [];
  if (!rw) { /* YAZISMA-SENDMAIL: Mail.ReadWrite yokken taslak açılamaz — sendMail/replyAll (Mail.Send), ekler satır içi, toplam ≈ 2,9 MB */
    const A: any[] = []; let top = 0;
    for (const e of E) { const u8 = await oku(e.bucket, e.yol, +e.parca || 0, e.ad); top += u8.length; if (top > 2.9 * 1024 * 1024) throw new Error("Ekler toplamı 2,9 MB'ı geçiyor. Büyük ekler için Microsoft 365'te Mail.ReadWrite izni gerekiyor (bilgi işlem); şimdilik dosyayı küçültünüz ya da bağlantı olarak gönderiniz.");
      A.push({ "@odata.type": "#microsoft.graph.fileAttachment", name: e.ad, contentType: e.tip || "application/octet-stream", contentBytes: b64(u8), ...(e.cid ? { isInline: true, contentId: e.cid } : {}) }); ekler.push({ ad: e.ad, boyut: u8.length, bucket: e.bucket, yol: e.yol, parca: +e.parca || 0, ...(e.cid ? { cid: e.cid } : {}) }); }
    if (im) A.push(...im.ekler);
    const message = { subject: konu, toRecipients: to, ccRecipients: cc, body: { contentType: "HTML", content: govde + (yid ? "" : ek0) }, attachments: A };
    if (yid) await g(`/users/${kutu}/messages/${yid}/replyAll`, { method: "POST", body: JSON.stringify({ message }) });
    else await g(`/users/${kutu}/sendMail`, { method: "POST", body: JSON.stringify({ message, saveToSentItems: true }) });
    const ti = TK && !icDeneme(b) ? await teklifIsle(row, TK, b, kim, `form#${yd}#${Date.now()}`).catch((e: any) => ({ hata: String(e) })) : null;
    return { ok: true, konu, teklif: ti, not: "Gönderildi; zincire birkaç dakika içinde eklenir." };
  }
  let m2: any;
  try { /* YAZISMA-TASLAK-SIL (30.12.2026): ek aşamasında hata olursa (mail henüz gitmedi) bu denemenin taslağı satışçının kutusunda bırakılmaz */
  if (im) for (const x of im.ekler) await g(`/users/${kutu}/messages/${msg.id}/attachments`, { method: "POST", body: JSON.stringify(x) });
  for (const e of E) { const n = await ekleDepo(kutu, msg.id, e); ekler.push({ ad: e.ad, boyut: n, bucket: e.bucket, yol: e.yol, parca: +e.parca || 0, ...(e.cid ? { cid: e.cid } : {}) }); }
  m2 = await g(`/users/${kutu}/messages/${msg.id}?$select=internetMessageId,conversationId`);
  } catch (e) { await g(`/users/${kutu}/messages/${msg.id}`, { method: "DELETE" }).catch(() => null); throw e; }
  await g(`/users/${kutu}/messages/${msg.id}/send`, { method: "POST", body: "{}" });
  await db(`tk_yazisma?on_conflict=internet_id`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ yd_satir_id: yd, yon: "giden", kutu, internet_id: m2.internetMessageId, conversation_id: m2.conversationId, kimden: kutu, kime: (b.to || []), cc: (b.cc || []), konu, govde_html: govde.replace(/cid:arblogo|cid:arbbanner/g, "").replace(/src="cid:(g\d+@arbor)"/g, 'data-cid="$1"'), onizleme: String(b.html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 240), ekler, tarih: new Date().toISOString(), kaynak: "form", gonderen_kisi: b.kisi || kim, eslesme: "form", mail_turu: TK && icDeneme(b) ? "yazisma" : ["ilk", "rev", "takip", "yazisma"].includes(b.tur) ? b.tur : null }) }); /* YAZISMA-TUR */
  const ti = TK && !icDeneme(b) ? await teklifIsle(row, TK, b, kim, m2.internetMessageId || `form#${yd}`).catch((e: any) => ({ hata: String(e) })) : null;
  return { ok: true, konu, teklif: ti, ...(notu ? { not: notu } : {}), ...(TK && icDeneme(b) ? { not: "Yalnız Arbor adresine gitti (deneme): teklif gönderilmiş sayılmadı, taslak duruyor." } : {}) };
}
/* YAZISMA-AD-ESLES (14.12.2026, Melih): proje adı ile eşleştirme — konu (yoksa önizlemenin başı) içinde projenin anlamlı kelimelerinin hepsi geçmeli */
const STOP = new Set(["lot", "lots", "les", "des", "the", "and", "for", "bat", "batiment", "logements", "logement", "project", "projet", "projekt", "phase", "tranche", "rue", "avenue", "site", "zac", "ilot", "ilots", "sur", "sous", "aux", "und", "der", "die", "das", "saint", "new", "devis", "offre", "quote", "angebot", "teklif"]);
const anah = (s: string) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
function kelimeler(p: string) { return [...new Set(anah(p).split(" ").filter((w) => w && !STOP.has(w) && (/^\d+$/.test(w) || w.length >= 3)))]; }
type Satir = { id: number; blok: string; proje: string; ilgili_mail: string | null; created_at: string };
function adEsles(S: Satir[], metin: string, tarih: string, blok: string, aday?: Satir[]): Satir | null {
  const M = " " + anah(metin) + " "; const grup = new Map<string, Satir[]>();
  for (const s of (aday || S)) { const k = anah(s.proje); if (!k) continue; if (!grup.has(k)) grup.set(k, []); grup.get(k)!.push(s); }
  let iyi: Satir[] | null = null, puan = 0, esit = false;
  for (const [k, L] of grup) {
    const W = kelimeler(k); if (!W.length) continue;
    const harf = W.filter((w) => !/^\d+$/.test(w)); if (!harf.length) continue;
    if (W.length === 1 && W[0].length < 5) continue; /* tek ve kısa kelimeli ad (ör. «Orly») tek başına yetmez */
    if (!W.every((w) => M.includes(" " + w + " "))) continue;
    const p = W.join("").length + W.length * 3;
    if (p > puan) { iyi = L; puan = p; esit = false; } else if (p === puan) esit = true;
  }
  if (!iyi || esit) return null;
  const t = new Date(tarih).getTime();
  const sirali = [...iyi].sort((a, b) => (a.blok === blok ? 0 : 1) - (b.blok === blok ? 0 : 1) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return sirali.find((s) => new Date(s.created_at).getTime() <= t) || sirali[0];
}
const SEL = "id,internetMessageId,conversationId,subject,from,toRecipients,ccRecipients,receivedDateTime,bodyPreview,body,hasAttachments,isDraft";
async function isle(m: any, kutu: string, blok: string, S: Satir[], ekIndir: boolean, kaynak: string, zorla?: number): Promise<boolean> {
  if (m.isDraft) return false; /* YAZISMA-TASLAK-ALMA (30.12.2026): Outlook taslağı gelen mail sayılmaz */
  const t = /\[(YD[12])-(\d+)\]/i.exec(m.subject || ""), tn = /\[(\d{5})-(\d{2})\]/.exec(m.subject || ""); let yd: number | null = null, es = "";
  if (zorla) { yd = zorla; es = "elle"; } /* YAZISMA-ELLE-KAYIT */
  else if (tn) { const r = await db(`satis_yd_akis?ana_no=eq.${+tn[1]}&rev_no=eq.${+tn[2]}&select=id`); if (r?.[0]) { yd = r[0].id; es = "etiket"; } } /* PROJE-NO: [xxxxx-yy]; DB tetikleyicisi maili tarihindeki revizyona bağlar */
  if (!yd && !zorla && t) { yd = +t[2]; es = "etiket"; }
  if (!yd && m.conversationId) { const c = await db(`tk_yazisma?conversation_id=eq.${encodeURIComponent(m.conversationId)}&select=yd_satir_id&limit=1`); if (c?.[0]) { yd = c[0].yd_satir_id; es = "zincir"; } }
  const gonderen = adr(m.from), yon = gonderen === kutu ? "giden" : "gelen";
  if (!yd) { const karsi = yon === "gelen" ? [gonderen] : [...(m.toRecipients || []), ...(m.ccRecipients || [])].map(adr);
    const a = S.filter((x) => x.ilgili_mail && karsi.includes(String(x.ilgili_mail).toLowerCase().trim()));
    const ab = a.filter((x) => x.blok === blok);
    if (ab.length === 1) { yd = ab[0].id; es = "adres"; }
    else if (a.length >= 1) { const s = adEsles(S, `${m.subject || ""} ${String(m.bodyPreview || "").slice(0, 200)}`, m.receivedDateTime, blok, a); if (s) { yd = s.id; es = "adres+ad"; } }
  }
  if (!yd) { const s = adEsles(S, m.subject || "", m.receivedDateTime, blok) || adEsles(S, String(m.bodyPreview || "").slice(0, 200), m.receivedDateTime, blok); if (s) { yd = s.id; es = "ad"; } }
  if (!yd) return false;
  const var_ = await db(`tk_yazisma?internet_id=eq.${encodeURIComponent(m.internetMessageId)}&select=id`); if (var_?.length) return false;
  const ekler: any[] = [];
  if (m.hasAttachments) {
    const at: any = await g(`/users/${kutu}/messages/${m.id}/attachments?$select=id,name,size,isInline`);
    for (const a of at.value || []) {
      if (a.isInline) continue;
      if (!ekIndir || a.size > 45 * 1024 * 1024) { ekler.push({ ad: a.name, boyut: a.size, atlandi: true, graph_ek: a.id }); continue; }
      const f = await fetch(`https://graph.microsoft.com/v1.0/users/${kutu}/messages/${m.id}/attachments/${a.id}/$value`, { headers: await GH() }); /* akış: base64 JSON yerine ham bayt */
      if (!f.ok || !f.body) { ekler.push({ ad: a.name, boyut: a.size, atlandi: true }); continue; }
      const yol = `yazisma/${yd}/${String(m.internetMessageId).replace(/[^A-Za-z0-9]/g, "").slice(0, 24)}/${String(a.name).replace(/[^\w.\- ]/g, "_")}`;
      const up = await fetch(`${URL}/storage/v1/object/tk-arsiv/${yol}`, { method: "POST", headers: { ...AH, "x-upsert": "true", "Content-Type": f.headers.get("content-type") || "application/octet-stream" }, body: f.body, duplex: "half" } as any);
      ekler.push({ ad: a.name, boyut: a.size, bucket: "tk-arsiv", yol, ok: up.ok });
    }
  }
  await db(`tk_yazisma?on_conflict=internet_id`, { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ yd_satir_id: yd, yon, kutu, graph_id: m.id, internet_id: m.internetMessageId, conversation_id: m.conversationId, kimden: gonderen, kimden_ad: m.from?.emailAddress?.name || null, kime: (m.toRecipients || []).map(adr), cc: (m.ccRecipients || []).map(adr), konu: m.subject, govde_html: m.body?.content || "", onizleme: m.bodyPreview, ekler, tarih: m.receivedDateTime, kaynak, eslesme: es,
    ...(kaynak !== "outlook" && Date.now() - new Date(m.receivedDateTime).getTime() > 14 * 864e5 ? { cevap_gerekli: false, cevap_neden: "geçmiş aktarım", siniflandirma_at: new Date().toISOString() } : {}) }) }); /* eski mailler «cevap bekliyor» listesine düşmesin */
  return true;
}
const satirlar = async () => (await db(`satis_yd_akis?select=id,blok,proje,ilgili_mail,created_at&proje=not.is.null`) || []) as Satir[];
async function esitle() {
  const K0 = await kutular(); const out: any = {};
  const S = await satirlar();
  const ST = await db(`tk_yazisma_esitle?select=kutu,guncelleme,son_hata`) || [];
  const zam = (k: string) => new Date((ST.find((x: any) => x.kutu === k) || {}).guncelleme || 0).getTime();
  const K = Object.entries(K0).filter(([bl, k]) => { const s0 = ST.find((x: any) => x.kutu === k); return !(bl === "ORTAK" && s0 && /403|AccessDenied/.test(String(s0.son_hata || "")) && Date.now() - new Date(s0.guncelleme).getTime() < 6 * 36e5); }) /* YAZISMA-INFO-FR: izin yokken 6 saatte bir dener */.sort((a, b) => zam(a[1]) - zam(b[1])).slice(0, 1); /* YAZISMA-ESITLE-SIRA: çalışma başına en eski güncellenen tek kutu (WORKER_RESOURCE_LIMIT) */
  for (const [blok, kutu] of K) {
    let n = 0;
    await db(`tk_yazisma_esitle?on_conflict=kutu`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ kutu, guncelleme: new Date().toISOString() }) }).catch(() => {}); /* çökse de sıra diğer kutuya geçsin */
    try {
      const st = (await db(`tk_yazisma_esitle?kutu=eq.${encodeURIComponent(kutu)}&select=son`))?.[0];
      const since = new Date(st?.son || (Date.now() - 30 * 864e5)).toISOString(); let enSon = since; /* YAZISMA-SINCE-Z: +00:00 URL'de boşluk oluyordu */
      let url: string | null = `/users/${kutu}/messages?$filter=receivedDateTime ge ${since}&$orderby=receivedDateTime asc&$top=25&$select=${SEL}`;
      let sayfa = 0;
      while (url && sayfa < 2) {
        const r: any = await g(url); sayfa++;
        for (const m of r.value || []) {
          if (new Date(m.receivedDateTime) > new Date(enSon)) enSon = new Date(m.receivedDateTime).toISOString();
          if (await isle(m, kutu, blok, S, true, "outlook")) n++;
        }
        url = r["@odata.nextLink"] || null;
      }
      await db(`tk_yazisma_esitle?on_conflict=kutu`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ kutu, son: enSon, son_hata: null, guncelleme: new Date().toISOString() }) });
      out[kutu] = n;
    } catch (e) {
      await db(`tk_yazisma_esitle?on_conflict=kutu`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ kutu, son_hata: String(e).slice(0, 400), guncelleme: new Date().toISOString() }) }).catch(() => {});
      out[kutu] = "hata: " + String(e).slice(0, 200);
    }
  }
  return out;
}
/* YAZISMA-GECMIS (14.12.2026, Melih): iki satış kutusunun 01.12.2025'ten bugüne tüm mailleri (gelen + giden) eşleştirilir; ekler yalnız ad/boyut (atlandi) */
const GECMIS_BAS = "2025-12-01T00:00:00Z";
async function gecmis() {
  const K0 = await kutular(); const S = await satirlar();
  const ST = await db(`tk_yazisma_esitle?select=kutu,gecmis_son,gecmis_bitti,gecmis_adet`) || [];
  const st = (k: string) => ST.find((x: any) => x.kutu === k) || {};
  const aday = Object.entries(K0).filter(([, k]) => !st(k).gecmis_bitti).sort((a, b) => new Date(st(a[1]).gecmis_son || 0).getTime() - new Date(st(b[1]).gecmis_son || 0).getTime());
  if (!aday.length) return { bitti: true };
  const [blok, kutu] = aday[0]; const s0 = st(kutu);
  const since = new Date(s0.gecmis_son || GECMIS_BAS).toISOString(); let enSon = since, n = 0, bak = 0, bitti = false;
  let url: string | null = `/users/${kutu}/messages?$filter=receivedDateTime ge ${since}&$orderby=receivedDateTime asc&$top=25&$select=${SEL}`;
  let sayfa = 0;
  while (url && sayfa < 2) {
    const r: any = await g(url); sayfa++;
    for (const m of r.value || []) { bak++; if (new Date(m.receivedDateTime) > new Date(enSon)) enSon = new Date(m.receivedDateTime).toISOString(); if (await isle(m, kutu, blok, S, false, "outlook-gecmis")) n++; }
    url = r["@odata.nextLink"] || null;
    if (!url) bitti = true;
  }
  if (enSon === since && !bitti) enSon = new Date(new Date(since).getTime() + 1000).toISOString(); /* aynı anda > 50 mail: takılmasın */
  await db(`tk_yazisma_esitle?on_conflict=kutu`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ kutu, gecmis_son: enSon, gecmis_bitti: bitti, gecmis_adet: (+s0.gecmis_adet || 0) + n }) });
  return { kutu, bakilan: bak, eklenen: n, son: enSon, bitti };
}
/* YAZISMA-URETIM-NOTU (14.12.2026, Melih): projenin tüm yazışmalarından üretimi ilgilendiren notlar */
function duzMetin(h: string) {
  let t = String(h || "").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|li)>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  t = t.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  const k = t.search(/\n\s*(De ?:|From ?:|Von ?:|Gönderen ?:|-----\s*Original|Le .{4,80} a écrit|On .{4,100} wrote|Am .{4,80} schrieb)/i); /* alıntıyı at */
  return (k > 0 ? t.slice(0, k) : t).slice(0, 3000);
}
async function uretimNotu(ad: string) {
  const KEY = AKEY(); if (!KEY) throw new Error("Claude anahtarı yok");
  const D = (await db(`rpc/yazisma_proje_durum`, { method: "POST", body: JSON.stringify({ p_ad: ad }) }))?.[0]; if (!D || !D.anahtar) throw new Error("proje yok");
  const ids: number[] = D.yd_ids || [];
  const M = ids.length ? (await db(`tk_yazisma?yd_satir_id=in.(${ids.join(",")})&select=id,tarih,yon,kimden,kimden_ad,konu&order=tarih.asc,id.asc`) || []) : []; /* NOT-BELLEK (28.12.2026): gövdeler bir arada değil, en yeniden eskiye 5'er okunur; büyük projede «Memory limit exceeded» veriyor ve sırayı tıkıyordu */
  const kayit = async (notlar: any[], hata: string | null) => db(`yazisma_uretim_notu?on_conflict=anahtar`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ anahtar: D.anahtar, proje: ad, yd_ids: ids, notlar, mail_sayisi: M.length, son_mail: D.son_mail, guncelleme: new Date().toISOString(), hata }) });
  if (!M.length) { await kayit([], null); return { notlar: [], mail_sayisi: 0 }; }
  const parca: string[] = []; let boy = 0, dolu = false;
  for (let i = M.length; i > 0 && !dolu; i -= 5) { /* çok uzunsa en eskiler düşer */
    const G = M.slice(Math.max(0, i - 5), i), B = new Map((await db(`tk_yazisma?id=in.(${G.map((m: any) => m.id).join(",")})&select=id,govde_html,onizleme`) || []).map((x: any) => [x.id, duzMetin(x.govde_html || x.onizleme || "")]));
    for (const m of G.reverse()) { const t = `### Mail #${m.id} · ${String(m.tarih).slice(0, 10)} · ${m.yon === "giden" ? "Arbor → " : "Gelen ← "}${m.kimden_ad || m.kimden || ""}\nKonu: ${m.konu || ""}\n${B.get(m.id) || ""}`; if (parca.length && boy + t.length + 2 > 90000) { dolu = true; break; } parca.unshift(t); boy += t.length + 2; }
  }
  const p = `Arbor ahşap pencere ve kapı üreticisidir. Aşağıda «${ad}» projesiyle ilgili satış yazışmaları (eskiden yeniye) var.\n\nGörev: Üretimi (atölye, Etüt/teknik ofis, planlama) ilgilendirebilecek her bilgiyi kısa notlar hâlinde çıkar:\n- Ürün nitelikleri: seri/sistem, ahşap türü, renk/RAL/boya/vernik, cam (kalınlık, tip, güvenlik, akustik, Ug), performans (Uw, Rw, hava/su/rüzgâr, yangın), aksesuar/donanım/kol/menteşe, panjur/kepenk, ölçü ve açılım değişiklikleri, standart ve şartname gereklilikleri\n- Planlama / termin: teslim, sevkiyat, montaj başlangıcı, partlar/fazlar, şantiye takvimi\n- Montaj / şantiye: montaj koşulları, bağlantı, dış/iç detaylar, ambalaj, erişim\n- Numune / onay: numune, prototip, örnek daire, onay/ret, sertifika ve belge talepleri\n- Diğer: üretimi etkileyebilecek başka her şey\nFiyat, iskonto, ödeme ve ticari pazarlığı YAZMA. Selamlaşma ve genel yazışmayı atla. Bir bilgi sonradan değiştiyse yalnız son hâlini yaz, eski değeri parantezde «(önce: …)» ver. Emin olunmayan/teyit bekleyen bilgiyi «teyit bekliyor» diye belirt. Her not Türkçe, tek cümle, somut olsun.\n\nYalnız JSON döndür: {"notlar":[{"kategori":"Ürün nitelikleri|Planlama / termin|Montaj / şantiye|Numune / onay|Diğer","not":"…","tarih":"YYYY-MM-DD","mail_id":123}]}\nÜretimi ilgilendiren bilgi yoksa {"notlar":[]}.\n\n${parca.join("\n\n")}`;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: ANT(KEY), body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 8000, messages: [{ role: "user", content: p }] }) });
    const o = await r.json(); if (!r.ok) throw new Error("claude " + r.status + " " + JSON.stringify(o).slice(0, 200));
    const t = (o.content || []).map((c: any) => c.text || "").join(""); let J: any; try { J = JSON.parse((t.match(/\{[\s\S]*\}/) || ["{}"])[0]); } catch (pe) { /* NOT-BELLEK: tek bozuk not bütün listeyi düşürmesin */ const L = (t.match(/\{[^{}]*\}/g) || []).flatMap((x: string) => { try { return [JSON.parse(x)]; } catch (_e) { return []; } }); if (!L.length) throw pe; J = { notlar: L }; }
    const notlar = Array.isArray(J.notlar) ? J.notlar.filter((x: any) => x && x.not).map((x: any) => ({ kategori: String(x.kategori || "Diğer"), not: String(x.not), tarih: x.tarih || null, mail_id: x.mail_id || null })) : [];
    await kayit(notlar, null); return { notlar, mail_sayisi: M.length };
  } catch (e) { await kayit([], String(e).slice(0, 300)).catch(() => {}); throw e; }
}
async function geriTara(yd: number) { /* YAZISMA-GERI-TARA (15.12.2026, Melih): satır eşitleme imlecinden sonra açılınca/ilgili_mail sonradan yazılınca o kişinin önceki mailleri kaçıyordu (Citinea #305) */
  const row = (await db(`satis_yd_akis?id=eq.${yd}&select=id,blok,ilgili_mail,created_at`))?.[0]; if (!row) throw new Error("YD satırı yok");
  const adres = String(row.ilgili_mail || "").toLowerCase().trim(); if (!adres.includes("@")) return { yd, atlandi: "ilgili_mail yok" };
  const kutu = (await kutular())[row.blok]; if (!kutu) throw new Error("Blok kutusu yok");
  const S = await satirlar(); const alt = new Date(new Date(row.created_at).getTime() - 60 * 864e5).getTime();
  let url: string | null = `/users/${kutu}/messages?$search=${encodeURIComponent(`"participants:${adres}"`)}&$top=25&$select=${SEL}`;
  let sayfa = 0, bak = 0, n = 0;
  while (url && sayfa < 4) {
    const r: any = await g(url); sayfa++;
    for (const m of r.value || []) { if (new Date(m.receivedDateTime).getTime() < alt) continue; bak++; if (await isle(m, kutu, row.blok, S, true, "outlook-geri")) n++; }
    url = r["@odata.nextLink"] || null;
  }
  return { yd, kutu, bakilan: bak, eklenen: n };
}
/* YAZISMA-ELLE-KAYIT (15.12.2026, Melih): formdan değil Outlook'tan gönderilen maili bulup satıra kaydetme (yalnız sistem / int@) */
async function ara(b: any) { const kutu = (await kutular())[b.blok || "YD1"]; const since = new Date(Date.now() - (+b.gun || 2) * 864e5).toISOString();
  const kl = b.klasor === "inbox" ? "inbox" : b.klasor === "drafts" ? "drafts" : "sentitems";
  const r: any = await g(`/users/${kutu}/mailFolders/${kl}/messages?$filter=receivedDateTime ge ${since}&$orderby=receivedDateTime desc&$top=50&$select=id,internetMessageId,subject,toRecipients,ccRecipients,receivedDateTime,hasAttachments,bodyPreview`);
  const qq = String(b.q || "").toLowerCase();
  return (r.value || []).filter((m: any) => !qq || (m.subject + " " + (m.toRecipients || []).map(adr).join(" ") + " " + m.bodyPreview).toLowerCase().includes(qq)).map((m: any) => ({ id: m.id, konu: m.subject, kime: (m.toRecipients || []).map(adr), cc: (m.ccRecipients || []).map(adr), tarih: m.receivedDateTime, ek: m.hasAttachments, oniz: String(m.bodyPreview || "").slice(0, 200) })); }
async function elleKaydet(b: any) { const row = (await db(`satis_yd_akis?id=eq.${+b.yd}&select=id,blok`))?.[0]; if (!row) throw new Error("YD satırı yok");
  const kutu = (await kutular())[row.blok]; const m = await g(`/users/${kutu}/messages/${encodeURIComponent(b.graph_id)}?$select=${SEL}`);
  const var_ = await db(`tk_yazisma?internet_id=eq.${encodeURIComponent(m.internetMessageId)}&select=id,yd_satir_id`);
  if (var_?.length) { await db(`tk_yazisma?id=eq.${var_[0].id}`, { method: "PATCH", body: JSON.stringify({ yd_satir_id: row.id, eslesme: "elle", ...(b.tur ? { mail_turu: b.tur } : {}) }) }); return { id: var_[0].id, tasindi_from: var_[0].yd_satir_id, internet_id: m.internetMessageId }; }
  await isle(m, kutu, row.blok, [], true, "outlook", row.id);
  const y = (await db(`tk_yazisma?internet_id=eq.${encodeURIComponent(m.internetMessageId)}&select=id,ekler`))?.[0];
  if (y && b.tur) await db(`tk_yazisma?id=eq.${y.id}`, { method: "PATCH", body: JSON.stringify({ mail_turu: b.tur }) });
  return { id: y?.id, internet_id: m.internetMessageId, tarih: m.receivedDateTime, ekler: (y?.ekler || []).map((e: any) => e.ad) }; }
async function notTazele(n = 3) { const A: any[] = await db(`rpc/yazisma_not_bayat`, { method: "POST", body: JSON.stringify({ p_limit: n }) }) || []; const out: any[] = []; for (const a of A) { try { const r = await uretimNotu(a.proje); out.push({ proje: a.proje, not: r.notlar.length }); } catch (e) { out.push({ proje: a.proje, hata: String(e).slice(0, 120) }); } } return out; }
/* YAZISMA-EK-AC (24.12.2026, Melih): gönderilecek eklerin formda açılması. Yalnız çağıranın görebildiği YD satırının projesine ait dosya için 10 dk'lık bağlantı */
async function ekAc(req: Request, b: any, kim: string) {
  const yd = +b.yd, bucket = String(b.bucket || ""), yol = String(b.yol || ""), parca = Math.min(+b.parca || 0, 200);
  if (!yd || !KOVA.includes(bucket) || !yol || yol.includes("..") || dokOlmaz(bucket, yol)) throw new Error("Ek yolu geçersiz");
  if (kim !== "sistem" && kim !== "teklif.form@arbor.com.tr") { /* satır RLS'i çağıranın oturumuyla; teklif.form iki kovayı zaten okur */
    const r0 = await fetch(`${URL}/rest/v1/satis_yd_akis?id=eq.${yd}&select=id`, { headers: { apikey: SRK, Authorization: req.headers.get("authorization") || "" } });
    if (!r0.ok || !(await r0.json())?.length) throw new Error("Bu projeye yetkiniz yok");
  }
  const ids = ((await db(`rpc/yd_proje_satirlari`, { method: "POST", body: JSON.stringify({ p_yd: yd }) })) || []).map((x: any) => +(x?.yd_proje_satirlari ?? x)).filter((x: number) => x > 0); if (!ids.includes(yd)) ids.push(yd);
  let izin = bucket === "dokumanlar"; /* YD2-DOK-EK: yalnız DOK listesi */
  if (bucket === "soum-teklif") {
    const T = await db(`soum_teklif?yd_satir_id=in.(${ids.join(",")})&select=id,pdf_yolu,depo_yolu`) || [];
    izin = T.some((t: any) => t.pdf_yolu === yol || t.depo_yolu === yol);
    if (!izin && T.length) izin = (await db(`soum_not?soum_teklif_id=in.(${T.map((t: any) => t.id).join(",")})&ekler=not.is.null&select=ekler`) || []).some((n: any) => (n.ekler || []).some((e: any) => e.yol === yol));
  }
  if (!izin) izin = (await dosyalar(yd)).some((d: any) => d.bucket === bucket && d.yol === yol);
  if (!izin) throw new Error("Dosya bu projede bulunamadı");
  const urls: string[] = [];
  for (const y of parca ? Array.from({ length: parca }, (_, i) => `${yol}.p${i}`) : [yol]) {
    const r = await fetch(`${URL}/storage/v1/object/sign/${bucket}/${y.split("/").map(encodeURIComponent).join("/")}`, { method: "POST", headers: H, body: JSON.stringify({ expiresIn: 600 }) }); const o = await r.json();
    if (!r.ok || !o.signedURL) throw new Error("Dosya depoda bulunamadı"); urls.push(`${URL}/storage/v1${o.signedURL}`);
  }
  return urls;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const kim = await kimlik(req); if (!kim) return j({ error: "yetkisiz" }, 401);
    const b = await req.json().catch(() => ({}));
    const hazir = !!(TEN && CID && SEC);
    if (b.islem === "durum") return j({ hazir });
    if (b.islem === "ek") { if (!/^yazisma\//.test(String(b.yol || ""))) return j({ error: "yol" }, 400); const r = await fetch(`${URL}/storage/v1/object/sign/tk-arsiv/${b.yol}`, { method: "POST", headers: H, body: JSON.stringify({ expiresIn: 600 }) }); const o = await r.json(); return j({ url: o.signedURL ? `${URL}/storage/v1${o.signedURL}` : null }); }
    if (b.islem === "ekac") { try { return j({ ok: true, urls: await ekAc(req, b, kim) }); } catch (e) { return j({ hata: String((e as Error).message || e) }, 400); } }
    if (b.islem === "uretim_notu") return j({ ok: true, ...(await uretimNotu(String(b.ad || ""))) });
    if (b.islem === "not_tazele") return j({ ok: true, sonuc: await notTazele(+b.n || 3) });
    if (!hazir) return j({ hazir: false, hata: "Microsoft 365 uygulama kaydı bekleniyor (bilgi işlem)." }, 503);
    if (b.islem === "test") { const K = await kutular(), o: any = { token: false, kutu: {} }; try { await gtok(); o.token = true; } catch (e) { o.token_hata = String(e).slice(0, 300); return j(o); }
      for (const [bl, k] of Object.entries(K)) { try { const f = await g(`/users/${k}/mailFolders/inbox?$select=totalItemCount`); o.kutu[bl] = { kutu: k, ok: true, adet: f.totalItemCount }; } catch (e) { o.kutu[bl] = { kutu: k, ok: false, hata: String(e).slice(0, 200) }; } }
      for (const [bl, k] of Object.entries(K)) { try { await g(`/users/${k}/calendar/events?$top=1&$select=id`); if (o.kutu[bl]) o.kutu[bl].takvim = true; } catch (e) { if (o.kutu[bl]) o.kutu[bl].takvim = String(e).slice(0, 120); } } /* YAZISMA-INFO-FR: toplantı dökümü için takvim izni */
      try { await g(`/users/int@arbor.com.tr/mailFolders/inbox?$select=totalItemCount`); o.kapsam_disi = "ERİŞİLEBİLİYOR (kapsam kısıtı yok!)"; } catch (e) { o.kapsam_disi = "engelli (doğru): " + String(e).slice(0, 80); }
      return j(o); } /* MUSTERI-YAZISMA-TEST: kimlik + kutu erişimi + kapsam kısıtı denetimi, yazma yok */
    if (b.islem === "imza") { const row = (await db(`satis_yd_akis?id=eq.${+b.yd}&select=id,blok,ulke`))?.[0]; if (!row) return j({ error: "yd" }, 400); const kutu = (await kutular())[row.blok]; const d = dilBul(row, b.dil); const im = await imza(kutu, d); return j({ dil: d, html: im ? im.html.replace("cid:arblogo", "data:image/jpeg;base64," + im.ekler[0].contentBytes).replace("cid:arbbanner", "data:image/png;base64," + im.ekler[1].contentBytes) : "" }); }
    if (b.islem === "dosyalar") return j({ ok: true, dosyalar: await dosyalar(+b.yd) });
    if (b.islem === "bekleyen_mail") { if (kim !== "sistem") return j({ error: "yetkisiz" }, 401); return j({ ok: true, sonuc: await bekleyenMail() }); }
    if (b.islem === "gonder") { const o: any = await gonder(b, kim); if (b._onay && o && o.ok) await db(`yazisma_teklif_degerlendirme?id=eq.${b._onay}`, { method: "PATCH", body: JSON.stringify({ kullanildi_at: new Date().toISOString() }) }).catch(() => {}); return j(o); } /* TEKLIF-GEREKSINIM-DEGERLENDIRME */
    if (b.islem === "esitle") { const s0 = await esitle(); const sn = await siniflandir(8).catch(() => 0); return j({ ok: true, sonuc: s0, siniflandirilan: sn }); }
    if (b.islem === "gecmis") { if (kim !== "sistem" && kim !== "int@arbor.com.tr") return j({ error: "yetkisiz" }, 401); return j({ ok: true, sonuc: await gecmis() }); }
    if (b.islem === "ara" || b.islem === "elle_kaydet") { if (kim !== "sistem" && kim !== "int@arbor.com.tr") return j({ error: "yetkisiz" }, 401); return j({ ok: true, sonuc: b.islem === "ara" ? await ara(b) : await elleKaydet(b) }); }
    if (b.islem === "teklif_dene" || b.islem === "taslak_mi") { if (kim !== "sistem") return j({ error: "yetkisiz" }, 401); /* yalnız okur: mail açmaz, kayıt yazmaz */
      if (b.islem === "teklif_dene") { const row = (await db(`satis_yd_akis?id=eq.${+b.yd}&select=id,blok,proje,musteri`))?.[0]; const E = (b.ekler || []).slice(); await teklifHazirla(b, row, E); const o: any[] = []; for (const e of E) o.push({ ad: e.ad, bucket: e.bucket, yol: e.yol, boyut: await boyutu(e.bucket, e.yol, e.ad) }); return j({ ok: true, ekler: o }); }
      const R = await db(`tk_yazisma?id=in.(${(b.ids || []).map((x: any) => +x).filter((x: number) => x > 0).slice(0, 60).join(",")})&select=id,kutu,graph_id,internet_id`) || [], o: any[] = [];
      for (const x of R) { try { const mid = await mesajBul(x.kutu, x.graph_id, x.internet_id); if (!mid) { o.push({ id: x.id, hata: "kutuda yok" }); continue; } const m = await g(`/users/${x.kutu}/messages/${encodeURIComponent(mid)}?$select=isDraft,sentDateTime,from`); o.push({ id: x.id, taslak: m.isDraft, kimden: adr(m.from) }); } catch (e) { o.push({ id: x.id, hata: String(e).slice(0, 60) }); } } return j({ ok: true, sonuc: o }); }
    if (b.islem === "geri_tara") return j({ ok: true, sonuc: await geriTara(+b.yd) });
    if (b.islem === "siniflandir") return j({ ok: true, n: await siniflandir(+b.n || 20) });
    return j({ error: "islem?" }, 400);
  } catch (e) { return j({ error: String(e) }, 500); }
});


