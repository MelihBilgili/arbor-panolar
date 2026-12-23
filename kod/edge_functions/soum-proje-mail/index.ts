// soum-proje-mail (SOUM-PROJE-MAIL, 18.11.2026 — Melike Başaran talebi, Melih onayı)
// Teklif Hazırlama: Kontrol edildi → Müşteriye bildirilecek notlar + teklif PDF'i (+ ilk gönderimde Price Offer / Offre de prix) ekli mail.
// SOUM-261123-MAILGORSEL (23.11.2026, Melike Başaran): not görselleri ek değil, mail metninde kendi maddesinin (notunun) yanında
// (gorseller: [{yol, n}] → 1 yıllık imzalı URL ile <img>). Eski istemcinin dosyalar içindeki görselleri yine ek olarak gider.
// SOUM-261127-MKB13 (27.11.2026, Melike Başaran; ONAY-MKB-OTO): cc'ye Özgül Bedestenci (ÖB) eklendi; notların altına
// YD1 → "Müşteriye bildirilecek notların Fransızca çevirileri", YD2 → "… İngilizce çevirileri" (Anthropic API; çeviri hatası maili durdurmaz).
// SOUM-261130-MKB19 (30.11.2026, Melike Başaran; ONAY-MKB-OTO): teklif biriminin notları satış görevlisine gönderilirken müşteriye gidecekmiş gibi
// düzenlenir ve tekrarsız özetlenir; çeviri bu düzenlenmiş notlardan yapılır. mod:"onizle" → mail göndermeden düzenlenmiş notları + çeviriyi döner
// (formdaki gönderim önizlemesi); gönderimde hazir:{tr,ceviri} gelirse yeniden üretilmez. mod:"yonetim" → YD1 revizyonu Yönetim Onayı Bekliyor'a
// düşünce AYO'ya bildirim maili (Melih kararı 30.11.2026).
// SOUM-261130-MKB21 (30.11.2026, Melike Başaran; ONAY-MKB-OTO): yönetim onayı bildirimi AYO yerine MK Mehmet Konak.
// SOUM-261208-MKB53-KONTROLATA (08.12.2026, Melike Başaran; ONAY-MKB-OTO): mod:"kontrol" → Kontrol İste sonrası atanan kontrol sorumlusuna
// «takip görevin var» maili (kisi: personel adı; adres kisiler.tam_ad'dan).
// SOUM-NOT-261223 (23.12.2026, Melih): form artık proje mailini (varsayılan mod) ÇAĞIRMAZ; notlar satış görevlisine teklif mailinde (yazisma.js) gösterilir. Yalnız mod kontrol / yonetim kullanılır.
// Alıcı blok'a göre sabit: YD1 → MN, YD2 → MKB; cc OBL, ÖB. Adresler yalnız kisiler tablosundan (PERSONEL-TEK-KAYNAK).
// Dosyalar istemcinin soum-teklif deposuna yüklediği mail/… yollarıdır; burada 7 günlük imzalı URL üretilir ve
// Zapier "arbor-mail-gonder" hattıyla (int@arbor.com.tr Outlook) file: [url…] olarak eklenir.
// Yetki: JWT e-postası teklif.form@arbor.com.tr ya da int@arbor.com.tr.
// Gövde: { blok, proje, firma?, ref?, notlar: string[], gorseller?: [{yol, n}], gonderen?, dosyalar: [{yol, ad}], mod?, hazir?, form_no?, kisi? }
import { createClient } from "npm:@supabase/supabase-js@2";

const HOOK = Deno.env.get("ARBOR_MAIL_HOOK") || "";
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const AKEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const MODELLER = ["claude-sonnet-5-5", "claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001"];
const KOVA = "soum-teklif";
const IZIN = ["teklif.form@arbor.com.tr", "int@arbor.com.tr"];
const ALICI: Record<string, string> = { YD1: "MN", YD2: "MKB" };
const CC = ["OBL", "ÖB"];
const YONETIM = "MK"; // SOUM-261130-MKB21
const DIL: Record<string, [string, string]> = { YD1: ["French", "Fransızca"], YD2: ["English", "İngilizce"] };
const YOL_RE = /^mail\/\d{4}\/\d{2}\/[\w.\-]+$/;
const FORM_URL = "https://melihbilgili.github.io/arbor-panolar/app/soum/";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const J = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const nrm = (s: unknown) => String(s ?? "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();

function jwtEmail(req: Request): string {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const p = t.split(".");
  if (p.length !== 3) return "";
  try {
    const j = JSON.parse(atob(p[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof j.email === "string" ? j.email.toLowerCase() : "";
  } catch (_e) { return ""; }
}

async function llm(istem: string): Promise<string | null> {
  if (!AKEY) return null;
  for (const model of MODELLER) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": AKEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
        body: JSON.stringify({ model, max_tokens: 6000, messages: [{ role: "user", content: istem }] }),
      });
      const t = await r.text();
      if (!r.ok) { if (r.status === 404 || r.status === 400) continue; return null; }
      return (JSON.parse(t).content || []).map((c: any) => c.text || "").join("");
    } catch (_e) { continue; }
  }
  return null;
}

// SOUM-261127-MKB13: notları hedef dile çevirir; sıra korunur. Hata → null (mail çevirisiz gider).
async function cevir(L: string[], dil: string): Promise<string[] | null> {
  if (!L.length) return null;
  const x = await llm(`Translate each of the following Turkish notes for a timber window/door quotation (Arbor) into ${dil}. ` +
    `Use correct joinery/construction terminology; keep product codes, numbers and units unchanged. ` +
    `Return ONLY a JSON array of ${L.length} strings in the same order.\n\n` + JSON.stringify(L));
  if (!x) return null;
  try {
    const s = x.indexOf("["), e = x.lastIndexOf("]");
    const a = s >= 0 && e > s ? JSON.parse(x.slice(s, e + 1)) : null;
    if (Array.isArray(a) && a.length === L.length) return a.map((v: unknown) => String(v));
  } catch (_e) { /* */ }
  return null;
}

// SOUM-261130-MKB19: teklif biriminin iç notları → müşteriye gidecekmiş gibi düzenlenmiş, tekrarsız özet (Türkçe) + hedef dil çevirisi.
async function duzenle(L: string[], dil: string): Promise<{ tr: string[]; ceviri: string[] | null } | null> {
  if (!L.length) return { tr: [], ceviri: [] };
  const x = await llm(
    `Aşağıdaki maddeler Arbor (ahşap pencere/kapı üreticisi) teklif biriminin bir teklif için yazdığı iç notlardır. ` +
    `Bu notlar satış görevlisine mail ile gidecek ve satış görevlisi bunları müşteriye iletecek. ` +
    `Notları müşteriye gönderilecekmiş gibi düzenle: kibar, açık, profesyonel teklif dili; iç/şirket içi ifadeleri, kişi adlarını ve ` +
    `teklif birimine yönelik talimatları çıkar; aynı bilgiyi tekrarlayan maddeleri birleştir, tekrardan kaçın; kısa ve öz tut. ` +
    `Ürün kodlarını, poz numaralarını, sayıları ve birimleri değiştirme; yeni bilgi ekleme. ` +
    `Sonra düzenlenmiş her maddeyi ${dil} diline çevir (doğru doğrama/inşaat terminolojisiyle). ` +
    `YALNIZ şu JSON'u döndür: {"tr": ["düzenlenmiş madde", ...], "ceviri": ["aynı sırada ${dil} çevirisi", ...]}\n\n` + JSON.stringify(L));
  if (!x) return null;
  try {
    const s = x.indexOf("{"), e = x.lastIndexOf("}");
    const o = s >= 0 && e > s ? JSON.parse(x.slice(s, e + 1)) : null;
    if (o && Array.isArray(o.tr) && o.tr.length) {
      const tr = o.tr.map((v: unknown) => String(v)).filter(Boolean);
      const cv = Array.isArray(o.ceviri) && o.ceviri.length === o.tr.length ? o.ceviri.map((v: unknown) => String(v)) : null;
      return { tr, ceviri: cv };
    }
  } catch (_e) { /* */ }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!IZIN.includes(jwtEmail(req))) return J({ ok: false, hata: "Yetkisiz oturum. Sayfayı yenileyip tekrar deneyiniz." }, 401);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, SRK, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const b = await req.json();
    const mod = String(b.mod || "");
    const blok = String(b.blok || "").toUpperCase();
    const proje = String(b.proje || "").slice(0, 200), firma = String(b.firma || "").slice(0, 200), ref = String(b.ref || "").slice(0, 60);
    const notlar: string[] = (Array.isArray(b.notlar) ? b.notlar : []).map((x: unknown) => String(x).slice(0, 2000)).slice(0, 100);
    const dl = DIL[blok];
    const zm = new Date(Date.now() + 3 * 3600e3).toISOString();
    const tr = `${zm.slice(8, 10)}.${zm.slice(5, 7)}.${zm.slice(0, 4)} ${zm.slice(11, 16)}`;

    // --- SOUM-261130-MKB19: önizleme (mail yok)
    if (mod === "onizle") {
      const d = dl ? await duzenle(notlar, dl[0]) : null;
      return J({ ok: true, duzenlendi: !!d, tr: d ? d.tr : notlar, ceviri: d ? d.ceviri : null, dil: dl ? dl[1] : "" });
    }

    // --- SOUM-261223-MKB64-REVNOT (23.12.2026, Melike Başaran; Melih onayı): revizede bütün mailler revize notunu taşır
    const revNot = String(b.rev_not || "").trim().slice(0, 4000);
    const revHtml = revNot ? `<p><b>Revize notu</b></p><p>${esc(revNot).replace(/\n/g, "<br>")}</p>` : "";

    if (!HOOK) return J({ ok: false, hata: "Mail hattı tanımsız (ARBOR_MAIL_HOOK)." }, 500);

    // --- SOUM-261208-MKB53-KONTROLATA: kontrol sorumlusuna takip görevi maili
    if (mod === "kontrol") {
      const kisi = String(b.kisi || "").trim().slice(0, 120);
      if (!kisi) return J({ ok: false, hata: "Kontrol sorumlusu seçilmedi." }, 400);
      const { data: K, error: ke } = await sb.from("kisiler").select("kod,tam_ad,email,aktif");
      if (ke) return J({ ok: false, hata: "Personel okunamadı: " + ke.message }, 500);
      const L = (K || []).filter((x: any) => x.aktif !== false && x.email);
      const n = nrm(kisi), w = n.split(" ");
      const k = L.find((x: any) => nrm(x.tam_ad) === n) || L.find((x: any) => nrm(x.kod) === n)
        || L.find((x: any) => { const t = nrm(x.tam_ad).split(" "); return t[0] === w[0] && t[t.length - 1] === w[w.length - 1]; });
      if (!k) return J({ ok: false, hata: `${kisi} için Personel kaydında e-posta yok.` }, 400);
      const fno = String(b.form_no || "").slice(0, 20);
      const ad = String(k.tam_ad || kisi).split(" ")[0];
      const html = `<p>${esc(ad)},</p><p>Takip görevin var: ${esc(proje)}${firma ? " · " + esc(firma) : ""}${ref ? " · Ref " + esc(ref) : ""}${fno ? " (Form F-" + esc(fno) + ")" : ""} ` +
        `teklifinin kontrolü sana atandı.</p>` + revHtml +
        `<p>Teklif Hazırlama formunda <a href="${FORM_URL}">Teklif arşivi</a> › Kontrol Bekleyen başlığındaki satırdan teklifi açıp kontrol edebilirsin.</p>` +
        `<p>Atayan: ${esc(b.gonderen || "Teklif Hazırlama formu")} · ${tr}</p><p>Melih Bilgili</p>`;
      const r = await fetch(HOOK, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: [String(k.email).trim()], cc: [], subject: `Teklif Hazırlama: ${proje} — kontrol takip görevi`, html, file: [] }),
      });
      if (!r.ok) return J({ ok: false, hata: `Mail hattı ${r.status}` }, 502);
      return J({ ok: true, to: [String(k.email).trim()], kod: k.kod });
    }

    // --- SOUM-261130-MKB19: Yönetim onayı bildirimi (MK — SOUM-261130-MKB21)
    if (mod === "yonetim") {
      const { data: K, error: ke } = await sb.from("kisiler").select("kod,email,aktif").eq("kod", YONETIM);
      if (ke) return J({ ok: false, hata: "Personel okunamadı: " + ke.message }, 500);
      const k = (K || [])[0];
      const to = k && k.aktif !== false && k.email ? String(k.email).trim() : "";
      if (!to) return J({ ok: false, hata: `${YONETIM} için Personel kaydında e-posta yok.` }, 400);
      const fno = String(b.form_no || "").slice(0, 20);
      const html = `<p>Mehmet Bey,</p><p>${esc(proje)}${firma ? " · " + esc(firma) : ""}${ref ? " · Ref " + esc(ref) : ""}${fno ? " (Form F-" + esc(fno) + ")" : ""} ` +
        `Yurt Dışı Satış 1 revizyon teklifi kontrol edildi ve <b>Yönetim Onayı Bekliyor</b> başlığına alındı.</p>` + revHtml +
        `<p>Teklif Hazırlama formunda <a href="${FORM_URL}">Teklif arşivi</a> › Yönetim Onayı Bekliyor satırındaki <b>Yönetim onayı ver</b> düğmesiyle onaylayabilirsiniz; ` +
        `onaydan sonra teklif, notlarıyla birlikte satış görevlisinin YD Satış formundaki mail taslağına düşer.</p>` +
        `<p>Kontrol eden: ${esc(b.gonderen || "Teklif Hazırlama formu")} · ${tr}</p><p>Melih Bilgili</p>`;
      const r = await fetch(HOOK, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: [to], cc: [], subject: `Teklif Hazırlama: ${proje} — yönetim onayı bekleniyor`, html, file: [] }),
      });
      if (!r.ok) return J({ ok: false, hata: `Mail hattı ${r.status}` }, 502);
      return J({ ok: true, to: [to] });
    }

    const akod = ALICI[blok];
    if (!akod) return J({ ok: false, hata: "Blok YD1/YD2 değil; proje YD listesinden seçilmemiş." }, 400);
    const D = (Array.isArray(b.dosyalar) ? b.dosyalar : []).slice(0, 20);
    const G = (Array.isArray(b.gorseller) ? b.gorseller : []).slice(0, 30);

    // --- alıcılar (kisiler)
    const { data: K, error: ke } = await sb.from("kisiler").select("kod,email,aktif").in("kod", [akod, ...CC]);
    if (ke) return J({ ok: false, hata: "Personel okunamadı: " + ke.message }, 500);
    const em = (kod: string) => { const k = (K || []).find((x) => x.kod === kod); return k && k.aktif !== false && k.email ? String(k.email).trim() : ""; };
    const to = em(akod);
    if (!to) return J({ ok: false, hata: `${akod} için Personel kaydında e-posta yok.` }, 400);
    const cc = CC.map(em).filter((x) => x && x !== to);

    // --- ekler: yalnız mail/… yolları
    const file: string[] = [], adlar: string[] = [];
    for (const d of D) {
      const yol = String(d && d.yol || "");
      if (!YOL_RE.test(yol)) return J({ ok: false, hata: "Geçersiz dosya yolu." }, 400);
      const ad = String(d.ad || yol.split("/").pop()).replace(/[\\/:*?"<>|\r\n]+/g, "_").slice(0, 120);
      const sg = await sb.storage.from(KOVA).createSignedUrl(yol, 7 * 86400, { download: ad });
      if (sg.error || !sg.data?.signedUrl) return J({ ok: false, hata: "Ek bağlantısı üretilemedi: " + (sg.error?.message || ad) }, 500);
      file.push(sg.data.signedUrl); adlar.push(ad);
    }

    // --- not görselleri: mail metninde, maddesinin yanında (ek değil)
    const gli: string[] = [], gn: string[] = [], gu: string[] = [];
    for (const g of G) {
      const yol = String(g && g.yol || "");
      if (!YOL_RE.test(yol)) return J({ ok: false, hata: "Geçersiz görsel yolu." }, 400);
      const sg = await sb.storage.from(KOVA).createSignedUrl(yol, 365 * 86400);
      if (sg.error || !sg.data?.signedUrl) return J({ ok: false, hata: "Görsel bağlantısı üretilemedi: " + (sg.error?.message || yol) }, 500);
      const n = String(g.n || "").slice(0, 2000);
      gn.push(n); gu.push(sg.data.signedUrl);
      gli.push(`<li>${esc(n)}<br><img src="${esc(sg.data.signedUrl)}" alt="${esc(n.slice(0, 80))}" width="480" style="max-width:480px;height:auto;border:1px solid #cccccc"></li>`);
    }

    // --- SOUM-261130-MKB19: düzenlenmiş notlar (önizlemeden gelir ya da burada üretilir) + çeviri
    let ntr: string[] = notlar, ncv: string[] | null = null, ceviri = false;
    const hz = b.hazir && Array.isArray(b.hazir.tr) ? b.hazir : null;
    if (hz) { ntr = hz.tr.map((x: unknown) => String(x).slice(0, 2000)).slice(0, 100); ncv = Array.isArray(hz.ceviri) ? hz.ceviri.map((x: unknown) => String(x).slice(0, 2000)) : null; }
    else if (dl && notlar.length) { const d = await duzenle(notlar, dl[0]); if (d) { ntr = d.tr; ncv = d.ceviri; } }
    let ceviriHtml = "";
    if (dl && (ntr.length || gn.length)) {
      const tg = gn.length ? await cevir(gn, dl[0]) : [];
      if (ntr.length && !ncv) ncv = await cevir(ntr, dl[0]);
      if ((ncv || !ntr.length) && tg) {
        ceviri = true;
        ceviriHtml = `<p><b>Müşteriye bildirilecek notların ${dl[1]} çevirileri</b></p><ul>`
          + (ncv || []).map((n) => `<li>${esc(n)}</li>`).join("")
          + tg.map((n, i) => `<li>${esc(n)}<br><img src="${esc(gu[i])}" alt="${esc(n.slice(0, 80))}" width="480" style="max-width:480px;height:auto;border:1px solid #cccccc"></li>`).join("")
          + `</ul>`;
      } else {
        ceviriHtml = `<p><b>Müşteriye bildirilecek notların ${dl[1]} çevirileri</b></p><p>(Çeviri bu sefer üretilemedi.)</p>`;
      }
    }

    const html = `<p>${esc(proje)}${firma ? " · " + esc(firma) : ""}${ref ? " · Ref " + esc(ref) : ""} teklifi.</p>`
      + revHtml
      + `<p><b>Müşteriye bildirilecek notlar</b></p>`
      + (ntr.length || gli.length ? `<ul>${ntr.map((n) => `<li>${esc(n)}</li>`).join("")}${gli.join("")}</ul>` : `<p>—</p>`)
      + ceviriHtml
      + (adlar.length ? `<p>Ekler: ${adlar.map(esc).join(", ")}</p>` : "")
      + `<p>Gönderen: ${esc(b.gonderen || "Teklif Hazırlama formu")} · ${tr}</p><p>Melih Bilgili</p>`;
    const r = await fetch(HOOK, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: [to], cc, subject: `Teklif Hazırlama: ${proje} — proje notları ve teklif`, html, file }),
    });
    if (!r.ok) return J({ ok: false, hata: `Mail hattı ${r.status}` }, 502);
    return J({ ok: true, to: [to], cc, ek: adlar.length, gorsel: gli.length, ceviri });
  } catch (e) {
    return J({ ok: false, hata: String(e) }, 500);
  }
});
