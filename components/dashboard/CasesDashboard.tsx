import React from 'react';
import type { Case } from '../../types';
import StatCard from '../StatCard';
import CaseTypePieChart from '../CaseTypePieChart';

interface CasesDashboardProps {
  stats: {
    totalCases: number;
    activeCases: number;
    approvedJudgments: number;
    deniedJudgments: number;
    upcomingHearings: number;
  };
  cases: Case[];
}

const CasesDashboard: React.FC<CasesDashboardProps> = ({ stats, cases }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        <StatCard title="إجمالي القضايا" value={String(stats.totalCases)} />
        <StatCard title="القضايا النشطة" value={String(stats.activeCases)} />
        <StatCard title="أحكام لصالح الموكل" value={String(stats.approvedJudgments)} />
        <StatCard title="أحكام ضد الموكل" value={String(stats.deniedJudgments)} />
        <StatCard title="الجلسات القادمة" value={String(stats.upcomingHearings)} />
      </div>

      <div className="grid grid-cols-1">
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-white">توزيع أنواع القضايا</h3>
          <CaseTypePieChart cases={cases} />
        </div>
      </div>
    </div>
  );
};

export default CasesDashboard;