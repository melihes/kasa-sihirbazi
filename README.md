# Kasa Sihirbazı

PC toplama sihirbazının uygulama dosyaları ve güncelleme kanalı.

- `app/` — uygulama (HTML/JS/resimler). Masaüstü programı açılışta `manifest.json`'a bakar, değişen dosyaları indirir.
- `surum/cekirdek-<sürüm>.exe` — masaüstü programının kendisinin güncel kopyası; program kendini bununla yeniler.
- `manifest.json` — sürüm, dosya özetleri (sha256) ve çekirdek bilgisi. `python3 make_manifest.py "ne değişti"` ile üretilir.
- `tools/fiyat_guncelle.py` — haftalık fiyat güncellemesi (Akakçe'deki güvenilir satıcı fiyatları). `fiyat/` altına günlük kayıt bırakır.

## Haftalık fiyat güncellemesi

```
KASA_CACHE=/tmp/kasa-fiyat python3 tools/fiyat_guncelle.py   # ~20 dk; yarıda kalırsa aynı komutla sürer
python3 make_manifest.py "Fiyatlar güncellendi (<tarih>)"
git add -A && git commit -m "Fiyat güncellemesi <tarih>" && git push
```
Betik sayfaların %80'inden azını okuyabilirse hiçbir şeyi değiştirmeden durur.
