'use client';

import { DailyMacroSummary } from '@/types';
import { formatDate } from '@/lib/utils';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface CalorieChartProps {
  data: DailyMacroSummary[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="custom-tooltip">
      <p className="text-sm font-medium text-earth-700 mb-1">{label}</p>
      <p className="text-sm text-terracotta-500">
        Calories: <span className="font-semibold">{payload[0].value} kcal</span>
      </p>
    </div>
  );
}

export default function CalorieChart({ data }: CalorieChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-earth-400 py-8">
        <p className="text-base font-medium mb-1">No calorie data</p>
        <p className="text-sm">Start logging meals!</p>
      </div>
    );
  }

  const chartData = data.slice(-14).map((day) => ({
    date: formatDate(day.date),
    Calories: day.totalCalories,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <defs>
          <linearGradient id="calorieGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#C4A35A" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#C4A35A" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: '#9C8B74' }}
          tickLine={false}
          axisLine={{ stroke: '#E8DFD0' }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#9C8B74' }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="Calories"
          stroke="#C4A35A"
          strokeWidth={2}
          fill="url(#calorieGradient)"
          dot={{ r: 3, fill: '#C4A35A', stroke: '#fff', strokeWidth: 2 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
