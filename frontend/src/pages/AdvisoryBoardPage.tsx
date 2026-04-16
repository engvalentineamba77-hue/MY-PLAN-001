import React, { useState } from 'react';
import { Users, Plus, Mail, Phone, X, CheckCircle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAdvisoryBoard } from '../hooks/useApi';
import { advisoryApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { AdvisoryMember } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  invited:   { label: 'Invited',   color: 'text-blue-600',   bg: 'bg-blue-100'   },
  confirmed: { label: 'Confirmed', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  active:    { label: 'Active',    color: 'text-green-700',  bg: 'bg-green-100'  },
  inactive:  { label: 'Inactive',  color: 'text-gray-500',   bg: 'bg-gray-100'   },
};

const EXPERTISE_ICONS: Record<string, string> = {
  business: '💼', legal: '⚖️', finance: '💰', technology: '💻',
  entertainment: '🎭', marketing: '📣', operations: '⚙️', community: '🌍',
};

const emptyForm = {
  name: '', title: '', email: '', phone: '',
  expertise: 'business' as AdvisoryMember['expertise'],
  status: 'invited' as AdvisoryMember['status'],
  bio: '', linkedin_url: '', contributions: '',
};

const AdvisoryBoardPage: React.FC = () => {
  const { data, loading, refetch } = useAdvisoryBoard();
  const members: AdvisoryMember[] = data?.data || [];
  const meta = data?.meta || {};

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (m: AdvisoryMember) => {
    setForm({
      name: m.name, title: m.title, email: m.email || '', phone: m.phone || '',
      expertise: m.expertise, status: m.status, bio: m.bio || '',
      linkedin_url: m.linkedin_url || '', contributions: m.contributions || '',
    });
    setEditingId(m.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await advisoryApi.update(editingId, form);
        toast.success('Member updated');
      } else {
        await advisoryApi.create(form);
        toast.success('Member added to advisory board');
      }
      clearCache('advisory_board');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save member');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name} from the advisory board?`)) return;
    try {
      await advisoryApi.remove(id);
      toast.success('Member removed');
      clearCache('advisory_board');
      refetch();
    } catch { toast.error('Failed to remove member'); }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Advisory Board
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Governance structure and expert advisors</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{members.length}</span></span>
              <span className="text-gray-400">Active: <span className="text-green-400 font-bold">{meta.active || 0}</span></span>
              <span className="text-gray-400">Confirmed: <span className="text-yellow-400 font-bold">{meta.confirmed || 0}</span></span>
              <span className="text-gray-400">Invited: <span className="text-blue-400 font-bold">{meta.invited || 0}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Member
          </button>
        </div>
      </div>

      {/* Governance Charter Note */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 flex items-start gap-4">
        <CheckCircle size={22} className="text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-yellow-800 mb-1">Phase 2 Gate Requirement</h4>
          <p className="text-yellow-700 text-sm">
            Advisory board terms must be established before proceeding to Phase 3 (Financial Readiness).
            Target: <strong>5 active members</strong> covering business, legal, finance, entertainment, and community expertise.
          </p>
        </div>
      </div>

      {/* Members Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Users size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No advisory board members yet.</p>
          <button onClick={openAdd} className="mt-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Add First Member
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {members.map(member => {
            const cfg = STATUS_CONFIG[member.status];
            return (
              <div key={member.id} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-black text-xl font-black">{member.name.charAt(0)}</span>
                    </div>
                    <div>
                      <h3 className="font-black text-black text-lg leading-tight">{member.name}</h3>
                      <p className="text-gray-500 text-sm">{member.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg">{EXPERTISE_ICONS[member.expertise] || '💼'}</span>
                        <span className="text-xs text-gray-400 capitalize">{member.expertise}</span>
                      </div>
                    </div>
                  </div>
                  <span className={cn('px-2 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>
                    {cfg.label}
                  </span>
                </div>

                {member.bio && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{member.bio}</p>
                )}

                <div className="space-y-1.5 text-sm mb-4">
                  {member.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail size={14} className="text-gray-400" />
                      <span className="truncate">{member.email}</span>
                    </div>
                  )}
                  {member.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone size={14} className="text-gray-400" />
                      <span>{member.phone}</span>
                    </div>
                  )}
                  {member.linkedin_url && (
                    <div className="flex items-center gap-2">
                      <ExternalLink size={14} className="text-blue-500" />
                      <a href={member.linkedin_url} target="_blank" rel="noopener noreferrer"
                        className="text-blue-500 hover:underline text-sm truncate">LinkedIn Profile</a>
                    </div>
                  )}
                  {member.joined_date && (
                    <div className="text-xs text-gray-400">
                      Joined: {new Date(member.joined_date).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {member.contributions && (
                  <div className="bg-gray-50 rounded-xl p-3 mb-4">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Contributions</p>
                    <p className="text-sm text-gray-700">{member.contributions}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button onClick={() => openEdit(member)}
                    className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2 text-xs font-bold hover:border-yellow-400 transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(member.id, member.name)}
                    className="px-4 bg-red-50 text-red-500 border border-red-100 rounded-xl py-2 text-xs font-bold hover:bg-red-100 transition-colors">
                    Remove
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
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Member' : 'Add Advisory Member'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name *</label>
                  <input name="name" required value={form.name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title / Role *</label>
                  <input name="title" required value={form.title} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expertise *</label>
                  <select name="expertise" value={form.expertise} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {['business','legal','finance','technology','entertainment','marketing','operations','community'].map(e => (
                      <option key={e} value={e} className="capitalize">{e}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                  <select name="status" value={form.status} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(STATUS_CONFIG).map(([v, c]) => (
                      <option key={v} value={v}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">LinkedIn URL</label>
                  <input name="linkedin_url" type="url" value={form.linkedin_url} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Bio</label>
                  <textarea name="bio" rows={3} value={form.bio} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contributions</label>
                  <textarea name="contributions" rows={2} value={form.contributions} onChange={handleChange}
                    placeholder="Key contributions to the project..."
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvisoryBoardPage;
