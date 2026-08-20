import React, { useState } from 'react';
import { Shield, Lock, Mail, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { authApi } from '../api';

export default function AdminLogin({ onAuthSuccess, onBackToChat, theme }) {
  const isDark = theme === 'dark';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authApi.adminLogin(email, password);
      const { access_token, role, user } = res.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('userData', JSON.stringify({ role, user }));

      onAuthSuccess({ role, user, token: access_token });
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid executive credentials. Access restricted to system administrators.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex-1 flex flex-col items-center justify-center p-6 select-none transition-colors ${
      isDark ? 'bg-[#18181B] text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Back button */}
      <button
        onClick={onBackToChat}
        className={`mb-8 flex items-center space-x-2 text-xs font-semibold px-3.5 py-2 rounded-xl border transition ${
          isDark
            ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
            : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs'
        }`}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Customer Chat</span>
      </button>

      {/* Admin Login Box */}
      <div className={`w-full max-w-sm rounded-2xl border p-8 shadow-xl transition-all ${
        isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
      }`}>
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-3 text-emerald-600">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold tracking-tight">Executive Admin Portal</h2>
          <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
            Authorized administrator access only. System telemetry and knowledge management.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-2.5 text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-slate-700'}`}>
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@chatbot.com"
                className={`w-full border rounded-xl pl-10 pr-3.5 py-2 text-xs focus:outline-none ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500 focus:border-zinc-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-1 ${isDark ? 'text-zinc-300' : 'text-slate-700'}`}>
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className={`w-full border rounded-xl pl-10 pr-3.5 py-2 text-xs focus:outline-none ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500 focus:border-zinc-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:bg-white'
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-bold py-2.5 rounded-xl transition text-xs flex items-center justify-center space-x-2 shadow-sm mt-2 ${
              isDark
                ? 'bg-white hover:bg-zinc-200 text-zinc-900'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating Admin...</span>
              </>
            ) : (
              <span>Access Admin Dashboard</span>
            )}
          </button>
        </form>
      </div>

      <p className={`text-[11px] mt-6 ${isDark ? 'text-zinc-600' : 'text-slate-400'}`}>
        Default Admin: <code className="font-mono">admin@chatbot.com</code> / <code className="font-mono">admin123</code>
      </p>
    </div>
  );
}
