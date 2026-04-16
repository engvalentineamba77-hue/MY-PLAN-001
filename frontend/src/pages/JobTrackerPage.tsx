import React, { useState } from 'react';
import { Briefcase, Plus, X, CheckCircle, Clock, XCircle, Mail } from 'lucide-react';
import { cn } from '../utils/cn';

interface JobApplication {
  id: string;
  company: string;
  position: string;
  location: string;
  appliedDate: string;
  status: 'applied' | 'viewed' | 'interview' | 'offer' | 'rejected' | 'withdrawn';
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  salary?: string;
  notes: string;
  followUpDate?: string;
  source: 'email' | 'linkedin' | 'website' | 'referral' | 'agency' | 'other';
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: typeof CheckCircle }> = {
  applied:   { label: 'Applied',    color: 'text-blue-700',   bg: 'bg-blue-100',   icon: Clock },
  viewed:    { label: 'Viewed',     color: 'text-yellow-700', bg: 'bg-yellow-100', icon: Clock },
  interview: { label: 'Interview',  color: 'text-purple-700', bg: 'bg-purple-100', icon: CheckCircle },
  offer:     { label: 'Offer! 🎉', color: 'text-green-700',  bg: 'bg-green-100',  icon: CheckCircle },
  rejected:  { label: 'Rejected',   color: 'text-red-700',    bg: 'bg-red-100',    icon: XCircle },
  withdrawn: { label: 'Withdrawn',  color: 'text-gray-600',   bg: 'bg-gray-100',   icon: XCircle },
};

const SOURCES = ['email', 'linkedin', 'website', 'referral', 'agency', 'other'];

const POSITIONS = [
  'Oiler', 'Ordinary Seaman', 'Able Seaman', 'Engine Room Rating',
  'Motorman', 'Wiper', 'Junior Engineer', 'Other',
];

const emptyForm: Omit<JobApplication, 'id'> = {
  company: '', position: 'Oiler', location: '', appliedDate: new Date().toISOString().slice(0, 10),
  status: 'applied', contactName: '', contactEmail: '', contactPhone: '',
  salary: '', notes: '', followUpDate: '', source: 'email',
};

const JobTrackerPage: React.FC = () => {
  const [applications, setApplications] = useState<JobApplication[]>(() => {
    try { return JSON.parse(localStorage.getItem('valion_jobs') || '[]'); } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState<string>('all');

  const save = (updated: JobApplication[]) => {
    setApplications(updated);
    localStorage.setItem('valion_jobs', JSON.stringify(updated));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      save(applications.map(a => a.id === editingId ? { ...form, id: editingId } : a));
    } else {
      save([{ ...form, id: Date.now().toString() }, ...applications]);
    }
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const openEdit = (a: JobApplication) => {
    setForm({ ...a });
    setEditingId(a.id);
    setShowForm(true);
  };

  const deleteApp = (id: string) => {
    if (!confirm('Delete this application?')) return;
    save(applications.filter(a => a.id !== id));
  };

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter);

  // Stats
  const thisWeek = applications.filter(a => {
    const d = new Date(a.appliedDate);
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  }).length;

  const interviews = applications.filter(a => a.status === 'interview').length;
  const offers = applications.filter(a => a.status === 'offer').length;
  const responseRate = applications.length > 0
    ? Math.round((applications.filter(a => ['viewed','interview','offer'].includes(a.status)).length / applications.length) * 100)
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Briefcase className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Job Application Tracker
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Marine Engineering — Oiler / Ordinary Seaman</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{applications.length}</span></span>
              <span className="text-gray-400">This Week: <span className="text-yellow-400 font-bold">{thisWeek}</span></span>
              <span className="text-gray-400">Interviews: <span className="text-purple-400 font-bold">{interviews}</span></span>
              <span className="text-gray-400">Offers: <span className="text-green-400 font-bold">{offers}</span></span>
            </div>
          </div>
          <button onClick={() => { setForm(emptyForm); setEditingId(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Log Application
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Applied',   value: applications.length,  color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'This Week',       value: thisWeek,             color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Response Rate',   value: `${responseRate}%`,   color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Offers',          value: offers,               color: 'text-green-600',  bg: 'bg-green-50'  },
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
          <h3 className="font-black text-black">Weekly Target: 5 Applications</h3>
          <span className={cn('text-sm font-bold', thisWeek >= 5 ? 'text-green-600' : 'text-yellow-600')}>
            {thisWeek}/5 this week
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div className={cn('h-3 rounded-full transition-all', thisWeek >= 5 ? 'bg-green-500' : 'bg-yellow-500')}
            style={{ width: `${Math.min((thisWeek / 5) * 100, 100)}%` }} />
        </div>
        {thisWeek < 5 && (
          <p className="text-xs text-gray-500 mt-2">
            {5 - thisWeek} more application{5 - thisWeek !== 1 ? 's' : ''} needed this week to hit target.
          </p>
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
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Briefcase size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-2">No applications logged yet.</p>
          <p className="text-gray-400 text-sm mb-4">Target: 5 applications per week. Consistency wins.</p>
          <button onClick={() => setShowForm(true)} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Log First Application
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(app => {
            const cfg = STATUS_CONFIG[app.status];
            const StatusIcon = cfg.icon;
            return (
              <div key={app.id} className={cn('bg-white rounded-2xl shadow-sm border-2 p-5 hover:shadow-md transition-shadow',
                app.status === 'offer' ? 'border-green-200' :
                app.status === 'interview' ? 'border-purple-200' : 'border-gray-100'
              )}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-black text-black text-lg leading-tight">{app.company}</h3>
                    <p className="text-gray-500 text-sm">{app.position} · {app.location}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Applied: {new Date(app.appliedDate).toLocaleDateString()}</p>
                  </div>
                  <span className={cn('flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>
                    <StatusIcon size={12} /> {cfg.label}
                  </span>
                </div>

                <div className="space-y-1 text-sm mb-3">
                  {app.contactName && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <span className="text-gray-400">👤</span> {app.contactName}
                    </div>
                  )}
                  {app.contactEmail && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail size={12} className="text-gray-400" />
                      <a href={`mailto:${app.contactEmail}`} className="hover:text-yellow-600 transition-colors">{app.contactEmail}</a>
                    </div>
                  )}
                  {app.salary && (
                    <div className="text-gray-600">💰 {app.salary}</div>
                  )}
                  {app.followUpDate && (
                    <div className="text-xs text-yellow-600 font-semibold">
                      📅 Follow up: {new Date(app.followUpDate).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {app.notes && <p className="text-gray-500 text-xs mb-3 line-clamp-2">{app.notes}</p>}

                <div className="flex gap-2">
                  <button onClick={() => openEdit(app)}
                    className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-1.5 text-xs font-bold hover:border-yellow-400 transition-colors">
                    Edit
                  </button>
                  <button onClick={() => deleteApp(app.id)}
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
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Company / Shipping Line *</label>
                  <input name="company" required value={form.company} onChange={handleChange}
                    placeholder="e.g. Stolt-Nielsen, Maersk, NLNG"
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
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Location</label>
                  <input name="location" value={form.location} onChange={handleChange}
                    placeholder="e.g. Lagos, International"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Applied Date</label>
                  <input name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Source</label>
                  <select name="source" value={form.source} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {SOURCES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Name</label>
                  <input name="contactName" value={form.contactName || ''} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Email</label>
                  <input name="contactEmail" type="email" value={form.contactEmail || ''} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Salary / Package</label>
                  <input name="salary" value={form.salary || ''} onChange={handleChange}
                    placeholder="e.g. $1,200/month"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Follow-Up Date</label>
                  <input name="followUpDate" type="date" value={form.followUpDate || ''} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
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
                <button type="submit"
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2.5 rounded-xl transition-all">
                  {editingId ? 'Save Changes' : 'Log Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobTrackerPage;
