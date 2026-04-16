import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, ShieldCheck, AlertTriangle, ArrowLeft } from 'lucide-react';
import api from '../services/api';

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ password: '', confirmPassword: '' });

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !email) return setError('Invalid reset link. Please request a new one.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');

    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', {
        token,
        email,
        password: form.password,
        password_confirmation: form.confirmPassword,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Reset failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 font-sans">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-yellow-500 tracking-widest uppercase italic">VALION</h1>
          <p className="text-gray-500 mt-2 text-xs font-mono uppercase tracking-widest">Credential Re-Authorization</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <h2 className="text-2xl font-black text-white mb-6 uppercase tracking-tighter border-l-4 border-yellow-500 pl-4">
            Reset Password
          </h2>

          {success ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-900/20 border border-green-500/50 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="text-green-500" size={32} />
              </div>
              <p className="text-white font-bold text-sm uppercase mb-2">Password Updated</p>
              <p className="text-gray-500 text-[10px] uppercase">Redirecting to login...</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 rounded-xl text-red-400 text-xs font-bold flex items-center gap-3">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                    <input
                      type="password"
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                      placeholder="NEW PASSWORD"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                    <input
                      type="password"
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                      placeholder="CONFIRM PASSWORD"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !token || !email}
                  className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-black py-4 rounded-xl transition-all mt-4 uppercase text-xs tracking-widest active:scale-95"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </>
          )}

          <div className="mt-8 pt-6 border-t border-gray-800 text-center">
            <Link to="/login" className="inline-flex items-center gap-2 text-gray-500 hover:text-yellow-500 transition-colors text-[10px] font-black uppercase tracking-widest">
              <ArrowLeft size={14} />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
