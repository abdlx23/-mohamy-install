
import React, { useState } from 'react';
import { useIndexedDB } from '../hooks/useIndexedDB';
import ChangePasswordModal from './ChangePasswordModal';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [credentials, setCredentials] = useIndexedDB('userCredentials', {
    username: 'admin',
    password: 'password', // Default password
  });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      if (username === credentials.username && password === credentials.password) {
        onLoginSuccess();
      } else {
        setError('اسم المستخدم أو القن السري غير صحيح.');
      }
      setIsSubmitting(false);
    }, 500);
  };

  const usernameInputStyle = "w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white text-lg text-right";
  const passwordInputStyle = "w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-white text-lg text-left";

  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="bg-gray-800 rounded-xl shadow-2xl p-8 max-w-sm w-full text-center">
          <div className="flex items-center justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="currentColor" className="text-orange-500">
                <path fillRule="evenodd" d="M9 4C9 5.65 10.35 7 12 7C13.65 7 15 5.65 15 4C15 2.35 13.65 1 12 1C10.35 1 9 2.35 9 4ZM4 8H20V19H16V22H14V19H10V22H8V19H4V8ZM10 8H14V10L12 12L10 10V8Z" />
            </svg>
            <h1 className="text-3xl font-bold text-white mr-4">مكتب المحامي</h1>
          </div>
          <p className="text-gray-400 mb-8">الرجاء تسجيل الدخول للمتابعة</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username-input" className="sr-only">اسم المستخدم</label>
              <input 
                id="username-input"
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={usernameInputStyle} 
                required
                autoFocus
                placeholder="اسم المستخدم"
              />
            </div>
            <div>
              <label htmlFor="password-input" className="sr-only">القن السري</label>
              <input 
                id="password-input"
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={passwordInputStyle} 
                style={{ direction: 'ltr' }}
                required
                placeholder="القن السري"
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex flex-col gap-2 pt-4">
              <button 
                  type="submit" 
                  className="w-full px-4 py-3 bg-orange-600 text-white font-bold rounded-md hover:bg-orange-700 disabled:opacity-50 transition-colors shadow-lg shadow-orange-900/20"
                  disabled={isSubmitting}
              >
                {isSubmitting ? 'جاري التحقق...' : 'دخول'}
              </button>
              <button 
                type="button" 
                onClick={() => setIsChangePasswordModalOpen(true)}
                className="w-full text-sm text-gray-400 hover:text-orange-400 hover:underline"
              >
                تغيير القن السري
              </button>
            </div>
          </form>
        </div>
      </div>
      <ChangePasswordModal 
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
        currentCredentials={credentials}
        onPasswordChange={setCredentials}
      />
    </>
  );
};

export default LoginPage;
