import { svgEl, type IconDefinition } from './types';

/**
 * Іконки великих плиток навігації (128x128) та резервна емблема коледжу.
 * Кожну іконку можна легко редагувати, видалити або додати сюди без змін у шаблонах.
 */
export const TILE_ICONS = {
  /** Плитка «Абітурієнту» — планшет зі списком та значком вступника */
  abiturient: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const bodyMask = `${uid}-abit-body`;
      const clipMask = `${uid}-abit-clip`;
      const badgeMask = `${uid}-abit-badge`;

      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: bodyMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('rect', { x: 33, y: 8, width: 44, height: 28, rx: 9, fill: '#000' }),
            svgEl('circle', { cx: 33, cy: 51, r: 4.8, fill: '#000' }),
            svgEl('rect', { x: 44, y: 46.5, width: 38, height: 9, rx: 4.5, fill: '#000' }),
            svgEl('circle', { cx: 33, cy: 68, r: 4.8, fill: '#000' }),
            svgEl('rect', { x: 44, y: 63.5, width: 35, height: 9, rx: 4.5, fill: '#000' }),
            svgEl('circle', { cx: 33, cy: 85, r: 4.8, fill: '#000' }),
            svgEl('rect', { x: 44, y: 80.5, width: 22, height: 9, rx: 4.5, fill: '#000' }),
            svgEl('circle', { cx: 91, cy: 91, r: 29, fill: '#000' }),
          ]),
          svgEl('mask', { id: clipMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('circle', { cx: 55, cy: 18, r: 5, fill: '#000' }),
          ]),
          svgEl('mask', { id: badgeMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('circle', { cx: 91, cy: 83.5, r: 6, fill: '#000' }),
            svgEl('path', {
              d: 'M77.5 103c1.6-6.8 6.8-10.2 13.5-10.2s11.9 3.4 13.5 10.2a1.5 1.5 0 0 1-1.5 1.8H79a1.5 1.5 0 0 1-1.5-1.8z',
              fill: '#000',
            }),
          ]),
        ]),
        svgEl('rect', { x: 17, y: 21, width: 76, height: 92, rx: 12, mask: `url(#${bodyMask})` }),
        svgEl('g', { mask: `url(#${clipMask})` }, [
          svgEl('circle', { cx: 55, cy: 18, r: 11 }),
          svgEl('rect', { x: 37, y: 17, width: 36, height: 14, rx: 5 }),
        ]),
        svgEl('circle', { cx: 91, cy: 91, r: 23, mask: `url(#${badgeMask})` }),
      ];
    },
  },

  /** Плитка «Студенту» — студент у конфедератці */
  student: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: () => [
      svgEl('path', {
        d: 'M13.5 34.4L61.2 13.6a7 7 0 0 1 5.6 0l47.7 20.8a3.2 3.2 0 0 1 0 5.9L66.8 61.1a7 7 0 0 1-5.6 0L13.5 40.3a3.2 3.2 0 0 1 0-5.9z',
      }),
      svgEl('rect', { x: 104, y: 37, width: 8.5, height: 32, rx: 4.25 }),
      svgEl('path', {
        d: 'M35.5 55.2C45 61 54.6 64.5 64 64.5S83 61 92.5 55.2c1.2-.7 2.6.2 2.4 1.6C92.8 73.2 79.8 85.5 64 85.5S35.2 73.2 33.1 56.8c-.2-1.4 1.2-2.3 2.4-1.6z',
      }),
      svgEl('path', {
        d: 'M25 113.5v-3.5c0-13.5 14-21.5 39-21.5s39 8 39 21.5v3.5a4.5 4.5 0 0 1-4.5 4.5h-69a4.5 4.5 0 0 1-4.5-4.5z',
      }),
    ],
  },

  /** Плитка «Контакти» — слухавка з радіохвилями */
  contacts: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: () => [
      svgEl('path', {
        d: 'M20 34Q20 24 30 22L38 20.5Q45 19.5 48 26L52.5 36.5Q55 43 49 49Q57.5 70.5 79 79Q85 73 91.5 75.5L102 80Q108.5 83 107.5 90L106 98Q104 108 94 108C58 111 17 70 20 34Z',
      }),
      svgEl('path', {
        d: 'M72 37a20 20 0 0 1 20 20',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 10,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M72 17a40 40 0 0 1 40 40',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 10,
        'stroke-linecap': 'round',
      }),
    ],
  },

  /** Плитка «Гуртожиток» — житловий корпус */
  hostel: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const facadeMask = `${uid}-hostel`;
      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: facadeMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('rect', { x: 20, y: 34, width: 88, height: 4.5, fill: '#000' }),
            svgEl('circle', { cx: 64, cy: 19.5, r: 3.2, fill: '#000' }),
            svgEl('rect', { x: 33, y: 48, width: 14, height: 16, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 57, y: 48, width: 14, height: 16, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 81, y: 48, width: 14, height: 16, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 33, y: 75, width: 14, height: 16, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 81, y: 75, width: 14, height: 16, rx: 3, fill: '#000' }),
            svgEl('path', { d: 'M54 110V83a10 10 0 0 1 20 0v27z', fill: '#000' }),
          ]),
        ]),
        svgEl('g', { mask: `url(#${facadeMask})` }, [
          svgEl('path', { d: 'M40 24l24-12 24 12z' }),
          svgEl('rect', { x: 16, y: 23, width: 96, height: 12, rx: 5 }),
          svgEl('rect', { x: 22, y: 34, width: 84, height: 76, rx: 4 }),
        ]),
        svgEl('rect', { x: 62.2, y: 73, width: 3.6, height: 37 }),
        svgEl('rect', { x: 14, y: 109, width: 100, height: 8, rx: 4 }),
      ];
    },
  },

  /** Плитка «Укриття» — геомітка з безпечним будинком */
  shelter: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const pinMask = `${uid}-shelter-pin`;
      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: pinMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('circle', { cx: 64, cy: 49, r: 26, fill: '#000' }),
          ]),
        ]),
        svgEl('path', {
          d: 'M64 118c-3.5-4-40-41.5-40-69a40 40 0 1 1 80 0c0 27.5-36.5 65-40 69z',
          mask: `url(#${pinMask})`,
        }),
        svgEl('path', {
          d: 'M64 31.5L44.5 47a2.5 2.5 0 0 0 1.6 4.4H49v12a3.5 3.5 0 0 0 3.5 3.5H59v-10a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v10h6.5A3.5 3.5 0 0 0 79 63.4v-12h2.9A2.5 2.5 0 0 0 83.5 47L64 31.5z',
        }),
      ];
    },
  },

  /** Плитка «Новини» — згорнута газета */
  news: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const newsMask = `${uid}-news`;
      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: newsMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('rect', { x: 28, y: 33, width: 44, height: 22, rx: 6, fill: '#000' }),
            svgEl('rect', { x: 28, y: 66, width: 44, height: 11, rx: 5.5, fill: '#000' }),
            svgEl('rect', { x: 28, y: 86, width: 44, height: 11, rx: 5.5, fill: '#000' }),
          ]),
        ]),
        svgEl('path', {
          d: 'M14 28a12 12 0 0 1 12-12h50a12 12 0 0 1 12 12v67a6 6 0 0 0 12 0V42a6 6 0 0 1 12 0v54a16 16 0 0 1-16 16H26a12 12 0 0 1-12-12V28z',
          mask: `url(#${newsMask})`,
        }),
      ];
    },
  },

  /** Плитка «Карта вступника / Карта аудиторій» — маршрут із прапорцем і піном */
  route: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const pinMask = `${uid}-route-pin`;
      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: pinMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('circle', { cx: 95, cy: 36, r: 8, fill: '#000' }),
          ]),
        ]),
        svgEl('path', {
          d: 'M19 44V17.5a3.5 3.5 0 0 1 3.5-3.5h22a2.5 2.5 0 0 1 2 4l-4.2 5.5 4.2 5.5a2.5 2.5 0 0 1-2 4H25V44z',
        }),
        svgEl('circle', {
          cx: 22,
          cy: 54,
          r: 7.5,
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 7.5,
        }),
        svgEl('path', {
          d: 'M32.5 54H48a13.5 13.5 0 0 1 0 27H30a13.5 13.5 0 0 0 0 27h54.5',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 9,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
        svgEl('circle', {
          cx: 95,
          cy: 108,
          r: 7.5,
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 7.5,
        }),
        svgEl('path', {
          d: 'M95 78c-2.5-3-21-22.5-21-42a21 21 0 1 1 42 0c0 19.5-18.5 39-21 42z',
          mask: `url(#${pinMask})`,
        }),
      ];
    },
  },

  /** Плитка «Наші Спеціальності» — розкрита книга навчальних програм із закладинкою */
  specialty: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const coverMask = `${uid}-spec-cover`;
      const leftMask = `${uid}-spec-left`;
      const rightMask = `${uid}-spec-right`;
      const leftPagePath = 'M19 33C33 25 50 25.5 61.5 34.5V89C50 82.5 33 82 19 87.5Z';
      const rightPagePath = 'M109 33C95 25 78 25.5 66.5 34.5V89C78 82.5 95 82 109 87.5Z';

      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: coverMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('path', {
              d: leftPagePath,
              fill: '#000',
              stroke: '#000',
              'stroke-width': 9.5,
              'stroke-linejoin': 'round',
            }),
            svgEl('path', {
              d: rightPagePath,
              fill: '#000',
              stroke: '#000',
              'stroke-width': 9.5,
              'stroke-linejoin': 'round',
            }),
          ]),
          svgEl('mask', { id: leftMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('path', {
              d: 'M28 45Q41 41.5 53 45.5',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 5.5,
              'stroke-linecap': 'round',
            }),
            svgEl('path', {
              d: 'M28 58.5Q41 55 53 59',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 5.5,
              'stroke-linecap': 'round',
            }),
            svgEl('path', {
              d: 'M28 72Q38 69.5 47 72',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 5.5,
              'stroke-linecap': 'round',
            }),
          ]),
          svgEl('mask', { id: rightMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            // Акуратна закладинка-стрічка на правій сторінці
            svgEl('path', {
              d: 'M81 26v29.5l7-5.2 7 5.2V26.5z',
              fill: '#000',
              stroke: '#000',
              'stroke-width': 2,
              'stroke-linejoin': 'round',
            }),
            svgEl('path', {
              d: 'M76 70Q88 67 100 70.5',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 5.5,
              'stroke-linecap': 'round',
            }),
          ]),
        ]),
        // Зовнішня тверда обкладинка з виїмкою корінця
        svgEl('path', {
          d: 'M10.5 41a4.5 4.5 0 0 1 4.5-4.5h98a4.5 4.5 0 0 1 4.5 4.5v54a5 5 0 0 1-5 5H74.5c-3.5 3.8-6.8 5.5-10.5 5.5s-7-1.7-10.5-5.5H15.5a5 5 0 0 1-5-5V41z',
          mask: `url(#${coverMask})`,
        }),
        // Ліва та права сторінки
        svgEl('path', { d: leftPagePath, mask: `url(#${leftMask})` }),
        svgEl('path', { d: rightPagePath, mask: `url(#${rightMask})` }),
      ];
    },
  },

  /** Плитка «Терміни кампанії» — календар дат із годинником дедлайнів */
  dates: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const calMask = `${uid}-dates-cal`;
      const clockMask = `${uid}-dates-clock`;
      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: calMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('rect', { x: 33, y: 10, width: 16, height: 22, rx: 8, fill: '#000' }),
            svgEl('rect', { x: 65, y: 10, width: 16, height: 22, rx: 8, fill: '#000' }),
            svgEl('rect', { x: 14, y: 39, width: 88, height: 5, fill: '#000' }),
            svgEl('rect', { x: 28, y: 53, width: 11, height: 11, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 48, y: 53, width: 11, height: 11, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 68, y: 53, width: 11, height: 11, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 28, y: 73, width: 11, height: 11, rx: 3, fill: '#000' }),
            svgEl('rect', { x: 48, y: 73, width: 11, height: 11, rx: 3, fill: '#000' }),
            svgEl('circle', { cx: 91, cy: 91, r: 28, fill: '#000' }),
          ]),
          svgEl('mask', { id: clockMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('path', {
              d: 'M91 79v12l8 5',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 6,
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
            }),
          ]),
        ]),
        svgEl('rect', { x: 36.5, y: 13, width: 9, height: 18, rx: 4.5 }),
        svgEl('rect', { x: 68.5, y: 13, width: 9, height: 18, rx: 4.5 }),
        svgEl('rect', { x: 16, y: 21, width: 82, height: 86, rx: 13, mask: `url(#${calMask})` }),
        svgEl('circle', { cx: 91, cy: 91, r: 22, mask: `url(#${clockMask})` }),
      ];
    },
  },

  /** Плитка «Розклад занять» — відривний календар із цифрами 1 і 2 */
  schedule: {
    viewBox: '0 0 128 128',
    style: 'solid',
    render: (uid) => {
      const bgMask = `${uid}-sched-bg`;
      const oneMask = `${uid}-sched-one`;
      return [
        svgEl('defs', {}, [
          svgEl('mask', { id: bgMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('rect', { x: 48, y: 27, width: 66, height: 4.5, fill: '#000' }),
            svgEl('rect', { x: 97, y: 13, width: 4.5, height: 80, fill: '#000' }),
            svgEl('path', {
              d: 'M46 39l8 4 8-4 8 4 8-4 8 4 10-4',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 5,
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
            }),
            svgEl('path', {
              d: 'M64 56c0-4.5 3.6-7.5 8.5-7.5 4.6 0 8 2.8 8 6.8 0 4.6-4.5 7.8-15 15.2h16',
              fill: 'none',
              stroke: '#000',
              'stroke-width': 6.2,
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
            }),
            svgEl('g', { transform: 'translate(38 92) rotate(22) translate(-38 -92)' }, [
              svgEl('path', {
                d: 'M16 69l7.5 4.5 7.5-4.5 7.5 4.5 7.5-4.5 7.5 4.5 6.5-4.5V115H16V69z',
                fill: '#000',
                stroke: '#000',
                'stroke-width': 9,
                'stroke-linejoin': 'round',
              }),
            ]),
          ]),
          svgEl('mask', { id: oneMask }, [
            svgEl('rect', { width: 128, height: 128, fill: '#fff' }),
            svgEl('g', { transform: 'translate(38 92) rotate(22) translate(-38 -92)' }, [
              svgEl('path', {
                d: 'M33.5 87l5.5-4v22',
                fill: 'none',
                stroke: '#000',
                'stroke-width': 6.2,
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
              }),
              svgEl('line', {
                x1: 33,
                y1: 105,
                x2: 45,
                y2: 105,
                stroke: '#000',
                'stroke-width': 6.2,
                'stroke-linecap': 'round',
              }),
            ]),
          ]),
        ]),
        svgEl('g', { mask: `url(#${bgMask})` }, [
          svgEl('path', { d: 'M48 20a6 6 0 0 1 6-6h48l10 8v68l-11 3H48V20z' }),
          svgEl('path', { d: 'M49 39h49c0 22-4 37-13 53H37c8-15 12-31 12-53z' }),
        ]),
        svgEl(
          'g',
          {
            transform: 'translate(38 92) rotate(22) translate(-38 -92)',
            mask: `url(#${oneMask})`,
          },
          [
            svgEl('path', {
              d: 'M16 69l7.5 4.5 7.5-4.5 7.5 4.5 7.5-4.5 7.5 4.5 6.5-4.5v42a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V69z',
            }),
          ],
        ),
      ];
    },
  },
} satisfies Record<string, IconDefinition>;
