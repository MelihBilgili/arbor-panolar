// yd-ek-topla (YD-DOSYA-TAM, 16.12.2026, Melih): YD satırının yazışma maillerindeki müşteri/ihale eklerini projenin OneDrive klasörüne («Mail ekleri») alır.
// Kaynak tk_yazisma.ekler (Graph eki ya da depodaki kopya). Arbor'un kendi ürettiği dosyalar (teklif, rapor, Pencad, hesap) ve müşteriye giden mailler alınmaz.
// Kayıt tk_musteri_dosya (kaynak 'mail_ek') → tetikleyici tk-od OneDrive'a aktarır, .zip'i açar.
// Gövde {id: satis_yd_akis.id, sonra?: ISO tarih (yalnız o andan sonraki mailler), kuru?: true (yalnız listeler)}. Çağıran: yd_ek_tara() (cron, 30 dk). Yetki: x-denetle (sistem_anahtar dokuman_denetle).
import { createClient } from "npm:@supabase/supabase-js@2";
const srv = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const TEN = Deno.env.get("GRAPH_TENANT_ID") || "", CID = Deno.env.get("GRAPH_CLIENT_ID") || "", SEC = Deno.env.get("GRAPH_CLIENT_SECRET") || "";
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const IC = /@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk|woodenwindowscompany\.co\.uk|holzfenstertueren\.de|fenetreenbois\.fr|mohen\.com\.tr)$/i;
const BELGE = /\.(pdf|xlsx?|xlsm|docx?|dwg|dxf|zip|rar|7z|rtf|odt|ods|csv|ifc|d8[1-6]|x8[1-6]|p8[1-6]|tiff?)$/i;
const FOTO = /\.(jpe?g|png|heic)$/i;
const BIZIM = /^(soum|offre|offer|angebot|excel_|calcul|kurallar|pencad|rapor|report|keşif|performance|uw |sw-|arbor|kalkulat|montageteile|spezifikation_|visuelle|projectschreib|proje takip|de_teklif|teklif|quantitatif_arbor)|arbor|çizim talebi|üretime giremez|_bateg_|pencad|performance vitrage|ug ?=|teklif|[- ]offer\b|silvaseine.*reviz/i;
// şantiye ve ihale evrakı gürültüsü (müşteri teknik dosyası değil)
const GURULTU = /r[ée]capitulatif des actions|\bCR (EG|r[ée]union)|whatsapp|\bBPF\b|bon pour fab|eigenerkl|erklaerung|eignung|abgabe_|angebotsschreiben|mitteilung|gehaltsnachweis|^ss\.png$|^skm_|^doc\d{10,}/i;
const MAX = 45 * 1024 * 1024;
let TOKEN = "", BIT = 0;
async function gtok() {
  if (TOKEN && Date.now() < BIT - 60_000) return TOKEN;
  const r = await fetch(`https://login.microsoftonline.com/${TEN}/oauth2/v2.0/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: CID, client_secret: SEC, grant_type: "client_credentials", scope: "https://graph.microsoft.com/.default" }) });
  const o = await r.json(); if (!r.ok) throw new Error("graph token " + r.status); TOKEN = o.access_token; BIT = Date.now() + o.expires_in * 1000; return TOKEN;
}
async function gh(p: string): Promise<Response> {
  for (let i = 0; ; i++) { const r = await fetch(`https://graph.microsoft.com/v1.0${p}`, { headers: { Authorization: `Bearer ${await gtok()}` } }); if (r.status !== 429 || i >= 4) return r; await r.body?.cancel(); await new Promise((z) => setTimeout(z, (+(r.headers.get("retry-after") || 0) || 5 * (i + 1)) * 1000)); }
}
// YAZISMA-YANIT-TASINMIS (31.12.2026): klasörü değişen mailin graph_id'si ve ek kimlikleri geçersizleşir; mail internet_id, ek adıyla yeniden bulunur.
async function ekAl(y: any, e: any, son: string): Promise<Response> {
  const r = await gh(`/users/${y.kutu}/messages/${y.graph_id}/attachments/${e.graph_ek}${son}`); if (r.status !== 404 || !y.internet_id) return r;
  const q = await gh(`/users/${y.kutu}/messages?$filter=${encodeURIComponent(`internetMessageId eq '${String(y.internet_id).replace(/'/g, "''")}'`)}&$select=id`); const mid = q.ok ? (await q.json()).value?.[0]?.id : null; if (!mid) return r;
  const l = await gh(`/users/${y.kutu}/messages/${mid}/attachments?$select=id,name,size`); const a = l.ok ? ((await l.json()).value || []).find((x: any) => x.name === e.ad) : null; if (!a) return r;
  await r.body?.cancel(); return await gh(`/users/${y.kutu}/messages/${mid}/attachments/${a.id}${son}`);
}
const temizAd = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/_+/g, "_").slice(-120);
const uygun = (ad: string, boyut: number) => !BIZIM.test(ad) && !GURULTU.test(ad) && boyut <= MAX && (BELGE.test(ad) ? boyut > 5_000 : FOTO.test(ad) && boyut > 200_000);

// MUSTERI-ACIKLAMALI (30.12.2026, 15GA Petit; Melih «7a»): müşteri bizim teklif PDF'imizi üzerine not düşüp geri yollar; aynı adlı kopyamızdan boyutu farklıysa müşteri belgesidir, ayrı adla alınır.
const aciklamali = (ad: string, boyut: number, bizimki: number[]) => /\.pdf$/i.test(ad) && BIZIM.test(ad) && boyut <= MAX && bizimki.length > 0 && bizimki.every((b) => Math.abs(b - boyut) > 5_000);

Deno.serve(async (req) => {
  const { data: a } = await srv.from("sistem_anahtar").select("deger").eq("ad", "dokuman_denetle").maybeSingle();
  const sir = req.headers.get("x-denetle") || ""; if (!sir || sir !== a?.deger) return json({ hata: "yetki yok" }, 403);
  const t0 = Date.now();
  try {
    const b = await req.json().catch(() => ({})); const id = Number(b.id); if (!id) return json({ hata: "id?" }, 400);
    const { data: Y, error } = await srv.from("tk_yazisma").select("id,yon,kutu,graph_id,internet_id,kimden,kime,cc,ekler,tarih").eq("yd_satir_id", id).gte("tarih", b.sonra || "2020-01-01").order("tarih").limit(500);
    if (error) throw new Error(error.message);
    const { data: V } = await srv.from("tk_musteri_dosya").select("dosya_adi,boyut").eq("satir_id", id);
    const var_ = new Set((V || []).map((x: any) => String(x.dosya_adi).toLowerCase())); // aynı ad zincirde kopyalanır: ilk gelen alınır
    const alinan: string[] = [], hata: string[] = [];
    const koy = async (y: any, ad: string, al: () => Promise<Uint8Array>) => {
      const k = ad.toLowerCase(); if (var_.has(k)) return; var_.add(k);
      if (b.kuru) { alinan.push(ad); return; }
      try {
        const u8 = await al(); if (u8.length < 1000) throw new Error("boş");
        const yol = `mail_ek/${id}/y${y.id}_${temizAd(ad)}`;
        const { error: e1 } = await srv.storage.from("tk-arsiv").upload(yol, u8, { upsert: true, contentType: "application/octet-stream" }); if (e1) throw new Error("depo: " + e1.message);
        const { error: e2 } = await srv.from("tk_musteri_dosya").insert({ satir_id: id, kaynak: "mail_ek", dosya_adi: ad, dosya_yolu: yol, boyut: u8.length, tip: (ad.match(/\.([^.]+)$/)?.[1] || "").toLowerCase(), sinif: FOTO.test(ad) ? "foto" : "diger", parca: 0, yukleyen: "Claude (mail eki)", klasor: "Mail ekleri" }); if (e2) throw new Error("kayıt: " + e2.message);
        alinan.push(ad);
      } catch (x) { hata.push(`${ad}: ${String((x as Error).message || x).slice(0, 120)}`); }
    };
    const oku = async (y: any, e: any) => {
      if (e.yol && !e.atlandi) { const { data, error } = await srv.storage.from(e.bucket || "tk-arsiv").download(e.yol); if (error) throw error; return new Uint8Array(await data.arrayBuffer()); }
      if (!e.graph_ek || !y.graph_id) throw new Error("dosya yok");
      const r = await ekAl(y, e, "/$value"); if (!r.ok) throw new Error(`ek ${r.status}`); return new Uint8Array(await r.arrayBuffer());
    };
    for (const y of (Y || []) as any[]) {
      if (Date.now() - t0 > 100_000) { hata.push("süre doldu; sonraki taramada sürer"); break; }
      if (y.yon === "giden" && [...(y.kime || []), ...(y.cc || [])].some((m: string) => m && !IC.test(m))) continue; // müşteriye giden = bizim dosyalarımız
      for (const e of (y.ekler || []) as any[]) {
        const ad = String(e.ad || ""); if (e.cid || +e.parca) continue;
        if (uygun(ad, +e.boyut || 0)) {
          await koy(y, ad, () => oku(y, e));
        } else if (y.yon === "gelen" && !IC.test(y.kimden || "") && aciklamali(ad, +e.boyut || 0, (V || []).filter((x: any) => String(x.dosya_adi).toLowerCase() === ad.toLowerCase()).map((x: any) => +x.boyut || 0))) {
          await koy(y, ad.replace(/\.pdf$/i, " (müşteri açıklamalı " + String(y.tarih).slice(0, 10) + ").pdf"), () => oku(y, e));
        } else if (y.yon === "gelen" && e.graph_ek && y.graph_id && !/\.[a-z0-9]{2,5}$/i.test(ad)) { // ek olarak iliştirilmiş mail: içindeki dosyalar
          const r = await ekAl(y, e, "?$expand=microsoft.graph.itemattachment/item");
          if (!r.ok) { await r.body?.cancel(); continue; }
          const o = await r.json();
          for (const i of o.item?.attachments || []) if (!i.isInline && i.contentBytes && uygun(i.name || "", +i.size || 0)) await koy(y, i.name, async () => Uint8Array.from(atob(i.contentBytes), (c) => c.charCodeAt(0)));
        }
      }
    }
    return json({ id, mail: (Y || []).length, alinan, hata });
  } catch (e) { return json({ hata: String((e as Error).message || e) }, 500); }
});
