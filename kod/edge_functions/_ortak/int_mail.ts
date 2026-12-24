// INT-MAIL-GRAPH (24.12.2026, Melih «a»): int@arbor.com.tr mailleri önce Microsoft Graph ile («Arbor Form Mail» uygulaması,
// Application Mail.Send), olmazsa Zapier hattı (ARBOR_MAIL_HOOK → arbor-mail-gonder) ile gider. Amaç: Zapier görev harcamamak.
// Prodes int@ için gönderim iznini verene kadar Graph 403 döner ve Zapier kullanılır; izin gelince kendiliğinden Graph'a geçer.
// Kullanım: const r = await intMail({ to, cc?, bcc?, subject, html?, text?, file?: string[] }); r.ok / r.status / r.yol / r.hata
// Geri alma: edge secret INT_MAIL_YOL=zapier → yalnız Zapier.
const KUTU = "int@arbor.com.tr";
const SINIR = 2.9 * 1024 * 1024; // sendMail satır içi ek sınırı
let TOKEN = "", BIT = 0;

const env = (k: string) => Deno.env.get(k) || "";
const liste = (v: unknown): string[] => (v == null ? [] : Array.isArray(v) ? v : String(v).split(",")).map((s) => String(s).trim()).filter((s) => s.length > 0);
const kisi = (L: string[]) => L.map((address) => ({ emailAddress: { address } }));

async function token(): Promise<string> {
  if (TOKEN && Date.now() < BIT - 60000) return TOKEN;
  const r = await fetch(`https://login.microsoftonline.com/${env("GRAPH_TENANT_ID")}/oauth2/v2.0/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env("GRAPH_CLIENT_ID"), client_secret: env("GRAPH_CLIENT_SECRET"), grant_type: "client_credentials", scope: "https://graph.microsoft.com/.default" }),
  });
  const o = await r.json();
  if (!r.ok) throw new Error("graph token: " + (o.error || r.status));
  TOKEN = o.access_token; BIT = Date.now() + o.expires_in * 1000;
  return TOKEN;
}
function b64(u8: Uint8Array): string {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
}
function dosyaAdi(url: string, r: Response): string {
  const cd = r.headers.get("content-disposition") || "";
  const m = cd.match(/filename\*=(?:UTF-8'')?([^;]+)/i) || cd.match(/filename="?([^";]+)"?/i);
  const ham = m ? m[1].trim() : new URL(url).pathname.split("/").pop() || "ek";
  try { return decodeURIComponent(ham); } catch (_e) { return ham; }
}

export type IntMail = { to: unknown; cc?: unknown; bcc?: unknown; subject: string; html?: string; text?: string; file?: unknown };
export type IntSonuc = { ok: boolean; status: number; yol: "graph" | "zapier" | ""; hata?: string; graph_hata?: string };

async function graphGonder(p: IntMail): Promise<void> {
  const attachments: unknown[] = []; let top = 0;
  for (const u of liste(p.file)) {
    const f = await fetch(u); if (!f.ok) throw new Error(`ek okunamadı ${f.status}`);
    const u8 = new Uint8Array(await f.arrayBuffer()); top += u8.length;
    if (top > SINIR) throw new Error("ekler 2,9 MB'ı geçiyor");
    attachments.push({ "@odata.type": "#microsoft.graph.fileAttachment", name: dosyaAdi(u, f), contentType: f.headers.get("content-type") || "application/octet-stream", contentBytes: b64(u8) });
  }
  const html = (p.html || "").trim().length > 0;
  const message = {
    subject: p.subject, body: { contentType: html ? "HTML" : "Text", content: html ? p.html : p.text || "" },
    toRecipients: kisi(liste(p.to)), ccRecipients: kisi(liste(p.cc)), bccRecipients: kisi(liste(p.bcc)), attachments,
  };
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${KUTU}/sendMail`, {
    method: "POST", headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message, saveToSentItems: true }),
  });
  if (!r.ok) throw new Error(`graph ${r.status} ${(await r.text()).slice(0, 200)}`);
}

export async function intMail(p: IntMail): Promise<IntSonuc> {
  let graph_hata = "";
  if (env("INT_MAIL_YOL") !== "zapier" && env("GRAPH_CLIENT_ID")) {
    try { await graphGonder(p); return { ok: true, status: 202, yol: "graph" }; }
    catch (e) { graph_hata = String(e).slice(0, 300); console.log("INT-MAIL-GRAPH → Zapier:", graph_hata); }
  }
  const HOOK = env("ARBOR_MAIL_HOOK");
  if (!HOOK) return { ok: false, status: 500, yol: "", hata: "ARBOR_MAIL_HOOK tanımsız", graph_hata };
  const r = await fetch(HOOK, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to: liste(p.to), cc: liste(p.cc), ...(liste(p.bcc).length ? { bcc: liste(p.bcc) } : {}), subject: p.subject, text: p.text || "", html: p.html || "", ...(liste(p.file).length ? { file: liste(p.file) } : {}) }),
  });
  const t = await r.text();
  return r.ok ? { ok: true, status: r.status, yol: "zapier", graph_hata } : { ok: false, status: r.status, yol: "zapier", hata: `Zapier ${r.status}: ${t.slice(0, 300)}`, graph_hata };
}
