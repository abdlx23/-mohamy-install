import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { ExecutionProcedure } from '../../types';
import { ExecutionStatus } from '../../types';

interface ExecutionStatusPieChartProps {
  executions: ExecutionProcedure[];
}

const COLORS = {
    [ExecutionStatus.New]: '#6B7280',
    [ExecutionStatus.InProgress]: '#F97316',
    [ExecutionStatus.Completed]: '#10B981',
    [ExecutionStatus.Suspended]: '#F59E0B',
};

const ExecutionStatusPieChart: React.FC<ExecutionStatusPieChartProps> = ({ executions }) => {
  const data = useMemo(() => {
    const statusCounts = executions.reduce((acc, currentExec) => {
      acc[currentExec.status] = (acc[currentExec.status] || 0) + 1;
      return acc;
    }, {} as Record<ExecutionStatus, number>);

    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [executions]);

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
          label={({ name, percent }: any) => `${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry) => (
            <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name as ExecutionStatus]} />
          ))}
        </Pie>
        <Legend wrapperStyle={{ direction: 'rtl' }} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default ExecutionStatusPieChart;
