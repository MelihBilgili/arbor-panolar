// tk-kaynak (22.12.2026, Melike Başaran talebi, Melih onayı — SOUM-261222-MKB63): Teklif Hazırlama'da ⓘ «Alıntı» kaynağını Microsoft hesabı olmadan açar.
// Dosyalar OneDrive Arbor/Teklif_Arsiv'de kalır; herkese açık paylaşım yapılmaz. Form oturumu doğrulanır, dosya baytları akıtılır.
// POST {id}  id = tk_proje_deger.id → 200 dosya (x-ad, zip içindeyse x-ic) | 202 {bekle:true} (OneDrive bağlantısı bekleniyor; form yeniden sorar)
// POST {id, dene:true} → yalnız durum. {islem:"geri"} = Zapier arbor-tk-onedrive «oku» geri çağrısı (x-geri).
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Expose-Headers": "x-ad, x-ic" };
const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const H = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };
async function db(p: string, init: RequestInit = {}) { const r = await fetch(`${URL_}/rest/v1/${p}`, { ...init, headers: { ...H, ...(init.headers || {}) } }); const t = await r.text(); if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null; }
const anahtar = async (ad: string) => String((await db(`sistem_anahtar?ad=eq.${ad}&select=deger`))?.[0]?.deger || "");
async function yetkili(req: Request) {
  const k = req.headers.get("x-denetle"); if (k) return k === await anahtar("dokuman_denetle");
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!tok) return false;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: SRK, Authorization: `Bearer ${tok}` } }); if (!r.ok) return false;
  return ["teklif.form@arbor.com.tr", "int@arbor.com.tr"].includes(String((await r.json()).email || "").toLowerCase());
}
const ALAN = /^https:\/\/[^/]+\.(microsoftpersonalcontent\.com|1drv\.com|sharepoint\.com|livefilestore\.com|live\.com|live\.net)\//i;
const aralik = async (u: string, a: number, b: number) => { const r = await fetch(u, { headers: { Range: `bytes=${a}-${b}` } }); if (r.status !== 206) { await r.body?.cancel(); throw new Error(`zip okunamadı (${r.status})`); } return new Uint8Array(await r.arrayBuffer()); };
const duz = (x: string) => x.normalize("NFC").toLowerCase().replace(/\\/g, "/"), sade = (x: string) => duz(x).normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ");
/* Büyük zip bütünüyle indirilmez: dizin ve yalnız istenen iç dosya aralık istekleriyle okunur */
async function zipten(u: string, boyut: number, ic: string): Promise<ReadableStream | null> {
  const k = Math.min(boyut, 66_000), son = await aralik(u, boyut - k, boyut - 1), dv = new DataView(son.buffer);
  let e = son.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip dizini bulunamadı");
  const dB = dv.getUint32(e + 12, true), dO = dv.getUint32(e + 16, true); if (dO === 0xffffffff) throw new Error("zip64 desteklenmiyor");
  const D = await aralik(u, dO, dO + dB - 1), v = new DataView(D.buffer), L: { ad: string; y: number; c: number; o: number }[] = [];
  for (let i = 0; i + 46 <= D.length && v.getUint32(i, true) === 0x02014b50;) { const n = v.getUint16(i + 28, true), x = v.getUint16(i + 30, true), c = v.getUint16(i + 32, true);
    const ad = new TextDecoder(v.getUint16(i + 8, true) & 0x800 ? "utf-8" : "latin1").decode(D.subarray(i + 46, i + 46 + n)); if (!ad.endsWith("/")) L.push({ ad, y: v.getUint16(i + 10, true), c: v.getUint32(i + 20, true), o: v.getUint32(i + 42, true) }); i += 46 + n + x + c; }
  const t = (x: string) => x.split("/").pop() || x;
  const g = L.find((x) => duz(x.ad) === duz(ic)) || L.find((x) => duz(x.ad).endsWith("/" + duz(ic))) || L.find((x) => duz(t(x.ad)) === duz(t(ic))) || L.find((x) => sade(t(x.ad)) === sade(t(ic))); if (!g) return null;
  const h = await aralik(u, g.o, g.o + 29), hv = new DataView(h.buffer), b0 = g.o + 30 + hv.getUint16(26, true) + hv.getUint16(28, true);
  if (!g.c) return new Blob([]).stream();
  const r = await fetch(u, { headers: { Range: `bytes=${b0}-${b0 + g.c - 1}` } }); if (r.status !== 206 || !r.body) throw new Error(`zip okunamadı (${r.status})`);
  if (g.y === 0) return r.body; if (g.y === 8) return r.body.pipeThrough(new DecompressionStream("deflate-raw")); throw new Error("zip sıkıştırma türü desteklenmiyor");
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const b: any = await req.json().catch(() => ({}));
    if (b.islem === "geri") {
      const g = req.headers.get("x-geri") || ""; if (!g || g !== await anahtar("tk_od_geri")) return j({ error: "yetkisiz" }, 401);
      const s = b.sonuc || {}, u = String(s.indirme_url || ""), ok = ALAN.test(u);
      await db(`tk_kaynak_istek?id=eq.${+b.istek_id}`, { method: "PATCH", body: JSON.stringify(ok ? { url: u, hata: null } : { hata: String(s.hata || "bağlantı alınamadı").slice(0, 300) }) });
      return j({ ok: true });
    }
    if (!await yetkili(req)) return j({ error: "Oturum bulunamadı; formu yenileyip yeniden giriş yapınız." }, 401);
    const d = (await db(`tk_proje_deger?id=eq.${+b.id || 0}&select=dosya,dosya_yol`))?.[0];
    const [yol, ic] = String(d?.dosya_yol || "").split(" › ").map((x) => x.trim());
    if (!/^Arbor\/Teklif_Arsiv\/.+/.test(yol) || yol.includes("..")) return j({ error: "Bu değerin kaynak dosya yolu kayıtlı değil." }, 404);
    if (ic && ic.endsWith("/")) return j({ error: "Kaynak tek dosya değil, müşteri zip'indeki bir klasör: " + ic }, 404);
    const s = (await db(`rpc/tk_kaynak_bul`, { method: "POST", body: JSON.stringify({ p_yol: yol }) }))?.[0];
    const yas = s ? Date.now() - new Date(s.istek_at).getTime() : 1e12;
    if (s?.url && yas < 40 * 60_000) {
      if (ic) {
        const b1 = await fetch(s.url, { headers: { Range: "bytes=0-0" } }), n = +((b1.headers.get("content-range") || "").split("/")[1] || 0); await b1.body?.cancel();
        if (b1.status === 206 && n) {
          const z = await zipten(s.url, n, ic); if (!z) return j({ error: `«${ic}» zip içinde bulunamadı.` }, 404);
          if (b.dene) { const u8 = new Uint8Array(await new Response(z).arrayBuffer()); return j({ hazir: true, ic, boyut: u8.length, bas: new TextDecoder("latin1").decode(u8.slice(0, 8)) }); }
          return new Response(z, { headers: { ...CORS, "Content-Type": "application/octet-stream", "Cache-Control": "no-store", "x-ad": encodeURIComponent(ic.split("/").pop() || "dosya") } });
        }
      }
      const r = await fetch(s.url, b.dene ? { headers: { Range: "bytes=0-15" } } : {});
      if (r.ok && r.body) {
        if (b.dene) { const u8 = new Uint8Array(await r.arrayBuffer()); return j({ hazir: true, bas: new TextDecoder("latin1").decode(u8.slice(0, 8)), aralik: r.headers.get("content-range"), ic: ic || null }); }
        return new Response(r.body, { headers: { ...CORS, "Content-Type": "application/octet-stream", "Cache-Control": "no-store", "x-ad": encodeURIComponent(yol.split("/").pop() || "dosya"), ...(ic ? { "x-ic": encodeURIComponent(ic) } : {}) } });
      }
      await r.body?.cancel();
    } else if (s?.hata && yas < 60_000) return j({ error: "OneDrive'dan okunamadı: " + s.hata }, 502);
    else if (s && !s.hata && !s.url && yas < 90_000) return j({ bekle: true }, 202);
    const y = (await db(`tk_kaynak_istek?on_conflict=yol`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify({ yol, istek_at: new Date().toISOString(), url: null, hata: null }) }))[0];
    const h = await fetch(await anahtar("tk_od_hook"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ islem: "oku", istek_id: y.id, yol, geri_url: `${URL_}/functions/v1/tk-kaynak`, geri_anahtar: await anahtar("tk_od_geri") }) });
    await h.body?.cancel(); if (!h.ok) return j({ error: "OneDrive isteği gönderilemedi" }, 502);
    return j({ bekle: true }, 202);
  } catch (e) { const m = String((e as Error).message || e); console.error("tk-kaynak", m); return j({ error: m }, 500); }
});
