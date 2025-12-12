# Gizemli Bulmacalar — Gelişmiş Demo

Bu repo artık daha zorlu bir demo zincir içerir (10 adım). Değişiklikler:

- Tema ve stil güncellendi (daha atmosferik arka plan, kart animasyonu, confetti).
- Bulmacalar daha zorlaştırıldı; bazı adımlar dış kaynaklara yönlendiriyor (kullanıcı o sayfayı ziyaret edip ipucunu bulacak).
- `puzzles/puzzles.json` içinde her bulmaca bir `id`, `title`, `answer`, isteğe bağlı `bodyHtml`, `hint`, `nextId` veya `reward` içerir.

Notlar

- Bazı bulmacalar harici sayfalara (Wikipedia vb.) yönlendirebilir. Bu demo istemci tarafında çalışır; dış kaynak erişimi kullanıcı tarafından tarayıcıda yapılır.
- Ödüller demo amaçlıdır; gerçek, tek kullanımlık ödül dağıtımı için sunucu tarafı doğrulama gerekir.

Hızlı başlatma (PowerShell):

```powershell
cd "c:\Users\User\Desktop\Ödülmc"
python -m http.server 8000
```

Ardından http://localhost:8000 adresini aç.

Geliştirme fikirleri

- Bulmacaları steganografi, görsel ipuçları ve kullanıcı kimliği bağlamında zorlaştırmak için sunucu tabanlı içerik sağlayabilirim.
- Tema iyileştirmeleri (özelleştirilmiş font, animasyonseti) ekleyebilirim.

İstersen şimdi her bulmacayı tek tek daha derin / 30-60dk sürecek hale getireyim — hangi tür zorlayıcı ögeleri tercih ediyorsun? (kriptogram, web-forensics, steganografi, mantık/çengel, fiziksel lokasyon ipucuna hazırlık)