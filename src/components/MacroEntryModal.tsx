'use client';

import { useState } from 'react';
import { X, UtensilsCrossed, Search, Loader2 } from 'lucide-react';
import { FoodSearchResult } from '@/types';

interface MacroEntryModalProps {
  onClose: () => void;
  onSave: () => void;
}

export default function MacroEntryModal({ onClose, onSave }: MacroEntryModalProps) {
  const [activeTab, setActiveTab] = useState<'manual' | 'search'>('manual');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Food search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/food-search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const selectFood = (food: FoodSearchResult) => {
    setMealName(food.name + (food.brand ? ` (${food.brand})` : ''));
    setCalories(String(food.calories));
    setProtein(String(food.protein));
    setCarbs(String(food.carbs));
    setFat(String(food.fat));
    setActiveTab('manual');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!mealName.trim()) {
      setError('Please enter a meal name');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/macros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          meal_name: mealName.trim(),
          calories: parseFloat(calories) || 0,
          protein: parseFloat(protein) || 0,
          carbs: parseFloat(carbs) || 0,
          fat: parseFloat(fat) || 0,
          source: activeTab === 'search' ? 'openfoodfacts' : 'manual',
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      onSave();
    } catch {
      setError('Failed to save meal. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop" onClick={onClose}>
      <div className="absolute inset-0 bg-earth-900/30 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-earth-200 modal-content max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-terracotta-100 flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5 text-terracotta-600" />
            </div>
            <h2 className="text-lg font-bold text-earth-800">Log Meal</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-earth-400 hover:text-earth-600 hover:bg-earth-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mx-6 p-1 bg-earth-100 rounded-xl flex-shrink-0">
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'manual'
                ? 'bg-white text-earth-800 shadow-sm'
                : 'text-earth-500 hover:text-earth-700'
            }`}
          >
            Manual Entry
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'search'
                ? 'bg-white text-earth-800 shadow-sm'
                : 'text-earth-500 hover:text-earth-700'
            }`}
          >
            Search Food
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {/* Search Tab */}
          {activeTab === 'search' && (
            <div className="px-6 pt-4 pb-2">
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search foods (e.g. chicken breast)..."
                  className="input flex-1"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={searching}
                  className="btn-primary px-3"
                >
                  {searching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Search Results */}
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {searchResults.length === 0 && !searching && searchQuery && (
                  <p className="text-sm text-earth-400 text-center py-4">
                    No results found. Try a different search term.
                  </p>
                )}
                {searching && (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-5 h-5 animate-spin text-sage-500 mr-2" />
                    <span className="text-sm text-earth-500">Searching...</span>
                  </div>
                )}
                {searchResults.map((food, i) => (
                  <button
                    key={i}
                    onClick={() => selectFood(food)}
                    className="w-full text-left p-3 rounded-xl border border-earth-200 hover:border-sage-300 hover:bg-sage-50/50 transition-all"
                  >
                    <p className="text-sm font-medium text-earth-800 truncate">
                      {food.name}
                    </p>
                    {food.brand && (
                      <p className="text-xs text-earth-400 truncate">{food.brand}</p>
                    )}
                    <div className="flex gap-3 mt-1.5 text-xs text-earth-500">
                      <span className="font-medium text-terracotta-500">{food.calories} kcal</span>
                      <span>P: {food.protein}g</span>
                      <span>C: {food.carbs}g</span>
                      <span>F: {food.fat}g</span>
                      <span className="text-earth-400">per {food.serving_size}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Manual Entry Form */}
          <form onSubmit={handleSubmit} className="px-6 pt-4 pb-6 space-y-4">
            {activeTab === 'manual' && (
              <>
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Meal Name</label>
                  <input
                    type="text"
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    placeholder="e.g. Grilled chicken with rice"
                    className="input"
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Calories (kcal)</label>
                    <input
                      type="number"
                      step="1"
                      value={calories}
                      onChange={(e) => setCalories(e.target.value)}
                      placeholder="0"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Protein (g)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={protein}
                      onChange={(e) => setProtein(e.target.value)}
                      placeholder="0"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Carbs (g)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={carbs}
                      onChange={(e) => setCarbs(e.target.value)}
                      placeholder="0"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Fat (g)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={fat}
                      onChange={(e) => setFat(e.target.value)}
                      placeholder="0"
                      className="input"
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-secondary flex-1 justify-center">
                {saving ? 'Saving...' : 'Save Meal'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
