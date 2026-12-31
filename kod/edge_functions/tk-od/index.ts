// TK-OD (08.12.2026, Melih): teklif arşivi tek yer OneDrive Arbor/Teklif_Arsiv.
// tk_musteri_dosya'ya eklenen her dosya (form yüklemesi, ilk temas eki, bağlantı indirmesi) sunucu tarafında
// projenin OneDrive klasörüne aktarılır; başarılı olunca Supabase kopyası silinir.
// Akış: basla → Zapier workflow arbor-tk-onedrive (klasör + bağlantı + upload session) → geri → aktar (15 MiB parçalar, süre dolarsa kendini tekrar çağırır).
// TK-OD-ZIP (08.12.2026, Melih «2.a»): .zip dosyası OneDrive'a gitmeden önce açılır; her iç dosya ayrı tk_musteri_dosya satırı olur
// (klasor = <zip adı>/<iç klasör>), böylece OneDrive'da açık klasör olarak durur ve okuma araçlarının 15 MB sınırına takılmaz. Zip'in kendisi de aktarılır.
// TK-FORM-OKU (08.12.2026): {islem:'form_oku', yol} soum-teklif deposundaki form JSON'unu uzun (base64) alanlar kırpılmış hâlde döndürür (geri besleme için).
// Yetki: x-denetle (sistem_anahtar dokuman_denetle) ya da geri çağrıda x-geri (sistem_anahtar tk_od_geri). Gövde {islem:'basla'|'toplu'|'aktar'|'tara'|'geri'|'zip_ac'|'form_oku', id|yol}
// TK-OD-TOPLU (17.12.2026, Zapier tasarrufu): basla dosyayı yalnız 'sirada' yapar; dakikalık cron tk_od_toplu → {islem:'toplu'} sıradakileri
// en çok TOPLU_MAX'lık tek istekle Zapier'e gönderir (dosya başına ~2 görev yerine 20 dosyaya ~2 görev). Geri çağrı sonuc.sonuclar[] ile gelir.
// TK-ETUT-KLASOR (30.12.2026, Melih): kaynak «etut» dosyası projenin ETÜT/<alt klasör>/<part> klasörüne gider; satır damgası (No …) araya girmez.
// TK-KLASOR-SABLON (30.12.2026, Deniz Aslan; Melih «3a»): {islem:'sablon', id: satır} projenin OneDrive klasöründe tk_klasor_sablon ağacını boş klasörlerle açar; var olana dokunmaz, hiçbir şey silmez.
// TK-TEKNIK-DOKUMAN (31.12.2026, Melih): müşteriden gelen her yeni dosya (ilk temas, bağlantı, mail eki, formdan eklenen) proje hangi aşamada olursa olsun
// «00-Teknik Dökümanlar/<İlk temas|Mail ekleri|Formdan eklenenler>/…» altına gider. Üretimdeki proje, etüt ve ARBOR TEKLİF dosyaları eski yerinde. {islem:'hedef', id} yalnız hedefi gösterir.
// TK-KLASOR-DUZEN2 (31.12.2026, Deniz Aslan; Melih «1a»): şablon beş klasör + 0-Arşiv; eski düzen yalnız daha önce üretime geçmiş projelerde (rpc tk_klasor_yeni). {islem:'arsivle', id} dosyayı bulunduğu klasörün «0-Arşiv»ine taşır (silmez).
// TK-TARAYICI-5 (31.12.2026, Deniz Aslan; Melih «a»): arsiv_hedef doluysa dosya arşivden o klasöre taşınır (rpc tk_dosya_arsivden).
import { createClient } from "npm:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const srv = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const PARCA = 45 * 1024 * 1024;
const PAR = 15 * 1024 * 1024; // 320 KiB katı, PARCA'yı tam böler
const BUTCE = 110_000;
const TOPLU_MAX = 40;
const ZIP_BUTCE_MS = 90_000;
const ZIP_BUTCE_BAYT = 120 * 1024 * 1024; // çağrı başına açılan toplam bayt
const ZIP_GIRDI_MAX = 400 * 1024 * 1024;
const ZIP_ADET_MAX = 5000;
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
async function anahtar(ad: string) { const { data } = await srv.from("sistem_anahtar").select("deger").eq("ad", ad).maybeSingle(); return data?.deger || ""; }
function temiz(s: string) { return String(s || "").replace(/[\\/:*?"<>|#%]+/g, "_").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 180) || "Proje"; }
const kendin = `${URL_}/functions/v1/tk-od`;
async function tekrar(govde: unknown) {
  const p = fetch(kendin, { method: "POST", headers: { "Content-Type": "application/json", "x-denetle": await anahtar("dokuman_denetle") }, body: JSON.stringify(govde) }).catch(() => {});
  // @ts-ignore
  if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(p); else await p;
}
const zipMi = (ad: string) => /\.zip$/i.test(String(ad || ""));

async function basla(id: number) {
  const { data: d } = await srv.from("tk_musteri_dosya").select("id,satir_id,kaynak,dosya_adi,dosya_yolu,klasor,od_durum,zip_durum,zip_at").eq("id", id).maybeSingle();
  if (!d || !d.dosya_yolu || !d.satir_id) return { id, atla: "kayıt/satır yok" };
  if (d.od_durum && d.od_durum !== "hata") return { id, atla: d.od_durum };
  if (zipMi(d.dosya_adi) && d.zip_durum !== "acildi" && d.zip_durum !== "hata") {
    const taze = d.zip_durum === "aciliyor" && d.zip_at && Date.now() - new Date(d.zip_at).getTime() < 10 * 60_000;
    if (taze) return { id, atla: "zip açılıyor" };
    await srv.from("tk_musteri_dosya").update({ zip_durum: "aciliyor", zip_at: new Date().toISOString() }).eq("id", id);
    await tekrar({ islem: "zip_ac", id });
    return { id, zip: "açılıyor" };
  }
  await srv.from("tk_musteri_dosya").update({ od_durum: "sirada", od_at: new Date().toISOString(), od_hata: null }).eq("id", id);
  return { id, sirada: true };
}

// TK-OD-YOL-KISA (21.12.2026, Melih): dosya adı yalnız son parça (bağlantı indirmelerinde dosya_adi tam göreli yol taşıyordu);
// OneDrive/Graph uzun yolu «maxUrlLength» ile reddediyor (322 geçti, 323 reddedildi) — toplam yol YOL_MAX'ı aşarsa alt klasörler, sonra ad kısaltılır.
const YOL_MAX = 260;
function kisalt(s: string, n: number) {
  if (s.length <= n) return s;
  const m = s.match(/(\.[A-Za-z0-9]{1,6})$/); const e = m ? m[1] : "";
  return s.slice(0, Math.max(n - e.length - 1, 8)).replace(/[. ]+$/, "") + "_" + e;
}
function yolSigdir(klasor: string, alt: string, ad: string) {
  let segs = alt.split("/").filter(Boolean); let a = ad;
  const uz = () => ["Arbor/Teklif_Arsiv", klasor, ...segs, a].join("/").length;
  for (const n of [60, 40, 25, 15]) { if (uz() <= YOL_MAX) break; segs = segs.map((x) => kisalt(x, n)); }
  for (const n of [100, 60, 40]) { if (uz() <= YOL_MAX) break; a = kisalt(a, n); }
  return { alt: segs.join("/"), ad: a };
}

async function hedefBul(d: any) {
  const { data: a } = await srv.from("satis_yd_akis").select("blok,proje,musteri,durum").eq("id", d.satir_id).maybeSingle();
  if (!a) return null;
  const { data: kl } = await srv.rpc("tk_od_klasor_bul", { p_blok: a.blok, p_proje: a.proje });
  const klasor = (kl as string) || temiz(`${a.proje || "Proje"} (${a.musteri || ""})`.replace(/\(\s*\)$/, ""));
  const ham = String(d.klasor || "").replace(/^İlk temas maili ekleri$/, "");
  const alt = d.kaynak === "form" ? ["Formdan eklenenler", ...ham.split("/").filter(Boolean)].join("/")
    : (d.kaynak || "").startsWith("temas") ? ["İlk temas", ...ham.split("/").filter(Boolean)].join("/") : (ham || "Diğer");
  // TK-DAMGA (17.12.2026, Melih): özgün ve revizyon satırlarının dosyaları aynı proje klasöründe, hangi satıra ait olduğu alt klasörde («Mail ekleri/No 292 - Rev1/…»)
  const { data: dm, error: de } = await srv.rpc("tk_dosya_damga", { p_satir: d.satir_id });
  const [ilk, ...kalan] = alt.split("/");
  const ad = String(d.dosya_adi || "dosya").split("/").filter(Boolean).pop() || "dosya";
  const { data: yeniDuzen } = await srv.rpc("tk_klasor_yeni", { p_satir: d.satir_id });
  const teknik = /^(temas|mail_ek$|form$)/.test(d.kaynak || "") && ilk !== "ARBOR TEKLİF" && yeniDuzen === true ? "00-Teknik Dökümanlar/" : "";
  const s = yolSigdir(klasor, teknik + (!de && dm && d.kaynak !== "etut" ? [ilk, dm, ...kalan].join("/") : alt), ad);
  return { istek_id: d.id, klasor, alt: s.alt, ad: s.ad };
}

async function toplu() {
  const { data: sira } = await srv.from("tk_musteri_dosya").select("id").eq("od_durum", "sirada").order("id").limit(TOPLU_MAX);
  if (!sira?.length) return { bos: true };
  // koşullu güncelleme: aynı satırı iki çalışma birden almaz
  const { data: al, error } = await srv.from("tk_musteri_dosya").update({ od_durum: "oturum", od_at: new Date().toISOString(), od_hata: null })
    .in("id", sira.map((r) => r.id)).eq("od_durum", "sirada").select("id,satir_id,kaynak,dosya_adi,klasor");
  if (error) throw error;
  const dosyalar: any[] = [];
  for (const d of al || []) {
    const h = d.satir_id ? await hedefBul(d) : null;
    if (h) dosyalar.push(h); else await srv.from("tk_musteri_dosya").update({ od_durum: "hata", od_hata: "satır yok" }).eq("id", d.id);
  }
  if (!dosyalar.length) return { bos: true };
  const idler = dosyalar.map((x) => x.istek_id);
  let durum = 0;
  try {
    const r = await fetch(await anahtar("tk_od_hook"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ islem: "toplu", dosyalar, geri_url: kendin, geri_anahtar: await anahtar("tk_od_geri") }) });
    durum = r.status;
  } catch (_) { /* aşağıda sıraya geri alınır */ }
  if (durum < 200 || durum >= 300) await srv.from("tk_musteri_dosya").update({ od_durum: "sirada" }).in("id", idler).eq("od_durum", "oturum");
  return { adet: idler.length, hook: durum };
}

// ---------- TK-KLASOR-SABLON ----------
async function sablon(id: number) {
  const h = await hedefBul({ satir_id: id, kaynak: "etut", klasor: "x", dosya_adi: "x" });
  if (!h) return { id, atla: "satır yok" };
  const { data: s, error } = await srv.from("tk_klasor_sablon").select("yol").order("sira");
  if (error || !s?.length) return { id, hata: error?.message || "şablon boş" };
  const r = await fetch(await anahtar("tk_od_hook"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ islem: "sablon", istek_id: id, klasor: h.klasor, yollar: s.map((x) => x.yol), geri_url: kendin, geri_anahtar: await anahtar("tk_od_geri") }) });
  return { id, klasor: h.klasor, hook: r.status };
}
async function geriSablon(b: any) {
  const id = Number(b.istek_id), s = b.sonuc || {};
  const { data: a } = await srv.from("satis_yd_akis").select("blok,proje").eq("id", id).maybeSingle();
  if (a && s.klasor_id && s.link) await srv.rpc("tk_od_klasor_kaydet", { p_blok: a.blok, p_proje: a.proje, p_klasor: s.klasor, p_od_id: s.klasor_id, p_link: s.link });
  await srv.from("tk_klasor_sablon_is").upsert({ satir_id: id, durum: s.ok ? "tamam" : "hata", klasor: s.klasor || null, acilan: s.acilan ?? null, vardi: s.vardi ?? null, hata: s.ok ? null : String(s.hata || "sonuç yok").slice(0, 500), at: new Date().toISOString() });
  return { id, ok: !!s.ok };
}

// ---------- TK-KLASOR-DUZEN2: Arşive taşı ----------
async function arsivle(id: number) {
  const { data: d } = await srv.from("tk_musteri_dosya").select("id,od_yol,arsiv_durum,arsiv_hedef").eq("id", id).maybeSingle();
  if (!d?.od_yol || d.arsiv_durum !== "istendi") return { id, atla: d?.arsiv_durum || "kayıt yok" };
  const r = await fetch(await anahtar("tk_od_hook"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ islem: "tasi", istek_id: id, yol: d.od_yol, ...(d.arsiv_hedef ? { hedef: d.arsiv_hedef } : {}), geri_url: kendin, geri_anahtar: await anahtar("tk_od_geri") }) });
  if (!r.ok) await srv.from("tk_musteri_dosya").update({ arsiv_durum: "hata: OneDrive'a iletilemedi" }).eq("id", id);
  return { id, hook: r.status };
}
async function geriTasi(b: any) {
  const id = Number(b.istek_id), s = b.sonuc || {};
  await srv.from("tk_musteri_dosya").update(s.ok && s.yeni_yol ? { od_yol: s.yeni_yol, arsiv_durum: "tamam", arsiv_at: new Date().toISOString() } : { arsiv_durum: ("hata: " + String(s.hata || "sonuç yok")).slice(0, 300) }).eq("id", id).eq("arsiv_durum", "istendi");
  return { id, ok: !!s.ok };
}

async function geriToplu(b: any) {
  const l: any[] = b.sonuc?.sonuclar || [];
  if (!l.length) return { hata: b.sonuc?.hata || "sonuç yok" }; // satırlar 30 dk sonra tara ile yeniden sıraya girer
  const out: unknown[] = [];
  for (let i = 0; i < l.length; i += 8) out.push(...await Promise.all(l.slice(i, i + 8).map((x) => geri(x))));
  return { adet: out.length };
}

async function geri(b: any) {
  const id = Number(b.istek_id); const s = b.sonuc || {};
  const { data: d } = await srv.from("tk_musteri_dosya").select("id,satir_id,od_durum").eq("id", id).maybeSingle();
  if (!d) return { hata: "kayıt yok" };
  if (d.od_durum !== "oturum") return { id, atla: d.od_durum }; // yinelenen geri çağrı süren aktarımı bozmasın
  if (!s.ok || !s.upload_url) { await srv.from("tk_musteri_dosya").update({ od_durum: "hata", od_hata: String(s.hata || "oturum açılamadı").slice(0, 500) }).eq("id", id); return { id, hata: s.hata }; }
  const { data: a } = await srv.from("satis_yd_akis").select("blok,proje").eq("id", d.satir_id).maybeSingle();
  if (a && s.klasor_id && s.link) await srv.rpc("tk_od_klasor_kaydet", { p_blok: a.blok, p_proje: a.proje, p_klasor: s.klasor, p_od_id: s.klasor_id, p_link: s.link });
  await srv.from("tk_musteri_dosya").update({ od_durum: "aktariliyor", od_upload_url: s.upload_url, od_yol: s.hedef || null, od_ofset: 0, od_at: new Date().toISOString() }).eq("id", id);
  await tekrar({ islem: "aktar", id });
  return { id, ok: true };
}

async function aktar(id: number) {
  const t0 = Date.now();
  const { data: d } = await srv.from("tk_musteri_dosya").select("id,dosya_yolu,boyut,parca,od_upload_url,od_ofset,od_durum").eq("id", id).maybeSingle();
  if (!d || d.od_durum !== "aktariliyor" || !d.od_upload_url) return { id, atla: d?.od_durum };
  const toplam = Number(d.boyut); let ofs = Number(d.od_ofset || 0);
  const parca = Number(d.parca || 0);
  const imzalar: Record<string, string> = {};
  const imza = async (yol: string) => { if (!imzalar[yol]) { const { data, error } = await srv.storage.from("tk-arsiv").createSignedUrl(yol, 3600); if (error) throw error; imzalar[yol] = data.signedUrl; } return imzalar[yol]; };
  try {
    while (ofs < toplam) {
      if (Date.now() - t0 > BUTCE) { await srv.from("tk_musteri_dosya").update({ od_ofset: ofs, od_at: new Date().toISOString() }).eq("id", id); await tekrar({ islem: "aktar", id }); return { id, devam: ofs }; }
      const son = Math.min(ofs + PAR, toplam) - 1;
      let yol = d.dosya_yolu, ic = ofs;
      if (parca > 0) { const pi = Math.floor(ofs / PARCA); yol = `${d.dosya_yolu}.p${pi}`; ic = ofs - pi * PARCA; }
      const g = await fetch(await imza(yol), { headers: { Range: `bytes=${ic}-${ic + (son - ofs)}` } });
      if (!g.ok) throw new Error(`okuma ${g.status}`);
      const buf = new Uint8Array(await g.arrayBuffer());
      if (buf.length !== son - ofs + 1) throw new Error(`okuma boyutu ${buf.length} ≠ ${son - ofs + 1}`);
      const p = await fetch(d.od_upload_url, { method: "PUT", headers: { "Content-Range": `bytes ${ofs}-${son}/${toplam}`, "Content-Length": String(buf.length) }, body: buf });
      if (p.status === 200 || p.status === 201) { ofs = toplam; break; }
      if (p.status !== 202) throw new Error(`OneDrive ${p.status} ${(await p.text()).slice(0, 300)}`);
      await p.body?.cancel();
      ofs = son + 1;
    }
    const sil = parca > 0 ? Array.from({ length: parca }, (_, i) => `${d.dosya_yolu}.p${i}`) : [d.dosya_yolu];
    await srv.storage.from("tk-arsiv").remove(sil);
    await srv.from("tk_musteri_dosya").update({ od_durum: "tamam", od_ofset: toplam, od_upload_url: null, od_at: new Date().toISOString() }).eq("id", id);
    return { id, tamam: true };
  } catch (e) {
    await srv.from("tk_musteri_dosya").update({ od_durum: "hata", od_hata: String((e as Error).message || e).slice(0, 500), od_ofset: ofs }).eq("id", id);
    return { id, hata: String((e as Error).message || e) };
  }
}

// ---------- TK-OD-ZIP ----------
type Kayit = { dosya_yolu: string; boyut: number; parca: number };
function okuyucu(d: Kayit) {
  const imzalar: Record<string, string> = {};
  const imza = async (yol: string) => { if (!imzalar[yol]) { const { data, error } = await srv.storage.from("tk-arsiv").createSignedUrl(yol, 3600); if (error) throw error; imzalar[yol] = data.signedUrl; } return imzalar[yol]; };
  const parca = Number(d.parca || 0);
  return async (bas: number, uz: number): Promise<Uint8Array> => {
    const out = new Uint8Array(uz); let yaz = 0;
    while (yaz < uz) {
      const ofs = bas + yaz;
      let yol = d.dosya_yolu, ic = ofs, kalanParca = uz - yaz;
      if (parca > 0) { const pi = Math.floor(ofs / PARCA); yol = `${d.dosya_yolu}.p${pi}`; ic = ofs - pi * PARCA; kalanParca = Math.min(kalanParca, PARCA - ic); }
      const g = await fetch(await imza(yol), { headers: { Range: `bytes=${ic}-${ic + kalanParca - 1}` } });
      if (!g.ok && g.status !== 206) throw new Error(`zip okuma ${g.status}`);
      const b = new Uint8Array(await g.arrayBuffer());
      if (b.length !== kalanParca) throw new Error(`zip okuma boyutu ${b.length} ≠ ${kalanParca}`);
      out.set(b, yaz); yaz += b.length;
    }
    return out;
  };
}
const u16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u32 = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) + b[o + 3] * 0x1000000;
const u64 = (b: Uint8Array, o: number) => u32(b, o) + u32(b, o + 4) * 0x100000000;
function adCoz(b: Uint8Array, utf8: boolean) {
  if (utf8) return new TextDecoder("utf-8").decode(b);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (_) { return new TextDecoder("windows-1252").decode(b); }
}
type Girdi = { ad: string; bayrak: number; yontem: number; csize: number; usize: number; lho: number };
async function merkezDizin(oku: (b: number, u: number) => Promise<Uint8Array>, toplam: number): Promise<Girdi[]> {
  const n = Math.min(toplam, 65557);
  const son = await oku(toplam - n, n);
  let e = -1;
  for (let i = son.length - 22; i >= 0; i--) if (son[i] === 0x50 && son[i + 1] === 0x4b && son[i + 2] === 0x05 && son[i + 3] === 0x06) { e = i; break; }
  if (e < 0) throw new Error("zip sonu (EOCD) bulunamadı");
  let adet = u16(son, e + 10), cdBoy = u32(son, e + 12), cdOfs = u32(son, e + 16);
  if (adet === 0xffff || cdBoy === 0xffffffff || cdOfs === 0xffffffff) {
    const l = e - 20;
    if (l < 0 || u32(son, l) !== 0x07064b50) throw new Error("zip64 konum kaydı yok");
    const z64 = u64(son, l + 8);
    const z = await oku(z64, 56);
    if (u32(z, 0) !== 0x06064b50) throw new Error("zip64 EOCD bozuk");
    adet = u64(z, 32); cdBoy = u64(z, 40); cdOfs = u64(z, 48);
  }
  if (adet > ZIP_ADET_MAX) throw new Error(`zip'te çok fazla dosya (${adet})`);
  const cd = await oku(cdOfs, cdBoy);
  const g: Girdi[] = []; let p = 0;
  for (let k = 0; k < adet; k++) {
    if (u32(cd, p) !== 0x02014b50) throw new Error("merkez dizin bozuk");
    const bayrak = u16(cd, p + 8), yontem = u16(cd, p + 10);
    let csize = u32(cd, p + 20), usize = u32(cd, p + 24);
    const nl = u16(cd, p + 28), el = u16(cd, p + 30), cl = u16(cd, p + 32);
    let lho = u32(cd, p + 42);
    const ad = adCoz(cd.subarray(p + 46, p + 46 + nl), (bayrak & 0x800) !== 0);
    let x = p + 46 + nl; const xs = x + el;
    while (x + 4 <= xs) {
      const id = u16(cd, x), sz = u16(cd, x + 2); let q = x + 4;
      if (id === 0x0001) {
        if (usize === 0xffffffff) { usize = u64(cd, q); q += 8; }
        if (csize === 0xffffffff) { csize = u64(cd, q); q += 8; }
        if (lho === 0xffffffff) { lho = u64(cd, q); q += 8; }
      }
      x += 4 + sz;
    }
    g.push({ ad, bayrak, yontem, csize, usize, lho });
    p = xs + cl;
  }
  return g;
}
const MIME: Record<string, string> = { pdf: "application/pdf", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", xls: "application/vnd.ms-excel", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", doc: "application/msword", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", zip: "application/zip", txt: "text/plain", csv: "text/csv" };
const uzanti = (ad: string) => (ad.match(/\.([^.\/]+)$/)?.[1] || "").toLowerCase();
const anahtarAd = (ad: string) => ad.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/_+/g, "_").slice(-120) || "dosya";
const copMu = (ad: string) => /(^|\/)__MACOSX\//.test(ad) || /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(ad) || /(^|\/)\._/.test(ad);

async function zipAc(id: number) {
  const t0 = Date.now();
  const { data: d } = await srv.from("tk_musteri_dosya").select("id,satir_id,birak_id,kaynak,dosya_adi,dosya_yolu,boyut,parca,klasor,zip_durum,zip_ofset,od_durum").eq("id", id).maybeSingle();
  if (!d || !d.dosya_yolu) return { id, atla: "kayıt/dosya yok" };
  if (d.zip_durum === "acildi") return { id, atla: "zaten açıldı" };
  const bitir = async (durum: string, hata?: string) => {
    await srv.from("tk_musteri_dosya").update({ zip_durum: durum, zip_at: new Date().toISOString(), ...(hata ? { od_hata: ("zip: " + hata).slice(0, 500) } : {}) }).eq("id", id);
    if (!d.od_durum) await tekrar({ islem: "basla", id }); // zip'in kendisi de OneDrive'a gider
  };
  try {
    const oku = okuyucu(d as Kayit);
    const girdiler = await merkezDizin(oku, Number(d.boyut));
    const zipAdi = String(d.dosya_adi).replace(/\.zip$/i, "").trim() || "zip";
    const tek = (() => { const ilk = new Set(girdiler.filter((g) => !g.ad.endsWith("/") && !copMu(g.ad)).map((g) => g.ad.split("/")[0])); const hepsiKlasorde = girdiler.filter((g) => !copMu(g.ad)).every((g) => g.ad.includes("/")); return hepsiKlasorde && ilk.size === 1 && [...ilk][0] === zipAdi ? zipAdi + "/" : ""; })();
    const taban = d.dosya_yolu.replace(/\/[^\/]*$/, "");
    let i = Number(d.zip_ofset || 0), acilan = 0;
    for (; i < girdiler.length; i++) {
      if (Date.now() - t0 > ZIP_BUTCE_MS || acilan > ZIP_BUTCE_BAYT) {
        await srv.from("tk_musteri_dosya").update({ zip_ofset: i, zip_at: new Date().toISOString() }).eq("id", id);
        await tekrar({ islem: "zip_ac", id });
        return { id, devam: i, toplam: girdiler.length };
      }
      const g = girdiler[i];
      if (g.ad.endsWith("/") || copMu(g.ad) || (g.bayrak & 1) || (g.yontem !== 0 && g.yontem !== 8) || g.usize > ZIP_GIRDI_MAX) continue;
      const goreli = tek && g.ad.startsWith(tek) ? g.ad.slice(tek.length) : g.ad;
      const parcalar = goreli.split("/").filter(Boolean);
      const ad = parcalar.pop() || "dosya";
      const yol = `${taban}/zip${id}/${i}_${anahtarAd(ad)}`;
      const { data: var_ } = await srv.from("tk_musteri_dosya").select("id").eq("dosya_yolu", yol).maybeSingle();
      if (var_) continue;
      const lh = await oku(g.lho, 30);
      if (u32(lh, 0) !== 0x04034b50) throw new Error(`yerel başlık bozuk: ${g.ad}`);
      let veri = g.lho + 30 + u16(lh, 26) + u16(lh, 28);
      const sonV = veri + g.csize;
      const kaynak = new ReadableStream<Uint8Array>({
        async pull(c) {
          if (veri >= sonV) { c.close(); return; }
          const uz = Math.min(8 * 1024 * 1024, sonV - veri);
          c.enqueue(await oku(veri, uz)); veri += uz;
        },
      });
      const akis = g.yontem === 8 ? kaynak.pipeThrough(new DecompressionStream("deflate-raw")) : kaynak;
      const r = akis.getReader();
      let tampon: Uint8Array[] = [], tBoy = 0, parcaNo = 0, toplam = 0;
      const yazParca = async (son: boolean) => {
        const birlesik = new Uint8Array(tBoy); let o = 0; for (const t of tampon) { birlesik.set(t, o); o += t.length; }
        tampon = []; tBoy = 0;
        const hedef = son && parcaNo === 0 ? yol : `${yol}.p${parcaNo}`;
        const { error } = await srv.storage.from("tk-arsiv").upload(hedef, birlesik, { upsert: true, contentType: "application/octet-stream" });
        if (error) throw new Error(`depo: ${error.message}`);
        parcaNo++;
      };
      while (true) {
        const { value, done } = await r.read();
        if (done) break;
        let v = value; toplam += v.length;
        while (tBoy + v.length >= PARCA) {
          const k = PARCA - tBoy; tampon.push(v.subarray(0, k)); tBoy += k; v = v.subarray(k);
          await yazParca(false);
        }
        if (v.length) { tampon.push(v); tBoy += v.length; }
      }
      if (tBoy > 0 || parcaNo === 0) await yazParca(true);
      const parca = parcaNo > 1 || (parcaNo === 1 && toplam >= PARCA) ? parcaNo : 0;
      acilan += toplam;
      const klasor = [d.klasor || "", zipAdi, ...parcalar].filter(Boolean).join("/");
      const { error: e2 } = await srv.from("tk_musteri_dosya").insert({ satir_id: d.satir_id, birak_id: d.birak_id, kaynak: d.kaynak, dosya_adi: ad, dosya_yolu: yol, boyut: toplam, parca, tip: MIME[uzanti(ad)] || "application/octet-stream", sinif: d.kaynak === "etut" ? "etut" : "diger", klasor, yukleyen: `zip:${id}` });
      if (e2) throw new Error(`kayıt: ${e2.message}`);
      await srv.from("tk_musteri_dosya").update({ zip_ofset: i + 1, zip_at: new Date().toISOString() }).eq("id", id);
    }
    await bitir("acildi");
    return { id, acildi: girdiler.length };
  } catch (e) {
    await bitir("hata", String((e as Error).message || e));
    return { id, hata: String((e as Error).message || e) };
  }
}

// ---------- TK-FORM-OKU ----------
function kirp(o: any, derin = 0): any {
  if (typeof o === "string") return o.length > 2000 ? `[${o.length} karakter kırpıldı]` : o;
  if (Array.isArray(o)) return o.map((x) => kirp(x, derin + 1));
  if (o && typeof o === "object") { const r: any = {}; for (const [k, v] of Object.entries(o)) r[k] = kirp(v, derin + 1); return r; }
  return o;
}
async function formOku(yol: string) {
  const { data, error } = await srv.storage.from("soum-teklif").download(yol);
  if (error) return { hata: error.message };
  return { form: kirp(JSON.parse(await data.text())) };
}

async function tara() {
  const out: unknown[] = [];
  const { data: yeni } = await srv.from("tk_musteri_dosya").select("id").is("od_durum", null).not("satir_id", "is", null).not("dosya_yolu", "is", null).neq("sinif", "imza_gorsel").order("id").limit(15);
  for (const r of yeni || []) out.push(await basla(r.id));
  const esik = new Date(Date.now() - 10 * 60_000).toISOString();
  const { data: tak } = await srv.from("tk_musteri_dosya").select("id").eq("od_durum", "aktariliyor").lt("od_at", esik).limit(5);
  for (const r of tak || []) await tekrar({ islem: "aktar", id: r.id });
  const esik2 = new Date(Date.now() - 30 * 60_000).toISOString();
  await srv.from("tk_musteri_dosya").update({ od_durum: null }).eq("od_durum", "oturum").lt("od_at", esik2);
  return { basla: out, devam: (tak || []).length };
}

Deno.serve(async (req) => {
  let b: any = {}; try { b = await req.json(); } catch (_) { /* */ }
  if (b.islem === "geri") {
    const g = req.headers.get("x-geri") || "";
    if (!g || g !== await anahtar("tk_od_geri")) return json({ hata: "yetki yok" }, 403);
    return json(b.tur === "sablon" ? await geriSablon(b) : b.tur === "tasi" ? await geriTasi(b) : b.tur === "toplu" ? await geriToplu(b) : await geri(b));
  }
  const sir = req.headers.get("x-denetle") || "";
  if (!sir || sir !== await anahtar("dokuman_denetle")) return json({ hata: "yetki yok" }, 403);
  if (b.islem === "basla") return json(await basla(Number(b.id)));
  if (b.islem === "toplu") return json(await toplu());
  if (b.islem === "aktar") return json(await aktar(Number(b.id)));
  if (b.islem === "zip_ac") return json(await zipAc(Number(b.id)));
  if (b.islem === "form_oku") return json(await formOku(String(b.yol || "")));
  if (b.islem === "sablon") return json(await sablon(Number(b.id)));
  if (b.islem === "arsivle") return json(await arsivle(Number(b.id)));
  if (b.islem === "hedef") { const { data: d } = await srv.from("tk_musteri_dosya").select("id,satir_id,kaynak,dosya_adi,klasor").eq("id", Number(b.id)).maybeSingle(); return json(d ? await hedefBul(d) : { hata: "kayıt yok" }); }
  if (b.islem === "tara") return json(await tara());
  return json({ hata: "islem?" }, 400);
});
