'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import WeightChart from '@/components/WeightChart';
import MacroDonut from '@/components/MacroDonut';
import MacroTimeline from '@/components/MacroTimeline';
import CalorieChart from '@/components/CalorieChart';
import WeightEntryModal from '@/components/WeightEntryModal';
import MacroEntryModal from '@/components/MacroEntryModal';
import { WeightEntry, MacroEntry } from '@/types';
import {
  getWeightStats,
  getDailyMacroSummaries,
  formatDate,
  formatDateFull,
} from '@/lib/utils';
import {
  TrendingDown,
  TrendingUp,
  Minus,
  Scale,
  Flame,
  Beef,
  Wheat,
  Droplets,
  Trash2,
  Loader2,
  Dumbbell,
} from 'lucide-react';

export default function Dashboard() {
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [macroEntries, setMacroEntries] = useState<MacroEntry[]>([]);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [showMacroModal, setShowMacroModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [weightRes, macroRes] = await Promise.all([
        fetch('/api/weight'),
        fetch('/api/macros'),
      ]);
      const weight = await weightRes.json();
      const macros = await macroRes.json();
      setWeightEntries(Array.isArray(weight) ? weight : []);
      setMacroEntries(Array.isArray(macros) ? macros : []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stats = getWeightStats(weightEntries);
  const macroSummaries = getDailyMacroSummaries(macroEntries);
  const todayStr = new Date().toISOString().split('T')[0];
  const todayMacros = macroSummaries.find((s) => s.date === todayStr);

  const handleWeightAdded = () => {
    setShowWeightModal(false);
    fetchData();
  };

  const handleMacroAdded = () => {
    setShowMacroModal(false);
    fetchData();
  };

  const deleteWeight = async (id: number) => {
    try {
      await fetch(`/api/weight?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error('Failed to delete weight entry:', error);
    }
  };

  const deleteMacro = async (id: number) => {
    try {
      await fetch(`/api/macros?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error('Failed to delete macro entry:', error);
    }
  };

  const TrendIcon =
    stats.trend === 'up'
      ? TrendingUp
      : stats.trend === 'down'
      ? TrendingDown
      : Minus;

  const trendColor =
    stats.trend === 'up'
      ? 'text-terracotta-500'
      : stats.trend === 'down'
      ? 'text-sage-500'
      : 'text-earth-400';

  // Recent entries (last 10 combined, sorted by date desc)
  const recentWeights = [...weightEntries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const recentMacros = [...macroEntries]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 8);

  if (loading) {
    return (
      <div className="min-h-screen bg-earth-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-sage-500" />
          <p className="text-earth-500 text-sm">Loading your data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-earth-50">
      <Header
        onLogWeight={() => setShowWeightModal(true)}
        onLogMeal={() => setShowMacroModal(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Empty state */}
        {weightEntries.length === 0 && macroEntries.length === 0 && (
          <div className="card text-center py-16 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-sage-100 flex items-center justify-center mx-auto mb-4">
              <Dumbbell className="w-8 h-8 text-sage-500" />
            </div>
            <h2 className="text-xl font-bold text-earth-800 mb-2">
              Welcome to TCSIA!
            </h2>
            <p className="text-earth-500 max-w-md mx-auto mb-6">
              Tu&apos;s Custom Self-Improvement App is ready to go. Start by
              logging your first weight or meal to see your dashboard come to
              life.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowWeightModal(true)}
                className="btn-primary"
              >
                <Scale className="w-4 h-4" />
                Log Your Weight
              </button>
              <button
                onClick={() => setShowMacroModal(true)}
                className="btn-secondary"
              >
                <Flame className="w-4 h-4" />
                Log a Meal
              </button>
            </div>
          </div>
        )}

        {/* Bento Grid Dashboard */}
        {(weightEntries.length > 0 || macroEntries.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-min">
            {/* ── Weight Trend Chart ── Large card (2 cols, 2 rows) */}
            <div className="card lg:col-span-2 lg:row-span-2 flex flex-col">
              <h3 className="text-sm font-semibold text-earth-600 mb-3 flex items-center gap-2">
                <Scale className="w-4 h-4 text-terracotta-400" />
                Weight Trend
              </h3>
              <div className="flex-1 min-h-[280px]">
                <WeightChart data={weightEntries} />
              </div>
            </div>

            {/* ── Today's Weight ── */}
            <div className="card flex flex-col justify-between">
              <h3 className="text-sm font-semibold text-earth-600 mb-2">
                Current Weight
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-earth-800">
                  {stats.current ?? '—'}
                </span>
                {stats.current && (
                  <span className="text-lg text-earth-400">lbs</span>
                )}
              </div>
              {stats.change7d !== null && (
                <div className={`flex items-center gap-1 mt-2 ${trendColor}`}>
                  <TrendIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {stats.change7d > 0 ? '+' : ''}
                    {stats.change7d} lbs
                  </span>
                  <span className="text-xs text-earth-400 ml-1">7d</span>
                </div>
              )}
            </div>

            {/* ── Weight Stats ── */}
            <div className="card">
              <h3 className="text-sm font-semibold text-earth-600 mb-3">
                Weight Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-earth-500">7-Day Avg</span>
                  <span className="text-sm font-semibold text-earth-700">
                    {stats.average7d ?? '—'}{' '}
                    <span className="text-earth-400 font-normal">lbs</span>
                  </span>
                </div>
                <div className="h-px bg-earth-100" />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-earth-500">30-Day Avg</span>
                  <span className="text-sm font-semibold text-earth-700">
                    {stats.average30d ?? '—'}{' '}
                    <span className="text-earth-400 font-normal">lbs</span>
                  </span>
                </div>
                <div className="h-px bg-earth-100" />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-earth-500">30-Day Change</span>
                  <span
                    className={`text-sm font-semibold ${
                      stats.change30d !== null && stats.change30d < 0
                        ? 'text-sage-600'
                        : stats.change30d !== null && stats.change30d > 0
                        ? 'text-terracotta-500'
                        : 'text-earth-500'
                    }`}
                  >
                    {stats.change30d !== null
                      ? `${stats.change30d > 0 ? '+' : ''}${stats.change30d} lbs`
                      : '—'}
                  </span>
                </div>
                <div className="h-px bg-earth-100" />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-earth-500">Entries</span>
                  <span className="text-sm font-semibold text-earth-700">
                    {weightEntries.length}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Today's Macros Donut ── */}
            <div className="card md:col-span-1 flex flex-col">
              <h3 className="text-sm font-semibold text-earth-600 mb-2 flex items-center gap-2">
                <Flame className="w-4 h-4 text-terracotta-400" />
                Today&apos;s Macros
              </h3>
              <div className="flex-1 min-h-[200px]">
                <MacroDonut data={todayMacros} />
              </div>
            </div>

            {/* ── Quick Macro Stats ── */}
            <div className="card">
              <h3 className="text-sm font-semibold text-earth-600 mb-3">
                Today&apos;s Breakdown
              </h3>
              {todayMacros ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-terracotta-400" />
                      <span className="text-xs text-earth-500">Calories</span>
                    </div>
                    <span className="text-sm font-semibold text-earth-700">
                      {todayMacros.totalCalories} kcal
                    </span>
                  </div>
                  <div className="h-px bg-earth-100" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Beef className="w-3.5 h-3.5 text-sage-500" />
                      <span className="text-xs text-earth-500">Protein</span>
                    </div>
                    <span className="text-sm font-semibold text-sage-600">
                      {todayMacros.totalProtein}g
                    </span>
                  </div>
                  <div className="h-px bg-earth-100" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wheat className="w-3.5 h-3.5 text-yellow-600" />
                      <span className="text-xs text-earth-500">Carbs</span>
                    </div>
                    <span className="text-sm font-semibold text-yellow-600">
                      {todayMacros.totalCarbs}g
                    </span>
                  </div>
                  <div className="h-px bg-earth-100" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Droplets className="w-3.5 h-3.5 text-terracotta-400" />
                      <span className="text-xs text-earth-500">Fat</span>
                    </div>
                    <span className="text-sm font-semibold text-terracotta-500">
                      {todayMacros.totalFat}g
                    </span>
                  </div>
                  <div className="h-px bg-earth-100" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-earth-500">Meals logged</span>
                    <span className="text-sm font-semibold text-earth-700">
                      {todayMacros.meals.length}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-earth-400">
                  <p className="text-sm">No meals logged today</p>
                  <button
                    onClick={() => setShowMacroModal(true)}
                    className="text-sm text-sage-500 hover:text-sage-600 font-medium mt-2"
                  >
                    + Add a meal
                  </button>
                </div>
              )}
            </div>

            {/* ── Macro Timeline Chart ── (2 cols) */}
            <div className="card lg:col-span-2 flex flex-col">
              <h3 className="text-sm font-semibold text-earth-600 mb-3 flex items-center gap-2">
                <Beef className="w-4 h-4 text-sage-400" />
                Macro Trends (Last 14 Days)
              </h3>
              <div className="flex-1 min-h-[220px]">
                <MacroTimeline data={macroSummaries} />
              </div>
            </div>

            {/* ── Calorie Trend Chart ── (2 cols) */}
            <div className="card lg:col-span-2 flex flex-col">
              <h3 className="text-sm font-semibold text-earth-600 mb-3 flex items-center gap-2">
                <Flame className="w-4 h-4 text-yellow-500" />
                Calorie Trend (Last 14 Days)
              </h3>
              <div className="flex-1 min-h-[220px]">
                <CalorieChart data={macroSummaries} />
              </div>
            </div>

            {/* ── Recent Weight Entries ── (2 cols) */}
            <div className="card lg:col-span-2">
              <h3 className="text-sm font-semibold text-earth-600 mb-3">
                Recent Weight Entries
              </h3>
              {recentWeights.length === 0 ? (
                <p className="text-sm text-earth-400 py-4 text-center">
                  No weight entries yet
                </p>
              ) : (
                <div className="space-y-2">
                  {recentWeights.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-earth-50/50 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sage-100 flex items-center justify-center">
                          <Scale className="w-4 h-4 text-sage-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-earth-700">
                            {entry.weight} lbs
                          </p>
                          <p className="text-xs text-earth-400">
                            {formatDate(entry.date)}
                            {entry.notes && ` · ${entry.notes}`}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteWeight(entry.id)}
                        className="p-1.5 rounded-lg text-earth-300 hover:text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Recent Meal Entries ── (2 cols) */}
            <div className="card lg:col-span-2">
              <h3 className="text-sm font-semibold text-earth-600 mb-3">
                Recent Meals
              </h3>
              {recentMacros.length === 0 ? (
                <p className="text-sm text-earth-400 py-4 text-center">
                  No meals logged yet
                </p>
              ) : (
                <div className="space-y-2">
                  {recentMacros.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-earth-50/50 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-terracotta-100 flex items-center justify-center flex-shrink-0">
                          <Flame className="w-4 h-4 text-terracotta-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-earth-700 truncate">
                            {entry.meal_name}
                          </p>
                          <div className="flex gap-2 text-xs text-earth-400">
                            <span>{formatDate(entry.date)}</span>
                            <span>·</span>
                            <span className="text-terracotta-500 font-medium">
                              {entry.calories} kcal
                            </span>
                            <span className="hidden sm:inline">
                              P:{entry.protein}g C:{entry.carbs}g F:{entry.fat}g
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteMacro(entry.id)}
                        className="p-1.5 rounded-lg text-earth-300 hover:text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {showWeightModal && (
        <WeightEntryModal
          onClose={() => setShowWeightModal(false)}
          onSave={handleWeightAdded}
        />
      )}
      {showMacroModal && (
        <MacroEntryModal
          onClose={() => setShowMacroModal(false)}
          onSave={handleMacroAdded}
        />
      )}
    </div>
  );
}
