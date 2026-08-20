import { useState } from 'react';
import { X, Lock, Mail, User, Shield, AlertCircle, Loader2 } from 'lucide-react';
import { authApi } from '../api';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, theme }) {
  const isDark = theme === 'dark';
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'admin'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let res;
      if (tab === 'login') {
        res = await authApi.login(email, password);
      } else if (tab === 'register') {
        res = await authApi.register(name, email, password);
      } else if (tab === 'admin') {
        res = await authApi.adminLogin(email, password);
      }

      const { access_token, role, user } = res.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('userData', JSON.stringify({ role, user }));
      
      onAuthSuccess({ role, user, token: access_token });
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className={`border rounded-2xl w-full max-w-sm p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto transition-all ${
        isDark ? 'bg-[#1E1E1E] border-[#333333]' : 'bg-white border-slate-200'
      }`}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1 rounded-lg transition ${
            isDark ? 'text-neutral-400 hover:text-white hover:bg-[#2A2A2A]' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 border ${
            isDark ? 'bg-[#2A2A2A] border-[#383838] text-white' : 'bg-slate-100 border-slate-200 text-slate-800'
          }`}>
            {tab === 'admin' ? <Shield className="w-5 h-5 text-emerald-600" /> : <Lock className="w-5 h-5 text-slate-700" />}
          </div>
          <h2 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {tab === 'login' && 'Sign in to Account'}
            {tab === 'register' && 'Create an Account'}
            {tab === 'admin' && 'Admin Portal Access'}
          </h2>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
            {tab === 'login' && 'Save and resume your conversations'}
            {tab === 'register' && 'Create an account to retain chat history'}
            {tab === 'admin' && 'admin@chatbot.com / admin123'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className={`grid grid-cols-3 p-1 rounded-xl mb-4 border text-xs font-semibold ${
          isDark ? 'bg-[#141414] border-[#2E2E2E]' : 'bg-slate-100 border-slate-200'
        }`}>
          <button
            type="button"
            onClick={() => { setTab('login'); setError(''); }}
            className={`py-1.5 rounded-lg transition ${
              tab === 'login'
                ? isDark ? 'bg-[#2A2A2A] text-white shadow-xs' : 'bg-white text-slate-900 shadow-xs'
                : isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            User login
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setError(''); }}
            className={`py-1.5 rounded-lg transition ${
              tab === 'register'
                ? isDark ? 'bg-[#2A2A2A] text-white shadow-xs' : 'bg-white text-slate-900 shadow-xs'
                : isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setTab('admin'); setError(''); }}
            className={`py-1.5 rounded-lg transition ${
              tab === 'admin'
                ? isDark ? 'bg-[#2A2A2A] text-white shadow-xs' : 'bg-white text-slate-900 shadow-xs'
                : isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Admin
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-2.5 bg-rose-50 border border-rose-200 rounded-lg flex items-center space-x-2 text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className={`w-full border rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none ${
                    isDark
                      ? 'bg-[#141414] border-[#333333] text-white placeholder-neutral-500 focus:border-neutral-400'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:bg-white'
                  }`}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tab === 'admin' ? 'admin@chatbot.com' : 'user@example.com'}
                className={`w-full border rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none ${
                  isDark
                    ? 'bg-[#141414] border-[#333333] text-white placeholder-neutral-500 focus:border-neutral-400'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full border rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none ${
                  isDark
                    ? 'bg-[#141414] border-[#333333] text-white placeholder-neutral-500 focus:border-neutral-400'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-bold py-2.5 rounded-xl transition text-xs flex items-center justify-center space-x-1.5 shadow-sm mt-2 ${
              isDark
                ? 'bg-white hover:bg-neutral-200 text-black'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <span>{tab === 'login' ? 'Continue' : tab === 'register' ? 'Sign up' : 'Access Admin'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}