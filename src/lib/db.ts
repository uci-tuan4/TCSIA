import fs from 'fs';
import path from 'path';
import { WeightEntry, MacroEntry } from '@/types';

interface AppData {
  weightEntries: WeightEntry[];
  macroEntries: MacroEntry[];
  nextWeightId: number;
  nextMacroId: number;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'tcsia.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getDefaultData(): AppData {
  return {
    weightEntries: [],
    macroEntries: [],
    nextWeightId: 1,
    nextMacroId: 1,
  };
}

export function readData(): AppData {
  ensureDataDir();
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (error) {
    console.error('Error reading data file:', error);
  }
  return getDefaultData();
}

export function writeData(data: AppData): void {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// ── Weight operations ──

export function getAllWeightEntries(days?: number): WeightEntry[] {
  const data = readData();
  let entries = data.weightEntries.sort((a, b) => a.date.localeCompare(b.date));

  if (days) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    entries = entries.filter((e) => e.date >= cutoffStr);
  }

  return entries;
}

export function addWeightEntry(
  date: string,
  weight: number,
  unit: string = 'lbs',
  notes: string | null = null
): WeightEntry {
  const data = readData();

  // Upsert: if entry for this date exists, update it
  const existingIndex = data.weightEntries.findIndex((e) => e.date === date);

  if (existingIndex >= 0) {
    data.weightEntries[existingIndex] = {
      ...data.weightEntries[existingIndex],
      weight,
      unit,
      notes,
    };
    writeData(data);
    return data.weightEntries[existingIndex];
  }

  const entry: WeightEntry = {
    id: data.nextWeightId++,
    date,
    weight,
    unit,
    notes,
    created_at: new Date().toISOString(),
  };

  data.weightEntries.push(entry);
  writeData(data);
  return entry;
}

export function deleteWeightEntry(id: number): boolean {
  const data = readData();
  const before = data.weightEntries.length;
  data.weightEntries = data.weightEntries.filter((e) => e.id !== id);
  if (data.weightEntries.length < before) {
    writeData(data);
    return true;
  }
  return false;
}

// ── Macro operations ──

export function getAllMacroEntries(date?: string, days?: number): MacroEntry[] {
  const data = readData();
  let entries = data.macroEntries.sort(
    (a, b) => a.date.localeCompare(b.date) || a.id - b.id
  );

  if (date) {
    entries = entries.filter((e) => e.date === date);
  } else if (days) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    entries = entries.filter((e) => e.date >= cutoffStr);
  }

  return entries;
}

export function addMacroEntry(
  date: string,
  meal_name: string,
  calories: number = 0,
  protein: number = 0,
  carbs: number = 0,
  fat: number = 0,
  serving_size: string | null = null,
  source: string = 'manual'
): MacroEntry {
  const data = readData();

  const entry: MacroEntry = {
    id: data.nextMacroId++,
    date,
    meal_name,
    calories,
    protein,
    carbs,
    fat,
    serving_size,
    source,
    created_at: new Date().toISOString(),
  };

  data.macroEntries.push(entry);
  writeData(data);
  return entry;
}

export function deleteMacroEntry(id: number): boolean {
  const data = readData();
  const before = data.macroEntries.length;
  data.macroEntries = data.macroEntries.filter((e) => e.id !== id);
  if (data.macroEntries.length < before) {
    writeData(data);
    return true;
  }
  return false;
}
