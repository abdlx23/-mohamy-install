
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Payment } from '../types';

interface IncomeBarChartProps {
    payments: Payment[];
}

const IncomeBarChart: React.FC<IncomeBarChartProps> = ({ payments }) => {
  const data = useMemo(() => {
    const monthlyIncome: { [key: string]: number } = {};
    payments.forEach(payment => {
        const month = new Date(payment.date).toLocaleString('en-US', { month: 'short', year: 'numeric' });
        if (!monthlyIncome[month]) {
            monthlyIncome[month] = 0;
        }
        monthlyIncome[month] += payment.amount;
    });

    return Object.entries(monthlyIncome).map(([name, income]) => ({ name, 'الدخل': income })).reverse();
  }, [payments]);

  if(data.length === 0) {
      return <div className="flex items-center justify-center h-full text-gray-500">لا توجد بيانات لعرضها</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{
          top: 5,
          right: 20,
          left: 30,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
        <XAxis dataKey="name" tick={{ fill: '#9CA3AF' }} />
        <YAxis tickFormatter={(value) => `${Number(value) / 1000}K`} tick={{ fill: '#9CA3AF' }} />
        <Tooltip 
            cursor={{fill: 'rgba(59, 130, 246, 0.2)'}}
            contentStyle={{
                background: '#374151',
                border: 'none',
                borderRadius: '0.5rem',
                direction: 'rtl'
            }}
            labelStyle={{ color: '#E5E7EB' }}
            formatter={(value: number) => [`${value.toLocaleString()} درهم`, 'الدخل']}
        />
        <Legend wrapperStyle={{ direction: 'rtl' }} />
        <Bar dataKey="الدخل" fill="#3B82F6" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default IncomeBarChart;
