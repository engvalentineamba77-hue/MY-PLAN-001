import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, ArrowRight } from 'lucide-react';
import { useFinance } from '../hooks/useApi';
import { cn } from '../utils/cn';

const MILESTONES = [
  { month: 6,  label: 'Month 6',  target: 1320000,  note: 'Emergency fund fully established' },
  { month: 12, label: 'Year 1',   target: 2640000,  note: 'First investor meeting' },
  { month: 24, label: 'Year 2',   target: 5280000,  note: 'Site LOI deposit ready' },
  { month: 36, label: 'Year 3',   target: 7920000,  note: 'Financing pre-approval secured' },
  { month: 48, label: 'Year 4',   target: 10560000, note: 'Site acquisition ready' },
  { month: 62, label: 'Month 62', target: 15000000, note: '🎯 Venue Fund Target Reached' },
];

const ACCELERATORS = [
  { name: 'Event Revenue (20% to fund)',  monthly: 360000,  note: 'Based on 2 events/month @ ₦1.8M avg' },
  { name: 'Consulting Income',            monthly: 150000,  note: '2 clients @ ₦75k/month' },
  { name: 'Platform Subscriptions',       monthly: 300000,  note: '1,000 users @ ₦300/month avg' },
  { name: 'Sponsorship Commission (25%)', monthly: 125000,  note: '₦500k/month in sponsorships' },
];

const VenueFundPlan: React.FC = () => {
  const navigate = useNavigate();
  const { data: finance } = useFinance();
  const [activeTab, setActiveTab] = useState<'milestones' | 'accelerators' | 'strategy'>('milestones');

  const currentFund   = finance?.venue_fund?.current || 300000;
  const targetFund    = 15000000;
  const monthlySavings = finance?.monthly_savings || 220000;
  const pct           = Math.round((currentFund / targetFund) * 100 * 10) / 10;
  const monthsLeft    = monthlySavings > 0 ? Math.ceil((targetFund - currentFund) / monthlySavings) : null;

  // With accelerators
  const totalAccelerator = ACCELERATORS.reduce((s, a) => s + a.monthly, 0);
  const acceleratedMonths = (monthlySavings + totalAccelerator) > 0
    ? Math.ceil((targetFund - currentFund) / (monthlySavings + totalAccelerator))
    : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Target className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Venue Fund Plan
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Strategic roadmap to ₦15,000,000 venue acquisition fund</p>
          <div className="flex gap-6 mt-4 text-sm">
            <span className="text-gray-400">Current: <span className="text-yellow-400 font-bold">₦{currentFund.toLocaleString()}</span></span>
            <span className="text-gray-400">Target: <span className="text-yellow-400 font-bold">₦{targetFund.toLocaleString()}</span></span>
            <span className="text-gray-400">Progress: <span className="text-yellow-400 font-bold">{pct}%</span></span>
          </div>
        </div>
      </div>

      {/* Fund Progress */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-black text-xl">Fund Progress</h3>
          <button onClick={() => navigate('/finance/update')}
            className="flex items-center gap-2 text-sm text-yellow-600 hover:text-yellow-700 font-semibold">
            Update Figures <ArrowRight size={14} />
          </button>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-6 mb-3 overflow-hidden">
          <div className="h-6 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-full transition-all duration-700 flex items-center justify-end pr-3"
            style={{ width: `${Math.max(pct, 2)}%` }}>
            <span className="text-black text-xs font-black">{pct}%</span>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          {[
            { label: 'Current Balance',   value: `₦${currentFund.toLocaleString()}`,       color: 'text-yellow-600' },
            { label: 'Remaining',         value: `₦${(targetFund - currentFund).toLocaleString()}`, color: 'text-red-600' },
            { label: 'Monthly Savings',   value: `₦${monthlySavings.toLocaleString()}`,    color: 'text-green-600' },
            { label: 'Months to Target',  value: monthsLeft ? `${monthsLeft} months` : 'N/A', color: 'text-blue-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
              <div className={cn('text-xl font-black', color)}>{value}</div>
              <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {[
          { id: 'milestones',   label: '📅 Milestones' },
          { id: 'accelerators', label: '🚀 Accelerators' },
          { id: 'strategy',     label: '🎯 Strategy' },
        ].map(({ id, label }) => (
          <button key={id} onClick={() => setActiveTab(id as any)}
            className={cn('px-4 py-3 text-sm font-semibold border-b-2 transition-colors',
              activeTab === id ? 'border-yellow-500 text-black' : 'border-transparent text-gray-500 hover:text-black'
            )}>
            {label}
          </button>
        ))}
      </div>

      {/* Milestones Tab */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">At current savings rate of ₦{monthlySavings.toLocaleString()}/month</p>
          {MILESTONES.map(({ month, label, target, note }) => {
            const reached = currentFund >= target;
            const progress = Math.min(100, Math.round((currentFund / target) * 100));
            return (
              <div key={month} className={cn(
                'bg-white rounded-2xl shadow-sm p-5 border-2 transition-all',
                reached ? 'border-green-200 bg-green-50' : 'border-gray-100'
              )}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={cn('text-lg font-black', reached ? 'text-green-700' : 'text-black')}>{label}</span>
                      {reached && <span className="text-green-500 text-sm font-bold">✓ Reached</span>}
                    </div>
                    <p className="text-gray-500 text-sm mt-0.5">{note}</p>
                  </div>
                  <div className="text-right">
                    <div className={cn('text-xl font-black', reached ? 'text-green-600' : 'text-yellow-600')}>
                      ₦{target.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-400">Month {month}</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={cn('h-2 rounded-full transition-all', reached ? 'bg-green-500' : 'bg-yellow-500')}
                    style={{ width: `${progress}%` }} />
                </div>
                <div className="text-xs text-gray-400 mt-1">{progress}% of this milestone</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Accelerators Tab */}
      {activeTab === 'accelerators' && (
        <div className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5">
            <h3 className="font-black text-yellow-800 mb-1">With Revenue Accelerators</h3>
            <p className="text-yellow-700 text-sm">
              Adding ₦{totalAccelerator.toLocaleString()}/month from revenue streams reduces timeline from{' '}
              <strong>{monthsLeft} months</strong> to{' '}
              <strong>{acceleratedMonths} months</strong> — saving{' '}
              <strong>{monthsLeft && acceleratedMonths ? monthsLeft - acceleratedMonths : 0} months</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ACCELERATORS.map(({ name, monthly, note }) => (
              <div key={name} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-black text-sm">{name}</h4>
                  <span className="text-green-600 font-black">+₦{monthly.toLocaleString()}/mo</span>
                </div>
                <p className="text-gray-500 text-xs">{note}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 border-2 border-yellow-200">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-black text-black text-lg">Total Accelerated Savings</div>
                <div className="text-gray-500 text-sm">Current + all revenue streams</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-yellow-600">
                  ₦{(monthlySavings + totalAccelerator).toLocaleString()}/mo
                </div>
                <div className="text-sm text-gray-500">{acceleratedMonths} months to target</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Strategy Tab */}
      {activeTab === 'strategy' && (
        <div className="space-y-6">
          {[
            {
              title: '1. Savings Discipline',
              icon: '💰',
              items: [
                'Maintain ₦220,000+/month savings rate',
                'Automate transfer to dedicated venue fund account on salary day',
                'Review and reduce expenses quarterly',
                'Target 50%+ savings rate (currently 48.9%)',
              ],
            },
            {
              title: '2. Revenue Growth',
              icon: '📈',
              items: [
                'Scale events to 2/month by Month 6 (adds ₦360k/month to fund)',
                'Launch platform subscriptions by Month 4 (target 1,000 users)',
                'Secure 2 consulting clients by Month 3 (adds ₦150k/month)',
                'Close 1 major sponsorship deal (adds ₦125k/month commission)',
              ],
            },
            {
              title: '3. External Financing',
              icon: '🏦',
              items: [
                'Convert First Bank pre-approval to full approval (₦20M)',
                'Submit BOI application — 9% rate is very favorable',
                'Pursue angel investor meeting (₦10M target)',
                'Apply for SMEDAN entertainment grant (₦5M)',
                'Total financing target: ₦35M+ to supplement savings',
              ],
            },
            {
              title: '4. Site Acquisition Strategy',
              icon: '🏛️',
              items: [
                'Prioritize Bodija (score 9/10) — negotiate asking price down from ₦40M',
                'Use financing + venue fund for 30% deposit (₦12M)',
                'Negotiate lease-to-own for remaining 70%',
                'Target acquisition by Month 48 (Year 4)',
              ],
            },
          ].map(({ title, icon, items }) => (
            <div key={title} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h3 className="font-black text-black text-lg mb-4 flex items-center gap-2">
                <span className="text-2xl">{icon}</span> {title}
              </h3>
              <ul className="space-y-2">
                {items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="bg-black rounded-2xl p-6 text-center">
            <div className="text-yellow-500 text-4xl font-black mb-2">₦15,000,000</div>
            <div className="text-white font-bold mb-1">Venue Fund Target</div>
            <div className="text-gray-400 text-sm">
              {acceleratedMonths} months with accelerators · {monthsLeft} months at current rate
            </div>
            <button onClick={() => navigate('/finance/update')}
              className="mt-4 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-2 rounded-xl transition-colors text-sm">
              Update Financial Figures
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VenueFundPlan;
