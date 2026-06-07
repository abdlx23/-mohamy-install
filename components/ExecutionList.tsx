import React, { useState, useMemo } from 'react';
import type { ExecutionProcedure, Case, NotificationProcedure } from '../types';
import { ExecutionStatus, CaseStatus, NotificationStatus } from '../types';
import AddExecutionModal from './AddExecutionModal';
import EditExecutionModal from './EditExecutionModal';
import { PlusCircleIcon, SearchIcon, EditIcon, TrashIcon, EyeIcon } from './icons';

interface ExecutionListProps {
  executions: ExecutionProcedure[];
  cases: Case[];
  notifications: NotificationProcedure[];
  addExecution: (newExecution: Omit<ExecutionProcedure, 'id'>) => void;
  updateExecution: (updatedExecution: ExecutionProcedure) => void;
  deleteExecution: (executionId: string) => void;
}

const getStatusBadgeStyle = (status: string) => {
    switch(status) {
        case ExecutionStatus.New: return 'bg-gray-500 text-gray-100 ring-gray-500';
        case ExecutionStatus.InProgress: return 'bg-orange-500 text-orange-100 ring-orange-500';
        case ExecutionStatus.Completed: return 'bg-green-500 text-green-100 ring-green-500';
        case ExecutionStatus.Suspended: return 'bg-yellow-500 text-yellow-100 ring-yellow-500';
        default: return 'bg-gray-500 text-gray-100 ring-gray-500';
    }
}

const ExecutionList: React.FC<ExecutionListProps> = ({ executions, cases, notifications, addExecution, updateExecution, deleteExecution }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingExecution, setEditingExecution] = useState<ExecutionProcedure | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedExecutionId, setExpandedExecutionId] = useState<string | null>(null);

  const executionsWithCaseData = useMemo(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();

    return executions
      .filter(exec => {
        // Status filter
        return statusFilter === 'all' || exec.status === statusFilter;
      })
      .map(exec => {
        // Map case data
        const relatedCase = cases.find(c => c.id === exec.caseId);
        return { ...exec, caseData: relatedCase };
      })
      .filter(exec => {
        // Search term filter
        if (!searchTerm) return true;
        return (
          exec.executionNumber.toLowerCase().includes(lowercasedSearchTerm) ||
          (exec.caseData && exec.caseData.caseNumber.toLowerCase().includes(lowercasedSearchTerm)) ||
          (exec.caseData && exec.caseData.client.toLowerCase().includes(lowercasedSearchTerm)) ||
          (exec.caseData?.clientPhone && exec.caseData.clientPhone.includes(lowercasedSearchTerm)) ||
          (exec.commissioner && exec.commissioner.toLowerCase().includes(lowercasedSearchTerm))
        );
      })
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }, [executions, cases, searchTerm, statusFilter]);

  const availableCasesForExecution = useMemo(() => {
    return cases.filter(c => {
        const isClosed = c.status === CaseStatus.Closed;
        const hasNoExecution = !c.executionId;

        // If a notification is required for the case, check its status
        if (c.notificationId) {
            const relatedNotification = notifications.find(n => n.id === c.notificationId);
            const isNotificationCompleted = relatedNotification?.status === NotificationStatus.Completed;
            return isClosed && hasNoExecution && isNotificationCompleted;
        }

        // If no notification is linked, just check if it's closed and has no execution
        return isClosed && hasNoExecution;
    });
  }, [cases, notifications]);

  const handleUpdateExecution = (updatedExecution: ExecutionProcedure) => {
      updateExecution(updatedExecution);
      setEditingExecution(null);
  }

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  const toggleExpand = (executionId: string) => {
    setExpandedExecutionId(prev => (prev === executionId ? null : executionId));
  };
  
  const selectStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";
  const inputStyle = "w-full p-2 pr-10 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">ملفات التنفيذ ({executionsWithCaseData.length})</h2>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 p-4 mb-6 bg-gray-800 rounded-xl shadow-lg">
        <div className="relative flex-grow w-full sm:w-auto sm:flex-grow-0">
          <input 
            type="text"
            placeholder="بحث..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={inputStyle}
            aria-label="بحث في ملفات التنفيذ"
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
            {Object.values(ExecutionStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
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
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center transition-colors flex-shrink-0 w-full justify-center"
            >
              <PlusCircleIcon className="ml-2" />
              إضافة ملف تنفيذ
            </button>
        </div>
      </div>


      <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-700">
              <tr>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">رقم القضية</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">رقم ملف التنفيذ</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الموكل</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">المفوض القضائي</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">الحالة</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider">تاريخ البدء</th>
                <th className="p-4 font-semibold text-sm text-gray-300 uppercase tracking-wider text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {executionsWithCaseData.map((exec) => (
                <React.Fragment key={exec.id}>
                  <tr className="hover:bg-gray-700/50 transition-colors">
                    <td className="p-4 whitespace-nowrap">{exec.caseData?.caseNumber ?? 'N/A'}</td>
                    <td className="p-4 whitespace-nowrap">{exec.executionNumber}</td>
                    <td className="p-4 whitespace-nowrap">{exec.caseData?.client || 'N/A'}</td>
                    <td className="p-4 whitespace-nowrap">{exec.commissioner || 'N/A'}</td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`inline-block w-28 text-center px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeStyle(exec.status)}`}>
                          {exec.status}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">{new Date(exec.startDate).toLocaleDateString('en-CA')}</td>
                    <td className="p-4 whitespace-nowrap text-center">
                       <button onClick={() => toggleExpand(exec.id)} className="text-blue-400 hover:text-blue-300 p-2" aria-label="عرض التفاصيل">
                        <EyeIcon className="w-5 h-5"/>
                      </button>
                      <button onClick={() => setEditingExecution(exec)} className="text-yellow-400 hover:text-yellow-300 p-2" aria-label="تعديل">
                          <EditIcon className="w-5 h-5"/>
                      </button>
                      <button onClick={() => deleteExecution(exec.id)} className="text-red-500 hover:text-red-400 p-2" aria-label="حذف">
                          <TrashIcon className="w-5 h-5"/>
                      </button>
                    </td>
                  </tr>
                  {expandedExecutionId === exec.id && (
                    <tr className="bg-gray-800">
                        <td colSpan={7} className="p-4 transition-all duration-300">
                            <div className="bg-gray-900/50 p-4 rounded-lg">
                                <h4 className="text-lg font-semibold text-white mb-4">سجل الخطوات الإجرائية</h4>
                                {exec.steps.length > 0 ? (
                                    <ol className="relative border-r border-gray-600 mr-3">                  
                                        {[...exec.steps].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((step, index) => (
                                            <li key={index} className="mb-8 mr-6">
                                                <span className="absolute flex items-center justify-center w-6 h-6 bg-blue-600 rounded-full -right-[13px] ring-4 ring-gray-800">
                                                  <svg className="w-3 h-3 text-blue-100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4Z"/>
                                                    <path d="M0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z"/>
                                                  </svg>
                                                </span>
                                                <h5 className="flex items-center mb-1 text-md font-semibold text-gray-200">
                                                    {new Date(step.date).toLocaleDateString('en-CA')}
                                                </h5>
                                                <p className="text-base font-normal text-gray-400">{step.description}</p>
                                            </li>
                                        ))}
                                    </ol>
                                ) : (
                                    <p className="text-gray-500 text-center py-4">لم يتم تسجيل أي خطوات إجرائية بعد.</p>
                                )}
                            </div>
                        </td>
                    </tr>
                   )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
           {executionsWithCaseData.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              لا توجد ملفات تنفيذ تطابق معايير البحث.
            </div>
          )}
        </div>
      </div>

      <AddExecutionModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddExecution={addExecution}
        availableCases={availableCasesForExecution}
      />

      {editingExecution && (
        <EditExecutionModal 
            isOpen={!!editingExecution} 
            onClose={() => setEditingExecution(null)} 
            onUpdateExecution={handleUpdateExecution}
            executionToEdit={editingExecution}
        />
      )}
    </>
  );
};

export default ExecutionList;
