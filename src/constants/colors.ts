import type { ProductColor } from '../types';

export const COLOR_META: Record<
  ProductColor,
  {
    en: ProductColor;
    ml: string;
    hex: string;
  }
> = {
  Black: { en: 'Black', ml: 'കറുപ്പ്', hex: '#171412' },
  White: { en: 'White', ml: 'വെള്ള', hex: '#FFFFFF' },
  Beige: { en: 'Beige', ml: 'ബെയ്ജ്', hex: '#E8DCCB' },
  'Sage Green': { en: 'Sage Green', ml: 'സേജ് പച്ച', hex: '#8B9D77' },
};

export function formatColorWithMalayalam(color: ProductColor): string {
  const meta = COLOR_META[color];
  return meta ? `${meta.ml} · ${meta.en}` : color;
}
