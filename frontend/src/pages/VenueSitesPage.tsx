import React, { useState } from 'react';
import { MapPin, Plus, Star, X, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { useVenueSites } from '../hooks/useApi';
import { venueSiteApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { cn } from '../utils/cn';
import type { VenueSite } from '../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  identified:  { label: 'Identified',  color: 'text-blue-600',   bg: 'bg-blue-100'   },
  visited:     { label: 'Visited',     color: 'text-yellow-700', bg: 'bg-yellow-100' },
  shortlisted: { label: 'Shortlisted', color: 'text-green-700',  bg: 'bg-green-100'  },
  negotiating: { label: 'Negotiating', color: 'text-orange-700', bg: 'bg-orange-100' },
  acquired:    { label: 'Acquired',    color: 'text-emerald-700',bg: 'bg-emerald-100'},
  rejected:    { label: 'Rejected',    color: 'text-red-600',    bg: 'bg-red-100'    },
};

const CITY_LABELS: Record<string, string> = {
  akwa_ibom: 'Akwa Ibom', ibadan: 'Ibadan', lagos: 'Lagos', port_harcourt: 'Port Harcourt',
};

const PIPELINE = ['identified', 'visited', 'shortlisted', 'negotiating', 'acquired'];

const emptyForm = {
  name: '', address: '', city: 'akwa_ibom' as VenueSite['city'],
  status: 'identified' as VenueSite['status'],
  estimated_cost: '', asking_price: '', capacity: '',
  description: '', pros: '', cons: '', score: '',
  visit_date: '', contact_name: '', contact_phone: '', notes: '',
};

const VenueSitesPage: React.FC = () => {
  const { data, loading, refetch } = useVenueSites();
  const sites: VenueSite[] = data?.data || [];
  const meta = data?.meta || {};

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (s: VenueSite) => {
    setForm({
      name: s.name, address: s.address, city: s.city, status: s.status,
      estimated_cost: s.estimated_cost ? String(s.estimated_cost) : '',
      asking_price:   s.asking_price   ? String(s.asking_price)   : '',
      capacity:       s.capacity       ? String(s.capacity)       : '',
      description: s.description || '', pros: s.pros || '', cons: s.cons || '',
      score:       s.score        ? String(s.score)        : '',
      visit_date:  s.visit_date   ? s.visit_date.slice(0, 10) : '',
      contact_name: s.contact_name || '', contact_phone: s.contact_phone || '', notes: s.notes || '',
    });
    setEditingId(s.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        estimated_cost: form.estimated_cost ? Number(form.estimated_cost) : undefined,
        asking_price:   form.asking_price   ? Number(form.asking_price)   : undefined,
        capacity:       form.capacity       ? Number(form.capacity)       : undefined,
        score:          form.score          ? Number(form.score)          : undefined,
      };
      if (editingId) {
        await venueSiteApi.update(editingId, payload);
        toast.success('Site updated');
      } else {
        await venueSiteApi.create(payload);
        toast.success('Site added');
      }
      clearCache('venue_sites');
      clearCache('phase3_summary');
      refetch();
      setShowForm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save site');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove "${name}"?`)) return;
    try {
      await venueSiteApi.remove(id);
      toast.success('Site removed');
      clearCache('venue_sites');
      clearCache('phase3_summary');
      refetch();
    } catch { toast.error('Failed to remove site'); }
  };

  const stepIndex = (status: string) => PIPELINE.indexOf(status);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="text-yellow-500" size={28} />
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                Venue Site Scouting
              </h1>
            </div>
            <p className="text-gray-300 text-lg">Track potential Roar Arena locations</p>
            <div className="flex gap-6 mt-4 text-sm">
              <span className="text-gray-400">Total: <span className="text-yellow-400 font-bold">{sites.length}</span></span>
              <span className="text-gray-400">Shortlisted: <span className="text-green-400 font-bold">{meta.shortlisted || 0}</span></span>
              <span className="text-gray-400">Acquired: <span className="text-emerald-400 font-bold">{meta.acquired || 0}</span></span>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl transition-colors">
            <Plus size={18} /> Add Site
          </button>
        </div>
      </div>

      {/* Pipeline */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="font-bold text-black mb-4">Scouting Pipeline</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {PIPELINE.map((step, i) => {
            const count = sites.filter(s => s.status === step).length;
            const cfg = STATUS_CONFIG[step];
            return (
              <React.Fragment key={step}>
                <div className={cn('flex-shrink-0 rounded-xl px-4 py-3 text-center min-w-[100px]', cfg.bg)}>
                  <div className={cn('text-2xl font-black', cfg.color)}>{count}</div>
                  <div className={cn('text-xs font-semibold uppercase mt-1', cfg.color)}>{cfg.label}</div>
                </div>
                {i < PIPELINE.length - 1 && <div className="text-gray-300 text-xl flex-shrink-0">→</div>}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Site Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
        </div>
      ) : sites.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <MapPin size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No sites scouted yet. Start identifying potential venues.</p>
          <button onClick={openAdd} className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Add First Site
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sites.map(site => {
            const cfg = STATUS_CONFIG[site.status];
            const sIdx = stepIndex(site.status);
            const isExpanded = expandedId === site.id;
            return (
              <div key={site.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow">
                {/* Progress bar */}
                <div className="h-1.5 bg-gray-100">
                  <div className="h-1.5 bg-yellow-500 transition-all duration-500"
                    style={{ width: `${((sIdx + 1) / PIPELINE.length) * 100}%` }} />
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-black text-black text-lg leading-tight">{site.name}</h3>
                      <p className="text-gray-500 text-sm mt-0.5">{site.address}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{CITY_LABELS[site.city]}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={cn('px-2 py-1 rounded-full text-xs font-bold', cfg.bg, cfg.color)}>
                        {cfg.label}
                      </span>
                      {site.score && (
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-bold text-gray-700">{site.score}/10</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                    {site.asking_price && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Asking Price</div>
                        <div className="font-black text-black">₦{Number(site.asking_price).toLocaleString()}</div>
                      </div>
                    )}
                    {site.capacity && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Capacity</div>
                        <div className="font-black text-black">{site.capacity.toLocaleString()}</div>
                      </div>
                    )}
                  </div>

                  {/* Expandable details */}
                  {isExpanded && (
                    <div className="space-y-3 mb-4 text-sm">
                      {site.description && <p className="text-gray-600">{site.description}</p>}
                      {site.pros && (
                        <div className="bg-green-50 rounded-xl p-3">
                          <div className="text-xs font-bold text-green-700 uppercase mb-1">Pros</div>
                          <p className="text-green-800 text-sm">{site.pros}</p>
                        </div>
                      )}
                      {site.cons && (
                        <div className="bg-red-50 rounded-xl p-3">
                          <div className="text-xs font-bold text-red-700 uppercase mb-1">Cons</div>
                          <p className="text-red-800 text-sm">{site.cons}</p>
                        </div>
                      )}
                      {site.contact_name && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone size={14} className="text-gray-400" />
                          <span>{site.contact_name} {site.contact_phone && `· ${site.contact_phone}`}</span>
                        </div>
                      )}
                      {site.visit_date && (
                        <p className="text-xs text-gray-400">Visited: {new Date(site.visit_date).toLocaleDateString()}</p>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => setExpandedId(isExpanded ? null : site.id)}
                      className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:border-yellow-400 transition-colors">
                      {isExpanded ? 'Less' : 'Details'}
                    </button>
                    <button onClick={() => openEdit(site)}
                      className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:border-yellow-400 transition-colors">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(site.id, site.name)}
                      className="px-3 py-1.5 bg-red-50 text-red-500 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">
                      Remove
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
              <h3 className="text-xl font-black text-black">{editingId ? 'Edit Site' : 'Add Venue Site'}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Site Name *</label>
                  <input name="name" required value={form.name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Address *</label>
                  <input name="address" required value={form.address} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">City *</label>
                  <select name="city" value={form.city} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 bg-white">
                    {Object.entries(CITY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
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
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Asking Price (₦)</label>
                  <input name="asking_price" type="number" min="0" value={form.asking_price} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Capacity</label>
                  <input name="capacity" type="number" min="1" value={form.capacity} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Score (1-10)</label>
                  <input name="score" type="number" min="1" max="10" value={form.score} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Visit Date</label>
                  <input name="visit_date" type="date" value={form.visit_date} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label>
                  <textarea name="description" rows={2} value={form.description} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pros</label>
                  <textarea name="pros" rows={2} value={form.pros} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Cons</label>
                  <textarea name="cons" rows={2} value={form.cons} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Name</label>
                  <input name="contact_name" value={form.contact_name} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Phone</label>
                  <input name="contact_phone" value={form.contact_phone} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-yellow-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:border-gray-300 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-2.5 rounded-xl transition-all">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Site'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VenueSitesPage;
