import React, { useState } from 'react';
import { Flame, Plus, Edit2, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useHabits, clearCache } from '../hooks/useApi';
import { habitApi } from '../services/api';
import type { Habit } from '../services/api';
import { cn } from '../utils/cn';

const CATEGORIES = ['health', 'discipline', 'learning', 'finance', 'career', 'family', 'spiritual'] as const;
const FREQUENCIES = ['daily', 'weekly'] as const;

const CATEGORY_ICONS: Record<string, string> = {
  health:     '💪',
  discipline: '🎯',
  learning:   '📚',
  finance:    '💰',
  career:     '🚀',
  family:     '👨‍👩‍👧',
  spiritual:  '🙏',
};

const emptyForm = {
  title: '',
  category: 'health' as Habit['category'],
  frequency: 'daily' as Habit['frequency'],
  icon: '',
  color: '#EAB308',
  target_streak: '30',
  reminder_time: '',
};

const HabitsPage: React.FC = () => {
  const { data, loading, refetch } = useHabits();
  const habits: Habit[]          = data?.data || [];
  const completedToday: number[] = data?.completed_today || [];

  const [showForm, setShowForm]     = useState(false);
  const [editingId, setEditingId]   = useState<number | null>(null);
  const [form, setForm]             = useState(emptyForm);
  const [saving, setSaving]         = useState(false);
  const [toggling, setToggling]     = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (h: Habit) => {
    setForm({
      title:         h.title,
      category:      h.category,
      frequency:     h.frequency,
      icon:          h.icon || '',
      color:         h.color || '#EAB308',
      target_streak: String(h.target_streak || 30),
      reminder_time: h.reminder_time || '',
    });
    setEditingId(h.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<Habit> = {
        ...form,
        target_streak: Number(form.target_streak),
        reminder_time: form.reminder_time || undefined,
        icon: form.icon || undefined,
      };
      if (editingId) {
        await habitApi.update(editingId, payload);
        toast.success('Habit updated');
      } else {
        await habitApi.create(payload);
        toast.success('Habit added');
      }
      clearCache('habits_all');
      clearCache('today_summary');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save habit');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete habit "${title}"?`)) return;
    try {
      await habitApi.remove(id);
      toast.success('Habit deleted');
      clearCache('habits_all');
      clearCache('today_summary');
      refetch();
    } catch {
      toast.error('Failed to delete habit');
    }
  };

  const handleToggle = async (habit: Habit) => {
    setToggling(habit.id);
    try {
      const result = await habitApi.toggle(habit.id);
      toast.success(result.completed ? `${habit.title} done! 🔥` : 'Habit unmarked');
      clearCache('habits_all');
      clearCache('today_summary');
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to toggle habit');
    } finally {
      setToggling(null);
    }
  };

  const totalStreak = habits.reduce((s, h) => s + (h.current_streak || 0), 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Flame className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Habits
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Build discipline through daily consistency</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{habits.length}</span></span>
              <span className="text-gray-400">Done Today: <span className="text-green-400 font-bold">{completedToday.length}</span></span>
              <span className="text-gray-400">Total Streak Days: <span className="text-orange-400 font-bold">{totalStreak}</span></span>
            </div>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors"
          >
            <Plus size={18} /> Add Habit
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : habits.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Flame size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No habits tracked yet. Start building your discipline.</p>
          <button
            onClick={openAdd}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors"
          >
            Add First Habit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {habits.map(habit => {
            const done = completedToday.includes(habit.id);
            const catIcon = CATEGORY_ICONS[habit.category] || '⭐';
            return (
              <div
                key={habit.id}
                className={cn(
                  'bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-shadow hover:shadow-xl',
                  done ? 'border-green-300' : 'border-gray-100'
                )}
              >
                <div
                  className="h-2"
                  style={{ backgroundColor: habit.color || '#EAB308' }}
                />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{habit.icon || catIcon}</span>
                      <div>
                        <h3 className="font-black text-black leading-tight">{habit.title}</h3>
                        <p className="text-gray-500 text-xs capitalize">{habit.category} · {habit.frequency}</p>
                      </div>
                    </div>
                    {habit.current_streak > 0 && (
                      <span className="text-sm font-bold text-orange-500">🔥 {habit.current_streak}</span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div className="bg-orange-50 rounded-xl p-2">
                      <div className="text-lg font-black text-orange-600">{habit.current_streak}</div>
                      <div className="text-xs text-gray-500">Current</div>
                    </div>
                    <div className="bg-yellow-50 rounded-xl p-2">
                      <div className="text-lg font-black text-yellow-600">{habit.longest_streak}</div>
                      <div className="text-xs text-gray-500">Best</div>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-2">
                      <div className="text-lg font-black text-blue-600">{habit.total_completions}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                  </div>

                  {habit.last_completed && (
                    <p className="text-xs text-gray-400 mb-3">
                      Last: {new Date(habit.last_completed).toLocaleDateString()}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggle(habit)}
                      disabled={toggling === habit.id}
                      className={cn(
                        'flex-1 py-2 rounded-xl text-sm font-bold transition-colors',
                        done
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-yellow-500 hover:bg-yellow-400 text-black'
                      )}
                    >
                      {toggling === habit.id ? '...' : done ? 'Done Today ✓' : 'Mark Done'}
                    </button>
                    <button
                      onClick={() => openEdit(habit)}
                      className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      <Edit2 size={15} className="text-gray-500" />
                    </button>
                    <button
                      onClick={() => handleDelete(habit.id, habit.title)}
                      className="p-2 hover:bg-red-100 rounded-xl transition-colors"
                    >
                      <Trash2 size={15} className="text-red-500" />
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
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Habit' : 'Add Habit'}</h3>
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
                    placeholder="e.g. Morning workout"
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
                      <option key={c} value={c}>{CATEGORY_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Frequency</label>
                  <select
                    name="frequency"
                    value={form.frequency}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white"
                  >
                    {FREQUENCIES.map(f => (
                      <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Icon (emoji)</label>
                  <input
                    name="icon"
                    value={form.icon}
                    onChange={handleChange}
                    placeholder="e.g. 💪"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Color</label>
                  <input
                    name="color"
                    type="color"
                    value={form.color}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 h-10 focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Streak (days)</label>
                  <input
                    name="target_streak"
                    type="number"
                    min="1"
                    value={form.target_streak}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reminder Time</label>
                  <input
                    name="reminder_time"
                    type="time"
                    value={form.reminder_time}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HabitsPage;
