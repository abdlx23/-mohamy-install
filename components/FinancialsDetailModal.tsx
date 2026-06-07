import React, { useState } from 'react';
import type { Case, Payment } from '../types';
import { XIcon, EditIcon, PlusCircleIcon, TrashIcon } from './icons';

interface FinancialsDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseData: Case & { totalPaid: number; remaining: number };
  payments: Payment[];
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePayment: (payment: Payment) => void;
  deletePayment: (paymentId: string) => void;
}

const FinancialsDetailModal: React.FC<FinancialsDetailModalProps> = ({
  isOpen,
  onClose,
  caseData,
  payments,
  addPayment,
  updatePayment,
  deletePayment
}) => {
  const [newPayment, setNewPayment] = useState({ amount: '', date: new Date().toISOString().split('T')[0], description: '' });
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  if (!isOpen) return null;
  
  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white";

  const handleNewPaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewPayment({ ...newPayment, [e.target.name]: e.target.value });
  };

  const handleAddNewPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPayment.amount && parseFloat(newPayment.amount) > 0) {
      addPayment({
        caseId: caseData.id,
        amount: parseFloat(newPayment.amount),
        date: newPayment.date,
        description: newPayment.description || 'دفعة',
      });
      setNewPayment({ amount: '', date: new Date().toISOString().split('T')[0], description: '' });
    }
  };

  const handleEditPaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingPayment) {
        setEditingPayment({ ...editingPayment, [e.target.name]: e.target.value });
    }
  };

  const handleUpdatePayment = () => {
      if (editingPayment) {
          updatePayment({
              ...editingPayment,
              amount: parseFloat(String(editingPayment.amount)) || 0
          });
          setEditingPayment(null);
      }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">تفاصيل مالية للقضية: {caseData.caseNumber}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><XIcon /></button>
        </div>
        
        <div className="mb-6 text-gray-300 bg-gray-900/50 p-4 rounded-lg">
          <p><strong>الموكل:</strong> {caseData.client}</p>
          {caseData.clientPhone && <p><strong>الهاتف:</strong> {caseData.clientPhone}</p>}
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
            <div className="bg-gray-900/50 p-3 rounded-lg"><h4 className="text-gray-400">الإجمالي</h4><p className="font-bold text-lg">{caseData.totalFee?.toLocaleString() || 0} درهم</p></div>
            <div className="bg-gray-900/50 p-3 rounded-lg"><h4 className="text-gray-400">المدفوع</h4><p className="font-bold text-lg text-green-400">{caseData.totalPaid.toLocaleString()} درهم</p></div>
            <div className="bg-gray-900/50 p-3 rounded-lg"><h4 className="text-gray-400">المتبقي</h4><p className={`font-bold text-lg ${caseData.remaining > 0 ? 'text-red-400' : 'text-gray-400'}`}>{caseData.remaining.toLocaleString()} درهم</p></div>
        </div>

        {/* Payments List */}
        <div className="space-y-3 mb-6">
            <h3 className="text-xl font-semibold mb-2">سجل الدفعات</h3>
            {payments.map(p => (
                editingPayment?.id === p.id ? (
                     <div key={p.id} className="flex items-center gap-2 p-2 bg-gray-900/80 rounded-lg">
                        <input type="date" name="date" value={editingPayment.date.split('T')[0]} onChange={handleEditPaymentChange} className={inputStyle} />
                        <input type="number" name="amount" value={editingPayment.amount} onChange={handleEditPaymentChange} className={inputStyle} placeholder="المبلغ" />
                        <input type="text" name="description" value={editingPayment.description} onChange={handleEditPaymentChange} className={inputStyle} placeholder="الوصف" />
                        <button onClick={handleUpdatePayment} className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
                        <button onClick={() => setEditingPayment(null)} className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">إلغاء</button>
                    </div>
                ) : (
                    <div key={p.id} className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                        <div>
                            <p className="font-semibold">{p.description}</p>
                            <p className="text-sm text-gray-400">{new Date(p.date).toLocaleDateString('en-CA')}</p>
                        </div>
                        <div className="flex items-center gap-4">
                             <p className="font-mono text-green-400">{p.amount.toLocaleString()} درهم</p>
                             <button onClick={() => setEditingPayment(p)} className="text-yellow-400 hover:text-yellow-300" aria-label="تعديل الدفعة"><EditIcon className="w-5 h-5"/></button>
                             <button onClick={() => deletePayment(p.id)} className="text-red-500 hover:text-red-400" aria-label="حذف الدفعة"><TrashIcon className="w-5 h-5"/></button>
                        </div>
                    </div>
                )
            ))}
            {payments.length === 0 && <p className="text-center text-gray-500 py-4">لا توجد دفعات مسجلة.</p>}
        </div>

        {/* Add Payment Form */}
        <form onSubmit={handleAddNewPayment} className="border-t border-gray-700 pt-6">
            <h3 className="text-xl font-semibold mb-4">إضافة دفعة جديدة</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                    <label className="block text-sm text-gray-300 mb-1">المبلغ</label>
                    <input type="number" name="amount" value={newPayment.amount} onChange={handleNewPaymentChange} className={inputStyle} placeholder="0.00" required />
                </div>
                 <div>
                    <label className="block text-sm text-gray-300 mb-1">التاريخ</label>
                    <input type="date" name="date" value={newPayment.date} onChange={handleNewPaymentChange} className={inputStyle} required />
                </div>
                 <div>
                    <label className="block text-sm text-gray-300 mb-1">الوصف (اختياري)</label>
                    <input type="text" name="description" value={newPayment.description} onChange={handleNewPaymentChange} className={inputStyle} placeholder="مثال: دفعة شهرية" />
                </div>
            </div>
             <button type="submit" className="w-full mt-4 flex items-center justify-center gap-2 p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <PlusCircleIcon className="w-5 h-5" />
                <span>إضافة الدفعة</span>
            </button>
        </form>

      </div>
    </div>
  );
};

export default FinancialsDetailModal;