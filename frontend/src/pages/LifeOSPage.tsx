import React, { useState } from 'react';
import { Sun, CheckSquare, Flame, Plus, X, Check, Square } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTodaySummary, useHabits, clearCache } from '../hooks/useApi';
import { taskApi, habitApi } from '../services/api';
import type { Task, Habit } from '../services/api';
import { cn } from '../utils/cn';

const TASK_CATEGORIES = ['daily', 'weekly', 'project', 'career', 'trading', 'roar_arena', 'personal', 'family'] as const;
const PRIORITIES = ['high', 'medium', 'low'] as const;

const PRIORITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: 'text-red-700',    bg: 'bg-red-100'    },
  medium: { label: 'Medium', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  low:    { label: 'Low',    color: 'text-gray-600',   bg: 'bg-gray-100'   },
};

const emptyTaskForm = {
  title: '',
  category: 'daily' as Task['category'],
  priority: 'medium' as Task['priority'],
  due_date: '',
  notes: '',
};

const LifeOSPage: React.FC = () => {
  const { data: summary, loading: summaryLoading, refetch: refetchSummary } = useTodaySummary();
  const { data: habitsData, loading: habitsLoading, refetch: refetchHabits } = useHabits();

  const tasks: Task[]   = summary?.tasks || [];
  const habits: Habit[] = habitsData?.data || [];
  const completedToday: number[] = habitsData?.completed_today || [];

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [saving, setSaving] = useState(false);
  const [togglingTask, setTogglingTask] = useState<number | null>(null);
  const [togglingHabit, setTogglingHabit] = useState<number | null>(null);

  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const handleTaskChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTaskForm({ ...taskForm, [e.target.name]: e.target.value });
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await taskApi.create({
        ...taskForm,
        status: 'pending',
        due_date: taskForm.due_date || undefined,
        notes: taskForm.notes || undefined,
      });
      toast.success('Task added');
      clearCache('today_summary');
      clearCache('tasks_');
      refetchSummary();
      setShowTaskModal(false);
      setTaskForm(emptyTaskForm);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to add task');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTask = async (task: Task) => {
    setTogglingTask(task.id);
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      await taskApi.update(task.id, { status: newStatus });
      toast.success(newStatus === 'completed' ? 'Task completed! ✓' : 'Task reopened');
      clearCache('today_summary');
      clearCache('tasks_');
      refetchSummary();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update task');
    } finally {
      setTogglingTask(null);
    }
  };

  const handleToggleHabit = async (habit: Habit) => {
    setTogglingHabit(habit.id);
    try {
      const result = await habitApi.toggle(habit.id);
      toast.success(result.completed ? `${habit.title} done! 🔥` : 'Habit unmarked');
      clearCache('habits_all');
      clearCache('today_summary');
      refetchHabits();
      refetchSummary();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to toggle habit');
    } finally {
      setTogglingHabit(null);
    }
  };

  const tasksDone  = tasks.filter(t => t.status === 'completed').length;
  const tasksTotal = tasks.length;
  const habitsDone  = completedToday.length;
  const habitsTotal = habits.length;
  const completionPct = tasksTotal + habitsTotal > 0
    ? Math.round(((tasksDone + habitsDone) / (tasksTotal + habitsTotal)) * 100)
    : 0;

  const loading = summaryLoading || habitsLoading;

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Sun className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Life OS
              </h1>
            </div>
            <p className="text-gray-300 text-lg">
              {greeting}, Valentine — {today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Tasks: <span className="text-yellow-400 font-bold">{tasksDone}/{tasksTotal}</span></span>
              <span className="text-gray-400">Habits: <span className="text-yellow-400 font-bold">{habitsDone}/{habitsTotal}</span></span>
              <span className="text-gray-400">Completion: <span className="text-green-400 font-bold">{completionPct}%</span></span>
            </div>
          </div>
          <button
            onClick={() => setShowTaskModal(true)}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors"
          >
            <Plus size={18} /> Add Task
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Tasks Done',    value: tasksDone,      color: 'text-green-700',  bg: 'bg-green-50'  },
          { label: 'Tasks Total',   value: tasksTotal,     color: 'text-blue-700',   bg: 'bg-blue-50'   },
          { label: 'Habits Done',   value: habitsDone,     color: 'text-yellow-700', bg: 'bg-yellow-50' },
          { label: 'Completion %',  value: `${completionPct}%`, color: 'text-purple-700', bg: 'bg-purple-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={cn('rounded-2xl p-5 text-center', bg)}>
            <div className={cn('text-3xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Tasks */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <CheckSquare size={20} className="text-yellow-500" />
                <h2 className="text-xl font-black text-black">Today's Tasks</h2>
              </div>
              <span className="text-sm text-gray-500">{tasksDone}/{tasksTotal} done</span>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-8">
                <CheckSquare size={40} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm mb-3">No tasks for today</p>
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-4 py-2 rounded-xl text-sm transition-colors"
                >
                  Add First Task
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.map(task => {
                  const done = task.status === 'completed';
                  const pCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
                  return (
                    <div
                      key={task.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border transition-all',
                        done ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-gray-200 hover:border-yellow-300'
                      )}
                    >
                      <button
                        onClick={() => handleToggleTask(task)}
                        disabled={togglingTask === task.id}
                        className="flex-shrink-0 text-gray-400 hover:text-yellow-500 transition-colors"
                      >
                        {done ? <Check size={20} className="text-green-500" /> : <Square size={20} />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-semibold truncate', done ? 'line-through text-gray-400' : 'text-black')}>
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-400 capitalize">{task.category.replace('_', ' ')}</span>
                          {task.due_date && (
                            <span className="text-xs text-gray-400">· Due {new Date(task.due_date).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                      <span className={cn('px-2 py-0.5 rounded-full text-xs font-bold flex-shrink-0', pCfg.bg, pCfg.color)}>
                        {pCfg.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Today's Habits */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Flame size={20} className="text-yellow-500" />
                <h2 className="text-xl font-black text-black">Habits</h2>
              </div>
              <span className="text-sm text-gray-500">{habitsDone}/{habitsTotal} done</span>
            </div>

            {habits.length === 0 ? (
              <div className="text-center py-8">
                <Flame size={40} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No habits tracked yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {habits.map(habit => {
                  const done = completedToday.includes(habit.id);
                  return (
                    <div
                      key={habit.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-xl border transition-all',
                        done ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:border-yellow-300'
                      )}
                    >
                      <span className="text-xl flex-shrink-0">{habit.icon || '⭐'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-black truncate">{habit.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-400 capitalize">{habit.category}</span>
                          {habit.current_streak > 0 && (
                            <span className="text-xs text-orange-500 font-bold">🔥 {habit.current_streak}</span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleHabit(habit)}
                        disabled={togglingHabit === habit.id}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex-shrink-0',
                          done
                            ? 'bg-green-500 text-white hover:bg-green-600'
                            : 'bg-gray-100 text-gray-600 hover:bg-yellow-100 hover:text-yellow-700'
                        )}
                      >
                        {togglingHabit === habit.id ? '...' : done ? 'Done ✓' : 'Mark Done'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">Add Task</h3>
              <button onClick={() => setShowTaskModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title *</label>
                  <input
                    name="title"
                    required
                    value={taskForm.title}
                    onChange={handleTaskChange}
                    placeholder="What needs to be done?"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label>
                  <select
                    name="category"
                    value={taskForm.category}
                    onChange={handleTaskChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white"
                  >
                    {TASK_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Priority</label>
                  <select
                    name="priority"
                    value={taskForm.priority}
                    onChange={handleTaskChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white"
                  >
                    {PRIORITIES.map(p => (
                      <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Due Date</label>
                  <input
                    name="due_date"
                    type="date"
                    value={taskForm.due_date}
                    onChange={handleTaskChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes</label>
                  <textarea
                    name="notes"
                    rows={3}
                    value={taskForm.notes}
                    onChange={handleTaskChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all"
                >
                  {saving ? 'Adding...' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LifeOSPage;
