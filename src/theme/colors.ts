/**
 * iQra renk paleti: "Mermer & Safir".
 *
 * Açık tema soğuk mermer beyazı üzerine derin safir mavi ve platin gri;
 * koyu tema gece mavisi üzerine açık safir. Yüzeyler düz ve keskin: renk
 * yerine ince çizgi (hairline) ve boşlukla ayrılır, gölge neredeyse yok.
 *
 * Tek kaynak burası. Tailwind sınıfları (bg-bg, text-accent ...) bu değerlerden
 * üretilen CSS değişkenlerini kullanır; alt menü gibi düz renk isteyen yerler
 * doğrudan `palette[scheme]` değerlerini okur.
 */

export type ColorScheme = 'light' | 'dark';

export const tokens = [
  'bg', // ekran zemini (mermer)
  'surface', // kart / yüzey
  'elevated', // yüzen yüzey (alt menü, sayfa üstü panel)
  'border', // kenarlık
  'hairline', // kartların ince çerçevesi
  'divider', // ince ayraç
  'text', // ana metin
  'muted', // ikincil metin
  'accent', // vurgu (safir)
  'on-accent', // vurgu üzerindeki metin
  'accent-soft', // safirin açık tonu (seçili satır, rozet zemini)
  'accent-strong', // safirin koyu tonu
  'platinum', // ikinci vurgu: platin/çelik çizgi ve süsleme
  'platinum-soft', // platinin çok açık zemini
  'label', // küçük büyük harf etiket ("GÜNÜN AYETİ")
  'arabic', // Arapça metin
  'panel', // koyu safir panel
  'on-panel', // panel üzerindeki metin
  'panel-muted', // panel üzerindeki ikincil metin
  'panel-accent', // panel üzerindeki vurgu (buz mavisi)
  'empty', // boş durum (başlanmamış cüz, dolmamış boncuk)
  'nav', // alt menü zemini
  'nav-border',
  'nav-inactive',
  'paper', // mushaf kâğıdı
  'highlight', // okunmakta olan ayet
  'warning', // hatalı kelime / yıkıcı işlem
  'shadow', // gölge rengi (tek kaynak)
] as const;

export type Token = (typeof tokens)[number];

export const palette: Record<ColorScheme, Record<Token, string>> = {
  light: {
    bg: '#E7E1F4',
    surface: '#F7F4FD',
    elevated: '#FFFAFF',
    border: '#C8BEDD',
    hairline: '#D6CCE9',
    divider: '#E5DFF1',
    text: '#171D4C',
    muted: '#585775',
    accent: '#303D82',
    'on-accent': '#FFFFFF',
    'accent-soft': '#E0DAF4',
    'accent-strong': '#242E68',
    platinum: '#777095',
    'platinum-soft': '#EEE9F6',
    label: '#48476C',
    arabic: '#232953',
    panel: '#263775',
    'on-panel': '#F7F3FF',
    'panel-muted': '#D3D3EF',
    'panel-accent': '#FFA6A2',
    empty: '#DBD5E8',
    nav: '#F3EEFB',
    'nav-border': '#CDC4E1',
    'nav-inactive': '#66617E',
    paper: '#FBF9FE',
    highlight: '#E8DFF9',
    warning: '#A83041',
    shadow: '#151B49',
  },
  dark: {
    bg: '#151831',
    surface: '#202441',
    elevated: '#292C50',
    border: '#444668',
    hairline: '#373956',
    divider: '#303350',
    text: '#F3EFFC',
    muted: '#C1BED8',
    accent: '#BCBEFF',
    'on-accent': '#171C42',
    'accent-soft': '#353A67',
    'accent-strong': '#D3CEFF',
    platinum: '#ACA7C7',
    'platinum-soft': '#2F3252',
    label: '#C4BCDD',
    arabic: '#E2DBFF',
    panel: '#272F62',
    'on-panel': '#F9F5FF',
    'panel-muted': '#CFCCE6',
    'panel-accent': '#FFA6A2',
    empty: '#393B5A',
    nav: '#222641',
    'nav-border': '#41435F',
    'nav-inactive': '#C1BBD2',
    paper: '#1B203B',
    highlight: '#373D65',
    warning: '#FF9B9B',
    shadow: '#090D21',
  },
};

/** "#1B3A6B" -> "27 58 107" (Tailwind'in <alpha-value> desteği için) */
export function hexToRgbChannels(hex: string): string {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}
