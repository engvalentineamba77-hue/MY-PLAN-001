import React, { useState } from 'react';
import { Handshake, Plus, Send, CheckCircle, Globe, Mail, Phone, DollarSign, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { usePartners } from '../hooks/useApi';
import { partnerApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { Partner } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  prospect:    { label: 'Prospect',     color: 'text-gray-600',   bg: 'bg-gray-100'   },
  contacted:   { label: 'Contacted',    color: 'text-blue-600',   bg: 'bg-blue-100'   },
  negotiating: { label: 'Negotiating',  color: 'text-yellow-700', bg: 'bg-yellow-100' },
  loi_sent:    { label: 'LOI Sent',     color: 'text-orange-600', bg: 'bg-orange-100' },
  loi_signed:  { label: 'LOI Signed',   color: 'text-green-700',  bg: 'bg-green-100'  },
  active:      { label: 'Active',       color: 'text-emerald-700',bg: 'bg-emerald-100'},
  inactive:    { label: 'Inactive',     color: 'text-red-600',    bg: 'bg-red-100'    },
};

const TYPE_ICONS: Record<string, string> = {
  anchor: '⚓', strategic: '🎯', media: '📺', technology: '💻', financial: '🏦', community: '🤝',
};

const PIPELINE_STEPS = ['prospect', 'contacted', 'negotiating', 'loi_sent', 'loi_signed', 'active'];

const emptyForm = {
  company_name: '', contact_name: '', contact_email: '', contact_phone: '',
  type: 'anchor' as Partner['type'], status: 'prospect' as Partner['status'],
  description: '', deal_value: '', website: '', notes: '',
};

const PartnerPage: React.FC = () => {
  const { data, loading, refetch } = usePartners();
  const partners: Partner[] = data?.data || [];
  const meta = data?.meta || {};

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (p: Partner) => {
    setForm({
      company_name: p.company_name, contact_name: p.contact_name,
      contact_email: p.contact_email, contact_phone: p.contact_phone || '',
      type: p.type, status: p.status, description: p.description || '',
      deal_value: p.deal_value ? String(p.deal_value) : '', website: p.website || '', notes: p.notes || '',
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, deal_value: form.deal_value ? Number(form.deal_value) : undefined };
      if (editingId) {
        await partnerApi.update(editingId, payload);
        toast.success('Partner updated');
      } else {
        await partnerApi.create(payload);
        toast.success('Partner added');
      }
      clearCache('partners_');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save partner');
    } finally { setSaving(false); }
  };

  const handleSendLOI = async (id: number, name: string) => {
    setActionLoading(id);
    try {
      await partnerApi.sendLOI(id);
      toast.success(`LOI sent to ${name}`);
      clearCache('partners_');
      refetch();
    } catch { toast.error('Failed to send LOI'); }
    finally { setActionLoading(null); }
  };

  const handleSignLOI = async (id: number, name: string) => {
    setActionLoading(id);
    try {
      await partnerApi.signLOI(id);
      toast.success(`LOI signed with ${name}!`);
      clearCache('partners_');
      refetch();
    } catch { toast.error('Failed to sign LOI'); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name}?`)) return;
    try {
      await partnerApi.remove(id);
      toast.success('Partner removed');
      clearCache('partners_');
      refetch();
    } catch { toast.error('Failed to remove partner'); }
  };

  const stepIndex = (status: string) => PIPELINE_STEPS.indexOf(status);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Handshake className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Partner LOI Tracker
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Track anchor partners and Letter of Intent pipeline</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{partners.length}</span></span>
              <span className="text-gray-400">LOI Signed: <span className="text-green-400 font-bold">{meta.loi_sent || 0}</span></span>
              <span className="text-gray-400">Active: <span className="text-emerald-400 font-bold">{meta.active || 0}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Partner
          </button>
        </div>
      </div>

      {/* Pipeline Overview */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="font-bold text-black mb-4">Pipeline Overview</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {PIPELINE_STEPS.map((step, i) => {
            const count = partners.filter(p => p.status === step).length;
            const cfg = STATUS_CONFIG[step];
            return (
              <React.Fragment key={step}>
                <div className={cn('flex-shrink-0 rounded-xl px-4 py-3 text-center min-w-[100px]', cfg.bg)}>
                  <div className={cn('text-2xl font-black', cfg.color)}>{count}</div>
                  <div className={cn('text-xs font-semibold uppercase mt-1', cfg.color)}>{cfg.label}</div>
                </div>
                {i < PIPELINE_STEPS.length - 1 && (
                  <div className="text-gray-300 text-xl flex-shrink-0">→</div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Partner Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : partners.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Handshake size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No partners yet. Add your first anchor partner.</p>
          <button onClick={openAdd} className="mt-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Add Partner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {partners.map(partner => {
            const cfg = STATUS_CONFIG[partner.status];
            const sIdx = stepIndex(partner.status);
            return (
              <div key={partner.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow">
                {/* Progress bar */}
                <div className="h-1.5 bg-gray-100">
                  <div className="h-1.5 bg-yellow-500 transition-all duration-500"
                    style={{ width: `${((sIdx + 1) / PIPELINE_STEPS.length) * 100}%` }} />
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{TYPE_ICONS[partner.type] || '🤝'}</span>
                      <div>
                        <h3 className="font-black text-black text-lg leading-tight">{partner.company_name}</h3>
                        <p className="text-gray-500 text-sm capitalize">{partner.type} partner</p>
                      </div>
                    </div>
                    <span className={cn('px-2 py-1 rounded-full text-xs font-bold', cfg.bg, cfg.color)}>
                      {cfg.label}
                    </span>
                  </div>

                  {partner.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{partner.description}</p>
                  )}

                  <div className="space-y-1.5 text-sm mb-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail size={14} className="text-gray-400 flex-shrink-0" />
                      <span className="truncate">{partner.contact_email}</span>
                    </div>
                    {partner.contact_phone && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone size={14} className="text-gray-400 flex-shrink-0" />
                        <span>{partner.contact_phone}</span>
                      </div>
                    )}
                    {partner.website && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Globe size={14} className="text-gray-400 flex-shrink-0" />
                        <a href={partner.website} target="_blank" rel="noopener noreferrer"
                          className="text-yellow-600 hover:underline truncate">{partner.website}</a>
                      </div>
                    )}
                    {partner.deal_value && Number(partner.deal_value) > 0 && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <DollarSign size={14} className="text-gray-400 flex-shrink-0" />
                        <span className="font-semibold text-black">₦{Number(partner.deal_value).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {/* LOI dates */}
                  {(partner.loi_sent_date || partner.loi_signed_date) && (
                    <div className="flex gap-4 text-xs text-gray-400 mb-4">
                      {partner.loi_sent_date && <span>LOI Sent: {new Date(partner.loi_sent_date).toLocaleDateString()}</span>}
                      {partner.loi_signed_date && <span className="text-green-600 font-semibold">✓ Signed: {new Date(partner.loi_signed_date).toLocaleDateString()}</span>}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    {partner.status === 'negotiating' && (
                      <button onClick={() => handleSendLOI(partner.id, partner.company_name)}
                        disabled={actionLoading === partner.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-lg text-xs font-bold hover:bg-orange-100 transition-colors disabled:opacity-50">
                        <Send size={12} /> {actionLoading === partner.id ? '...' : 'Send LOI'}
                      </button>
                    )}
                    {partner.status === 'loi_sent' && (
                      <button onClick={() => handleSignLOI(partner.id, partner.company_name)}
                        disabled={actionLoading === partner.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 border border-green-200 rounded-lg text-xs font-bold hover:bg-green-100 transition-colors disabled:opacity-50">
                        <CheckCircle size={12} /> {actionLoading === partner.id ? '...' : 'Sign LOI'}
                      </button>
                    )}
                    <button onClick={() => openEdit(partner)}
                      className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:border-yellow-400 transition-colors">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(partner.id, partner.company_name)}
                      className="px-3 py-1.5 bg-red-50 text-red-500 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">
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
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Partner' : 'Add Partner'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Company Name *</label>
                  <input name="company_name" required value={form.company_name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Name *</label>
                  <input name="contact_name" required value={form.contact_name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Email *</label>
                  <input name="contact_email" type="email" required value={form.contact_email} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type *</label>
                  <select name="type" value={form.type} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {['anchor','strategic','media','technology','financial','community'].map(t => (
                      <option key={t} value={t} className="capitalize">{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => (
                      <option key={v} value={v}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Deal Value (₦)</label>
                  <input name="deal_value" type="number" min="0" value={form.deal_value} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Website</label>
                  <input name="website" type="url" value={form.website} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                  <textarea name="description" rows={2} value={form.description} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes</label>
                  <textarea name="notes" rows={2} value={form.notes} onChange={handleChange}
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerPage;
