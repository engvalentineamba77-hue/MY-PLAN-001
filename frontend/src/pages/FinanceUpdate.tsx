import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { financeApi } from '../services/api';
import { useFinance, clearCache } from '../hooks/useApi';

const FinanceUpdate: React.FC = () => {
  const { data: current, loading } = useFinance();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    monthly_income:         '',
    monthly_expenses:       '',
    emergency_fund_current: '',
    emergency_fund_target:  '',
    venue_fund_current:     '',
    venue_fund_target:      '',
  });

  useEffect(() => {
    if (current) {
      setForm({
        monthly_income:         String(current.monthly_income || ''),
        monthly_expenses:       String(current.monthly_expenses || ''),
        emergency_fund_current: String(current.emergency_fund?.current || ''),
        emergency_fund_target:  String(current.emergency_fund?.target || '1380000'),
        venue_fund_current:     String(current.venue_fund?.current || ''),
        venue_fund_target:      String(current.venue_fund?.target || '15000000'),
      });
    }
  }, [current]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await financeApi.update({
        monthly_income:         Number(form.monthly_income),
        monthly_expenses:       Number(form.monthly_expenses),
        emergency_fund_current: Number(form.emergency_fund_current),
        emergency_fund_target:  Number(form.emergency_fund_target),
        venue_fund_current:     Number(form.venue_fund_current),
        venue_fund_target:      Number(form.venue_fund_target),
      });
      clearCache('finance_summary');
      clearCache('phase3_summary');
      toast.success('Finance data updated!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update finance data');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  const monthlySavings = Math.max(0, Number(form.monthly_income) - Number(form.monthly_expenses));
  const savingsRate = Number(form.monthly_income) > 0
    ? Math.round((monthlySavings / Number(form.monthly_income)) * 100)
    : 0;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/finance" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Update Finance</h2>
          <p className="text-gray-600 mt-1">Update your financial figures</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">

        {/* Income & Expenses */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Monthly Cash Flow</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Monthly Income (₦)</label>
              <input name="monthly_income" type="number" min="0" value={form.monthly_income} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="450000" />
              <p className="text-xs text-gray-400 mt-1">Total income this month (salary + side income)</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Monthly Expenses (₦)</label>
              <input name="monthly_expenses" type="number" min="0" value={form.monthly_expenses} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="230000" />
              <p className="text-xs text-gray-400 mt-1">Total expenses this month (rent, food, transport, etc.)</p>
            </div>
          </div>
        </div>

        {/* Emergency Fund */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Emergency Fund</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Current Balance (₦)</label>
              <input name="emergency_fund_current" type="number" min="0" value={form.emergency_fund_current} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="1380000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Target (₦)</label>
              <input name="emergency_fund_target" type="number" min="0" value={form.emergency_fund_target} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="1380000" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1">Target = 6 months of expenses (₦{(Number(form.monthly_expenses || 230000) * 6).toLocaleString()})</p>
        </div>

        {/* Venue Fund */}
        <div>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Venue Fund</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Current Balance (₦)</label>
              <input name="venue_fund_current" type="number" min="0" value={form.venue_fund_current} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="300000" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Target (₦)</label>
              <input name="venue_fund_target" type="number" min="0" value={form.venue_fund_target} onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="15000000" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1">Roar Arena acquisition fund target: ₦15,000,000</p>
        </div>

        {/* Live preview */}
        {form.monthly_income && form.monthly_expenses && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="text-sm font-bold text-yellow-800 mb-3">Live Preview</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white rounded-lg p-3">
                <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Monthly Savings</div>
                <div className="font-black text-green-700 text-lg">₦{monthlySavings.toLocaleString()}</div>
              </div>
              <div className="bg-white rounded-lg p-3">
                <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Savings Rate</div>
                <div className="font-black text-yellow-700 text-lg">{savingsRate}%</div>
              </div>
              {form.venue_fund_current && form.venue_fund_target && monthlySavings > 0 && (
                <div className="bg-white rounded-lg p-3 col-span-2">
                  <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Months to Venue Fund Target</div>
                  <div className="font-black text-blue-700 text-lg">
                    {Math.ceil((Number(form.venue_fund_target) - Number(form.venue_fund_current)) / monthlySavings)} months
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Link to="/finance"
            className="flex-1 text-center border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:border-gray-300 transition-all">
            Cancel
          </Link>
          <button type="submit" disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-3 rounded-xl transition-all">
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FinanceUpdate;
