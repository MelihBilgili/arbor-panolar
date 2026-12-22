// YAZISMA-GELEN-GORSEL (22.12.2026, MN): Outlook maillerindeki satır içi görseller (cid) tk-arsiv'e alınır, tk_yazisma.gorseller'e yazılır.
// {ids:[..]} form, konuşma açılınca (en çok 12); {islem:"yeni"} cron, son 3 günün mailleri. Kimlik: @arbor.com.tr oturumu ya da x-key.
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TEN = Deno.env.get("GRAPH_TENANT_ID") || "", CID = Deno.env.get("GRAPH_CLIENT_ID") || "", SEC = Deno.env.get("GRAPH_CLIENT_SECRET") || "";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const AH = { apikey: SRK, Authorization: `Bearer ${SRK}` };
async function db(path: string, init: RequestInit = {}) { const r = await fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { ...AH, "Content-Type": "application/json", ...(init.headers || {}) } }); const t = await r.text(); if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null; }
async function kimlik(req: Request): Promise<string | null> {
  const k = req.headers.get("x-key"); if (k) { const a = await db(`sistem_anahtar?ad=eq.yazisma&select=deger`); return a?.[0]?.deger === k ? "sistem" : null; }
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!tok) return null;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: SRK, Authorization: `Bearer ${tok}` } }); if (!r.ok) return null;
  const e = String((await r.json()).email || "").toLowerCase(); return e.endsWith("@arbor.com.tr") ? e : null;
}
let TOK = "", BIT = 0;
async function GH() {
  if (!TOK || Date.now() > BIT - 60000) {
    const r = await fetch(`https://login.microsoftonline.com/${TEN}/oauth2/v2.0/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: CID, client_secret: SEC, grant_type: "client_credentials", scope: "https://graph.microsoft.com/.default" }) });
    const o = await r.json(); if (!r.ok) throw new Error("graph token: " + (o.error_description || o.error)); TOK = o.access_token; BIT = Date.now() + o.expires_in * 1000;
  }
  return { Authorization: "Bearer " + TOK };
}
const GR = "https://graph.microsoft.com/v1.0";
const sade = (s: string) => String(s || "").replace(/^<|>$/g, "").trim().toLowerCase();
async function al(x: any) {
  const C = [...new Set([...String(x.govde_html || "").matchAll(/<img\b[^>]*?\ssrc=["']cid:([^"']+)["']/gi)].map((m) => m[1]))];
  const yaz = async (L: any[]) => { await db(`tk_yazisma?id=eq.${x.id}`, { method: "PATCH", body: JSON.stringify({ gorseller: L }) }); return L; };
  if (!C.length) return await yaz([]);
  const sel = "attachments?$select=id,name,size,contentType,microsoft.graph.fileAttachment/contentId";
  let mid = x.graph_id, r = await fetch(`${GR}/users/${x.kutu}/messages/${mid}/${sel}`, { headers: await GH() });
  if (r.status === 404 && x.internet_id) { /* klasöre taşınan mailin graph_id'si değişir */
    await r.body?.cancel();
    const q = await fetch(`${GR}/users/${x.kutu}/messages?$filter=${encodeURIComponent(`internetMessageId eq '${String(x.internet_id).replace(/'/g, "''")}'`)}&$select=id`, { headers: await GH() });
    if (!q.ok) throw new Error(`graph ${q.status}`);
    mid = (await q.json()).value?.[0]?.id; if (!mid) return await yaz([]); /* mail kutudan silinmiş */
    r = await fetch(`${GR}/users/${x.kutu}/messages/${mid}/${sel}`, { headers: await GH() });
  }
  if (!r.ok) throw new Error(`graph ${r.status} ${(await r.text()).slice(0, 200)}`);
  const A = (await r.json()).value || [], out: any[] = [];
  const kok = `yazisma/${x.yd_satir_id}/${String(x.internet_id || x.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 60)}/g`;
  for (let i = 0; i < C.length; i++) {
    let c = C[i]; try { c = decodeURIComponent(c); } catch { /* ham */ }
    const a = A.find((y: any) => sade(y.contentId) === sade(c)) || A.find((y: any) => sade(y.name) === sade(c).split("@")[0]);
    if (!a || a.size > 15 * 1024 * 1024) continue;
    const f = await fetch(`${GR}/users/${x.kutu}/messages/${mid}/attachments/${a.id}/$value`, { headers: await GH() });
    if (!f.ok || !f.body) throw new Error(`görsel ${f.status}`);
    const uz = (/\.([a-z0-9]{2,5})$/i.exec(a.name || "") || [])[1] || "png", yol = `${kok}/${i}.${uz.toLowerCase()}`;
    const up = await fetch(`${URL_}/storage/v1/object/tk-arsiv/${yol}`, { method: "POST", headers: { ...AH, "x-upsert": "true", "Content-Type": a.contentType || "image/png" }, body: f.body, duplex: "half" } as any);
    if (!up.ok) throw new Error(`depo ${up.status} ${(await up.text()).slice(0, 120)}`);
    out.push({ cid: C[i], yol });
  }
  return await yaz(out);
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const kim = await kimlik(req); if (!kim) return j({ error: "yetkisiz" }, 401);
    const b = await req.json().catch(() => ({})), K = "id,yd_satir_id,kutu,graph_id,internet_id,govde_html,gorseller";
    let R: any[];
    if (b.islem === "yeni") { if (kim !== "sistem") return j({ error: "yetkisiz" }, 401);
      R = await db(`tk_yazisma?gorseller=is.null&graph_id=not.is.null&tarih=gte.${new Date(Date.now() - 3 * 864e5).toISOString()}&select=${K}&order=id.desc&limit=8`) || []; }
    else { const I = (b.ids || []).map(Number).filter((n: number) => Number.isInteger(n) && n > 0).slice(0, 12); if (!I.length) return j({ error: "ids" }, 400);
      R = await db(`tk_yazisma?id=in.(${I.join(",")})&select=${K}`) || []; }
    const gorsel: any = {}, hata: any = {};
    for (const x of R) { try { gorsel[x.id] = x.gorseller || (x.graph_id ? await al(x) : []); } catch (e) { hata[x.id] = String(e).slice(0, 200); } }
    return j({ gorsel, hata });
  } catch (e) { return j({ error: String(e).slice(0, 300) }, 500); }
});
