export interface FabricThicknessSpec {
  gsm: number;
  tierLabel: string;
  malayalamLabel: string;
  badge: string;
  level: 1 | 2 | 3 | 4;
  weave: string;
  feel: string;
  bestFor: string;
}

export const TRENDING_THICKNESS_TIERS: FabricThicknessSpec[] = [
  {
    gsm: 240,
    tierLabel: '240 GSM · Ultra-Heavy Boxy',
    malayalamLabel: 'ഹെവിവെയ്റ്റ് ബോക്സി · കട്ടി കൂടുതൽ',
    badge: 'Trending Heavyweight',
    level: 4,
    weave: '100% Super Combed French-Terry Feel Jersey',
    feel: 'Architectural boxy drape, thick 1.25" collar rib, zero cling',
    bestFor: 'Oversized street silhouettes, evening campus fits & layering',
  },
  {
    gsm: 220,
    tierLabel: '220 GSM · Studio Heavy Cotton',
    malayalamLabel: 'സ്റ്റുഡിയോ ഹെവി കോട്ടൺ',
    badge: 'Most Popular',
    level: 3,
    weave: '100% Bio-Washed Combed Ring-Spun Cotton',
    feel: 'Structured mid-heavy drape with zero transparency on white & beige',
    bestFor: 'All-day college wear, crisp prints & clean boxy structure',
  },
  {
    gsm: 200,
    tierLabel: '200 GSM · Everyday Street',
    malayalamLabel: 'എവരിഡേ സ്ട്രീറ്റ് കട്ടി',
    badge: 'Balanced All-Season',
    level: 2,
    weave: '100% Enzyme-Washed Combed Cotton',
    feel: 'Soft breathable handfeel with neat shoulder hold',
    bestFor: 'Daily lectures, road trips & warm Kerala afternoons',
  },
  {
    gsm: 180,
    tierLabel: '180 GSM · Coastal Light',
    malayalamLabel: 'കോസ്റ്റൽ ലൈറ്റ് കോട്ടൺ',
    badge: 'Summer Breathable',
    level: 1,
    weave: '100% Airy Single-Jersey Combed Cotton',
    feel: 'Feather-light coastal airflow, soft drape without bulk',
    bestFor: 'Humid coastal weather, beach walks & clean chest-script tees',
  },
];

export function getFabricThickness(gsm: number): FabricThicknessSpec {
  if (gsm >= 240) return TRENDING_THICKNESS_TIERS[0];
  if (gsm >= 215) return TRENDING_THICKNESS_TIERS[1];
  if (gsm >= 195) return TRENDING_THICKNESS_TIERS[2];
  return TRENDING_THICKNESS_TIERS[3];
}
