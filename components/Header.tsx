
import React, { useState, useRef, useEffect } from 'react';
import { DotsVerticalIcon, ImportIcon, ExportIcon, InstallIcon } from './icons';
import { generateServicesAndPricingPdf } from '../services/pdfService';

const viewTitles: { [key: string]: string } = {
    cases: 'إدارة القضايا',
    todayHearings: 'جدول الجلسات',
    executions: 'متابعة التنفيذ',
    notifications: 'متابعة التبليغ',
    finance: 'الشؤون المالية',
};

interface HeaderProps {
    activeView: string;
    onImport: () => void;
    onExport: () => void;
    onInstall: () => void;
    canInstall: boolean;
}

const Header: React.FC<HeaderProps> = ({ activeView, onImport, onExport, onInstall, canInstall }) => {
  const title = viewTitles[activeView] || 'إدارة القضايا';
  const [isDataMenuOpen, setIsDataMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDataMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center no-print">
      <h2 className="text-xl font-semibold text-white">{title}</h2>
      <div className="flex items-center gap-4">
        {canInstall && (
            <button
                onClick={onInstall}
                className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                aria-label="تثبيت التطبيق"
                title="تثبيت التطبيق على سطح المكتب"
            >
                <InstallIcon className="w-6 h-6" />
            </button>
        )}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsDataMenuOpen(prev => !prev)} 
            className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            aria-haspopup="true"
            aria-expanded={isDataMenuOpen}
          >
            <DotsVerticalIcon className="w-6 h-6" />
          </button>
          {isDataMenuOpen && (
            <div className="absolute left-0 mt-2 w-56 origin-top-left bg-gray-800 border border-gray-700 rounded-md shadow-lg z-20 transition ease-out duration-100 transform opacity-100 scale-100">
              <div className="py-1">
                <button
                  onClick={() => { onImport(); setIsDataMenuOpen(false); }}
                  className="flex items-center w-full text-right px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                >
                  <ImportIcon className="ml-3 h-5 w-5" />
                  استيراد البيانات
                </button>
                <button
                  onClick={() => { onExport(); setIsDataMenuOpen(false); }}
                  className="flex items-center w-full text-right px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                >
                  <ExportIcon className="ml-3 h-5 w-5" />
                  تصدير البيانات
                </button>
                <button
                  onClick={() => { generateServicesAndPricingPdf(); setIsDataMenuOpen(false); }}
                  className="flex items-center w-full text-right px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 border-t border-gray-700"
                >
                  <ExportIcon className="ml-3 h-5 w-5" />
                  تحميل عرض الخدمات والسعر
                </button>
              </div>
            </div>
          )}
        </div>
        <img className="h-10 w-10 rounded-full object-cover" src="https://picsum.photos/100" alt="User" />
      </div>
    </header>
  );
};

export default Header;
