
import React from 'react';
import { CaseIcon, FinanceIcon, ExecutionIcon, CalendarIcon, NotificationIcon, LogoutIcon } from './icons';

interface SidebarProps {
  handleNavigate: (view: string) => void;
  activeView: string;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ handleNavigate, activeView, onLogout }) => {
  const navItems = [
    { id: 'cases', label: 'إدارة القضايا', icon: CaseIcon },
    { id: 'todayHearings', label: 'جدول الجلسات', icon: CalendarIcon },
    { id: 'notifications', label: 'متابعة التبليغ', icon: NotificationIcon },
    { id: 'executions', label: 'متابعة التنفيذ', icon: ExecutionIcon },
    { id: 'finance', label: 'الشؤون المالية', icon: FinanceIcon, disabled: false },
  ];

  return (
    <div className="w-64 bg-gray-900 border-l border-gray-700 p-5 flex flex-col no-print">
      <div className="flex items-center mb-10">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" className="text-orange-500">
            <path fillRule="evenodd" d="M9 4C9 5.65 10.35 7 12 7C13.65 7 15 5.65 15 4C15 2.35 13.65 1 12 1C10.35 1 9 2.35 9 4ZM4 8H20V19H16V22H14V19H10V22H8V19H4V8ZM10 8H14V10L12 12L10 10V8Z" />
        </svg>
        <h1 className="text-xl font-bold text-white mr-3">مكتب المحامي</h1>
      </div>
      <nav className="flex flex-col space-y-2">
        {navItems.map(item => (
          <button
            key={item.id}
            disabled={item.disabled}
            onClick={() => handleNavigate(item.id)}
            className={`flex items-center px-4 py-2.5 text-right rounded-lg transition-colors ${
              activeView === item.id
                ? 'bg-orange-600 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <item.icon className="ml-3 h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-2">
         <button
          onClick={onLogout}
          className="flex w-full items-center justify-center px-4 py-2.5 text-gray-400 hover:bg-red-800/50 hover:text-red-300 rounded-lg transition-colors"
        >
          <LogoutIcon className="ml-3 h-5 w-5" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
