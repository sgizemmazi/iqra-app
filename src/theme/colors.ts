/**
 * iQra renk paleti: "Zeytin & Fildişi" (açık) ve "Antrasit & Fildişi" (koyu).
 *
 * Tek kaynak burası. Tailwind sınıfları (bg-bg, text-accent ...) bu değerlerden
 * üretilen CSS değişkenlerini kullanır; tab bar gibi düz renk isteyen yerler
 * doğrudan `palette[scheme]` değerlerini okur.
 */

export type ColorScheme = 'light' | 'dark';

export const tokens = [
  'bg', // ekran zemini
  'surface', // kart / yüzey
  'border', // kenarlık
  'divider', // ince ayraç
  'text', // ana metin
  'muted', // ikincil metin
  'accent', // vurgu (buton, aktif sekme)
  'on-accent', // vurgu üzerindeki metin
  'accent-soft', // vurgunun açık tonu (seçili satır, rozet zemini)
  'accent-strong', // vurgunun koyu tonu (okunmuş ayet, ikon)
  'label', // altın etiket ("Günün hadisi")
  'arabic', // Arapça metin
  'panel', // vurgulu kutu (günün zikri, ses paneli)
  'on-panel', // panel üzerindeki metin
  'panel-muted', // panel üzerindeki ikincil metin
  'panel-accent', // panel üzerindeki vurgu
  'empty', // boş durum (başlanmamış cüz, dolmamış boncuk)
  'nav', // alt menü zemini
  'nav-border',
  'nav-inactive',
  'paper', // mushaf kâğıdı
  'highlight', // okunmakta olan ayet
  'warning', // hatalı kelime
] as const;

export type Token = (typeof tokens)[number];

export const palette: Record<ColorScheme, Record<Token, string>> = {
  light: {
    bg: '#F2F3EC',
    surface: '#FFFFFF',
    border: '#D5D9C8',
    divider: '#ECEEE4',
    text: '#1F2A1C',
    muted: '#59624F',
    accent: '#4B6B2F',
    'on-accent': '#FFFFFF',
    'accent-soft': '#E8F0DC',
    'accent-strong': '#3C5626',
    label: '#7A5A12',
    arabic: '#3C5626',
    panel: '#546E50', // adaçayı
    'on-panel': '#FFFFFF',
    'panel-muted': '#E6EEE0',
    'panel-accent': '#DCEBD2',
    empty: '#E1E5D6',
    nav: '#FFFFFF',
    'nav-border': '#E3E6D8',
    'nav-inactive': '#646A5E',
    paper: '#FFFEF8',
    highlight: '#F3E7B5',
    warning: '#C2561F',
  },
  dark: {
    // Antrasit zemin, fildişi metin ve vurgu
    bg: '#1C1E21',
    surface: '#26292D',
    border: '#3A3E44',
    divider: '#303438',
    text: '#F3F0E6',
    muted: '#B5B2A8',
    accent: '#EDE4CC',
    'on-accent': '#1C1E21',
    'accent-soft': '#3B3A36',
    'accent-strong': '#F7F2E4',
    label: '#D9C08A',
    arabic: '#EDE4CC',
    panel: '#F3F0E6',
    'on-panel': '#1C1E21',
    'panel-muted': '#5C5F64',
    'panel-accent': '#7A5A12',
    empty: '#33373B',
    nav: '#232629',
    'nav-border': '#363A3F',
    'nav-inactive': '#A7A49B',
    paper: '#24272A',
    highlight: '#4A4434',
    warning: '#F3B08A',
  },
};

/** "#4B6B2F" -> "75 107 47" (Tailwind'in <alpha-value> desteği için) */
export function hexToRgbChannels(hex: string): string {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}
