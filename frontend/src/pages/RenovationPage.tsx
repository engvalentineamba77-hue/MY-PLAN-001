import React, { useState } from 'react';
import { Hammer, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRenovationMilestones, useVenueSites } from '../hooks/useApi';
import { renovationApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { RenovationMilestone } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending:     { label: 'Pending',     color: 'text-gray-600',   bg: 'bg-gray-100'   },
  in_progress: { label: 'In Progress', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  completed:   { label: 'Completed',   color: 'text-green-700',  bg: 'bg-green-100'  },
  blocked:     { label: 'Blocked',     color: 'text-red-600',    bg: 'bg-red-100'    },
};

const CATEGORY_ICONS: Record<string, string> = {
  planning: '📋', permits: '📜', demolition: '🔨', construction: '🏗️',
  fit_out: '🎨', equipment: '🔊', testing: '🧪', launch: '🚀',
};

const emptyForm = {
  title: '', description: '', venue_site_id: '',
  category: 'planning' as RenovationMilestone['category'],
  status: 'pending' as RenovationMilestone['status'],
  estimated_cost: '', planned_start: '', planned_end: '', order: '', notes: '',
};

const RenovationPage: React.FC = () => {
  const { data, loading, refetch } = useRenovationMilestones();
  const { data: sitesData } = useVenueSites();
  const milestones: RenovationMilestone[] = data?.data || [];
  const meta = data?.meta || {};
  const sites = sitesData?.data || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (m: RenovationMilestone) => {
    setForm({
      title: m.title, description: m.description || '',
      venue_site_id: m.venue_site_id ? String(m.venue_site_id) : '',
      category: m.category, status: m.status,
      estimated_cost: m.estimated_cost ? String(m.estimated_cost) : '',
      planned_start: m.planned_start ? m.planned_start.slice(0,10) : '',
      planned_end: m.planned_end ? m.planned_end.slice(0,10) : '',
      order: String(m.order), notes: m.notes || '',
    });
    setEditingId(m.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        venue_site_id:  form.venue_site_id  ? Number(form.venue_site_id)  : undefined,
        estimated_cost: form.estimated_cost ? Number(form.estimated_cost) : undefined,
        order:          form.order          ? Number(form.order)          : 0,
      };
      if (editingId) { await renovationApi.update(editingId, payload); toast.success('Milestone updated'); }
      else           { await renovationApi.create(payload);            toast.success('Milestone added'); }
      clearCache('renovation'); clearCache('phase4_summary');
      refetch(); setShowForm(false);
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleStatusToggle = async (m: RenovationMilestone) => {
    const next = m.status === 'pending' ? 'in_progress' : m.status === 'in_progress' ? 'completed' : 'pending';
    try {
      await renovationApi.update(m.id, { status: next });
      clearCache('renovation'); clearCache('phase4_summary'); refetch();
      toast.success(`Marked as ${next.replace('_', ' ')}`);
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Remove "${title}"?`)) return;
    try {
      await renovationApi.remove(id);
      toast.success('Removed'); clearCache('renovation'); clearCache('phase4_summary'); refetch();
    } catch { toast.error('Failed to remove'); }
  };

  const totalCost = milestones.reduce((s, m) => s + Number(m.estimated_cost || 0), 0);

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Hammer className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Renovation Plan
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Build-out milestones for Roar Arena venues</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{milestones.length}</span></span>
              <span className="text-gray-400">Complete: <span className="text-green-400 font-bold">{meta.completed || 0}</span></span>
              <span className="text-gray-400">Est. Cost: <span className="text-yellow-400 font-bold">₦{totalCost.toLocaleString()}</span></span>
            </div>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Milestone
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {milestones.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-black">Overall Progress</span>
            <span className="font-bold text-black">{meta.progress_pct || 0}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
            <div className="h-4 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-full transition-all duration-700"
              style={{ width: `${meta.progress_pct || 0}%` }} />
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" /></div>
      ) : milestones.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Hammer size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No milestones yet. Start planning your build-out.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">Add First Milestone</button>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((m, idx) => {
            const cfg = STATUS_CONFIG[m.status];
            return (
              <div key={m.id} className={cn('bg-white rounded-2xl shadow-sm border-2 p-5 transition-all hover:shadow-md',
                m.status === 'completed' ? 'border-green-200 bg-green-50/30' :
                m.status === 'blocked'   ? 'border-red-200' : 'border-gray-100')}>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl">
                    {CATEGORY_ICONS[m.category]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 font-bold">#{idx + 1}</span>
                          <h3 className={cn('font-black text-lg', m.status === 'completed' ? 'text-green-700 line-through' : 'text-black')}>
                            {m.title}
                          </h3>
                        </div>
                        {m.site_name && <p className="text-gray-500 text-xs mt-0.5">📍 {m.site_name}</p>}
                        {m.description && <p className="text-gray-600 text-sm mt-1">{m.description}</p>}
                      </div>
                      <span className={cn('px-2 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>{cfg.label}</span>
                    </div>

                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                      {m.estimated_cost && <span>💰 ₦{Number(m.estimated_cost).toLocaleString()}</span>}
                      {m.planned_start  && <span>📅 {new Date(m.planned_start).toLocaleDateString()} → {m.planned_end ? new Date(m.planned_end).toLocaleDateString() : '?'}</span>}
                    </div>

                    <div className="flex gap-2 mt-3">
                      <button onClick={() => handleStatusToggle(m)}
                        className={cn('px-3 py-1.5 rounded-lg text-xs font-bold transition-colors',
                          m.status === 'completed' ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' :
                          m.status === 'in_progress' ? 'bg-green-50 text-green-600 hover:bg-green-100' :
                          'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                        )}>
                        {m.status === 'pending' ? '▶ Start' : m.status === 'in_progress' ? '✓ Complete' : '↩ Reset'}
                      </button>
                      <button onClick={() => openEdit(m)} className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:border-yellow-400 transition-colors">Edit</button>
                      <button onClick={() => handleDelete(m.id, m.title)} className="px-3 py-1.5 bg-red-50 text-red-500 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">Remove</button>
                    </div>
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
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Milestone' : 'Add Milestone'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title *</label>
                  <input name="title" required value={form.title} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(CATEGORY_ICONS).map(([v, icon]) => <option key={v} value={v}>{icon} {v.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Venue Site</label>
                  <select name="venue_site_id" value={form.venue_site_id} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    <option value="">None</option>
                    {sites.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Est. Cost (₦)</label>
                  <input name="estimated_cost" type="number" min="0" value={form.estimated_cost} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Planned Start</label>
                  <input name="planned_start" type="date" value={form.planned_start} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Planned End</label>
                  <input name="planned_end" type="date" value={form.planned_end} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                  <textarea name="description" rows={2} value={form.description} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RenovationPage;
