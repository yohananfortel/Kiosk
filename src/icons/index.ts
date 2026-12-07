import { TILE_ICONS } from './tileIcons';
import { UI_ICONS } from './uiIcons';
import type { IconDefinition } from './types';

export { TILE_ICONS } from './tileIcons';
export { UI_ICONS } from './uiIcons';
export type { IconDefinition, IconRenderStyle, SvgNode } from './types';

/**
 * Єдиний реєстр усіх SVG-іконок кіоску.
 * Щоб змінити, додати чи видалити іконку — достатньо відредагувати tileIcons.ts або uiIcons.ts.
 */
export const KIOSK_ICONS = {
  ...TILE_ICONS,
  ...UI_ICONS,
} as const satisfies Record<string, IconDefinition>;

export type KioskIconName = keyof typeof KIOSK_ICONS;

export function hasKioskIcon(name: string): name is KioskIconName {
  return Object.prototype.hasOwnProperty.call(KIOSK_ICONS, name);
}

export function getKioskIcon(name: string): IconDefinition | undefined {
  return hasKioskIcon(name) ? KIOSK_ICONS[name] : undefined;
}
