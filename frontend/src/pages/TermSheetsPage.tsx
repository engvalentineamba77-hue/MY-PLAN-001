import React, { useState } from 'react';
import { FileText, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTermSheets, useVenueSites } from '../hooks/useApi';
import { termSheetApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { TermSheet } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  draft:        { label: 'Draft',        color: 'text-gray-600',   bg: 'bg-gray-100'   },
  sent:         { label: 'Sent',         color: 'text-blue-600',   bg: 'bg-blue-100'   },
  under_review: { label: 'Under Review', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  negotiating:  { label: 'Negotiating',  color: 'text-orange-700', bg: 'bg-orange-100' },
  signed:       { label: 'Signed ✓',    color: 'text-green-700',  bg: 'bg-green-100'  },
  rejected:     { label: 'Rejected',     color: 'text-red-600',    bg: 'bg-red-100'    },
  expired:      { label: 'Expired',      color: 'text-gray-500',   bg: 'bg-gray-100'   },
};

const TYPE_LABELS: Record<string, string> = {
  purchase: 'Purchase', lease: 'Lease', lease_to_own: 'Lease to Own', joint_venture: 'Joint Venture',
};

const emptyForm = {
  title: '', venue_site_id: '', type: 'purchase' as TermSheet['type'],
  status: 'draft' as TermSheet['status'],
  deal_value: '', deposit_amount: '', counterparty_name: '',
  counterparty_email: '', counterparty_phone: '',
  sent_date: '', signed_date: '', expiry_date: '',
  key_terms: '', notes: '',
};

const TermSheetsPage: React.FC = () => {
  const { data, loading, refetch } = useTermSheets();
  const { data: sitesData } = useVenueSites();
  const sheets: TermSheet[] = data?.data || [];
  const sites = sitesData?.data || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (s: TermSheet) => {
    setForm({
      title: s.title, venue_site_id: s.venue_site_id ? String(s.venue_site_id) : '',
      type: s.type, status: s.status,
      deal_value: s.deal_value ? String(s.deal_value) : '',
      deposit_amount: s.deposit_amount ? String(s.deposit_amount) : '',
      counterparty_name: s.counterparty_name || '', counterparty_email: s.counterparty_email || '',
      counterparty_phone: s.counterparty_phone || '',
      sent_date: s.sent_date ? s.sent_date.slice(0,10) : '',
      signed_date: s.signed_date ? s.signed_date.slice(0,10) : '',
      expiry_date: s.expiry_date ? s.expiry_date.slice(0,10) : '',
      key_terms: s.key_terms || '', notes: s.notes || '',
    });
    setEditingId(s.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        venue_site_id: form.venue_site_id ? Number(form.venue_site_id) : undefined,
        deal_value:    form.deal_value    ? Number(form.deal_value)    : undefined,
        deposit_amount:form.deposit_amount? Number(form.deposit_amount): undefined,
      };
      if (editingId) { await termSheetApi.update(editingId, payload); toast.success('Term sheet updated'); }
      else           { await termSheetApi.create(payload);            toast.success('Term sheet added'); }
      clearCache('term_sheets'); clearCache('phase4_summary');
      refetch(); setShowForm(false);
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Remove "${title}"?`)) return;
    try {
      await termSheetApi.remove(id);
      toast.success('Removed'); clearCache('term_sheets'); clearCache('phase4_summary'); refetch();
    } catch { toast.error('Failed to remove'); }
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <FileText className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Term Sheets & LOIs
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Venue acquisition agreements and legal documents</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{sheets.length}</span></span>
              <span className="text-gray-400">Signed: <span className="text-green-400 font-bold">{sheets.filter(s => s.status === 'signed').length}</span></span>
              <span className="text-gray-400">Total Value: <span className="text-yellow-400 font-bold">₦{sheets.reduce((s, t) => s + Number(t.deal_value || 0), 0).toLocaleString()}</span></span>
            </div>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Term Sheet
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" /></div>
      ) : sheets.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <FileText size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No term sheets yet. Start tracking acquisition agreements.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">Add First Term Sheet</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sheets.map(sheet => {
            const cfg = STATUS_CONFIG[sheet.status];
            return (
              <div key={sheet.id} className={cn('bg-white rounded-2xl shadow-lg overflow-hidden border-2 hover:shadow-xl transition-shadow',
                sheet.status === 'signed' ? 'border-green-200' : 'border-gray-100')}>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-black text-black text-lg leading-tight">{sheet.title}</h3>
                      {sheet.site_name && <p className="text-gray-500 text-sm mt-0.5">📍 {sheet.site_name}</p>}
                      <p className="text-gray-400 text-xs mt-0.5 capitalize">{TYPE_LABELS[sheet.type]}</p>
                    </div>
                    <span className={cn('px-2 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>{cfg.label}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                    {sheet.deal_value && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Deal Value</div>
                        <div className="font-black text-black">₦{Number(sheet.deal_value).toLocaleString()}</div>
                      </div>
                    )}
                    {sheet.deposit_amount && (
                      <div className="bg-yellow-50 rounded-xl p-3">
                        <div className="text-xs text-yellow-600 uppercase font-semibold mb-1">Deposit</div>
                        <div className="font-black text-yellow-700">₦{Number(sheet.deposit_amount).toLocaleString()}</div>
                      </div>
                    )}
                  </div>

                  {sheet.counterparty_name && <p className="text-gray-600 text-sm mb-2">👤 {sheet.counterparty_name}</p>}
                  {sheet.key_terms && <p className="text-gray-500 text-xs mb-3 line-clamp-2">{sheet.key_terms}</p>}

                  {sheet.signed_date && (
                    <p className="text-xs text-green-600 font-semibold mb-3">✓ Signed: {new Date(sheet.signed_date).toLocaleDateString()}</p>
                  )}

                  <div className="flex gap-2">
                    <button onClick={() => openEdit(sheet)} className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2 text-xs font-bold hover:border-yellow-400 transition-colors">Edit</button>
                    <button onClick={() => handleDelete(sheet.id, sheet.title)} className="px-4 bg-red-50 text-red-500 border border-red-100 rounded-xl py-2 text-xs font-bold hover:bg-red-100 transition-colors">Remove</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Term Sheet' : 'Add Term Sheet'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title *</label>
                  <input name="title" required value={form.title} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Venue Site</label>
                  <select name="venue_site_id" value={form.venue_site_id} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    <option value="">None</option>
                    {sites.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type *</label>
                  <select name="type" value={form.type} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Deal Value (₦)</label>
                  <input name="deal_value" type="number" min="0" value={form.deal_value} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Deposit (₦)</label>
                  <input name="deposit_amount" type="number" min="0" value={form.deposit_amount} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Counterparty Name</label>
                  <input name="counterparty_name" value={form.counterparty_name} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Sent Date</label>
                  <input name="sent_date" type="date" value={form.sent_date} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Signed Date</label>
                  <input name="signed_date" type="date" value={form.signed_date} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Key Terms</label>
                  <textarea name="key_terms" rows={3} value={form.key_terms} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Term Sheet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TermSheetsPage;
