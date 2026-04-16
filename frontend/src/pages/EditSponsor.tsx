import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { sponsorApi } from '../services/api';
import { useSponsor, clearCache } from '../hooks/useApi';

const LEVELS = [
  { value: 'platinum', label: 'Platinum', color: 'border-purple-400 bg-purple-50 text-purple-700' },
  { value: 'gold',     label: 'Gold',     color: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
  { value: 'silver',   label: 'Silver',   color: 'border-gray-400 bg-gray-50 text-gray-700' },
  { value: 'bronze',   label: 'Bronze',   color: 'border-orange-400 bg-orange-50 text-orange-700' },
] as const;

const EditSponsor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: sponsor, loading } = useSponsor(Number(id));
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    company_name: '', contact_email: '', contact_phone: '',
    sponsorship_level: '', website: '', description: '',
    sponsorship_amount: '', contract_start: '', contract_end: '',
  });

  useEffect(() => {
    if (sponsor) {
      setForm({
        company_name:       sponsor.company_name || '',
        contact_email:      sponsor.contact_email || '',
        contact_phone:      sponsor.contact_phone || '',
        sponsorship_level:  sponsor.sponsorship_level || '',
        website:            sponsor.website || '',
        description:        sponsor.description || '',
        sponsorship_amount: sponsor.sponsorship_amount ? String(sponsor.sponsorship_amount) : '',
        contract_start:     sponsor.contract_start ? sponsor.contract_start.slice(0, 10) : '',
        contract_end:       sponsor.contract_end ? sponsor.contract_end.slice(0, 10) : '',
      });
    }
  }, [sponsor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await sponsorApi.updateSponsor(Number(id), {
        company_name:       form.company_name,
        contact_email:      form.contact_email,
        contact_phone:      form.contact_phone || undefined,
        sponsorship_level:  form.sponsorship_level as any,
        website:            form.website || undefined,
        description:        form.description || undefined,
        sponsorship_amount: form.sponsorship_amount ? Number(form.sponsorship_amount) : undefined,
      });
      clearCache('sponsors_');
      toast.success('Sponsor updated!');
      navigate(`/sponsors/${id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update sponsor');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/sponsors/${id}`} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Edit Sponsor</h2>
          <p className="text-gray-600 mt-1">Update {sponsor?.company_name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name *</label>
          <input name="company_name" type="text" required value={form.company_name} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Sponsorship Level *</label>
          <div className="grid grid-cols-4 gap-3">
            {LEVELS.map(({ value, label, color }) => (
              <button key={value} type="button" onClick={() => setForm({ ...form, sponsorship_level: value })}
                className={`py-3 rounded-xl border-2 text-sm font-bold transition-all ${
                  form.sponsorship_level === value ? color : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Email *</label>
            <input name="contact_email" type="email" required value={form.contact_email} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
            <input name="contact_phone" type="tel" value={form.contact_phone} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Website</label>
            <input name="website" type="url" value={form.website} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Amount (₦)</label>
            <input name="sponsorship_amount" type="number" min="0" value={form.sponsorship_amount} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea name="description" rows={3} value={form.description} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contract Start</label>
            <input name="contract_start" type="date" value={form.contract_start} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contract End</label>
            <input name="contract_end" type="date" value={form.contract_end} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Link to={`/sponsors/${id}`}
            className="flex-1 text-center border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:border-gray-300 transition-all">
            Cancel
          </Link>
          <button type="submit" disabled={saving}
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-3 rounded-xl transition-all">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditSponsor;
