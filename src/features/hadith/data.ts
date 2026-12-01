import { hadiths as daily, pickForDay } from '@/content/dailyContent';
import kirkJson from '@/content/kirkHadis.json';
import { normalizeTr } from '@/content/cities';

export const TOPICS = ['İman', 'İbadet', 'Ahlâk', 'Aile', 'İlim', 'Dua', 'Sabır'] as const;
export type Topic = (typeof TOPICS)[number];

export type HadithItem = {
  id: string;
  /** Kırk Hadis sıra numarası */
  n?: number;
  title?: string;
  text: string;
  source: string;
  arabic?: string;
  grade?: string;
  topics: string[];
  collection: 'kirk' | 'gunluk';
};

type KirkRow = { id: string; n: number; title: string; topics: string[]; text: string; source: string; grade: string; arabic: string };

/** Nevevî'nin Kırk Hadis'i (42 hadis). Arapça metin: hadith-api (ara-nawawi); Türkçe: iQra çevirisi. */
export const KIRK_HADIS: HadithItem[] = (kirkJson as KirkRow[]).map((h) => ({ ...h, collection: 'kirk' }));

/** Ana sayfada dönen kısa hadisler */
export const DAILY: HadithItem[] = daily.map((h) => ({ ...h, topics: h.topics ?? [], collection: 'gunluk' }));

export const ALL_HADITHS: HadithItem[] = [...DAILY, ...KIRK_HADIS];

const byId = new Map(ALL_HADITHS.map((h) => [h.id, h]));
export function hadithById(id: string): HadithItem | undefined {
  return byId.get(id);
}

/** Ana sayfadaki ile aynı "günün hadisi" */
export function hadithOfDay(date: Date): HadithItem {
  return byId.get(pickForDay(daily, date).id)!;
}

export function byTopic(topic: string): HadithItem[] {
  return ALL_HADITHS.filter((h) => h.topics.includes(topic));
}

const index = ALL_HADITHS.map((h) => normalizeTr(`${h.title ?? ''} ${h.text} ${h.source} ${h.topics.join(' ')}`));

/** Kelime, konu veya kaynakta arar; bütün kelimeler geçmeli. */
export function searchHadiths(query: string): HadithItem[] {
  const words = normalizeTr(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return ALL_HADITHS.filter((_, i) => words.every((w) => index[i]!.includes(w)));
}

/** Liste satırı için kısa metin: başlık veya ilk cümle */
export function hadithHeadline(h: HadithItem): string {
  return h.title ?? h.text;
}
