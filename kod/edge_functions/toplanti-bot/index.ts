// TOPLANTI-DOKUM-YUKLE (21.12.2026): döküm yoksa kişiye «müşteriden al, forma yükle» maili + yukleme_istendi_at; yükleme (tutanak_transkript trigger) gelene kadar YD satış'ta «🎙 n g» (rpc toplanti_dokum_bekleyen).
// TOPLANTI-HATIRLAT-KONTROL (21.12.2026): toplantıdan 75 dk öncesine kadar kişiye hatırlatma maili; bitişten 4 sa sonra döküm kontrolü → claude_dikkat; Fireflies kota uyarısı (FF-KOTA-UYARI).
// TOPLANTI-BOT-FF (21.12.2026, Melih «b»): MKB, MN, info@ takvimindeki müşteri düzenlemeli Teams toplantılarına Fireflies botu (addToLiveMeeting, Melih'in Fireflies hesabı, secret FIREFLIES_API_KEY); biten toplantının dökümü → tutanak_transkript. islem: tara (varsayılan; kuru:true yazmaz) | al. Kimlik x-key yazisma.
import { CORS, j, db, kimlik, g, gtok, URL, H, TEN } from "./ortak.ts";
async function kutular(): Promise<Record<string, string>> {
  const k = await db(`kisiler?kod=in.(MN,MKB)&aktif=is.true&select=kod,email`);
  const m: Record<string, string> = {}; for (const x of k || []) m[x.kod === "MN" ? "YD1" : "YD2"] = String(x.email).toLowerCase(); m.ORTAK = "info@arborfenetres.fr"; /* YAZISMA-INFO-FR (18.12.2026, Melih): info@arborfenetres.fr ortak kutu; Prodes izni gelince kendiliğinden devreye girer */ return m;
}
/* TOPLANTI-KAPSAM-AK (21.12.2026, Melih): toplantı izleme kapsamı = MN, MKB, info@ + AK (Ali Karadağ, YD2 İngiltere şantiye); blok: ORTAK→YD1, AK→YD2 */
async function izKutular(): Promise<Record<string, string>> { const K = await kutular(); const a = (await db(`kisiler?kod=eq.AK&aktif=is.true&select=email`))?.[0]; if (a?.email) K.AK = String(a.email).toLowerCase(); return K; }
/* TOPLANTI-TEKRAR (21.12.2026): tekrarlayan toplantılar aynı bağlantıyı kullanır → kayıt anahtarı «bağlantı#YYYY-MM-DD» (UTC başlangıç günü); Graph/Fireflies'a giderken jUrl ile # sonrası atılır */
const oKey = (ju: string, bas: string) => `${String(ju).split("#")[0]}#${String(new Date(bas).toISOString()).slice(0, 10)}`;
const jUrl = (k: string) => String(k || "").split("#")[0];
const blokOf = (k: string) => k === "ORTAK" ? "YD1" : k === "AK" ? "YD2" : k;
const adr = (a: any) => String(a?.emailAddress?.address || "").toLowerCase();
const STOP = new Set(["lot", "lots", "les", "des", "the", "and", "for", "bat", "batiment", "logements", "logement", "project", "projet", "projekt", "phase", "tranche", "rue", "avenue", "site", "zac", "ilot", "ilots", "sur", "sous", "aux", "und", "der", "die", "das", "saint", "new", "devis", "offre", "quote", "angebot", "teklif"]);
const anah = (s: string) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
function kelimeler(p: string) { return [...new Set(anah(p).split(" ").filter((w) => w && !STOP.has(w) && (/^\d+$/.test(w) || w.length >= 3)))]; }
type Satir = { id: number; ana_no: number; blok: string; proje: string; ilgili_mail: string | null; created_at: string };
function adEsles(S: Satir[], metin: string, tarih: string, blok: string, aday?: Satir[]): Satir | null {
  const M = " " + anah(metin) + " "; const grup = new Map<string, Satir[]>();
  for (const s of (aday || S)) { const k = anah(s.proje); if (!k) continue; if (!grup.has(k)) grup.set(k, []); grup.get(k)!.push(s); }
  let iyi: Satir[] | null = null, puan = 0, esit = false;
  for (const [k, L] of grup) {
    const W = kelimeler(k); if (!W.length) continue;
    const harf = W.filter((w) => !/^\d+$/.test(w)); if (!harf.length) continue;
    if (W.length === 1 && W[0].length < 5) continue; /* tek ve kısa kelimeli ad (ör. «Orly») tek başına yetmez */
    if (!W.every((w) => M.includes(" " + w + " "))) continue;
    const p = W.join("").length + W.length * 3;
    if (p > puan) { iyi = L; puan = p; esit = false; } else if (p === puan) esit = true;
  }
  if (!iyi || esit) return null;
  const t = new Date(tarih).getTime();
  const sirali = [...iyi].sort((a, b) => (a.blok === blok ? 0 : 1) - (b.blok === blok ? 0 : 1) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return sirali.find((s) => new Date(s.created_at).getTime() <= t) || sirali[0];
}
const satirlar = async () => (await db(`satis_yd_akis?select=id,ana_no,blok,proje,ilgili_mail,created_at&proje=not.is.null&or=(durum.is.null,durum.neq.${encodeURIComponent("İptal")})`) || []) as Satir[];

/* TOPLANTI-ESLES (22.12.2026): tek eşleşme kuralı. Dış katılımcı + DÜZENLEYEN adresi ilgili kişiyse ve satırlarının hepsi aynı projeyse (ana_no) o proje; birden çok projesi varsa konudaki ayırt edici kelime; sonra tam ad eşleşmesi. */
const GENEL = new Set(["arbor", "point", "points", "mext", "visio", "technique", "logements", "house", "paris", "meeting", "update", "windows", "bois", "chantier", "reunion", "rendez", "vous", "lots", "phase", "offre", "fourniture", "teklif"]);
function eslestir(S: Satir[], adresler: string[], konu: string, tarih: string, bl: string, org = ""): Satir | null {
  const dis = (a: string) => !!a && !/@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk)$/.test(a), al = (x: Satir) => String(x.ilgili_mail || "").toLowerCase().trim();
  const o = String(org || "").toLowerCase().trim(), A = new Set([...adresler, o].map((a) => String(a || "").toLowerCase().trim()).filter(dis));
  const son = (L: Satir[]) => { const t = new Date(tarih).getTime(), q = [...L].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()); return q.find((x) => new Date(x.created_at).getTime() <= t) || q[0]; };
  const anaSay = (L: Satir[]) => new Set(L.map((x) => x.ana_no)).size;
  const eo = dis(o) ? S.filter((x) => al(x) === o) : [], ea = S.filter((x) => x.ilgili_mail && A.has(al(x)));
  const M = " " + anah(konu) + " ", pu = (x: Satir) => kelimeler(x.proje).filter((w) => w.length >= 4 && !GENEL.has(w) && M.includes(" " + w + " ")).length;
  const sec = (L: Satir[]) => { if (!L.length) return null; const mx = Math.max(...L.map(pu)), iyi = L.filter((x) => pu(x) === mx); return mx > 0 && anaSay(iyi) === 1 ? son(iyi) : null; };
  const r = sec(eo) || sec(ea) || (eo.length && anaSay(eo) === 1 ? son(eo) : null) || (!eo.length && ea.length && anaSay(ea) === 1 ? son(ea) : null); if (r) return r;
  /* ad eşleşmesi: başka müşterinin aynı adlı projesine bağlanmasın — firma alan adı biliniyorsa tutmalı */
  const alan = (a: string) => a.split("@")[1] || "", D = new Set([...A].map(alan)), uy = (x: Satir | null) => !x || !x.ilgili_mail || !D.size || D.has(alan(al(x))) ? x : null;
  return uy(adEsles(S, konu, tarih, bl, ea.length ? ea : undefined)) || uy(adEsles(S, konu, tarih, bl));
}
/* TOPLANTI-ESLES-YAZISMA: ilgili kişi/ad tutmazsa düzenleyenin proje yazışmalarına bakılır (tk_yazisma): tek proje → o; çok proje → konu kelimesi yazışma konusunda geçen tek proje */
async function eslestirY(S: Satir[], adresler: string[], konu: string, tarih: string, bl: string, org: string): Promise<Satir | null> {
  const r = eslestir(S, adresler, konu, tarih, bl, org); if (r) return r;
  const o = String(org || "").toLowerCase().trim(); if (!o.includes("@") || /@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk)$/.test(o)) return null;
  try { const Y = (await db(`tk_yazisma?kimden=ilike.${encodeURIComponent(o)}&yd_satir_id=not.is.null&select=yd_satir_id,konu&order=tarih.desc&limit=400`)) || []; if (!Y.length) return null;
    const byId = new Map(S.map((x) => [x.id, x])), W = anah(konu).split(" ").filter((w) => w.length >= 5 && !GENEL.has(w) && !STOP.has(w));
    const L = Y.map((y: any) => ({ x: byId.get(y.yd_satir_id), k: " " + anah(y.konu) + " " })).filter((y: any) => y.x && (!y.x.ilgili_mail || String(y.x.ilgili_mail).toLowerCase().trim().split("@")[1] === o.split("@")[1])) /* aynı firmanın projesi */, tek = (Q: any[]) => { const a = new Set(Q.map((y) => y.x.ana_no)); return a.size === 1 ? Q[0].x as Satir : null; };
    return tek(L.filter((y: any) => W.some((w) => y.k.includes(" " + w + " ")))) || tek(L);
  } catch (_e) { return null; }
}
const FF = () => Deno.env.get("FIREFLIES_API_KEY") || "";
async function ff(query: string, variables: any) {
  const r = await fetch("https://api.fireflies.ai/graphql", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${FF()}` }, body: JSON.stringify({ query, variables }) });
  const o = await r.json().catch(() => ({})); if (!r.ok || o.errors) throw new Error(`fireflies ${r.status} ${JSON.stringify(o.errors || o).slice(0, 300)}`); return o.data;
}
async function dikkat(anahtar: string, metin: string, soru: string) {
  const v = (await db(`claude_dikkat?gorev=eq.toplanti-bot&anahtar=eq.${encodeURIComponent(anahtar)}&kapandi_at=is.null&select=id,adet`))?.[0];
  if (v) await db(`claude_dikkat?id=eq.${v.id}`, { method: "PATCH", body: JSON.stringify({ metin, soru, son_at: new Date().toISOString(), adet: (+v.adet || 1) + 1 }) });
  else await db(`claude_dikkat`, { method: "POST", body: JSON.stringify({ gorev: "toplanti-bot", anahtar, metin, soru }) });
}
const iso = (x: any) => x?.dateTime ? new Date(String(x.dateTime).replace(/Z?$/, "Z")).toISOString() : null;
/* 1) Takvimi tara: dış düzenleyicili Teams toplantıları toplanti_bot'a; başlamış (−5 dk … +15 dk) olanlara botu davet et */
async function tara(kuru: boolean) {
  const K = await izKutular(), bizim = new Set(Object.values(K)), out: any[] = [], gor = new Set<string>(), S = await satirlar();
  const VAR: Record<string, any> = {}; const ANAH: Record<string, string> = {}; for (const x of ((await db(`toplanti_bot?bas=gte.${new Date(Date.now() - 90 * 864e5).toISOString()}&select=join_url,satir_id,blok`)) || [])) { VAR[x.join_url] = x; ANAH[lAnah(x.join_url) + (String(x.join_url).split("#")[1] || "")] = x.join_url; } /* TOPLANTI-MAIL-LINK: mailden açılan kayıtla aynı toplantı tek satır */
  const bas = new Date(Date.now() - 24 * 36e5).toISOString() /* TOPLANTI-GERI: son 24 saat de taranır, geç eklenen/kaçan toplantı kalmaz */, son = new Date(Date.now() + 24 * 36e5).toISOString();
  for (const [, kutu] of Object.entries(K)) {
    let r: any; try { r = await g(`/users/${kutu}/calendarView?startDateTime=${bas}&endDateTime=${son}&$top=100&$select=subject,start,end,isOnlineMeeting,onlineMeeting,organizer,attendees,isCancelled,responseStatus`, { headers: { Prefer: 'outlook.timezone="UTC"' } }); } catch (e) { out.push({ kutu, hata: String(e).slice(0, 160) }); continue; }
    for (const ev of r.value || []) {
      const ju0 = ev.onlineMeeting?.joinUrl, gun0 = String(iso(ev.start) || "").slice(0, 10), ju = ju0 ? (ANAH[lAnah(ju0) + gun0] || oKey(ju0, iso(ev.start) || new Date().toISOString())) : ju0, org = adr(ev.organizer);
      if (!ev.isOnlineMeeting || !ju || !/teams\.microsoft\.com|teams\.live\.com/.test(ju)) continue;
      const tur = bizim.has(org) ? "biz" : "musteri"; /* TOPLANTI-HATIRLAT-KONTROL: kendi toplantılarımız da izlenir (hatırlatma + döküm kontrolü); bot yalnız musteri */
      const iptal = !!ev.isCancelled || ev.responseStatus?.response === "declined";
      if (gor.has(ju)) continue; gor.add(ju);
      const kat = (ev.attendees || []).map(adr), dis = kat.filter((a: string) => a && !/@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk)$/.test(a)), bl = blokOf(Object.entries(K).find(([, k]) => k === kutu)?.[0] || "YD1");
      const v0 = VAR[ju]?.satir_id ? VAR[ju] : null; /* elle/önceden bağlanan proje ezilmez */
      const sr: any = v0 ? { id: v0.satir_id, blok: v0.blok } : await eslestirY(S, dis, ev.subject || "", iso(ev.start) || "", bl, org);
      if (!kuru) { await db(`toplanti_bot?on_conflict=join_url`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ join_url: ju, kutu: tur === "biz" ? org : kutu, konu: ev.subject, bas: iso(ev.start), bit: iso(ev.end), duzenleyen: org, katilimcilar: kat, tur, iptal, satir_id: sr?.id || null, blok: sr?.blok || bl, updated_at: new Date().toISOString() }) });
        if (tur === "biz") await db(`toplanti_bot?join_url=eq.${encodeURIComponent(ju)}&durum=eq.bekliyor`, { method: "PATCH", body: JSON.stringify({ durum: "gerekmez" }) }); }
      out.push({ kutu, konu: ev.subject, bas: iso(ev.start), duzenleyen: org, tur, iptal });
    }
  }
  if (kuru || !FF()) return { takvim: out, anahtar: !!FF() };
  const now = Date.now(), A = await db(`toplanti_bot?tur=eq.musteri&iptal=is.false&durum=in.(bekliyor,davet_hata)&deneme=lt.3&bas=lte.${new Date(now + 2 * 6e4).toISOString()}&bit=gte.${new Date(now).toISOString()}&select=*&order=bas.asc&limit=3`) || []; /* API sınırı: 20 dakikada 3 davet */
  const dav: any[] = [];
  for (const t of A) {
    try { const dil = blokOf(Object.entries(await izKutular()).find(([, k]) => k === t.kutu)?.[0] || "") === "YD2" ? "en" : "fr"; /* TOPLANTI-BOT-DIL: MKB (YD2, İngiltere/Almanya) İngilizce, MN ve info@ Fransızca */
      const d = await ff(`mutation($l:String!,$t:String,$g:String){addToLiveMeeting(meeting_link:$l,title:$t,language:$g){success message}}`, { l: jUrl(t.join_url), t: t.konu, g: dil });
      await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ durum: d?.addToLiveMeeting?.success ? "davet_edildi" : "davet_hata", mesaj: d?.addToLiveMeeting?.message || null, deneme: t.deneme + 1, updated_at: new Date().toISOString() }) }); dav.push({ konu: t.konu, ok: d?.addToLiveMeeting?.success });
    } catch (e) { await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ durum: "davet_hata", mesaj: String(e).slice(0, 300), deneme: t.deneme + 1, updated_at: new Date().toISOString() }) }); dav.push({ konu: t.konu, hata: String(e).slice(0, 120) });
      if (t.deneme + 1 >= 3 || /limit|quota|plan|upgrade|credit/i.test(String(e))) await dikkat(/limit|quota|plan|upgrade|credit/i.test(String(e)) ? "ff-kota" : `davet-hata-${t.join_url.slice(-24)}`, `Fireflies botu «${t.konu}» toplantısına davet edilemedi: ${String(e).slice(0, 200)}`, "a) Fireflies ücretli plana geçilsin, b) müşteriden döküm istensin, c) gerek yok"); }
  }
  return { takvim: out.length, davet: dav };
}
/* 2) Biten toplantının Fireflies dökümünü al → tutanak_transkript */
async function al() {
  if (!FF()) return { atlandi: "FIREFLIES_API_KEY yok" };
  const A = await db(`toplanti_bot?tur=eq.musteri&durum=eq.davet_edildi&bit=lte.${new Date(Date.now() - 20 * 6e4).toISOString()}&select=*&order=bit.asc&limit=10`) || []; if (!A.length) return { bekleyen: 0 };
  const S = await satirlar(), K = await izKutular(), out: any[] = [];
  const fromDate = new Date(new Date(A[0].bas).getTime() - 36e5).toISOString();
  const d = await ff(`query($f:DateTime){transcripts(fromDate:$f,limit:50){id title date meeting_link sentences{speaker_name text}}}`, { f: fromDate });
  const T = d?.transcripts || [], esit = (a: string, b: string) => String(a || "").split("?")[0].replace(/\/+$/, "") === String(b || "").split("?")[0].replace(/\/+$/, "");
  for (const t of A) {
    const f = T.find((x: any) => esit(x.meeting_link, jUrl(t.join_url))) || T.find((x: any) => x.title === t.konu && Math.abs(+x.date - new Date(t.bas).getTime()) < 2 * 36e5);
    if (!f) { if (Date.now() - new Date(t.bit).getTime() > 2 * 864e5) { await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ durum: "dokum_yok", mesaj: "2 gün içinde Fireflies dökümü gelmedi (bot bekleme odasında kalmış ya da alınmamış olabilir)", updated_at: new Date().toISOString() }) });
        if (!String(t.kontrol_sonuc || "").startsWith(TUTANAK_ISTENDI)) await dikkat(`dokum-yok-${t.join_url.slice(-24)}`, `Fireflies botu «${t.konu}» (${String(t.bas).slice(0, 16).replace("T", " ")} UTC, düzenleyen ${t.duzenleyen}) toplantısının dökümünü getirmedi.`, "a) Müşteriden döküm istensin, MN forma yüklesin; b) bu toplantı için gerek yok"); }
      out.push({ konu: t.konu, durum: "döküm bekleniyor" }); continue; }
    if (!f.sentences?.length) { out.push({ konu: t.konu, durum: "işleniyor" }); continue; }
    const metin = (() => { const L: string[] = []; let son = ""; for (const s of f.sentences) { const k = s.speaker_name || ""; if (k && k === son && L.length) L[L.length - 1] += " " + s.text; else { L.push(k ? `${k}: ${s.text}` : s.text); son = k; } } return L.join("\n"); })();
    const karsi = (t.katilimcilar || []).filter((a: string) => a && !/@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk)$/.test(a));
    const blok = blokOf(Object.entries(K).find(([, k]) => k === t.kutu)?.[0] || "YD1");
    const s = (t.satir_id ? S.find((x) => x.id === t.satir_id) : null) || await eslestirY(S, karsi, t.konu || "", t.bas, blok, t.duzenleyen);
    const ins = await db(`tutanak_transkript`, { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ blok: s?.blok || blok, satir_id: s?.id || null, tur: "satis", toplanti_tarihi: String(t.bas).slice(0, 10), dosya_yolu: `fireflies:${f.id}`, dosya_adi: `Teams (Fireflies): ${t.konu || "toplantı"}`, boyut: metin.length, yukleyen_kod: "Claude", durum: s ? "bekliyor" : "uyari", mesaj: s ? null : "Proje eşleşmedi (Fireflies dökümü)", metin, cozuldu_at: new Date().toISOString() }) });
    await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ durum: "alindi", ff_id: f.id, transkript_id: ins?.[0]?.id || null, updated_at: new Date().toISOString() }) });
    if (!s) await dikkat(`eslesmedi-${f.id}`, `Fireflies dökümü projeye eşleşmedi: «${t.konu}» (${String(t.bas).slice(0, 10)}, ${t.kutu}; düzenleyen ${t.duzenleyen}).`, "Hangi projeye bağlansın? a) YD satırı numarasını yazın, b) proje dışı, tutanak yazılmasın");
    out.push({ konu: t.konu, yd: s?.id || null, durum: "alındı" });
  }
  return out;
}

/* TOPLANTI-HATIRLAT-KONTROL (21.12.2026, Melih): toplantıdan önce kişiye kural hatırlatması; bittikten sonra döküm alınmış mı kontrol → claude_dikkat */
const HITAP: Record<string, string> = { MN: "Mustafa Bey,", MKB: "Melike Hanım,", AK: "Ali Bey," };
async function hatirlat() {
  const now = Date.now(), A = await db(`toplanti_bot?hatirlatma_at=is.null&iptal=is.false&bas=gte.${new Date(now).toISOString()}&bas=lte.${new Date(now + 75 * 6e4).toISOString()}&select=*`) || [];
  if (!A.length) return 0; const K = await db(`kisiler?kod=in.(MN,MKB,AK)&select=kod,email`) || []; let n = 0;
  for (const t of A) {
    const kod = K.find((k: any) => String(k.email).toLowerCase() === t.kutu)?.kod, saat = new Date(t.bas).toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
    const md = t.tur === "biz"
      ? ["Toplantı başında «Kaydet ve dökümü al › Dökümü başlat» seçilmesini rica ederim (döküm başlatılmazsa tutanak çıkmaz).", "Katılımcılara kayıt alındığının söylenmesini rica ederim."]
      : ["Toplantıya bu hesapla (davetin geldiği takvimden) katılınmasını rica ederim; başka hesapla katılınırsa döküm alınamaz.", "«Fireflies.ai Notetaker» bekleme odasında kalırsa müşteriden içeri alınmasını istemenizi rica ederim.", "Katılımcılara kayıt alındığının söylenmesini rica ederim."];
    const html = `${HITAP[kod || ""] ? `<p>${HITAP[kod || ""]}</p>` : ""}<p>Bugün ${saat} «${String(t.konu || "").replace(/</g, "&lt;")}» Teams toplantısı için:</p><ol>${md.map((x) => `<li>${x}</li>`).join("")}</ol><p>Melih Bilgili</p>`;
    const r = await fetch(`${URL}/functions/v1/arbor-mail`, { method: "POST", headers: H, body: JSON.stringify({ to: t.kutu, subject: `Toplantı hatırlatması — ${t.konu || ""} (${saat})`, html }) });
    await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ hatirlatma_at: new Date().toISOString(), ...(r.ok ? {} : { mesaj: "hatırlatma maili gitmedi " + r.status }) }) }); if (r.ok) n++;
  }
  return n;
}
const GUID: Record<string, string> = {};
async function guidAl(e: string) { /* GRAPH-GUID: uygulamada User.Read yok → graph_kullanici tablosu */ const k = String(e || "").toLowerCase(); if (GUID[k]) return GUID[k];
  const r = (await db(`graph_kullanici?email=eq.${encodeURIComponent(k)}&select=guid`))?.[0]; if (r?.guid) return (GUID[k] = r.guid);
  return (GUID[k] = (await g(`/users/${k}?$select=id`)).id); }
/* TOPLANTI-DUZENLEYEN-OID (23.12.2026): toplantı ve döküm yalnız DÜZENLEYENİN kimliğiyle okunur (yoksa 403 3003). Düzenleyen, bağlantının context'indeki Oid'den alınır; takvim dışı toplantıda t.duzenleyen katılımcı kutusu olabiliyor. */
const oidOf = (ju: string) => { let x = String(ju || ""); try { x = decodeURIComponent(x); } catch (_e) { /* ham */ } const t = /"Tid"\s*:\s*"([0-9a-f-]{36})"/i.exec(x), o = /"Oid"\s*:\s*"([0-9a-f-]{36})"/i.exec(x); return o && (!t || t[1].toLowerCase() === TEN.toLowerCase()) ? o[1] : ""; };
/* CAGRI-DOKUM (23.12.2026): takvimde olmayan toplantının dökümünü toplanti-dokum almaz (takvim tarar); burada alınır. */
async function cagriDokum(t: any, u: string, mid: string, L: any[], kuru: boolean) {
  const out: any[] = [];
  for (const x of L) { const yol = `graph:${mid}/${x.id}`;
    if ((await db(`tutanak_transkript?dosya_yolu=eq.${encodeURIComponent(yol)}&select=id`))?.length) { out.push("zaten alındı"); continue; }
    const f = await fetch(`https://graph.microsoft.com/v1.0/users/${u}/onlineMeetings/${mid}/transcripts/${x.id}/content?$format=text/vtt`, { headers: { Authorization: "Bearer " + (await gtok()) } }); if (!f.ok) { out.push("okunamadı " + f.status); continue; }
    const S0: string[] = []; let son = ""; for (const sat of (await f.text()).split(/\r?\n/)) { const s = sat.trim(); if (!s || s === "WEBVTT" || /-->/.test(s) || /^\d+$/.test(s) || /^NOTE\b/.test(s)) continue; const m = /^<v\s+([^>]+)>([\s\S]*?)(<\/v>)?$/.exec(s), k = m ? m[1].trim() : "", y = (m ? m[2] : s).replace(/<[^>]+>/g, "").trim(); if (!y) continue; if (k && k === son && S0.length) S0[S0.length - 1] += " " + y; else { S0.push(k ? `${k}: ${y}` : y); son = k; } }
    const metin = S0.join("\n"); if (kuru) { out.push({ uzunluk: metin.length }); continue; }
    await db(`tutanak_transkript`, { method: "POST", body: JSON.stringify({ blok: t.blok, satir_id: t.satir_id || null, tur: "satis", toplanti_tarihi: String(t.bas).slice(0, 10), dosya_yolu: yol, dosya_adi: `Teams: ${t.konu || "toplantı"}`, boyut: metin.length, yukleyen_kod: "Claude", durum: t.satir_id ? "bekliyor" : "uyari", mesaj: t.satir_id ? null : "Proje eşleşmedi (takvim dışı toplantı)", metin, cozuldu_at: new Date().toISOString() }) }); out.push("alındı"); }
  return out;
}
/* TOPLANTI-TUTANAK-ISTE (31.12.2026, Melih «1a»): müşteri toplantısına hiçbir Arbor hesabı Teams'te katılmamışsa (yüz yüze, şantiye, telefon) toplantının sorumlusundan (takvimi olan kişi) kendi yazacağı tutanak istenir. true = katılım kaydı var, false = yok, null = bakılamadı (eski yol) */
const TUTANAK_ISTENDI = "Teams katılım kaydı yok; tutanak sorumlusundan istendi";
const TZ: Record<string, [string, string]> = { AK: ["Europe/London", "İngiltere saati"], MN: ["Europe/Paris", "Fransa saati"], MKB: ["Europe/Istanbul", "Türkiye saati"] };
async function katilimVar(t: any): Promise<boolean | null> {
  try {
    const K = await izKutular(), biz = new Set<string>(); for (const k of Object.values(K)) biz.add(await guidAl(k));
    const kutuId = await guidAl(t.kutu), a = Date.parse(t.bas), b = Date.parse(t.bit), an = lAnah(t.join_url);
    let url: string | null = `/communications/callRecords?$filter=${encodeURIComponent(`startDateTime ge ${new Date(a - 2 * 36e5).toISOString()} and startDateTime lt ${new Date(b + 2 * 36e5).toISOString()}`)}`, sayfa = 0;
    while (url) { if (++sayfa > 10) return null; const r: any = await g(url);
      for (const c of r.value || []) {
        if (c.joinWebUrl && lAnah(c.joinWebUrl) === an) return true;
        if (Date.parse(c.endDateTime) < a - 15 * 6e4 || Date.parse(c.startDateTime) > b + 15 * 6e4 || Date.parse(c.endDateTime) - Date.parse(c.startDateTime) < 3 * 6e4) continue;
        if (c.joinWebUrl && biz.has(c.organizer_v2?.identity?.user?.id)) continue; /* kendi iç toplantımız */
        const P: any = await g(`/communications/callRecords/${c.id}/participants_v2`);
        if ((P.value || []).some((p: any) => (p.identity?.user?.id || p.id) === kutuId)) return true;
      }
      url = r["@odata.nextLink"] || null; }
    return false;
  } catch (_e) { return null; }
}
async function tutanakIste(t: any, kuru = false): Promise<any> {
  const K = await db(`kisiler?kod=in.(MN,MKB,AK)&aktif=is.true&select=kod,email`) || [];
  const kisi = K.find((k: any) => String(k.email).toLowerCase() === t.kutu) || K.find((k: any) => k.kod === (t.blok === "YD2" ? "MKB" : "MN")); if (!kisi?.email) return null;
  const [tz, tzAd] = TZ[kisi.kod], d = new Date(t.bas), gun = d.toLocaleDateString("tr-TR", { timeZone: tz, day: "2-digit", month: "2-digit", year: "numeric" }), saat = d.toLocaleTimeString("tr-TR", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  const pr = t.satir_id ? (await db(`satis_yd_akis?id=eq.${t.satir_id}&select=proje`))?.[0]?.proje : t.proje, e = (x: string) => String(x || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const subject = `Toplantı tutanağı – ${pr || t.konu || "müşteri toplantısı"}, ${gun}`;
  const html = `<p>${HITAP[kisi.kod]}</p><p>${gun} saat ${saat} (${tzAd}) «${e(t.konu)}» toplantısının Teams kaydı bulunmadığından tutanağı otomatik hazırlanamadı.</p><p>Toplantı yapıldıysa tutanağını bilgisayarda yazıp bu maile cevap olarak göndermenizi rica ederim. Tutanakta şunlar yer alsın:</p><ul><li>Toplantının yeri ve katılanlar</li><li>Görüşülen konular ve alınan kararlar</li><li>Yapılacak işler, sorumluları ve tarihleri</li></ul><p>Toplantı yapılmadıysa bunu yazmanız yeterlidir.</p><p>Melih Bilgili</p>`;
  if (kuru) return { to: kisi.email, subject, html };
  const r = await fetch(`${URL}/functions/v1/arbor-mail`, { method: "POST", headers: H, body: JSON.stringify({ to: kisi.email, subject, html }) }); return r.ok ? { to: kisi.email } : null;
}
async function kontrol() {
  const now = Date.now(), A = await db(`toplanti_bot?kontrol_at=is.null&iptal=is.false&bit=lte.${new Date(now - 4 * 36e5).toISOString()}&bit=gte.${new Date(now - 7 * 864e5).toISOString()}&select=*&limit=10`) || [];
  const out: any[] = [];
  for (const t of A) {
    let ok = false, neden = "";
    if (t.tur === "biz") {
      try { const u = oidOf(t.join_url) || await guidAl(t.duzenleyen);
        const om: any = await g(`/users/${u}/onlineMeetings?$filter=${encodeURIComponent(`JoinWebUrl eq '${jUrl(t.join_url)}'`)}`); const mt = om.value?.[0];
        const tr: any = mt ? await g(`/users/${u}/onlineMeetings/${mt.id}/transcripts`) : { value: [] }; ok = (tr.value || []).length > 0; if (!ok) neden = "Teams dökümü başlatılmamış"; else if (t.kaynak === "cagri") await cagriDokum(t, u, mt.id, tr.value, false);
      } catch (e) { neden = "kontrol edilemedi: " + String(e).slice(0, 120); }
    } else { ok = t.durum === "alindi"; if (!ok) neden = t.durum === "gerekmez" ? "takvim dışı toplantı/arama, döküm otomatik alınamadı" : t.durum === "davet_hata" ? "bot davet edilemedi" : t.durum === "bekliyor" ? "bot davet edilmedi" : "bot döküm getirmedi (bekleme odasında kalmış ya da başka hesapla katılınmış olabilir)"; }
    await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ kontrol_at: new Date().toISOString(), kontrol_sonuc: ok ? "tamam" : neden }) });
    if (!ok && t.yuklendi_at) ok = true; /* elle yüklenmiş */
    if (!ok && t.tur === "musteri" && t.kaynak !== "cagri" && (await katilimVar(t)) === false && await tutanakIste(t)) {
      neden = TUTANAK_ISTENDI; const at = new Date().toISOString();
      await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ kontrol_sonuc: neden, yukleme_istendi_at: at }) });
      out.push({ konu: t.konu, ok, neden }); continue; }
    if (!ok) { /* TOPLANTI-DOKUM-YUKLE (Melih «a»): kişi dökümü müşteriden alıp YD satış formuna yükler; yüklenene kadar formda «🎙 n g» */
      const K2 = await db(`kisiler?kod=in.(MN,MKB)&select=kod,email`) || []; /* TOPLANTI-YUKLE-SATIS (Melih 21.12): yükleme maili projenin bloğuna göre YD1 → MN, YD2 → MKB; proje yoksa kutu MN/MKB ise ona, değilse yalnız Melih'e madde */
      const sb = t.satir_id ? ((await db(`satis_yd_akis?id=eq.${t.satir_id}&select=blok`))?.[0]?.blok || t.blok) : null;
      const alici = sb ? K2.find((k: any) => k.kod === (sb === "YD2" ? "MKB" : "MN")) : K2.find((k: any) => String(k.email).toLowerCase() === t.kutu);
      const kod = alici?.kod;
      const tarih = new Date(t.bas).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
      const html = `${HITAP[kod || ""] ? `<p>${HITAP[kod || ""]}</p>` : ""}<p>${tarih} «${String(t.konu || "").replace(/</g, "&lt;")}» toplantısının dökümü alınamadı (${neden}).</p><p>Dökümün müşteriden istenip YD satış formunda ilgili projeye yüklenmesini rica ederim.</p><p>Melih Bilgili</p>`;
      if (alici?.email) await fetch(`${URL}/functions/v1/arbor-mail`, { method: "POST", headers: H, body: JSON.stringify({ to: alici.email, subject: `Toplantı dökümü — ${t.konu || ""}`, html }) }).catch(() => null);
      await db(`toplanti_bot?join_url=eq.${encodeURIComponent(t.join_url)}`, { method: "PATCH", body: JSON.stringify({ yukleme_istendi_at: new Date().toISOString() }) });
      if (!t.satir_id || !alici) await dikkat(`eslesmedi-top-${t.join_url.slice(-24)}`, `«${t.konu}» (${tarih}, ${t.kutu}) toplantısının dökümü yok (${neden}) ve toplantı bir YD projesine eşleşmedi; formda yalnız üst bantta «projesi belirsiz» diye görünüyor.`, "Hangi projeye bağlansın? a) YD satırı numarasını yazın, b) proje dışı, takip etme"); }
    out.push({ konu: t.konu, ok, neden });
  }
  if (FF()) { try { const d = await ff(`query{user{num_transcripts minutes_consumed}}`, {}); const n = +d?.user?.num_transcripts || 0; /* FF-KOTA-UYARI: ücretsiz plan 3 toplantı */
      if (n >= 2) await dikkat("ff-kota", `Fireflies ücretsiz plan: ${n} toplantı kullanıldı (sınır 3).${n >= 3 ? " Ücretsiz hak BİTTİ; bot artık döküm almaz." : ""}`, "a) Fireflies ücretli plana geçilsin, b) bot kapatılsın, müşteri toplantılarında döküm elle istensin"); } catch (_e) { /* sonraki çalışma */ } }
  return out;
}

/* CALLRECORDS-TAKIP (21.12.2026, Melih; Prodes CallRecords.Read.All verdi): takvimde olmayan Teams toplantı/aramaları (bağlantıyla katılım, Şimdi toplan, arama). Prodes isteği: yalnız MN/MKB/info@ verisi işlenir (participants_v2 filtresi). Dış katılımcısı olmayan iç görüşmeler ve 5 dk altı atlanır. */
const TANI: any[] = [];
async function cagriKayit(kuru: boolean, gun = 2) {
  TANI.length = 0;
  const K = await izKutular(), S = await satirlar(), out: any[] = [], since = new Date(Date.now() - gun * 864e5).toISOString();
  const IDK: Record<string, [string, string]> = {}; for (const [bl0, kutu] of Object.entries(K)) { try { IDK[await guidAl(kutu)] = [bl0, kutu]; } catch (_e) { /* atla */ } }
  /* participants_v2 filtresi uygulama izniyle 403 veriyor → tarihle listele, katılımcıyı kodda süz (yalnız bu üç kullanıcı işlenir) */
  let url: string | null = `/communications/callRecords?$filter=${encodeURIComponent(`startDateTime ge ${since}`)}`; let sayfa = 0, bak = 0;
  while (url && sayfa < 10) { sayfa++;
    let r: any; try { r = await g(url); } catch (e) { out.push({ hata: String(e).slice(0, 300) }); break; }
    for (const c of r.value || []) { bak++;
      const sure = (new Date(c.endDateTime).getTime() - new Date(c.startDateTime).getTime()) / 6e4;
      const ju = c.joinWebUrl ? oKey(c.joinWebUrl, c.startDateTime) : `callrecord:${c.id}`;
      let P: any[] = [], ph = ""; try { const pr: any = await g(`/communications/callRecords/${c.id}/participants_v2`); P = pr.value || []; } catch (e) { ph = String(e).slice(0, 120); }
      const tani = { id: c.id, tur: c.type, bas: c.startDateTime, sure: Math.round(sure * 10) / 10, toplanti: !!c.joinWebUrl, katilimci: P.map((p: any) => p.identity?.user?.displayName || p.identity?.guest?.displayName || p.identity?.phone?.id || "?"), hata: ph || undefined };
      if (kuru) TANI.push(tani);
      if (!(sure >= 3)) continue; /* 3 dk altı (yanlış arama, deneme) atlanır */
      if ((await db(`toplanti_bot?join_url=eq.${encodeURIComponent(ju)}&select=join_url`))?.[0]) continue;
      if (c.joinWebUrl) { const g0 = String(c.startDateTime).slice(0, 10), yak = (await db(`toplanti_bot?bas=gte.${new Date(Date.parse(c.startDateTime) - 864e5).toISOString()}&bas=lte.${new Date(Date.parse(c.startDateTime) + 864e5).toISOString()}&select=join_url`)) || []; if (yak.some((x: any) => lAnah(x.join_url) === lAnah(c.joinWebUrl) && String(x.join_url).split("#")[1] === g0)) continue; }
      const biz0 = P.map((p: any) => p.identity?.user?.id || p.id).find((id: string) => IDK[id]) || [c.organizer_v2?.identity?.user?.id].find((id: string) => id && IDK[id]); if (!biz0) continue;
      const [bl0, kutu] = IDK[biz0];
      const dis = P.filter((p: any) => { const u = p.identity?.user || {}; return !IDK[u.id || p.id]; }); /* Melih 21.12: dış katılımcı şartı yok — bu üç kullanıcı dışındaki herkes «karşı taraf» */
      const orgT = c.organizer_v2?.identity?.user?.tenantId, biz = !orgT || orgT === TEN;
      const adlar = dis.map((p: any) => p.identity?.user?.displayName || p.identity?.guest?.displayName || p.identity?.phone?.displayName || "").filter(Boolean);
      const bl = blokOf(bl0);
      let ev: any = null; /* aynı toplantı üç takvimden birinde varsa konu/katılımcı oradan (ör. MN'nin davetine info@ ile katılım) */
      if (c.joinWebUrl) { const an = lAnah(c.joinWebUrl), a0 = new Date(Date.parse(c.startDateTime) - 3 * 36e5).toISOString(), a1 = new Date(Date.parse(c.startDateTime) + 3 * 36e5).toISOString();
        for (const k2 of Object.values(K)) { try { const cv: any = await g(`/users/${k2}/calendarView?startDateTime=${a0}&endDateTime=${a1}&$select=subject,onlineMeeting,attendees,organizer`); ev = (cv.value || []).find((e: any) => e.onlineMeeting?.joinUrl && lAnah(e.onlineMeeting.joinUrl) === an); if (ev) break; } catch (_e) { /* atla */ } } }
      const kat = ev ? (ev.attendees || []).map(adr).filter((a: string) => a && !/@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk)$/.test(a)) : [];
      const sr = ev ? await eslestirY(S, kat, ev.subject || "", c.startDateTime, bl, adr(ev.organizer)) : adEsles(S, adlar.join(" "), c.startDateTime, bl);
      const row = { join_url: ju, kaynak: "cagri", kutu, konu: ev?.subject ? `${ev.subject} (takvim dışı katılım)` : `(takvim dışı) ${c.joinWebUrl ? "Teams toplantısı" : "Teams araması"} — ${adlar.slice(0, 4).join(", ") || "katılımcı"}`, bas: c.startDateTime, bit: c.endDateTime, duzenleyen: biz ? kutu : (c.organizer_v2?.identity?.user?.displayName || "dış"), katilimcilar: adlar, tur: biz && c.joinWebUrl ? "biz" : "musteri", durum: "gerekmez", satir_id: sr?.id || null, blok: sr?.blok || bl, hatirlatma_at: c.startDateTime, mesaj: "kaynak: callRecord " + c.id };
      out.push({ kutu, konu: row.konu, bas: row.bas, sure: Math.round(sure), yd: row.satir_id });
      if (!kuru) await db(`toplanti_bot?on_conflict=join_url`, { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify(row) });
    }
    url = r["@odata.nextLink"] || null;
  }
  return { bakilan: bak, eklenen: out, ...(kuru ? { kayitlar: TANI } : {}) };
}

/* TOPLANTI-MAIL-LINK (21.12.2026, Melih): MN/MKB/info@ maillerinde (gelen+giden) Teams bağlantısı → toplantı saati Claude ile çıkarılır → toplanti_bot (bot, hatırlatma, kontrol, «🎙»). Saat bulunamazsa kişiye «daveti takvime ekleyiniz» maili. */
const TLINK = /https:\/\/teams\.(?:microsoft|live)\.com\/(?:l\/meetup-join\/[^\s"'<>]+|meet\/[^\s"'<>]+)/gi;
const lAnah = (u: string) => { let x = String(u || ""); try { x = decodeURIComponent(decodeURIComponent(x)); } catch (_e) { /* ham */ } x = x.replace(/&amp;/g, "&").toLowerCase(); const m = /19:meeting_[^@\/]+@thread\.v2/.exec(x) || /\/meet\/(\d+)/.exec(x); return m ? m[0] : x.split("?")[0]; };
const ANTH = (k: string) => ({ ["x-api-" + "key"]: k, "anthropic-version": "2023-06-01", "content-type": "application/json" });
async function saatCikar(konu: string, metin: string, gelis: string) {
  const KEY = Deno.env.get("ANTHROPIC_API_KEY"); if (!KEY) return null;
  const p = `Aşağıdaki mailde bir Teams toplantı bağlantısı var. Toplantının başlangıç zamanını bul. Mail ${gelis} (UTC) tarihinde gönderildi; «yarın», «lundi», «14h» gibi göreli ifadeleri bu tarihe göre çöz. Saat dilimi belirtilmemişse Fransa için Europe/Paris, Türkiye için Europe/Istanbul, İngiltere için Europe/London varsay. Saat yazmıyorsa bulma.\nKonu: ${konu}\nMetin: ${metin.slice(0, 3500)}\n\nYalnız JSON döndür: {"bas":"<ISO 8601, UTC, Z ile>"|null,"sure_dk":<sayı|null>,"guven":"yuksek"|"dusuk"}`;
  try { const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: ANTH(KEY), body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 400, messages: [{ role: "user", content: p }] }) });
    if (!r.ok) return null; const o = await r.json(); const t = (o.content || []).map((c: any) => c.text || "").join(""); return JSON.parse((t.match(/\{[\s\S]*\}/) || ["{}"])[0]); } catch (_e) { return null; }
}
async function mailTara(kuru = false, gun = 0) {
  const K = await izKutular(), S = await satirlar(), out: any[] = [];
  const ST = await db(`toplanti_mail_tarama?select=kutu,son`) || [];
  const mevcut = new Set(((await db(`toplanti_bot?bas=gte.${new Date(Date.now() - 90 * 864e5).toISOString()}&select=join_url`)) || []).map((x: any) => lAnah(x.join_url)));
  for (const [bl0, kutu] of Object.entries(K)) {
    const son = gun ? new Date(Date.now() - gun * 864e5).toISOString() : ((ST.find((x: any) => x.kutu === kutu) || {}).son || new Date(Date.now() - 864e5).toISOString());
    let enSon = son, url: string | null = `/users/${kutu}/messages?$filter=receivedDateTime gt ${new Date(son).toISOString()}&$orderby=receivedDateTime asc&$top=50&$select=id,subject,receivedDateTime,from,toRecipients,ccRecipients,body`, sayfa = 0;
    try {
      while (url && sayfa < 4) { sayfa++; const r: any = await g(url, { headers: { Prefer: 'outlook.body-content-type="text"' } });
        for (const m of r.value || []) {
          if (m.receivedDateTime > enSon) enSon = m.receivedDateTime;
          if (/eventMessage/i.test(String(m["@odata.type"] || ""))) continue; /* toplantı daveti: takvim taraması saatiyle yakalar */
          const govde = String(m.body?.content || ""), L0 = [...new Set((govde.match(TLINK) || []))]; if (!L0.length) continue;
          const L = [L0.find((x) => /meetup-join/i.test(x)) || L0[0]]; /* aynı toplantının kısa (/meet/) ve uzun biçimi: tek kayıt, uzun biçim (takvimle eşleşir) */
          for (const ln of L) { const an = lAnah(ln); if (mevcut.has(an)) continue; mevcut.add(an);
            const z = await saatCikar(m.subject || "", govde, m.receivedDateTime);
            const kim = [adr(m.from), ...(m.toRecipients || []).map(adr), ...(m.ccRecipients || []).map(adr)].filter((a: string) => a && !/@(arbor\.com\.tr|arborfenetres\.fr|arborwindows\.co\.uk)$/.test(a));
            const bl = blokOf(bl0);
            const yz = (await db(`tk_yazisma?graph_id=eq.${encodeURIComponent(m.id)}&select=yd_satir_id&limit=1`))?.[0];
            const sr = (yz ? S.find((x) => x.id === yz.yd_satir_id) : null) || await eslestirY(S, kim, m.subject || "", m.receivedDateTime, bl, adr(m.from));
            const bas = z?.bas && !isNaN(Date.parse(z.bas)) ? new Date(z.bas).toISOString() : null;
            const kayit: any = { kutu, konu: m.subject, link: ln.slice(0, 80), bas, guven: z?.guven || null, yd: sr?.id || null }; out.push(kayit);
            if (kuru) continue;
            if (bas) { const bit = new Date(Date.parse(bas) + (+z.sure_dk || 60) * 6e4).toISOString();
              await db(`toplanti_bot?on_conflict=join_url`, { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ join_url: oKey(ln, bas), kaynak: "mail", mail_id: m.id, kutu, konu: m.subject, bas, bit, duzenleyen: adr(m.from), katilimcilar: kim, tur: "musteri", satir_id: sr?.id || null, blok: sr?.blok || bl, mesaj: `mailden (saat ${z?.guven || "?"} güven)`, ...(Date.parse(bit) < Date.now() ? { durum: "gerekmez", hatirlatma_at: new Date().toISOString() } : {}) }) });
            } else if (Date.now() - Date.parse(m.receivedDateTime) < 3 * 864e5) { /* saat yok: kişi daveti takvime eklesin (takvim taraması saatiyle yakalar) */
              const K2 = await db(`kisiler?kod=in.(MN,MKB)&select=kod,email`) || [], kod = K2.find((k: any) => String(k.email).toLowerCase() === kutu)?.kod, hit = kod === "MN" ? "<p>Mustafa Bey,</p>" : kod === "MKB" ? "<p>Melike Hanım,</p>" : "";
              await fetch(`${URL}/functions/v1/arbor-mail`, { method: "POST", headers: H, body: JSON.stringify({ to: kutu, subject: `Teams bağlantısı — ${m.subject || ""}`, html: `${hit}<p>«${String(m.subject || "").replace(/</g, "&lt;")}» mailindeki Teams toplantısının saati bulunamadı. Toplantının bağlantısıyla birlikte takviminize eklenmesini rica ederim (dökümün alınması için gerekli).</p><p>Melih Bilgili</p>` }) }).catch(() => null);
              kayit.uyari = "saat yok → kişiye takvim maili"; }
          }
        }
        url = r["@odata.nextLink"] || null; }
      if (!kuru) await db(`toplanti_mail_tarama?on_conflict=kutu`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ kutu, son: enSon, guncelleme: new Date().toISOString(), son_hata: null }) });
    } catch (e) { out.push({ kutu, hata: String(e).slice(0, 200) }); if (!kuru) await db(`toplanti_mail_tarama?on_conflict=kutu`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ kutu, son_hata: String(e).slice(0, 300), guncelleme: new Date().toISOString() }) }).catch(() => {}); }
  }
  return out;
}
/* TOPLANTI-GERI (22.12.2026, Melih «b»): takip başlamadan önceki müşteri toplantılarını listeye alır; mail göndermez (yukleme_istendi_at dolu yazılır). {islem:"geri", gun, kuru} */
async function geri(gun: number, kuru: boolean) {
  const K = await izKutular(), bizim = new Set(Object.values(K)), S = await satirlar(), out: any[] = [], gor = new Set<string>();
  const var0 = new Set(((await db(`toplanti_bot?select=join_url`)) || []).map((x: any) => lAnah(x.join_url) + "#" + (String(x.join_url).split("#")[1] || "")));
  for (const [bl0, kutu] of Object.entries(K)) {
    let url: string | null = `/users/${kutu}/calendarView?startDateTime=${new Date(Date.now() - gun * 864e5).toISOString()}&endDateTime=${new Date().toISOString()}&$top=100&$select=subject,start,end,isOnlineMeeting,onlineMeeting,organizer,attendees,isCancelled,responseStatus`;
    while (url) { let r: any; try { r = await g(url, { headers: { Prefer: 'outlook.timezone="UTC"' } }); } catch (e) { out.push({ kutu, hata: String(e).slice(0, 200) }); break; }
      for (const ev of r.value || []) {
        const ju0 = ev.onlineMeeting?.joinUrl, bas = iso(ev.start), bit = iso(ev.end), org = adr(ev.organizer); if (!ev.isOnlineMeeting || !ju0 || !bas || !bit || Date.parse(bit) > Date.now()) continue;
        if (ev.isCancelled || ev.responseStatus?.response === "declined" || /^\s*(canceled|cancelled|annul)/i.test(ev.subject || "") || bizim.has(org)) continue;
        const an = lAnah(ju0) + "#" + bas.slice(0, 10); if (gor.has(an)) continue; gor.add(an);
        const kat = (ev.attendees || []).map(adr), bl = blokOf(bl0), sr = await eslestirY(S, kat, ev.subject || "", bas, bl, org), vardi = var0.has(an);
        out.push({ kutu, konu: ev.subject, bas, org, kat, yd: sr?.id || null, proje: sr?.proje || null, vardi });
        if (kuru || vardi) continue; const now = new Date().toISOString();
        await db(`toplanti_bot?on_conflict=join_url`, { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ join_url: oKey(ju0, bas), kaynak: "takvim", kutu, konu: ev.subject, bas, bit, duzenleyen: org, katilimcilar: kat, tur: "musteri", durum: "gerekmez", satir_id: sr?.id || null, blok: sr?.blok || bl, hatirlatma_at: now, kontrol_at: now, kontrol_sonuc: "takip başlamadan önceki toplantı", yukleme_istendi_at: now, mesaj: "TOPLANTI-GERI" }) });
      }
      url = r["@odata.nextLink"] || null; }
  }
  return out;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const kim = await kimlik(req); if (kim !== "sistem" && kim !== "int@arbor.com.tr") return j({ error: "yetkisiz" }, 401);
    const b = await req.json().catch(() => ({}));
    if (b.islem === "geri") return j({ ok: true, sonuc: await geri(Math.min(+b.gun || 30, 60), !!b.kuru) });
    if (b.islem === "mail") return j({ ok: true, sonuc: await mailTara(!!b.kuru, +b.gun || 0) });
    if (b.islem === "tutanak-kuru") { const L = await db(`toplanti_bot?tur=eq.musteri&bas=gte.${new Date(Date.now() - 14 * 864e5).toISOString()}&bit=lte.${new Date().toISOString()}&select=*`) || [], o: any[] = []; for (const t of L) o.push({ konu: t.konu, bas: t.bas, kaynak: t.kaynak, katilim: await katilimVar(t), mail: await tutanakIste(t, true) }); return j({ ok: true, sonuc: o }); }
    if (b.islem === "cagri") return j({ ok: true, sonuc: await cagriKayit(!!b.kuru, +b.gun || 2) });
    if (b.islem === "cagri-dokum") { const t = (await db(`toplanti_bot?join_url=eq.${encodeURIComponent(b.join_url || "")}&select=*`))?.[0]; if (!t) return j({ error: "kayıt yok" }, 404); const u = oidOf(t.join_url); const om: any = await g(`/users/${u}/onlineMeetings?$filter=${encodeURIComponent(`JoinWebUrl eq '${jUrl(t.join_url)}'`)}`), mt = om.value?.[0]; if (!mt) return j({ ok: true, durum: "toplantı bulunamadı" }); const tr: any = await g(`/users/${u}/onlineMeetings/${mt.id}/transcripts`); return j({ ok: true, konu: mt.subject || null, dokum: (tr.value || []).length, sonuc: await cagriDokum(t, u, mt.id, tr.value || [], !!b.kuru) }); }
    if (b.islem === "al") { const cg = await cagriKayit(false).catch((e) => [{ hata: String(e).slice(0, 200) }]); return j({ ok: true, sonuc: await al(), cagri: cg, kontrol: await kontrol() }); }
    const sn = await tara(!!b.kuru); const ml = b.kuru ? null : await mailTara(false).catch((e) => [{ hata: String(e).slice(0, 200) }]); return j({ ok: true, sonuc: sn, mail: ml, hatirlatma: b.kuru ? null : await hatirlat() });
  } catch (e) { return j({ error: String(e) }, 500); }
});

