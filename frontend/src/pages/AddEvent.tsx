import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { eventApi } from '../services/api';
import { useVenues, clearCache } from '../hooks/useApi';

const CITIES = [
  { value: 'akwa_ibom',    label: 'Akwa Ibom (Calabar)' },
  { value: 'ibadan',       label: 'Ibadan' },
  { value: 'lagos',        label: 'Lagos' },
  { value: 'port_harcourt',label: 'Port Harcourt' },
];

const AddEvent: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { data: venuesData } = useVenues();
  const venues = venuesData?.data || [];
  const [form, setForm] = useState({
    title: '',
    description: '',
    venue_id: '',
    start_time: '',
    end_time: '',
    city: '',
    ticket_price: '',
    max_attendees: '',
    requirements: '',
    featured: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.city) { toast.error('Please select a city'); return; }
    setLoading(true);
    try {
      await eventApi.createEvent({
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
      });
      clearCache('events_');
      toast.success('Event created successfully!');
      navigate('/events');
    } catch (err: any) {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : err?.response?.data?.message || 'Failed to create event';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/events" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h2 className="text-3xl font-bold text-black">Create Event</h2>
          <p className="text-gray-600 mt-1">Schedule a new event</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Event Title *</label>
          <input
            name="title"
            type="text"
            required
            value={form.title}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
            placeholder="Event name"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
          <textarea
            name="description"
            required
            rows={3}
            value={form.description}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none"
            placeholder="Describe the event..."
          />
        </div>

        {/* City & Venue */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <select
                name="city"
                required
                value={form.city}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all appearance-none bg-white"
              >
                <option value="">Select city</option>
                {CITIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Venue *</label>
            <select
              name="venue_id"
              required
              value={form.venue_id}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all appearance-none bg-white"
            >
              <option value="">Select venue</option>
              {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              {venues.length === 0 && <option value="1">Default Venue</option>}
            </select>
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date & Time *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="start_time"
                type="datetime-local"
                required
                value={form.start_time}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date & Time *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="end_time"
                type="datetime-local"
                required
                value={form.end_time}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Capacity & Price */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Max Attendees *</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="max_attendees"
                type="number"
                required
                min="1"
                value={form.max_attendees}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Ticket Price (₦)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="ticket_price"
                type="number"
                min="0"
                value={form.ticket_price}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all"
                placeholder="0 = free"
              />
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Requirements</label>
          <textarea
            name="requirements"
            rows={2}
            value={form.requirements}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none"
            placeholder="Any special requirements..."
          />
        </div>

        {/* Featured */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            name="featured"
            type="checkbox"
            checked={form.featured}
            onChange={handleChange}
            className="w-5 h-5 rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
          />
          <span className="text-sm font-semibold text-gray-700">Feature this event on the homepage</span>
        </label>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:border-gray-300 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold py-3 rounded-xl transition-all"
          >
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEvent;
