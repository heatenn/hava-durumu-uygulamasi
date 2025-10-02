## Hava Durumu Uygulaması (OpenWeatherMap API)

Modern, responsive arayüz ile şehir bazlı anlık hava durumu ve 5 günlük tahmin.

### Özellikler
- Anlık hava durumu (sıcaklık, hissedilen, nem, rüzgar, basınç)
- 5 günlük özet tahmin (min/max, ikon, açıklama)
- TR dil desteği ve metrik birimler
- Tek sayfa, saf HTML/CSS/JS

### Kurulum
1) Repoyu klonlayın veya zip olarak indirin.
2) `config.example.js` dosyasını `config.js` olarak KOPYALAYIN.
3) `config.js` içindeki `API_KEY` değerine OpenWeatherMap API anahtarınızı yazın.
   - Anahtar almak için: `https://home.openweathermap.org/api_keys`
4) `index.html` dosyasını tarayıcıda açın.

> Not: `config.js` `.gitignore` içinde, anahtarınız git'e eklenmez.

### Geliştirme İpuçları
- Varsayılan olarak İstanbul ile yüklenir; `config.js` varsa otomatik arama yapar.
- Tasarım saf CSS ile yapılmıştır, kolayca özelleştirilebilir.

### Dağıtım (GitHub Pages)
1) Bu projeyi GitHub reposu olarak oluşturun ve dosyaları yükleyin.
2) Repo ayarlarından Pages'i etkinleştirin (Branch: `main`, Folder: `/root`).
3) `config.js` DOSYASINI ASLA repoya eklemeyin. Bunun yerine Pages için bir `secrets` kullanımı mümkün olmadığından, alternatifler:
   - Geçici olarak `config.js`'i Pages'a özel token ile publish edip sonra anahtarı iptal etmek
   - Veya sunucu/Cloudflare Worker üzerinden proxy ile istekleri yönlendirmek

### Mimari
- `index.html`: Yapı ve erişilebilirlik
- `styles.css`: Tema ve responsive grid
- `app.js`: API çağrıları, render ve durum yönetimi
- `config.example.js`: Yerel API anahtarı örneği
- `.gitignore`: `config.js` hariç tutma

### Lisans
MIT


