import React, { useState } from 'react';
import { Calendar, Plus, X, CheckCircle, Star, TrendingUp, AlertTriangle } from 'lucide-react';
import { cn } from '../utils/cn';

interface WeeklyReview {
  id: string;
  weekStart: string;
  weekEnd: string;
  // Wins
  wins: string[];
  // Challenges
  challenges: string[];
  // Metrics
  jobApplications: number;
  tradesLogged: number;
  exerciseDays: number;
  roarArenaHours: number;
  savingsAmount: number;
  // Ratings
  disciplineRating: number;
  productivityRating: number;
  healthRating: number;
  // Next week
  topPriorities: string[];
  lessonsLearned: string;
  overallRating: number;
}

const getWeekBounds = (offset = 0) => {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + offset * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: monday.toISOString().slice(0, 10),
    end: sunday.toISOString().slice(0, 10),
  };
};

const emptyReview = (): Omit<WeeklyReview, 'id'> => {
  const { start, end } = getWeekBounds();
  return {
    weekStart: start, weekEnd: end,
    wins: ['', '', ''],
    challenges: ['', ''],
    jobApplications: 0, tradesLogged: 0, exerciseDays: 0,
    roarArenaHours: 0, savingsAmount: 0,
    disciplineRating: 3, productivityRating: 3, healthRating: 3,
    topPriorities: ['', '', ''],
    lessonsLearned: '',
    overallRating: 3,
  };
};

const WeeklyReviewPage: React.FC = () => {
  const [reviews, setReviews] = useState<WeeklyReview[]>(() => {
    try { return JSON.parse(localStorage.getItem('valion_weekly_reviews') || '[]'); } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyReview());

  const save = (updated: WeeklyReview[]) => {
    setReviews(updated);
    localStorage.setItem('valion_weekly_reviews', JSON.stringify(updated));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
  };

  const handleArrayChange = (field: 'wins' | 'challenges' | 'topPriorities', index: number, value: string) => {
    setForm(prev => {
      const arr = [...prev[field]];
      arr[index] = value;
      return { ...prev, [field]: arr };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      save(reviews.map(r => r.id === editingId ? { ...form, id: editingId } : r));
    } else {
      save([{ ...form, id: Date.now().toString() }, ...reviews]);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const openEdit = (r: WeeklyReview) => {
    setForm({ ...r });
    setEditingId(r.id);
    setShowForm(true);
  };

  const deleteReview = (id: string) => {
    if (!confirm('Delete this review?')) return;
    save(reviews.filter(r => r.id !== id));
  };

  const RatingStars = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} type="button" onClick={() => onChange(star)}>
          <Star size={20} className={cn('transition-colors', star <= value ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />
        </button>
      ))}
    </div>
  );

  // Aggregate stats
  const avgDiscipline = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.disciplineRating, 0) / reviews.length).toFixed(1)
    : '—';
  const totalSavings = reviews.reduce((s, r) => s + r.savingsAmount, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Weekly Review
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Every Sunday — reflect, measure, plan next week.</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Reviews: <span className="text-yellow-400 font-bold">{reviews.length}</span></span>
              <span className="text-gray-400">Avg Discipline: <span className="text-yellow-400 font-bold">{avgDiscipline}/5</span></span>
              <span className="text-gray-400">Total Savings: <span className="text-green-400 font-bold">₦{totalSavings.toLocaleString()}</span></span>
            </div>
          </div>
          <button onClick={() => { setForm(emptyReview()); setEditingId(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> New Review
          </button>
        </div>
      </div>

      {/* Sunday Reminder */}
      {new Date().getDay() === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 text-sm font-semibold">
            It's Sunday — time for your weekly review! Reflect on the past week and plan the next one.
          </p>
        </div>
      )}

      {/* Reviews */}
      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Calendar size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-2">No weekly reviews yet.</p>
          <p className="text-gray-400 text-sm mb-4">Do your first review every Sunday. Consistency compounds.</p>
          <button onClick={() => setShowForm(true)} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Start First Review
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-black text-black text-lg">
                    Week of {new Date(review.weekStart).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })} — {new Date(review.weekEnd).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </h3>
                  <div className="flex gap-1 mt-1">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={14} className={cn(s <= review.overallRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200')} />
                    ))}
                    <span className="text-xs text-gray-500 ml-1">Overall</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(review)} className="text-xs border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:border-yellow-400 transition-colors font-bold">Edit</button>
                  <button onClick={() => deleteReview(review.id)} className="text-xs bg-red-50 text-red-500 border border-red-100 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors font-bold">Delete</button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
                {[
                  { label: 'Job Apps', value: review.jobApplications, target: 5, color: 'text-blue-600' },
                  { label: 'Trades', value: review.tradesLogged, target: 5, color: 'text-yellow-600' },
                  { label: 'Exercise', value: `${review.exerciseDays}d`, target: 7, color: 'text-green-600' },
                  { label: 'Roar Arena', value: `${review.roarArenaHours}h`, target: 10, color: 'text-purple-600' },
                  { label: 'Savings', value: `₦${review.savingsAmount.toLocaleString()}`, target: null, color: 'text-emerald-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                    <div className={cn('text-xl font-black', color)}>{value}</div>
                    <div className="text-xs text-gray-500 uppercase font-semibold mt-0.5">{label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {review.wins.filter(Boolean).length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">🏆 Wins</h4>
                    <ul className="space-y-1">
                      {review.wins.filter(Boolean).map((w, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <CheckCircle size={14} className="text-green-500 flex-shrink-0 mt-0.5" /> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {review.topPriorities.filter(Boolean).length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">🎯 Next Week Priorities</h4>
                    <ul className="space-y-1">
                      {review.topPriorities.filter(Boolean).map((p, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <TrendingUp size={14} className="text-yellow-500 flex-shrink-0 mt-0.5" /> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {review.lessonsLearned && (
                <div className="mt-3 bg-yellow-50 rounded-xl p-3">
                  <p className="text-xs font-bold text-yellow-700 uppercase mb-1">Lessons Learned</p>
                  <p className="text-sm text-yellow-800">{review.lessonsLearned}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-black text-black">Weekly Review</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Week dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Week Start (Monday)</label>
                  <input name="weekStart" type="date" value={form.weekStart} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Week End (Sunday)</label>
                  <input name="weekEnd" type="date" value={form.weekEnd} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
              </div>

              {/* Metrics */}
              <div>
                <h4 className="text-sm font-black text-black mb-3">📊 Weekly Metrics</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { name: 'jobApplications', label: 'Job Applications', target: 'Target: 5' },
                    { name: 'tradesLogged', label: 'Trades Logged', target: 'Target: 5' },
                    { name: 'exerciseDays', label: 'Exercise Days', target: 'Target: 7' },
                    { name: 'roarArenaHours', label: 'Roar Arena Hours', target: 'Target: 10h' },
                    { name: 'savingsAmount', label: 'Savings (₦)', target: 'Target: ₦50k+' },
                  ].map(({ name, label, target }) => (
                    <div key={name}>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{label}</label>
                      <input name={name} type="number" min="0"
                        value={(form as any)[name] || ''}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                      <p className="text-xs text-gray-400 mt-0.5">{target}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Wins */}
              <div>
                <h4 className="text-sm font-black text-black mb-3">🏆 Top 3 Wins This Week</h4>
                {form.wins.map((win, i) => (
                  <input key={i} value={win} onChange={e => handleArrayChange('wins', i, e.target.value)}
                    placeholder={`Win ${i + 1}...`}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 mb-2" />
                ))}
              </div>

              {/* Challenges */}
              <div>
                <h4 className="text-sm font-black text-black mb-3">⚠️ Challenges / What Went Wrong</h4>
                {form.challenges.map((c, i) => (
                  <input key={i} value={c} onChange={e => handleArrayChange('challenges', i, e.target.value)}
                    placeholder={`Challenge ${i + 1}...`}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 mb-2" />
                ))}
              </div>

              {/* Ratings */}
              <div>
                <h4 className="text-sm font-black text-black mb-3">⭐ Self-Ratings</h4>
                <div className="space-y-3">
                  {[
                    { field: 'disciplineRating', label: 'Discipline' },
                    { field: 'productivityRating', label: 'Productivity' },
                    { field: 'healthRating', label: 'Health & Energy' },
                    { field: 'overallRating', label: 'Overall Week' },
                  ].map(({ field, label }) => (
                    <div key={field} className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-700">{label}</span>
                      <RatingStars
                        value={(form as any)[field]}
                        onChange={v => setForm(prev => ({ ...prev, [field]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Next week priorities */}
              <div>
                <h4 className="text-sm font-black text-black mb-3">🎯 Top 3 Priorities Next Week</h4>
                {form.topPriorities.map((p, i) => (
                  <input key={i} value={p} onChange={e => handleArrayChange('topPriorities', i, e.target.value)}
                    placeholder={`Priority ${i + 1}...`}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 mb-2" />
                ))}
              </div>

              {/* Lessons */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Key Lesson This Week</label>
                <textarea name="lessonsLearned" rows={3} value={form.lessonsLearned} onChange={handleChange}
                  placeholder="What's the most important thing you learned this week?"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2.5 rounded-xl transition-all">
                  {editingId ? 'Save Changes' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeeklyReviewPage;
