import React, { useState } from 'react';
import { GraduationCap, Plus, Edit2, Trash2, X, Users, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApi } from '../hooks/useApi';
import { governanceApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { GovernanceItem } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  draft:       { label: 'Planned',     color: 'text-blue-700',   bg: 'bg-blue-100'   },
  approved:    { label: 'Active',      color: 'text-green-700',  bg: 'bg-green-100'  },
  implemented: { label: 'Running',     color: 'text-purple-700', bg: 'bg-purple-100' },
};

const IMPACT_TARGETS = [
  { label: 'Scholarships/year',  value: '10',    icon: GraduationCap, color: 'text-yellow-600' },
  { label: 'Community events',   value: '12/yr', icon: Users,         color: 'text-blue-600'   },
  { label: 'Students reached',   value: '500+',  icon: Target,        color: 'text-green-600'  },
];

const emptyForm = { title: '', description: '', status: 'draft', priority: '2', target_date: '' };

const EducationFundPage: React.FC = () => {
  const { data, loading, refetch } = useApi<{ data: GovernanceItem[]; meta: any }>(
    () => governanceApi.getAll().then(r => ({
      data: r.data.filter((i: GovernanceItem) => i.category === 'education' || i.category === 'community'),
      meta: r.meta,
    })),
    [], 'education_programs'
  );
  const programs: GovernanceItem[] = data?.data || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (p: GovernanceItem) => {
    setForm({ title: p.title, description: p.description || '', status: p.status, priority: String(p.priority || 2), target_date: p.target_date ? p.target_date.slice(0, 10) : '' });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, priority: Number(form.priority) } as Partial<GovernanceItem>;
      if (editingId) { await governanceApi.update(editingId, payload); toast.success('Program updated'); }
      else           { await governanceApi.create(payload);            toast.success('Program added'); }
      clearCache('education_programs'); clearCache('governance_all');
      refetch(); setShowForm(false);
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Remove "${title}"?`)) return;
    try {
      await governanceApi.remove(id);
      toast.success('Removed');
      clearCache('education_programs'); clearCache('governance_all');
      refetch();
    } catch { toast.error('Failed to remove'); }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <GraduationCap className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Education Fund
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Community education & professional development initiatives</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Programs: <span className="text-yellow-400 font-bold">{programs.length}</span></span>
              <span className="text-gray-400">Active: <span className="text-green-400 font-bold">{programs.filter(p => p.status === 'approved').length}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Program
          </button>
        </div>
      </div>

      {/* Impact Targets */}
      <div className="grid grid-cols-3 gap-4">
        {IMPACT_TARGETS.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl shadow-sm p-5 text-center border border-gray-100">
            <Icon size={24} className={cn('mx-auto mb-2', color)} />
            <div className={cn('text-2xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Programs */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : programs.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <GraduationCap size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No education programs yet.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Add First Program
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {programs.map(program => {
            const cfg = STATUS_CONFIG[program.status] || STATUS_CONFIG.draft;
            return (
              <div key={program.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-black text-black text-lg">{program.title}</h3>
                    {program.description && <p className="text-gray-600 text-sm mt-1">{program.description}</p>}
                  </div>
                  <span className={cn('px-2 py-1 rounded-full text-xs font-bold ml-3 flex-shrink-0', cfg.bg, cfg.color)}>
                    {cfg.label}
                  </span>
                </div>
                {program.target_date && (
                  <p className="text-xs text-gray-400 mb-3">Target: {new Date(program.target_date).toLocaleDateString()}</p>
                )}
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <button onClick={() => openEdit(program)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-gray-100 rounded-xl text-gray-700 font-semibold text-sm transition-colors">
                    <Edit2 size={14} /> Edit
                  </button>
                  <button onClick={() => handleDelete(program.id, program.title)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-red-100 rounded-xl text-red-600 font-semibold text-sm transition-colors">
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Program' : 'Add Program'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Program Name *</label>
                <input name="title" required value={form.title} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Date</label>
                  <input name="target_date" type="date" value={form.target_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                <textarea name="description" rows={3} value={form.description} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationFundPage;
