import React, { useState } from 'react';
import { XIcon } from './icons';

// Fix: Corrected prop types to make the `password` property required.
// This resolves a TypeScript error in `LoginPage.tsx` where the `setCredentials`
// function, which expects a required `password`, was incompatible with the
// `onPasswordChange` prop that had an optional `password`.
interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCredentials: { username: string; password: string };
  onPasswordChange: (newCredentials: { username: string; password: string }) => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ 
    isOpen, 
    onClose,
    currentCredentials,
    onPasswordChange
}) => {
  const [formData, setFormData] = useState({
    username: '',
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
      setError('');
      setSuccess('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.username !== currentCredentials.username || formData.oldPassword !== currentCredentials.password) {
        setError('اسم المستخدم أو كلمة المرور القديمة غير صحيحة.');
        return;
    }
    if (formData.newPassword.length < 6) {
        setError('يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.');
        return;
    }
    if (formData.newPassword !== formData.confirmNewPassword) {
        setError('كلمتا المرور الجديدتان غير متطابقتين.');
        return;
    }
    
    onPasswordChange({
        username: currentCredentials.username,
        password: formData.newPassword
    });

    setSuccess('تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.');
    
    setFormData({
        username: '',
        oldPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    });

    setTimeout(() => {
        onClose();
        setSuccess('');
    }, 3000);
  };
  
  const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white";
  const passwordInputStyle = `${inputStyle} text-left`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">تغيير القن السري</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-300">اسم المستخدم الحالي</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} className={inputStyle} required />
          </div>
          <div>
            <label htmlFor="oldPassword" className="block mb-2 text-sm font-medium text-gray-300">القن السري القديم</label>
            <input type="password" name="oldPassword" value={formData.oldPassword} onChange={handleChange} className={passwordInputStyle} style={{ direction: 'ltr' }} required />
          </div>
          <div>
            <label htmlFor="newPassword" className="block mb-2 text-sm font-medium text-gray-300">القن السري الجديد</label>
            <input type="password" name="newPassword" value={formData.newPassword} onChange={handleChange} className={passwordInputStyle} style={{ direction: 'ltr' }} required />
          </div>
          <div>
            <label htmlFor="confirmNewPassword" className="block mb-2 text-sm font-medium text-gray-300">تأكيد القن السري الجديد</label>
            <input type="password" name="confirmNewPassword" value={formData.confirmNewPassword} onChange={handleChange} className={passwordInputStyle} style={{ direction: 'ltr' }} required />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}
          {success && <p className="text-green-400 text-sm">{success}</p>}

          <div className="flex justify-end pt-4">
            <button type="button" onClick={onClose} className="ml-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700">حفظ التغييرات</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;