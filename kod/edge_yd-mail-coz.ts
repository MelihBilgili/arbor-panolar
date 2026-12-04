// YD-MAIL-BIRAK (30.11.2026, Melih): YD1/YD2 formuna bırakılan müşteriye giden teklif mailini (.msg/.eml) çözer.
// Girdi: POST {id} (yd_mail_birak.id) + çağıranın JWT'si (satırı RLS ile görmeli); ya da x-denetle anahtarıyla {islem:'tara'} / {islem:'test', b64, ad, tur}.
// Gönderen/alıcı/gönderim zamanı/ekleri ve teklif PDF metnini çıkarır, denetler, satırı 'hazir' ya da 'uyari' yapar.
// Teklifin forma işlenmesi (arşiv eşleşmesi, satır, gecikme) mail işleyicinin F bölümündedir.
// YD-MAIL-NUL (04.12.2026): PDF metnindeki \u0000 / yalnız surrogate karakterler Postgres'e yazılamıyordu ("unsupported Unicode escape sequence"),
// satır sessizce 'bekliyor'da kalıyordu (Wharton Road, #14). Metinler temizlenir; update hatası artık 'uyari' olarak yazılır.
// YD-TEMAS-BIRAK (04.12.2026, Melih): tur='temas' — müşterinin İLK TEMAS mailinin ORİJİNALİ bırakılır. Kullanıcının değişiklik yapmış
// olabileceği her biçim geçersizdir: Arbor içinden iletilmiş/yanıtlanmış (gönderen Arbor), taslak/gönderilmemiş, alım bilgisi (Received /
// teslim zamanı) olmayan mail. Geçen satır 'hazir'; satırın açılması mail işleyicinin F2 bölümündedir.
// YD-TEMAS-IC-ONAY (04.12.2026, Melih): konusu FW/TR/WG/RE… olan Arbor içi iletim reddedilmez:
// durum 'hazir' + ic_iletim=true; işleyici F2 satırı yalnız onay_at doluyken (Melih onayı, rpc yd_mail_temas_onayla) açar.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const IC_ALAN = ["arbor.com.tr", "mohen.com.tr", "arborwindows.co.uk", "arborfenetres.fr", "holzfenstertueren.de", "selectron.com.tr"];
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

type Ek = { ad: string; boyut: number; pdf: boolean };

// YD-MAIL-NUL: Postgres text/jsonb'nin kabul etmediği karakterleri at
function temiz(s: unknown): string {
  return String(s ?? "")
    .replace(/\u0000/g, "")
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "")
    .replace(/(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "$1");
}
function htmlMetin(h: string): string {
  return String(h || "").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n\s*\n+/g, "\n\n").trim();
}

function alan(a: string) { return (a.split("@")[1] || "").toLowerCase(); }
function icMi(a: string, kisi: Set<string>) {
  const x = (a || "").toLowerCase().trim();
  if (!x) return false;
  if (x.startsWith("/o=")) return true; // Exchange kurum içi
  return kisi.has(x) || IC_ALAN.includes(alan(x));
}

async function pdfMetin(buf: Uint8Array): Promise<string> {
  try {
    const { extractText, getDocumentProxy } = await import("npm:unpdf@0.12.1");
    const pdf = await getDocumentProxy(buf);
    const { text } = await extractText(pdf, { mergePages: true });
    return String(Array.isArray(text) ? text.join("\n") : text || "");
  } catch (e) {
    return "";
  }
}

async function msgCoz(buf: ArrayBuffer) {
  const mod: any = await import("npm:@kenjiuno/msgreader@1");
  const MR = mod?.default?.default ?? mod?.default ?? mod;
  const r = new MR(buf);
  const d: any = r.getFileData();
  if (!d || d.error) throw new Error("msg okunamadı: " + (d?.error || ""));
  const alicilar = (d.recipients || []).map((x: any) => ({
    ad: temiz(x.name || ""),
    mail: temiz(x.smtpAddress || x.email || "").toLowerCase(),
    tur: x.recipType || "to",
  }));
  const zaman = d.clientSubmitTime || d.messageDeliveryTime || null;
  const ekler: { ad: string; veri: () => Uint8Array }[] = [];
  for (const a of d.attachments || []) {
    if (a.innerMsgContent) continue;
    const ad = temiz(a.fileName || a.fileNameShort || a.name || "");
    if (!ad) continue;
    ekler.push({ ad, veri: () => { const g: any = r.getAttachment(a); return new Uint8Array(g.content); } });
  }
  const basliklar = temiz(d.headers || "");
  return {
    gonderen: temiz(d.senderSmtpAddress || d.senderEmail || "").toLowerCase(),
    gonderen_ad: temiz(d.senderName || ""),
    konu: temiz(d.subject || ""),
    zaman, alicilar, ekler,
    gonderildi: !!d.clientSubmitTime || !!d.messageDeliveryTime,
    alinma: d.messageDeliveryTime || null,
    alindi: !!basliklar || !!d.messageDeliveryTime, // YD-TEMAS-BIRAK: alım bilgisi
    received: /(^|\n)received:/i.test(basliklar),
    govde: temiz(d.body || (d.bodyHtml ? htmlMetin(d.bodyHtml) : "") || ""),
  };
}

async function emlCoz(buf: ArrayBuffer) {
  const mod: any = await import("npm:postal-mime@2.3.2");
  const PM = mod?.default ?? mod;
  const e: any = await PM.parse(buf);
  const lst = (k: string, tur: string) => (e[k] || []).map((x: any) => ({ ad: temiz(x.name || ""), mail: temiz(x.address || "").toLowerCase(), tur }));
  const ekler = (e.attachments || []).filter((a: any) => a.filename).map((a: any) => ({
    ad: temiz(a.filename), veri: () => new Uint8Array(typeof a.content === "string" ? new TextEncoder().encode(a.content) : a.content),
  }));
  const hs: any[] = e.headers || [];
  const rec = hs.filter((h: any) => String(h.key || "").toLowerCase() === "received");
  let alinma: string | null = null;
  if (rec.length) { const m = String(rec[0].value || "").split(";").pop(); const t = m ? new Date(m.trim()) : null; if (t && !isNaN(+t)) alinma = t.toISOString(); }
  return {
    gonderen: temiz(e.from?.address || "").toLowerCase(),
    gonderen_ad: temiz(e.from?.name || ""),
    konu: temiz(e.subject || ""),
    zaman: e.date || null,
    alicilar: [...lst("to", "to"), ...lst("cc", "cc"), ...lst("bcc", "bcc")],
    ekler, gonderildi: !!e.date,
    alinma, alindi: rec.length > 0, received: rec.length > 0,
    govde: temiz(e.text || htmlMetin(e.html || "")),
  };
}

async function pdfMetinleri(m: any, ust = 6) {
  const pdfler = m.ekler.filter((e: any) => /\.pdf$/i.test(e.ad));
  let metin = "";
  for (const p of pdfler.slice(0, ust)) {
    let t = "";
    try { t = await pdfMetin(p.veri()); } catch (_) { t = ""; }
    metin += "\n===== " + p.ad + " =====\n" + (temiz(t) || "[metin çıkarılamadı]");
  }
  return { pdfler, metin: temiz(metin) };
}

async function coz(buf: ArrayBuffer, dosyaAdi: string, srv: any, id: number | null, tur = "teklif") {
  const ad = String(dosyaAdi || "").toLowerCase();
  const bas = new Uint8Array(buf.slice(0, 8));
  const msgImza = bas[0] === 0xd0 && bas[1] === 0xcf && bas[2] === 0x11 && bas[3] === 0xe0;
  const temas = tur === "temas";
  let m: any;
  try {
    if (msgImza || ad.endsWith(".msg")) m = await msgCoz(buf);
    else if (ad.endsWith(".eml")) m = await emlCoz(buf);
    else return { durum: "uyari", mesaj: temas
      ? "Yalnız Outlook maili (.msg / .eml) kabul edilir. Müşterinin size gelen ilk mailini Gelen Kutusu'ndan bu alana sürükleyin."
      : "Yalnız Outlook maili (.msg / .eml) kabul edilir. Maili Outlook'ta Gönderilmiş Öğeler'den bu alana sürükleyin; teklif PDF'ini tek başına bırakmayın.", ek: {} };
  } catch (e) {
    return { durum: "uyari", mesaj: "Mail dosyası çözülemedi; Outlook'tan maili yeniden sürükleyin.", ek: { pdf_metin: temiz("HATA: " + String(e)) } };
  }
  const { data: kl } = await srv.from("kisiler").select("email").eq("aktif", true);
  const kisi = new Set<string>(((kl || []) as any[]).map((k) => String(k.email || "").toLowerCase().trim()).filter(Boolean));
  const disAlici = m.alicilar.filter((a: any) => a.mail && !icMi(a.mail, kisi));
  const alicilar = m.alicilar.map((a: any) => (a.tur !== "to" ? a.tur + ": " : "") + (a.ad ? a.ad + " <" + a.mail + ">" : a.mail)).join("; ");
  const ekler: Ek[] = m.ekler.map((e: any) => ({ ad: e.ad, boyut: 0, pdf: /\.pdf$/i.test(e.ad) }));
  const zaman = m.zaman ? new Date(m.zaman) : null;
  const temel: Record<string, unknown> = {
    gonderen: m.gonderen || null, gonderen_ad: m.gonderen_ad || null, konu: m.konu || null,
    alicilar, ekler, gonderim_at: zaman && !isNaN(+zaman) ? zaman.toISOString() : null,
  };
  const U = (mesaj: string) => ({ durum: "uyari", mesaj, ek: temel });

  if (temas) {
    // YD-TEMAS-BIRAK: yalnız müşterinin orijinal maili; değişiklik ihtimali olan her biçim geçersiz
    const al = m.alinma ? new Date(m.alinma) : null;
    temel.alinma_at = al && !isNaN(+al) ? al.toISOString() : null;
    let govde = String(m.govde || "");
    if (govde.length > 30000) govde = govde.slice(0, 30000);
    temel.govde_metin = govde || null;
    if (!m.gonderen) return U("Mailin göndereni okunamadı; müşterinin size gelen orijinal mailini Gelen Kutusu'ndan sürükleyin.");
    if (icMi(m.gonderen, kisi)) {
      // YD-TEMAS-IC-ONAY (04.12.2026, Melih): Arbor içinden İLETİLMİŞ ilk temas reddedilmez; Melih onayı bekler (ic_iletim, onay_at boş)
      const ilet = /^\s*((fw|fwd|tr|wg|aw|re|réf|ref)\s*:\s*)+/i.test(String(m.konu || ""));
      // müşteri talebi bir Arbor çalışanına (ör. şantiye) gelmiş olabilir; iletim zinciri yeterli, güvence Melih onayıdır
      if (!ilet) return U("Bu mail Arbor içinden yazılmış (gönderen: " + m.gonderen + "), iletilmiş bir talep değil. Müşterinin orijinal mailini ya da talebi size ileten (FW/TR) maili bırakınız.");
      if (!m.gonderildi || !temel.gonderim_at) return U("Bu mail gönderilmemiş görünüyor (taslak); size iletilen maili Gelen Kutusu'ndan sürükleyin.");
      if (id) {
        const { data: es } = await srv.from("yd_mail_birak").select("id,satir_id").neq("id", id).eq("tur", "temas")
          .eq("gonderen", m.gonderen).eq("gonderim_at", temel.gonderim_at).in("durum", ["hazir", "islendi"]).limit(1);
        if (es && es.length) return U("Bu mail daha önce bırakıldı (#" + es[0].id + (es[0].satir_id ? ", satır #" + es[0].satir_id : "") + "); yeniden işlenmez.");
      }
      const { metin } = await pdfMetinleri(m, 3);
      return { durum: "hazir", mesaj: "Arbor içinden iletilmiş ilk temas (" + m.gonderen + "); Melih Bey onayı bekleniyor, onaylanınca Claude satırı açacak.",
        ek: { ...temel, ic_iletim: true, pdf_metin: metin.slice(0, 60000) || null } };
    }
    if (!m.gonderildi || !temel.gonderim_at) return U("Bu mail gönderilmemiş görünüyor (taslak); müşterinin size gelen orijinal mailini sürükleyin.");
    if (!m.alindi) return U("Mailde alım bilgisi yok (kaydedilmiş/düzenlenmiş kopya olabilir); maili Outlook'ta Gelen Kutusu'ndan doğrudan sürükleyin.");
    if (id) {
      const { data: es } = await srv.from("yd_mail_birak").select("id,satir_id").neq("id", id).eq("tur", "temas")
        .eq("gonderen", m.gonderen).eq("gonderim_at", temel.gonderim_at).in("durum", ["hazir", "islendi"]).limit(1);
      if (es && es.length) return U("Bu mail daha önce bırakıldı (#" + es[0].id + (es[0].satir_id ? ", satır #" + es[0].satir_id : "") + "); yeniden işlenmez.");
    }
    const { metin } = await pdfMetinleri(m, 3);
    return { durum: "hazir", mesaj: "Alındı; Claude proje satırını açacak.", ek: { ...temel, pdf_metin: metin.slice(0, 60000) || null } };
  }

  if (!m.gonderildi || !temel.gonderim_at) return U("Bu mail gönderilmemiş görünüyor (taslak). Müşteriye gönderdiğiniz maili Gönderilmiş Öğeler'den sürükleyin.");
  if (!icMi(m.gonderen, kisi)) return U("Bu mail Arbor'dan gönderilmemiş (gönderen: " + (m.gonderen || "?") + "). Müşteriden gelen ilk temas maili ise «İlk temas maili» alanına bırakın; teklif mailini Gönderilmiş Öğeler'den sürükleyin.");
  if (!disAlici.length) return U("Mailin alıcıları arasında müşteri yok (yalnız Arbor adresleri). Müşteriye giden maili sürükleyin.");
  const { pdfler, metin: pm } = await pdfMetinleri(m);
  if (!pdfler.length) return U("Mailde teklif PDF'i yok. Teklifin ekli olduğu müşteri mailini sürükleyin.");
  if (id) {
    const { data: es } = await srv.from("yd_mail_birak").select("id").neq("id", id).eq("tur", "teklif")
      .eq("gonderen", m.gonderen).eq("gonderim_at", temel.gonderim_at).in("durum", ["hazir", "islendi"]).limit(1);
    if (es && es.length) return U("Bu mail daha önce bırakıldı (#" + es[0].id + "); yeniden işlenmez.");
  }
  let metin = pm;
  if (metin.length > 200000) metin = metin.slice(0, 200000);
  return { durum: "hazir", mesaj: "Alındı; teklif arşivle eşleştirilip satıra işlenecek.", ek: { ...temel, pdf_metin: metin } };
}

async function isle(srv: any, satir: any) {
  let r: any;
  const { data: dosya, error: de } = await srv.storage.from("yd-mail").download(satir.dosya_yolu);
  if (de || !dosya) r = { durum: "uyari", mesaj: "Dosya okunamadı; maili yeniden bırakın.", ek: {} };
  else r = await coz(await dosya.arrayBuffer(), satir.dosya_adi || satir.dosya_yolu, srv, satir.id, satir.tur || "teklif");
  const { error: ue } = await srv.from("yd_mail_birak").update({ durum: r.durum, mesaj: r.mesaj, cozuldu_at: new Date().toISOString(), ...r.ek })
    .eq("id", satir.id).eq("durum", "bekliyor");
  if (ue) {
    // YD-MAIL-NUL: yazılamazsa satır bekliyor'da takılı kalmasın
    const mesaj = "Mail çözüldü ama kaydedilemedi; Melih Bey'e iletildi.";
    await srv.from("yd_mail_birak").update({ durum: "uyari", mesaj, cozuldu_at: new Date().toISOString(), pdf_metin: temiz("HATA: " + ue.message) })
      .eq("id", satir.id).eq("durum", "bekliyor");
    return { id: satir.id, durum: "uyari", mesaj, hata: ue.message };
  }
  return { id: satir.id, durum: r.durum, mesaj: r.mesaj };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = Deno.env.get("SUPABASE_URL")!;
  const srv = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let b: any = {};
  try { b = await req.json(); } catch (_) { /* */ }
  const sir = req.headers.get("x-denetle") || "";
  let yetkili = false;
  if (sir) {
    const { data: k } = await srv.from("sistem_anahtar").select("deger").eq("ad", "dokuman_denetle").maybeSingle();
    yetkili = !!k && k.deger === sir;
    if (!yetkili) return json({ hata: "yetki yok" }, 403);
  }
  if (yetkili && b.islem === "test") {
    const bin = Uint8Array.from(atob(String(b.b64 || "")), (c) => c.charCodeAt(0));
    const r: any = await coz(bin.buffer, String(b.ad || "x.msg"), srv, null, String(b.tur || "teklif"));
    return json(r);
  }
  if (yetkili && b.islem === "tara") {
    const { data: rs } = await srv.from("yd_mail_birak").select("id,dosya_yolu,dosya_adi,tur").eq("durum", "bekliyor")
      .not("dosya_yolu", "is", null).lt("created_at", new Date(Date.now() - 60000).toISOString()).order("id").limit(10);
    const out = [];
    for (const s of rs || []) out.push(await isle(srv, s));
    return json({ islenen: out });
  }
  const id = Number(b.id) || 0;
  if (!id) return json({ hata: "id yok" }, 400);
  const auth = req.headers.get("Authorization") || "";
  const kul = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: satir } = await kul.from("yd_mail_birak").select("id,dosya_yolu,dosya_adi,durum,tur").eq("id", id).maybeSingle();
  if (!satir) return json({ hata: "Kayıt bulunamadı ya da yetki yok" }, 403);
  if (satir.durum !== "bekliyor") return json({ id, durum: satir.durum });
  return json(await isle(srv, satir));
});
