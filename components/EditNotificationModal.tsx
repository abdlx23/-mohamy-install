
import React, { useState, useEffect } from 'react';
import type { NotificationProcedure, NotificationStep } from '../types';
import { NotificationStatus, JUDICIAL_COMMISSIONERS } from '../types';
import { XIcon, PlusCircleIcon, TrashIcon } from './icons';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface EditNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateNotification: (updatedNotification: NotificationProcedure) => void;
  notificationToEdit: NotificationProcedure;
}

const EditNotificationModal: React.FC<EditNotificationModalProps> = ({ isOpen, onClose, onUpdateNotification, notificationToEdit }) => {
  const [formData, setFormData] = useState<NotificationProcedure>(notificationToEdit);
  const [commissioners, setCommissioners] = useLocalStorage<string[]>('judicialCommissioners', JUDICIAL_COMMISSIONERS);

  useEffect(() => {
    setFormData(notificationToEdit);
  }, [notificationToEdit]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value } as NotificationProcedure));
  };

  const handleStepChange = (index: number, field: 'date' | 'description', value: string) => {
    const newSteps = [...formData.steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setFormData(prev => ({ ...prev, steps: newSteps }));
  };

  const handleAddStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, { date: new Date().toISOString().split('T')[0], description: '' }],
    }));
  };

  const handleRemoveStep = (index: number) => {
    if (formData.steps.length <= 1) {
        alert('يجب أن يكون هناك إجراء واحد على الأقل.');
        return;
    }
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Add new commissioner to list if not present
    if (formData.commissioner && !commissioners.includes(formData.commissioner)) {
      setCommissioners(prev => [...prev, formData.commissioner!]);
    }

    onUpdateNotification(formData);
  };
  
  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">تعديل ملف التبليغ</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="notificationNumber" className="block mb-2 text-sm font-medium text-gray-300">رقم ملف التبليغ</label>
                <input type="text" name="notificationNumber" value={formData.notificationNumber} onChange={handleChange} className={inputStyle} required />
              </div>
               <div>
                <label htmlFor="status" className="block mb-2 text-sm font-medium text-gray-300">حالة الملف</label>
                <select name="status" value={formData.status} onChange={handleChange} className={inputStyle}>
                  {Object.values(NotificationStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
          </div>
           <div>
                <label htmlFor="commissioner" className="block mb-2 text-sm font-medium text-gray-300">المفوض القضائي</label>
                <input 
                  type="text" 
                  name="commissioner" 
                  value={formData.commissioner || ''} 
                  onChange={handleChange} 
                  className={inputStyle} 
                  list="commissioners-notif-edit" 
                  placeholder="اختر أو اكتب اسماً"
                />
                <datalist id="commissioners-notif-edit">
                    {commissioners.map(name => (
                        <option key={name} value={name} />
                    ))}
                </datalist>
            </div>
           <div>
            <label htmlFor="startDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ البدء</label>
            <input type="date" name="startDate" value={formData.startDate.split('T')[0]} onChange={handleChange} className={inputStyle} required />
          </div>

          <div className="space-y-4 rounded-lg border border-gray-700 p-4">
            <h3 className="font-semibold text-lg text-gray-200">إجراءات التبليغ</h3>
            {formData.steps.map((step, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-900/50 rounded">
                <div className="flex-1">
                   <label htmlFor={`edit-step-date-${index}`} className="sr-only">التاريخ</label>
                  <input 
                    type="date" 
                    id={`edit-step-date-${index}`}
                    value={step.date.split('T')[0]} 
                    onChange={(e) => handleStepChange(index, 'date', e.target.value)} 
                    className={inputStyle} 
                    required 
                  />
                </div>
                <div className="flex-1">
                   <label htmlFor={`edit-step-desc-${index}`} className="sr-only">الوصف</label>
                  <input 
                    type="text" 
                    id={`edit-step-desc-${index}`}
                    placeholder="وصف الإجراء" 
                    value={step.description} 
                    onChange={(e) => handleStepChange(index, 'description', e.target.value)} 
                    className={inputStyle} 
                    required 
                  />
                </div>
                <button 
                  type="button" 
                  onClick={() => handleRemoveStep(index)} 
                  className="text-red-500 hover:text-red-400 p-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="حذف الإجراء"
                  disabled={formData.steps.length <= 1}
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
            <button 
              type="button" 
              onClick={handleAddStep} 
              className="w-full mt-2 flex items-center justify-center gap-2 p-2 border-2 border-dashed border-gray-600 rounded-md text-gray-400 hover:bg-gray-700 hover:text-white hover:border-gray-500 transition-colors"
            >
              <PlusCircleIcon className="w-5 h-5" />
              <span>إضافة إجراء</span>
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

export default EditNotificationModal;
