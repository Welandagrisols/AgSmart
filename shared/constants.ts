// Kenyan Counties and Wards
export const KENYAN_COUNTIES = {
  'Nairobi': ['Westlands', 'Dagoretti', 'Langata', 'Kibra', 'Roysambu'],
  'Kiambu': ['Gatundu South', 'Juja', 'Thika Town', 'Ruiru', 'Githunguri'],
  'Nakuru': ['Nakuru Town East', 'Gilgil', 'Naivasha', 'Molo', 'Njoro'],
  'Meru': ['Imenti Central', 'Imenti North', 'Imenti South', 'Tigania West'],
  'Trans Nzoia': ['Kwanza', 'Endebess', 'Saboti', 'Kiminini'],
  'Uasin Gishu': ['Ainabkoi', 'Kapseret', 'Kesses', 'Moiben', 'Soy', 'Turbo'],
  'Bungoma': ['Bumula', 'Kabuchai', 'Kanduyi', 'Kimilili', 'Mt Elgon', 'Sirisia', 'Tongaren', 'Webuye East', 'Webuye West'],
  'Machakos': ['Athi River', 'Kangundo', 'Kathiani', 'Machakos Town', 'Masinga', 'Matungulu', 'Mavoko', 'Mwala'],
} as const;

export type County = keyof typeof KENYAN_COUNTIES;
export type Ward = typeof KENYAN_COUNTIES[County][number];

// Crop Types
export const CROPS = [
  { name: 'Maize', icon: '🌽', season: 'Long Rains/Short Rains', category: 'Cereals' },
  { name: 'Beans', icon: '🫘', season: 'Long Rains/Short Rains', category: 'Legumes' },
  { name: 'Coffee', icon: '☕', season: 'Perennial/Year Round', category: 'Cash Crops' },
  { name: 'Tomatoes', icon: '🍅', season: 'Year Round', category: 'Vegetables' },
  { name: 'Kales', icon: '🥬', season: 'Year Round', category: 'Vegetables' },
  { name: 'Potatoes', icon: '🥔', season: 'Long Rains', category: 'Tubers' },
  { name: 'Cabbage', icon: '🥗', season: 'Year Round', category: 'Vegetables' },
] as const;

export type CropName = typeof CROPS[number]['name'];

// Productivity Benchmarks (kg per m²)
export const PRODUCTIVITY_BENCHMARKS: Record<CropName, {
  poor: number;
  average: number;
  good: number;
  excellent: number;
}> = {
  'Maize': {
    poor: 0.18,
    average: 0.40,
    good: 0.60,
    excellent: 0.80
  },
  'Beans': {
    poor: 0.08,
    average: 0.12,
    good: 0.16,
    excellent: 0.20
  },
  'Tomatoes': {
    poor: 2.0,
    average: 4.0,
    good: 6.0,
    excellent: 8.0
  },
  'Kales': {
    poor: 1.5,
    average: 2.5,
    good: 4.0,
    excellent: 5.5
  },
  'Potatoes': {
    poor: 1.5,
    average: 2.5,
    good: 3.5,
    excellent: 4.5
  },
  'Cabbage': {
    poor: 2.5,
    average: 4.0,
    good: 6.0,
    excellent: 8.0
  },
  'Coffee': {
    poor: 0.3,
    average: 0.5,
    good: 0.7,
    excellent: 1.0
  }
};

// Performance Rating Helper
export function calculatePerformanceRating(crop: CropName, productivityPerSqM: number): string {
  const benchmark = PRODUCTIVITY_BENCHMARKS[crop];
  if (!benchmark) return 'Unknown';
  
  if (productivityPerSqM >= benchmark.excellent) return 'Excellent';
  if (productivityPerSqM >= benchmark.good) return 'Good';
  if (productivityPerSqM >= benchmark.average) return 'Average';
  if (productivityPerSqM >= benchmark.poor) return 'Below Average';
  return 'Poor';
}

// Percentile Calculator
export function calculatePercentile(crop: CropName, productivityPerSqM: number): number {
  const benchmark = PRODUCTIVITY_BENCHMARKS[crop];
  if (!benchmark) return 50;
  
  if (productivityPerSqM >= benchmark.excellent) return 95;
  if (productivityPerSqM >= benchmark.good) return 75;
  if (productivityPerSqM >= benchmark.average) return 50;
  return 25;
}

// Farm Record Statuses
export const FARM_RECORD_STATUSES = [
  'planted',
  'growing',
  'flowering',
  'harvesting',
  'harvested',
  'failed'
] as const;

export type FarmRecordStatus = typeof FARM_RECORD_STATUSES[number];

// Market Listing Categories
export const MARKET_CATEGORIES = [
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Tools & Equipment',
  'Produce',
  'Livestock',
  'Other'
] as const;

export type MarketCategory = typeof MARKET_CATEGORIES[number];
