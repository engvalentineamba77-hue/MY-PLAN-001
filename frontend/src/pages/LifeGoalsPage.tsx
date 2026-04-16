import React, { useState } from 'react';
import { Target, Plus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLifeGoals, clearCache } from '../hooks/useApi';
import { lifeGoalApi } from '../services/api';
import type { LifeGoal } from '../services/api';
import { cn } from '../utils/cn';

const CATEGORIES = ['financial', 'career', 'health', 'family', 'education', 'roar_arena', 'trading', 'personal', 'spiritual'] as const;
const TIMEFRAMES = ['1_month', '3_months', '6_months', '1_year', '3_years', '5_years', '10_years'] as const;

const TIMEFRAME_LABELS: Record<string, string> = {
  '1_month':   '1 Month',
  '3_months':  '3 Months',
  '6_months':  '6 Months',
  '1_year':    '1 Year',
  '3_years':   '3 Years',
  '5_years':   '5 Years',
  '10_years':  '10 Years',
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  not_started: { label: 'Not Started', color: 'text-gray-600',   bg: 'bg-gray-100'   },
  in_progress: { label: 'In Progress', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  completed:   { label: 'Completed',   color: 'text-green-700',  bg: 'bg-green-100'  },
  paused:      { label: 'Paused',      color: 'text-blue-700',   bg: 'bg-blue-100'   },
};

const CATEGORY_COLORS: Record<string, string> = {
  financial:  'bg-green-100 text-green-700',
  career:     'bg-blue-100 text-blue-700',
  health:     'bg-red-100 text-red-700',
  family:     'bg-pink-100 text-pink-700',
  education:  'bg-purple-100 text-purple-700',
  roar_arena: 'bg-orange-100 text-orange-700',
  trading:    'bg-yellow-100 text-yellow-700',
  personal:   'bg-gray-100 text-gray-700',
  spiritual:  'bg-indigo-100 text-indigo-700',
};

const FILTER_TABS = ['All', 'Financial', 'Career', 'Health', 'Family', 'Roar Arena', 'Trading'] as const;
const TAB_TO_CATEGORY: Record<string, string> = {
  'Financial':  'financial',
  'Career':     'career',
  'Health':     'health',
  'Family':     'family',
  'Roar Arena': 'roar_arena',
  'Trading':    'trading',
};

const emptyForm = {
  title: '',
  description: '',
  category: 'financial' as LifeGoal['category'],
  timeframe: '1_year' as LifeGoal['timeframe'],
  target_value: '',
  current_value: '',
  unit: '',
  target_date: '',
  notes: '',
};

const LifeGoalsPage: React.FC = () => {
  const { data, loading, refetch } = useLifeGoals();
  const goals: LifeGoal[] = data?.data || [];

  const [activeTab, setActiveTab]   = useState<string>('All');
  const [showForm, setShowForm]     = useState(false);
  const [editingId, setEditingId]   = useState<number | null>(null);
  const [form, setForm]             = useState(emptyForm);
  const [saving, setSaving]         = useState(false);
  const [updatingProgress, setUpdatingProgress] = useState<number | null>(null);
  const [progressInputs, setProgressInputs]     = useState<Record<number, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (g: LifeGoal) => {
    setForm({
      title:         g.title,
      description:   g.description || '',
      category:      g.category,
      timeframe:     g.timeframe,
      target_value:  g.target_value != null ? String(g.target_value) : '',
      current_value: g.current_value != null ? String(g.current_value) : '',
      unit:          g.unit || '',
      target_date:   g.target_date ? g.target_date.slice(0, 10) : '',
      notes:         g.notes || '',
    });
    setEditingId(g.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tv = form.target_value  ? Number(form.target_value)  : undefined;
      const cv = form.current_value ? Number(form.current_value) : undefined;
      const progressPct = tv && cv != null ? Math.min(100, Math.round((cv / tv) * 100)) : 0;
      const payload: Partial<LifeGoal> = {
        ...form,
        target_value:  tv,
        current_value: cv,
        progress_pct:  progressPct,
        target_date:   form.target_date || undefined,
        description:   form.description || undefined,
        unit:          form.unit || undefined,
        notes:         form.notes || undefined,
      };
      if (editingId) {
        await lifeGoalApi.update(editingId, payload);
        toast.success('Goal updated');
      } else {
        await lifeGoalApi.create({ ...payload, status: 'not_started' });
        toast.success('Goal added');
      }
      clearCache('life_goals_');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save goal');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete goal "${title}"?`)) return;
    try {
      await lifeGoalApi.remove(id);
      toast.success('Goal deleted');
      clearCache('life_goals_');
      refetch();
    } catch {
      toast.error('Failed to delete goal');
    }
  };

  const handleProgressUpdate = async (goal: LifeGoal) => {
    const raw = progressInputs[goal.id];
    if (!raw) return;
    const cv = Number(raw);
    if (isNaN(cv)) { toast.error('Invalid value'); return; }
    setUpdatingProgress(goal.id);
    try {
      const tv = goal.target_value || 0;
      const pct = tv > 0 ? Math.min(100, Math.round((cv / tv) * 100)) : 0;
      await lifeGoalApi.update(goal.id, {
        current_value: cv,
        progress_pct: pct,
        status: pct >= 100 ? 'completed' : 'in_progress',
      });
      toast.success('Progress updated');
      clearCache('life_goals_');
      refetch();
      setProgressInputs(prev => { const n = { ...prev }; delete n[goal.id]; return n; });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update progress');
    } finally {
      setUpdatingProgress(null);
    }
  };

  const filteredGoals = activeTab === 'All'
    ? goals
    : goals.filter(g => g.category === TAB_TO_CATEGORY[activeTab]);

  const completed   = goals.filter(g => g.status === 'completed').length;
  const inProgress  = goals.filter(g => g.status === 'in_progress').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Target className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Life Goals
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Track your long-term vision and milestones</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{goals.length}</span></span>
              <span className="text-gray-400">In Progress: <span className="text-yellow-400 font-bold">{inProgress}</span></span>
              <span className="text-gray-400">Completed: <span className="text-green-400 font-bold">{completed}</span></span>
            </div>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors"
          >
            <Plus size={18} /> Add Goal
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-bold transition-colors',
              activeTab === tab
                ? 'bg-yellow-500 text-black'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Target size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No goals yet. Define your vision.</p>
          <button
            onClick={openAdd}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors"
          >
            Add First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGoals.map(goal => {
            const sCfg = STATUS_CONFIG[goal.status] || STATUS_CONFIG.not_started;
            const catColor = CATEGORY_COLORS[goal.category] || 'bg-gray-100 text-gray-700';
            const pct = goal.progress_pct || 0;
            return (
              <div key={goal.id} className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0 pr-3">
                    <h3 className="font-black text-black text-lg leading-tight">{goal.title}</h3>
                    {goal.description && (
                      <p className="text-gray-500 text-sm mt-1 line-clamp-2">{goal.description}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 items-end flex-shrink-0">
                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-bold', sCfg.bg, sCfg.color)}>
                      {sCfg.label}
                    </span>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-bold capitalize', catColor)}>
                      {goal.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span className="font-bold text-yellow-600">{pct}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className={cn('h-2.5 rounded-full transition-all', pct >= 100 ? 'bg-green-500' : 'bg-yellow-500')}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                {/* Values */}
                {(goal.target_value != null || goal.current_value != null) && (
                  <div className="flex gap-4 text-sm mb-3">
                    {goal.current_value != null && (
                      <span className="text-gray-600">
                        Current: <span className="font-bold text-black">{Number(goal.current_value).toLocaleString()} {goal.unit}</span>
                      </span>
                    )}
                    {goal.target_value != null && (
                      <span className="text-gray-600">
                        Target: <span className="font-bold text-black">{Number(goal.target_value).toLocaleString()} {goal.unit}</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="flex gap-3 text-xs text-gray-400 mb-4">
                  <span className="bg-gray-100 px-2 py-1 rounded-lg font-semibold">
                    {TIMEFRAME_LABELS[goal.timeframe] || goal.timeframe}
                  </span>
                  {goal.target_date && (
                    <span>Due: {new Date(goal.target_date).toLocaleDateString()}</span>
                  )}
                </div>

                {/* Inline Progress Update */}
                {goal.target_value != null && (
                  <div className="flex gap-2 mb-3">
                    <input
                      type="number"
                      placeholder={`Update ${goal.unit || 'value'}...`}
                      value={progressInputs[goal.id] || ''}
                      onChange={e => setProgressInputs(prev => ({ ...prev, [goal.id]: e.target.value }))}
                      className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-yellow-500"
                    />
                    <button
                      onClick={() => handleProgressUpdate(goal)}
                      disabled={updatingProgress === goal.id || !progressInputs[goal.id]}
                      className="px-3 py-2 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold rounded-xl text-sm transition-colors"
                    >
                      {updatingProgress === goal.id ? '...' : 'Update'}
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(goal)}
                    className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2 text-xs font-bold hover:border-yellow-400 transition-colors"
                  >
                    <Edit2 size={12} className="inline mr-1" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(goal.id, goal.title)}
                    className="px-4 bg-red-50 text-red-500 border border-red-100 rounded-xl py-2 text-xs font-bold hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={12} className="inline mr-1" /> Delete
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Goal' : 'Add Life Goal'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title *</label>
                  <input
                    name="title"
                    required
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Save ₦10M emergency fund"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Timeframe</label>
                  <select
                    name="timeframe"
                    value={form.timeframe}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white"
                  >
                    {TIMEFRAMES.map(t => (
                      <option key={t} value={t}>{TIMEFRAME_LABELS[t]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Value</label>
                  <input
                    name="target_value"
                    type="number"
                    min="0"
                    value={form.target_value}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Current Value</label>
                  <input
                    name="current_value"
                    type="number"
                    min="0"
                    value={form.current_value}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Unit</label>
                  <input
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    placeholder="e.g. ₦, kg, %"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Date</label>
                  <input
                    name="target_date"
                    type="date"
                    value={form.target_date}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                  <textarea
                    name="description"
                    rows={2}
                    value={form.description}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes</label>
                  <textarea
                    name="notes"
                    rows={2}
                    value={form.notes}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LifeGoalsPage;
