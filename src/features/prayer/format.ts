/**
 * Tarih/saat biçimlendirme. Intl'in telefonlarda farklı davranmaması için elle yapılır.
 */

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const p2 = (n: number) => String(n).padStart(2, '0');

/** 17:48 */
export function formatClock(d: Date): string {
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

/** 00:35:12 */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${p2(Math.floor(s / 3600))}:${p2(Math.floor((s % 3600) / 60))}:${p2(s % 60)}`;
}

/** "1 sa 38 dk" / "12 dk" */
export function formatDuration(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h} sa ${m} dk` : `${m} dk`;
}

/** "8 Kasım 2026" */
export function formatDate(d: Date): string {
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Pazar" */
export function weekday(d: Date): string {
  return GUNLER[d.getDay()]!;
}
