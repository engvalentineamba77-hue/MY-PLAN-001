import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, MapPin, Landmark, CheckCircle, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import { usePhase3Summary } from '../hooks/useApi';
import { cn } from '../utils/cn';

const Phase3Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: summary, loading } = usePhase3Summary();

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
    </div>
  );

  if (!summary) return null;

  const gateChecks = [
    {
      label: `Emergency Fund ≥ ₦${summary.emergency_fund.target.toLocaleString()} (6 months)`,
      met: summary.emergency_fund.current >= summary.emergency_fund.target,
      route: '/finance/update',
    },
    {
      label: '1+ Financing pre-approved or approved',
      met: summary.financing.pre_approved + summary.financing.approved >= 1,
      route: '/financing',
    },
    {
      label: '2+ Venue sites shortlisted or acquired',
      met: summary.sites.shortlisted + summary.sites.acquired >= 2,
      route: '/venue-sites',
    },
  ];

  const gatesMet = gateChecks.filter(g => g.met).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Landmark className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Phase 3: Financial Readiness
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Build the financial foundation for venue acquisition</p>
          <div className="flex items-center gap-3 mt-4">
            <div className={cn('flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold',
              summary.gate3_ready ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            )}>
              {summary.gate3_ready ? <CheckCircle size={16} /> : <Clock size={16} />}
              Gate 3: {gatesMet}/3 requirements met
            </div>
          </div>
        </div>
      </div>

      {/* Gate 3 Requirements */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-black text-black mb-4">Gate 3 Requirements</h2>
        <div className="space-y-3">
          {gateChecks.map(({ label, met, route }) => (
            <div key={label}
              onClick={() => navigate(route)}
              className="flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md"
              style={{ borderColor: met ? '#22c55e' : '#e5e7eb', background: met ? '#f0fdf4' : '#fafafa' }}
            >
              <div className="flex items-center gap-3">
                {met
                  ? <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                  : <AlertCircle size={20} className="text-yellow-500 flex-shrink-0" />
                }
                <span className={cn('font-semibold', met ? 'text-green-700' : 'text-gray-700')}>{label}</span>
              </div>
              <ArrowRight size={16} className="text-gray-400" />
            </div>
          ))}
        </div>
      </div>

      {/* Fund Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            label:   'Emergency Fund',
            current: summary.emergency_fund.current,
            target:  summary.emergency_fund.target,
            percent: summary.emergency_fund.percent,
            months:  summary.emergency_fund.months_remaining,
            color:   'bg-green-500',
            icon:    '🛡️',
          },
          {
            label:   'Venue Fund',
            current: summary.venue_fund.current,
            target:  summary.venue_fund.target,
            percent: summary.venue_fund.percent,
            months:  summary.venue_fund.months_remaining,
            color:   'bg-yellow-500',
            icon:    '🏛️',
          },
        ].map(({ label, current, target, percent, months, color, icon }) => (
          <div key={label} className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => navigate('/finance/update')}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{icon}</span>
                <div>
                  <h3 className="font-black text-black text-lg">{label}</h3>
                  <p className="text-gray-500 text-sm">
                    ₦{current.toLocaleString()} / ₦{target.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-yellow-500">{percent}%</div>
                {months && <div className="text-xs text-gray-400">{months} months left</div>}
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-4">
              <div className={cn('h-4 rounded-full transition-all duration-700', color)}
                style={{ width: `${Math.min(percent, 100)}%` }} />
            </div>
            <div className="mt-2 text-xs text-gray-400">
              Monthly savings: ₦{summary.monthly_savings.toLocaleString()} · Click to update
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Sites Identified',  value: summary.sites.total,       icon: MapPin,     color: 'text-blue-600',   bg: 'bg-blue-50'   },
          { label: 'Sites Shortlisted', value: summary.sites.shortlisted, icon: CheckCircle,color: 'text-green-600',  bg: 'bg-green-50'  },
          { label: 'LOIs Submitted',    value: summary.financing.total,   icon: Landmark,   color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Pre-Approved',      value: summary.financing.pre_approved + summary.financing.approved, icon: TrendingUp, color: 'text-yellow-600', bg: 'bg-yellow-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={cn('rounded-2xl p-5 text-center', bg)}>
            <Icon size={24} className={cn('mx-auto mb-2', color)} />
            <div className={cn('text-3xl font-black', color)}>{value}</div>
            <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Scout Venue Sites',    desc: 'Add and track potential locations',  route: '/venue-sites',    icon: '📍' },
          { label: 'Track Financing',      desc: 'Manage LOIs and pre-approvals',      route: '/financing',      icon: '🏦' },
          { label: 'Update Financials',    desc: 'Update income, expenses, funds',     route: '/finance/update', icon: '💰' },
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

export default Phase3Dashboard;
