import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, DollarSign, Edit2, Trash2, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEvent, useReviews } from '../hooks/useApi';
import { eventApi, reviewApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../utils/cn';
import TicketBooking from '../components/TicketBooking';

const STATUS_STYLES: Record<string, string> = {
  upcoming:  'bg-blue-100 text-blue-800',
  ongoing:   'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
};

const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: event, loading, error } = useEvent(Number(id));
  const { data: reviewsData, refetch: refetchReviews } = useReviews('event', Number(id));
  const [deleting, setDeleting] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);

  const reviews = reviewsData?.data || [];
  const avgRating = reviewsData?.meta?.avg_rating ?? 0;

  const handleDelete = async () => {
    if (!event) return;
    if (!confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await eventApi.deleteEvent(event.id);
      clearCache('events_');
      toast.success('Event deleted');
      navigate('/events');
    } catch {
      toast.error('Failed to delete event');
      setDeleting(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await reviewApi.createReview({
        reviewable_type: 'event',
        reviewable_id: Number(id),
        rating: reviewRating,
        comment: reviewComment || undefined,
      });
      toast.success('Review submitted!');
      setReviewComment('');
      setReviewRating(5);
      refetchReviews();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  if (error || !event) return (
    <div className="text-center py-20">
      <p className="text-red-600 mb-4">{error || 'Event not found'}</p>
      <Link to="/events" className="text-yellow-600 hover:underline">← Back to Events</Link>
    </div>
  );

  const canEdit = user?.role === 'admin' || user?.id === event.organizer_id;
  const fillPct = event.max_attendees > 0
    ? Math.round((event.current_attendees / event.max_attendees) * 100)
    : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/events" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <h2 className="text-2xl font-bold text-black">Event Details</h2>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button onClick={() => navigate(`/events/${event.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-semibold hover:border-yellow-500 transition-all">
              <Edit2 size={16} /> Edit
            </button>
            <button onClick={handleDelete} disabled={deleting}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 border-2 border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-all disabled:opacity-50">
              <Trash2 size={16} /> {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      {/* Hero */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-br from-black to-gray-800 p-8">
          <div className="flex items-center gap-3 mb-3">
            <span className={cn('px-3 py-1 rounded-full text-xs font-bold capitalize', STATUS_STYLES[event.status] || 'bg-gray-100 text-gray-700')}>
              {event.status}
            </span>
            {event.featured && (
              <span className="px-3 py-1 bg-yellow-500 text-black rounded-full text-xs font-bold">⭐ Featured</span>
            )}
          </div>
          <h1 className="text-3xl font-black text-white mb-2">{event.title}</h1>
          <p className="text-gray-300 leading-relaxed">{event.description}</p>
          {/* Ticket CTA */}
          {event.status === 'upcoming' && !canEdit && user && (
            <button
              onClick={() => setShowTicketModal(true)}
              className="mt-4 inline-flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-black px-6 py-3 rounded-xl transition-colors"
            >
              {event.ticket_price ? `Buy Ticket — ₦${Number(event.ticket_price).toLocaleString()}` : 'RSVP — Free'}
            </button>
          )}
        </div>

        <div className="p-8 space-y-6">
          {/* Key Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Calendar,   label: 'Start',    value: event.start_time ? new Date(event.start_time).toLocaleString() : 'TBD' },
              { icon: MapPin,     label: 'City',     value: event.city?.replace(/_/g, ' ') || 'TBD' },
              { icon: Users,      label: 'Capacity', value: `${event.current_attendees}/${event.max_attendees}` },
              { icon: DollarSign, label: 'Ticket',   value: event.ticket_price ? `₦${Number(event.ticket_price).toLocaleString()}` : 'Free' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-4">
                <Icon size={18} className="text-yellow-500 mb-2" />
                <div className="text-xs text-gray-500 font-semibold uppercase mb-1">{label}</div>
                <div className="text-sm font-bold text-black">{value}</div>
              </div>
            ))}
          </div>

          {/* Attendance bar */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600 font-medium">Attendance</span>
              <span className="font-bold text-black">{fillPct}% filled</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className={cn('h-3 rounded-full transition-all',
                fillPct >= 90 ? 'bg-red-500' : fillPct >= 70 ? 'bg-yellow-500' : 'bg-green-500'
              )} style={{ width: `${fillPct}%` }} />
            </div>
          </div>

          {/* Venue */}
          {event.venue && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Venue</h3>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="font-bold text-black">{event.venue.name}</div>
                <div className="text-sm text-gray-600 mt-1">{event.venue.address}</div>
                <div className="text-sm text-gray-500 mt-1">Capacity: {event.venue.capacity?.toLocaleString()}</div>
              </div>
            </div>
          )}

          {/* Talents */}
          {event.talents && event.talents.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Performing Talents</h3>
              <div className="flex flex-wrap gap-3">
                {event.talents.map((t: any) => (
                  <Link key={t.id} to={`/talents/${t.id}`}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-xl text-sm font-semibold text-yellow-800 hover:bg-yellow-100 transition-colors">
                    <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-black text-xs font-black">
                      {t.stage_name?.charAt(0)}
                    </div>
                    {t.stage_name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Requirements */}
          {event.requirements && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Requirements</h3>
              <p className="text-gray-700 bg-gray-50 rounded-xl p-4">{event.requirements}</p>
            </div>
          )}

          {/* Financials */}
          {(event.revenue > 0 || event.costs > 0) && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Financials</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Revenue', value: `₦${Number(event.revenue).toLocaleString()}`,                                    color: 'text-green-600' },
                  { label: 'Costs',   value: `₦${Number(event.costs).toLocaleString()}`,                                      color: 'text-red-600'   },
                  { label: 'Profit',  value: `₦${(Number(event.revenue) - Number(event.costs)).toLocaleString()}`,            color: 'text-yellow-600'},
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
                    <div className={cn('text-xl font-black', color)}>{value}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <Star size={18} className="text-yellow-500" />
            Reviews
            {reviews.length > 0 && (
              <span className="text-sm text-gray-500 font-normal ml-1">
                ({reviews.length}) · {avgRating} avg
              </span>
            )}
          </h3>
        </div>

        {/* Submit review form */}
        {user && (
          <form onSubmit={handleSubmitReview} className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="text-sm font-semibold text-gray-700">Leave a review</div>
            {/* Star rating */}
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} type="button" onClick={() => setReviewRating(star)}>
                  <Star size={22} className={cn('transition-colors', star <= reviewRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />
                </button>
              ))}
              <span className="text-sm text-gray-500 ml-2 self-center">{reviewRating}/5</span>
            </div>
            <textarea
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              rows={2}
              placeholder="Share your experience (optional)..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-yellow-500 resize-none"
            />
            <button type="submit" disabled={submittingReview}
              className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold px-4 py-2 rounded-xl text-sm transition-colors">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {/* Review list */}
        {reviews.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((review: any) => (
              <div key={review.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-yellow-500 rounded-full flex items-center justify-center text-black text-xs font-black">
                      {review.reviewer_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="font-semibold text-black text-sm">{review.reviewer_name || 'User'}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={14} className={cn(s <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200')} />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="text-gray-600 text-sm">{review.comment}</p>}
                <p className="text-xs text-gray-400 mt-1">{new Date(review.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticket Booking Modal */}
      {showTicketModal && event && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <TicketBooking
              event={event}
              onSuccess={() => { clearCache('events_'); }}
              onClose={() => setShowTicketModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetail;
