#!/usr/bin/env python3
"""HATA-DEFTERI form denetimi (28.12.2026). Repo kökünde çalışır; sorun varsa 1 ile çıkar.
1) functions.invoke ile çağrılan her edge fonksiyonunun kaynağında x-client-info izni (AYK-CORS)
2) app altındaki .js dosyalarında sözdizimi (node --check)
3) onlem_isaretleri.json: daha önce düzeltilmiş hataların işareti dosyada duruyor mu (eski kopya üzerine yazılırsa yakalanır)
4) form_test.js: Teklif Hazırlama'nın saf işlevleri eski hatalı örneklerle çalıştırılır"""
import json, re, subprocess, sys
from pathlib import Path
K = Path('.'); hata = []; kaynaksiz = []
cagri = {}
for f in list(K.glob('app/**/*.js')) + list(K.glob('app/**/*.html')):
    for m in re.findall(r"functions\.invoke\(\s*['\"`]([a-z0-9_-]+)", f.read_text(encoding='utf-8', errors='replace')):
        cagri.setdefault(m, set()).add(str(f))
for ad, yer in sorted(cagri.items()):
    d = K / 'kod/edge_functions' / ad
    A = list(d.glob('*.ts')) if d.is_dir() else [p for p in K.glob('kod/edge_*.ts') if p.stem[5:].replace('_', '-') == ad]
    if not A: kaynaksiz.append(ad); continue
    t = '\n'.join(p.read_text(encoding='utf-8', errors='replace') for p in A)
    if 'x-client-info' not in t.lower() and not re.search(r"Allow-Headers['\"]?\s*[:,]\s*['\"]\*", t):
        hata.append(f'CORS: {ad} kaynağında x-client-info yok (çağıran: {", ".join(sorted(yer))})')
for f in K.glob('app/**/*.js'):
    r = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
    if r.returncode: hata.append(f'JS: {f}: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "hata"}')
I = Path(__file__).parent
for dosya, isaretler in json.loads((I / 'onlem_isaretleri.json').read_text(encoding='utf-8')).items():
    t = (K / dosya).read_text(encoding='utf-8', errors='replace') if (K / dosya).exists() else ''
    for i in isaretler:
        if i not in t: hata.append(f'ÖNLEM KAYIP: {dosya} içinde «{i}» yok')
# 5) FORM-YENILIK-HEPSI (30.12.2026, Melih): değişiklik penceresi her formda çıkar; yeni form ortak betik ve ARB_ACTIVE olmadan yayınlanmaz (cam yalnız Melih'e açık)
for f in K.glob('app/*/index.html'):
    if f.parent.name in ('blueprint', 'tk-pdf', 'gayrimenkul', 'cam'): continue
    t = f.read_text(encoding='utf-8', errors='replace')
    if not re.search(r'<script src="\.\./form_linkler\.js', t) or not re.search(r'\bARB_ACTIVE\s*=', t): hata.append(f'FORM-YENILIK: {f} değişiklik penceresini göstermez (form_linkler.js ya da ARB_ACTIVE yok)')
# 7) YATAY-KAYDIR (31.12.2026, Melih): ekrana sığmayan her sayfa yatay kaydırılabilir (ortak betik ya da sayfadaki stil; hiçbir sayfa !important ile kapatmaz)
for f in list(K.glob('app/*/index.html')) + [K / 'app/index.html', K / 'anket/index.html']:
    if f.parent.name == 'tk-pdf': continue
    t = f.read_text(encoding='utf-8', errors='replace')
    if 'id="yatay-kaydir"' not in t and not re.search(r'<script src="\.\./form_linkler\.js', t): hata.append(f'YATAY-KAYDIR: {f} yatay kaydırma kuralını yüklemiyor')
    if re.search(r'(?:^|[}\s,;])(?:html|body)\s*(?:,\s*(?:html|body)\s*)?\{[^}]*overflow(?:-x)?\s*:\s*(?:hidden|clip)\s*!important', t): hata.append(f'YATAY-KAYDIR: {f} yatay kaydırmayı !important ile kapatıyor')
# 6) DAP-PDF (31.12.2026, Melih): İngiltere müşterisine giden hazır PDF şablonlarında «DAP» geçmez (yalnız form metnine bakmak yetmedi)
try:
    import pymupdf
    for ad in ('price_offer_en.pdf', 'process_stages_en.pdf'):
        P = sorted((K / 'app/soum/sablon').glob(ad + '.p*'), key=lambda p: int(p.suffix[2:]))
        for i, s in enumerate(pymupdf.open(stream=b''.join(p.read_bytes() for p in P), filetype='pdf')):
            if re.search(r'\bDAP\b', s.get_text()): hata.append(f'DAP-PDF: {ad} s.{i+1} içinde «DAP» var')
except ImportError: hata.append('DAP-PDF: pymupdf yok (pip install --break-system-packages pymupdf)')
r = subprocess.run(['node', str(I / 'form_test.js')], capture_output=True, text=True)
if r.returncode: hata.append('FORM TEST: ' + (r.stdout + r.stderr).strip()[:600])
if kaynaksiz: print('KAYNAĞI REPODA YOK (get_edge_function ile bakılır):', ', '.join(kaynaksiz))
print("FORM-YENILIK: yayından sonra select form_yenilik_ekle('{<yol>/}', '<başlık>', array['<madde>'], null, '<commit>'); form değişikliği için kimseye mail atılmaz.")
print('\n'.join(hata) or 'TEMİZ'); sys.exit(bool(hata))
