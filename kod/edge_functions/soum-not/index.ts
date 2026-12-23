// soum-not (SOUM-NOT-261223, 23.12.2026, Melih) — ASIL KAYNAK: GitHub MelihBilgili/arbor-panolar kod/edge_functions/soum-not/index.ts
// Kayıtlı teklif formunun JSON'undan notları soum_not tablosuna çıkarır: Müşteriye bildirilecek notlar (pn_notlar), Arbor İçin Notlar (pn_etut), görselleri ve aykırılık notları (S.ayk).
// {id, cevir}: cevir=true ise müşteri notları müşteriye gidecek biçimde düzenlenir ve teklif diline çevrilir. Yalnız sistem anahtarıyla (DB tetikleyicisi / bekçi soum_not_bekci) çağrılır.
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, AKEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const A = { apikey: SRK, Authorization: `Bearer ${SRK}` }, H = { ...A, "Content-Type": "application/json" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
async function db(p: string, i: RequestInit = {}) { const r = await fetch(`${URL_}/rest/v1/${p}`, { ...i, headers: { ...H, ...(i.headers || {}) } }); const t = await r.text(); if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null; }
const satir = (t: unknown) => String(t || "").split(/\n+/).map((x) => x.trim()).filter(Boolean).slice(0, 100);
const h = (s: string) => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0; return x.toString(36); };

async function gorsel(id: number, k: string, G: any[]) {
  const L: any[] = [];
  for (const [i, g] of (Array.isArray(G) ? G : []).slice(0, 30).entries()) {
    const m = /^data:(image\/(?:png|jpe?g|webp));base64,(.+)$/s.exec(String(g?.d || "")); if (!m) continue;
    const u8 = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)), yol = `not/${id}/${k}_${i + 1}.${/png/.test(m[1]) ? "png" : "jpg"}`;
    const r = await fetch(`${URL_}/storage/v1/object/soum-teklif/${yol}`, { method: "POST", headers: { ...A, "Content-Type": m[1], "x-upsert": "true" }, body: u8 }); if (!r.ok) throw new Error("görsel yüklenemedi: " + (await r.text()).slice(0, 120)); await r.body?.cancel();
    const s = await fetch(`${URL_}/storage/v1/object/sign/soum-teklif/${yol}`, { method: "POST", headers: H, body: JSON.stringify({ expiresIn: 315360000 }) }); const o = await s.json(); if (!s.ok || !o.signedURL) throw new Error("görsel imzalanamadı");
    L.push({ n: String(g.n || "").trim(), url: `${URL_}/storage/v1${o.signedURL}` });
  }
  return L;
}
async function cevir(L: string[], dil: string) {
  const p = `Aşağıdaki maddeler Arbor (ahşap pencere/kapı üreticisi) teklif biriminin bir teklif için yazdığı, müşteriye bildirilmesini istediği notlardır. Her maddeyi müşteriye mailde yazılacak hâle getir: kibar, açık, profesyonel; iç ifadeleri, kişi adlarını ve talimatları çıkar. Ürün kodlarını, poz numaralarını, sayıları ve birimleri değiştirme; yeni bilgi ekleme, madde birleştirme ya da atlama. Sonra ${dil} diline çevir (doğru doğrama terminolojisiyle).
YALNIZ aynı uzunlukta ve sırada JSON dizisi döndür: [{"tr":"<düzenlenmiş Türkçe>","cv":"<${dil}>"}]\n\n${JSON.stringify(L)}`;
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": AKEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json" }, body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 8000, messages: [{ role: "user", content: p }] }) });
  const o = await r.json(); if (!r.ok) throw new Error("çeviri: " + JSON.stringify(o).slice(0, 200));
  const t = (o.content || []).map((c: any) => c.text || "").join(""), a = JSON.parse(t.slice(t.indexOf("["), t.lastIndexOf("]") + 1));
  if (!Array.isArray(a) || a.length !== L.length) throw new Error("çeviri madde sayısı tutmuyor");
  return a.map((x: any, i: number) => ({ k: h(L[i]), ham: L[i], tr: String(x.tr || L[i]), cv: String(x.cv || "") }));
}
Deno.serve(async (req) => {
  const k = req.headers.get("x-key"), a = k ? await db("sistem_anahtar?ad=eq.yazisma&select=deger") : null; if (!k || a?.[0]?.deger !== k) return J({ error: "yetkisiz" }, 401);
  const b = await req.json().catch(() => ({})), id = +b.id; if (!id) return J({ error: "id" }, 400);
  const yaz = (o: any) => db(`soum_not?soum_teklif_id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ ...o, updated_at: new Date().toISOString() }) });
  try {
    const t = (await db(`soum_teklif?id=eq.${id}&select=id,yd_satir_id,form_yolu,dil`))?.[0]; if (!t?.form_yolu) throw new Error("form kaydı yok");
    const r = await fetch(`${URL_}/storage/v1/object/soum-teklif/${t.form_yolu}`, { headers: A }); if (!r.ok) throw new Error("form okunamadı: " + r.status);
    const F = await r.json(), al = F.alan || {}, NG = F.notGorsel || {}, dil = t.dil === "en" ? "en" : "fr", ham = satir(al.pn_notlar?.v);
    const AY = (Array.isArray(F.S?.ayk?.L) ? F.S.ayk.L : []).filter((x: any) => x.durum !== "cikarildi").map((x: any) => ({ durum: x.durum, kapsam: x.kapsam, pozlar: x.pozlar || [], konu: x.konu || "", tr: x.tr || "", metin: x[dil] || "", ozellik: x.ozellik?.tr || x.ozellik?.[dil] || "", kaynak: x.kaynak || "" }));
    const o: any = { durum: "hazir", hata: null, yd_satir_id: t.yd_satir_id, musteri_ham: ham, arbor: satir(al.pn_etut?.v), aykirilik: AY, musteri_gorsel: await gorsel(id, "m", NG.notlar), arbor_gorsel: await gorsel(id, "a", NG.etut) };
    if (!ham.length) o.musteri = [];
    await yaz(o);
    let cv = 0; if (b.cevir && ham.length) { try { const m = await cevir(ham, dil === "en" ? "İngilizce" : "Fransızca"); await yaz({ musteri: m }); cv = m.length; } catch (e) { await yaz({ hata: String(e).slice(0, 300) }); } }
    return J({ ok: true, musteri: ham.length, arbor: o.arbor.length, aykirilik: AY.length, cv });
  } catch (e) { await yaz({ durum: "hata", hata: String((e as any)?.message || e).slice(0, 300) }).catch(() => {}); return J({ error: String(e) }, 500); }
});
