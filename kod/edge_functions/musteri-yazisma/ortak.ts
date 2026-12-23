// MUSTERI-YAZISMA (11.12.2026, Melih — FORM-YAZISMA): YD1/YD2 müşteri yazışmaları formdan.
// Mail MKB (YD2) / MN (YD1) kendi kutusundan Microsoft Graph ile gider; konu etiketi [xxxxx-yy] (PROJE-NO 18.12.2026; eski [YDn-<satır id>] de okunur).
// YAZISMA-GORSEL (15.12.2026, MN): ekte cid varsa satır içi görsel (isInline+contentId); metindeki <img src="cid:gN@arbor">.
// YD-TEKLIF-FORM (15.12.2026): gonder + teklif_id → arşiv teklifi doğrulanır, PDF'i eklenir, satır işlenir.
// YAZISMA-GERI-TARA (15.12.2026, Melih): yeni satır / ilgili_mail değişince o kişinin önceki mailleri (60 gün) geriye dönük eşlenir.
// islem: durum | gonder | esitle | ek | test | dosyalar | bekleyen_mail | imza | gecmis | uretim_notu | not_tazele | geri_tara | ara | elle_kaydet. Kimlik: Supabase oturumu (@arbor.com.tr) ya da x-key (sistem_anahtar 'yazisma', pg_cron).
// Graph kimlikleri edge secret: GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET (yoksa hazir:false).
// YAZISMA-AD-ESLES (14.12.2026, Melih): etiket/zincir/adres tutmazsa proje adı (konu) ile eşleşir; GECMIS: iki satış kutusu 01.12.2025'ten geriye dönük;
// YAZISMA-URETIM-NOTU: projenin yazışmalarından üretimi ilgilendiren notlar (Claude) → yazisma_uretim_notu.
export const URL = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
export const TEN = Deno.env.get("GRAPH_TENANT_ID") || "", CID = Deno.env.get("GRAPH_CLIENT_ID") || "", SEC = Deno.env.get("GRAPH_CLIENT_SECRET") || "";
export const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
export const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
export const H = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };
export async function db(path: string, init: RequestInit = {}) { const r = await fetch(`${URL}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers || {}) } }); const t = await r.text(); if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null; }
export async function kimlik(req: Request): Promise<string | null> {
  const k = req.headers.get("x-key");
  if (k) { const a = await db(`sistem_anahtar?ad=eq.yazisma&select=deger`); return a?.[0]?.deger === k ? "sistem" : null; }
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!tok) return null;
  const r = await fetch(`${URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: `Bearer ${tok}` } });
  if (!r.ok) return null; const u = await r.json(); const e = String(u.email || "").toLowerCase();
  return e.endsWith("@arbor.com.tr") ? e : null;
}
let TOKEN = "", TOKEN_BIT = 0;
export async function gtok() {
  if (TOKEN && Date.now() < TOKEN_BIT - 60000) return TOKEN;
  const r = await fetch(`https://login.microsoftonline.com/${TEN}/oauth2/v2.0/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CID, client_secret: SEC, grant_type: "client_credentials", scope: "https://graph.microsoft.com/.default" }) });
  const o = await r.json(); if (!r.ok) throw new Error("graph token: " + (o.error_description || o.error)); TOKEN = o.access_token; TOKEN_BIT = Date.now() + o.expires_in * 1000; return TOKEN;
}
export async function g(path: string, init: RequestInit = {}) {
  const r = await fetch(path.startsWith("http") ? path : `https://graph.microsoft.com/v1.0${path}`, { ...init, headers: { Authorization: `Bearer ${await gtok()}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error(`graph ${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : null;
}
export const AH = { apikey: SRK, Authorization: `Bearer ${SRK}` };
export const ANT = (k: string) => ({ ["x-api-" + "key"]: k, "anthropic-version": "2023-06-01", "content-type": "application/json" });
export const GH = async () => ({ Authorization: "Bearer " + (await gtok()) });
export const AKEY = () => Deno.env.get("ANTHROPIC_API_KEY");


