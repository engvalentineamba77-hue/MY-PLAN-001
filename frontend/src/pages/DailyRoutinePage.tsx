import React, { useState, useEffect } from 'react';
import { Sun, Moon, Coffee, CheckCircle, Circle, Flame, Target, RefreshCw } from 'lucide-react';
import { cn } from '../utils/cn';

interface RoutineItem {
  id: string;
  time: string;
  task: string;
  category: 'morning' | 'midday' | 'evening';
  priority: 'critical' | 'high' | 'medium';
  streak?: number;
}

interface HabitEntry {
  habitId: string;
  date: string;
  done: boolean;
}

const ROUTINE: RoutineItem[] = [
  // Morning Block
  { id: 'm1', time: '05:30', task: 'Wake up — no snooze', category: 'morning', priority: 'critical' },
  { id: 'm2', time: '05:35', task: '30 min exercise (push-ups, run, or gym)', category: 'morning', priority: 'critical' },
  { id: 'm3', time: '06:10', task: 'Cold shower + grooming', category: 'morning', priority: 'high' },
  { id: 'm4', time: '06:30', task: 'Review daily goals + VALION dashboard', category: 'morning', priority: 'critical' },
  { id: 'm5', time: '06:45', task: 'Check trading charts (pre-market analysis)', category: 'morning', priority: 'critical' },
  { id: 'm6', time: '07:00', task: 'Breakfast + review news (10 min max)', category: 'morning', priority: 'medium' },
  { id: 'm7', time: '07:15', task: '1 job application (marine engineering)', category: 'morning', priority: 'critical' },
  { id: 'm8', time: '08:00', task: 'Deep work block 1 (Roar Arena / coding)', category: 'morning', priority: 'high' },
  // Midday Block
  { id: 'd1', time: '12:00', task: 'Lunch break (30 min)', category: 'midday', priority: 'medium' },
  { id: 'd2', time: '12:30', task: 'London session trading (9am–12pm WAT)', category: 'midday', priority: 'critical' },
  { id: 'd3', time: '13:00', task: 'Deep work block 2 (development / networking)', category: 'midday', priority: 'high' },
  { id: 'd4', time: '14:00', task: 'NY session trading (2pm–5pm WAT)', category: 'midday', priority: 'critical' },
  { id: 'd5', time: '15:00', task: 'Partner / sponsor outreach (1 contact)', category: 'midday', priority: 'high' },
  { id: 'd6', time: '16:00', task: 'Deep work block 3 (Roar Arena features)', category: 'midday', priority: 'high' },
  // Evening Block
  { id: 'e1', time: '18:00', task: 'Exercise or walk (30 min)', category: 'evening', priority: 'high' },
  { id: 'e2', time: '18:30', task: 'Dinner + family time', category: 'evening', priority: 'critical' },
  { id: 'e3', time: '19:30', task: 'Trading journal — log all trades', category: 'evening', priority: 'critical' },
  { id: 'e4', time: '20:00', task: 'Coding / Roar Arena development', category: 'evening', priority: 'high' },
  { id: 'e5', time: '21:30', task: 'Daily review — what went well, what to improve', category: 'evening', priority: 'high' },
  { id: 'e6', time: '22:00', task: 'Read (30 min — business, trading, or biography)', category: 'evening', priority: 'medium' },
  { id: 'e7', time: '22:30', task: 'Prepare tomorrow\'s plan', category: 'evening', priority: 'high' },
  { id: 'e8', time: '23:00', task: 'Sleep — no screens after 22:45', category: 'evening', priority: 'critical' },
];

const HABITS = [
  { id: 'h1', name: 'Exercise 30+ min', icon: '💪', target: 7 },
  { id: 'h2', name: 'Job application sent', icon: '📋', target: 5 },
  { id: 'h3', name: 'Trade journaled', icon: '📈', target: 5 },
  { id: 'h4', name: 'Roar Arena work (1hr+)', icon: '🦁', target: 7 },
  { id: 'h5', name: 'Read 30 min', icon: '📚', target: 7 },
  { id: 'h6', name: 'No social media before 8am', icon: '📵', target: 7 },
  { id: 'h7', name: 'Daughter support tracked', icon: '👨‍👧', target: 1 },
  { id: 'h8', name: 'Savings transferred', icon: '💰', target: 1 },
];

const today = new Date().toISOString().slice(0, 10);

const getLast7Days = () => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
};

const DailyRoutinePage: React.FC = () => {
  const [checked, setChecked] = useState<Set<string>>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(`valion_routine_${today}`) || '[]');
      return new Set(stored);
    } catch { return new Set(); }
  });

  const [habitEntries, setHabitEntries] = useState<HabitEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem('valion_habits') || '[]'); } catch { return []; }
  });

  const [activeSection, setActiveSection] = useState<'routine' | 'habits' | 'weekly'>('routine');

  useEffect(() => {
    localStorage.setItem(`valion_routine_${today}`, JSON.stringify([...checked]));
  }, [checked]);

  const toggleItem = (id: string) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleHabit = (habitId: string, date: string) => {
    const exists = habitEntries.find(e => e.habitId === habitId && e.date === date);
    let updated: HabitEntry[];
    if (exists) {
      updated = habitEntries.map(e =>
        e.habitId === habitId && e.date === date ? { ...e, done: !e.done } : e
      );
    } else {
      updated = [...habitEntries, { habitId, date, done: true }];
    }
    setHabitEntries(updated);
    localStorage.setItem('valion_habits', JSON.stringify(updated));
  };

  const isHabitDone = (habitId: string, date: string) =>
    habitEntries.find(e => e.habitId === habitId && e.date === date)?.done ?? false;

  const getStreak = (habitId: string) => {
    let streak = 0;
    const days = getLast7Days().reverse();
    for (const day of days) {
      if (isHabitDone(habitId, day)) streak++;
      else break;
    }
    return streak;
  };

  const criticalItems = ROUTINE.filter(r => r.priority === 'critical');
  const criticalDone = criticalItems.filter(r => checked.has(r.id)).length;
  const totalDone = checked.size;
  const completionPct = Math.round((totalDone / ROUTINE.length) * 100);

  const resetDay = () => {
    if (!confirm('Reset today\'s checklist?')) return;
    setChecked(new Set());
  };

  const sections = [
    { id: 'morning', label: '🌅 Morning', icon: Sun, items: ROUTINE.filter(r => r.category === 'morning') },
    { id: 'midday',  label: '☀️ Midday',  icon: Coffee, items: ROUTINE.filter(r => r.category === 'midday') },
    { id: 'evening', label: '🌙 Evening', icon: Moon, items: ROUTINE.filter(r => r.category === 'evening') },
  ];

  const last7 = getLast7Days();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Target className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Daily Execution Engine
              </h1>
            </div>
            <button onClick={resetDay} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
              <RefreshCw size={14} /> Reset
            </button>
          </div>
          <p className="text-gray-300 text-lg">
            {new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex-1 bg-gray-700 rounded-full h-3">
              <div className="bg-yellow-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }} />
            </div>
            <span className="text-yellow-400 font-black text-lg">{completionPct}%</span>
          </div>
          <div className="flex gap-6 mt-2 text-sm">
            <span className="text-gray-400">Done: <span className="text-yellow-400 font-bold">{totalDone}/{ROUTINE.length}</span></span>
            <span className="text-gray-400">Critical: <span className={cn('font-bold', criticalDone === criticalItems.length ? 'text-green-400' : 'text-red-400')}>{criticalDone}/{criticalItems.length}</span></span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {[
          { id: 'routine', label: '📋 Daily Routine' },
          { id: 'habits',  label: '🔥 Habit Tracker' },
          { id: 'weekly',  label: '📅 Weekly View' },
        ].map(({ id, label }) => (
          <button key={id} onClick={() => setActiveSection(id as any)}
            className={cn('px-4 py-3 text-sm font-semibold border-b-2 transition-colors',
              activeSection === id ? 'border-yellow-500 text-black' : 'border-transparent text-gray-500 hover:text-black'
            )}>
            {label}
          </button>
        ))}
      </div>

      {/* Daily Routine Tab */}
      {activeSection === 'routine' && (
        <div className="space-y-6">
          {sections.map(({ id, label, items }) => {
            const sectionDone = items.filter(i => checked.has(i.id)).length;
            return (
              <div key={id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-100">
                  <h3 className="font-black text-black text-lg">{label}</h3>
                  <span className="text-sm text-gray-500">{sectionDone}/{items.length} done</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {items.map(item => {
                    const done = checked.has(item.id);
                    return (
                      <div key={item.id} onClick={() => toggleItem(item.id)}
                        className={cn('flex items-center gap-4 px-6 py-3 cursor-pointer transition-colors',
                          done ? 'bg-green-50' : 'hover:bg-gray-50'
                        )}>
                        <div className="flex-shrink-0 w-14 text-xs text-gray-400 font-mono">{item.time}</div>
                        {done
                          ? <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                          : <Circle size={20} className="text-gray-300 flex-shrink-0" />
                        }
                        <span className={cn('flex-1 text-sm', done ? 'text-green-700 line-through' : 'text-gray-800')}>
                          {item.task}
                        </span>
                        {item.priority === 'critical' && !done && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded font-bold flex-shrink-0">CRITICAL</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Habit Tracker Tab */}
      {activeSection === 'habits' && (
        <div className="space-y-4">
          <p className="text-gray-500 text-sm">Click to mark today's habits. Track your streaks.</p>
          {HABITS.map(habit => {
            const streak = getStreak(habit.id);
            const todayDone = isHabitDone(habit.id, today);
            return (
              <div key={habit.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{habit.icon}</span>
                    <div>
                      <h4 className="font-bold text-black">{habit.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Flame size={14} className={streak > 0 ? 'text-orange-500' : 'text-gray-300'} />
                        <span className="text-xs text-gray-500">{streak} day streak</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => toggleHabit(habit.id, today)}
                    className={cn('px-4 py-2 rounded-xl text-sm font-bold transition-all',
                      todayDone ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-yellow-100 hover:text-yellow-700'
                    )}>
                    {todayDone ? '✓ Done' : 'Mark Done'}
                  </button>
                </div>
                {/* Last 7 days */}
                <div className="flex gap-1.5">
                  {last7.map(day => {
                    const done = isHabitDone(habit.id, day);
                    const isToday = day === today;
                    return (
                      <div key={day} title={day}
                        className={cn('flex-1 h-6 rounded-md transition-colors',
                          done ? 'bg-green-500' : isToday ? 'bg-yellow-200' : 'bg-gray-100'
                        )} />
                    );
                  })}
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>7 days ago</span>
                  <span>Today</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Weekly View Tab */}
      {activeSection === 'weekly' && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-black text-black">Weekly Habit Overview</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Habit</th>
                  {last7.map(day => (
                    <th key={day} className="px-3 py-3 text-center text-xs font-bold text-gray-500">
                      {new Date(day).toLocaleDateString('en', { weekday: 'short' })}
                      <div className="text-gray-400 font-normal">{day.slice(8)}</div>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {HABITS.map(habit => {
                  const weekScore = last7.filter(d => isHabitDone(habit.id, d)).length;
                  return (
                    <tr key={habit.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span>{habit.icon}</span>
                          <span className="font-medium text-black text-xs">{habit.name}</span>
                        </div>
                      </td>
                      {last7.map(day => {
                        const done = isHabitDone(habit.id, day);
                        return (
                          <td key={day} className="px-3 py-3 text-center">
                            <button onClick={() => toggleHabit(habit.id, day)}
                              className={cn('w-7 h-7 rounded-full mx-auto flex items-center justify-center transition-colors',
                                done ? 'bg-green-500 text-white' : 'bg-gray-100 hover:bg-yellow-100'
                              )}>
                              {done ? '✓' : ''}
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-center">
                        <span className={cn('font-black text-sm', weekScore >= 5 ? 'text-green-600' : weekScore >= 3 ? 'text-yellow-600' : 'text-red-600')}>
                          {weekScore}/7
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyRoutinePage;
