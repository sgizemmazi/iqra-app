const tokens = [
  'bg', 'surface', 'border', 'divider', 'text', 'muted',
  'accent', 'on-accent', 'accent-soft', 'accent-strong', 'label', 'arabic',
  'panel', 'on-panel', 'panel-muted', 'panel-accent', 'empty',
  'nav', 'nav-border', 'nav-inactive', 'paper', 'highlight', 'warning',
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
        quran: ['ScheherazadeNew_400Regular'],
        'quran-medium': ['ScheherazadeNew_500Medium'],
        naskh: ['NotoNaskhArabic_400Regular'],
        'naskh-medium': ['NotoNaskhArabic_500Medium'],
      },
      borderRadius: {
        card: '20px',
      },
    },
  },
  plugins: [],
};
