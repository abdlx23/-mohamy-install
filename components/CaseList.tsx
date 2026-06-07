import React, { useState, useMemo } from 'react';
import type { Case, Hearing } from '../types';
import { CaseStatus } from '../types';
import AddCaseModal from './AddCaseModal';
import EditCaseModal from './EditCaseModal';
import { PlusCircleIcon, SearchIcon, EditIcon, TrashIcon, WhatsAppIcon } from './icons';

interface CaseListProps {
  cases: Case[];
  addCase: (newCase: Omit<Case, 'id' | 'sequentialId' | 'status' | 'judgment'>, advancePayment: number) => void;
  updateCase: (updatedCase: Case) => void;
  deleteCase: (caseId: string) => void;
}

const getStatusBadgeStyle = (status: string) => {
    switch(status) {
        case CaseStatus.Ongoing: return 'bg-orange-500 text-orange-100';
        case CaseStatus.Closed: return 'bg-red-500 text-red-100';
        case CaseStatus.Exposure: return 'bg-teal-500 text-teal-100';
        case CaseStatus.Appealed: return 'bg-yellow-500 text-yellow-100';
        case CaseStatus.Cassation: return 'bg-purple-500 text-purple-100';
        default: return 'bg-gray-500 text-gray-100';
    }
}

const CaseList: React.FC<CaseListProps> = ({ cases, addCase, updateCase, deleteCase }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [hearingDateFilter, setHearingDateFilter] = useState('');

  const getLastHearingDate = (hearings: Hearing[]): string => {
    if (!hearings || hearings.length === 0) return 'لا يوجد';
    
    // Get the last hearing in the array
    const lastHearing = hearings[hearings.length - 1];

    return lastHearing ? new Date(lastHearing.date).toLocaleDateString('en-CA') : 'لا يوجد';
  };

  const filteredCases = useMemo(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();
    
    return cases
      .filter(c => {
        // Status filter
        return statusFilter === 'all' || c.status === statusFilter;
      })
      .filter(c => {
        // Hearing date filter
        if (!hearingDateFilter) return true;
        if (c.hearings.length === 0) return false;
        // Filter based on the last added hearing
        const lastHearing = c.hearings[c.hearings.length - 1];
        return lastHearing.date.split('T')[0] === hearingDateFilter;
      })
      .filter(c => {
        // Search term filter
        if (!searchTerm) return true;
        return (
          c.caseNumber.toLowerCase().includes(lowercasedSearchTerm) ||
          c.client.toLowerCase().includes(lowercasedSearchTerm) ||
          (c.clientPhone && c.clientPhone.includes(lowercasedSearchTerm)) ||
          c.opponent.toLowerCase().includes(lowercasedSearchTerm) ||
          (c.courtName && c.courtName.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.presidingJudge && c.presidingJudge.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.initialJudgmentNumber && c.initialJudgmentNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.judgment?.ruling && c.judgment.ruling.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.exposureFileNumber && c.exposureFileNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.exposureDate && c.exposureDate.includes(lowercasedSearchTerm)) ||
          (c.exposureJudgmentNumber && c.exposureJudgmentNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.exposureJudgmentDate && c.exposureJudgmentDate.includes(lowercasedSearchTerm)) ||
          (c.exposureJudgmentRuling && c.exposureJudgmentRuling.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.appealFileNumber && c.appealFileNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.appealDate && c.appealDate.includes(lowercasedSearchTerm)) ||
          (c.appealJudgmentNumber && c.appealJudgmentNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.appealDecisionDate && c.appealDecisionDate.includes(lowercasedSearchTerm)) ||
          (c.appealRuling && c.appealRuling.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.cassationFileNumber && c.cassationFileNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.cassationDate && c.cassationDate.includes(lowercasedSearchTerm)) ||
          (c.cassationDecisionNumber && c.cassationDecisionNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (c.cassationDecisionDate && c.cassationDecisionDate.includes(lowercasedSearchTerm)) ||
          (c.cassationRuling && c.cassationRuling.toLowerCase().includes(lowercasedSearchTerm))
        );
      })
      .sort((a, b) => new Date(b.openingDate).getTime() - new Date(a.openingDate).getTime());
  }, [cases, searchTerm, statusFilter, hearingDateFilter]);

  const handleUpdateCase = (updatedCase: Case) => {
      updateCase(updatedCase);
      setEditingCase(null);
  }

  const handleSendWhatsApp = (caseItem: Case) => {
    if (!caseItem.clientPhone) {
      alert("لا يوجد رقم هاتف مسجل للموكل.");
      return;
    }

    const lastHearing = caseItem.hearings && caseItem.hearings.length > 0
      ? caseItem.hearings[caseItem.hearings.length - 1]
      : null;

    let message = `السلام عليكم ورحمة الله وبركاته، السيد(ة) *${caseItem.client}*.\n\n`;
    message += `نود إبلاغكم بآخر المستجدات والإجراءات الخاصة بقضيتكم رقم *${caseItem.caseNumber}*:\n\n`;
    message += `🔹 *حالة القضية الحالية:* ${caseItem.status}\n`;
    message += `🔹 *نوع القضية:* ${caseItem.type}\n`;
    if (caseItem.courtName) {
      message += `🏛️ *المحكمة:* ${caseItem.courtName}\n`;
    }
    
    let hearingDateStr = '';
    if (lastHearing && lastHearing.date) {
      try {
        hearingDateStr = new Date(lastHearing.date).toLocaleDateString('en-CA');
      } catch (e) {
        hearingDateStr = lastHearing.date;
      }
    }

    let currentRuling = '';
    if (caseItem.status === CaseStatus.Appealed) {
      currentRuling = caseItem.appealRuling || '';
    } else if (caseItem.status === CaseStatus.Cassation) {
      currentRuling = caseItem.cassationRuling || '';
    } else {
      currentRuling = caseItem.judgment?.ruling || '';
    }

    if (lastHearing) {
      message += `\n📅 *الجلسة القادمة المقرر لها:* \n`;
      message += `- *التاريخ:* ${hearingDateStr}\n`;
      if (!currentRuling) {
        message += `- *الإجراء المطلوب:* ${lastHearing.description}\n`;
      }
    } else {
      message += `\n📅 *تاريخ الجلسة:* لا توجد جلسات مجدولة حالياً.\n`;
    }

    if (caseItem.status === CaseStatus.Appealed) {
      if (caseItem.appealFileNumber || caseItem.appealDate || caseItem.appealJudgmentNumber || caseItem.appealRuling) {
        message += `\n⚖️ *تفاصيل الاستئناف:* \n`;
        if (caseItem.appealFileNumber) {
          message += `- *رقم ملف الاستئناف:* ${caseItem.appealFileNumber}\n`;
        }
        if (caseItem.appealDate) {
          message += `- *تاريخ الاستئناف:* ${caseItem.appealDate}\n`;
        }
        if (caseItem.appealJudgmentNumber) {
          message += `- *رقم قرار الاستئناف:* ${caseItem.appealJudgmentNumber}\n`;
        }
        if (caseItem.appealDecisionDate) {
          message += `- *تاريخ قرار الاستئناف:* ${caseItem.appealDecisionDate}\n`;
        }
        if (caseItem.appealRuling) {
          message += `- *منطوق قرار الاستئناف:* ${caseItem.appealRuling}\n`;
        }
      }
    } else if (caseItem.status === CaseStatus.Cassation) {
      if (caseItem.cassationFileNumber || caseItem.cassationDate || caseItem.cassationDecisionNumber || caseItem.cassationRuling) {
        message += `\n⚖️ *تفاصيل النقض:* \n`;
        if (caseItem.cassationFileNumber) {
          message += `- *رقم ملف النقض:* ${caseItem.cassationFileNumber}\n`;
        }
        if (caseItem.cassationDate) {
          message += `- *تاريخ النقض:* ${caseItem.cassationDate}\n`;
        }
        if (caseItem.cassationDecisionNumber) {
          message += `- *رقم قرار النقض:* ${caseItem.cassationDecisionNumber}\n`;
        }
        if (caseItem.cassationDecisionDate) {
          message += `- *تاريخ قرار النقض:* ${caseItem.cassationDecisionDate}\n`;
        }
        if (caseItem.cassationRuling) {
          message += `- *منطوق قرار النقض:* ${caseItem.cassationRuling}\n`;
        }
      }
    } else {
      if (caseItem.judgment) {
        message += `\n⚖️ *منطوق الحكم الصادر:* \n`;
        message += `- ${caseItem.judgment.ruling}\n`;
      }
    }

    message += `\nمكتب الأستاذ المحامي يتمنى لكم يوماً طيباً. لأي استفسار يرجى التواصل معنا.`;

    // Clean phone number: replace leading 0 with Moroccan country code 212
    let phone = caseItem.clientPhone.trim().replace(/[\s\-\+\(\)]/g, '');
    if (phone.startsWith('0')) {
      phone = '212' + phone.substring(1);
    }

    const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;
    window.location.href = url;
  };
  
  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setHearingDateFilter('');
  };

  const selectStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";
  const inputStyle = "w-full p-2 pr-10 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";


  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">قائمة القضايا ({filteredCases.length})</h2>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 p-4 mb-6 bg-gray-800 rounded-xl shadow-lg">
        <div className="relative flex-grow w-full sm:w-auto sm:flex-grow-0">
          <input 
            type="text"
            placeholder="بحث..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={inputStyle}
            aria-label="بحث في القضايا"
          />
          <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
        <div className="flex-grow w-full sm:w-auto sm:flex-grow-0">
          <label htmlFor="status-filter" className="sr-only">تصفية حسب الحالة</label>
          <select 
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={selectStyle}
            aria-label="تصفية حسب الحالة"
          >
            <option value="all">كل الحالات</option>
            {Object.values(CaseStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        <div className="flex-grow w-full sm:w-auto sm:flex-grow-0">
          <label htmlFor="hearing-date-filter" className="sr-only">تصفية حسب تاريخ الجلسة</label>
          <input 
            type="date" 
            id="hearing-date-filter"
            value={hearingDateFilter}
            onChange={(e) => setHearingDateFilter(e.target.value)}
            className={selectStyle}
            aria-label="تصفية حسب تاريخ الجلسة"
          />
        </div>
        <button
          onClick={handleClearFilters}
          className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition-colors flex-shrink-0"
        >
          مسح
        </button>
        <div className="w-full sm:w-auto sm:ml-auto">
           <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center transition-colors flex-shrink-0 w-full justify-center"
            >
              <PlusCircleIcon className="ml-2" />
              إضافة قضية
            </button>
        </div>
      </div>


      <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-700">
              <tr>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">رقم القضية</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الموكل</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">هاتف الموكل</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الخصم</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">النوع</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">المحكمة</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">القاضي</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الحالة والتفاصيل</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">تاريخ الفتح</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">آخر جلسة / حكم</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredCases.map((caseItem) => (
                <tr key={caseItem.id} className="hover:bg-gray-700/50 transition-colors">
                  <td className="p-4 whitespace-nowrap">{caseItem.caseNumber}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.client}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.clientPhone || 'لا يوجد'}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.opponent}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.type}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.courtName || 'N/A'}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.presidingJudge || 'N/A'}</td>
                  <td className="p-4 whitespace-normal align-top max-w-xs">
                    <div className="flex flex-col items-start gap-1">
                        <span className={`inline-block w-28 text-center px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeStyle(caseItem.status)}`}>
                            {caseItem.status}
                        </span>
                        {caseItem.initialJudgmentNumber && (
                             <span className="text-xs text-gray-400 mt-1">
                                حكم ابتدائي: {caseItem.initialJudgmentNumber}
                            </span>
                        )}
                        {(caseItem.status === CaseStatus.Exposure || caseItem.status === CaseStatus.Appealed || caseItem.status === CaseStatus.Cassation) && caseItem.exposureFileNumber && (
                            <span className="text-xs text-gray-400 mt-1">
                                تعرض: {caseItem.exposureFileNumber}{caseItem.exposureDate && ` بتاريخ ${caseItem.exposureDate}`}
                            </span>
                        )}
                        {(caseItem.status === CaseStatus.Exposure || caseItem.status === CaseStatus.Appealed || caseItem.status === CaseStatus.Cassation) && caseItem.exposureJudgmentNumber && (
                            <span className="text-xs text-gray-400 mt-1">
                                حكم التعرض: {caseItem.exposureJudgmentNumber}{caseItem.exposureJudgmentDate && ` بتاريخ ${caseItem.exposureJudgmentDate}`}
                            </span>
                        )}
                        {(caseItem.status === CaseStatus.Appealed || caseItem.status === CaseStatus.Cassation) && caseItem.appealFileNumber && (
                            <span className="text-xs text-gray-400 mt-1">
                                استئناف: {caseItem.appealFileNumber}{caseItem.appealDate && ` بتاريخ ${caseItem.appealDate}`}
                            </span>
                        )}
                        {(caseItem.status === CaseStatus.Appealed || caseItem.status === CaseStatus.Cassation) && caseItem.appealJudgmentNumber && (
                            <span className="text-xs text-gray-400 mt-1">
                                قرار استئنافي: {caseItem.appealJudgmentNumber}{caseItem.appealDecisionDate && ` بتاريخ ${caseItem.appealDecisionDate}`}
                            </span>
                        )}
                        {caseItem.status === CaseStatus.Cassation && caseItem.cassationFileNumber && (
                            <span className="text-xs text-gray-400 mt-1">
                                نقض: {caseItem.cassationFileNumber}{caseItem.cassationDate && ` بتاريخ ${caseItem.cassationDate}`}
                            </span>
                        )}
                        {caseItem.status === CaseStatus.Cassation && caseItem.cassationDecisionNumber && (
                            <span className="text-xs text-gray-400 mt-1">
                                قرار النقض: {caseItem.cassationDecisionNumber}{caseItem.cassationDecisionDate && ` بتاريخ ${caseItem.cassationDecisionDate}`}
                            </span>
                        )}
                    </div>
                  </td>
                  <td className="p-4 whitespace-nowrap align-top">{new Date(caseItem.openingDate).toLocaleDateString('en-CA')}</td>
                  <td className="p-4 whitespace-nowrap align-top">
                    {caseItem.judgmentDate
                        ? new Date(caseItem.judgmentDate).toLocaleDateString('en-CA')
                        : getLastHearingDate(caseItem.hearings)}
                  </td>
                  <td className="p-4 whitespace-nowrap text-center align-top flex justify-center gap-1">
                    <button 
                      onClick={() => handleSendWhatsApp(caseItem)} 
                      className="text-green-500 hover:text-green-400 p-2" 
                      aria-label="إرسال عبر الواتساب"
                      title="إرسال الإجراءات والوضعية للموكل عبر الواتساب"
                    >
                        <WhatsAppIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => setEditingCase(caseItem)} className="text-yellow-400 hover:text-yellow-300 p-2" aria-label="تعديل">
                        <EditIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => deleteCase(caseItem.id)} className="text-red-500 hover:text-red-400 p-2" aria-label="حذف">
                        <TrashIcon className="w-5 h-5"/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
           {filteredCases.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              لا توجد قضايا تطابق معايير البحث.
            </div>
          )}
        </div>
      </div>

      <AddCaseModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddCase={addCase} 
      />

      {editingCase && (
        <EditCaseModal 
            isOpen={!!editingCase} 
            onClose={() => setEditingCase(null)} 
            onUpdateCase={handleUpdateCase}
            caseToEdit={editingCase}
        />
      )}
    </>
  );
};

export default CaseList;