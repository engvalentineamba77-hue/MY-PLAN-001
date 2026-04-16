import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle, Clock, ArrowRight, Hammer, FileText, Calendar, TrendingUp } from 'lucide-react';
import { usePhase4Summary, useRevenueStreams } from '../hooks/useApi';
import { cn } from '../utils/cn';

const Phase4Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: summary, loading }   = usePhase4Summary();
  const { data: streamsData }        = useRevenueStreams();
  const streams = streamsData?.data || [];

  const activeStreams = streams.filter(s => s.status === 'active' || s.status === 'revenue_generating').length;
  const totalMonthly = streams.reduce((s, r) => s + Number(r.monthly_projection || 0), 0);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  if (!summary) return null;

  const gateChecks = [
    { label: '1+ Term sheet signed or negotiating',  met: summary.term_sheets.signed >= 1 || summary.term_sheets.negotiating >= 1, route: '/term-sheets' },
    { label: 'Renovation plan with 5+ milestones',   met: summary.renovation.total >= 5,                                           route: '/renovation'  },
    { label: 'Inaugural event scheduled',            met: summary.events.upcoming >= 1,                                            route: '/events'      },
    { label: 'Revenue streams implemented',          met: activeStreams >= 3,                                                       route: '/revenue-streams' },
  ];

  const gatesMet = gateChecks.filter(g => g.met).length;
  const allMet   = gatesMet === gateChecks.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Phase 4: Acquisition & Build-Out
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Venue acquisition, renovation, and inaugural events</p>
          <div className="flex items-center gap-3 mt-4">
            <div className={cn('flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold',
              allMet ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            )}>
              {allMet ? <CheckCircle size={16} /> : <Clock size={16} />}
              Gate 4: {gatesMet}/{gateChecks.length} requirements met
            </div>
            {allMet && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-green-500/20 text-green-400">
                <CheckCircle size={16} /> GATE 4 PASSED ✅
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gate 4 Passed Banner */}
      {allMet && (
        <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
            <CheckCircle size={28} className="text-white" />
          </div>
          <div>
            <h3 className="text-xl font-black text-green-800">Phase 4 Complete — Gate 4 Passed! 🎉</h3>
            <p className="text-green-700 text-sm mt-1">
              All 5 deliverables complete. Revenue streams are live with <strong>₦{(totalMonthly/1000000).toFixed(2)}M/month</strong> projected.
              Roar Arena is operational. Proceed to Phase 5: Governance & Scaling.
            </p>
          </div>
        </div>
      )}

      {/* Gate 4 Requirements */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-black text-black mb-4">Gate 4 Requirements</h2>
        <div className="space-y-3">
          {gateChecks.map(({ label, met, route }) => (
            <div key={label} onClick={() => navigate(route)}
              className="flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md"
              style={{ borderColor: met ? '#22c55e' : '#e5e7eb', background: met ? '#f0fdf4' : '#fafafa' }}>
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className={met ? 'text-green-500' : 'text-gray-300'} />
                <span className={cn('font-semibold', met ? 'text-green-700' : 'text-gray-700')}>{label}</span>
              </div>
              <ArrowRight size={16} className="text-gray-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Term Sheets',      value: summary.term_sheets.total,   icon: FileText,   color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'Signed/Negotiating',value: summary.term_sheets.signed + summary.term_sheets.negotiating, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Build Milestones', value: summary.renovation.total,    icon: Hammer,     color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { label: 'Events Planned',   value: summary.events.upcoming,     icon: Calendar,   color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={cn('rounded-2xl p-5 text-center', bg)}>
            <Icon size={24} className={cn('mx-auto mb-2', color)} />
            <div className={cn('text-3xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Revenue Streams Summary */}
      {streams.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-black text-xl flex items-center gap-2">
              <TrendingUp size={20} className="text-yellow-500" /> Revenue Streams
            </h3>
            <button onClick={() => navigate('/revenue-streams')}
              className="text-sm text-yellow-600 hover:text-yellow-700 font-semibold flex items-center gap-1">
              Manage <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {[
              { label: 'Active Streams',    value: `${activeStreams} / ${streams.length}`,                  color: 'text-green-600',  bg: 'bg-green-50'  },
              { label: 'Monthly Projected', value: `₦${(totalMonthly/1000000).toFixed(2)}M`,               color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { label: 'Annual Projected',  value: `₦${(streams.reduce((s,r) => s + Number(r.annual_projection||0), 0)/1000000).toFixed(0)}M`, color: 'text-blue-600', bg: 'bg-blue-50' },
            ].map(({ label, value, color, bg }) => (
              <div key={label} className={cn('rounded-xl p-4 text-center', bg)}>
                <div className={cn('text-2xl font-black', color)}>{value}</div>
                <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {streams.map(stream => (
              <div key={stream.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-2">
                  <div className={cn('w-2 h-2 rounded-full flex-shrink-0',
                    stream.status === 'revenue_generating' ? 'bg-green-500' :
                    stream.status === 'active' ? 'bg-yellow-500' : 'bg-gray-300'
                  )} />
                  <span className="text-sm font-semibold text-black">{stream.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">₦{(Number(stream.monthly_projection||0)/1000000).toFixed(2)}M/mo</span>
                  <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full',
                    stream.status === 'revenue_generating' ? 'bg-green-100 text-green-700' :
                    stream.status === 'active' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'
                  )}>
                    {stream.status === 'revenue_generating' ? 'Live' : stream.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Renovation Progress */}
      {summary.renovation.total > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-black text-xl">Build-Out Progress</h3>
            <button onClick={() => navigate('/renovation')}
              className="text-sm text-yellow-600 hover:text-yellow-700 font-semibold flex items-center gap-1">
              View All <ArrowRight size={14} />
            </button>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">{summary.renovation.completed} of {summary.renovation.total} milestones complete</span>
            <span className="font-bold text-black">{summary.renovation.progress_pct}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
            <div className="h-4 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-full transition-all duration-700"
              style={{ width: `${summary.renovation.progress_pct}%` }} />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>Est. Total Cost: ₦{summary.renovation.total_cost.toLocaleString()}</span>
            <span>{summary.renovation.in_progress} in progress</span>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Term Sheets',       desc: 'Acquisition agreements',       route: '/term-sheets',     icon: '📄' },
          { label: 'Renovation Plan',   desc: 'Build-out milestones',         route: '/renovation',      icon: '🏗️' },
          { label: 'Revenue Streams',   desc: 'Live revenue implementation',  route: '/revenue-streams', icon: '💰' },
          { label: 'Due Diligence',     desc: 'Acquisition checklist',        route: '/due-diligence',   icon: '🔍' },
        ].map(({ label, desc, route, icon }) => (
          <button key={label} onClick={() => navigate(route)}
            className="bg-white rounded-2xl shadow-lg p-5 text-left hover:shadow-xl hover:-translate-y-1 transition-all border-2 border-transparent hover:border-yellow-400">
            <div className="text-3xl mb-3">{icon}</div>
            <div className="font-black text-black">{label}</div>
            <div className="text-gray-500 text-sm mt-1">{desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Phase4Dashboard;
