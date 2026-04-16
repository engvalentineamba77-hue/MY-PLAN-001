import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Globe, DollarSign, Calendar, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSponsor } from '../hooks/useApi';
import { sponsorApi } from '../services/api';
import { clearCache } from '../hooks/useApi';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../utils/cn';

const LEVEL_STYLES: Record<string, string> = {
  platinum: 'bg-purple-100 text-purple-800 border-purple-200',
  gold:     'bg-yellow-100 text-yellow-800 border-yellow-200',
  silver:   'bg-gray-100 text-gray-700 border-gray-200',
  bronze:   'bg-orange-100 text-orange-800 border-orange-200',
};

const SponsorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: sponsor, loading, error } = useSponsor(Number(id));
  const [deleting, setDeleting] = React.useState(false);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  if (error || !sponsor) return (
    <div className="text-center py-20">
      <p className="text-red-600 mb-4">{error || 'Sponsor not found'}</p>
      <Link to="/sponsors" className="text-yellow-600 hover:underline">← Back to Sponsors</Link>
    </div>
  );

  const canEdit = user?.role === 'admin';

  const handleDelete = async () => {
    if (!sponsor) return;
    if (!confirm(`Delete ${sponsor.company_name}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await sponsorApi.deleteSponsor(sponsor.id);
      clearCache('sponsors_');
      toast.success('Sponsor deleted');
      navigate('/sponsors');
    } catch {
      toast.error('Failed to delete sponsor');
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/sponsors" className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <h2 className="text-2xl font-bold text-black">Sponsor Details</h2>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/sponsors/${sponsor.id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-semibold hover:border-yellow-500 transition-all"
            >
              <Edit2 size={16} /> Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 border-2 border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 transition-all disabled:opacity-50"
            >
              <Trash2 size={16} /> {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Hero */}
        <div className="bg-gradient-to-br from-black to-gray-800 p-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl flex items-center justify-center flex-shrink-0">
              <i className="fas fa-building text-black text-3xl" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white mb-2">{sponsor.company_name}</h1>
              <span className={cn('px-3 py-1 rounded-full text-sm font-bold border capitalize', LEVEL_STYLES[sponsor.sponsorship_level] || 'bg-gray-100 text-gray-700')}>
                {sponsor.sponsorship_level} Sponsor
              </span>
              <div className="flex items-center gap-2 mt-2">
                <div className={cn('w-2 h-2 rounded-full', sponsor.active ? 'bg-green-400' : 'bg-gray-400')} />
                <span className="text-gray-300 text-sm">{sponsor.active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Description */}
          {sponsor.description && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">About</h3>
              <p className="text-gray-700 leading-relaxed">{sponsor.description}</p>
            </div>
          )}

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Contact</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-700">
                <Mail size={16} className="text-gray-400 flex-shrink-0" />
                <a href={`mailto:${sponsor.contact_email}`} className="hover:text-yellow-600 transition-colors">
                  {sponsor.contact_email}
                </a>
              </div>
              {sponsor.contact_phone && (
                <div className="flex items-center gap-3 text-gray-700">
                  <Phone size={16} className="text-gray-400 flex-shrink-0" />
                  <span>{sponsor.contact_phone}</span>
                </div>
              )}
              {sponsor.website && (
                <div className="flex items-center gap-3 text-gray-700">
                  <Globe size={16} className="text-gray-400 flex-shrink-0" />
                  <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="hover:text-yellow-600 transition-colors">
                    {sponsor.website}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Financials */}
          {sponsor.sponsorship_amount && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Sponsorship Value</h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                <DollarSign size={24} className="text-yellow-600" />
                <div>
                  <div className="text-2xl font-black text-yellow-700">
                    ₦{Number(sponsor.sponsorship_amount).toLocaleString()}
                  </div>
                  <div className="text-xs text-yellow-600 font-semibold uppercase">Total Sponsorship Amount</div>
                </div>
              </div>
            </div>
          )}

          {/* Contract Dates */}
          {(sponsor.contract_start || sponsor.contract_end) && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Contract Period</h3>
              <div className="grid grid-cols-2 gap-4">
                {sponsor.contract_start && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <Calendar size={16} className="text-gray-400 mb-2" />
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Start Date</div>
                    <div className="font-bold text-black">{new Date(sponsor.contract_start).toLocaleDateString()}</div>
                  </div>
                )}
                {sponsor.contract_end && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <Calendar size={16} className="text-gray-400 mb-2" />
                    <div className="text-xs text-gray-500 font-semibold uppercase mb-1">End Date</div>
                    <div className="font-bold text-black">{new Date(sponsor.contract_end).toLocaleDateString()}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Benefits */}
          {sponsor.benefits && sponsor.benefits.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Benefits</h3>
              <ul className="space-y-2">
                {sponsor.benefits.map((benefit: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-gray-700">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full flex-shrink-0" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SponsorDetail;
