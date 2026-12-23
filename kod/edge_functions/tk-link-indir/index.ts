// TK-LINK (07.12.2026, Melih): ilk temas mailindeki doküman PAYLAŞIM BAĞLANTISINDAKİ dosyaları
// tk-arsiv/<blok>/<satir>/<birak>/<yol> deposuna indirir, tk_musteri_dosya'ya yazar (kaynak 'temas_link').
// PDF metni yalnız metin belgelerinde (CCTP, MEX/carnet, notice, tableau, DPGF) ve ≤ metin_mb (vars. 4) çıkarılır.
// xlsx/xls/csv: her sayfa CSV olarak metin'e (en çok 1 M karakter).
// TK-LINK-COKLU (15.12.2026, Melih «#294: indirme aracını bu ve bundan sonraki bağlantı türlerine göre düzelt»):
//   * urldefense / safelinks sarmalı açılır;
//   * Nextcloud ailesi (j-doc/LegendreBox dahil): eski /public.php/webdav (token Basic) → olmazsa yeni /public.php/dav/files/<token>/ (NC 29+),
//     Depth infinity reddedilirse klasörler tek tek (Depth 1) gezilir; o da olmazsa /s/<token>/download zip'i açılır;
//   * Dropbox (dl=1), Google Drive (uc?export=download), OneDrive/SharePoint (download=1), WeTransfer (v4 API), Smash (misafir oturumu, 16.12.2026), SwissTransfer (17.12.2026), doğrudan dosya bağlantısı;
//   * zip içeriği açılır (fflate); bilinmeyen/başarısız tür `tk_link_hata`'ya yazılır → «Teklif otomasyonu takip» görevi o tür için
//     buraya yeni bir adaptör ekleyip yeniden dener (kural TK-LINK-ADAPTOR).
// LINK-YAZISMA (16.12.2026, Melih «indirmelerde konuyu atlamanı engelleyecek düzenleme yap»): bağlantı yalnız forma bırakılan ilk temas mailinden değil,
//   projeye bağlı HER yazışmadan (tk_yazisma) ve YD satırı notlarından da gelir: SQL tetikleyicileri `tk_link_is` iş kuyruğuna yazar, cron `tk-link-is-tara`
//   {islem:'is', id} ile buraya yollar. Sonuç işin durumuna yazılır (tamam | devam | hata); hata ve yarıda kalan iş aynı gün WhatsApp olur.
//   SharePoint/OneDrive «herkes» klasör bağlantıları (:f:) misafir çereziyle gezilir.
// Yetki: x-denetle (sistem_anahtar 'dokuman_denetle').
// Girdi: {url} → liste | {id, url, butce_mb?, adet?} → indirilmemişleri indirir | {id, islem:'govde'} → bırakmanın gövdesindeki tüm bağlantılar
//        {islem:'tara'} → son temas bırakmalarının gövdesindeki bağlantılar | {islem:'metin', dosya_id} → metni yeniden çıkarır.
import { createClient } from "npm:@supabase/supabase-js@2";
import { unzipSync } from "npm:fflate@0.8.2";
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
function temiz(s: unknown): string {
  return String(s ?? "").replace(/\u0000/g, "").replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "").replace(/(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "$1");
}
function guvenliAd(s: string) { return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 120); }
async function pdfMetin(buf: Uint8Array): Promise<string> {
  try {
    const { extractText, getDocumentProxy } = await import("npm:unpdf@0.12.1");
    const pdf = await getDocumentProxy(buf);
    const { text } = await extractText(pdf, { mergePages: false });
    return (Array.isArray(text) ? text.map((t: string, i: number) => "--- sayfa " + (i + 1) + " ---\n" + t).join("\n") : String(text || ""));
  } catch (_) { return ""; }
}
async function tabloMetin(buf: Uint8Array): Promise<string> {
  try {
    const mod: any = await import("npm:xlsx@0.18.5");
    const X = mod?.default ?? mod;
    const wb = X.read(buf, { type: "array" });
    return wb.SheetNames.map((n: string) => "===== " + n + " =====\n" + X.utils.sheet_to_csv(wb.Sheets[n], { FS: " | ", blankrows: false }).split("\n").map((l: string) => l.replace(/( \| )+$/, "")).join("\n")).join("\n");
  } catch (_) { return ""; }
}
function sinif(ad: string) {
  const a = ad.toLowerCase();
  const son = a.split("/").pop() || a;
  if (/\.(jpe?g|png|heic|webp)$/.test(son)) return "foto";
  if (/dpgf|bpu|devis|metr|quantit|leistungsverzeichnis|\blv\b|tableau|carnet des menuiseries|\bmex ?\d/.test(son)) return "dpgf";
  if (/cctp|cahier|spec|ausschreibung/.test(son)) return "cctp";
  if (/fabrication|werkplan|production/.test(son)) return "uretim_cizimi";
  if (/plan|facade|façade|coupe|elevation|élévation|ansicht|grundriss|det\d|detail|détail|pers|vue|\.dwg$|\.dxf$/.test(son)) return "plan";
  if (/\.(xlsx?|csv)$/.test(son)) return "dpgf";
  return "diger";
}
async function metinCikar(ad: string, veri: Uint8Array, metinMb: number) {
  const tip = (ad.split(".").pop() || "").toLowerCase();
  const sn = sinif(ad);
  if (tip === "pdf" && (sn === "cctp" || sn === "dpgf" || sn === "diger") && veri.length <= metinMb * 1048576) return temiz(await pdfMetin(veri)).slice(0, 200000);
  if ((tip === "xlsx" || tip === "xls" || tip === "csv") && veri.length <= 15 * 1048576) return temiz(await tabloMetin(veri)).slice(0, 1000000);
  return "";
}
const SISTEM = /(^|\/)(thumbs\.db|\.ds_store|desktop\.ini|__macosx\/.*)$/i;

// ---------- bağlantı ayıklama ----------
function sarmalAc(u: string): string {
  let x = u.trim();
  const ud = x.match(/urldefense\.com\/v3\/__(.+?)__;/i);
  if (ud) x = ud[1].replace(/^(https?):\/(?!\/)/i, "$1://");
  const sl = x.match(/safelinks\.protection\.outlook\.com\/\?url=([^&]+)/i);
  if (sl) x = decodeURIComponent(sl[1]);
  return x.replace(/[.,;:]+$/, "");
}
const PAYLASIM = [
  /\/(?:index\.php\/)?s\/[A-Za-z0-9]{8,40}/,               // Nextcloud / ownCloud / j-doc
  /dropbox\.com\/(?:s|scl|sh|t|transfer)\//i, /drive\.google\.com\/(?:file\/d|drive\/folders|open)/i, /docs\.google\.com\//i,
  /1drv\.ms\//i, /onedrive\.live\.com\//i, /sharepoint\.com\/:[a-z]:\//i,
  /wetransfer\.com\/downloads\//i, /we\.tl\//i, /box\.com\/s\//i, /swisstransfer\.com\/dl?\//i, /fromsmash\.com\//i, /\/VMPSatellite\/public\/company\/project\//i, /filemail\.com\/d\//i,
  /\.(pdf|zip|xlsx?|dwg|dxf|rar|7z)(\?|$)/i,
];
const HARIC = /signature\.|arborfenetres|arbor\.com\.tr|holzfenster|arborwindows|linkedin|facebook|instagram|twitter|youtube|google\.com\/maps|mailto:/i;
function paylasimlar(metin: string): string[] {
  const ham = (metin || "").match(/https?:\/\/[^\s<>"')\]]+/g) || [];
  const out = new Set<string>();
  for (const h of ham) {
    const u = sarmalAc(h);
    if (HARIC.test(u)) continue;
    if (PAYLASIM.some((r) => r.test(u))) {
      const nc = /sharepoint\.com/i.test(u) ? null : u.match(/^(https?:\/\/[^\s]+?\/(?:index\.php\/)?s\/[A-Za-z0-9]{8,40})/);
      out.add(nc ? nc[1] : u);
    }
  }
  return [...out];
}

// ---------- adaptörler ----------
type Dosya = { yol: string; boyut: number; al: () => Promise<Uint8Array>; akis?: () => Promise<Response> };
type Liste = { tur: string; dosyalar: Dosya[] };
async function getBuf(url: string, h: Record<string, string> = {}) {
  const r = await fetch(url, { headers: { "User-Agent": UA, ...h }, redirect: "follow" });
  if (!r.ok) throw new Error("GET " + r.status);
  return { r, buf: new Uint8Array(await r.arrayBuffer()) };
}
// BUYUK-AKIS (23.12.2026): 48 MB üstü dosya belleğe alınmadan akışla iner (Lycée Cachan 216 MB SwissTransfer zip'i inmemişti).
async function getAkis(url: string, h: Record<string, string> = {}) {
  const r = await fetch(url, { headers: { "User-Agent": UA, ...h }, redirect: "follow" });
  if (!r.ok || !r.body) throw new Error("GET " + r.status);
  if ((r.headers.get("content-type") || "").includes("text/html")) { await r.body.cancel(); throw new Error("dosya yerine sayfa döndü"); }
  return r;
}
function adBul(r: Response, url: string) {
  const cd = r.headers.get("content-disposition") || "";
  const m = cd.match(/filename\*=UTF-8''([^;]+)/i) || cd.match(/filename="?([^";]+)"?/i);
  if (m) return decodeURIComponent(m[1]);
  return decodeURIComponent((new URL(r.url || url).pathname.split("/").pop() || "dosya").replace(/\+/g, " "));
}
function zipAc(buf: Uint8Array, onek = ""): Dosya[] {
  const z = unzipSync(buf);
  return Object.entries(z).filter(([n, d]) => !n.endsWith("/") && d.length && !SISTEM.test(n))
    .map(([n, d]) => ({ yol: onek + n, boyut: d.length, al: async () => d as Uint8Array }));
}
async function tekDosya(url: string, tur: string, h: Record<string, string> = {}): Promise<Liste> {
  const { r, buf } = await getBuf(url, h);
  const ct = (r.headers.get("content-type") || "").toLowerCase();
  if (ct.includes("text/html")) throw new Error(tur + ": dosya yerine sayfa döndü");
  const ad = adBul(r, url);
  if (/\.zip$/i.test(ad) || ct.includes("zip")) return { tur, dosyalar: zipAc(buf) };
  return { tur, dosyalar: [{ yol: ad, boyut: buf.length, al: async () => buf }] };
}
function davParse(t: string, kokYol: string) {
  const out: { yol: string; boyut: number; klasor: boolean }[] = [];
  for (const blk of t.split(/<d:response>/i).slice(1)) {
    const h = blk.match(/<d:href>([^<]+)<\/d:href>/i);
    if (!h) continue;
    const href = decodeURIComponent(h[1]);
    const i = href.indexOf(kokYol);
    const yol = i >= 0 ? href.slice(i + kokYol.length) : href;
    const klasor = /<d:collection\s*\/>/i.test(blk) || yol.endsWith("/");
    const l = blk.match(/<d:getcontentlength>(\d+)<\/d:getcontentlength>/i);
    out.push({ yol, boyut: l ? Number(l[1]) : 0, klasor });
  }
  return out;
}
async function nextcloud(url: string): Promise<Liste> {
  const m = url.match(/^(https?:\/\/[^/]+)(.*?)\/(?:index\.php\/)?s\/([A-Za-z0-9]+)/);
  if (!m) throw new Error("desteklenmeyen bağlantı");
  const kok = m[1] + m[2], token = m[3];
  const denemeler = [
    { tur: "nextcloud-webdav", base: `${kok}/public.php/webdav/`, kokYol: "/public.php/webdav/", h: { Authorization: "Basic " + btoa(token + ":"), "X-Requested-With": "XMLHttpRequest" } },
    { tur: "nextcloud-dav", base: `${kok}/public.php/dav/files/${token}/`, kokYol: `/public.php/dav/files/${token}/`, h: { "X-Requested-With": "XMLHttpRequest" } as Record<string, string> },
  ];
  const hatalar: string[] = [];
  for (const d of denemeler) {
    try {
      const prop = async (yol: string, depth: string) => {
        const r = await fetch(d.base + yol.split("/").map(encodeURIComponent).join("/"), { method: "PROPFIND", headers: { "User-Agent": UA, Depth: depth, ...d.h } });
        if (!r.ok) throw new Error("PROPFIND " + r.status);
        return davParse(await r.text(), d.kokYol);
      };
      let girdi: { yol: string; boyut: number; klasor: boolean }[] = [];
      try { girdi = await prop("", "infinity"); }
      catch (_) { // Depth infinity kapalı: klasörleri tek tek gez
        const kuyruk = [""]; const seen = new Set<string>();
        while (kuyruk.length && seen.size < 200) {
          const y = kuyruk.shift()!; if (seen.has(y)) continue; seen.add(y);
          for (const e of await prop(y, "1")) { if (e.yol === y) continue; girdi.push(e); if (e.klasor) kuyruk.push(e.yol); }
        }
      }
      const dosyalar = girdi.filter((e) => !e.klasor && e.yol && !SISTEM.test(e.yol)).map((e) => ({
        yol: e.yol, boyut: e.boyut,
        al: async () => (await getBuf(d.base + e.yol.split("/").map(encodeURIComponent).join("/"), d.h)).buf,
        akis: () => getAkis(d.base + e.yol.split("/").map(encodeURIComponent).join("/"), d.h),
      }));
      return { tur: d.tur, dosyalar };
    } catch (e) { hatalar.push(d.tur + ": " + (e as Error).message); }
  }
  try { return await tekDosya(`${kok}/s/${token}/download`, "nextcloud-zip"); } catch (e) { hatalar.push("zip: " + (e as Error).message); }
  throw new Error(hatalar.join(" · "));
}
async function wetransfer(url: string): Promise<Liste> {
  let u = url;
  if (/we\.tl\//i.test(u)) { const r = await fetch(u, { redirect: "follow", headers: { "User-Agent": UA } }); u = r.url; }
  const m = u.match(/downloads\/([a-z0-9]+)\/(?:[a-z0-9]+\/)?([a-z0-9]+)/i);
  if (!m) throw new Error("wetransfer: kimlik yok");
  const r = await fetch(`https://wetransfer.com/api/v4/transfers/${m[1]}/download`, { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": UA, "X-Requested-With": "XMLHttpRequest" }, body: JSON.stringify({ security_hash: m[2], intent: "entire_transfer" }) });
  const j: any = await r.json().catch(() => ({}));
  if (!j.direct_link) throw new Error("wetransfer: " + (j.message || r.status));
  return tekDosya(j.direct_link, "wetransfer");
}
// SMASH (16.12.2026, Melih onayı «7a»): müşterinin gönderdiği fromsmash.com bağlantısı — indirme sayfasının yaptığı gibi misafir oturumu açılır,
// dosya listesi alınır, dosyalar tek tek indirilir. Parolalı ya da süresi dolmuş bağlantı hata verir (parola denenmez).
async function smash(url: string): Promise<Liste> {
  const x = new URL(url); const hedef = x.host + x.pathname.replace(/\/+$/, "");
  const js = async (u: string, init: RequestInit = {}) => {
    const r = await fetch(u, { ...init, headers: { "User-Agent": UA, ...((init.headers as Record<string, string>) || {}) } });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error("smash " + new URL(u).pathname.split("/")[1] + " " + r.status + (r.status === 404 || r.status === 410 ? " (bağlantının süresi dolmuş ya da silinmiş)" : "") + (j?.error ? " " + String(j.error).slice(0, 80) : ""));
    return j;
  };
  const a = await js("https://iam.eu-west-3.fromsmash.co/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  const tk = a?.account?.token?.token;
  if (!tk) throw new Error("smash: misafir oturumu açılamadı");
  const h = { Authorization: "Bearer " + tk };
  const l = await js("https://link.fromsmash.co/target/" + encodeURIComponent(hedef) + "?version=10-2019", { headers: h });
  const id = l?.target?.target, bolge = l?.target?.region;
  if (!id || !/^[a-z0-9-]+$/.test(bolge || "")) throw new Error("smash: bağlantı hedefi bulunamadı");
  const kok = `https://transfer.${bolge}.fromsmash.co/transfer/${encodeURIComponent(id)}`;
  const t = (await js(kok + "/preview?version=01-2024", { headers: h }))?.transfer || {};
  const dosyalar: Dosya[] = []; let start = "";
  for (let k = 0; k < 60; k++) {
    const p = await js(kok + "/files/preview?version=01-2024&limit=100" + (start ? "&start=" + encodeURIComponent(start) : ""), { headers: h });
    for (const f of p.files || []) if (f.download && !SISTEM.test(f.name)) dosyalar.push({ yol: f.name, boyut: Number(f.size) || 0, al: async () => (await getBuf(f.download)).buf, akis: () => getAkis(f.download) });
    if (!p.next || p.next === start) break;
    start = String(p.next);
  }
  if (!dosyalar.length) {
    const son = t.availabilityEndDate ? String(t.availabilityEndDate) : "";
    throw new Error(son && Date.parse(son) < Date.now() ? "smash: bağlantının süresi " + son + " tarihinde dolmuş" : "smash: dosya listesi boş (durum " + (t.status || "?") + (son ? ", geçerlilik " + son : "") + ")");
  }
  if (t.filesNumber && dosyalar.length < t.filesNumber) throw new Error(`smash: ${t.filesNumber} dosyanın ${dosyalar.length} tanesi listelendi`);
  return { tur: "smash", dosyalar };
}
// SWISSTRANSFER (17.12.2026, Melih onayı «a»): swisstransfer.com/dl/<kimlik> bağlantısı — dosya listesi sayfadaki JSON'dan, dosya adresi sitenin kendi API'sinden girişsiz alınır.
// Eski /d/ biçimi Ağustos 2026'da kalktı (dosyalar en çok 30 gün durur). Parola ya da e-posta doğrulaması isteyen bağlantı hata verir, doğrulama denenmez.
// Arbor içi mailde bizim teklif/rapor dosyalarımız da bu yolla dolaşır; müşteri dosyası sayılmaz.
const ARBOR_KENDI = /^(soum|offer|angebot|calcul|kurallar|excel|(detayl[ıi] )?rapor|ke[şs]if rapor|arbor)([\s_.-]|$)/i;
async function swisstransfer(url: string): Promise<Liste> {
  const m = new URL(url).pathname.match(/\/(dl?)\/([0-9a-f-]{36})/i);
  if (!m) throw new Error("swisstransfer: kimlik yok");
  const js = async (y: string) => {
    const r = await fetch("https://www.swisstransfer.com/api/1/links/" + y, { headers: { "User-Agent": UA, Accept: "application/json" } });
    const j: any = await r.json().catch(() => ({})); const kod = String(j?.error?.code || "");
    if (r.status === 404 || r.status === 410) throw new Error("swisstransfer: bağlantının süresi dolmuş ya da silinmiş" + (m[1] === "d" ? " (eski biçim)" : ""));
    if (r.status === 401 || r.status === 403 || /password|session|validation/i.test(kod)) throw new Error("swisstransfer: oturum istiyor (parola ya da e-posta doğrulaması)");
    if (!r.ok || j?.result !== "success") throw new Error("swisstransfer " + r.status + " " + kod);
    return j.data;
  };
  const r = await fetch("https://www.swisstransfer.com/dl/" + m[2], { headers: { "User-Agent": UA, "Accept-Language": "en" } });
  const h = await r.text();
  if (r.status === 404 || r.status === 410) throw new Error("swisstransfer: bağlantının süresi dolmuş ya da silinmiş" + (m[1] === "d" ? " (eski biçim)" : ""));
  let s: any = null; try { s = JSON.parse(h.match(/<script[^>]*data-page[^>]*>([\s\S]*?)<\/script>/i)?.[1] || "null"); } catch (_) { /* */ }
  if (!s) throw new Error("swisstransfer: sayfa okunamadı (" + r.status + ")");
  const t = s.props?.transfer || {};
  if (!t.files && /password|protect|email|session/i.test(s.component || "")) throw new Error("swisstransfer: oturum istiyor (parola ya da e-posta doğrulaması)");
  if (t.requires_download_session) throw new Error("swisstransfer: oturum istiyor (e-posta doğrulamalı indirme)");
  const adres = async (f: any) => { // imzalı adres 1 saat geçerli; indirme anında alınır
    const a = (await js(m[2] + "/files/" + f.id))?.url;
    if (!/^https:\/\/[^/]+\.infomaniak\.cloud\//i.test(a || "")) throw new Error("swisstransfer: dosya adresi alınamadı");
    return a as string;
  };
  const dosyalar: Dosya[] = (t.files || []).filter((f: any) => f?.id && f.path && !SISTEM.test(f.path)).map((f: any) => ({
    yol: String(f.path).replace(/^\/+/, ""), boyut: Number(f.size) || 0,
    akis: async () => getAkis(await adres(f)),
    al: async () => {
      const { buf } = await getBuf(await adres(f));
      if (f.size && buf.length !== Number(f.size)) throw new Error(`swisstransfer: eksik indi (${buf.length}/${f.size})`);
      return buf;
    },
  }));
  if (!dosyalar.length) throw new Error("swisstransfer: dosya listesi boş (" + (s.component || "?") + ")");
  return { tur: "swisstransfer", dosyalar: dosyalar.filter((d) => !ARBOR_KENDI.test((d.yol.split("/").pop() || "").normalize("NFC"))) };
}
// SharePoint / OneDrive for Business «bağlantıya sahip herkes» paylaşımı: yönlendirmelerdeki misafir çerezi alınır, klasör REST ile gezilir. Oturum isteyen paylaşım hata verir.
async function sharepoint(url: string): Promise<Liste> {
  const cerez = new Map<string, string>(); let u = url, govde = "", durum = 0;
  for (let k = 0; k < 8; k++) {
    const r = await fetch(u, { redirect: "manual", headers: { "User-Agent": UA, Cookie: [...cerez].map(([a, b]) => a + "=" + b).join("; ") } });
    for (const c of (r.headers as any).getSetCookie?.() || []) { const m = String(c).match(/^([^=]+)=([^;]*)/); if (m) cerez.set(m[1], m[2]); }
    durum = r.status; const l = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && l) { await r.body?.cancel(); u = new URL(l, u).toString(); if (/login\.microsoftonline\.com|\/_forms\/|AccessDenied/i.test(u)) break; continue; }
    govde = await r.text(); break;
  }
  if (/link has expired|set to expire|lien a expiré|lien a expir&|abgelaufen|ha caducado|è scaduto|süresi dol/i.test(govde)) throw new Error("sharepoint: bağlantının süresi dolmuş");
  if (/login\.microsoftonline\.com|\/_forms\//i.test(u)) throw new Error("sharepoint: oturum istiyor (kişiye özel paylaşım)");
  const x = new URL(u); const id = x.searchParams.get("id");
  if ((!id || !id.startsWith("/")) && /verif|passcode|one-time|security code|doğrula|identit|txtTOAAEmail|guestemail/i.test(govde)) throw new Error("sharepoint: oturum istiyor (davet edilen kişinin e-posta koduyla açılıyor)");
  if (!id || !id.startsWith("/")) throw new Error("sharepoint: klasör açılamadı (" + durum + " " + x.pathname.slice(-60) + ")");
  const web = x.origin + x.pathname.replace(/\/_layouts\/.*$/i, "").replace(/\/(Documents|Shared Documents)\/.*$/i, "");
  const h = { "User-Agent": UA, Accept: "application/json;odata=nometadata", Cookie: [...cerez].map(([a, b]) => a + "=" + b).join("; ") };
  const q = (y: string) => encodeURIComponent(y.replace(/'/g, "''"));
  const dosyalar: Dosya[] = []; const kuyruk = [id]; let n = 0;
  while (kuyruk.length && n++ < 200) {
    const y = kuyruk.shift()!;
    const r = await fetch(`${web}/_api/web/GetFolderByServerRelativePath(decodedurl='${q(y)}')?$expand=Folders,Files&$select=Folders/ServerRelativeUrl,Folders/Name,Files/ServerRelativeUrl,Files/Name,Files/Length`, { headers: h });
    if (!r.ok) { if (y === id) throw new Error("sharepoint: klasör listesi " + r.status); else throw new Error("sharepoint: alt klasör okunamadı " + r.status + " " + y.slice(-60)); }
    const j: any = await r.json();
    for (const f of j.Folders || []) if (f.Name !== "Forms") kuyruk.push(f.ServerRelativeUrl);
    for (const f of j.Files || []) if (!SISTEM.test(f.Name)) dosyalar.push({ yol: String(f.ServerRelativeUrl).slice(id.length + 1), boyut: Number(f.Length) || 0, al: async () => (await getBuf(`${web}/_api/web/GetFileByServerRelativePath(decodedurl='${q(f.ServerRelativeUrl)}')/$value`, h)).buf });
  }
  if (kuyruk.length) throw new Error("sharepoint: 200'den çok alt klasör, Chrome ile indirilmeli");
  if (!dosyalar.length) throw new Error("sharepoint: klasör boş");
  return { tur: "sharepoint", dosyalar };
}
// COSINEX (16.12.2026): Alman kamu ihale portalları (vergabe-westfalen.de vb., «VMPSatellite») herkese açık ihale dokümanlarını girişsiz listeler.
async function cosinex(url: string): Promise<Liste> {
  const kok = url.match(/^(https?:\/\/[^/]+\/VMPSatellite\/public\/company\/project\/[A-Z0-9]+\/)/i)?.[1];
  if (!kok) throw new Error("ihale portalı: adres tanınmadı");
  const r = await fetch(kok + "de/documents", { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error("ihale portalı: GET " + r.status + (r.status === 404 ? " (ihale kaldırılmış)" : ""));
  const h = await r.text(); const cerez = ((r.headers as any).getSetCookie?.() || []).map((c: string) => c.split(";")[0]).join("; ");
  const dosyalar: Dosya[] = []; const gor = new Set<string>();
  for (const m of h.matchAll(/href="\.\/(documents\/(?!archive|preview)([A-Za-z]+)\/([^";?]+))/g)) {
    if (gor.has(m[1])) continue; gor.add(m[1]);
    let ad = m[3].replace(/\+/g, " "); for (let i = 0; i < 2; i++) try { ad = decodeURIComponent(ad); } catch (_) { /* */ }
    dosyalar.push({ yol: m[2] + "/" + ad, boyut: 0, al: async () => (await getBuf(kok + "de/" + m[1], { Cookie: cerez })).buf });
  }
  if (!dosyalar.length) throw new Error("ihale portalı: sayfada doküman yok (ihale kapanmış ya da giriş istiyor)");
  const sira = (y: string) => /^serviceDescription/.test(y) ? 0 : /\bLV|Leistungsverz/i.test(y) ? 0 : 1;
  return { tur: "cosinex", dosyalar: dosyalar.sort((a, b) => sira(a.yol) - sira(b.yol)) };
}
// DBX-TRANSFER (22.12.2026, Melih onayı «3a»): Dropbox Transfer (/t/, /transfer/) dosyayı yalnız sayfadaki düğmeyle verir, sayfada indirme adresi yoktur.
// Tanınır, hata olarak yazılır → aynı gün WhatsApp'ta nedeni ve bağlantısıyla çıkar; dosya bilgisayardaki Chrome ile indirilir (giriş gerekmez).
async function dropboxTransfer(url: string): Promise<Liste> {
  const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" }); await r.body?.cancel();
  if (r.status === 404 || r.status === 410) throw new Error("bağlantının süresi dolmuş ya da silinmiş: " + url);
  throw new Error("Dropbox Transfer otomatik inmiyor, Chrome ile indirilecek: " + url);
}
async function listele(url0: string): Promise<Liste> {
  const url = sarmalAc(url0);
  if (/\/VMPSatellite\/public\//i.test(url)) return cosinex(url);
  if (/\/(?:index\.php\/)?s\/[A-Za-z0-9]{8,40}/.test(url) && !/dropbox|box\.com|sharepoint\.com/i.test(url)) return nextcloud(url);
  if (/dropbox\.com\/(t|transfer)\//i.test(url)) return dropboxTransfer(url);
  if (/dropbox\.com/i.test(url)) { const x = new URL(url); x.searchParams.set("dl", "1"); return tekDosya(x.toString(), "dropbox"); }
  const gd = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/);
  if (gd) return tekDosya(`https://drive.google.com/uc?export=download&confirm=t&id=${gd[1]}`, "gdrive");
  if (/sharepoint\.com\/:f:\//i.test(url)) return sharepoint(url);
  if (/1drv\.ms|onedrive\.live\.com|sharepoint\.com/i.test(url)) { const x = new URL(url); x.searchParams.set("download", "1"); return tekDosya(x.toString(), "onedrive"); }
  if (/wetransfer\.com|we\.tl/i.test(url)) return wetransfer(url);
  if (/(^|\.)fromsmash\.com$/i.test(new URL(url).host)) return smash(url);
  if (/(^|\.)swisstransfer\.com$/i.test(new URL(url).host)) return swisstransfer(url);
  return tekDosya(url, "dogrudan");
}

async function hataYaz(srv: any, url: string, birak: number | null, hata: string) {
  try {
    const host = new URL(sarmalAc(url)).host;
    const { data: v } = await srv.from("tk_link_hata").select("id,adet,cozuldu_at").eq("url", url).maybeSingle();
    if (v?.cozuldu_at && /dropbox\.com\/(t|transfer)\//i.test(url)) return; // DBX-ELLE-KAPALI: Chrome ile indirilip kapatılmış, tarama yeniden açmasın
    if (v) await srv.from("tk_link_hata").update({ adet: (v.adet || 1) + 1, son_at: new Date().toISOString(), hata, cozuldu_at: null }).eq("id", v.id);
    else await srv.from("tk_link_hata").insert({ url, host, birak_id: birak, hata });
  } catch (_) { /* */ }
}
async function cozuldu(srv: any, url: string) { try { await srv.from("tk_link_hata").update({ cozuldu_at: new Date().toISOString() }).eq("url", url).is("cozuldu_at", null); } catch (_) { /* */ } }

// Büyük klasör zip'i (Dropbox) belleğe alınmadan 45 MB parçalarla depoya yazılır; zip'i `tk-od` (TK-OD-ZIP) açar.
const PARCA = 45 * 1024 * 1024;
const AKIS_MAX = 500 * 1048576; // üstü işlev süresine sığmaz, Chrome ile indirilir
// Yanıtı 45 MB parçalarla tk-arsiv'e yazar (<yol>.p0, .p1 …; tek parçaysa <yol>); tk-od parçalı dosyayı okur.
async function akisYaz(r: Response, yol: string): Promise<{ toplam: number; parca: number }> {
  let tampon = new Uint8Array(PARCA), dolu = 0, no = 0, toplam = 0;
  const yaz = async (hedef: string) => { // supabase-js yüklemesi 45 MB'ı birkaç kez kopyalayıp bellek sınırını aşıyordu: ham istek
    const k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!; const u = await fetch(`${Deno.env.get("SUPABASE_URL")}/storage/v1/object/tk-arsiv/${hedef}`, { method: "POST", headers: { Authorization: "Bearer " + k, apikey: k, "x-upsert": "true", "Content-Type": "application/octet-stream" }, body: tampon.subarray(0, dolu) });
    if (!u.ok) throw new Error("depo: " + u.status + " " + (await u.text()).slice(0, 120)); else await u.body?.cancel(); dolu = 0; };
  const rd = r.body!.getReader();
  while (true) {
    const { value, done } = await rd.read(); if (done) break;
    let v = value; toplam += v.length;
    while (dolu + v.length >= PARCA) { const k = PARCA - dolu; tampon.set(v.subarray(0, k), dolu); dolu = PARCA; await yaz(`${yol}.p${no++}`); v = v.subarray(k); }
    if (v.length) { tampon.set(v, dolu); dolu += v.length; }
  }
  const parca = no > 0 ? (dolu > 0 ? no + 1 : no) : 0;
  if (dolu > 0) await yaz(parca ? `${yol}.p${no}` : yol);
  return { toplam, parca };
}
async function akisZip(srv: any, s: any, is_id: number, url: string, deneme = false) {
  const x = new URL(sarmalAc(url)); x.searchParams.set("dl", "1");
  const r = await fetch(x.toString(), { headers: { "User-Agent": UA }, redirect: "follow" });
  if (!r.ok || !r.body) throw new Error("dropbox: GET " + r.status + (r.status === 404 || r.status === 410 ? " (bağlantı silinmiş ya da süresi dolmuş)" : ""));
  if ((r.headers.get("content-type") || "").includes("text/html")) { await r.body.cancel(); throw new Error("dropbox: dosya yerine sayfa döndü"); }
  const ad = adBul(r, url) || "dropbox.zip"; const yol = `${s.blok}/${s.satir_id}/is${is_id}/${guvenliAd(ad)}`;
  const { toplam, parca } = await akisYaz(r, yol);
  if (!toplam) throw new Error("dropbox: boş yanıt");
  if (deneme) { const sil = parca ? Array.from({ length: parca }, (_, i) => `${yol}.p${i}`) : [yol]; await srv.storage.from("tk-arsiv").remove(sil); return { ad, boyut: toplam, parca, deneme: true }; }
  const { error } = await srv.from("tk_musteri_dosya").upsert({ satir_id: s.satir_id, birak_id: null, kaynak: "temas_link", dosya_adi: ad, dosya_yolu: yol, boyut: toplam, parca, tip: (ad.split(".").pop() || "").toLowerCase(), sinif: "diger", yukleyen: "claude" }, { onConflict: "dosya_yolu" });
  return { id: 0, satir_id: s.satir_id, tur: "dropbox-akis", toplam: 1, indirilen: 1, kalan: 0, sonuc: [{ ad, boyut: toplam, hata: error?.message }] };
}
async function indir(srv: any, id: number, url: string, butceMb: number, adet: number, metinMb: number, is?: { satir_id: number; is_id: number }) {
  let s: any;
  if (is) { const { data: a } = await srv.from("satis_yd_akis").select("id,blok").eq("id", is.satir_id).maybeSingle(); s = a ? { id: null, blok: a.blok, satir_id: a.id } : null; }
  else ({ data: s } = await srv.from("yd_mail_birak").select("id,blok,satir_id").eq("id", id).maybeSingle());
  if (!s) return { id, hata: "kayıt yok" };
  if (is && /dropbox\.com\/(scl\/fo|sh)\//i.test(sarmalAc(url))) { try { return await akisZip(srv, s, is.is_id, url); } catch (e) { return { id, url, hata: String((e as Error).message) }; } }
  let l: Liste;
  try { l = await listele(url); } catch (e) { const h = String((e as Error).message); if (!is) await hataYaz(srv, url, id, h); return { id, url, hata: h }; }
  await cozuldu(srv, url);
  const son = (y: string) => y.split("/").pop() || y;
  const { data: v } = is ? await srv.from("tk_musteri_dosya").select("dosya_adi,boyut").eq("satir_id", s.satir_id).limit(5000) : await srv.from("tk_musteri_dosya").select("dosya_adi,boyut").eq("birak_id", id);
  const olan = new Set((v || []).map((x: any) => x.dosya_adi));
  const olanB = new Set(is ? (v || []).map((x: any) => son(x.dosya_adi) + "|" + x.boyut) : []); // aynı dosya başka yoldan zaten alınmışsa tekrar indirilmez
  const aday = l.dosyalar.filter((d) => !olan.has(d.yol) && !olanB.has(son(d.yol) + "|" + d.boyut));
  const sonuc: any[] = [];
  let harc = 0; const t0 = Date.now();
  for (const d of aday) {
    if (sonuc.length >= adet) break;
    if (harc > 0 && (harc + d.boyut > butceMb * 1048576 || Date.now() - t0 > 60000)) break;
    if (d.boyut > 48 * 1048576 && d.boyut <= AKIS_MAX && d.akis) { // BUYUK-AKIS
      try {
        const yol = `${s.blok}/${s.satir_id ?? "satirsiz"}/${is ? "is" + is.is_id : s.id}/${d.yol.split("/").map(guvenliAd).join("/")}`;
        const { toplam, parca } = await akisYaz(await d.akis(), yol);
        if (toplam !== d.boyut) throw new Error(`eksik indi (${toplam}/${d.boyut})`);
        const { error: ie } = await srv.from("tk_musteri_dosya").upsert({ satir_id: s.satir_id, birak_id: s.id, kaynak: "temas_link", dosya_adi: d.yol, dosya_yolu: yol, boyut: toplam, parca, tip: (d.yol.split(".").pop() || "").toLowerCase(), sinif: sinif(d.yol), klasor: d.yol.includes("/") ? d.yol.slice(0, d.yol.lastIndexOf("/")) : null, yukleyen: "claude" }, { onConflict: is ? "dosya_yolu" : "birak_id,dosya_adi" });
        sonuc.push({ ad: d.yol, boyut: toplam, parca, hata: ie?.message }); harc += toplam;
      } catch (e) { sonuc.push({ ad: d.yol, boyut: d.boyut, hata: "akış: " + String((e as Error).message) }); }
      continue;
    }
    if (d.boyut > 48 * 1048576) { sonuc.push({ ad: d.yol, boyut: d.boyut, hata: Math.round(d.boyut / 1048576) + " MB — 48 MB sınırını aşıyor, Chrome ile indirilmeli" }); continue; }
    try {
      const veri = await d.al();
      const tip = (d.yol.split(".").pop() || "").toLowerCase();
      const sn = sinif(d.yol);
      const metin = await metinCikar(d.yol, veri, metinMb);
      const yol = `${s.blok}/${s.satir_id ?? "satirsiz"}/${is ? "is" + is.is_id : s.id}/${d.yol.split("/").map(guvenliAd).join("/")}`;
      const ct = tip === "pdf" ? "application/pdf" : tip === "xlsx" ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : undefined;
      const up = await srv.storage.from("tk-arsiv").upload(yol, veri, { upsert: true, contentType: ct });
      if (up.error) { sonuc.push({ ad: d.yol, hata: up.error.message }); continue; }
      const klasor = d.yol.includes("/") ? d.yol.slice(0, d.yol.lastIndexOf("/")) : null;
      const { error: ie } = await srv.from("tk_musteri_dosya").upsert({ satir_id: s.satir_id, birak_id: s.id, kaynak: "temas_link", dosya_adi: d.yol, dosya_yolu: yol, boyut: veri.length, tip, sinif: sn, metin: metin || null, klasor, yukleyen: "claude" }, { onConflict: is ? "dosya_yolu" : "birak_id,dosya_adi" });
      sonuc.push({ ad: d.yol, boyut: veri.length, sinif: sn, metin: metin.length, hata: ie?.message });
      harc += veri.length || d.boyut;
    } catch (e) { sonuc.push({ ad: d.yol, hata: String((e as Error).message) }); }
  }
  // YD-ACIL-WA (16.12.2026): tek tek inmeyen dosya da tk_link_hata'ya yazılır → aynı gün WhatsApp
  const inmeyen = sonuc.filter((x) => x.hata);
  if (inmeyen.length && !is) await hataYaz(srv, url, id, inmeyen.length + " dosya indirilemedi: " + inmeyen.slice(0, 3).map((x) => x.ad + " (" + x.hata + ")").join("; "));
  return { id, satir_id: s.satir_id, tur: l.tur, toplam: l.dosyalar.length, indirilen: sonuc.length, kalan: aday.length - sonuc.length, sonuc };
}
Deno.serve(async (req) => {
  const srv = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const sir = req.headers.get("x-denetle") || "";
  const { data: k } = await srv.from("sistem_anahtar").select("deger").eq("ad", "dokuman_denetle").maybeSingle();
  if (!sir || !k || k.deger !== sir) return json({ hata: "yetki yok" }, 403);
  let b: any = {}; try { b = await req.json(); } catch (_) { /* */ }
  try {
    if (b.islem === "metin") {
      const { data: d } = await srv.from("tk_musteri_dosya").select("id,dosya_adi,dosya_yolu").eq("id", Number(b.dosya_id)).maybeSingle();
      if (!d) return json({ hata: "dosya yok" }, 404);
      const { data: f, error } = await srv.storage.from("tk-arsiv").download(d.dosya_yolu);
      if (error || !f) return json({ hata: "indirilemedi" }, 500);
      const metin = await metinCikar(d.dosya_adi, new Uint8Array(await f.arrayBuffer()), Number(b.metin_mb) || 8);
      const { error: ue } = await srv.from("tk_musteri_dosya").update({ metin: metin || null }).eq("id", d.id);
      return json({ id: d.id, metin: metin.length, hata: ue?.message });
    }
    if (b.islem === "govde" && b.id) {
      const { data: r } = await srv.from("yd_mail_birak").select("id,govde_metin").eq("id", Number(b.id)).maybeSingle();
      const out: any[] = [];
      for (const u of paylasimlar(r?.govde_metin || "")) out.push(await indir(srv, Number(b.id), u, Number(b.butce_mb) || 45, Number(b.adet) || 25, Number(b.metin_mb) || 4));
      return json({ id: b.id, baglanti: out.length, sonuc: out });
    }
    if (b.islem === "tara") {
      const { data: rs } = await srv.from("yd_mail_birak").select("id,govde_metin").eq("tur", "temas").in("durum", ["hazir", "islendi"]).not("satir_id", "is", null).order("id", { ascending: false }).limit(30);
      const out: any[] = []; const t0 = Date.now();
      for (const r of rs || []) for (const u of paylasimlar(r.govde_metin || "")) {
        if (Date.now() - t0 > 50000) break;
        try { const x: any = await indir(srv, r.id, u, 20, 6, 4); if (x.indirilen || x.hata) out.push({ ...x, url: u }); } catch (e) { out.push({ id: r.id, url: u, hata: String((e as Error).message) }); }
      }
      return json({ tarama: out });
    }
    if (b.islem === "is" && b.id) { // LINK-YAZISMA iş kuyruğu
      const { data: k2 } = await srv.from("tk_link_is").select("id,satir_id,url,deneme,inen").eq("id", Number(b.id)).maybeSingle();
      if (!k2) return json({ hata: "iş yok" }, 404);
      const yaz = (o: any) => srv.from("tk_link_is").update({ ...o, son_at: new Date().toISOString() }).eq("id", k2.id);
      await yaz({ durum: "calisiyor", deneme: (k2.deneme || 0) + 1 }); // çökerse durum «calisiyor» kalır, tarama yakalar
      let x: any; try { const kucuk = k2.deneme > 0 || /VMPSatellite/i.test(k2.url); x = await indir(srv, 0, k2.url, kucuk ? 12 : 45, kucuk ? 5 : 25, kucuk ? 1 : 4, { satir_id: k2.satir_id, is_id: k2.id }); } catch (e) { x = { hata: String((e as Error).message) }; }
      if (x.hata) { await yaz({ durum: "hata", hata: String(x.hata).slice(0, 400) }); return json({ is: k2.id, ...x }); }
      const kotu = x.sonuc.filter((y: any) => y.hata), iyi = x.sonuc.length - kotu.length;
      const durum = x.kalan > 0 && iyi > 0 ? "devam" : kotu.length || x.kalan > 0 ? "hata" : "tamam";
      await yaz({ durum, toplam: x.toplam, inen: (k2.inen || 0) + iyi, deneme: iyi > 0 ? 0 : (k2.deneme || 0) + 1,
        hata: kotu.length ? (kotu.length + " dosya inmedi: " + kotu.slice(0, 3).map((y: any) => y.ad + " (" + y.hata + ")").join("; ")).slice(0, 400) : null });
      return json({ is: k2.id, durum, toplam: x.toplam, inen: iyi, kalan: x.kalan });
    }
    if (b.islem === "akis_test") return json(await akisZip(srv, { blok: "TEST", satir_id: 0 }, Date.now(), String(b.url), true)); // indirir, ölçer, siler; kayıt açmaz
    if (b.islem === "ayikla") return json({ baglantilar: paylasimlar(String(b.metin || "")) });
    if (!b.id) { const l = await listele(String(b.url)); return json({ tur: l.tur, toplam: l.dosyalar.length, mb: Math.round(l.dosyalar.reduce((a, d) => a + d.boyut, 0) / 1048576), dosyalar: l.dosyalar.map((d) => ({ yol: d.yol, boyut: d.boyut })) }); }
    return json(await indir(srv, Number(b.id), String(b.url), Number(b.butce_mb) || 20, Number(b.adet) || 6, Number(b.metin_mb) || 4));
  } catch (e) { return json({ hata: String((e as Error).message) }, 500); }
});
