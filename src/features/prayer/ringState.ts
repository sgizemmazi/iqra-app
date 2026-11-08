import { formatClock, formatCountdown, formatDuration } from './format';
import type { DayState } from './prayerTimes';

export type RingState = {
  /** 0..1, halkanın dolu kısmı */
  progress: number;
  /** İlerleme noktası gösterilsin mi (şu an / sıradaki vakit seçiliyken) */
  knob: boolean;
  top: string;
  main: string;
  bottom: string;
  /** Ana metin geri sayım mı (daha büyük yazılır) */
  isCountdown: boolean;
};

/**
 * Seçilen vakit kartına göre halkanın içeriği:
 * - sıradaki vakit → canlı geri sayım
 * - şu anki vakit → ne kadar önce girdiği (yatsıdan sonra: imsaka geri sayım)
 * - geçmiş vakit → ne kadar önce girdiği, halka dolu
 * - sonraki vakitler → saati, halka boş
 */
export function ringState(state: DayState, selected: number, now: Date): RingState {
  const { today, currentIndex, nextIndex, periodStart, next } = state;
  const t = now.getTime();
  const span = next.time.getTime() - periodStart.getTime();
  const progress = span > 0 ? Math.min(1, Math.max(0, (t - periodStart.getTime()) / span)) : 0;
  const p = today[selected]!;

  if (selected === nextIndex || (selected === currentIndex && nextIndex === -1)) {
    return {
      progress,
      knob: true,
      top: `${next.name} vaktine`,
      main: formatCountdown(next.time.getTime() - t),
      bottom: 'kaldı',
      isCountdown: true,
    };
  }
  if (selected === currentIndex) {
    return {
      progress,
      knob: true,
      top: `${p.name} vakti`,
      main: formatDuration(t - p.time.getTime()),
      bottom: 'önce girdi',
      isCountdown: false,
    };
  }
  if (selected < currentIndex) {
    return {
      progress: 1,
      knob: false,
      top: `${p.name} vakti`,
      main: formatDuration(t - p.time.getTime()),
      bottom: 'önce girmişti',
      isCountdown: false,
    };
  }
  const before = today[selected - 1];
  return {
    progress: 0,
    knob: false,
    top: `${p.name} vakti`,
    main: formatClock(p.time),
    bottom: before ? `${before.name} vaktinden sonra` : 'yarın',
    isCountdown: true,
  };
}
