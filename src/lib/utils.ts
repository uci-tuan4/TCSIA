import { WeightEntry, MacroEntry, DailyMacroSummary, WeightStats } from '@/types';

export function calculateMovingAverage(
  data: WeightEntry[],
  window: number = 7
): (number | null)[] {
  return data.map((_, index) => {
    if (index < window - 1) return null;
    const slice = data.slice(index - window + 1, index + 1);
    const avg = slice.reduce((sum, entry) => sum + entry.weight, 0) / window;
    return Math.round(avg * 100) / 100;
  });
}

export function getDailyMacroSummaries(entries: MacroEntry[]): DailyMacroSummary[] {
  const byDate = new Map<string, MacroEntry[]>();

  entries.forEach(entry => {
    const existing = byDate.get(entry.date) || [];
    existing.push(entry);
    byDate.set(entry.date, existing);
  });

  return Array.from(byDate.entries())
    .map(([date, meals]) => ({
      date,
      totalCalories: Math.round(meals.reduce((sum, m) => sum + m.calories, 0)),
      totalProtein: Math.round(meals.reduce((sum, m) => sum + m.protein, 0)),
      totalCarbs: Math.round(meals.reduce((sum, m) => sum + m.carbs, 0)),
      totalFat: Math.round(meals.reduce((sum, m) => sum + m.fat, 0)),
      meals,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getWeightStats(entries: WeightEntry[]): WeightStats {
  if (entries.length === 0) {
    return {
      current: null,
      average7d: null,
      average30d: null,
      change7d: null,
      change30d: null,
      trend: null,
    };
  }

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const current = sorted[0].weight;

  const last7 = sorted.slice(0, 7);
  const last30 = sorted.slice(0, 30);

  const average7d = last7.reduce((sum, e) => sum + e.weight, 0) / last7.length;
  const average30d = last30.reduce((sum, e) => sum + e.weight, 0) / last30.length;

  const change7d =
    last7.length >= 2 ? current - last7[last7.length - 1].weight : null;
  const change30d =
    last30.length >= 2 ? current - last30[last30.length - 1].weight : null;

  let trend: 'up' | 'down' | 'stable' | null = null;
  if (change7d !== null) {
    if (change7d > 0.5) trend = 'up';
    else if (change7d < -0.5) trend = 'down';
    else trend = 'stable';
  }

  return {
    current: Math.round(current * 10) / 10,
    average7d: Math.round(average7d * 10) / 10,
    average30d: Math.round(average30d * 10) / 10,
    change7d: change7d !== null ? Math.round(change7d * 10) / 10 : null,
    change30d: change30d !== null ? Math.round(change30d * 10) / 10 : null,
    trend,
  };
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDateFull(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
