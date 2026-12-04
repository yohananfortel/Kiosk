/**
 * Спільні хелпери форматування та безпечного завантаження зображень для кіоску.
 */

export const DAYS_IN_WEEK = [
  "Неділя",
  "Понеділок",
  "Вівторок",
  "Середа",
  "Четвер",
  "Пʼятниця",
  "Субота",
] as const;

export const WORK_DAYS = [
  "Понеділок",
  "Вівторок",
  "Середа",
  "Четвер",
  "Пʼятниця",
] as const;

const MONTHS_GENITIVE = [
  "січня",
  "лютого",
  "березня",
  "квітня",
  "травня",
  "червня",
  "липня",
  "серпня",
  "вересня",
  "жовтня",
  "листопада",
  "грудня",
];

/**
 * Форматує дату у стилі "4 грудня".
 */
export function formatShortDate(date: Date): string {
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()] || ""}`.trim();
}

/**
 * Форматує повну дату українською з уніфікованим типографським апострофом.
 */
export function formatLongDate(date: Date): string {
  const weekday = (DAYS_IN_WEEK[date.getDay()] || "").toLowerCase();
  return `${weekday}, ${formatShortDate(date)}`;
}

/**
 * Безпечно підставляє резервне зображення при помилці завантаження (без нескінченного циклу @error).
 */
export function applyImageFallback(event: Event, fallbackUrl: string): void {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.dataset.fallbackApplied === "1") {
    img.onerror = null;
    return;
  }
  img.dataset.fallbackApplied = "1";
  img.onerror = null;
  img.src = fallbackUrl;
}
