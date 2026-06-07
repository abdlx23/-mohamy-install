import React, { useState, useMemo } from 'react';
import type { Case, Payment, ExecutionProcedure, NotificationProcedure } from '../types';
import ReportDateRangeModal from './ReportDateRangeModal';
import { generatePdf } from '../services/pdfService';
import { PrinterIcon } from './icons';

interface ReportsProps {
  cases: Case[];
  payments: Payment[];
  executions: ExecutionProcedure[];
  notifications: NotificationProcedure[];
}

type ReportType = 'cases' | 'executions' | 'notifications' | 'financials';

const Reports: React.FC<ReportsProps> = ({ cases, payments, executions, notifications }) => {
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const [activeReportType, setActiveReportType] = useState<ReportType | null>(null);
  
  const handleOpenReportModal = (type: ReportType) => {
    setActiveReportType(type);
    setReportModalOpen(true);
  };
  
  const handleCloseReportModal = () => {
    setActiveReportType(null);
    setReportModalOpen(false);
  };
  
  const executionsWithCaseData = useMemo(() => 
    executions.map(exec => {
      const relatedCase = cases.find(c => c.id === exec.caseId);
      return { ...exec, caseData: relatedCase };
    }), [executions, cases]);
    
   const notificationsWithCaseData = useMemo(() => 
    notifications.map(notif => {
      const relatedCase = cases.find(c => c.id === notif.caseId);
      return { ...notif, caseData: relatedCase };
    }), [notifications, cases]);
    
  const casesWithFinancials = useMemo(() => {
    return cases.map(caseItem => {
      const casePayments = payments.filter(p => p.caseId === caseItem.id);
      const totalPaid = casePayments.reduce((acc, p) => acc + p.amount, 0);
      const totalFee = caseItem.totalFee || 0;
      const remaining = totalFee - totalPaid;
      return { ...caseItem, totalPaid, remaining };
    });
  }, [cases, payments]);

  const handleGenerateReport = (startDate: string, endDate: string) => {
    if (!activeReportType) return;

    switch (activeReportType) {
      case 'cases': {
        const reportData = cases.filter(c => {
            const openingDate = new Date(c.openingDate);
            return openingDate >= new Date(startDate) && openingDate <= new Date(endDate);
        }).sort((a,b) => b.sequentialId - a.sequentialId);

        const headers = ["رقم القضية", "الموكل", "هاتف الموكل", "الخصم", "النوع", "الحالة", "تاريخ الفتح"];
        const body = reportData.map(c => [
            c.caseNumber,
            c.client,
            c.clientPhone || 'N/A',
            c.opponent,
            c.type,
            c.status,
            new Date(c.openingDate).toLocaleDateString('en-CA')
        ]);
        generatePdf(`تقرير القضايا`, `تقرير من ${startDate} إلى ${endDate}`, headers, body);
        break;
      }
      case 'executions': {
        const reportData = executionsWithCaseData.filter(e => {
            const execStartDate = new Date(e.startDate);
            return execStartDate >= new Date(startDate) && execStartDate <= new Date(endDate);
        });
        const headers = ["رقم ملف التنفيذ", "رقم القضية", "الموكل", "المفوض القضائي", "الحالة", "تاريخ البدء"];
        const body = reportData.map(e => [
            e.executionNumber,
            e.caseData?.caseNumber ?? 'N/A',
            e.caseData?.client ?? 'N/A',
            e.commissioner ?? 'N/A',
            e.status,
            new Date(e.startDate).toLocaleDateString('en-CA')
        ]);
        generatePdf(`تقرير ملفات التنفيذ`, `تقرير من ${startDate} إلى ${endDate}`, headers, body);
        break;
      }
      case 'notifications': {
        const reportData = notificationsWithCaseData.filter(n => {
            const notifStartDate = new Date(n.startDate);
            return notifStartDate >= new Date(startDate) && notifStartDate <= new Date(endDate);
        });
        const headers = ["رقم ملف التبليغ", "رقم القضية", "الموكل", "المفوض القضائي", "الحالة", "تاريخ البدء"];
        const body = reportData.map(n => [
            n.notificationNumber,
            n.caseData?.caseNumber ?? 'N/A',
            n.caseData?.client ?? 'N/A',
            n.commissioner ?? 'N/A',
            n.status,
            new Date(n.startDate).toLocaleDateString('en-CA')
        ]);
        generatePdf(`تقرير ملفات التبليغ`, `تقرير من ${startDate} إلى ${endDate}`, headers, body);
        break;
      }
      case 'financials': {
        const reportData = casesWithFinancials.filter(c => {
            const openingDate = new Date(c.openingDate);
            return openingDate >= new Date(startDate) && openingDate <= new Date(endDate);
        }).sort((a,b) => b.sequentialId - a.sequentialId);

        const headers = ["رقم القضية", "الموكل", "هاتف الموكل", "المبلغ الإجمالي", "المدفوع", "المتبقي"];
        const body = reportData.map(c => [
            c.caseNumber,
            c.client,
            c.clientPhone || 'N/A',
            `${c.totalFee?.toLocaleString() ?? 0} درهم`,
            `${c.totalPaid.toLocaleString()} درهم`,
            `${c.remaining.toLocaleString()} درهم`,
        ]);
        generatePdf(`التقرير المالي`, `تقرير من ${startDate} إلى ${endDate}`, headers, body);
        break;
      }
    }
    
    handleCloseReportModal();
  };

  const reportOptions = [
    {
      type: 'cases' as ReportType,
      title: 'تقرير إدارة القضايا',
      description: 'توليد تقرير شامل لجميع القضايا المسجلة ضمن فترة زمنية محددة، مع عرض التفاصيل الأساسية لكل قضية.'
    },
     {
      type: 'notifications' as ReportType,
      title: 'تقرير متابعة التبليغ',
      description: 'توليد تقرير مفصل لجميع ملفات التبليغ، يوضح حالة كل ملف وتاريخ البدء والمعلومات المتعلقة بالقضية الأصلية.'
    },
    {
      type: 'executions' as ReportType,
      title: 'تقرير متابعة التنفيذ',
      description: 'توليد تقرير مفصل لجميع ملفات التنفيذ، يوضح حالة كل ملف وتاريخ البدء والمعلومات المتعلقة بالقضية الأصلية.'
    },
    {
      type: 'financials' as ReportType,
      title: 'تقرير الشؤون المالية',
      description: 'توليد تقرير مالي يلخص الأتعاب الإجمالية، المبالغ المدفوعة، والمبالغ المتبقية لكل قضية خلال فترة محددة.'
    }
  ];

  return (
    <>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-white">مركز التقارير</h2>
        <p className="text-gray-400 mt-2">اختر نوع التقرير الذي ترغب في إنشائه وتنزيله بصيغة PDF.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {reportOptions.map(option => (
          <div key={option.type} className="bg-gray-800 rounded-xl shadow-lg p-6 flex flex-col justify-between hover:ring-2 hover:ring-blue-500 transition-all">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">{option.title}</h3>
              <p className="text-gray-400 mb-6">{option.description}</p>
            </div>
            <button
              onClick={() => handleOpenReportModal(option.type)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center justify-center transition-colors w-full"
            >
              <PrinterIcon className="ml-2 h-5 w-5" />
              إنشاء التقرير
            </button>
          </div>
        ))}
      </div>
      
      <ReportDateRangeModal
        isOpen={isReportModalOpen}
        onClose={handleCloseReportModal}
        onGenerate={handleGenerateReport}
      />
    </>
  );
};

export default Reports;
