
import React, { useState, useEffect } from 'react';
import type { Case, ExecutionProcedure, ExecutionStep } from '../types';
import { ExecutionStatus, JUDICIAL_COMMISSIONERS } from '../types';
import { XIcon, PlusCircleIcon, TrashIcon } from './icons';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AddExecutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExecution: (newExecution: Omit<ExecutionProcedure, 'id'>) => void;
  availableCases: Case[];
}

const AddExecutionModal: React.FC<AddExecutionModalProps> = ({ isOpen, onClose, onAddExecution, availableCases }) => {
  const [formData, setFormData] = useState({
    caseId: '',
    executionNumber: '',
    startDate: new Date().toISOString().split('T')[0],
    steps: [{ date: new Date().toISOString().split('T')[0], description: '' }] as ExecutionStep[],
    commissioner: '',
  });

  const [commissioners, setCommissioners] = useLocalStorage<string[]>('judicialCommissioners', JUDICIAL_COMMISSIONERS);

  useEffect(() => {
    // Pre-select the first available case if exists
    if (isOpen && availableCases.length > 0) {
        setFormData(prev => ({...prev, caseId: availableCases[0].id}));
    } else if (isOpen) {
        setFormData(prev => ({...prev, caseId: ''}));
    }
  }, [isOpen, availableCases]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStepChange = (index: number, field: 'date' | 'description', value: string) => {
    const newSteps = [...formData.steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setFormData(prev => ({ ...prev, steps: newSteps }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.caseId) {
        alert('الرجاء اختيار قضية أولاً.');
        return;
    }

    // Add new commissioner to list if not present
    if (formData.commissioner && !commissioners.includes(formData.commissioner)) {
      setCommissioners(prev => [...prev, formData.commissioner]);
    }

    const newExecution: Omit<ExecutionProcedure, 'id'> = {
      ...formData,
      status: ExecutionStatus.New,
    };
    onAddExecution(newExecution);
    onClose();
  };
  
  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">إضافة ملف تنفيذ جديد</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="caseId" className="block mb-2 text-sm font-medium text-gray-300">اختر القضية</label>
            <select name="caseId" value={formData.caseId} onChange={handleChange} className={inputStyle} required>
                {availableCases.length === 0 ? (
                    <option value="" disabled>لا توجد قضايا متاحة</option>
                ) : (
                    availableCases.map(c => (
                        <option key={c.id} value={c.id}>
                            {c.caseNumber} - {c.client}
                        </option>
                    ))
                )}
            </select>
            {availableCases.length === 0 && (
                <p className="mt-2 text-sm text-gray-400">
                    ملاحظة: لتظهر القضية هنا، يجب أن تكون "محكومة" وأن يكون ملف التبليغ (إن وجد) في حالة "تم التبليغ".
                </p>
            )}
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="executionNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم ملف التنفيذ</label>
                <input type="text" name="executionNumber" value={formData.executionNumber} onChange={handleChange} className={inputStyle} required />
            </div>
             <div>
                <label htmlFor="commissioner" className="block mb-2 text-sm font-medium text-gray-300">المفوض القضائي</label>
                <input 
                  type="text" 
                  name="commissioner" 
                  value={formData.commissioner} 
                  onChange={handleChange} 
                  className={inputStyle} 
                  list="commissioners-exec-add" 
                  placeholder="اختر أو اكتب اسماً"
                />
                <datalist id="commissioners-exec-add">
                    {commissioners.map(name => (
                        <option key={name} value={name} />
                    ))}
                </datalist>
            </div>
          </div>
          <div>
            <label htmlFor="startDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ بدء التنفيذ</label>
            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className={inputStyle} required />
          </div>

          <div className="space-y-4 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-lg text-gray-200">الخطوة الإجرائية الأولى</h3>
            {formData.steps.map((step, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-900/50 rounded">
                <div className="flex-1">
                  <label htmlFor={`step-date-${index}`} className="sr-only">التاريخ</label>
                  <input 
                    type="date" 
                    id={`step-date-${index}`}
                    value={step.date} 
                    onChange={(e) => handleStepChange(index, 'date', e.target.value)} 
                    className={inputStyle} 
                    required 
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor={`step-desc-${index}`} className="sr-only">الوصف</label>
                  <input 
                    type="text" 
                    id={`step-desc-${index}`}
                    placeholder="وصف الإجراء" 
                    value={step.description} 
                    onChange={(e) => handleStepChange(index, 'description', e.target.value)} 
                    className={inputStyle} 
                    required 
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <button type="button" onClick={onClose} className="ml-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50" disabled={availableCases.length === 0}>
                بدء التنفيذ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddExecutionModal;
