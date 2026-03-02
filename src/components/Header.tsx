'use client';

import { Scale, UtensilsCrossed, Leaf } from 'lucide-react';

interface HeaderProps {
  onLogWeight: () => void;
  onLogMeal: () => void;
}

export default function Header({ onLogWeight, onLogMeal }: HeaderProps) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-earth-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sage-500 flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-earth-800 leading-tight">TCSIA</h1>
              <p className="text-xs text-earth-500 leading-tight hidden sm:block">
                Tu&apos;s Custom Self-Improvement App
              </p>
            </div>
          </div>

          {/* Date */}
          <p className="text-sm text-earth-500 hidden md:block">{today}</p>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button onClick={onLogWeight} className="btn-primary">
              <Scale className="w-4 h-4" />
              <span className="hidden sm:inline">Log Weight</span>
            </button>
            <button onClick={onLogMeal} className="btn-secondary">
              <UtensilsCrossed className="w-4 h-4" />
              <span className="hidden sm:inline">Log Meal</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
