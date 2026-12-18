#!/usr/bin/env python3
"""app/ klasöründen manifest.json üretir.  Kullanım: make_manifest.py "değişiklik 1" "değişiklik 2" """
import hashlib, json, os, sys, time
root = os.path.dirname(os.path.abspath(__file__)); app = os.path.join(root, 'app'); files = {}
for d, _, fs in os.walk(app):
    for f in fs:
        p = os.path.join(d, f); rel = os.path.relpath(p, app).replace(os.sep, '/')
        files[rel] = [hashlib.sha256(open(p, 'rb').read()).hexdigest(), os.path.getsize(p)]
mp = os.path.join(root, 'manifest.json'); old = json.load(open(mp, encoding='utf8')) if os.path.exists(mp) else {}
m = {'ver': time.strftime('%Y%m%d%H%M', time.gmtime()), 'notes': sys.argv[1:], 'files': dict(sorted(files.items()))}
# programın kendisi (çekirdek): surum/ altındaki en yeni cekirdek-<sürüm>.exe; yoksa eski kayıt korunur
cores = sorted(f for f in os.listdir(os.path.join(root, 'surum')) if f.startswith('cekirdek-') and f.endswith('.exe')) if os.path.isdir(os.path.join(root, 'surum')) else []
if cores:
    c = cores[-1]; m['exe'] = {'ver': c[9:-4], 'sha': hashlib.sha256(open(os.path.join(root, 'surum', c), 'rb').read()).hexdigest(), 'file': 'surum/' + c}
elif old.get('exe'): m['exe'] = old['exe']
json.dump(m, open(os.path.join(root, 'manifest.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(m['ver'], len(files), 'dosya')
