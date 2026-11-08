# IQRA Mobile

Türkiye odaklı, local-first İslami yaşam uygulaması. Bu dal Expo Router ve TypeScript strict mode ile çalışan mobil MVP altyapısını içerir.

## Başlatma

```bash
npm install
npm start
npm run typecheck
npm test
```

`.env.example` dosyasını `.env` olarak kopyalayın; yalnızca Supabase public URL ve anon anahtarını ekleyin. Service role anahtarı istemciye eklenmez.

## Mimari

`app/` Expo Router rotaları; `src/features/` ürün modülleri; `src/services/` adapterlar; `src/theme/` tasarım tokenları; `src/content/` doğrulanmış editöryal içerik; `src/database/` local-first veri erişimi içindir. Native widget’lar Expo Go’da çalışmaz; development build ve native extension gerekir.
