import React, { useMemo } from 'react';
import type { Case, Hearing } from '../types';
import { CaseStatus } from '../types';
import { PrinterIcon, WhatsAppIcon } from './icons';

interface TodayHearingsProps {
  cases: Case[];
}

interface UpcomingHearing {
    caseInfo: Case;
    hearingInfo: Hearing;
}

const TodayHearings: React.FC<TodayHearingsProps> = ({ cases }) => {
  const upcomingHearings = useMemo((): UpcomingHearing[] => {
    const todayStr = new Date().toLocaleDateString('en-CA'); // Gets 'YYYY-MM-DD' format
    const allUpcoming: UpcomingHearing[] = [];
    
    cases
      .filter(c => c.status === CaseStatus.Ongoing || c.status === CaseStatus.Appealed || c.status === CaseStatus.Cassation) // Only show hearings for active cases
      .forEach(caseItem => {
      if (caseItem.hearings && caseItem.hearings.length > 0) {
        // Per user request, the schedule is now based on the last hearing added to the case.
        const lastHearing = caseItem.hearings[caseItem.hearings.length - 1];
        
        // Only display if the hearing is today or in the future.
        if (lastHearing.date >= todayStr) {
          allUpcoming.push({
            caseInfo: caseItem,
            hearingInfo: lastHearing,
          });
        }
      }
    });
    
    // Sort all cases by their respective hearing date
    return allUpcoming.sort((a, b) => a.hearingInfo.date.localeCompare(b.hearingInfo.date));
  }, [cases]);

  const getDaysUntilHearing = (hearingDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Use UTC date parsing to avoid timezone issues with 'YYYY-MM-DD' strings
    const hDateParts = hearingDate.split('-').map(Number);
    const hDate = new Date(Date.UTC(hDateParts[0], hDateParts[1] - 1, hDateParts[2]));
    
    const diffTime = hDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'اليوم';
    if (diffDays === 1) return 'غداً';
    if (diffDays > 1) return `بعد ${diffDays} أيام`;
    return '';
  };
  
  const getDateBadgeStyle = (hearingDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
     // Use UTC date parsing to avoid timezone issues
    const hDateParts = hearingDate.split('-').map(Number);
    const hDate = new Date(Date.UTC(hDateParts[0], hDateParts[1] - 1, hDateParts[2]));
    
    const diffTime = hDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'bg-red-500 text-white';
    if (diffDays === 1) return 'bg-yellow-500 text-yellow-100';
    if (diffDays <= 7) return 'bg-orange-500 text-orange-100';
    return 'bg-gray-600 text-gray-200';
  };
  
  const getRowStyle = (status: CaseStatus) => {
    switch(status) {
        case CaseStatus.Appealed:
            return 'bg-yellow-900/20 hover:bg-yellow-800/30';
        case CaseStatus.Cassation:
            return 'bg-purple-900/20 hover:bg-purple-800/30';
        default:
            return 'hover:bg-gray-700/50';
    }
  };

  const handlePrint = () => {
    if (upcomingHearings.length === 0) {
      alert("لا توجد جلسات في الجدول لطباعتها.");
      return;
    }
    window.print();
  };

  const handleSendWhatsApp = (caseInfo: Case, hearingInfo: Hearing) => {
    if (!caseInfo.clientPhone) {
      alert("لا يوجد رقم هاتف مسجل للموكل.");
      return;
    }

    let hearingDateStr = '';
    try {
      if (hearingInfo.date) {
        hearingDateStr = new Date(hearingInfo.date).toLocaleDateString('en-CA');
      }
    } catch (e) {
      hearingDateStr = hearingInfo.date || '';
    }

    let message = `السلام عليكم ورحمة الله وبركاته، السيد(ة) *${caseInfo.client}*.\n\n`;
    message += `نود تذكيركم بموعد الجلسة المقبلة الخاصة بقضيتكم رقم *${caseInfo.caseNumber}*:\n\n`;
    message += `📅 *تاريخ الجلسة:* ${hearingDateStr}\n`;
    message += `📝 *موضوع الجلسة/الإجراء:* ${hearingInfo.description}\n`;
    if (caseInfo.courtName) {
      message += `🏛️ *المحكمة:* ${caseInfo.courtName}\n`;
    }
    
    message += `\nمكتب الأستاذ المحامي يتمنى لكم يوماً طيباً. لأي استفسار يرجى التواصل معنا.`;

    // Clean phone number: replace leading 0 with Moroccan country code 212
    let phone = caseInfo.clientPhone.trim().replace(/[\s\-\+\(\)]/g, '');
    if (phone.startsWith('0')) {
      phone = '212' + phone.substring(1);
    }

    const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;
    window.location.href = url;
  };

  return (
    <div className="printable-content">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
            <h2 className="text-2xl font-bold text-white">جدول الجلسات ({upcomingHearings.length})</h2>
            <p className="text-gray-400">قائمة بالجلسات القادمة للقضايا المفتوحة، بناءً على آخر جلسة مضافة لكل قضية.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto no-print">
          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2.5 rounded-lg transition-colors font-semibold text-sm shadow-md cursor-pointer"
            title="طباعة جدول الجلسات"
          >
            <PrinterIcon className="h-5 w-5" />
            <span>طباعة</span>
          </button>
        </div>
      </div>

      <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-gray-700">
                <tr>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">تاريخ الجلسة</th>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">رقم القضية</th>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الموكل</th>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">هاتف الموكل</th>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الخصم</th>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">نوع القضية</th>
                  <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">وصف الجلسة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {upcomingHearings.map(({ caseInfo, hearingInfo }) => (
                  <tr key={`${caseInfo.id}-${hearingInfo.date}`} className={`${getRowStyle(caseInfo.status)} transition-colors`}>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                          <span className="font-semibold">{new Date(hearingInfo.date).toLocaleDateString('en-CA')}</span>
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full w-fit ${getDateBadgeStyle(hearingInfo.date)}`}>
                              {getDaysUntilHearing(hearingInfo.date)}
                          </span>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">{caseInfo.caseNumber}</td>
                    <td className="p-4 whitespace-nowrap">{caseInfo.client}</td>
                     <td className="p-4 whitespace-nowrap">
                      {caseInfo.clientPhone ? (
                        <div className="flex items-center gap-2">
                          <span>{caseInfo.clientPhone}</span>
                          <button
                            onClick={() => handleSendWhatsApp(caseInfo, hearingInfo)}
                            className="text-green-500 hover:text-green-400 p-1 no-print cursor-pointer"
                            title="إرسال تذكير بالجلسة عبر الواتساب"
                          >
                            <WhatsAppIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        'لا يوجد'
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap">{caseInfo.opponent}</td>
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                          <span>{caseInfo.type}</span>
                          {caseInfo.status === CaseStatus.Appealed && (
                              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-500 text-yellow-100">استئناف</span>
                          )}
                          {caseInfo.status === CaseStatus.Cassation && (
                              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-500 text-purple-100">نقض</span>
                          )}
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap">{hearingInfo.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {upcomingHearings.length === 0 && (
              <div className="p-6 text-center text-gray-500">
                لا توجد جلسات قادمة مبرمجة للقضايا المفتوحة.
              </div>
            )}
          </div>
        </div>
      </div>
  );
};

export default TodayHearings;
