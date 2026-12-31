// TOPLANTI-DOKUM-OTO: musteri-yazisma/ortak.ts'in gerekli kısmı (Graph uygulama kimliği GRAPH_* secret).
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
export const GH = async () => ({ Authorization: "Bearer " + (await gtok()) });

