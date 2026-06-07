import React from 'react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="info-modal-title" aria-describedby="info-modal-description">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-md w-full text-center">
        <h2 id="info-modal-title" className="text-xl font-bold text-white mb-4">{title}</h2>
        <p id="info-modal-description" className="text-gray-400 mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            حسناً
          </button>
        </div>
      </div>
    </div>
  );
};

export default InfoModal;
