import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Music, Mic, Theater, PersonStanding, MessageSquare, MoreHorizontal, ShieldCheck, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { talentApi } from '../services/api';
import { useTalent, clearCache } from '../hooks/useApi';

const CATEGORIES = [
  { value: 'music',       label: 'Music',       icon: Music },
  { value: 'comedy',      label: 'Comedy',      icon: Mic },
  { value: 'theater',     label: 'Theater',     icon: Theater },
  { value: 'dance',       label: 'Dance',       icon: PersonStanding },
  { value: 'spoken_word', label: 'Spoken Word', icon: MessageSquare },
  { value: 'other',       label: 'Other',       icon: MoreHorizontal },
] as const;

const EditTalent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: talent, loading } = useTalent(Number(id));
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    stage_name: '', category: '', bio: '', phone: '',
    booking_rate: '', youtube_url: '', instagram_url: '', twitter_url: '',
  });
  const [idFile, setIdFile] = useState<File | null>(null);

  useEffect(() => {
    if (talent) {
      setForm({
        stage_name:    talent.stage_name || '',
        category:      talent.category || '',
        bio:           talent.bio || '',
        phone:         talent.phone || '',
        booking_rate:  talent.booking_rate ? String(talent.booking_rate) : '',
        youtube_url:   talent.youtube_url || '',
        instagram_url: talent.instagram_url || '',
        twitter_url:   talent.twitter_url || '',
      });
    }
  }, [talent]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIdFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Note: In real production, use FormData to include idFile
      await talentApi.updateTalent(Number(id), {
        stage_name:   form.stage_name,
        category:     form.category as any,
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
      toast.success('Talent updated!');
      navigate(`/talents/${id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update talent');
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
        <Link to={`/talents/${id}`} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Edit Talent</h2>
          <p className="text-gray-600 mt-1">Update {talent?.stage_name}'s profile</p>
        </div>
      </div>

      {/* Verification Status Banner */}
      <div className={`p-4 rounded-2xl flex items-center gap-4 border ${
        talent?.verification_status === 'verified' ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'
      }`}>
        <div className={`p-2 rounded-full ${
          talent?.verification_status === 'verified' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
        }`}>
          <ShieldCheck size={24} />
        </div>
        <div>
          <h4 className="font-bold text-gray-900">Verification Status: {talent?.verification_status?.toUpperCase() || 'UNVERIFIED'}</h4>
          <p className="text-sm text-gray-600">
            {talent?.verification_status === 'verified' ? 'Profile is officially verified and public.' : 'Submit ID documents to gain "Verified" status.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        {/* Verification Document Upload */}
        {talent?.verification_status !== 'verified' && (
          <div className="bg-gray-50 p-5 rounded-xl border border-dashed border-gray-300">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Verification Document</label>
            <p className="text-xs text-gray-500 mb-3">Upload a copy of your National ID or International Passport (PDF/JPG).</p>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors text-sm font-medium">
                <Upload size={16} />
                <span>{idFile ? idFile.name : 'Choose file'}</span>
                <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,image/*" />
              </label>
              {idFile && (
                <button type="button" onClick={() => setIdFile(null)} className="text-xs text-red-500 font-bold hover:underline">
                  Remove
                </button>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Stage Name *</label>
          <input name="stage_name" type="text" required value={form.stage_name} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
          <div className="grid grid-cols-3 gap-3">
            {CATEGORIES.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" onClick={() => setForm({ ...form, category: value })}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                  form.category === value ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}>
                <Icon size={20} />{label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Bio *</label>
          <textarea name="bio" required rows={4} value={form.bio} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
            <input name="phone" type="tel" value={form.phone} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Booking Rate (₦)</label>
            <input name="booking_rate" type="number" min="0" value={form.booking_rate} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
        </div>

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
                <input name={name} type="url" value={form[name as keyof typeof form]} onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                  placeholder={placeholder} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Link to={`/talents/${id}`}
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

export default EditTalent;
