import React, { useState } from 'react';
import { Landmark, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFinancingLOIs } from '../hooks/useApi';
import { financingApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { FinancingLOI } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  prospect:               { label: 'Prospect',     color: 'text-gray-600',   bg: 'bg-gray-100'   },
  contacted:              { label: 'Contacted',    color: 'text-blue-600',   bg: 'bg-blue-100'   },
  application_submitted:  { label: 'Applied',      color: 'text-yellow-700', bg: 'bg-yellow-100' },
  pre_approved:           { label: 'Pre-Approved', color: 'text-orange-700', bg: 'bg-orange-100' },
  approved:               { label: 'Approved ✓',   color: 'text-green-700',  bg: 'bg-green-100'  },
  rejected:               { label: 'Rejected',     color: 'text-red-600',    bg: 'bg-red-100'    },
  withdrawn:              { label: 'Withdrawn',    color: 'text-gray-500',   bg: 'bg-gray-100'   },
};

const TYPE_ICONS: Record<string, string> = {
  bank_loan: '🏦', investor: '💼', grant: '🎁', crowdfunding: '👥', personal: '👤', other: '📋',
};

const emptyForm = {
  institution_name: '', contact_name: '', contact_email: '', contact_phone: '',
  type: 'bank_loan' as FinancingLOI['type'],
  status: 'prospect' as FinancingLOI['status'],
  amount_requested: '', amount_approved: '', interest_rate: '', term_months: '',
  application_date: '', decision_date: '', notes: '',
};

const FinancingPage: React.FC = () => {
  const { data, loading, refetch } = useFinancingLOIs();
  const lois: FinancingLOI[] = data?.data || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (l: FinancingLOI) => {
    setForm({
      institution_name: l.institution_name, contact_name: l.contact_name || '',
      contact_email: l.contact_email || '', contact_phone: l.contact_phone || '',
      type: l.type, status: l.status,
      amount_requested: l.amount_requested ? String(l.amount_requested) : '',
      amount_approved:  l.amount_approved  ? String(l.amount_approved)  : '',
      interest_rate:    l.interest_rate    ? String(l.interest_rate)    : '',
      term_months:      l.term_months      ? String(l.term_months)      : '',
      application_date: l.application_date ? l.application_date.slice(0, 10) : '',
      decision_date:    l.decision_date    ? l.decision_date.slice(0, 10)    : '',
      notes: l.notes || '',
    });
    setEditingId(l.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        amount_requested: form.amount_requested ? Number(form.amount_requested) : undefined,
        amount_approved:  form.amount_approved  ? Number(form.amount_approved)  : undefined,
        interest_rate:    form.interest_rate    ? Number(form.interest_rate)    : undefined,
        term_months:      form.term_months      ? Number(form.term_months)      : undefined,
      };
      if (editingId) {
        await financingApi.update(editingId, payload);
        toast.success('LOI updated');
      } else {
        await financingApi.create(payload);
        toast.success('LOI added');
      }
      clearCache('financing_lois');
      clearCache('phase3_summary');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save LOI');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove "${name}"?`)) return;
    try {
      await financingApi.remove(id);
      toast.success('LOI removed');
      clearCache('financing_lois');
      clearCache('phase3_summary');
      refetch();
    } catch { toast.error('Failed to remove LOI'); }
  };

  const totalRequested = lois.reduce((s, l) => s + Number(l.amount_requested || 0), 0);
  const totalApproved  = lois.filter(l => l.status === 'approved').reduce((s, l) => s + Number(l.amount_approved || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Landmark className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Financing Tracker
              </h1>
            </div>
            <p className="text-gray-300 text-lg">LOIs, pre-approvals and financing pipeline</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{lois.length}</span></span>
              <span className="text-gray-400">Requested: <span className="text-yellow-400 font-bold">₦{totalRequested.toLocaleString()}</span></span>
              <span className="text-gray-400">Approved: <span className="text-green-400 font-bold">₦{totalApproved.toLocaleString()}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add LOI
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total LOIs',    value: lois.length,                                                    color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'Applied',       value: lois.filter(l => l.status === 'application_submitted').length,  color: 'text-yellow-700', bg: 'bg-yellow-50' },
          { label: 'Pre-Approved',  value: lois.filter(l => l.status === 'pre_approved').length,           color: 'text-orange-700', bg: 'bg-orange-50' },
          { label: 'Approved',      value: lois.filter(l => l.status === 'approved').length,               color: 'text-green-700',  bg: 'bg-green-50'  },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={cn('rounded-2xl p-5 text-center', bg)}>
            <div className={cn('text-3xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* LOI Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : lois.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Landmark size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No financing LOIs yet. Start tracking your funding sources.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Add First LOI
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {lois.map(loi => {
            const cfg = STATUS_CONFIG[loi.status];
            const isPositive = ['pre_approved', 'approved'].includes(loi.status);
            return (
              <div key={loi.id} className={cn(
                'bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-shadow hover:shadow-xl',
                isPositive ? 'border-green-200' : 'border-gray-100'
              )}>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{TYPE_ICONS[loi.type] || '📋'}</span>
                      <div>
                        <h3 className="font-black text-black text-lg leading-tight">{loi.institution_name}</h3>
                        <p className="text-gray-500 text-sm capitalize">{loi.type.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <span className={cn('px-2 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>
                      {cfg.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                    {loi.amount_requested && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Requested</div>
                        <div className="font-black text-black">₦{Number(loi.amount_requested).toLocaleString()}</div>
                      </div>
                    )}
                    {loi.amount_approved && (
                      <div className="bg-green-50 rounded-xl p-3">
                        <div className="text-xs text-green-600 uppercase font-semibold mb-1">Approved</div>
                        <div className="font-black text-green-700">₦{Number(loi.amount_approved).toLocaleString()}</div>
                      </div>
                    )}
                    {loi.interest_rate && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Interest Rate</div>
                        <div className="font-black text-black">{loi.interest_rate}%</div>
                      </div>
                    )}
                    {loi.term_months && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Term</div>
                        <div className="font-black text-black">{loi.term_months} months</div>
                      </div>
                    )}
                  </div>

                  {loi.notes && <p className="text-gray-600 text-sm mb-4 line-clamp-2">{loi.notes}</p>}

                  {loi.application_date && (
                    <p className="text-xs text-gray-400 mb-3">
                      Applied: {new Date(loi.application_date).toLocaleDateString()}
                      {loi.decision_date && ` · Decision: ${new Date(loi.decision_date).toLocaleDateString()}`}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button onClick={() => openEdit(loi)}
                      className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2 text-xs font-bold hover:border-yellow-400 transition-colors">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(loi.id, loi.institution_name)}
                      className="px-4 bg-red-50 text-red-500 border border-red-100 rounded-xl py-2 text-xs font-bold hover:bg-red-100 transition-colors">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit LOI' : 'Add Financing LOI'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Institution Name *</label>
                  <input name="institution_name" required value={form.institution_name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type *</label>
                  <select name="type" value={form.type} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(TYPE_ICONS).map(([v, icon]) => (
                      <option key={v} value={v}>{icon} {v.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Amount Requested (₦)</label>
                  <input name="amount_requested" type="number" min="0" value={form.amount_requested} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Amount Approved (₦)</label>
                  <input name="amount_approved" type="number" min="0" value={form.amount_approved} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Interest Rate (%)</label>
                  <input name="interest_rate" type="number" min="0" max="100" step="0.1" value={form.interest_rate} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Term (months)</label>
                  <input name="term_months" type="number" min="1" value={form.term_months} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Application Date</label>
                  <input name="application_date" type="date" value={form.application_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Decision Date</label>
                  <input name="decision_date" type="date" value={form.decision_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes</label>
                  <textarea name="notes" rows={3} value={form.notes} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add LOI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancingPage;
