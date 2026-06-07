
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import CaseList from './components/CaseList';
import ExecutionList from './components/ExecutionList';
import NotificationList from './components/NotificationList';
import Financials from './components/Financials';
import Header from './components/Header';
import TodayHearings from './components/TodayHearings';
import PasswordModal from './components/PasswordModal';
import ConfirmModal from './components/ConfirmModal';
import InfoModal from './components/InfoModal';
import LoginPage from './components/LoginPage';
import { useIndexedDB } from './hooks/useIndexedDB';
import type { Case, Payment, ExecutionProcedure, NotificationProcedure } from './types';
import { CaseStatus, CaseType, ExecutionStatus, NotificationStatus } from './types';
import { exportDataToExcel } from './services/exportService';
import { importDataFromExcel } from './services/importService';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeView, setActiveView] = useState('cases');
  const [isFinanceUnlocked, setIsFinanceUnlocked] = useState(false);
  const [confirmModalState, setConfirmModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    confirmText: 'تأكيد',
    confirmButtonClass: 'bg-red-600 hover:bg-red-700',
  });
  const [infoModalState, setInfoModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
  });
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [cases, setCases] = useIndexedDB<Case[]>('cases', [
      { id: '1', sequentialId: 1, caseNumber: '2023/101', client: 'شركة النور', clientPhone: '0661123456', opponent: 'شركة الظلام', type: CaseType.Commercial, status: CaseStatus.Ongoing, openingDate: '2023-01-15', hearings: [{date: '2024-07-20', description: 'جلسة استماع أولى'}, {date: new Date().toISOString().split('T')[0], description: 'جلسة تقديم مذكرات'}], judgment: null, totalFee: 15000 },
      { id: '2', sequentialId: 2, caseNumber: '2023/102', client: 'أحمد علي', clientPhone: '0662234567', opponent: 'خالد محمد', type: CaseType.Civil, status: CaseStatus.Closed, openingDate: '2023-02-20', closingDate: '2024-05-10', hearings: [], judgment: { ruling: 'الحكم بأداء مبلغ 50,000 درهم لفائدة الموكل.', isFavorable: true }, executionId: 'exec-1', totalFee: 8000, judgmentDate: '2024-05-01' },
      { id: '3', sequentialId: 3, caseNumber: '2024/103', client: 'فاطمة الزهراء', clientPhone: '0663345678', opponent: 'وزارة الصحة', type: CaseType.Administrative, status: CaseStatus.Ongoing, openingDate: '2024-03-10', hearings: [{date: '2024-08-01', description: 'تقديم المستندات'}], judgment: null, totalFee: 10000, notificationId: 'notif-1' },
      { id: '4', sequentialId: 4, caseNumber: '2024/104', client: 'محمد حسين', opponent: 'زوجته السابقة', type: CaseType.Family, status: CaseStatus.Appealed, openingDate: '2022-11-05', closingDate: '2023-12-12', hearings: [], judgment: { ruling: 'الحكم بتطليق الزوجة للشقاق.', isFavorable: false }, totalFee: 12000, executionId: 'exec-2' },
      { id: '5', sequentialId: 5, caseNumber: '2024/105', client: 'سارة عبد الله', clientPhone: '0665567890', opponent: 'بنك الأمان', type: CaseType.Commercial, status: CaseStatus.Ongoing, openingDate: '2024-06-01', hearings: [{date: new Date().toISOString().split('T')[0], description: 'جلسة مفاوضات'}], judgment: null, totalFee: 20000 },
  ]);

  const [payments, setPayments] = useIndexedDB<Payment[]>('payments', [
      { id: 'pay-1', caseId: '1', amount: 5000, date: '2023-01-20', description: 'دفعة مقدمة' },
      { id: 'pay-2', caseId: '2', amount: 8000, date: '2023-03-01', description: 'أتعاب نهائية' },
      { id: 'pay-3', caseId: '1', amount: 3000, date: '2024-04-15', description: 'دفعة ثانية' },
      { id: 'pay-4', caseId: '3', amount: 6000, date: '2024-03-12', description: 'دفعة مقدمة' },
      { id: 'pay-5', caseId: '5', amount: 7500, date: '2024-06-05', description: 'دفعة مقدمة' },
  ]);

  const [executions, setExecutions] = useIndexedDB<ExecutionProcedure[]>('executions', [
    { id: 'exec-1', caseId: '2', executionNumber: '2024/T/55', status: ExecutionStatus.Completed, startDate: '2024-06-01', steps: [{date: '2024-06-01', description: 'تقديم طلب التنفيذ'}, {date: '2024-06-15', description: 'إعلان السند التنفيذي للمنفذ ضده'}, { date: '2024-07-01', description: 'الحجز على أموال المنفذ ضده' }], commissioner: 'كريمة بوتغبالت'},
    { id: 'exec-2', caseId: '4', executionNumber: '2024/T/58', status: ExecutionStatus.InProgress, startDate: '2024-07-05', steps: [{date: '2024-07-05', description: 'تقديم طلب التنفيذ'}], commissioner: 'فيريد النفسي'},
  ]);
  
  const [notifications, setNotifications] = useIndexedDB<NotificationProcedure[]>('notifications', [
    { id: 'notif-1', caseId: '3', notificationNumber: '2024/T/N/12', status: NotificationStatus.InProgress, startDate: '2024-07-10', steps: [{date: '2024-07-10', description: 'إيداع مقال التبليغ'}], commissioner: 'احمد الحجاوي' },
  ]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Automatically lock the finance view when navigating away from it.
  useEffect(() => {
    if (activeView !== 'finance') {
      setIsFinanceUnlocked(false);
    }
  }, [activeView]);

  const addCase = (newCaseData: Omit<Case, 'id' | 'sequentialId' | 'status' | 'judgment'>, advancePayment: number) => {
    const newId = Date.now().toString();
    const newSequentialId = cases.length > 0 ? Math.max(...cases.map(c => c.sequentialId)) + 1 : 1;
    const newCase: Case = { 
        ...newCaseData, 
        id: newId, 
        sequentialId: newSequentialId,
        status: CaseStatus.Ongoing,
        judgment: null
    };
    setCases(prev => [...prev, newCase]);
    if (advancePayment > 0) {
        const newPayment: Payment = {
            id: `pay-${Date.now()}`,
            caseId: newId,
            amount: advancePayment,
            date: new Date().toISOString().split('T')[0],
            description: 'دفعة مقدمة'
        };
        setPayments(prev => [...prev, newPayment]);
    }
  };

  const updateCase = (updatedCase: Case) => {
    setCases(prev => prev.map(c => c.id === updatedCase.id ? updatedCase : c));
  };
  
  const deleteCase = (caseId: string) => {
    setConfirmModalState({
      isOpen: true,
      title: 'تأكيد الحذف',
      message: 'هل أنت متأكد من رغبتك في حذف هذه القضية؟ سيتم حذف جميع المدفوعات وملفات التنفيذ والتبليغ المرتبطة بها.',
      onConfirm: () => {
        const caseToDelete = cases.find(c => c.id === caseId);
        if (caseToDelete?.executionId) {
          setExecutions(prev => prev.filter(e => e.id !== caseToDelete.executionId));
        }
        if (caseToDelete?.notificationId) {
          setNotifications(prev => prev.filter(n => n.id !== caseToDelete.notificationId));
        }
        if (caseToDelete?.appealNotificationId) {
          setNotifications(prev => prev.filter(n => n.id !== caseToDelete.appealNotificationId));
        }
        setPayments(prev => prev.filter(p => p.caseId !== caseId));
        setCases(prev => prev.filter(c => c.id !== caseId));
      },
      confirmText: 'نعم، قم بالحذف',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
    });
  };

  const addExecution = (newExecutionData: Omit<ExecutionProcedure, 'id'>) => {
    const newId = `exec-${Date.now()}`;
    const newExecution = { ...newExecutionData, id: newId };
    setExecutions(prev => [...prev, newExecution]);
    setCases(prev => prev.map(c => c.id === newExecution.caseId ? { ...c, executionId: newId } : c));
  };

  const updateExecution = (updatedExecution: ExecutionProcedure) => {
    setExecutions(prev => prev.map(e => e.id === updatedExecution.id ? updatedExecution : e));
  };

  const deleteExecution = (executionId: string) => {
    setConfirmModalState({
      isOpen: true,
      title: 'تأكيد الحذف',
      message: 'هل أنت متأكد من رغبتك في حذف ملف التنفيذ هذا؟',
      onConfirm: () => {
        setExecutions(prev => prev.filter(e => e.id !== executionId));
        setCases(prev => prev.map(c => c.executionId === executionId ? { ...c, executionId: undefined } : c));
      },
      confirmText: 'نعم، قم بالحذف',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
    });
  };
  
  const addNotification = (newNotificationData: Omit<NotificationProcedure, 'id'>) => {
    const newId = `notif-${Date.now()}`;
    const newNotification = { ...newNotificationData, id: newId };
    setNotifications(prev => [...prev, newNotification]);
    
    const relatedCase = cases.find(c => c.id === newNotification.caseId);
    if (relatedCase) {
        const fieldToUpdate = (relatedCase.status === CaseStatus.Appealed)
            ? 'appealNotificationId'
            : 'notificationId';
        
        setCases(prev => prev.map(c => 
            c.id === newNotification.caseId 
                ? { ...c, [fieldToUpdate]: newId } 
                : c
        ));
    }
  };
  
  const updateNotification = (updatedNotification: NotificationProcedure) => {
    setNotifications(prev => prev.map(n => n.id === updatedNotification.id ? updatedNotification : n));
  };
  
  const deleteNotification = (notificationId: string) => {
    setConfirmModalState({
      isOpen: true,
      title: 'تأكيد الحذف',
      message: 'هل أنت متأكد من رغبتك في حذف ملف التبليغ هذا؟',
      onConfirm: () => {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setCases(prev => prev.map(c => {
            if (c.notificationId === notificationId) {
                return { ...c, notificationId: undefined };
            }
            if (c.appealNotificationId === notificationId) {
                return { ...c, appealNotificationId: undefined };
            }
            return c;
        }));
      },
      confirmText: 'نعم، قم بالحذف',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
    });
  };

  const addPayment = (newPayment: Omit<Payment, 'id'>) => {
    setPayments(prev => [...prev, { ...newPayment, id: `pay-${Date.now()}` }]);
  };
  
  const updatePayment = (updatedPayment: Payment) => {
    setPayments(prev => prev.map(p => p.id === updatedPayment.id ? updatedPayment : p));
  };
  
  const deletePayment = (paymentId: string) => {
    setConfirmModalState({
      isOpen: true,
      title: 'تأكيد الحذف',
      message: 'هل أنت متأكد من رغبتك في حذف هذه الدفعة؟',
      onConfirm: () => {
        setPayments(prev => prev.filter(p => p.id !== paymentId));
      },
      confirmText: 'نعم، قم بالحذف',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
    });
  };

  const handleExport = () => {
    try {
      exportDataToExcel(cases, payments, executions, notifications);
      setInfoModalState({
          isOpen: true,
          title: 'نجاح',
          message: 'تم تصدير البيانات بنجاح في ملف Excel.'
      });
    } catch(error) {
       console.error("Export failed:", error);
       setInfoModalState({
          isOpen: true,
          title: 'خطأ',
          message: 'حدث خطأ أثناء تصدير البيانات. يرجى المحاولة مرة أخرى.'
      });
    }
  };
  
  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const { cases, payments, executions, notifications } = await importDataFromExcel(file);
        setCases(cases);
        setPayments(payments);
        setExecutions(executions);
        setNotifications(notifications);
        setInfoModalState({
          isOpen: true,
          title: 'نجاح',
          message: 'تم استيراد البيانات بنجاح.'
        });
      } catch (error) {
        console.error("Error importing data:", error);
        setInfoModalState({
          isOpen: true,
          title: 'خطأ',
          message: 'فشل استيراد البيانات. يرجى التأكد من أن الملف صحيح وغير تالف.'
        });
      }
    }
    // Reset file input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImport = () => {
    setConfirmModalState({
      isOpen: true,
      title: 'تأكيد الاستيراد',
      message: 'هل أنت متأكد من رغبتك في استيراد البيانات؟ سيتم استبدال جميع البيانات الحالية بالبيانات الموجودة في الملف. لا يمكن التراجع عن هذا الإجراء.',
      onConfirm: () => {
        fileInputRef.current?.click();
      },
      confirmText: 'نعم، قم بالاستيراد',
      confirmButtonClass: 'bg-blue-600 hover:bg-blue-700',
    });
  };

  const handleInstall = async () => {
    if (!installPrompt) {
      return;
    }
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt.');
    } else {
      console.log('User dismissed the install prompt.');
    }
    setInstallPrompt(null);
  };

  const handleLogout = () => {
     setConfirmModalState({
      isOpen: true,
      title: 'تسجيل الخروج',
      message: 'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
      onConfirm: () => {
        setIsAuthenticated(false);
        setActiveView('cases');
        setIsFinanceUnlocked(false);
      },
      confirmText: 'نعم، تسجيل الخروج',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
    });
  };

  // Derive password modal state instead of managing it separately to prevent render loops.
  const isPasswordModalOpen = activeView === 'finance' && !isFinanceUnlocked;

  const renderActiveView = () => {
    switch (activeView) {
      case 'cases':
        return <CaseList cases={cases} addCase={addCase} updateCase={updateCase} deleteCase={deleteCase} />;
      case 'todayHearings':
        return <TodayHearings cases={cases} />;
      case 'executions':
        return <ExecutionList executions={executions} cases={cases} notifications={notifications} addExecution={addExecution} updateExecution={updateExecution} deleteExecution={deleteExecution} />;
      case 'notifications':
        return <NotificationList notifications={notifications} cases={cases} addNotification={addNotification} updateNotification={updateNotification} deleteNotification={deleteNotification} />;
      case 'finance':
        if (isFinanceUnlocked) {
          return <Financials cases={cases} payments={payments} addPayment={addPayment} updatePayment={updatePayment} deletePayment={deletePayment} deleteCase={deleteCase} />;
        }
        // When the password modal is open, show a placeholder.
        // The modal itself is rendered outside this function based on derived state.
        return (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">يتطلب الوصول إلى الشؤون المالية كلمة مرور.</p>
          </div>
        );
      default:
        return <CaseList cases={cases} addCase={addCase} updateCase={updateCase} deleteCase={deleteCase} />;
    }
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen bg-gray-900">
      <Sidebar 
        handleNavigate={(view) => setActiveView(view)} 
        activeView={activeView}
        onLogout={handleLogout}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header 
            activeView={activeView}
            onImport={handleImport}
            onExport={handleExport}
            onInstall={handleInstall}
            canInstall={!!installPrompt}
        />
        <div className="flex-1 p-6 overflow-y-auto bg-gray-800/50">
          {renderActiveView()}
        </div>
      </main>

      <PasswordModal 
        isOpen={isPasswordModalOpen}
        onClose={() => {
          setActiveView('cases'); // Go back to default view on cancel
        }}
        onSuccess={() => {
          setIsFinanceUnlocked(true);
        }}
      />
      
      <ConfirmModal
        isOpen={confirmModalState.isOpen}
        onClose={() => setConfirmModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModalState.onConfirm}
        title={confirmModalState.title}
        message={confirmModalState.message}
        confirmText={confirmModalState.confirmText}
        confirmButtonClass={confirmModalState.confirmButtonClass}
      />
      
       <InfoModal
        isOpen={infoModalState.isOpen}
        onClose={() => setInfoModalState(prev => ({ ...prev, isOpen: false }))}
        title={infoModalState.title}
        message={infoModalState.message}
      />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelected}
        className="hidden"
        accept=".xlsx, .xls"
        aria-hidden="true"
      />
    </div>
  );
};

export default App;
