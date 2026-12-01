const tokens = [
  'bg', 'surface', 'elevated', 'border', 'hairline', 'divider', 'text', 'muted',
  'accent', 'on-accent', 'accent-soft', 'accent-strong', 'platinum', 'platinum-soft', 'label', 'arabic',
  'panel', 'on-panel', 'panel-muted', 'panel-accent', 'empty',
  'nav', 'nav-border', 'nav-inactive', 'paper', 'highlight', 'warning', 'shadow',
];

// Renk değerleri src/theme/colors.ts içinde; burada sadece CSS değişkenlerine bağlanıyor.
const colors = Object.fromEntries(
  tokens.map((t) => [t, `rgb(var(--c-${t}) / <alpha-value>)`]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      fontFamily: {
        // React Native'de her ağırlık ayrı bir font dosyası
        sans: ['Poppins_400Regular'],
        light: ['Poppins_300Light'],
        medium: ['Poppins_500Medium'],
        semibold: ['Poppins_600SemiBold'],
        bold: ['Poppins_700Bold'],
        // Başlıklar: ince ve geniş puntolu geometrik sans (mermer/ferah his)
        display: ['Poppins_500Medium'],
        'display-medium': ['Poppins_400Regular'],
        'display-bold': ['Poppins_600SemiBold'],
        'display-light': ['Poppins_300Light'],
        quran: ['ScheherazadeNew_400Regular'],
        'quran-medium': ['ScheherazadeNew_500Medium'],
        naskh: ['Amiri_400Regular'],
        'naskh-medium': ['Amiri_400Regular'],
      },
      borderRadius: {
        card: '19px',
        hero: '20px',
      },
      letterSpacing: {
        // Küçük büyük harf etiketler ("GÜNÜN AYETİ")
        label: '1.4px',
        // Büyük başlıklarda sıkı aralık
        display: '-0.6px',
      },
    },
  },
  plugins: [],
};
