import React, { useState, useMemo } from 'react';
import type { Case, Payment } from '../types';
import { SearchIcon, CreditCardIcon, TrashIcon } from './icons';
import FinancialsDetailModal from './FinancialsDetailModal';

interface FinancialsProps {
  cases: Case[];
  payments: Payment[];
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePayment: (payment: Payment) => void;
  deletePayment: (paymentId: string) => void;
  deleteCase: (caseId: string) => void;
}

type CaseWithFinancials = Case & {
    totalPaid: number;
    remaining: number;
    progress: number;
};

const Financials: React.FC<FinancialsProps> = ({ cases, payments, addPayment, updatePayment, deletePayment, deleteCase }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseWithFinancials | null>(null);

  const financialData = useMemo(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();
    return cases.map(caseItem => {
      const casePayments = payments.filter(p => p.caseId === caseItem.id);
      const totalPaid = casePayments.reduce((acc, p) => acc + p.amount, 0);
      const totalFee = caseItem.totalFee || 0;
      const remaining = totalFee - totalPaid;
      const progress = totalFee > 0 ? (totalPaid / totalFee) * 100 : (totalPaid > 0 ? 100 : 0);
      return {
        ...caseItem,
        totalPaid,
        remaining,
        progress: Math.min(100, progress), // Cap progress at 100%
      };
    })
    .filter(c => 
      c.caseNumber.toLowerCase().includes(lowercasedSearchTerm) ||
      c.client.toLowerCase().includes(lowercasedSearchTerm) ||
      (c.clientPhone && c.clientPhone.includes(lowercasedSearchTerm))
    )
    .sort((a, b) => new Date(b.openingDate).getTime() - new Date(a.openingDate).getTime());

  }, [cases, payments, searchTerm]);
  
  const totalReceivables = useMemo(() => financialData.reduce((acc, c) => acc + (c.remaining > 0 ? c.remaining : 0), 0), [financialData]);

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex flex-col">
            <h2 className="text-2xl font-bold text-white">الوضع المالي للقضايا</h2>
            <p className="text-gray-400">إجمالي المستحقات المتبقية: <span className="font-bold text-yellow-400">{totalReceivables.toLocaleString()} درهم</span></p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
                <input 
                    type="text"
                    placeholder="بحث..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-2 pr-10 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                />
                <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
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
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">المبلغ الإجمالي</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">المدفوع</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">المتبقي</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">حالة السداد</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {financialData.map((caseItem) => (
                <tr key={caseItem.id} className="hover:bg-gray-700/50 transition-colors">
                  <td className="p-4 whitespace-nowrap">{caseItem.caseNumber}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.client}</td>
                  <td className="p-4 whitespace-nowrap">{caseItem.clientPhone || 'لا يوجد'}</td>
                  <td className="p-4 whitespace-nowrap font-mono">{caseItem.totalFee?.toLocaleString() || '0'} درهم</td>
                  <td className="p-4 whitespace-nowrap font-mono text-green-400">{caseItem.totalPaid.toLocaleString()} درهم</td>
                  <td className={`p-4 whitespace-nowrap font-mono ${caseItem.remaining > 0 ? 'text-red-400' : 'text-gray-400'}`}>
                    {caseItem.remaining.toLocaleString()} درهم
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <div className="w-full bg-gray-600 rounded-full h-2.5">
                      <div 
                        className="bg-blue-500 h-2.5 rounded-full" 
                        style={{ width: `${caseItem.progress}%` }}
                        aria-valuenow={caseItem.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        role="progressbar"
                      ></div>
                    </div>
                  </td>
                   <td className="p-4 whitespace-nowrap text-center">
                    <button onClick={() => setSelectedCase(caseItem)} className="text-blue-400 hover:text-blue-300 p-2" aria-label="عرض الدفعات">
                        <CreditCardIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => deleteCase(caseItem.id)} className="text-red-500 hover:text-red-400 p-2" aria-label="حذف الملف">
                        <TrashIcon className="w-5 h-5"/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
           {financialData.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              لا توجد بيانات مالية تطابق معايير البحث.
            </div>
          )}
        </div>
      </div>
      {selectedCase && (
        <FinancialsDetailModal
            isOpen={!!selectedCase}
            onClose={() => setSelectedCase(null)}
            caseData={selectedCase}
            payments={payments.filter(p => p.caseId === selectedCase.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
            addPayment={addPayment}
            updatePayment={updatePayment}
            deletePayment={deletePayment}
        />
    )}
    </>
  );
};

export default Financials;