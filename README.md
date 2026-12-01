# IQRA Mobile

Türkiye odaklı, local-first İslami yaşam uygulaması: ezan vakitleri, Kur'an-ı Kerîm (mushaf + sesli hafızlık takibi), hafızlık planı, zikirmatik ve hadisler.

Expo SDK 58 + Expo Router + TypeScript (strict) + NativeWind (Tailwind).

## Başlatma

```bash
npm install
npx expo start      # Expo Go ile QR kodu okutun; w: tarayıcı, a: Android, i: iOS
npm run typecheck
npm test
```

`.env.example` dosyasını `.env` olarak kopyalayın; yalnızca Supabase public URL ve anon anahtarını ekleyin. Service role anahtarı istemciye eklenmez.

> SDK 54'ten 58'e geçildi. Eski `node_modules` ile çalışmaz: ilk seferde `rm -rf node_modules && npm install` çalıştırın.

## Mimari

```
src/
  app/                 Expo Router rotaları (dosya = sayfa)
    _layout.tsx        Kök: fontlar, sağlayıcılar, splash
    onboarding.tsx     Karşılama (yalnızca ilk açılışta)
    (tabs)/            Alt menü: Vakitler, Kur'an, Hafızlık, Zikir, Hadis
  features/            Ürün modülleri (onboarding, vakitler, zikir ...)
  components/          Ortak bileşenler (ikonlar vb.)
  providers/           QueryClient, SafeArea, Gesture, Tema
  theme/
    colors.ts          Renk paleti, tek kaynak (açık: Zeytin & Fildişi, koyu: Antrasit & Fildişi)
    ThemeProvider.tsx  Sistem açık/koyu ayarını izler, renkleri uygular
legacy-web/            Önceki Vite/React web sürümü: içerik ve veriler (sureler, dualar,
                       dersler) buradan mobile taşınacak. Derlemeye dahil değildir.
```

Planlanan klasörler: `src/services/` adapterlar, `src/content/` doğrulanmış editöryal içerik, `src/database/` local-first veri erişimi.
Native widget'lar Expo Go'da çalışmaz; development build ve native extension gerekir.

## Namaz vakitleri

Vakitler cihazda, Diyanet'in yöntemiyle hesaplanır (`adhan`, "Turkey" ayarı); internet gerekmez.
Diyanet'in yayınladığı tablolarla en fazla ±1 dakika fark vardır (testlerde kontrol ediliyor).
Hicrî tarih astronomik yeni ay hesabıyla bulunur; Diyanet tarihleriyle test edilmiştir,
ay başına çok yakın günlerde ±1 gün fark çıkabilir.

- `src/features/prayer/prayerTimes.ts`: vakit hesabı, şu anki / sıradaki vakit
- `src/features/prayer/hijri.ts`: Hicrî tarih
- `src/features/prayer/useLocation.ts`: konum (izin yoksa İstanbul), son konum önbelleği
- `src/features/prayer/notificationPrefs.ts`: zil tercihleri (bildirim zamanlaması sıradaki adım)

## Tema kullanımı

Renkler Tailwind sınıfı olarak kullanılır ve açık/koyu temada kendiliğinden değişir:

| Sınıf | Kullanım |
|---|---|
| `bg-bg` | ekran zemini |
| `bg-surface`, `border-border` | kart |
| `text-text`, `text-muted` | ana / ikincil metin |
| `bg-accent`, `text-on-accent`, `bg-accent-soft` | vurgu, buton |
| `text-label` | altın etiket |
| `bg-panel`, `text-on-panel`, `text-panel-muted`, `text-panel-accent` | vurgulu kutu |
| `font-quran` | Arapça metin (Amiri Quran) |
| `font-sans` / `font-medium` / `font-semibold` / `font-bold` | Poppins |

Düz renk gereken yerlerde (SVG, tab bar): `const { colors } = useTheme();`

## Yol haritası

1. ✅ İskelet, tema, alt menü, karşılama ekranı
2. ✅ Vakitler (ana sayfa)
3. ⏳ Ezan bildirimleri, şehir seçimi, Ayarlar
4. Zikirmatik
5. Hadisler
6. Hafızlık
7. Kur'an: mushaf ve sesli takip (en son)
