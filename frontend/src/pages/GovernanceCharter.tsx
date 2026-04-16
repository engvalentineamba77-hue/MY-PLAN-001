import React, { useState } from 'react';
import { Scale, Plus, Edit2, Trash2, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApi } from '../hooks/useApi';
import { governanceApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { GovernanceItem } from '../types';

const CATEGORY_LABELS: Record<string, string> = {
  charter:   'Governance Charter',
  board:     'Board Structure',
  roles:     'Leadership Roles',
  audit:     'Audit & Compliance',
  education: 'Education Programs',
  community: 'Community Initiatives',
  expansion: 'Expansion Policy',
  structure: 'Organizational Structure',
  policies:  'Policies & Procedures',
  compliance:'Compliance',
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  draft:       { label: 'Draft',       color: 'text-yellow-700', bg: 'bg-yellow-100' },
  approved:    { label: 'Approved',    color: 'text-green-700',  bg: 'bg-green-100'  },
  implemented: { label: 'Implemented', color: 'text-blue-700',   bg: 'bg-blue-100'   },
};

const emptyForm = {
  title: '', description: '', category: 'charter', status: 'draft', priority: '1', notes: '', target_date: '',
};

const GovernanceCharter: React.FC = () => {
  const { data, loading, refetch } = useApi<{ data: GovernanceItem[]; meta: any }>(
    () => governanceApi.getAll(), [], 'governance_all'
  );
  const items: GovernanceItem[] = data?.data || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (item: GovernanceItem) => {
    setForm({
      title: item.title, description: item.description || '',
      category: item.category || 'charter', status: item.status,
      priority: String(item.priority || 1), notes: item.notes || '',
      target_date: item.target_date ? item.target_date.slice(0, 10) : '',
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, priority: Number(form.priority) } as Partial<GovernanceItem>;
      if (editingId) {
        await governanceApi.update(editingId, payload);
        toast.success('Item updated');
      } else {
        await governanceApi.create(payload);
        toast.success('Item added');
      }
      clearCache('governance_all');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Remove "${title}"?`)) return;
    try {
      await governanceApi.remove(id);
      toast.success('Removed');
      clearCache('governance_all');
      refetch();
    } catch { toast.error('Failed to remove'); }
  };

  // Group by category
  const grouped = items.reduce((acc: Record<string, GovernanceItem[]>, item) => {
    const cat = item.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const approvedCount = items.filter(i => i.status === 'approved' || i.status === 'implemented').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Scale className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Governance Charter
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Corporate governance framework & leadership structure</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{items.length}</span></span>
              <span className="text-gray-400">Approved: <span className="text-green-400 font-bold">{approvedCount}</span></span>
              <span className="text-gray-400">Draft: <span className="text-yellow-400 font-bold">{items.filter(i => i.status === 'draft').length}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Item
          </button>
        </div>
      </div>

      {/* Phase 5 note */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-center gap-3">
        <CheckCircle size={20} className="text-yellow-600 flex-shrink-0" />
        <p className="text-yellow-800 text-sm">
          <strong>Phase 5 Deliverable:</strong> Governance charter must be approved before Gate 5.
          Target: all items approved by Year 6 (2031).
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Scale size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No governance items yet.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Add First Item
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, categoryItems]) => (
            <div key={category}>
              <h3 className="font-black text-black text-lg mb-3">
                {CATEGORY_LABELS[category] || category}
              </h3>
              <div className="space-y-3">
                {categoryItems.map(item => {
                  const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.draft;
                  return (
                    <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-black">{item.title}</h4>
                          {item.description && <p className="text-gray-600 text-sm mt-1">{item.description}</p>}
                        </div>
                        <span className={cn('px-2 py-1 rounded-full text-xs font-bold ml-3 flex-shrink-0', cfg.bg, cfg.color)}>
                          {cfg.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex gap-3 text-xs text-gray-400">
                          {item.target_date && <span>Target: {new Date(item.target_date).toLocaleDateString()}</span>}
                          <span>Priority: {item.priority === 1 ? 'High' : item.priority === 2 ? 'Medium' : 'Low'}</span>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(item)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                            <Edit2 size={14} className="text-gray-500" />
                          </button>
                          <button onClick={() => handleDelete(item.id, item.title)}
                            className="p-1.5 hover:bg-red-100 rounded-lg transition-colors">
                            <Trash2 size={14} className="text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Item' : 'Add Governance Item'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title *</label>
                  <input name="title" required value={form.title} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(CATEGORY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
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
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Priority</label>
                  <select name="priority" value={form.priority} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    <option value="1">High</option>
                    <option value="2">Medium</option>
                    <option value="3">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Date</label>
                  <input name="target_date" type="date" value={form.target_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                  <textarea name="description" rows={3} value={form.description} onChange={handleChange}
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GovernanceCharter;
