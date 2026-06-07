import React from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  confirmButtonClass?: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, message, confirmText, confirmButtonClass }) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-md w-full text-center">
        <h2 className="text-xl font-bold text-white mb-4">{title}</h2>
        <p className="text-gray-400 mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={handleConfirm}
            className={`px-6 py-2 text-white rounded-md transition-colors ${confirmButtonClass || 'bg-red-600 hover:bg-red-700'}`}
          >
            {confirmText || 'تأكيد الحذف'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
