import type { components } from '@/shared/api/schema.gen';

export type CategoryColor = components['schemas']['CategoryColor'];

/**
 * Contract color code to design token. The contract list is provisional
 * (CategoryColor) and differs from the 12 design swatches in three codes;
 * red, yellow and pink map to the nearest remaining swatch until the
 * contract adopts the design codes (reported gap).
 */
/** Ordered as the design palette (12 swatches, 6 per row). */
export const categoryColors: CategoryColor[] = [
  'blue',
  'yellow',
  'violet',
  'pink',
  'red',
  'orange',
  'amber',
  'lime',
  'green',
  'teal',
  'cyan',
  'slate',
];

export const categoryColorClass: Record<
  CategoryColor,
  { bg: string; text: string; ring: string; token: string }
> = {
  blue: { bg: 'bg-cat-blue', text: 'text-cat-blue', ring: 'ring-cat-blue', token: 'blue' },
  violet: {
    bg: 'bg-cat-violet',
    text: 'text-cat-violet',
    ring: 'ring-cat-violet',
    token: 'violet',
  },
  orange: {
    bg: 'bg-cat-orange',
    text: 'text-cat-orange',
    ring: 'ring-cat-orange',
    token: 'orange',
  },
  amber: { bg: 'bg-cat-amber', text: 'text-cat-amber', ring: 'ring-cat-amber', token: 'amber' },
  lime: { bg: 'bg-cat-lime', text: 'text-cat-lime', ring: 'ring-cat-lime', token: 'lime' },
  green: { bg: 'bg-cat-green', text: 'text-cat-green', ring: 'ring-cat-green', token: 'green' },
  teal: { bg: 'bg-cat-teal', text: 'text-cat-teal', ring: 'ring-cat-teal', token: 'teal' },
  cyan: { bg: 'bg-cat-cyan', text: 'text-cat-cyan', ring: 'ring-cat-cyan', token: 'cyan' },
  slate: { bg: 'bg-cat-slate', text: 'text-cat-slate', ring: 'ring-cat-slate', token: 'slate' },
  red: { bg: 'bg-cat-rose', text: 'text-cat-rose', ring: 'ring-cat-rose', token: 'rose' },
  pink: {
    bg: 'bg-cat-fuchsia',
    text: 'text-cat-fuchsia',
    ring: 'ring-cat-fuchsia',
    token: 'fuchsia',
  },
  yellow: {
    bg: 'bg-cat-indigo',
    text: 'text-cat-indigo',
    ring: 'ring-cat-indigo',
    token: 'indigo',
  },
};
