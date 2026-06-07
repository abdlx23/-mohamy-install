import React, { useState } from 'react';
import type { Case, Payment } from '../../types';
import StatCard from '../StatCard';
import { generateMonthlyReport } from '../../services/geminiService';
// Fix: The 'ReportsIcon' component does not exist. Replaced with 'PrinterIcon' for consistency
// with other report generation features in the application, which use a printer icon.
import { PrinterIcon, LoaderIcon, XIcon } from '../icons';

interface OverviewDashboardProps {
  stats: {
    totalCases: number;
    activeCases: number;
    totalPaid: number;
    totalRemaining: number;
    inProgressExecutions: number;
    upcomingHearings: number;
  };
  cases: Case[];
  payments: Payment[];
}

const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ stats, cases, payments }) => {
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [reportContent, setReportContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    setReportModalOpen(true);
    setIsGenerating(true);
    setReportContent('');
    const content = await generateMonthlyReport(cases, payments);
    setReportContent(content);
    setIsGenerating(false);
  };
  
  const formattedReport = reportContent.split('\n').map((line, index) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <h3 key={index} className="text-lg font-bold text-blue-300 mt-4 mb-2">{line.replace(/\*\*/g, '')}</h3>;
    }
    if (line.startsWith('* ')) {
      return <li key={index} className="ml-5">{line.substring(2)}</li>;
    }
    if (line.trim().match(/^\d+\./)) {
        const parts = line.split('. ');
        return <p key={index} className="mb-2"><strong className="text-orange-400">{parts[0]}.</strong> {parts.slice(1).join('. ')}</p>;
    }
    return <p key={index} className="mb-2">{line}</p>;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="القضايا النشطة" value={String(stats.activeCases)} />
        <StatCard title="ملفات قيد التنفيذ" value={String(stats.inProgressExecutions)} />
        <StatCard title="الجلسات القادمة" value={String(stats.upcomingHearings)} />
        <StatCard title="إجمالي المدفوعات" value={`${stats.totalPaid.toLocaleString()} درهم`} />
        <StatCard title="إجمالي المتبقي" value={`${stats.totalRemaining.toLocaleString()} درهم`} />
        <StatCard title="إجمالي القضايا" value={String(stats.totalCases)} />
      </div>

      <div className="bg-gray-800 p-6 rounded-xl shadow-lg text-center">
        <h3 className="text-xl font-semibold mb-4 text-white">تحليل الأداء بواسطة الذكاء الاصطناعي</h3>
        <p className="text-gray-400 mb-4">احصل على تقرير تحليلي لأداء مكتبك خلال الشهر الماضي بنقرة زر.</p>
        <button
          onClick={handleGenerateReport}
          disabled={isGenerating}
          className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-lg inline-flex items-center transition-colors disabled:opacity-50"
        >
          {isGenerating ? <LoaderIcon className="ml-2" /> : <PrinterIcon className="ml-2" />}
          {isGenerating ? 'جاري إنشاء التقرير...' : 'إنشاء تقرير شهري'}
        </button>
      </div>

      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white">التقرير الشهري بالذكاء الاصطناعي</h2>
              <button onClick={() => setReportModalOpen(false)} className="text-gray-400 hover:text-white">
                <XIcon />
              </button>
            </div>
            <div className="text-gray-300 leading-relaxed report-content">
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center h-48">
                  <LoaderIcon className="w-12 h-12 text-orange-400"/>
                  <p className="mt-4 text-lg">الذكاء الاصطناعي يقوم بتحليل البيانات...</p>
                </div>
              ) : (
                <div>{formattedReport}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewDashboard;