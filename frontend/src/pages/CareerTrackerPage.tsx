import React, { useState } from 'react';
import { Anchor, Plus, X, CheckCircle, Clock, XCircle, Mail, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCareerApplications, clearCache } from '../hooks/useApi';
import { careerApi } from '../services/api';
import type { CareerApplication } from '../services/api';
import { cn } from '../utils/cn';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: typeof CheckCircle }> = {
  draft:     { label: 'Draft',      color: 'text-gray-600',   bg: 'bg-gray-100',   icon: Clock },
  applied:   { label: 'Applied',    color: 'text-blue-700',   bg: 'bg-blue-100',   icon: Clock },
  interview: { label: 'Interview',  color: 'text-purple-700', bg: 'bg-purple-100', icon: CheckCircle },
  offer:     { label: 'Offer! 🎉', color: 'text-green-700',  bg: 'bg-green-100',  icon: CheckCircle },
  accepted:  { label: 'Accepted ✅',color: 'text-emerald-700',bg: 'bg-emerald-100',icon: CheckCircle },
  rejected:  { label: 'Rejected',   color: 'text-red-700',    bg: 'bg-red-100',    icon: XCircle },
  withdrawn: { label: 'Withdrawn',  color: 'text-gray-500',   bg: 'bg-gray-100',   icon: XCircle },
};

const TYPES = ['marine', 'tech', 'trading', 'other'] as const;
const TYPE_ICONS: Record<string, string> = {
  marine: '⚓', tech: '💻', trading: '📈', other: '💼',
};

const POSITIONS = [
  'Oiler', 'Ordinary Seaman', 'Able Seaman', 'Engine Room Rating',
  'Motorman', 'Wiper', 'Junior Engineer', 'Full Stack Developer',
  'React Developer', 'Laravel Developer', 'Other',
];

const emptyForm: Omit<CareerApplication, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
  company: '', position: 'Oiler', type: 'marine', status: 'applied',
  applied_date: new Date().toISOString().slice(0, 10),
  follow_up_date: '', interview_date: '', salary_offered: undefined,
  currency: 'USD', location: '', contact_name: '', contact_email: '',
  source: 'email', notes: '', cv_version: '',
};

const CareerTrackerPage: React.FC = () => {
  const { data, loading, refetch } = useCareerApplications();
  const applications: CareerApplication[] = data?.data || [];
  const meta = data?.meta || {};

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<string>('all');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'salary_offered' ? (value ? Number(value) : undefined) : value }));
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (a: CareerApplication) => {
    setForm({
      company: a.company, position: a.position, type: a.type, status: a.status,
      applied_date: a.applied_date ? a.applied_date.slice(0, 10) : '',
      follow_up_date: a.follow_up_date ? a.follow_up_date.slice(0, 10) : '',
      interview_date: a.interview_date ? a.interview_date.slice(0, 10) : '',
      salary_offered: a.salary_offered,
      currency: a.currency || 'USD',
      location: a.location || '', contact_name: a.contact_name || '',
      contact_email: a.contact_email || '', source: a.source || 'email',
      notes: a.notes || '', cv_version: a.cv_version || '',
    });
    setEditingId(a.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        applied_date:   form.applied_date   || undefined,
        follow_up_date: form.follow_up_date || undefined,
        interview_date: form.interview_date || undefined,
      };
      if (editingId) {
        await careerApi.update(editingId, payload);
        toast.success('Application updated');
      } else {
        await careerApi.create(payload);
        toast.success('Application logged');
      }
      clearCache('career_');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, company: string) => {
    if (!confirm(`Delete application to ${company}?`)) return;
    try {
      await careerApi.remove(id);
      toast.success('Deleted');
      clearCache('career_');
      refetch();
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  // Weekly count
  const thisWeek = applications.filter(a => {
    if (!a.applied_date) return false;
    const diff = (Date.now() - new Date(a.applied_date).getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  }).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Anchor className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Career Tracker
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Marine Engineering · Tech · Trading — All Applications</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{applications.length}</span></span>
              <span className="text-gray-400">This Week: <span className="text-yellow-400 font-bold">{thisWeek}</span></span>
              <span className="text-gray-400">Interviews: <span className="text-purple-400 font-bold">{meta.interview || 0}</span></span>
              <span className="text-gray-400">Offers: <span className="text-green-400 font-bold">{(meta.offer || 0) + (meta.accepted || 0)}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Log Application
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Marine Apps',  value: meta.marine || 0,   color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'Tech Apps',    value: meta.tech || 0,     color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Interviews',   value: meta.interview || 0,color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Offers',       value: (meta.offer || 0) + (meta.accepted || 0), color: 'text-green-600', bg: 'bg-green-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={cn('rounded-2xl p-5 text-center', bg)}>
            <div className={cn('text-3xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Weekly Target */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-yellow-500" />
            <h3 className="font-black text-black">Weekly Target: 5 Applications</h3>
          </div>
          <span className={cn('text-sm font-bold', thisWeek >= 5 ? 'text-green-600' : 'text-yellow-600')}>
            {thisWeek}/5 this week
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div className={cn('h-3 rounded-full transition-all', thisWeek >= 5 ? 'bg-green-500' : 'bg-yellow-500')}
            style={{ width: `${Math.min((thisWeek / 5) * 100, 100)}%` }} />
        </div>
        {thisWeek < 5 && (
          <p className="text-xs text-gray-500 mt-2">{5 - thisWeek} more needed this week. Consistency wins.</p>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', ...Object.keys(STATUS_CONFIG)].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn('px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors capitalize',
              filter === f ? 'bg-yellow-500 text-black' : 'bg-white text-gray-600 border border-gray-200 hover:border-yellow-400'
            )}>
            {f === 'all' ? `All (${applications.length})` : `${STATUS_CONFIG[f]?.label} (${applications.filter(a => a.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Applications */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Anchor size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-2">No applications logged yet.</p>
          <p className="text-gray-400 text-sm mb-4">Target: 5 applications per week. Every application is a step closer.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Log First Application
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(app => {
            const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG.applied;
            const StatusIcon = cfg.icon;
            return (
              <div key={app.id} className={cn('bg-white rounded-2xl shadow-sm border-2 p-5 hover:shadow-md transition-shadow',
                app.status === 'offer' || app.status === 'accepted' ? 'border-green-200' :
                app.status === 'interview' ? 'border-purple-200' : 'border-gray-100'
              )}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{TYPE_ICONS[app.type] || '💼'}</span>
                      <h3 className="font-black text-black text-lg leading-tight">{app.company}</h3>
                    </div>
                    <p className="text-gray-500 text-sm mt-0.5">{app.position} · {app.location || 'Location TBD'}</p>
                    {app.applied_date && (
                      <p className="text-xs text-gray-400 mt-0.5">Applied: {new Date(app.applied_date).toLocaleDateString()}</p>
                    )}
                  </div>
                  <span className={cn('flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>
                    <StatusIcon size={12} /> {cfg.label}
                  </span>
                </div>

                <div className="space-y-1 text-sm mb-3">
                  {app.contact_name && (
                    <div className="text-gray-600">👤 {app.contact_name}</div>
                  )}
                  {app.contact_email && (
                    <div className="flex items-center gap-1 text-gray-600">
                      <Mail size={12} className="text-gray-400" />
                      <a href={`mailto:${app.contact_email}`} className="hover:text-yellow-600 transition-colors">{app.contact_email}</a>
                    </div>
                  )}
                  {app.salary_offered && (
                    <div className="text-gray-600">💰 {app.currency || 'USD'} {Number(app.salary_offered).toLocaleString()}</div>
                  )}
                  {app.follow_up_date && (
                    <div className="text-xs text-yellow-600 font-semibold">
                      📅 Follow up: {new Date(app.follow_up_date).toLocaleDateString()}
                    </div>
                  )}
                  {app.interview_date && (
                    <div className="text-xs text-purple-600 font-semibold">
                      🎤 Interview: {new Date(app.interview_date).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {app.notes && <p className="text-gray-500 text-xs mb-3 line-clamp-2">{app.notes}</p>}

                <div className="flex gap-2">
                  <button onClick={() => openEdit(app)}
                    className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-1.5 text-xs font-bold hover:border-yellow-400 transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(app.id, app.company)}
                    className="px-3 bg-red-50 text-red-500 border border-red-100 rounded-xl py-1.5 text-xs font-bold hover:bg-red-100 transition-colors">
                    Delete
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
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Application' : 'Log Application'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Company *</label>
                  <input name="company" required value={form.company} onChange={handleChange}
                    placeholder="e.g. Stolt-Nielsen, NLNG, Maersk"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Position *</label>
                  <select name="position" value={form.position} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
                  <select name="type" value={form.type} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {TYPES.map(t => <option key={t} value={t}>{TYPE_ICONS[t]} {t}</option>)}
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
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Location</label>
                  <input name="location" value={form.location} onChange={handleChange}
                    placeholder="e.g. Lagos, International"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Applied Date</label>
                  <input name="applied_date" type="date" value={form.applied_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Follow-Up Date</label>
                  <input name="follow_up_date" type="date" value={form.follow_up_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Interview Date</label>
                  <input name="interview_date" type="date" value={form.interview_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Name</label>
                  <input name="contact_name" value={form.contact_name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Email</label>
                  <input name="contact_email" type="email" value={form.contact_email} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Salary Offered</label>
                  <input name="salary_offered" type="number" min="0"
                    value={form.salary_offered ?? ''} onChange={handleChange}
                    placeholder="e.g. 1200"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Currency</label>
                  <select name="currency" value={form.currency} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {['USD', 'EUR', 'GBP', 'NGN'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes</label>
                  <textarea name="notes" rows={3} value={form.notes} onChange={handleChange}
                    placeholder="Interview notes, requirements, next steps..."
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Log Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerTrackerPage;
