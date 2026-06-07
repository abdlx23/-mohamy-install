import React, { useState } from 'react';
import { XIcon } from './icons';

interface ReportDateRangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (startDate: string, endDate: string) => void;
}

const ReportDateRangeModal: React.FC<ReportDateRangeModalProps> = ({ isOpen, onClose, onGenerate }) => {
  const [startDate, setStartDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(startDate, endDate);
  };

  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">إنشاء تقرير PDF</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="startDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ البدء</label>
            <input 
              type="date" 
              id="startDate"
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)} 
              className={inputStyle} 
              required 
            />
          </div>
          <div>
            <label htmlFor="endDate" className="block mb-2 text-sm font-medium text-gray-300">تاريخ الانتهاء</label>
            <input 
              type="date" 
              id="endDate"
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)} 
              className={inputStyle} 
              required 
            />
          </div>
          <div className="flex justify-end pt-4">
            <button type="button" onClick={onClose} className="ml-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">إنشاء التقرير</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportDateRangeModal;
