#!/usr/bin/env python3
"""Haftalık fiyat güncellemesi.

app/sprites.js içindeki her parçanın Akakçe sayfasını yeniden okur, "güvenilir satıcı" fiyatını hesaplar,
önceki fiyatları (yaklaşık bir hafta önceki kayıt) SPR.pv olarak yazar ki Market sekmesi düşen/yükselenleri
gösterebilsin. Bitince: python3 make_manifest.py "..." ve git commit/push.

Kullanım:  python3 tools/fiyat_guncelle.py            (gerçek çalıştırma)
           python3 tools/fiyat_guncelle.py --dene 60  (yalnızca 60 ürün, dosya yazmaz)
Güvenlik: sayfaların %80'inden azı okunabilirse hiçbir şey yazmadan çıkar (site engellemiş olabilir).
"""
import json, os, sys, glob, datetime, tempfile, collections, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import akseller as A
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SP = os.path.join(ROOT, 'app', 'sprites.js'); FD = os.path.join(ROOT, 'fiyat')
AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
tr = lambda d: f'{d.day} {AY[d.month - 1]} {d.year}'
dene = int(sys.argv[sys.argv.index('--dene') + 1]) if '--dene' in sys.argv else 0
s = open(SP, encoding='utf8').read(); k = s.index('window.SPR=') + 11; S = json.loads(s[k:].rstrip().rstrip(';'))
today = datetime.date.today()
jobs = sorted({(S['akc'][v[0]], str(v[1])) for i, v in S['ak'].items() if i in S['px']})
if dene: jobs = jobs[::max(1, len(jobs) // dene)][:dene]
A.CACHE = os.environ.get('KASA_CACHE') or tempfile.mkdtemp(prefix='akf_'); os.makedirs(A.CACHE, exist_ok=True)  # KASA_CACHE verilirse yarıda kalan çalıştırma kaldığı yerden sürer
def w(j):
    try: return j[1], A.fetch(*j)
    except Exception: return j[1], None
with cf.ThreadPoolExecutor(4) as ex: got = dict(ex.map(w, jobs))
ok = sum(1 for v in got.values() if v)
print(f'{len(jobs)} sayfa, {ok} okundu')
if ok < len(jobs) * 0.8: sys.exit('DURDU: sayfaların %80\'inden azı okundu; hiçbir şey değiştirilmedi.')
old = {i: v[0] for i, v in S['px'].items()}
C = collections.Counter(); ch = collections.defaultdict(list)
for i, v in S['ak'].items():
    if i not in S['px']: continue
    d = got.get(str(v[1])); r = A.price(d) if d else None
    if not r: C['okunamadı'] += 1; continue
    pr, t, n = r; o = S['px'][i][0] * 10
    if o and not (0.4 <= pr / o <= 2.5): C['şüpheli (eski fiyat kaldı)'] += 1; continue
    S['px'][i] = [round(pr / 10), 1, n, t]; C['güncellendi'] += 1
for i, v in S['px'].items():
    if '--' in i and v[1]: ch[i.split('--')[0]].append(v[0])
for c, l in ch.items():
    if c in S['px']: S['px'][c] = [min(l), 1]
# karşılaştırma tabanı: 5 günden eski kayıtların en yenisi; yoksa en eski kayıt
snaps = sorted(glob.glob(os.path.join(FD, '20*.json'))); base = None
for f in snaps:
    d = datetime.date.fromisoformat(os.path.basename(f)[:10])
    if (today - d).days >= 5: base = (f, d)
if not base and snaps:
    f = snaps[0]; d = datetime.date.fromisoformat(os.path.basename(f)[:10])
    if d < today: base = (f, d)
if base:
    pv = json.load(open(base[0])); S['pv'] = {}; S['pvd'] = tr(base[1])
    for i, p in pv.items():
        # yalnızca iki tarihte de güvenilir satıcı fiyatı olanlar karşılaştırılır; %35'ten büyük sıçramalar
        # (satıcı listesi değişimi, hatalı ilan) gerçek fiyat hareketi sayılmaz
        op, ot = (p if isinstance(p, list) else [p, 1]); nv = S['px'].get(i)
        if not nv or not op or not ot or len(nv) < 4 or nv[3] != 1: continue
        if abs(nv[0] / op - 1) > 0.35: continue
        S['pv'][i] = op
S['pxd'] = tr(today)
dn = sum(1 for i, v in S['px'].items() if S.get('pv', {}).get(i) and v[0] < S['pv'][i] * 0.98); up = sum(1 for i, v in S['px'].items() if S.get('pv', {}).get(i) and v[0] > S['pv'][i] * 1.02)
print(dict(C), '| taban:', S.get('pvd'), '| düşen', dn, 'yükselen', up)
if dene: sys.exit('deneme: dosya yazılmadı')
os.makedirs(FD, exist_ok=True)
json.dump({i: [v[0], v[3] if len(v) > 3 else 0] for i, v in S['px'].items()}, open(os.path.join(FD, today.isoformat() + '.json'), 'w'))
for f in snaps[:-12]: os.remove(f)  # en çok ~12 eski kayıt tut
open(SP, 'w', encoding='utf8').write(s[:k] + json.dumps(S, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('yazıldı:', SP)
