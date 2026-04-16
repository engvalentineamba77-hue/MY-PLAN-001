import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, TrendingUp, ArrowRight } from 'lucide-react';
import { useVenueSites } from '../hooks/useApi';
import { cn } from '../utils/cn';

const EXPANSION_PHASES = [
  {
    phase: 'Phase 4 (2029–2031)',
    city: 'Ibadan',
    venue: 'Roar Arena Ibadan',
    capacity: 750,
    investment: '₦40M',
    status: 'in_progress',
    note: 'Bodija Commercial Complex — lease-to-own negotiating',
  },
  {
    phase: 'Phase 5a (2031–2032)',
    city: 'Akwa Ibom (Uyo)',
    venue: 'Roar Arena Uyo',
    capacity: 500,
    investment: '₦35M',
    status: 'planned',
    note: 'Nwaniba Road Property — site identified',
  },
  {
    phase: 'Phase 5b (2032–2033)',
    city: 'Lagos',
    venue: 'Roar Arena Lagos',
    capacity: 1200,
    investment: '₦80M',
    status: 'planned',
    note: 'Target: Lekki or Victoria Island entertainment district',
  },
  {
    phase: 'Phase 5c (2033–2034)',
    city: 'Port Harcourt',
    venue: 'Roar Arena Port Harcourt',
    capacity: 800,
    investment: '₦55M',
    status: 'planned',
    note: 'Target: GRA or Trans-Amadi area',
  },
  {
    phase: 'Phase 5d (2034–2036)',
    city: 'Abuja',
    venue: 'Roar Arena Abuja',
    capacity: 1000,
    investment: '₦70M',
    status: 'future',
    note: 'National capital — premium positioning',
  },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  in_progress: { label: 'In Progress', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  planned:     { label: 'Planned',     color: 'text-blue-700',   bg: 'bg-blue-100'   },
  future:      { label: 'Future',      color: 'text-gray-600',   bg: 'bg-gray-100'   },
  operational: { label: 'Operational', color: 'text-green-700',  bg: 'bg-green-100'  },
};

const ScalingBlueprintPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: sitesData } = useVenueSites();
  const sites = sitesData?.data || [];

  const totalCapacity   = EXPANSION_PHASES.reduce((s, p) => s + p.capacity, 0);
  const totalInvestment = '₦280M';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="text-yellow-500" size={28} />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Scaling Blueprint
            </h1>
          </div>
          <p className="text-gray-300 text-lg">Multi-site Roar Arena expansion across Nigeria</p>
          <div className="flex gap-6 mt-4 text-sm">
            <span className="text-gray-400">Venues: <span className="text-yellow-400 font-bold">{EXPANSION_PHASES.length}</span></span>
            <span className="text-gray-400">Total Capacity: <span className="text-yellow-400 font-bold">{totalCapacity.toLocaleString()}</span></span>
            <span className="text-gray-400">Total Investment: <span className="text-yellow-400 font-bold">{totalInvestment}</span></span>
          </div>
        </div>
      </div>

      {/* 10-Year Vision */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-black text-black mb-2">10-Year Vision</h2>
        <p className="text-gray-600 mb-4">
          Build Nigeria's premier entertainment venue network — 5 Roar Arena locations across major cities,
          serving 100,000+ guests annually, supporting 2,000+ talent profiles, and generating ₦500M+ revenue by 2036.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Venues by 2036',    value: '5',       color: 'text-yellow-600' },
            { label: 'Total Capacity',    value: '4,250',   color: 'text-blue-600'   },
            { label: 'Target Revenue',    value: '₦500M+',  color: 'text-green-600'  },
            { label: 'Jobs Created',      value: '500+',    color: 'text-purple-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
              <div className={cn('text-2xl font-black', color)}>{value}</div>
              <div className="text-xs text-gray-500 font-semibold uppercase mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Expansion Timeline */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-black">Expansion Timeline</h2>
        {EXPANSION_PHASES.map((phase, idx) => {
          const cfg = STATUS_CONFIG[phase.status];
          return (
            <div key={idx} className={cn(
              'bg-white rounded-2xl shadow-sm border-2 p-6 transition-all hover:shadow-md',
              phase.status === 'in_progress' ? 'border-yellow-300' : 'border-gray-100'
            )}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-yellow-500 font-black text-sm flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-black text-black text-lg">{phase.venue}</h3>
                    <div className="flex items-center gap-1 text-gray-500 text-sm mt-0.5">
                      <MapPin size={14} />
                      <span>{phase.city}</span>
                    </div>
                  </div>
                </div>
                <span className={cn('px-3 py-1 rounded-full text-xs font-bold flex-shrink-0', cfg.bg, cfg.color)}>
                  {cfg.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Timeline</div>
                  <div className="font-bold text-black text-sm">{phase.phase}</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Capacity</div>
                  <div className="font-bold text-black">{phase.capacity.toLocaleString()}</div>
                </div>
                <div className="bg-yellow-50 rounded-xl p-3 text-center">
                  <div className="text-xs text-yellow-600 uppercase font-semibold mb-1">Investment</div>
                  <div className="font-black text-yellow-700">{phase.investment}</div>
                </div>
              </div>

              <p className="text-gray-500 text-sm">{phase.note}</p>
            </div>
          );
        })}
      </div>

      {/* Scouted Sites */}
      {sites.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-black text-xl">Scouted Sites</h3>
            <button onClick={() => navigate('/venue-sites')}
              className="flex items-center gap-1 text-sm text-yellow-600 hover:text-yellow-700 font-semibold">
              Manage Sites <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sites.map((site: any) => (
              <div key={site.id} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-black">{site.name}</h4>
                  <span className="text-yellow-600 font-black text-lg">{site.score}/10</span>
                </div>
                <p className="text-gray-500 text-sm">{site.address}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full capitalize">{site.status}</span>
                  {site.asking_price && (
                    <span className="text-xs text-gray-500">₦{Number(site.asking_price).toLocaleString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Franchise Model */}
      <div className="bg-gradient-to-br from-black to-gray-900 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="text-yellow-500" size={24} />
          <h3 className="font-black text-xl">Franchise Model (Year 8+)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Franchise Fee',    value: '₦2.5M',    desc: 'Per location' },
            { label: 'Royalty',          value: '5%',        desc: 'Of gross revenue' },
            { label: 'Mgmt Services',    value: '₦200k/mo',  desc: 'Per location' },
          ].map(({ label, value, desc }) => (
            <div key={label} className="bg-white/10 rounded-xl p-4">
              <div className="text-yellow-400 font-black text-xl">{value}</div>
              <div className="text-white font-semibold text-sm mt-1">{label}</div>
              <div className="text-gray-400 text-xs mt-0.5">{desc}</div>
            </div>
          ))}
        </div>
        <p className="text-gray-400 text-sm mt-4">
          Target: 3 franchise locations by Year 10 — generating ₦7.5M+ in franchise fees annually.
        </p>
      </div>
    </div>
  );
};

export default ScalingBlueprintPage;
