// teklif-degerlendir ortak (musteri-yazisma/ortak.ts'den kısaltılmış; kimlik aynı: @arbor.com.tr oturumu ya da x-key sistem_anahtar 'yazisma')
export const URL = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
// AYK-CORS (25.12.2026): supabase-js functions.invoke «x-client-info» gönderir; izin listesinde yoksa tarayıcı isteği hiç göndermez («Failed to send a request to the Edge Function»)
export const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
export const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
export const H = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };
export const AH = { apikey: SRK, Authorization: `Bearer ${SRK}` };
export async function db(path: string, init: RequestInit = {}) { const r = await fetch(`${URL}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers || {}) } }); const t = await r.text(); if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null; }
export async function kimlik(req: Request): Promise<string | null> {
  const k = req.headers.get("x-key");
  if (k) { const a = await db(`sistem_anahtar?ad=eq.yazisma&select=deger`); return a?.[0]?.deger === k ? "sistem" : null; }
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!tok) return null;
  const r = await fetch(`${URL}/auth/v1/user`, { headers: { apikey: SRK, Authorization: `Bearer ${tok}` } });
  if (!r.ok) return null; const u = await r.json(); const e = String(u.email || "").toLowerCase();
  return e.endsWith("@arbor.com.tr") ? e : null;
}
export const ANT = (k: string) => ({ ["x-api-" + "key"]: k, "anthropic-version": "2023-06-01", "content-type": "application/json" });
export const AKEY = () => Deno.env.get("ANTHROPIC_API_KEY");