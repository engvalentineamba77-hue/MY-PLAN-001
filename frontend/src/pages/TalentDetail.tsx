import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Music, Phone, Globe, Star, Calendar, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTalent, useReviews } from '../hooks/useApi';
import { talentApi, reviewApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../utils/cn';

const TalentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: talent, loading, error } = useTalent(Number(id));
  const { data: reviewsData, refetch: refetchReviews } = useReviews('talent', Number(id));
  const [deleting, setDeleting] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const reviews = reviewsData?.data || [];
  const avgRating = reviewsData?.meta?.avg_rating ?? 0;

  const handleDelete = async () => {
    if (!talent) return;
    if (!confirm(`Delete ${talent.stage_name}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await talentApi.deleteTalent(talent.id);
      clearCache('talents_');
      toast.success('Talent deleted');
      navigate('/talents');
    } catch {
      toast.error('Failed to delete talent');
      setDeleting(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await reviewApi.createReview({
        reviewable_type: 'talent',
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

  if (error || !talent) return (
    <div className="text-center py-20">
      <p className="text-red-600 mb-4">{error || 'Talent not found'}</p>
      <Link to="/talents" className="text-yellow-600 hover:underline">← Back to Talents</Link>
    </div>
  );

  const canEdit = user?.role === 'admin' || user?.id === talent.user_id;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/talents" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <h2 className="text-2xl font-bold text-black">Talent Profile</h2>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button onClick={() => navigate(`/talents/${talent.id}/edit`)}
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

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-br from-black to-gray-800 p-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-black text-4xl font-black">{talent.stage_name?.charAt(0)?.toUpperCase()}</span>
            </div>
            <div>
              <h1 className="text-3xl font-black text-white mb-1">{talent.stage_name}</h1>
              <p className="text-yellow-400 font-semibold capitalize text-lg">{talent.category?.replace('_', ' ')}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className={cn('px-3 py-1 rounded-full text-xs font-bold',
                  talent.verified ? 'bg-green-500 text-white' : 'bg-gray-600 text-gray-200'
                )}>
                  {talent.verified ? '✓ Verified' : 'Pending Verification'}
                </span>
                {talent.rating > 0 && (
                  <span className="flex items-center gap-1 text-yellow-400 text-sm font-semibold">
                    <Star size={14} fill="currentColor" /> {talent.rating}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {talent.bio && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Bio</h3>
              <p className="text-gray-700 leading-relaxed">{talent.bio}</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Events',       value: talent.events_count ?? 0,                                                    icon: Calendar },
              { label: 'Followers',    value: (talent.followers_count ?? 0).toLocaleString(),                              icon: Globe },
              { label: 'Booking Rate', value: talent.booking_rate ? `₦${Number(talent.booking_rate).toLocaleString()}` : 'N/A', icon: Music },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
                <Icon size={20} className="text-yellow-500 mx-auto mb-2" />
                <div className="text-xl font-black text-black">{value}</div>
                <div className="text-xs text-gray-500 font-semibold uppercase">{label}</div>
              </div>
            ))}
          </div>

          {talent.phone && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Contact</h3>
              <div className="flex items-center gap-2 text-gray-700">
                <Phone size={16} className="text-gray-400" />
                <span>{talent.phone}</span>
              </div>
            </div>
          )}

          {(talent.youtube_url || talent.instagram_url || talent.twitter_url) && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Social Links</h3>
              <div className="flex flex-wrap gap-3">
                {talent.youtube_url && (
                  <a href={talent.youtube_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors">
                    <i className="fab fa-youtube" /> YouTube
                  </a>
                )}
                {talent.instagram_url && (
                  <a href={talent.instagram_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-pink-50 text-pink-600 rounded-xl text-sm font-semibold hover:bg-pink-100 transition-colors">
                    <i className="fab fa-instagram" /> Instagram
                  </a>
                )}
                {talent.twitter_url && (
                  <a href={talent.twitter_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-100 transition-colors">
                    <i className="fab fa-twitter" /> Twitter/X
                  </a>
                )}
              </div>
            </div>
          )}

          {talent.availability && talent.availability.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Availability</h3>
              <div className="flex flex-wrap gap-2">
                {talent.availability.map((day: string) => (
                  <span key={day} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium capitalize">{day}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="bg-white rounded-2xl shadow-lg p-6 space-y-5">
        <h3 className="text-lg font-bold text-black flex items-center gap-2">
          <Star size={18} className="text-yellow-500" />
          Reviews
          {reviews.length > 0 && (
            <span className="text-sm text-gray-500 font-normal ml-1">({reviews.length}) · {avgRating} avg</span>
          )}
        </h3>

        {user && (
          <form onSubmit={handleSubmitReview} className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="text-sm font-semibold text-gray-700">Leave a review</div>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(star => (
                <button key={star} type="button" onClick={() => setReviewRating(star)}>
                  <Star size={22} className={cn('transition-colors', star <= reviewRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />
                </button>
              ))}
              <span className="text-sm text-gray-500 ml-2 self-center">{reviewRating}/5</span>
            </div>
            <textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)}
              rows={2} placeholder="Share your experience (optional)..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-yellow-500 resize-none" />
            <button type="submit" disabled={submittingReview}
              className="bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-bold px-4 py-2 rounded-xl text-sm transition-colors">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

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
    </div>
  );
};

export default TalentDetail;
