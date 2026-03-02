export interface WeightEntry {
  id: number;
  date: string;
  weight: number;
  unit: string;
  notes: string | null;
  created_at: string;
}

export interface MacroEntry {
  id: number;
  date: string;
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_size: string | null;
  source: string;
  created_at: string;
}

export interface DailyMacroSummary {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  meals: MacroEntry[];
}

export interface FoodSearchResult {
  name: string;
  brand: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_size: string;
  barcode: string;
}

export interface WeightStats {
  current: number | null;
  average7d: number | null;
  average30d: number | null;
  change7d: number | null;
  change30d: number | null;
  trend: 'up' | 'down' | 'stable' | null;
}
