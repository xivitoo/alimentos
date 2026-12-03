export type EuAllergenId =
  | 'gluten'
  | 'milk'
  | 'nuts'
  | 'peanuts'
  | 'eggs'
  | 'soybeans'
  | 'fish'
  | 'crustaceans'
  | 'molluscs'
  | 'sesame'
  | 'mustard'
  | 'celery'
  | 'lupin'
  | 'sulphites';

export interface AllergenDefinition {
  id: EuAllergenId;
  label: string;
  shortLabel: string;
  description: string;
  offTags: string[];
  keywords: string[];
}

export interface AllergenProfile {
  enabledAllergens: EuAllergenId[];
  customKeywords: string[];
}

export interface FoodNutriments {
  energyKcal100g?: number;
  fat100g?: number;
  saturatedFat100g?: number;
  carbohydrates100g?: number;
  sugars100g?: number;
  fiber100g?: number;
  proteins100g?: number;
  salt100g?: number;
}

export type NutriScoreGrade = 'a' | 'b' | 'c' | 'd' | 'e';
export type NovaGroup = 1 | 2 | 3 | 4;

export interface FoodProduct {
  code: string;
  name: string;
  brands: string;
  quantity: string;
  imageUrl?: string;
  imageSmallUrl?: string;
  nutriscoreGrade?: NutriScoreGrade;
  novaGroup?: NovaGroup;
  ecoscoreGrade?: NutriScoreGrade;
  ingredientsText: string;
  allergensTags: string[];
  tracesTags: string[];
  allergensFromIngredients: string;
  nutriments: FoodNutriments;
  fetchedAt: number;
}

export interface HistoryEntry {
  code: string;
  product: FoodProduct;
  scannedAt: number;
  isFavorite: boolean;
  scanCount: number;
}

export type AllergenStatus = 'danger' | 'warning' | 'safe';

export interface AllergenEvaluation {
  status: AllergenStatus;
  matchedAllergens: string[];
  matchedTraces: string[];
  matchedTermsForHighlight: string[];
  missingDataReason?: string;
  hasEmptyProfile: boolean;
}

export type AppTab = 'scan' | 'history' | 'allergens';
export type ThemeMode = 'light' | 'dark';
export type HistoryFilter = 'all' | 'alerts' | 'safe' | 'favorites';
