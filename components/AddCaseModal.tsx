import React, { useState, useEffect } from 'react';
import type { Case, Hearing } from '../types';
import { CaseType } from '../types';
import { XIcon, PlusCircleIcon, TrashIcon } from './icons';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AddCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCase: (newCase: Omit<Case, 'id' | 'sequentialId' | 'status' | 'judgment'>, advancePayment: number) => void;
}

const AddCaseModal: React.FC<AddCaseModalProps> = ({ isOpen, onClose, onAddCase }) => {
  const getInitialState = () => ({
    caseNumber: '',
    client: '',
    clientPhone: '',
    opponent: '',
    type: CaseType.Civil,
    openingDate: new Date().toISOString().split('T')[0],
    hearings: [] as Hearing[],
    totalFee: '',
    advancePayment: '',
    presidingJudge: '',
    courtName: '',
  });

  const [formData, setFormData] = useState(getInitialState());
  const [judges, setJudges] = useLocalStorage<string[]>('judges', []);
  const [courts, setCourts] = useLocalStorage<string[]>('courts', []);

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialState());
    }
  }, [isOpen]);


  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleHearingChange = (index: number, field: 'date' | 'description', value: string) => {
    const newHearings = [...formData.hearings];
    newHearings[index] = { ...newHearings[index], [field]: value };
    setFormData(prev => ({ ...prev, hearings: newHearings }));
  };

  const handleAddHearing = () => {
    setFormData(prev => ({
      ...prev,
      hearings: [...prev.hearings, { date: new Date().toISOString().split('T')[0], description: '' }],
    }));
  };

  const handleRemoveHearing = (index: number) => {
    setFormData(prev => ({
      ...prev,
      hearings: prev.hearings.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Save new judge/court names if they don't exist
    if (formData.presidingJudge && !judges.includes(formData.presidingJudge)) {
      setJudges(prev => [...prev, formData.presidingJudge]);
    }
    if (formData.courtName && !courts.includes(formData.courtName)) {
      setCourts(prev => [...prev, formData.courtName]);
    }

    const { totalFee, advancePayment, ...caseData } = formData;
    const newCaseData = {
      ...caseData,
      totalFee: parseFloat(totalFee) || 0,
    };
    onAddCase(newCaseData, parseFloat(advancePayment) || 0);
    onClose();
  };
  
  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">إضافة قضية جديدة</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="caseNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم القضية</label>
              <input type="text" name="caseNumber" value={formData.caseNumber} onChange={handleChange} className={inputStyle} required />
            </div>
             <div>
              <label htmlFor="type" className="block mb-2 text-sm font-medium text-gray-300">نوع القضية</label>
              <select name="type" value={formData.type} onChange={handleChange} className={inputStyle}>
                {Object.values(CaseType).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="client" className="block mb-2 text-sm font-medium text-gray-300">اسم الموكل</label>
              <input type="text" name="client" value={formData.client} onChange={handleChange} className={inputStyle} required />
            </div>
            <div>
              <label htmlFor="clientPhone" className="block mb-2 text-sm font-medium text-gray-300">هاتف الموكل (اختياري)</label>
              <input type="tel" name="clientPhone" value={formData.clientPhone} onChange={handleChange} className={inputStyle} />
            </div>
          </div>
          <div>
            <label htmlFor="opponent" className="block mb-2 text-sm font-medium text-gray-300">اسم الخصم</label>
            <input type="text" name="opponent" value={formData.opponent} onChange={handleChange} className={inputStyle} required />
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="courtName" className="block mb-2 text-sm font-medium text-gray-300">اسم المحكمة</label>
              <input type="text" name="courtName" value={formData.courtName} onChange={handleChange} className={inputStyle} list="courts-list" />
              <datalist id="courts-list">
                {courts.map(court => <option key={court} value={court} />)}
              </datalist>
            </div>
            <div>
              <label htmlFor="presidingJudge" className="block mb-2 text-sm font-medium text-gray-300">القاضي المقرر</label>
              <input type="text" name="presidingJudge" value={formData.presidingJudge} onChange={handleChange} className={inputStyle} list="judges-list" />
               <datalist id="judges-list">
                {judges.map(judge => <option key={judge} value={judge} />)}
              </datalist>
            </div>
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="totalFee" className="block mb-2 text-sm font-medium text-gray-300">المبلغ الإجمالي للأتعاب</label>
              <input type="number" name="totalFee" placeholder="0" value={formData.totalFee} onChange={handleChange} className={inputStyle} />
            </div>
            <div>
              <label htmlFor="advancePayment" className="block mb-2 text-sm font-medium text-gray-300">الدفعة المقدمة</label>
              <input type="number" name="advancePayment" placeholder="0" value={formData.advancePayment} onChange={handleChange} className={inputStyle} />
            </div>
          </div>
           <div>
            <label htmlFor="openingDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ فتح القضية</label>
            <input type="date" name="openingDate" value={formData.openingDate} onChange={handleChange} className={inputStyle} required />
          </div>

          <div className="space-y-4 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-lg text-gray-200">الجلسات</h3>
            {formData.hearings.map((hearing, index) => (
              <div key={index} className="flex items-start gap-2 p-2 bg-gray-900/50 rounded">
                <div className="flex-1">
                  <label htmlFor={`hearing-date-${index}`} className="sr-only">تاريخ الجلسة</label>
                  <input 
                    type="date" 
                    id={`hearing-date-${index}`}
                    value={hearing.date.split('T')[0]} 
                    onChange={(e) => handleHearingChange(index, 'date', e.target.value)} 
                    className={inputStyle} 
                    required 
                  />
                </div>
                <div className="flex-[2]">
                  <label htmlFor={`hearing-desc-${index}`} className="sr-only">وصف الجلسة</label>
                  <textarea 
                    id={`hearing-desc-${index}`}
                    placeholder="وصف الجلسة" 
                    value={hearing.description} 
                    onChange={(e) => handleHearingChange(index, 'description', e.target.value)} 
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = 'auto';
                      target.style.height = `${target.scrollHeight}px`;
                    }}
                    className={`${inputStyle} resize-none min-h-[42px]`}
                    rows={1}
                    required 
                  />
                </div>
                <button 
                  type="button" 
                  onClick={() => handleRemoveHearing(index)} 
                  className="text-red-500 hover:text-red-400 p-2 self-center"
                  aria-label="حذف الجلسة"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
            <button 
              type="button" 
              onClick={handleAddHearing} 
              className="w-full mt-2 flex items-center justify-center gap-2 p-2 border-2 border-dashed border-gray-600 rounded-md text-gray-400 hover:bg-gray-700 hover:text-white hover:border-gray-500 transition-colors"
            >
              <PlusCircleIcon className="w-5 h-5" />
              <span>إضافة جلسة</span>
            </button>
          </div>

          <div className="flex justify-end pt-4">
            <button type="button" onClick={onClose} className="ml-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700">إضافة القضية</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCaseModal;