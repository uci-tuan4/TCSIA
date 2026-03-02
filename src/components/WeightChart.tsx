'use client';

import { WeightEntry } from '@/types';
import { calculateMovingAverage, formatDate } from '@/lib/utils';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface WeightChartProps {
  data: WeightEntry[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="custom-tooltip">
      <p className="text-sm font-medium text-earth-700 mb-1">{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={index} className="text-sm" style={{ color: entry.color }}>
          {entry.name}: <span className="font-semibold">{entry.value}</span>
          {entry.name === 'Weight' ? ' lbs' : ' lbs'}
        </p>
      ))}
    </div>
  );
}

export default function WeightChart({ data }: WeightChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-earth-400 py-12">
        <p className="text-lg font-medium mb-1">No weight data yet</p>
        <p className="text-sm">Start logging to see your trend!</p>
      </div>
    );
  }

  const movingAvg = calculateMovingAverage(data, 7);
  const chartData = data.map((entry, index) => ({
    date: formatDate(entry.date),
    fullDate: entry.date,
    Weight: entry.weight,
    '7-Day Avg': movingAvg[index],
  }));

  const weights = data.map(d => d.weight);
  const minWeight = Math.floor(Math.min(...weights) - 2);
  const maxWeight = Math.ceil(Math.max(...weights) + 2);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <defs>
          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#D4785A" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#D4785A" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12, fill: '#9C8B74' }}
          tickLine={false}
          axisLine={{ stroke: '#E8DFD0' }}
        />
        <YAxis
          domain={[minWeight, maxWeight]}
          tick={{ fontSize: 12, fill: '#9C8B74' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          height={36}
          iconType="circle"
          wrapperStyle={{ fontSize: '13px', color: '#7A6B58' }}
        />
        <Area
          type="monotone"
          dataKey="Weight"
          fill="url(#weightGradient)"
          stroke="none"
        />
        <Line
          type="monotone"
          dataKey="Weight"
          stroke="#D4785A"
          strokeWidth={2}
          dot={{ r: 3, fill: '#D4785A', stroke: '#fff', strokeWidth: 2 }}
          activeDot={{ r: 5, fill: '#D4785A', stroke: '#fff', strokeWidth: 2 }}
        />
        <Line
          type="monotone"
          dataKey="7-Day Avg"
          stroke="#7C9E6A"
          strokeWidth={2.5}
          strokeDasharray="6 3"
          dot={false}
          connectNulls={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
