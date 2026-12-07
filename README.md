# iQra

<p align="center">
  <img src="docs/images/cover.jpg" alt="iQra: vakitler, ana sayfa ve zikirmatik ekranları" width="100%" />
</p>

Türkiye odaklı, local-first bir İslami yaşam uygulaması. Namaz vakitleri, kıble, Kur'an-ı Kerîm, hafızlık planı, zikirmatik ve hadisler tek uygulamada; temel özelliklerin tamamı internetsiz çalışır.

Expo SDK 58 · Expo Router · React Native 0.88 · TypeScript (strict) · NativeWind (Tailwind) · Zustand

## Özellikler

### Vakitler (ana sayfa)
- Diyanet yöntemiyle cihazda hesaplanan namaz vakitleri ve sıradaki vakte geri sayım
- Vakte göre değişen gökyüzü ve cami silüeti, vakitler arası yumuşak geçiş
- Kılınan namaz takibi, Cuma kartı (Kehf sûresi vb. görevler), yaklaşan dinî günler
- Günün ayeti, hadisi ve zikri; Kur'an ve hafızlıkta kalınan yerden devam kartları
- Konum: cihaz GPS'i ya da 81 ilden biri (izin verilmezse İstanbul)

### Kıble
- Gerçek kuzeye göre pusula, GPS konumundan kıble açısı
- Düşük doğrulukta kalibrasyon uyarısı, titremeyi önleyen yumuşatma

### Kur'an-ı Kerîm
- Sûre ve cüz listesi, 604 sayfalık Medine mushafı düzeninde okuyucu
- Mushaf ve meal modu, yer imleri, yazı boyutu
- Türk mushafı görünümü: ayet gülleri, renkli lafza-i celâl, vakıf işaretleri
- İki hat seçeneği: sadeleştirilmiş "bilgisayar hattı" (varsayılan) ve Osmanî hat

### Hafızlık
- Günlük ders, tekrar ve dinletme planı
- Baştan (Fâtiha) ya da sondan (Amme cüzü) ezber yönü
- 30 cüzlük ilerleme haritası, sayfa işaretleme, plan ayarları

### Zikir
- Namaz sonrası tesbihat (3 × 33) ve serbest zikir
- 33 boncuklu halka sayaç, 33 / 99 / 100 / 1000 hedefleri, titreşim
- Günlük toplamlar (son 90 gün saklanır)

### Hadisler
- Günün hadisi ve Nevevî'nin Kırk Hadis'i
- Konulara göre listeleme (İman, İbadet, Ahlâk, Aile, İlim, Dua, Sabır), arama
- Kaydetme, paylaşma, Arapça metin ve kaynak bilgisiyle ayrıntı sayfası

## Başlatma

```bash
npm install
npx expo start      # Expo Go ile QR kodu okutun; w: tarayıcı, a: Android, i: iOS
npm run typecheck
npm test
```

Yeni paket eklerken `npm install` yerine `npx expo install <paket>` kullanın; SDK ile uyumlu sürümü seçer.

> SDK 54'ten 58'e geçildi. Eski `node_modules` ile çalışmaz: ilk seferde `rm -rf node_modules && npm install` çalıştırın.

### Ortam değişkenleri

`.env.example` dosyasını `.env` olarak kopyalayın. Şu an hiçbir özellik Supabase'e bağlı değildir; ileride senkronizasyon için yalnızca public URL ve anon anahtarı eklenecek. Service role anahtarı istemciye asla eklenmez.

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

### Komutlar

| Komut | Açıklama |
|---|---|
| `npm start` | Geliştirme sunucusu |
| `npm run android` / `ios` / `web` | İlgili platformda açar |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Jest testleri |
| `npm run test:watch` | Testler izleme modunda |

## Mimari

```
src/
  app/                    Expo Router rotaları (dosya = sayfa)
    _layout.tsx           Kök: fontlar, sağlayıcılar, splash
    onboarding.tsx        Karşılama (yalnızca ilk açılışta)
    (tabs)/               Yüzen alt menü: Vakitler, Kur'an, Hafızlık, Zikir, Hadis
    kible.tsx             Kıble pusulası
    konum.tsx             Konum / il seçimi
    mushaf/[page].tsx     Mushaf okuyucu
    cuz/[juz].tsx         Cüz sayfası
    hafizlik-ayarlar.tsx  Hafızlık planı ayarları
    hadisler/             Hadis listesi ve ayrıntı
  features/               Ürün modülleri (mantık + modüle özel bileşenler)
    prayer/               Vakit hesabı, Hicrî tarih, konum, gökyüzü temaları
    home/                 Ana sayfa kartları, namaz takibi, dinî günler
    qibla/                Kıble hesabı ve pusula
    quran/                Kur'an verisi, okuyucu, mushaf sayfası
    hifz/                 Hafızlık planı
    dhikr/                Zikirmatik
    hadith/               Hadis verisi ve bileşenleri
    onboarding/
  content/                Uygulamaya gömülü içerik
    quran/                Arapça metin, meal, sûre ve sayfa dizinleri (JSON)
    kirkHadis.json        Nevevî Kırk Hadis
    dailyContent.ts       Günün ayeti / hadisi / zikri
    cities.ts             81 il ve koordinatları
  components/             Ortak bileşenler (alt menü, ikonlar, UI parçaları)
  providers/              QueryClient, SafeArea, Gesture, Tema
  theme/
    colors.ts             Renk paleti, tek kaynak
    ThemeProvider.tsx     Sistem açık/koyu ayarını izler, renkleri uygular
legacy-web/               Önceki Vite/React web sürümü. İçerik kaynağı olarak
                          tutuluyor, derlemeye dahil değil.
```

Durum tamamen cihazda tutulur: her modülün kendi Zustand store'u vardır ve AsyncStorage'a `iqra:` önekli anahtarlarla yazılır.

Native widget'lar Expo Go'da çalışmaz; development build (`npx expo run:ios|android` veya `eas build --profile development`) gerekir.

## Namaz vakitleri

Vakitler cihazda, Diyanet'in yöntemiyle hesaplanır (`adhan`, "Turkey" ayarı); internet gerekmez. Diyanet'in yayınladığı tablolarla en fazla ±1 dakika fark vardır (testlerde kontrol ediliyor).

Hicrî tarih astronomik yeni ay hesabıyla bulunur ve Diyanet tarihleriyle test edilmiştir; ay başına çok yakın günlerde ±1 gün fark çıkabilir.

- `src/features/prayer/prayerTimes.ts`: vakit hesabı, şu anki / sıradaki vakit
- `src/features/prayer/hijri.ts`: Hicrî tarih
- `src/features/prayer/useLocation.ts`: konum, son konum önbelleği
- `src/features/prayer/notificationPrefs.ts`: ezan bildirimi tercihleri (zamanlama henüz bağlanmadı)

## İçerik kaynakları

| İçerik | Kaynak |
|---|---|
| Arapça metin | Mushaf-ı Şerif Osmanî hattı (KFGQPC / quranenc.com) |
| Meal | Diyanet İşleri Başkanlığı meali (tanzil.net, `tr.diyanet`) |
| Sayfa / cüz düzeni | Medine mushafı, 604 sayfa (quran-meta, Hafs) |
| Hadisler | Kütüb-i Sitte numaralandırması (Diyanet/İSAM baskıları esas), Nevevî Kırk Hadis |

Yeni dinî içerik eklemeden önce kaynağın ve mealin editörce kontrol edilmesi gerekir.

## Tema

Palet: **Mermer & Safir**. Açık tema soğuk mermer beyazı üzerine safir mavi ve platin gri, koyu tema gece mavisi üzerine açık safir. Yüzeyler düz; ayrım gölge yerine ince çizgi ve boşlukla yapılır.

Renkler Tailwind sınıfı olarak kullanılır ve açık/koyu temada kendiliğinden değişir:

| Sınıf | Kullanım |
|---|---|
| `bg-bg` | ekran zemini |
| `bg-surface`, `bg-elevated` | kart, yüzen yüzey |
| `border-border`, `border-hairline`, `border-divider` | kenarlık ve ayraçlar |
| `text-text`, `text-muted` | ana / ikincil metin |
| `bg-accent`, `text-on-accent`, `bg-accent-soft`, `bg-accent-strong` | vurgu, buton |
| `text-platinum`, `bg-platinum-soft` | ikinci vurgu, süsleme |
| `text-label` | küçük etiket ("GÜNÜN AYETİ") |
| `text-arabic` | Arapça metin rengi |
| `bg-panel`, `text-on-panel`, `text-panel-muted`, `text-panel-accent` | vurgulu panel |
| `bg-paper` | mushaf kâğıdı |

Yazı tipleri:

| Sınıf | Font |
|---|---|
| `font-sans`, `font-light`, `font-medium`, `font-semibold`, `font-bold` | Poppins |
| `font-display*` | Başlıklar (Poppins) |
| `font-quran`, `font-quran-medium` | Scheherazade New |
| `font-naskh` | Amiri |

Düz renk gereken yerlerde (SVG, alt menü): `const { colors } = useTheme();`

## Testler

Hesaplama ve veri katmanı Jest ile test edilir: vakit hesabı ve biçimlendirme, kıble açısı ve yön, dinî günler, namaz kaydı, zikir store'u, hafızlık planı, Kur'an ve hadis verisi, il listesi, tema renkleri.

```bash
npm test
```

## Yol haritası

1. ✅ İskelet, tema, alt menü, karşılama ekranı
2. ✅ Vakitler (ana sayfa), konum ve il seçimi
3. ✅ Kıble pusulası
4. ✅ Kur'an: sûre/cüz listesi, mushaf ve meal okuyucu, yer imleri
5. ✅ Hafızlık planı
6. ✅ Zikirmatik
7. ✅ Hadisler
8. ⏳ Ezan bildirimleri (expo-notifications) ve Ayarlar sayfası
9. Kur'an'da sesli dinleme ve sesli hafızlık takibi (expo-audio)
10. Supabase ile isteğe bağlı hesap ve cihazlar arası senkronizasyon
11. Ana ekran widget'ları (development build)
</content>
</invoke>
