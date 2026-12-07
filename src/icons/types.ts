export type SvgAttrValue = string | number;

export type SvgTagName =
  | 'defs'
  | 'mask'
  | 'clipPath'
  | 'g'
  | 'path'
  | 'rect'
  | 'circle'
  | 'line'
  | 'polyline'
  | 'ellipse';

export interface SvgNode {
  tag: SvgTagName;
  attrs: Record<string, SvgAttrValue>;
  children?: SvgNode[];
}

export type IconRenderStyle = 'solid' | 'stroke';

export interface IconDefinition {
  viewBox: string;
  style: IconRenderStyle;
  strokeWidth?: number;
  render: (uid: string) => SvgNode[];
}

/**
 * Компактний конструктор вузлів SVG для декларативного рендерингу через Vue h().
 */
export const svgEl = (
  tag: SvgTagName,
  attrs: Record<string, SvgAttrValue> = {},
  children?: SvgNode[],
): SvgNode => (children ? { tag, attrs, children } : { tag, attrs });
