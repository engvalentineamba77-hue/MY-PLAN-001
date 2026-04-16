import React, { useState, useMemo } from 'react';
import { cn } from '../../utils/cn';
import Card, { CardHeader, CardBody } from './Card';
import { useTalents, useEvents, useSponsors, usePhases, useFinance } from '../../hooks/useApi';

const AnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  const { data: talentsData } = useTalents();
  const { data: eventsData }  = useEvents();
  const { data: sponsorsData }= useSponsors();
  const { data: phasesData }  = usePhases();
  const { data: financeData } = useFinance();

  const completedPhases = (phasesData || []).filter((p: any) => p.status === 'completed').length;

  // Only count upcoming/ongoing events as "active"
  const activeEvents = (eventsData?.data || []).filter(
    (e: any) => e.status === 'upcoming' || e.status === 'ongoing'
  ).length;

  const verifiedTalents = (talentsData?.data || []).filter((t: any) => t.verified).length;

  const metrics = [
    { title: 'Total Talents',    value: talentsData?.data?.length ?? 0,       icon: 'fas fa-users',          color: 'bg-blue-500' },
    { title: 'Verified Talents', value: verifiedTalents,                       icon: 'fas fa-user-check',     color: 'bg-green-500' },
    { title: 'Active Events',    value: activeEvents,                          icon: 'fas fa-calendar-alt',   color: 'bg-yellow-500' },
    { title: 'Sponsors',         value: sponsorsData?.length ?? 0,              icon: 'fas fa-handshake',      color: 'bg-purple-500' },
    { title: 'Phases Completed', value: completedPhases,                       icon: 'fas fa-flag-checkered', color: 'bg-indigo-500' },
    { title: 'Savings Rate',     value: `${financeData?.savings_rate ?? 0}%`,  icon: 'fas fa-piggy-bank',     color: 'bg-pink-500' },
  ];

  // Build bar chart from real finance projections, scaled to time range
  const barData = useMemo(() => {
    const projections = financeData?.projections || [];
    const monthlySavings = financeData?.monthly_savings || 0;
    if (projections.length === 0 || monthlySavings === 0) {
      return [20, 35, 45, 55, 60, 70, 80, 90]; // fallback
    }
    const months = timeRange === '7d' ? 1 : timeRange === '30d' ? 3 : 6;
    const maxSavings = monthlySavings * months;
    // Generate monthly bars up to the selected range
    return Array.from({ length: 8 }, (_, i) => {
      const month = Math.ceil(((i + 1) / 8) * months);
      const proj = projections.find((p: any) => p.month === month);
      const val = proj ? proj.projected_savings : monthlySavings * month;
      return Math.min(100, Math.round((val / maxSavings) * 100));
    });
  }, [financeData, timeRange]);

  const rangeLabel = timeRange === '7d' ? 'Last 7 Days' : timeRange === '30d' ? 'Last 30 Days' : 'Last 90 Days';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-black">Analytics Dashboard</h2>
          <p className="text-gray-600 mt-1">{rangeLabel} — Platform performance overview</p>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-1">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                timeRange === range ? 'bg-white text-black shadow-sm' : 'text-gray-600 hover:text-black'
              )}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((m, i) => (
          <Card key={i} variant="elevated">
            <CardBody>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{m.title}</p>
                  <p className="text-2xl font-bold text-black">{m.value}</p>
                </div>
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', m.color)}>
                  <i className={cn('text-white text-xl', m.icon)}></i>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Finance + Phase Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated">
          <CardHeader><h3 className="text-lg font-bold text-black">Finance Overview</h3></CardHeader>
          <CardBody>
            <div className="space-y-4">
              {[
                { label: 'Monthly Income',   value: `₦${(financeData?.monthly_income   || 0).toLocaleString()}`, color: 'text-green-600' },
                { label: 'Monthly Expenses', value: `₦${(financeData?.monthly_expenses || 0).toLocaleString()}`, color: 'text-red-600'   },
                { label: 'Monthly Savings',  value: `₦${(financeData?.monthly_savings  || 0).toLocaleString()}`, color: 'text-yellow-600'},
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <span className="text-sm text-gray-600">{row.label}</span>
                  <span className={cn('font-bold', row.color)}>{row.value}</span>
                </div>
              ))}
              <div className="pt-2 space-y-3">
                {[
                  { label: 'Emergency Fund', pct: financeData?.emergency_fund?.percent ?? 0, color: 'bg-green-500' },
                  { label: 'Venue Fund',     pct: financeData?.venue_fund?.percent     ?? 0, color: 'bg-yellow-500' },
                ].map(({ label, pct, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium">{pct}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className={cn('h-2 rounded-full transition-all duration-500', color)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-black">Phase Progress</h3>
              <span className="text-xs text-gray-500">{completedPhases} of {(phasesData || []).length} complete</span>
            </div>
          </CardHeader>
          <CardBody>
            {(() => {
              const incomplete = (phasesData || []).filter((p: any) => p.status !== 'completed');
              const completed  = (phasesData || []).filter((p: any) => p.status === 'completed');

              return (
                <div className="space-y-4">
                  {/* Active phases */}
                  {incomplete.length === 0 ? (
                    <div className="text-center py-4">
                      <span className="text-2xl">🎉</span>
                      <p className="text-sm font-bold text-green-700 mt-1">All phases complete!</p>
                    </div>
                  ) : (
                    incomplete.map((phase: any) => {
                      const total = phase.deliverables?.length ?? 0;
                      const done  = phase.deliverables?.filter((d: any) => d.completed).length ?? 0;
                      const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
                      const pending = total - done;
                      const barColor = phase.status === 'in_progress' ? 'bg-yellow-500'
                                     : phase.status === 'blocked' ? 'bg-red-500' : 'bg-blue-400';
                      return (
                        <div key={phase.id}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-800 font-semibold truncate max-w-[180px]" title={phase.name}>
                              {phase.name}
                            </span>
                            <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                              {pending} pending
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className={cn('h-2 rounded-full transition-all duration-500', barColor)} style={{ width: `${pct}%` }} />
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">{done}/{total} deliverables</div>
                        </div>
                      );
                    })
                  )}

                  {/* Completed summary */}
                  {completed.length > 0 && (
                    <div className="pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-400 font-semibold uppercase mb-2">Completed</p>
                      <div className="flex flex-wrap gap-1.5">
                        {completed.map((p: any) => (
                          <span key={p.id} className="text-xs bg-green-50 border border-green-200 text-green-700 font-bold px-2 py-0.5 rounded-lg">
                            ✓ {p.name.split(':')[0].trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </CardBody>
        </Card>
      </div>

      {/* Savings Projection Chart */}
      <Card variant="elevated">
        <CardHeader>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-black">Savings Projection</h3>
            <span className="text-sm text-gray-500">{rangeLabel}</span>
          </div>
        </CardHeader>
        <CardBody>
          <div className="relative h-40 bg-gray-50 rounded-xl overflow-hidden px-4 pb-2 pt-4">
            <div className="absolute inset-0 flex items-end justify-around px-4 pb-3">
              {barData.map((height, i) => (
                <div key={i} className="flex flex-col items-center gap-1 flex-1 mx-0.5">
                  <div
                    className="w-full bg-gradient-to-t from-yellow-600 to-yellow-400 rounded-t transition-all duration-700"
                    style={{ height: `${Math.max(4, height)}%` }}
                    title={`${height}%`}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2 px-1">
            <span>Start</span>
            <span>
              Projected: ₦{(
                (financeData?.monthly_savings || 0) *
                (timeRange === '7d' ? 1 : timeRange === '30d' ? 3 : 6)
              ).toLocaleString()}
            </span>
            <span>{timeRange === '7d' ? '1 mo' : timeRange === '30d' ? '3 mo' : '6 mo'}</span>
          </div>
        </CardBody>
      </Card>

      {/* Talent breakdown */}
      <Card variant="elevated">
        <CardHeader><h3 className="text-lg font-bold text-black">Talent Breakdown</h3></CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {['music', 'comedy', 'dance', 'theater', 'spoken_word', 'other'].map((cat) => {
              const count = (talentsData?.data || []).filter((t: any) => t.category === cat).length;
              return (
                <div key={cat} className="bg-gray-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-black text-black">{count}</div>
                  <div className="text-xs text-gray-500 font-semibold uppercase mt-1 capitalize">
                    {cat.replace('_', ' ')}
                  </div>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;
