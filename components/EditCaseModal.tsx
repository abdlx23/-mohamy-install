import React, { useState, useEffect } from 'react';
import type { Case, Hearing } from '../types';
import { CaseStatus, CaseType } from '../types';
import { XIcon, PlusCircleIcon, TrashIcon } from './icons';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface EditCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateCase: (updatedCase: Case) => void;
  caseToEdit: Case;
}

const EditCaseModal: React.FC<EditCaseModalProps> = ({ isOpen, onClose, onUpdateCase, caseToEdit }) => {
  const [formData, setFormData] = useState<Case>(caseToEdit);
  const [judges, setJudges] = useLocalStorage<string[]>('judges', []);
  const [courts, setCourts] = useLocalStorage<string[]>('courts', []);

  useEffect(() => {
    setFormData(caseToEdit);
  }, [caseToEdit]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
        let updated = { ...prev, [name]: name === 'totalFee' ? parseFloat(value) || 0 : value };
        
        if (name === 'status') {
            const newStatus = value as CaseStatus;
            const isJudgmentStatus = [CaseStatus.Closed, CaseStatus.Exposure, CaseStatus.Appealed, CaseStatus.Cassation].includes(newStatus);
            
            if (isJudgmentStatus && !updated.judgment) {
                updated.judgment = { ruling: '', isFavorable: true };
                if (!updated.judgmentDate) {
                     updated.judgmentDate = new Date().toISOString().split('T')[0];
                }
            }

            if (newStatus !== CaseStatus.Exposure && newStatus !== CaseStatus.Appealed && newStatus !== CaseStatus.Cassation) {
                delete updated.exposureFileNumber;
                delete updated.exposureDate;
                delete updated.exposureJudgmentNumber;
                delete updated.exposureJudgmentRuling;
                delete updated.exposureJudgmentDate;
            }
            
            if (newStatus !== CaseStatus.Appealed && newStatus !== CaseStatus.Cassation) {
                delete updated.appealFileNumber;
                delete updated.appealDate;
                delete updated.appealJudgmentNumber;
                delete updated.appealRuling;
                delete updated.appealDecisionDate;
            }
            if (newStatus !== CaseStatus.Cassation) {
                delete updated.cassationFileNumber;
                delete updated.cassationDate;
                delete updated.cassationDecisionNumber;
                delete updated.cassationRuling;
                delete updated.cassationDecisionDate;
            }
        }
        
        return updated as Case;
    });
  };
  
  const handleJudgmentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = isCheckbox ? (e.target as HTMLInputElement).checked : undefined;

    setFormData(prev => ({
        ...prev,
        judgment: {
            ...(prev.judgment || { ruling: '' }), // Ensure judgment object exists
            [name]: isCheckbox ? checked : value,
        }
    }));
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
    
    if (formData.presidingJudge && !judges.includes(formData.presidingJudge)) {
      setJudges(prev => [...prev, formData.presidingJudge!]);
    }
    if (formData.courtName && !courts.includes(formData.courtName)) {
      setCourts(prev => [...prev, formData.courtName!]);
    }

    onUpdateCase(formData);
  };
  
  const handleAutoResize = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    target.style.height = 'auto';
    target.style.height = `${target.scrollHeight}px`;
  };

  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">تعديل بيانات القضية</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="caseNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم القضية</label>
            <input type="text" name="caseNumber" value={formData.caseNumber} onChange={handleChange} className={inputStyle} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="client" className="block mb-2 text-sm font-medium text-gray-300">اسم الموكل</label>
              <input type="text" name="client" value={formData.client} onChange={handleChange} className={inputStyle} required />
            </div>
            <div>
              <label htmlFor="clientPhone" className="block mb-2 text-sm font-medium text-gray-300">هاتف الموكل (اختياري)</label>
              <input type="tel" name="clientPhone" value={formData.clientPhone || ''} onChange={handleChange} className={inputStyle} />
            </div>
          </div>
          <div>
            <label htmlFor="opponent" className="block mb-2 text-sm font-medium text-gray-300">اسم الخصم</label>
            <input type="text" name="opponent" value={formData.opponent} onChange={handleChange} className={inputStyle} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="courtName" className="block mb-2 text-sm font-medium text-gray-300">اسم المحكمة</label>
                <input type="text" name="courtName" value={formData.courtName || ''} onChange={handleChange} className={inputStyle} list="edit-courts-list" />
                <datalist id="edit-courts-list">
                    {courts.map(court => <option key={court} value={court} />)}
                </datalist>
            </div>
            <div>
                <label htmlFor="presidingJudge" className="block mb-2 text-sm font-medium text-gray-300">القاضي المقرر</label>
                <input type="text" name="presidingJudge" value={formData.presidingJudge || ''} onChange={handleChange} className={inputStyle} list="edit-judges-list" />
                <datalist id="edit-judges-list">
                    {judges.map(judge => <option key={judge} value={judge} />)}
                </datalist>
            </div>
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="type" className="block mb-2 text-sm font-medium text-gray-300">نوع القضية</label>
              <select name="type" value={formData.type} onChange={handleChange} className={inputStyle}>
                {Object.values(CaseType).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="status" className="block mb-2 text-sm font-medium text-gray-300">حالة القضية</label>
              <select name="status" value={formData.status} onChange={handleChange} className={inputStyle}>
                {Object.values(CaseStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          {/* --- Judgment Section --- */}
          {formData.judgment && (
            <div className="space-y-4 rounded-lg border border-gray-700 p-4">
              <h3 className="font-semibold text-lg text-gray-200">الحكم الابتدائي</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label htmlFor="initialJudgmentNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم الحكم</label>
                      <input type="text" name="initialJudgmentNumber" value={formData.initialJudgmentNumber || ''} onChange={handleChange} className={inputStyle} placeholder="مثال: 1234/2024" />
                  </div>
                  <div>
                      <label htmlFor="judgmentDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ الحكم</label>
                      <input type="date" name="judgmentDate" value={formData.judgmentDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                  </div>
              </div>
              <div>
                  <label htmlFor="judgmentRuling" className="block mb-2 text-sm font-medium text-gray-300">منطوق الحكم</label>
                  <textarea
                      id="judgmentRuling"
                      name="ruling"
                      value={formData.judgment?.ruling || ''}
                      onChange={handleJudgmentChange}
                      onInput={handleAutoResize}
                      className={`${inputStyle} resize-none min-h-[80px]`}
                      rows={3}
                  />
              </div>
              <div className="flex items-center">
                  <input
                      id="isFavorable"
                      name="isFavorable"
                      type="checkbox"
                      checked={formData.judgment?.isFavorable || false}
                      onChange={handleJudgmentChange}
                      className="w-4 h-4 text-orange-600 bg-gray-700 border-gray-600 rounded focus:ring-orange-500"
                  />
                  <label htmlFor="isFavorable" className="mr-2 text-sm font-medium text-gray-300">الحكم لصالح الموكل</label>
              </div>
            </div>
          )}

          {/* --- Exposure Section --- */}
          {(formData.status === CaseStatus.Exposure || formData.status === CaseStatus.Appealed || formData.status === CaseStatus.Cassation) && (
            <div className="space-y-4 rounded-lg border border-gray-700 p-4">
                <h3 className="font-semibold text-lg text-gray-200">التعرض</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="exposureFileNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم ملف التعرض</label>
                      <input type="text" name="exposureFileNumber" value={formData.exposureFileNumber || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                    <div>
                        <label htmlFor="exposureDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ التعرض</label>
                        <input type="date" name="exposureDate" value={formData.exposureDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                    <div>
                        <label htmlFor="exposureJudgmentNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم حكم التعرض</label>
                        <input type="text" name="exposureJudgmentNumber" value={formData.exposureJudgmentNumber || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                    <div>
                        <label htmlFor="exposureJudgmentDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ الحكم</label>
                        <input type="date" name="exposureJudgmentDate" value={formData.exposureJudgmentDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                </div>
                <div>
                  <label htmlFor="exposureJudgmentRuling" className="block mb-2 text-sm font-medium text-gray-300">منطوق حكم التعرض</label>
                  <textarea
                      id="exposureJudgmentRuling"
                      name="exposureJudgmentRuling"
                      value={formData.exposureJudgmentRuling || ''}
                      onChange={handleChange}
                      onInput={handleAutoResize}
                      className={`${inputStyle} resize-none min-h-[80px]`}
                      rows={3}
                  />
              </div>
            </div>
          )}

          {/* --- Appeal Section --- */}
          {(formData.status === CaseStatus.Appealed || formData.status === CaseStatus.Cassation) && (
            <div className="space-y-4 rounded-lg border border-gray-700 p-4">
                <h3 className="font-semibold text-lg text-gray-200">الاستئناف</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="appealFileNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم الملف الاستئنافي</label>
                      <input type="text" name="appealFileNumber" value={formData.appealFileNumber || ''} onChange={handleChange} className={inputStyle} placeholder="مثال: 2024/1234/567" />
                    </div>
                    <div>
                        <label htmlFor="appealDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ الاستئناف</label>
                        <input type="date" name="appealDate" value={formData.appealDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                    <div>
                        <label htmlFor="appealJudgmentNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم القرار الاستئنافي</label>
                        <input type="text" name="appealJudgmentNumber" value={formData.appealJudgmentNumber || ''} onChange={handleChange} className={inputStyle} placeholder="مثال: 456/2024" />
                    </div>
                    <div>
                        <label htmlFor="appealDecisionDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ القرار</label>
                        <input type="date" name="appealDecisionDate" value={formData.appealDecisionDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                </div>
                <div>
                  <label htmlFor="appealRuling" className="block mb-2 text-sm font-medium text-gray-300">منطوق قرار الاستئناف</label>
                  <textarea
                      id="appealRuling"
                      name="appealRuling"
                      value={formData.appealRuling || ''}
                      onChange={handleChange}
                      onInput={handleAutoResize}
                      className={`${inputStyle} resize-none min-h-[80px]`}
                      rows={3}
                  />
              </div>
            </div>
          )}

          {/* --- Cassation Section --- */}
          {formData.status === CaseStatus.Cassation && (
            <div className="space-y-4 rounded-lg border border-gray-700 p-4">
                <h3 className="font-semibold text-lg text-gray-200">النقض</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="cassationFileNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم ملف النقض</label>
                      <input type="text" name="cassationFileNumber" value={formData.cassationFileNumber || ''} onChange={handleChange} className={inputStyle} placeholder="مثال: 2024/9876" />
                    </div>
                    <div>
                        <label htmlFor="cassationDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ النقض</label>
                        <input type="date" name="cassationDate" value={formData.cassationDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                    <div>
                        <label htmlFor="cassationDecisionNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم قرار النقض</label>
                        <input type="text" name="cassationDecisionNumber" value={formData.cassationDecisionNumber || ''} onChange={handleChange} className={inputStyle} placeholder="مثال: 789/2024" />
                    </div>
                     <div>
                        <label htmlFor="cassationDecisionDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ القرار</label>
                        <input type="date" name="cassationDecisionDate" value={formData.cassationDecisionDate?.split('T')[0] || ''} onChange={handleChange} className={inputStyle} />
                    </div>
                </div>
                <div>
                  <label htmlFor="cassationRuling" className="block mb-2 text-sm font-medium text-gray-300">منطوق قرار النقض</label>
                  <textarea
                      id="cassationRuling"
                      name="cassationRuling"
                      value={formData.cassationRuling || ''}
                      onChange={handleChange}
                      onInput={handleAutoResize}
                      className={`${inputStyle} resize-none min-h-[80px]`}
                      rows={3}
                  />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="openingDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ فتح القضية</label>
              <input type="date" name="openingDate" value={formData.openingDate.split('T')[0]} onChange={handleChange} className={inputStyle} required />
            </div>
            <div>
              <label htmlFor="totalFee" className="block mb-2 text-sm font-medium text-gray-300">المبلغ الإجمالي للأتعاب</label>
              <input type="number" name="totalFee" placeholder="0" value={formData.totalFee || ''} onChange={handleChange} className={inputStyle} />
            </div>
          </div>
         
          <div className="space-y-4 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-lg text-gray-200">الجلسات</h3>
            {formData.hearings.map((hearing, index) => (
              <div key={index} className="flex items-start gap-2 p-2 bg-gray-900/50 rounded">
                <div className="flex-1">
                   <label htmlFor={`edit-hearing-date-${index}`} className="sr-only">تاريخ الجلسة</label>
                  <input 
                    type="date" 
                    id={`edit-hearing-date-${index}`}
                    value={hearing.date.split('T')[0]} 
                    onChange={(e) => handleHearingChange(index, 'date', e.target.value)} 
                    className={inputStyle} 
                    required 
                  />
                </div>
                <div className="flex-[2]">
                   <label htmlFor={`edit-hearing-desc-${index}`} className="sr-only">وصف الجلسة</label>
                   <textarea
                    id={`edit-hearing-desc-${index}`}
                    placeholder="وصف الجلسة" 
                    value={hearing.description} 
                    onChange={(e) => handleHearingChange(index, 'description', e.target.value)} 
                    onInput={handleAutoResize}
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
            <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700">حفظ التغييرات</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCaseModal;