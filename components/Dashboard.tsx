import React, { useState, useMemo } from 'react';
import type { Case, Payment, ExecutionProcedure } from '../types';
import { CaseStatus, ExecutionStatus } from '../types';
import OverviewDashboard from './dashboard/OverviewDashboard';
import CasesDashboard from './dashboard/CasesDashboard';
import ExecutionsDashboard from './dashboard/ExecutionsDashboard';
import FinancialsDashboard from './dashboard/FinancialsDashboard';

interface DashboardProps {
  cases: Case[];
  payments: Payment[];
  executions: ExecutionProcedure[];
}

const Dashboard: React.FC<DashboardProps> = ({ cases, payments, executions }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const stats = useMemo(() => {
    const totalPaid = payments.reduce((acc, p) => acc + p.amount, 0);
    
    const totalRemaining = cases.reduce((acc, caseItem) => {
        const casePayments = payments.filter(p => p.caseId === caseItem.id);
        const totalPaidForCase = casePayments.reduce((sum, p) => sum + p.amount, 0);
        const remaining = (caseItem.totalFee || 0) - totalPaidForCase;
        return acc + (remaining > 0 ? remaining : 0);
    }, 0);

    const activeCases = cases.filter(c => c.status === CaseStatus.Ongoing).length;
    const upcomingHearings = cases
        .filter(c => c.status === CaseStatus.Ongoing || c.status === CaseStatus.Appealed)
        .flatMap(c => c.hearings)
        .filter(h => new Date(h.date) >= new Date(new Date().setHours(0,0,0,0))).length;

    const completedExecutions = executions.filter(e => e.status === ExecutionStatus.Completed).length;
    const inProgressExecutions = executions.filter(e => e.status === ExecutionStatus.InProgress).length;
    const approvedJudgments = cases.filter(c => c.judgment?.isFavorable === true).length;
    const deniedJudgments = cases.filter(c => c.judgment?.isFavorable === false).length;
    
    return {
      totalCases: cases.length,
      totalPaid,
      totalRemaining,
      activeCases,
      upcomingHearings,
      completedExecutions,
      inProgressExecutions,
      approvedJudgments,
      deniedJudgments,
      totalExecutions: executions.length,
    };
  }, [cases, payments, executions]);

  const tabs = [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'cases', label: 'القضايا' },
    { id: 'executions', label: 'التنفيذ' },
    { id: 'financials', label: 'المالية' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'cases':
        return <CasesDashboard stats={stats} cases={cases} />;
      case 'executions':
        return <ExecutionsDashboard stats={stats} executions={executions} />;
      case 'financials':
        return <FinancialsDashboard stats={stats} payments={payments} />;
      case 'overview':
      default:
        return <OverviewDashboard stats={stats} cases={cases} payments={payments} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl shadow-lg p-2">
        <nav className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 rtl:space-x-reverse" aria-label="Tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                ${activeTab === tab.id ? 'bg-orange-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}
                px-4 py-2 font-medium text-sm rounded-lg transition-colors flex-1 text-center
              `}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6">
        {renderContent()}
      </div>
    </div>
  );
};

export default Dashboard;