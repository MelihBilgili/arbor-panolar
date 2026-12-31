// pgd-kaynak (31.12.2026, Melih — PGD-KAYNAK-LINK): PGD Hazırlık «Kaynak» dosyasını pgd deposuna alır.
// POST ?k=<pgd_kaynak_dosya.yukle_anahtar>, gövde = dosya baytları. Anahtar tek kullanımlıktır, yalnız SQL ile üretilir; başka yetki yolu yoktur.
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };
const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method !== "POST") return j({ error: "yöntem" }, 405);
  const k = new URL(req.url).searchParams.get("k") || "";
  if (!/^[0-9a-f-]{36}$/.test(k)) return j({ error: "yetkisiz" }, 401);
  const r = await fetch(`${URL_}/rest/v1/pgd_kaynak_dosya?yukle_anahtar=eq.${k}&select=id,yd_satir_id,ad`, { headers: H });
  const d = r.ok ? (await r.json())[0] : null; if (!d) return j({ error: "yetkisiz" }, 401);
  const b = new Uint8Array(await req.arrayBuffer()); if (b.length < 100 || b.length > 45 * 1024 * 1024) return j({ error: "boyut" }, 400);
  const uz = (String(d.ad).match(/\.(xlsx|xlsm|xls)$/i) || [])[1]?.toLowerCase(); if (!uz) return j({ error: "tür" }, 400);
  const depo = `kaynak/${d.yd_satir_id}/k${d.id}.${uz}`;
  const u = await fetch(`${URL_}/storage/v1/object/pgd/${depo}`, { method: "POST", headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/octet-stream", "x-upsert": "true" }, body: b });
  if (!u.ok) return j({ error: (await u.text()).slice(0, 200) }, 502);
  const p = await fetch(`${URL_}/rest/v1/pgd_kaynak_dosya?id=eq.${d.id}`, { method: "PATCH", headers: H, body: JSON.stringify({ depo, yukle_anahtar: null }) });
  return j({ ok: p.ok, id: d.id, boyut: b.length });
});
