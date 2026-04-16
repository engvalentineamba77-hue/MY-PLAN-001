import React from 'react';
import { DollarSign, TrendingUp, Users, Zap, Target, BarChart2 } from 'lucide-react';
import { useFinance } from '../hooks/useApi';
import { useNavigate } from 'react-router-dom';
import { cn } from '../utils/cn';

const REVENUE_STREAMS = [
  { name: 'Event Ticketing',    pct: 40, color: 'bg-yellow-500',  icon: '🎟️', desc: 'Concert, comedy, theater, private events' },
  { name: 'Venue Rentals',      pct: 25, color: 'bg-blue-500',    icon: '🏛️', desc: 'Corporate events, weddings, product launches' },
  { name: 'Food & Beverage',    pct: 20, color: 'bg-green-500',   icon: '🍽️', desc: 'Concessions, restaurant, bar, catering' },
  { name: 'Sponsorships',       pct: 10, color: 'bg-purple-500',  icon: '🤝', desc: 'Naming rights, event sponsorships, brand partnerships' },
  { name: 'Digital Services',   pct: 5,  color: 'bg-pink-500',    icon: '📱', desc: 'Live streaming, ticketing fees, merchandise' },
];

const SUBSCRIPTION_TIERS = [
  {
    name: 'Basic',
    price: '₦5,000/mo',
    color: 'border-gray-200',
    badge: 'bg-gray-100 text-gray-700',
    features: ['Phase tracking', 'Financial overview', 'Document access', 'City analysis'],
  },
  {
    name: 'Professional',
    price: '₦15,000/mo',
    color: 'border-yellow-400',
    badge: 'bg-yellow-100 text-yellow-800',
    features: ['Everything in Basic', 'Talent management', 'Event creation', 'Sponsor management', 'Analytics dashboard'],
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '₦50,000/mo',
    color: 'border-purple-400',
    badge: 'bg-purple-100 text-purple-800',
    features: ['Everything in Professional', 'Admin panel', 'Revenue reports', 'Priority support', 'Custom integrations'],
  },
];

const PROJECTIONS = [
  { year: 'Year 1 (2026)', revenue: 4650000,  margin: 35, note: 'Consulting + Digital + Workshops' },
  { year: 'Year 2 (2027)', revenue: 10000000, margin: 40, note: '+ Platform subscriptions' },
  { year: 'Year 3 (2028)', revenue: 14000000, margin: 45, note: '+ Venue operations' },
  { year: 'Year 4 (2029)', revenue: 22000000, margin: 50, note: '+ Partnership revenue' },
];

const MonetizationPage: React.FC = () => {
  const { data: finance } = useFinance();
  const navigate = useNavigate();

  const totalRevenue = PROJECTIONS[PROJECTIONS.length - 1].revenue;
  const maxRevenue = totalRevenue;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Monetization Blueprint
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Revenue strategy for VALION STRATEGY & Roar Arena</p>
          <div className="flex gap-6 mt-4 text-sm">
            <span className="text-gray-400">Year 4 Target: <span className="text-yellow-400 font-semibold">₦22,000,000</span></span>
            <span className="text-gray-400">Profit Margin: <span className="text-yellow-400 font-semibold">50%</span></span>
          </div>
        </div>
      </div>

      {/* Current Finance Status */}
      {finance && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Monthly Income',   value: `₦${(finance.monthly_income || 0).toLocaleString()}`,   color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Monthly Expenses', value: `₦${(finance.monthly_expenses || 0).toLocaleString()}`, color: 'text-red-600',   bg: 'bg-red-50' },
            { label: 'Monthly Savings',  value: `₦${(finance.monthly_savings || 0).toLocaleString()}`,  color: 'text-yellow-600',bg: 'bg-yellow-50' },
            { label: 'Savings Rate',     value: `${finance.savings_rate || 0}%`,                        color: 'text-blue-600',  bg: 'bg-blue-50' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={cn('rounded-2xl p-5', bg)}>
              <div className="text-xs font-bold text-gray-500 uppercase mb-1">{label}</div>
              <div className={cn('text-2xl font-black', color)}>{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Revenue Streams */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-black text-black mb-6 flex items-center gap-2">
          <BarChart2 size={20} className="text-yellow-500" /> Revenue Streams
        </h2>
        <div className="space-y-4">
          {REVENUE_STREAMS.map(({ name, pct, color, icon, desc }) => (
            <div key={name}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{icon}</span>
                  <div>
                    <span className="font-semibold text-black text-sm">{name}</span>
                    <span className="text-gray-400 text-xs ml-2">{desc}</span>
                  </div>
                </div>
                <span className="font-black text-black">{pct}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className={cn('h-3 rounded-full transition-all duration-700', color)} style={{ width: `${pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Revenue Projections */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-black text-black mb-6 flex items-center gap-2">
          <TrendingUp size={20} className="text-yellow-500" /> Revenue Projections
        </h2>
        <div className="space-y-4">
          {PROJECTIONS.map(({ year, revenue, margin, note }) => (
            <div key={year} className="flex items-center gap-4">
              <div className="w-32 text-sm font-semibold text-gray-600 flex-shrink-0">{year}</div>
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">{note}</span>
                  <span className="font-black text-black">₦{revenue.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4">
                  <div
                    className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-4 rounded-full transition-all duration-700 flex items-center justify-end pr-2"
                    style={{ width: `${(revenue / maxRevenue) * 100}%` }}
                  >
                    <span className="text-black text-xs font-bold">{margin}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-4">Bar width = relative revenue. Number inside = profit margin.</p>
      </div>

      {/* Subscription Tiers */}
      <div>
        <h2 className="text-xl font-black text-black mb-4 flex items-center gap-2">
          <Users size={20} className="text-yellow-500" /> Platform Subscription Tiers
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SUBSCRIPTION_TIERS.map(({ name, price, color, badge, features, highlight }) => (
            <div key={name} className={cn(
              'bg-white rounded-2xl shadow-lg p-6 border-2 transition-all',
              color,
              highlight ? 'shadow-xl scale-105' : ''
            )}>
              {highlight && (
                <div className="text-center mb-3">
                  <span className="bg-yellow-500 text-black text-xs font-black px-3 py-1 rounded-full uppercase">Most Popular</span>
                </div>
              )}
              <div className="text-center mb-4">
                <span className={cn('px-3 py-1 rounded-full text-xs font-bold', badge)}>{name}</span>
                <div className="text-3xl font-black text-black mt-3">{price}</div>
              </div>
              <ul className="space-y-2">
                {features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                    <Zap size={14} className="text-yellow-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Fund Progress */}
      {finance && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-black text-black mb-4 flex items-center gap-2">
            <Target size={20} className="text-yellow-500" /> Fund Progress
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: 'Emergency Fund', current: finance.emergency_fund?.current || 0, target: finance.emergency_fund?.target || 500000, pct: finance.emergency_fund?.percent || 0, color: 'bg-green-500' },
              { label: 'Venue Fund',     current: finance.venue_fund?.current || 0,     target: finance.venue_fund?.target || 5000000,   pct: finance.venue_fund?.percent || 0,     color: 'bg-yellow-500' },
            ].map(({ label, current, target, pct, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-semibold text-black">{label}</span>
                  <span className="text-gray-500">₦{current.toLocaleString()} / ₦{target.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-4">
                  <div className={cn('h-4 rounded-full transition-all duration-700', color)} style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-gray-400 mt-1">{pct}% complete</p>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <button
              onClick={() => navigate('/finance/update')}
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors text-sm"
            >
              Update Financial Figures
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonetizationPage;
