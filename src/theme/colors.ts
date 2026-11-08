/**
 * iQra renk paleti: "Zeytin & Fildişi" (açık) ve "Zeytin Koyu" (koyu).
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
    panel: '#2F4519',
    'on-panel': '#FFFFFF',
    'panel-muted': '#D5DEC4',
    'panel-accent': '#C9DC9E',
    empty: '#E1E5D6',
    nav: '#FFFFFF',
    'nav-border': '#E3E6D8',
    'nav-inactive': '#646A5E',
    paper: '#FFFEF8',
    highlight: '#F3E7B5',
    warning: '#C2561F',
  },
  dark: {
    bg: '#171D12',
    surface: '#232B1C',
    border: '#3A4630',
    divider: '#2E3826',
    text: '#F2F3EC',
    muted: '#B9C2A8',
    accent: '#B9CF8E',
    'on-accent': '#1B2414',
    'accent-soft': '#31392A',
    'accent-strong': '#C9DC9E',
    label: '#E3C27A',
    arabic: '#C9DC9E',
    panel: '#F2F3EC',
    'on-panel': '#1F2A1C',
    'panel-muted': '#4E5645',
    'panel-accent': '#4B6B2F',
    empty: '#2E3826',
    nav: '#11160D',
    'nav-border': '#2A3322',
    'nav-inactive': '#A3AC93',
    paper: '#1F2619',
    highlight: '#5A4E2C',
    warning: '#F3B08A',
  },
};

/** "#4B6B2F" -> "75 107 47" (Tailwind'in <alpha-value> desteği için) */
export function hexToRgbChannels(hex: string): string {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}
