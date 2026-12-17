# Kasa Sihirbazı

PC toplama sihirbazının uygulama dosyaları. Masaüstü programı (`Kasa Sihirbazi.exe`) her açılışta
`manifest.json` dosyasına bakar; sürüm yeniyse `app/` altındaki değişen dosyaları indirir.

Güncelleme yayınlamak: `app/` içini değiştir, `python3 make_manifest.py "ne değişti"` çalıştır, gönder.
