import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, ArrowLeft, Music, Mic, Theater, PersonStanding, MessageSquare, MoreHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { talentApi } from '../services/api';
import { clearCache } from '../hooks/useApi';

const CATEGORIES = [
  { value: 'music',       label: 'Music',       icon: Music },
  { value: 'comedy',      label: 'Comedy',      icon: Mic },
  { value: 'theater',     label: 'Theater',     icon: Theater },
  { value: 'dance',       label: 'Dance',       icon: PersonStanding },
  { value: 'spoken_word', label: 'Spoken Word', icon: MessageSquare },
  { value: 'other',       label: 'Other',       icon: MoreHorizontal },
] as const;

type Category = typeof CATEGORIES[number]['value'];

const AddTalent: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    stage_name: '',
    category: '' as Category | '',
    bio: '',
    phone: '',
    booking_rate: '',
    youtube_url: '',
    instagram_url: '',
    twitter_url: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    setLoading(true);
    try {
      await talentApi.createTalent({
        stage_name:   form.stage_name,
        category:     form.category as Category,
        bio:          form.bio,
        phone:        form.phone || undefined,
        booking_rate: form.booking_rate ? Number(form.booking_rate) : undefined,
        social_links: {
          ...(form.youtube_url   && { youtube:   form.youtube_url }),
          ...(form.instagram_url && { instagram: form.instagram_url }),
          ...(form.twitter_url   && { twitter:   form.twitter_url }),
        },
      });
      clearCache('talents_');
      toast.success('Talent added successfully!');
      navigate('/talents');
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : err?.response?.data?.message || 'Failed to add talent';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/talents" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Add Talent</h2>
          <p className="text-gray-600 mt-1">Register a new talent profile</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        {/* Stage Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Stage Name *</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              name="stage_name"
              type="text"
              required
              value={form.stage_name}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
              placeholder="Artist / performer name"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
          <div className="grid grid-cols-3 gap-3">
            {CATEGORIES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm({ ...form, category: value })}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                  form.category === value
                    ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Bio *</label>
          <textarea
            name="bio"
            required
            rows={4}
            value={form.bio}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none"
            placeholder="Brief description of the talent..."
          />
        </div>

        {/* Phone & Booking Rate */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
              placeholder="+234..."
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Booking Rate (₦)</label>
            <input
              name="booking_rate"
              type="number"
              min="0"
              value={form.booking_rate}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
              placeholder="0"
            />
          </div>
        </div>

        {/* Social Links */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Social Links</label>
          <div className="space-y-3">
            {[
              { name: 'youtube_url',   placeholder: 'YouTube URL',   icon: '▶' },
              { name: 'instagram_url', placeholder: 'Instagram URL', icon: '📷' },
              { name: 'twitter_url',   placeholder: 'Twitter/X URL', icon: '𝕏' },
            ].map(({ name, placeholder, icon }) => (
              <div key={name} className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{icon}</span>
                <input
                  name={name}
                  type="url"
                  value={form[name as keyof typeof form]}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/talents')}
            className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:border-gray-300 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-3 rounded-xl transition-all"
          >
            {loading ? 'Adding...' : 'Add Talent'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddTalent;
