import React from 'react';
import type { ExecutionProcedure } from '../../types';
import StatCard from '../StatCard';
import ExecutionStatusPieChart from './ExecutionStatusPieChart';

interface ExecutionsDashboardProps {
  stats: {
    totalExecutions: number;
    inProgressExecutions: number;
    completedExecutions: number;
  };
  executions: ExecutionProcedure[];
}

const ExecutionsDashboard: React.FC<ExecutionsDashboardProps> = ({ stats, executions }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="إجمالي ملفات التنفيذ" value={String(stats.totalExecutions)} />
        <StatCard title="ملفات قيد التنفيذ" value={String(stats.inProgressExecutions)} />
        <StatCard title="ملفات منفذة" value={String(stats.completedExecutions)} />
      </div>

      <div className="grid grid-cols-1">
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-white">توزيع حالات ملفات التنفيذ</h3>
          <ExecutionStatusPieChart executions={executions} />
        </div>
      </div>
    </div>
  );
};

export default ExecutionsDashboard;
