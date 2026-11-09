import { router } from 'expo-router';

/** Mushafı verilen sayfada açar. */
export function openPage(page: number) {
  router.push({ pathname: '/mushaf/[page]', params: { page: String(page) } });
}
