'use client';

import { DailyMacroSummary } from '@/types';
import { formatDate } from '@/lib/utils';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface MacroTimelineProps {
  data: DailyMacroSummary[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="custom-tooltip">
      <p className="text-sm font-medium text-earth-700 mb-1">{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={index} className="text-sm" style={{ color: entry.color }}>
          {entry.name}: <span className="font-semibold">{entry.value}g</span>
        </p>
      ))}
    </div>
  );
}

export default function MacroTimeline({ data }: MacroTimelineProps) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-earth-400 py-8">
        <p className="text-base font-medium mb-1">No macro data yet</p>
        <p className="text-sm">Log meals to see your macro trends!</p>
      </div>
    );
  }

  const chartData = data.slice(-14).map((day) => ({
    date: formatDate(day.date),
    Protein: day.totalProtein,
    Carbs: day.totalCarbs,
    Fat: day.totalFat,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12, fill: '#9C8B74' }}
          tickLine={false}
          axisLine={{ stroke: '#E8DFD0' }}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#9C8B74' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}g`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          height={36}
          iconType="circle"
          wrapperStyle={{ fontSize: '13px', color: '#7A6B58' }}
        />
        <Bar dataKey="Protein" stackId="macros" fill="#7C9E6A" radius={[0, 0, 0, 0]} />
        <Bar dataKey="Carbs" stackId="macros" fill="#C4A35A" radius={[0, 0, 0, 0]} />
        <Bar dataKey="Fat" stackId="macros" fill="#D4785A" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
