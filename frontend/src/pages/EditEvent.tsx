import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { eventApi } from '../services/api';
import { useEvent, useVenues, clearCache } from '../hooks/useApi';

const CITIES = [
  { value: 'akwa_ibom',     label: 'Akwa Ibom (Calabar)' },
  { value: 'ibadan',        label: 'Ibadan' },
  { value: 'lagos',         label: 'Lagos' },
  { value: 'port_harcourt', label: 'Port Harcourt' },
];

const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];

const EditEvent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: event, loading } = useEvent(Number(id));
  const [saving, setSaving] = useState(false);
  const { data: venuesData } = useVenues();
  const venues = venuesData?.data || [];
  const [form, setForm] = useState({    title: '', description: '', venue_id: '', start_time: '',
    end_time: '', city: '', ticket_price: '', max_attendees: '',
    requirements: '', featured: false, status: 'upcoming',
  });

  useEffect(() => {
    if (event) {
      const fmt = (d: string) => d ? new Date(d).toISOString().slice(0, 16) : '';
      setForm({
        title:         event.title || '',
        description:   event.description || '',
        venue_id:      String(event.venue_id || ''),
        start_time:    fmt(event.start_time),
        end_time:      fmt(event.end_time),
        city:          event.city || '',
        ticket_price:  event.ticket_price ? String(event.ticket_price) : '',
        max_attendees: String(event.max_attendees || ''),
        requirements:  event.requirements || '',
        featured:      event.featured || false,
        status:        event.status || 'upcoming',
      });
    }
  }, [event]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await eventApi.updateEvent(Number(id), {
        title:         form.title,
        description:   form.description,
        venue_id:      Number(form.venue_id),
        start_time:    form.start_time,
        end_time:      form.end_time,
        city:          form.city as any,
        ticket_price:  form.ticket_price ? Number(form.ticket_price) : undefined,
        max_attendees: Number(form.max_attendees),
        requirements:  form.requirements || undefined,
        featured:      form.featured,
        status:        form.status as any,
      });
      clearCache('events_');
      toast.success('Event updated!');
      navigate(`/events/${id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update event');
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
        <Link to={`/events/${id}`} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Edit Event</h2>
          <p className="text-gray-600 mt-1">Update {event?.title}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
          <input name="title" type="text" required value={form.title} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
          <textarea name="description" required rows={3} value={form.description} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
            <select name="city" required value={form.city} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all bg-white">
              <option value="">Select city</option>
              {CITIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Venue *</label>
            <select name="venue_id" required value={form.venue_id} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all bg-white">
              <option value="">Select venue</option>
              {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start *</label>
            <input name="start_time" type="datetime-local" required value={form.start_time} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End *</label>
            <input name="end_time" type="datetime-local" required value={form.end_time} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Max Attendees *</label>
            <input name="max_attendees" type="number" required min="1" value={form.max_attendees} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Ticket Price (₦)</label>
            <input name="ticket_price" type="number" min="0" value={form.ticket_price} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
            <select name="status" value={form.status} onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all bg-white capitalize">
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Requirements</label>
          <textarea name="requirements" rows={2} value={form.requirements} onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none" />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input name="featured" type="checkbox" checked={form.featured} onChange={handleChange}
            className="w-5 h-5 rounded border-gray-300 text-yellow-500 focus:ring-yellow-500" />
          <span className="text-sm font-semibold text-gray-700">Featured event</span>
        </label>

        <div className="flex gap-3 pt-2">
          <Link to={`/events/${id}`}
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

export default EditEvent;
