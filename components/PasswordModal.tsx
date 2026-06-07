
import React, { useState, useEffect } from 'react';
import { XIcon, LockIcon } from './icons';

interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PasswordModal: React.FC<PasswordModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Reset state every time the modal becomes visible
    if (isOpen) {
      setPassword('');
      setError('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    // Simulate a small delay for better UX
    setTimeout(() => {
        if (password === '123456') {
            onSuccess();
        } else {
            setError('كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.');
            setPassword('');
        }
        setIsSubmitting(false);
    }, 300);
  };

  const inputStyle = "w-full p-3 text-left bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white tracking-widest text-lg";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-sm w-full text-center">
        <div className="flex justify-center mb-4">
            <div className="p-3 bg-gray-700 rounded-full">
                <LockIcon className="w-8 h-8 text-orange-500" />
            </div>
        </div>
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-bold text-white w-full text-center">الوصول مقيد</h2>
        </div>
        <p className="text-gray-400 mb-6">الرجاء إدخال كلمة المرور للوصول إلى الشؤون المالية.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="password-input" className="sr-only">كلمة المرور</label>
            <input 
              id="password-input"
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputStyle} 
              style={{ direction: 'ltr' }}
              required
              autoFocus
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex flex-col gap-2 pt-2">
            <button 
                type="submit" 
                className="w-full px-4 py-3 bg-orange-600 text-white font-bold rounded-md hover:bg-orange-700 disabled:opacity-50 transition-colors shadow-lg shadow-orange-900/20"
                disabled={isSubmitting}
            >
              {isSubmitting ? 'جار التحقق...' : 'دخول'}
            </button>
            <button type="button" onClick={onClose} className="w-full px-4 py-2 bg-transparent text-gray-400 rounded-md hover:bg-gray-700 hover:text-white transition-colors">
                إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordModal;
