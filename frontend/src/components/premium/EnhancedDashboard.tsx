import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../utils/cn';
import Button from './Button';
import { useTalents, useEvents, usePhases, useFinance, usePhase4Summary, usePhase5Summary } from '../../hooks/useApi';
import { useAuth } from '../../contexts/AuthContext';

const EnhancedDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: talentsData } = useTalents();
  const { data: eventsData }  = useEvents();
  const { data: phasesData }  = usePhases();
  const { data: financeData } = useFinance();
  const { data: p4 }          = usePhase4Summary();
  const { data: p5 }          = usePhase5Summary();

  const completedPhases = useMemo(() =>
    (phasesData || []).filter((p: any) => p.status === 'completed').length,
  [phasesData]);

  const activePhases = useMemo(() =>
    (phasesData || []).filter((p: any) => p.status === 'in_progress').length,
  [phasesData]);

  const upcomingEvents = useMemo(() =>
    (eventsData?.data || []).filter((e: any) => e.status === 'upcoming' || e.status === 'ongoing'),
  [eventsData]);

  const recentTalents = useMemo(() =>
    [...(talentsData?.data || [])].sort((a: any, b: any) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ).slice(0, 3),
  [talentsData]);

  const recentEvents = useMemo(() =>
    [...(eventsData?.data || [])].sort((a: any, b: any) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ).slice(0, 3),
  [eventsData]);

  const metrics = [
    {
      id: 'talents',
      title: 'Active Talents',
      value: talentsData?.data?.length ?? 0,
      sub: `${(talentsData?.data || []).filter((t: any) => t.verified).length} verified`,
      icon: 'fas fa-users',
      route: '/talents',
    },
    {
      id: 'events',
      title: 'Upcoming Events',
      value: upcomingEvents.length,
      sub: `${eventsData?.data?.length ?? 0} total`,
      icon: 'fas fa-calendar-alt',
      route: '/events',
    },
    {
      id: 'phases',
      title: 'Phases Complete',
      value: completedPhases,
      sub: activePhases > 0 ? `${activePhases} active` : 'All done! 🎉',
      icon: 'fas fa-road',
      route: '/phases',
    },
    {
      id: 'income',
      title: 'Monthly Income',
      value: financeData ? `₦${(financeData.monthly_income || 0).toLocaleString()}` : '₦0',
      sub: `${financeData?.savings_rate ?? 0}% savings rate`,
      icon: 'fas fa-chart-line',
      route: '/finance',
    },
    {
      id: 'emergency',
      title: 'Emergency Fund',
      value: financeData ? `${financeData.emergency_fund?.percent ?? 0}%` : '0%',
      sub: `₦${(financeData?.emergency_fund?.current || 0).toLocaleString()} saved`,
      icon: 'fas fa-shield-alt',
      route: '/finance',
    },
    {
      id: 'venue',
      title: 'Venue Fund',
      value: financeData ? `${financeData.venue_fund?.percent ?? 0}%` : '0%',
      sub: `₦${(financeData?.venue_fund?.current || 0).toLocaleString()} of ₦${(financeData?.venue_fund?.target || 15000000).toLocaleString()}`,
      icon: 'fas fa-piggy-bank',
      route: '/venue-fund',
    },
  ];

  const quickActions = [
    { label: 'Add Talent',       icon: 'fas fa-user-plus',      route: '/talents/add',    color: 'bg-yellow-500 text-black' },
    { label: 'Create Event',     icon: 'fas fa-calendar-plus',  route: '/events/add',     color: 'bg-black text-white' },
    { label: 'Add Sponsor',      icon: 'fas fa-handshake',      route: '/sponsors/add',   color: 'bg-gray-800 text-white' },
    { label: 'Update Finance',   icon: 'fas fa-edit',           route: '/finance/update', color: 'bg-green-600 text-white' },
    { label: 'Life OS',          icon: 'fas fa-sun',            route: '/life-os',        color: 'bg-orange-500 text-white' },
    { label: 'Trading',          icon: 'fas fa-chart-line',     route: '/trading-journal',color: 'bg-blue-600 text-white' },
    { label: 'Career',           icon: 'fas fa-anchor',         route: '/career-tracker', color: 'bg-purple-600 text-white' },
    { label: 'Export Data',      icon: 'fas fa-download',       route: '/export',         color: 'bg-indigo-500 text-white' },
  ];

  // Phase gate status summary
  const gateStatus = [
    { phase: 'Phase 3', label: 'Financial Readiness', status: 'completed', pct: 100, route: '/phase3' },
    {
      phase: 'Phase 4',
      label: 'Acquisition & Build-Out',
      status: p4?.gate4_ready ? 'completed' : 'in_progress',
      pct: p4 ? Math.round(((p4.renovation?.completed ?? 0) / Math.max(p4.renovation?.total ?? 1, 1)) * 100) : 0,
      route: '/phase4',
    },
    {
      phase: 'Phase 5',
      label: 'Governance & Scaling',
      status: p5?.gate5_ready ? 'completed' : 'in_progress',
      pct: p5 ? Math.round(((p5.governance?.approved ?? 0) / Math.max(p5.governance?.total ?? 1, 1)) * 100) : 0,
      route: '/phase5',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in" role="main">

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8 shadow-2xl transition-all duration-500">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-yellow-500 rounded-full filter blur-2xl opacity-5" />
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 mb-2">
                VALION LIFE STRATEGY
              </h1>
              <p className="text-gray-300 text-lg max-w-2xl">
                A one-page command center for your 10-year growth plan. Track phase gates, revenue streams, talent, and events with clarity.
              </p>
              {user && (
                <p className="text-yellow-400 text-sm font-semibold mt-3">
                  Welcome back, {user.name}! Let’s keep your next milestone moving forward.
                </p>
              )}
            </div>
            <div className="hidden md:flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-full">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-400 font-semibold text-sm">System Active</span>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {metrics.map((m) => (
              <div key={m.id}
                onClick={() => navigate(m.route)}
                className="bg-gray-800/60 border border-yellow-500/30 rounded-2xl p-4 hover:border-yellow-400 hover:bg-gray-800 transition-all cursor-pointer group">
                <div className="w-9 h-9 bg-yellow-500/20 rounded-xl flex items-center justify-center mb-3 group-hover:bg-yellow-500/30 transition-colors">
                  <i className={`${m.icon} text-yellow-400 text-sm`} />
                </div>
                <div className="text-2xl font-black text-yellow-400 leading-none mb-1">{m.value}</div>
                <div className="text-white text-xs font-semibold">{m.title}</div>
                <div className="text-gray-400 text-xs mt-0.5">{m.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="bg-white rounded-3xl border-2 border-gray-100 p-6 shadow-sm">
        <h2 className="text-xl font-black text-black mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {quickActions.map(({ label, icon, route, color }) => (
            <button key={label} onClick={() => navigate(route)}
              className={cn('flex flex-col items-center gap-2 p-3 rounded-2xl font-bold text-xs transition-all hover:scale-105 hover:shadow-md', color)}>
              <i className={`${icon} text-lg`} />
              <span className="text-center leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Phase Gate Status + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Phase Gate Status */}
        <section className="bg-white rounded-3xl border-2 border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-black">Phase Progress</h2>
            <button onClick={() => navigate('/phases')}
              className="text-xs text-yellow-600 font-bold hover:underline">View All →</button>
          </div>

          {/* Active / in-progress phases — shown prominently */}
          {(() => {
            const activePhases = (phasesData || []).filter((p: any) => p.status !== 'completed');
            const completedCount = (phasesData || []).filter((p: any) => p.status === 'completed').length;

            return (
              <>
                {activePhases.length === 0 ? (
                  <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
                    <span className="text-2xl">🎉</span>
                    <div>
                      <p className="font-black text-green-800">All Phases Complete!</p>
                      <p className="text-xs text-green-600">Every phase gate has been passed.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activePhases.map((phase: any) => {
                      const total = phase.deliverables?.length ?? 0;
                      const done  = phase.deliverables?.filter((d: any) => d.completed).length ?? 0;
                      const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
                      const pending = total - done;
                      const isInProgress = phase.status === 'in_progress';
                      const barColor = isInProgress ? 'bg-yellow-500' : 'bg-blue-400';
                      const badge = isInProgress
                        ? 'bg-yellow-100 text-yellow-700'
                        : phase.status === 'blocked'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700';
                      return (
                        <div key={phase.id}
                          onClick={() => navigate('/phases')}
                          className="cursor-pointer hover:bg-gray-50 rounded-xl p-3 transition-colors border border-gray-100">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-black truncate max-w-[180px]">{phase.name}</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', badge)}>
                                {pending} pending
                              </span>
                              <span className="text-xs text-gray-500">{done}/{total}</span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2.5">
                            <div className={cn('h-2.5 rounded-full transition-all', barColor)} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Completed phases — compact strip */}
                {completedCount > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase mb-2">Completed</p>
                    <div className="flex flex-wrap gap-2">
                      {(phasesData || [])
                        .filter((p: any) => p.status === 'completed')
                        .map((p: any) => (
                          <span key={p.id} className="flex items-center gap-1 bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-2 py-1 rounded-lg">
                            <span className="text-green-500">✓</span>
                            {p.name.split(':')[0].trim()}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* Phase 3-5 quick links — only show non-completed */}
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-2">
            {gateStatus
              .filter(g => g.status !== 'completed')
              .concat(gateStatus.filter(g => g.status === 'completed').slice(0, 1))
              .slice(0, 3)
              .map(({ phase, label, status, route }) => (
                <button key={phase} onClick={() => navigate(route)}
                  className={cn('text-center p-3 rounded-xl border-2 transition-all hover:shadow-sm text-xs font-bold',
                    status === 'completed' ? 'border-green-200 bg-green-50 text-green-700' : 'border-yellow-200 bg-yellow-50 text-yellow-700'
                  )}>
                  <div className="text-lg mb-1">{status === 'completed' ? '✅' : '🔄'}</div>
                  <div>{phase}</div>
                  <div className="font-normal text-gray-500 mt-0.5 leading-tight">{label}</div>
                </button>
              ))}
          </div>
        </section>

        {/* Recent Activity — real data */}
        <section className="bg-white rounded-3xl border-2 border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-black">Recent Activity</h2>
          </div>

          <div className="space-y-2">
            {/* Recent talents */}
            {recentTalents.map((t: any) => (
              <div key={`t-${t.id}`}
                onClick={() => navigate(`/talents/${t.id}`)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="w-9 h-9 bg-yellow-500 rounded-full flex items-center justify-center text-black font-black text-sm flex-shrink-0">
                  {t.stage_name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-black truncate">{t.stage_name}</div>
                  <div className="text-xs text-gray-500 capitalize">{t.category?.replace('_', ' ')} · {t.verified ? '✓ Verified' : 'Pending'}</div>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">Talent</span>
              </div>
            ))}

            {/* Recent events */}
            {recentEvents.map((e: any) => (
              <div key={`e-${e.id}`}
                onClick={() => navigate(`/events/${e.id}`)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="w-9 h-9 bg-black rounded-full flex items-center justify-center text-yellow-500 flex-shrink-0">
                  <i className="fas fa-calendar-alt text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-black truncate">{e.title}</div>
                  <div className="text-xs text-gray-500 capitalize">
                    {e.city?.replace(/_/g, ' ')} · {e.status}
                  </div>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">Event</span>
              </div>
            ))}

            {recentTalents.length === 0 && recentEvents.length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                No recent activity yet. Start by adding a talent or event.
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/talents')}>
              <i className="fas fa-users mr-1" /> Talents
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/events')}>
              <i className="fas fa-calendar mr-1" /> Events
            </Button>
          </div>
        </section>
      </div>

      {/* Finance Summary */}
      <section className="bg-gradient-to-br from-black to-gray-900 rounded-3xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black">Finance Overview</h2>
          <button onClick={() => navigate('/finance/update')}
            className="text-xs bg-yellow-500 text-black font-bold px-3 py-1.5 rounded-lg hover:bg-yellow-400 transition-colors">
            Update Figures
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {[
            { label: 'Monthly Income',   value: `₦${(financeData?.monthly_income   || 0).toLocaleString()}`, color: 'text-green-400' },
            { label: 'Monthly Expenses', value: `₦${(financeData?.monthly_expenses || 0).toLocaleString()}`, color: 'text-red-400'   },
            { label: 'Monthly Savings',  value: `₦${(financeData?.monthly_savings  || 0).toLocaleString()}`, color: 'text-yellow-400'},
            { label: 'Savings Rate',     value: `${financeData?.savings_rate ?? 0}%`,                        color: 'text-blue-400'  },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white/10 rounded-xl p-4">
              <div className="text-xs text-gray-400 uppercase font-semibold mb-1">{label}</div>
              <div className={cn('text-2xl font-black', color)}>{value}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: 'Emergency Fund', current: financeData?.emergency_fund?.current || 0, target: financeData?.emergency_fund?.target || 1380000, pct: financeData?.emergency_fund?.percent || 0, color: 'bg-green-500' },
            { label: 'Venue Fund',     current: financeData?.venue_fund?.current     || 0, target: financeData?.venue_fund?.target     || 15000000, pct: financeData?.venue_fund?.percent     || 0, color: 'bg-yellow-500' },
          ].map(({ label, current, target, pct, color }) => (
            <div key={label} className="bg-white/10 rounded-xl p-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300 font-semibold">{label}</span>
                <span className="text-white font-black">{pct}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 mb-1">
                <div className={cn('h-3 rounded-full transition-all', color)} style={{ width: `${Math.min(pct, 100)}%` }} />
              </div>
              <div className="text-xs text-gray-400">
                ₦{current.toLocaleString()} / ₦{target.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <section className="bg-white rounded-3xl border-2 border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-black">Upcoming Events</h2>
            <button onClick={() => navigate('/events')}
              className="text-xs text-yellow-600 font-bold hover:underline">View All →</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingEvents.slice(0, 3).map((e: any) => (
              <div key={e.id}
                onClick={() => navigate(`/events/${e.id}`)}
                className="bg-gray-50 rounded-2xl p-4 cursor-pointer hover:bg-yellow-50 hover:border-yellow-200 border-2 border-transparent transition-all">
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn('px-2 py-0.5 rounded-full text-xs font-bold capitalize',
                    e.status === 'upcoming' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  )}>{e.status}</span>
                  {e.featured && <span className="text-xs text-yellow-600 font-bold">⭐ Featured</span>}
                </div>
                <h3 className="font-black text-black text-sm mb-1 line-clamp-1">{e.title}</h3>
                <div className="text-xs text-gray-500">
                  {e.start_time ? new Date(e.start_time).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}
                </div>
                <div className="text-xs text-gray-500 capitalize mt-0.5">{e.city?.replace(/_/g, ' ')}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">{e.current_attendees}/{e.max_attendees} attending</span>
                  <span className="text-xs font-bold text-yellow-600">
                    {e.ticket_price ? `₦${Number(e.ticket_price).toLocaleString()}` : 'Free'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default EnhancedDashboard;
