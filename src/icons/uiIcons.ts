import { svgEl, type IconDefinition } from './types';

/**
 * Контурні інтерфейсні іконки (24x24) з уніфікованим заокругленим штрихом.
 * Кожну іконку можна легко оновити, видалити або додати нову в одному місці.
 */
export const UI_ICONS = {
  /** Знак оклику в колі (головна кнопка) */
  help: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('circle', { cx: 12, cy: 12, r: 10 }),
      svgEl('line', { x1: 12, y1: 7.5, x2: 12, y2: 12 }),
      svgEl('circle', { cx: 12, cy: 16.25, r: 1.2, fill: 'currentColor', stroke: 'none' }),
    ],
  },

  /** Трикутник попередження для станів помилки завантаження */
  alert: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('path', {
        d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z',
      }),
      svgEl('line', { x1: 12, y1: 9, x2: 12, y2: 13 }),
      svgEl('circle', { cx: 12, cy: 17, r: 1.15, fill: 'currentColor', stroke: 'none' }),
    ],
  },

  /** Годинник (LiveClock та термін навчання) */
  clock: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('circle', { cx: 12, cy: 12, r: 10 }),
      svgEl('polyline', { points: '12 6.5 12 12 15.5 14' }),
    ],
  },

  /** Календар для дати новини */
  calendar: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('rect', { x: 3, y: 4, width: 18, height: 18, rx: 2.5 }),
      svgEl('line', { x1: 16, y1: 2, x2: 16, y2: 6 }),
      svgEl('line', { x1: 8, y1: 2, x2: 8, y2: 6 }),
      svgEl('line', { x1: 3, y1: 10, x2: 21, y2: 10 }),
      svgEl('circle', { cx: 8.5, cy: 14.5, r: 1.2, fill: 'currentColor', stroke: 'none' }),
    ],
  },

  /** Академічна шапочка (спеціальності та галузь знань) */
  graduationCap: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('path', { d: 'M22 10v5.5M2 10l10-5 10 5-10 5z' }),
      svgEl('path', { d: 'M6 12v5c3 3 9 3 12 0v-5' }),
      svgEl('circle', { cx: 22, cy: 16.5, r: 1, fill: 'currentColor', stroke: 'none' }),
    ],
  },

  /** Пін над схемою аудиторій */
  roomTarget: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('path', { d: 'M12 13.5s4.5-3.8 4.5-7a4.5 4.5 0 1 0-9 0c0 3.2 4.5 7 4.5 7z' }),
      svgEl('circle', { cx: 12, cy: 6.5, r: 1.4 }),
      svgEl('path', { d: 'M7.5 14L3 17l9 4 9-4-4.5-3' }),
    ],
  },

  /** Геомітка адреси */
  mapPin: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('path', { d: 'M20 10c0 6.5-8 12-8 12s-8-5.5-8-12a8 8 0 1 1 16 0z' }),
      svgEl('circle', { cx: 12, cy: 10, r: 3 }),
    ],
  },

  /** Телефонна слухавка */
  phone: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('path', {
        d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
      }),
    ],
  },

  /** Електронна пошта (конверт) */
  mail: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('rect', { x: 2, y: 4, width: 20, height: 16, rx: 2.5 }),
      svgEl('path', { d: 'm21.5 6.5-8.9 5.9a1.2 1.2 0 0 1-1.2 0L2.5 6.5' }),
    ],
  },

  /** Глобус офіційного сайту */
  globe: {
    viewBox: '0 0 24 24',
    style: 'stroke',
    strokeWidth: 2,
    render: () => [
      svgEl('circle', { cx: 12, cy: 12, r: 10 }),
      svgEl('line', { x1: 2, y1: 12, x2: 22, y2: 12 }),
      svgEl('path', {
        d: 'M12 2a14.5 14.5 0 0 1 4 10 14.5 14.5 0 0 1-4 10 14.5 14.5 0 0 1-4-10 14.5 14.5 0 0 1 4-10z',
      }),
    ],
  },
} satisfies Record<string, IconDefinition>;
