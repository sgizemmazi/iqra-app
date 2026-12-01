import { toHijri } from '@/features/prayer/hijri';

/**
 * Dinî günler ve geceler, Hicrî takvimden hesaplanır (Diyanet'in yayınladığı
 * "dinî günler" listesiyle aynı gün kuralları; testlerde Diyanet tarihleriyle doğrulanır).
 * Kandiller, gecesi kandil olan günün tarihiyle listelenir (Diyanet gibi).
 */
export type ReligiousDay = {
  id: string;
  name: string;
  date: Date;
  hijri: { day: number; month: number; year: number };
};

type Rule =
  | { id: string; name: string; month: number; day: number }
  | { id: string; name: string; regaib: true };

const RULES: Rule[] = [
  { id: 'hicri-yilbasi', name: 'Hicrî Yılbaşı', month: 1, day: 1 },
  { id: 'asure', name: 'Aşure Günü', month: 1, day: 10 },
  { id: 'mevlid', name: 'Mevlid Kandili', month: 3, day: 11 },
  { id: 'uc-aylar', name: 'Üç Ayların Başlangıcı', month: 7, day: 1 },
  { id: 'regaib', name: 'Regaib Kandili', regaib: true },
  { id: 'mirac', name: 'Miraç Kandili', month: 7, day: 26 },
  { id: 'berat', name: 'Berat Kandili', month: 8, day: 14 },
  { id: 'ramazan', name: 'Ramazan Başlangıcı', month: 9, day: 1 },
  { id: 'kadir', name: 'Kadir Gecesi', month: 9, day: 26 },
  { id: 'ramazan-arefe', name: 'Ramazan Bayramı Arefesi', month: 9, day: 29 },
  { id: 'ramazan-bayrami', name: 'Ramazan Bayramı', month: 10, day: 1 },
  { id: 'kurban-arefe', name: 'Kurban Bayramı Arefesi', month: 12, day: 9 },
  { id: 'kurban-bayrami', name: 'Kurban Bayramı', month: 12, day: 10 },
];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** `from` gününden itibaren `days` gün içindeki dinî günler, tarih sırasıyla. */
export function religiousDaysBetween(from: Date, days = 400): ReligiousDay[] {
  const out: ReligiousDay[] = [];
  const start = startOfDay(from);
  // Regaib: Recep'in ilk Cuması'ndan önceki Perşembe (gecesi kandil)
  let pendingRegaib = false;

  for (let i = 0; i < days; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const h = toHijri(date);
    const hijri = { day: h.day, month: h.month, year: h.year };

    for (const r of RULES) {
      if ('regaib' in r) continue;
      // Ay 29 çekerse 30'una konan bir gün olmaz; kurallarımızda 30. gün yok
      if (h.month === r.month && h.day === r.day) out.push({ id: r.id, name: r.name, date, hijri });
    }

    // Recep'in ilk Cuması bulunduğunda önceki günü Regaib olarak ekle
    if (h.month === 7 && h.day <= 7 && date.getDay() === 5 && !pendingRegaib) {
      pendingRegaib = true;
      const thu = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
      if (thu >= start) {
        const th = toHijri(thu);
        out.push({ id: 'regaib', name: 'Regaib Kandili', date: thu, hijri: { day: th.day, month: th.month, year: th.year } });
      }
    }
    if (h.month !== 7) pendingRegaib = false;
  }

  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Ana sayfadaki "yaklaşan dinî gün": en yakın gün; aynı güne denk gelenler
 * birleştirilir ("Üç Aylar · Regaib Kandili").
 */
export function nextReligiousDay(today: Date): { names: string[]; date: Date; daysLeft: number; hijri: ReligiousDay['hijri'] } | null {
  const list = religiousDaysBetween(today);
  const first = list[0];
  if (!first) return null;
  const sameDay = list.filter((d) => d.date.getTime() === first.date.getTime());
  const daysLeft = Math.round((first.date.getTime() - startOfDay(today).getTime()) / 86_400_000);
  return { names: sameDay.map((d) => d.name), date: first.date, daysLeft, hijri: first.hijri };
}
