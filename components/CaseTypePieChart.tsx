import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { Case } from '../types';
import { CaseType } from '../types';

interface CaseTypePieChartProps {
  cases: Case[];
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const CaseTypePieChart: React.FC<CaseTypePieChartProps> = ({ cases }) => {
  const data = useMemo(() => {
    const caseCounts = cases.reduce((acc, currentCase) => {
      acc[currentCase.type] = (acc[currentCase.type] || 0) + 1;
      return acc;
    }, {} as Record<CaseType, number>);

    return Object.entries(caseCounts).map(([name, value]) => ({ name, value }));
  }, [cases]);

  if (data.length === 0) {
    return <div className="flex items-center justify-center h-full text-gray-500">لا توجد بيانات لعرضها</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Tooltip
            contentStyle={{
                background: '#374151',
                border: 'none',
                borderRadius: '0.5rem',
            }}
            itemStyle={{ color: '#E5E7EB' }}
            formatter={(value: number, name: string) => [value, name]}
         />
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          // Fix: Explicitly type the label props as `any` to resolve a TypeScript error where the `percent` property is not found.
          label={({ name, percent }: any) => `${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Legend wrapperStyle={{ direction: 'rtl' }} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default CaseTypePieChart;
