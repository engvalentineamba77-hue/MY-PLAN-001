import React from 'react';
import { Ticket, Calendar, MapPin, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { paymentApi } from '../services/api';
import { cn } from '../utils/cn';
import { Link } from 'react-router-dom';

const STATUS_CONFIG: Record<string, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  confirmed: { icon: CheckCircle, color: 'text-green-600',  bg: 'bg-green-50',  label: 'Confirmed' },
  pending:   { icon: Clock,       color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Pending'   },
  cancelled: { icon: XCircle,     color: 'text-red-600',    bg: 'bg-red-50',    label: 'Cancelled' },
};

const MyTicketsPage: React.FC = () => {
  const { data, loading } = useApi<{ data: any[] }>(
    () => paymentApi.myTickets(), [], 'my_tickets'
  );
  const tickets = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-black">My Tickets</h2>
        <p className="text-gray-600 mt-1">All your event tickets and RSVPs</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Ticket size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium mb-4">No tickets yet.</p>
          <Link to="/events" className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors">
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tickets.map(ticket => {
            const cfg = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.pending;
            const StatusIcon = cfg.icon;
            return (
              <div key={ticket.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                {/* Event banner */}
                <div className="bg-gradient-to-br from-black to-gray-800 p-5">
                  <h3 className="font-black text-white text-lg">
                    {ticket.event?.title || `Event #${ticket.event_id}`}
                  </h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-300">
                    {ticket.event?.start_time && (
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(ticket.event.start_time).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    )}
                    {ticket.event?.city && (
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {ticket.event.city.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={cn('flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold', cfg.bg, cfg.color)}>
                      <StatusIcon size={14} />
                      {cfg.label}
                    </div>
                    <span className="text-xs text-gray-400">Ticket #{ticket.id}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xl font-black text-black">{ticket.quantity}</div>
                      <div className="text-xs text-gray-500 uppercase font-semibold">Qty</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xl font-black text-yellow-600">
                        {Number(ticket.total_price) === 0 ? 'Free' : `₦${Number(ticket.total_price).toLocaleString()}`}
                      </div>
                      <div className="text-xs text-gray-500 uppercase font-semibold">Paid</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xl font-black text-black">
                        {ticket.checked_in ? '✓' : '—'}
                      </div>
                      <div className="text-xs text-gray-500 uppercase font-semibold">Check-in</div>
                    </div>
                  </div>

                  {ticket.purchase_date && (
                    <p className="text-xs text-gray-400">
                      Purchased: {new Date(ticket.purchase_date).toLocaleDateString()}
                    </p>
                  )}

                  {ticket.event?.id && (
                    <Link to={`/events/${ticket.event.id}`}
                      className="block w-full text-center border border-gray-200 text-gray-700 font-semibold py-2 rounded-xl hover:border-yellow-400 transition-colors text-sm">
                      View Event
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTicketsPage;
