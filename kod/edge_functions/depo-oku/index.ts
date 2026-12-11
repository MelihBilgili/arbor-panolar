// depo-oku (11.12.2026, Melih onayı «C» — DEPO-OKU): Supabase depodaki dosyayı public.depo_oku tablosuna yazar; Claude SQL ile inceler.
// Kapı: x-depo-key = sistem_anahtar 'depo_oku' (yalnız SQL'den net.http_post ile çağrılır).
// Mod: json | metin | pdf. pdf: parçalı dosya (.p0.., b.parcalar = parça boyutları) HTTP Range ile yalnız gereken kısımları okunur (büyük Pencad raporları).
const SB = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };
const url = (bucket: string, yol: string) => `${SB}/storage/v1/object/${bucket}/${yol.split("/").map(encodeURIComponent).join("/")}`;
const al = (bucket: string, yol: string, rng?: [number, number]) => fetch(url(bucket, yol), { headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, ...(rng ? { Range: `bytes=${rng[0]}-${rng[1] - 1}` } : {}) } });
Deno.serve(async (req) => {
  const j = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
  try {
    const a = await (await fetch(`${SB}/rest/v1/sistem_anahtar?select=deger&ad=eq.depo_oku`, { headers: H })).json();
    const key = req.headers.get("x-depo-key") || "";
    if (!key || !a?.[0] || a[0].deger !== key) return j({ ok: false, hata: "yetki yok" }, 401);
    const b = await req.json();
    const bucket = String(b.bucket || "soum-teklif"), yol = String(b.yol || ""), mod = String(b.mod || "json");
    const row: Record<string, unknown> = { bucket, yol };
    try {
      if (mod === "pdf") {
        const P: number[] = (b.parcalar || []).map(Number); const parcali = P.length > 0; const sizes = parcali ? P : [+b.boyut];
        const top = sizes.reduce((s, x) => s + x, 0);
        const oku = async (s: number, e: number) => { const out = new Uint8Array(e - s); let o = 0, base = 0;
          for (let i = 0; i < sizes.length && o < out.length; i++) { const ps = base, pe = base + sizes[i]; base = pe; const a1 = Math.max(s, ps), a2 = Math.min(e, pe); if (a1 >= a2) continue;
            const r = await al(bucket, parcali ? `${yol}.p${i}` : yol, [a1 - ps, a2 - ps]); if (!r.ok) throw new Error(`range ${r.status}`); const u = new Uint8Array(await r.arrayBuffer()); out.set(u, a1 - s); o += u.length; }
          return out; };
        const pdfjs = await import("https://esm.sh/pdfjs-dist@4.0.379/legacy/build/pdf.mjs");
        // deno-lint-ignore no-explicit-any
        (globalThis as any).pdfjsWorker = await import("https://esm.sh/pdfjs-dist@4.0.379/legacy/build/pdf.worker.mjs");
        const ilk = await oku(0, Math.min(top, 65536));
        const tr = new pdfjs.PDFDataRangeTransport(top, ilk);
        // deno-lint-ignore no-explicit-any
        (tr as any).requestDataRange = (s: number, e: number) => { oku(s, e).then((d) => tr.onDataRange(s, d)).catch((x) => console.error(x)); };
        const doc = await pdfjs.getDocument({ range: tr, rangeChunkSize: 262144, disableAutoFetch: true, disableStream: true, disableFontFace: true, isEvalSupported: false }).promise;
        const s1 = +b.sayfa1 || 1, s2 = Math.min(doc.numPages, +b.sayfa2 || doc.numPages); const sayfalar: unknown[] = [];
        for (let p = s1; p <= s2; p++) { const pg = await doc.getPage(p); const tc = await pg.getTextContent(); const vp = pg.getViewport({ scale: 1 });
          // deno-lint-ignore no-explicit-any
          sayfalar.push({ p, it: tc.items.filter((i: any) => String(i.str || "").trim()).map((i: any) => [Math.round(i.transform[4] * 10) / 10, Math.round((vp.height - i.transform[5]) * 10) / 10, i.str, Math.round((i.height || 0) * 10) / 10]) }); pg.cleanup(); }
        row.icerik = { sayfaSayisi: doc.numPages, sayfalar }; row.boyut = top;
      } else {
        const r = await al(bucket, yol); if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 300)}`);
        const t = await r.text(); row.boyut = t.length; if (mod === "json") row.icerik = JSON.parse(t); else row.metin = t;
      }
    } catch (e) { row.hata = String(e).slice(0, 1000); }
    const w = await fetch(`${SB}/rest/v1/depo_oku`, { method: "POST", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify(row) });
    return j({ ok: w.ok, st: w.status, t: w.ok ? "" : (await w.text()).slice(0, 300) });
  } catch (e) { return j({ ok: false, hata: String(e) }, 500); }
});
