import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Key, ArrowLeft } from 'lucide-react';
import api from '../services/api';

const ForgotPassword: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
    } catch {
      // Always show success to prevent email enumeration
    } finally {
      setSent(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 font-sans">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-yellow-500 tracking-widest uppercase italic">VALION</h1>
          <p className="text-gray-500 mt-2 text-xs font-mono uppercase tracking-widest">Access Recovery Portal</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl relative">
          {!sent ? (
            <>
              <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Lost Access?</h2>
              <p className="text-gray-500 text-xs mb-8 leading-relaxed">Enter your registered email to receive a password reset link.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                      placeholder="YOU@STRATEGY.COM"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-black py-4 rounded-xl transition-all uppercase text-xs tracking-widest active:scale-95 flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending...' : <><Key size={16} />Send Recovery Link</>}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="text-yellow-500" size={32} />
              </div>
              <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Check Your Email</h2>
              <p className="text-gray-500 text-xs mb-8 leading-relaxed">
                If that email exists in our system, a reset link has been sent.
              </p>
            </div>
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

export default ForgotPassword;
