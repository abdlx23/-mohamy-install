import React from 'react';
import type { Payment } from '../../types';
import StatCard from '../StatCard';
import IncomeBarChart from '../IncomeBarChart';

interface FinancialsDashboardProps {
  stats: {
    totalPaid: number;
    totalRemaining: number;
  };
  payments: Payment[];
}

const FinancialsDashboard: React.FC<FinancialsDashboardProps> = ({ stats, payments }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <StatCard title="إجمالي المدفوعات" value={`${stats.totalPaid.toLocaleString()} درهم`} />
        <StatCard title="إجمالي المتبقي" value={`${stats.totalRemaining.toLocaleString()} درهم`} />
      </div>

      <div className="grid grid-cols-1">
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-white">الدخل الشهري</h3>
          <IncomeBarChart payments={payments} />
        </div>
      </div>
    </div>
  );
};

export default FinancialsDashboard;
