'use client';

import { DailyMacroSummary } from '@/types';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

interface MacroDonutProps {
  data: DailyMacroSummary | undefined;
}

const COLORS = {
  protein: '#7C9E6A',
  carbs: '#C4A35A',
  fat: '#D4785A',
};

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value, payload: itemPayload } = payload[0];

  return (
    <div className="custom-tooltip">
      <p className="text-sm font-medium" style={{ color: itemPayload.color }}>
        {name}: <span className="font-semibold">{value}g</span>
      </p>
      <p className="text-xs text-earth-500">{itemPayload.calories} kcal</p>
    </div>
  );
}

export default function MacroDonut({ data }: MacroDonutProps) {
  if (!data || (data.totalProtein === 0 && data.totalCarbs === 0 && data.totalFat === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-earth-400">
        <p className="text-base font-medium mb-1">No meals logged today</p>
        <p className="text-sm">Add a meal to see your macros!</p>
      </div>
    );
  }

  const chartData = [
    {
      name: 'Protein',
      value: data.totalProtein,
      color: COLORS.protein,
      calories: Math.round(data.totalProtein * 4),
    },
    {
      name: 'Carbs',
      value: data.totalCarbs,
      color: COLORS.carbs,
      calories: Math.round(data.totalCarbs * 4),
    },
    {
      name: 'Fat',
      value: data.totalFat,
      color: COLORS.fat,
      calories: Math.round(data.totalFat * 9),
    },
  ];

  return (
    <div className="flex flex-col items-center h-full">
      <div className="relative w-full flex-1 min-h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-earth-800">
            {data.totalCalories}
          </span>
          <span className="text-xs text-earth-500">kcal</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-2">
        {chartData.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-earth-600">
              {item.name}: <span className="font-semibold">{item.value}g</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
