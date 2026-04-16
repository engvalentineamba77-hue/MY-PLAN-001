import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, Phone, Globe, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { sponsorApi } from '../services/api';
import { clearCache } from '../hooks/useApi';

const LEVELS = [
  { value: 'platinum', label: 'Platinum', color: 'border-purple-400 bg-purple-50 text-purple-700' },
  { value: 'gold',     label: 'Gold',     color: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
  { value: 'silver',   label: 'Silver',   color: 'border-gray-400 bg-gray-50 text-gray-700' },
  { value: 'bronze',   label: 'Bronze',   color: 'border-orange-400 bg-orange-50 text-orange-700' },
] as const;

type Level = typeof LEVELS[number]['value'];

const AddSponsor: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    company_name:       '',
    contact_email:      '',
    contact_phone:      '',
    sponsorship_level:  '' as Level | '',
    website:            '',
    description:        '',
    sponsorship_amount: '',
    contract_start:     '',
    contract_end:       '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.sponsorship_level) { toast.error('Please select a sponsorship level'); return; }
    setLoading(true);
    try {
      await sponsorApi.createSponsor({
        company_name:       form.company_name,
        contact_email:      form.contact_email,
        contact_phone:      form.contact_phone || undefined,
        sponsorship_level:  form.sponsorship_level as Level,
        website:            form.website || undefined,
        description:        form.description || undefined,
        sponsorship_amount: form.sponsorship_amount ? Number(form.sponsorship_amount) : undefined,
      });
      clearCache('sponsors_');
      toast.success('Sponsor added successfully!');
      navigate('/sponsors');
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : err?.response?.data?.message || 'Failed to add sponsor';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/sponsors" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Add Sponsor</h2>
          <p className="text-gray-600 mt-1">Register a new sponsor partnership</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        {/* Company Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name *</label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              name="company_name"
              type="text"
              required
              value={form.company_name}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
              placeholder="Company or organization name"
            />
          </div>
        </div>

        {/* Sponsorship Level */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Sponsorship Level *</label>
          <div className="grid grid-cols-4 gap-3">
            {LEVELS.map(({ value, label, color }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm({ ...form, sponsorship_level: value })}
                className={`py-3 rounded-xl border-2 text-sm font-bold transition-all ${
                  form.sponsorship_level === value ? color : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="contact_email"
                type="email"
                required
                value={form.contact_email}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="contact@company.com"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="contact_phone"
                type="tel"
                value={form.contact_phone}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="+234..."
              />
            </div>
          </div>
        </div>

        {/* Website & Amount */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Website</label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="website"
                type="url"
                value={form.website}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="https://..."
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Sponsorship Amount (₦)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="sponsorship_amount"
                type="number"
                min="0"
                value={form.sponsorship_amount}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none"
            placeholder="Brief description of the sponsorship..."
          />
        </div>

        {/* Contract Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contract Start</label>
            <input
              name="contract_start"
              type="date"
              value={form.contract_start}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contract End</label>
            <input
              name="contract_end"
              type="date"
              value={form.contract_end}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/sponsors')}
            className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:border-gray-300 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-3 rounded-xl transition-all"
          >
            {loading ? 'Adding...' : 'Add Sponsor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddSponsor;
