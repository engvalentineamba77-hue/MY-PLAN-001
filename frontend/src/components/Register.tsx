import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Lock, ShieldCheck } from 'lucide-react';

const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }
    
    setLoading(true);
    setError('');
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : err?.response?.data?.message || 'Registration failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 font-sans">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-yellow-500 tracking-widest uppercase italic">VALION</h1>
          <p className="text-gray-500 mt-2 text-xs font-mono uppercase tracking-widest">Personnel Recruitment // Section VII</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck size={80} className="text-yellow-500" />
          </div>
          
          <h2 className="text-2xl font-black text-white mb-6 uppercase tracking-tighter">Initialize Account</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 rounded-xl text-red-400 text-xs font-bold flex items-center gap-3">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                <input
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                  placeholder="IDENTIFY YOURSELF"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                  placeholder="COMMUNICATION CHANNEL"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Access Key</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                <input
                  name="password"
                  type="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                  placeholder="SECURE PHRASE"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Confirm Key</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm focus:outline-none focus:border-yellow-500 transition-all placeholder-gray-700"
                  placeholder="REPEAT PHRASE"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-black py-4 rounded-xl transition-all mt-4 uppercase text-xs tracking-widest shadow-lg shadow-yellow-500/10 active:scale-95"
            >
              {loading ? 'Processing...' : 'Authorize Registration'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-800 text-center">
            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">
              Existing Asset?{' '}
              <Link to="/login" className="text-yellow-500 hover:text-white transition-colors ml-1">
                Return to Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;